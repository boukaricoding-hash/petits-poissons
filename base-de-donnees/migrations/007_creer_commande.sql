-- =====================================================================
-- 007 : creation d'une commande (jour 7) et verification des coupons
-- Les prix, le stock et le coupon sont releus dans la base : jamais
-- crus sur parole depuis le telephone. Tout est fait en une seule
-- operation : si une ligne echoue, rien n'est enregistre.
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

create or replace function creer_commande(
  p_lignes jsonb,
  p_zone_id uuid,
  p_creneau_id uuid,
  p_mode_paiement text,
  p_quartier text,
  p_repere text,
  p_details text,
  p_note text,
  p_code_coupon text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_nom text;
  v_telephone text;
  v_actif boolean;
  v_frais numeric(12, 2);
  v_creneau_libelle text;
  v_commande_id uuid;
  v_numero text;
  v_ligne record;
  v_var record;
  v_ligne_id uuid;
  v_etiquette text;
  v_prix numeric(12, 2);
  v_sous_total numeric(12, 2);
  v_remise numeric(12, 2) := 0;
  v_coupon_id uuid;
  v_coupon record;
  v_total numeric(12, 2);
begin
  if v_uid is null then
    raise exception 'Vous devez être connecté pour commander.';
  end if;

  select nom, telephone, actif into v_nom, v_telephone, v_actif
  from utilisateurs where id = v_uid;
  if not found or not v_actif then
    raise exception 'Votre compte ne peut pas passer commande.';
  end if;

  if p_mode_paiement is null or p_mode_paiement not in ('especes', 'mobile_money') then
    raise exception 'Choisissez un mode de paiement.';
  end if;

  if char_length(trim(coalesce(p_quartier, ''))) < 2 then
    raise exception 'Indiquez votre quartier.';
  end if;

  if jsonb_typeof(p_lignes) is distinct from 'array' or jsonb_array_length(p_lignes) = 0 then
    raise exception 'Votre panier est vide.';
  end if;
  if jsonb_array_length(p_lignes) > 50 then
    raise exception 'Votre panier contient trop de lignes.';
  end if;

  select frais into v_frais from zones_livraison where id = p_zone_id and actif;
  if not found then
    raise exception 'Choisissez votre zone de livraison.';
  end if;

  if p_creneau_id is not null then
    select libelle into v_creneau_libelle
    from creneaux_livraison where id = p_creneau_id and actif;
    if not found then
      raise exception 'Ce créneau de livraison n’est plus disponible.';
    end if;
  end if;

  -- La commande est creee d'abord ; les lignes font monter le total toutes seules
  insert into commandes (
    client_id, mode_paiement, zone_livraison_id, creneau_id, creneau_souhaite,
    nom_client, telephone_client, adresse_quartier, adresse_repere, adresse_details,
    note_client, frais_livraison
  )
  values (
    v_uid, p_mode_paiement, p_zone_id, p_creneau_id, v_creneau_libelle,
    v_nom, v_telephone,
    left(trim(p_quartier), 200),
    left(nullif(trim(coalesce(p_repere, '')), ''), 300),
    left(nullif(trim(coalesce(p_details, '')), ''), 500),
    left(nullif(trim(coalesce(p_note, '')), ''), 1000),
    v_frais
  )
  returning id, numero into v_commande_id, v_numero;

  -- Chaque variante est verrouillee (for update) pour que deux clients
  -- ne puissent pas acheter le dernier article en meme temps.
  for v_ligne in
    select x.variante_id, coalesce(sum(x.quantite), 0)::int as quantite
    from jsonb_to_recordset(p_lignes) as x(variante_id uuid, quantite int)
    group by x.variante_id
    order by x.variante_id
  loop
    select v.id, v.nom as nom_variante, v.prix_vente, v.stock, v.quantite_minimale,
           v.quantite_maximale, v.actif,
           p.id as produit_id, p.nom as nom_produit, p.statut,
           p.disponible_a_partir_de, p.disponible_jusqua
    into v_var
    from variantes v
    join produits p on p.id = v.produit_id
    where v.id = v_ligne.variante_id
    for update of v;

    if not found or not v_var.actif or v_var.statut in ('brouillon', 'archive') then
      raise exception 'Un produit de votre panier n’est plus disponible. Retirez-le puis réessayez.';
    end if;

    v_etiquette := v_var.nom_produit || ' – ' || v_var.nom_variante;

    if v_var.statut = 'rupture' then
      raise exception '« % » est en rupture de stock.', v_var.nom_produit;
    end if;
    if v_var.statut = 'bientot_disponible' then
      raise exception '« % » n’est pas encore disponible.', v_var.nom_produit;
    end if;
    if (v_var.disponible_a_partir_de is not null and v_var.disponible_a_partir_de > now())
       or (v_var.disponible_jusqua is not null and v_var.disponible_jusqua < now()) then
      raise exception '« % » n’est pas disponible pour le moment.', v_var.nom_produit;
    end if;

    if v_ligne.quantite < 1 then
      raise exception 'Quantité invalide pour « % ».', v_etiquette;
    end if;
    if v_ligne.quantite < v_var.quantite_minimale then
      raise exception '« % » : quantité minimale %.', v_etiquette, v_var.quantite_minimale;
    end if;
    if v_var.quantite_maximale is not null and v_ligne.quantite > v_var.quantite_maximale then
      raise exception '« % » : quantité maximale %.', v_etiquette, v_var.quantite_maximale;
    end if;
    if v_var.stock <= 0 then
      raise exception '« % » est épuisé.', v_etiquette;
    end if;
    if v_var.stock < v_ligne.quantite then
      raise exception 'Stock insuffisant pour « % » : il en reste %.', v_etiquette, v_var.stock;
    end if;

    -- Prix degressif : le palier le plus eleve atteint gagne
    select coalesce(
      (select pp.prix_unitaire
         from paliers_prix pp
        where pp.variante_id = v_var.id
          and pp.quantite_a_partir_de <= v_ligne.quantite
        order by pp.quantite_a_partir_de desc
        limit 1),
      v_var.prix_vente
    ) into v_prix;

    insert into lignes_commande (
      commande_id, produit_id, variante_id, nom_produit, nom_variante,
      quantite, prix_unitaire, total_ligne
    )
    values (
      v_commande_id, v_var.produit_id, v_var.id, v_var.nom_produit, v_var.nom_variante,
      v_ligne.quantite, v_prix, v_ligne.quantite * v_prix
    )
    returning id into v_ligne_id;

    -- Prix d'achat fige au moment de la vente (lisible par le vendeur seulement)
    insert into couts_lignes_commande (ligne_id, prix_achat)
    values (
      v_ligne_id,
      coalesce((select prix_achat from couts_variantes where variante_id = v_var.id), 0)
    );

    update variantes set stock = stock - v_ligne.quantite where id = v_var.id;

    insert into mouvements_stock (variante_id, type, quantite, motif, auteur_id)
    values (v_var.id, 'vente', v_ligne.quantite, 'Commande ' || v_numero, v_uid);
  end loop;

  select total_produits into v_sous_total from commandes where id = v_commande_id;

  -- Coupon (facultatif)
  if nullif(trim(coalesce(p_code_coupon, '')), '') is not null then
    select * into v_coupon
    from coupons
    where upper(code) = upper(trim(p_code_coupon)) and actif
    for update;

    if not found then
      raise exception 'Ce code promo n’est pas valide ou a expiré.';
    end if;
    if (v_coupon.debut is not null and v_coupon.debut > now())
       or (v_coupon.fin is not null and v_coupon.fin < now())
       or (v_coupon.utilisations_autorisees is not null
           and v_coupon.utilisations >= v_coupon.utilisations_autorisees) then
      raise exception 'Ce code promo n’est pas valide ou a expiré.';
    end if;

    if v_coupon.type_remise = 'pourcentage' then
      v_remise := round(v_sous_total * least(v_coupon.valeur, 100) / 100);
    else
      v_remise := v_coupon.valeur;
    end if;
    v_remise := least(v_remise, v_sous_total);
    v_coupon_id := v_coupon.id;

    update coupons set utilisations = utilisations + 1 where id = v_coupon.id;
    update commandes set remise = v_remise, coupon_id = v_coupon_id where id = v_commande_id;
  end if;

  insert into historique_statuts (commande_id, ancien_statut, nouveau_statut, auteur_id, raison)
  values (v_commande_id, null, 'en_attente', v_uid, 'Commande créée par le client');

  select total_final into v_total from commandes where id = v_commande_id;

  return jsonb_build_object('id', v_commande_id, 'numero', v_numero, 'total_final', v_total);
end;
$$;

revoke all on function creer_commande(jsonb, uuid, uuid, text, text, text, text, text, text)
  from public, anon;
grant execute on function creer_commande(jsonb, uuid, uuid, text, text, text, text, text, text)
  to authenticated;

-- ---------------------------------------------------------------------
-- Verification d'un coupon avant la commande (les clients ne peuvent pas
-- lire la table coupons : ils passent par cette fonction)
-- ---------------------------------------------------------------------
create or replace function verifier_coupon(p_code text, p_sous_total numeric)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_coupon record;
  v_remise numeric(12, 2);
begin
  if auth.uid() is null then
    return jsonb_build_object('valide', false, 'message', 'Connectez-vous pour utiliser un code promo.');
  end if;

  select * into v_coupon
  from coupons
  where upper(code) = upper(trim(coalesce(p_code, ''))) and actif;

  if not found then
    return jsonb_build_object('valide', false, 'message', 'Ce code promo n’est pas valide ou a expiré.');
  end if;
  if (v_coupon.debut is not null and v_coupon.debut > now())
     or (v_coupon.fin is not null and v_coupon.fin < now())
     or (v_coupon.utilisations_autorisees is not null
         and v_coupon.utilisations >= v_coupon.utilisations_autorisees) then
    return jsonb_build_object('valide', false, 'message', 'Ce code promo n’est pas valide ou a expiré.');
  end if;

  if v_coupon.type_remise = 'pourcentage' then
    v_remise := round(coalesce(p_sous_total, 0) * least(v_coupon.valeur, 100) / 100);
  else
    v_remise := v_coupon.valeur;
  end if;
  v_remise := least(v_remise, greatest(coalesce(p_sous_total, 0), 0));

  return jsonb_build_object('valide', true, 'remise', v_remise, 'description', v_coupon.description);
end;
$$;

revoke all on function verifier_coupon(text, numeric) from public, anon;
grant execute on function verifier_coupon(text, numeric) to authenticated;
