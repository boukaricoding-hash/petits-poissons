-- =====================================================================
-- 008 : gestion des commandes par le vendeur (jour 8)
-- Fonctions : changer_statut_commande, confirmer_paiement,
--             annuler_commande, statistiques_tableau_de_bord
-- Chaque action ecrit l'historique des statuts et les dates d'etape en
-- une seule operation. Seul le vendeur peut les appeler.
-- Ajoute aussi la table commandes au temps reel (alerte vendeur et
-- suivi cote client).
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Changer le statut : une seule etape suivante est possible
--    paiement_confirme -> en_preparation -> en_livraison -> livree
--    (le paiement et l'annulation ont leurs propres fonctions)
-- ---------------------------------------------------------------------
create or replace function changer_statut_commande(
  p_commande_id uuid,
  p_nouveau_statut text,
  p_raison text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_commande record;
  v_attendu text;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  select id, numero, statut into v_commande
  from commandes
  where id = p_commande_id
  for update;

  if not found then
    raise exception 'Commande introuvable.';
  end if;

  if v_commande.statut = 'en_attente' then
    raise exception 'Confirmez d’abord le paiement de cette commande.';
  end if;
  if v_commande.statut in ('livree', 'annulee') then
    raise exception 'Cette commande est terminée : son statut ne peut plus changer.';
  end if;

  v_attendu := case v_commande.statut
    when 'paiement_confirme' then 'en_preparation'
    when 'en_preparation' then 'en_livraison'
    when 'en_livraison' then 'livree'
  end;

  if p_nouveau_statut is distinct from v_attendu then
    raise exception 'Cette étape n’est pas autorisée pour cette commande.';
  end if;

  update commandes
  set statut = p_nouveau_statut,
      preparation_le = case when p_nouveau_statut = 'en_preparation' then now() else preparation_le end,
      livraison_le = case when p_nouveau_statut = 'en_livraison' then now() else livraison_le end,
      livree_le = case when p_nouveau_statut = 'livree' then now() else livree_le end
  where id = p_commande_id;

  insert into historique_statuts (commande_id, ancien_statut, nouveau_statut, auteur_id, raison)
  values (
    p_commande_id, v_commande.statut, p_nouveau_statut, v_uid,
    left(nullif(trim(coalesce(p_raison, '')), ''), 500)
  );

  return jsonb_build_object(
    'id', p_commande_id,
    'numero', v_commande.numero,
    'statut', p_nouveau_statut
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Confirmer le paiement : enregistre le paiement et passe la
--    commande a "paiement_confirme"
-- ---------------------------------------------------------------------
create or replace function confirmer_paiement(
  p_commande_id uuid,
  p_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_commande record;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  select id, numero, statut, etat_paiement, total_final, mode_paiement into v_commande
  from commandes
  where id = p_commande_id
  for update;

  if not found then
    raise exception 'Commande introuvable.';
  end if;
  if v_commande.statut = 'annulee' then
    raise exception 'Cette commande est annulée.';
  end if;
  if v_commande.etat_paiement = 'paye' then
    raise exception 'Le paiement de cette commande est déjà confirmé.';
  end if;
  if v_commande.statut <> 'en_attente' then
    raise exception 'Le paiement ne peut pas être confirmé à ce stade.';
  end if;

  insert into paiements (commande_id, montant, moyen, reference, confirme_par, confirme_le)
  values (
    p_commande_id, v_commande.total_final, v_commande.mode_paiement,
    left(nullif(trim(coalesce(p_reference, '')), ''), 200),
    v_uid, now()
  );

  update commandes
  set statut = 'paiement_confirme',
      etat_paiement = 'paye',
      paiement_confirme_le = now()
  where id = p_commande_id;

  insert into historique_statuts (commande_id, ancien_statut, nouveau_statut, auteur_id, raison)
  values (p_commande_id, v_commande.statut, 'paiement_confirme', v_uid, 'Paiement confirmé par le vendeur');

  return jsonb_build_object(
    'id', p_commande_id,
    'numero', v_commande.numero,
    'statut', 'paiement_confirme'
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Annuler une commande (motif obligatoire)
--    - remet le stock si demande (par defaut oui)
--    - libere une utilisation du coupon
--    - si la commande etait payee : enregistre un remboursement a faire
-- ---------------------------------------------------------------------
create or replace function annuler_commande(
  p_commande_id uuid,
  p_motif text,
  p_remettre_en_stock boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_motif text := left(trim(coalesce(p_motif, '')), 500);
  v_commande record;
  v_ligne record;
  v_a_rembourser boolean;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  if char_length(v_motif) < 3 then
    raise exception 'Indiquez le motif de l’annulation.';
  end if;

  select id, numero, statut, etat_paiement, total_final, coupon_id into v_commande
  from commandes
  where id = p_commande_id
  for update;

  if not found then
    raise exception 'Commande introuvable.';
  end if;
  if v_commande.statut = 'annulee' then
    raise exception 'Cette commande est déjà annulée.';
  end if;
  if v_commande.statut = 'livree' then
    raise exception 'Une commande livrée ne peut plus être annulée.';
  end if;

  -- Remise en stock (variantes verrouillees dans un ordre fixe)
  if coalesce(p_remettre_en_stock, true) then
    for v_ligne in
      select variante_id, sum(quantite)::int as quantite
      from lignes_commande
      where commande_id = p_commande_id and variante_id is not null
      group by variante_id
      order by variante_id
    loop
      update variantes set stock = stock + v_ligne.quantite where id = v_ligne.variante_id;

      insert into mouvements_stock (variante_id, type, quantite, motif, auteur_id)
      values (
        v_ligne.variante_id, 'entree', v_ligne.quantite,
        'Annulation commande ' || v_commande.numero, v_uid
      );
    end loop;
  end if;

  if v_commande.coupon_id is not null then
    update coupons set utilisations = greatest(utilisations - 1, 0)
    where id = v_commande.coupon_id;
  end if;

  v_a_rembourser := (v_commande.etat_paiement = 'paye');

  if v_a_rembourser then
    insert into remboursements (commande_id, montant, motif, decide_par)
    values (p_commande_id, v_commande.total_final, v_motif, v_uid);
  end if;

  insert into annulations (commande_id, motif, decide_par)
  values (p_commande_id, v_motif, v_uid);

  update commandes
  set statut = 'annulee',
      annulee_le = now(),
      etat_paiement = case when v_a_rembourser then 'rembourse' else etat_paiement end
  where id = p_commande_id;

  insert into historique_statuts (commande_id, ancien_statut, nouveau_statut, auteur_id, raison)
  values (p_commande_id, v_commande.statut, 'annulee', v_uid, v_motif);

  return jsonb_build_object(
    'id', p_commande_id,
    'numero', v_commande.numero,
    'statut', 'annulee',
    'a_rembourser', v_a_rembourser,
    'montant', v_commande.total_final
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Chiffres du tableau de bord
--    Jour = depuis minuit (le fuseau de Supabase, UTC, est celui de Lome).
--    Benefice du jour = produits vendus - cout d'achat - remises
--    (les frais de livraison ne comptent pas : ils couvrent ta livraison).
-- ---------------------------------------------------------------------
create or replace function statistiques_tableau_de_bord()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_debut timestamptz := date_trunc('day', now());
  v_resultat jsonb;
  v_benefice numeric(14, 2);
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  select jsonb_build_object(
    'commandes_du_jour',
      count(*) filter (where cree_le >= v_debut and statut <> 'annulee'),
    'en_attente',
      count(*) filter (where statut = 'en_attente'),
    'paiement_confirme',
      count(*) filter (where statut = 'paiement_confirme'),
    'en_preparation',
      count(*) filter (where statut = 'en_preparation'),
    'en_livraison',
      count(*) filter (where statut = 'en_livraison'),
    'chiffre_affaires_jour',
      coalesce(sum(total_final) filter (where cree_le >= v_debut and statut <> 'annulee'), 0)
  ) into v_resultat
  from commandes;

  select
    coalesce(sum(l.total_ligne - l.quantite * coalesce(c.prix_achat, 0)), 0)
    - coalesce((
        select sum(o2.remise) from commandes o2
        where o2.cree_le >= v_debut and o2.statut <> 'annulee'
      ), 0)
  into v_benefice
  from lignes_commande l
  join commandes o on o.id = l.commande_id
  left join couts_lignes_commande c on c.ligne_id = l.id
  where o.cree_le >= v_debut and o.statut <> 'annulee';

  return v_resultat || jsonb_build_object('benefice_jour', v_benefice);
end;
$$;

-- ---------------------------------------------------------------------
-- Droits : connectes seulement (la fonction refuse tout non-vendeur)
-- ---------------------------------------------------------------------
revoke all on function changer_statut_commande(uuid, text, text) from public, anon;
grant execute on function changer_statut_commande(uuid, text, text) to authenticated;

revoke all on function confirmer_paiement(uuid, text) from public, anon;
grant execute on function confirmer_paiement(uuid, text) to authenticated;

revoke all on function annuler_commande(uuid, text, boolean) from public, anon;
grant execute on function annuler_commande(uuid, text, boolean) to authenticated;

revoke all on function statistiques_tableau_de_bord() from public, anon;
grant execute on function statistiques_tableau_de_bord() to authenticated;

-- ---------------------------------------------------------------------
-- Temps reel : la table commandes (les regles d'acces s'appliquent :
-- un client ne recoit que SES commandes, le vendeur toutes)
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'commandes'
     ) then
    alter publication supabase_realtime add table public.commandes;
  end if;
end;
$$;