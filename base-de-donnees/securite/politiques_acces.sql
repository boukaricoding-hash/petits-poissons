-- =====================================================================
-- Politiques d'acces (RLS) : tables des migrations 001 et 002
-- Ce fichier peut etre relance sans danger (drop policy if exists).
-- Les tables des jours suivants seront ajoutees a la fin de ce fichier.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Fonction : l'utilisateur connecte est-il le vendeur ?
-- ---------------------------------------------------------------------
create or replace function est_vendeur()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.utilisateurs
    where id = auth.uid() and role = 'vendeur' and actif
  );
$$;

-- ---------------------------------------------------------------------
-- Le vendeur a tous les droits sur les tables du catalogue
-- ---------------------------------------------------------------------
do $$
declare
  nom_table text;
begin
  foreach nom_table in array array[
    'categories', 'produits', 'medias_produit', 'variantes',
    'couts_variantes', 'paliers_prix', 'attributs_produit',
    'etiquettes', 'etiquettes_produit', 'collections',
    'collections_produits', 'mouvements_stock', 'avis'
  ]
  loop
    execute format('drop policy if exists vendeur_tout on %I', nom_table);
    execute format(
      'create policy vendeur_tout on %I for all to authenticated
         using (est_vendeur()) with check (est_vendeur())',
      nom_table
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- utilisateurs : chacun voit et modifie son propre profil
-- ---------------------------------------------------------------------
drop policy if exists utilisateurs_lecture on utilisateurs;
create policy utilisateurs_lecture on utilisateurs for select to authenticated
  using (id = auth.uid() or est_vendeur());

drop policy if exists utilisateurs_modification on utilisateurs;
create policy utilisateurs_modification on utilisateurs for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Un client ne peut JAMAIS modifier son role ni son statut actif :
-- on n'autorise la modification que de ces colonnes.
revoke update on utilisateurs from authenticated, anon;
grant update (nom, telephone, photo_url, langue, derniere_connexion)
  on utilisateurs to authenticated;

-- ---------------------------------------------------------------------
-- adresses : un client gere les siennes, le vendeur les lit
-- ---------------------------------------------------------------------
drop policy if exists adresses_client on adresses;
create policy adresses_client on adresses for all to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

drop policy if exists adresses_vendeur_lecture on adresses;
create policy adresses_vendeur_lecture on adresses for select to authenticated
  using (est_vendeur());

-- ---------------------------------------------------------------------
-- Catalogue : lecture publique de ce qui est publie
-- ---------------------------------------------------------------------
drop policy if exists categories_lecture on categories;
create policy categories_lecture on categories for select to anon, authenticated
  using (actif);

drop policy if exists produits_lecture on produits;
create policy produits_lecture on produits for select to anon, authenticated
  using (statut in ('publie', 'rupture', 'bientot_disponible'));

-- Les tables liees a un produit suivent la visibilite du produit
-- (la regle de la table produits s'applique aussi dans ces verifications)
drop policy if exists medias_produit_lecture on medias_produit;
create policy medias_produit_lecture on medias_produit for select to anon, authenticated
  using (exists (select 1 from produits p where p.id = produit_id));

drop policy if exists variantes_lecture on variantes;
create policy variantes_lecture on variantes for select to anon, authenticated
  using (actif and exists (select 1 from produits p where p.id = produit_id));

drop policy if exists paliers_prix_lecture on paliers_prix;
create policy paliers_prix_lecture on paliers_prix for select to anon, authenticated
  using (exists (select 1 from variantes v where v.id = variante_id));

drop policy if exists attributs_produit_lecture on attributs_produit;
create policy attributs_produit_lecture on attributs_produit for select to anon, authenticated
  using (exists (select 1 from produits p where p.id = produit_id));

drop policy if exists etiquettes_lecture on etiquettes;
create policy etiquettes_lecture on etiquettes for select to anon, authenticated
  using (actif);

drop policy if exists etiquettes_produit_lecture on etiquettes_produit;
create policy etiquettes_produit_lecture on etiquettes_produit for select to anon, authenticated
  using (exists (select 1 from produits p where p.id = produit_id));

drop policy if exists collections_lecture on collections;
create policy collections_lecture on collections for select to anon, authenticated
  using (actif);

drop policy if exists collections_produits_lecture on collections_produits;
create policy collections_produits_lecture on collections_produits for select to anon, authenticated
  using (
    exists (select 1 from collections c where c.id = collection_id)
    and exists (select 1 from produits p where p.id = produit_id)
  );

-- couts_variantes et mouvements_stock : AUCUNE regle pour les clients,
-- seule la regle "vendeur_tout" s'applique. Ils ne voient donc rien.

-- ---------------------------------------------------------------------
-- favoris : chacun gere les siens
-- ---------------------------------------------------------------------
drop policy if exists favoris_client on favoris;
create policy favoris_client on favoris for all to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

-- ---------------------------------------------------------------------
-- avis : visibles apres validation ; un client ne peut pas se valider
-- ---------------------------------------------------------------------
drop policy if exists avis_lecture on avis;
create policy avis_lecture on avis for select to anon, authenticated
  using (valide or utilisateur_id = auth.uid());

drop policy if exists avis_ajout on avis;
create policy avis_ajout on avis for insert to authenticated
  with check (utilisateur_id = auth.uid() and valide = false);

drop policy if exists avis_modification on avis;
create policy avis_modification on avis for update to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid() and valide = false);

drop policy if exists avis_suppression on avis;
create policy avis_suppression on avis for delete to authenticated
  using (utilisateur_id = auth.uid());