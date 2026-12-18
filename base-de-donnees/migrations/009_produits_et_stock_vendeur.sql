-- =====================================================================
-- 009 : gestion des produits et du stock par le vendeur (jour 9)
-- Fonctions : enregistrer_produit, ajuster_stock
-- Tout est fait en une seule operation : si une etape echoue, rien n'est
-- enregistre. Seul le vendeur peut les appeler.
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Enregistrer un produit complet (cree ou modifie)
--    Le stock d'un format existant n'est JAMAIS modifie ici : il passe
--    par ajuster_stock (historique des mouvements).
--    Un format retire est supprime, ou desactive s'il a deja ete vendu.
-- ---------------------------------------------------------------------
create or replace function enregistrer_produit(p_donnees jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_nom text := trim(coalesce(p_donnees ->> 'nom', ''));
  v_statut text := coalesce(nullif(p_donnees ->> 'statut', ''), 'brouillon');
  v_var jsonb;
  v_pal jsonb;
  v_att jsonb;
  v_eti jsonb;
  v_col text;
  v_var_id uuid;
  v_stock integer;
  v_prix_achat numeric(12, 2);
  v_ordre integer := 0;
  v_actives integer := 0;
  v_gardees uuid[] := '{}';
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;
  if char_length(v_nom) < 2 then
    raise exception 'Indiquez le nom du produit.';
  end if;

  v_id := coalesce(nullif(p_donnees ->> 'id', '')::uuid, gen_random_uuid());

  insert into produits (
    id, nom, description_courte, description_longue, categorie_id, origine, mots_cles,
    vedette, nouveau, nouveau_venu, prioritaire, rang_priorite, en_promotion,
    meilleure_vente, statut, disponible_a_partir_de, disponible_jusqua
  )
  values (
    v_id, v_nom,
    nullif(trim(coalesce(p_donnees ->> 'description_courte', '')), ''),
    nullif(trim(coalesce(p_donnees ->> 'description_longue', '')), ''),
    nullif(p_donnees ->> 'categorie_id', '')::uuid,
    nullif(trim(coalesce(p_donnees ->> 'origine', '')), ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(p_donnees -> 'mots_cles', '[]'::jsonb))), '{}'),
    coalesce((p_donnees ->> 'vedette')::boolean, false),
    coalesce((p_donnees ->> 'nouveau')::boolean, false),
    coalesce((p_donnees ->> 'nouveau_venu')::boolean, false),
    coalesce((p_donnees ->> 'prioritaire')::boolean, false),
    coalesce(nullif(p_donnees ->> 'rang_priorite', '')::integer, 0),
    coalesce((p_donnees ->> 'en_promotion')::boolean, false),
    coalesce((p_donnees ->> 'meilleure_vente')::boolean, false),
    v_statut,
    nullif(p_donnees ->> 'disponible_a_partir_de', '')::timestamptz,
    nullif(p_donnees ->> 'disponible_jusqua', '')::timestamptz
  )
  on conflict (id) do update set
    nom = excluded.nom,
    description_courte = excluded.description_courte,
    description_longue = excluded.description_longue,
    categorie_id = excluded.categorie_id,
    origine = excluded.origine,
    mots_cles = excluded.mots_cles,
    vedette = excluded.vedette,
    nouveau = excluded.nouveau,
    nouveau_venu = excluded.nouveau_venu,
    prioritaire = excluded.prioritaire,
    rang_priorite = excluded.rang_priorite,
    en_promotion = excluded.en_promotion,
    meilleure_vente = excluded.meilleure_vente,
    statut = excluded.statut,
    disponible_a_partir_de = excluded.disponible_a_partir_de,
    disponible_jusqua = excluded.disponible_jusqua;

  -- Formats (variantes), prix d'achat et prix degressifs
  for v_var in
    select value from jsonb_array_elements(coalesce(p_donnees -> 'variantes', '[]'::jsonb))
  loop
    v_ordre := v_ordre + 1;
    v_var_id := nullif(v_var ->> 'id', '')::uuid;

    if char_length(trim(coalesce(v_var ->> 'nom', ''))) < 1 then
      raise exception 'Chaque format doit avoir un nom (tas, sachet, kg…).';
    end if;
    if nullif(v_var ->> 'prix_vente', '') is null then
      raise exception 'Indiquez le prix de vente de chaque format.';
    end if;

    if v_var_id is not null then
      update variantes set
        nom = trim(v_var ->> 'nom'),
        prix_vente = (v_var ->> 'prix_vente')::numeric,
        ancien_prix = nullif(v_var ->> 'ancien_prix', '')::numeric,
        poids_grammes = nullif(v_var ->> 'poids_grammes', '')::integer,
        quantite_minimale = coalesce(nullif(v_var ->> 'quantite_minimale', '')::integer, 1),
        quantite_maximale = nullif(v_var ->> 'quantite_maximale', '')::integer,
        ordre = v_ordre,
        actif = coalesce((v_var ->> 'actif')::boolean, true)
      where id = v_var_id and produit_id = v_id;
      if not found then
        raise exception 'Un format de ce produit est introuvable. Rechargez la page.';
      end if;
    else
      v_stock := coalesce(nullif(v_var ->> 'stock', '')::integer, 0);
      insert into variantes (
        produit_id, nom, prix_vente, ancien_prix, poids_grammes, stock,
        quantite_minimale, quantite_maximale, ordre, actif
      )
      values (
        v_id, trim(v_var ->> 'nom'), (v_var ->> 'prix_vente')::numeric,
        nullif(v_var ->> 'ancien_prix', '')::numeric,
        nullif(v_var ->> 'poids_grammes', '')::integer,
        v_stock,
        coalesce(nullif(v_var ->> 'quantite_minimale', '')::integer, 1),
        nullif(v_var ->> 'quantite_maximale', '')::integer,
        v_ordre,
        coalesce((v_var ->> 'actif')::boolean, true)
      )
      returning id into v_var_id;

      if v_stock > 0 then
        insert into mouvements_stock (variante_id, type, quantite, motif, auteur_id)
        values (v_var_id, 'entree', v_stock, 'Stock initial', v_uid);
      end if;
    end if;

    v_prix_achat := nullif(v_var ->> 'prix_achat', '')::numeric;
    if v_prix_achat is null then
      delete from couts_variantes where variante_id = v_var_id;
    else
      insert into couts_variantes (variante_id, prix_achat)
      values (v_var_id, v_prix_achat)
      on conflict (variante_id) do update set prix_achat = excluded.prix_achat;
    end if;

    delete from paliers_prix where variante_id = v_var_id;
    for v_pal in
      select value from jsonb_array_elements(coalesce(v_var -> 'paliers', '[]'::jsonb))
    loop
      insert into paliers_prix (variante_id, quantite_a_partir_de, prix_unitaire)
      values (
        v_var_id,
        (v_pal ->> 'quantite_a_partir_de')::integer,
        (v_pal ->> 'prix_unitaire')::numeric
      );
    end loop;

    v_gardees := v_gardees || v_var_id;
    if coalesce((v_var ->> 'actif')::boolean, true) then
      v_actives := v_actives + 1;
    end if;
  end loop;

  -- Formats retires du formulaire : desactives s'ils ont deja ete vendus, sinon supprimes
  update variantes set actif = false
  where produit_id = v_id
    and id <> all (v_gardees)
    and exists (select 1 from lignes_commande l where l.variante_id = variantes.id);

  delete from variantes
  where produit_id = v_id
    and id <> all (v_gardees)
    and not exists (select 1 from lignes_commande l where l.variante_id = variantes.id);

  if v_statut = 'publie' and v_actives = 0 then
    raise exception 'Ajoutez au moins un format actif pour publier le produit.';
  end if;

  -- Caracteristiques
  delete from attributs_produit where produit_id = v_id;
  for v_att in
    select value from jsonb_array_elements(coalesce(p_donnees -> 'attributs', '[]'::jsonb))
  loop
    insert into attributs_produit (produit_id, nom, valeur)
    values (v_id, trim(v_att ->> 'nom'), trim(v_att ->> 'valeur'));
  end loop;

  -- Etiquettes (avec periode facultative)
  delete from etiquettes_produit where produit_id = v_id;
  for v_eti in
    select value from jsonb_array_elements(coalesce(p_donnees -> 'etiquettes', '[]'::jsonb))
  loop
    insert into etiquettes_produit (produit_id, etiquette_id, debut, fin)
    values (
      v_id,
      (v_eti ->> 'etiquette_id')::uuid,
      nullif(v_eti ->> 'debut', '')::timestamptz,
      nullif(v_eti ->> 'fin', '')::timestamptz
    );
  end loop;

  -- Collections
  delete from collections_produits
  where produit_id = v_id
    and collection_id::text not in (
      select jsonb_array_elements_text(coalesce(p_donnees -> 'collections', '[]'::jsonb))
    );
  for v_col in
    select jsonb_array_elements_text(coalesce(p_donnees -> 'collections', '[]'::jsonb))
  loop
    insert into collections_produits (collection_id, produit_id, ordre)
    values (
      v_col::uuid, v_id,
      coalesce((select max(ordre) + 1 from collections_produits where collection_id = v_col::uuid), 1)
    )
    on conflict do nothing;
  end loop;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Ajuster le stock : entree, perte ou correction
--    entree     : ajoute p_quantite
--    perte      : retire p_quantite (jamais sous zero)
--    correction : p_quantite est le NOUVEAU stock ; la difference est
--                 enregistree (positive ou negative)
-- ---------------------------------------------------------------------
create or replace function ajuster_stock(
  p_variante_id uuid,
  p_type text,
  p_quantite integer,
  p_motif text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stock integer;
  v_nouveau integer;
  v_mouvement integer;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;
  if p_type is null or p_type not in ('entree', 'perte', 'correction') then
    raise exception 'Type de mouvement invalide.';
  end if;
  if p_quantite is null or p_quantite < 0 or (p_type <> 'correction' and p_quantite < 1) then
    raise exception 'Indiquez une quantité valide.';
  end if;

  select stock into v_stock from variantes where id = p_variante_id for update;
  if not found then
    raise exception 'Format introuvable.';
  end if;

  if p_type = 'entree' then
    v_nouveau := v_stock + p_quantite;
    v_mouvement := p_quantite;
  elsif p_type = 'perte' then
    if p_quantite > v_stock then
      raise exception 'La perte (%) dépasse le stock actuel (%).', p_quantite, v_stock;
    end if;
    v_nouveau := v_stock - p_quantite;
    v_mouvement := p_quantite;
  else
    v_nouveau := p_quantite;
    v_mouvement := p_quantite - v_stock;
    if v_mouvement = 0 then
      raise exception 'Le stock est déjà de %.', v_stock;
    end if;
  end if;

  update variantes set stock = v_nouveau where id = p_variante_id;

  insert into mouvements_stock (variante_id, type, quantite, motif, auteur_id)
  values (
    p_variante_id, p_type, v_mouvement,
    left(nullif(trim(coalesce(p_motif, '')), ''), 300),
    auth.uid()
  );

  return jsonb_build_object('stock', v_nouveau);
end;
$$;

revoke all on function enregistrer_produit(jsonb) from public, anon;
grant execute on function enregistrer_produit(jsonb) to authenticated;

revoke all on function ajuster_stock(uuid, text, integer, text) from public, anon;
grant execute on function ajuster_stock(uuid, text, integer, text) to authenticated;