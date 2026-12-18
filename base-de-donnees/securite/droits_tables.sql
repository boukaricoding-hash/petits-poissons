-- =====================================================================
-- Droits de base sur les tables (GRANT)
-- Les droits disent QUELLES tables un role peut toucher ; les politiques
-- (politiques_acces.sql) disent QUELLES LIGNES. Il faut les deux.
-- Les tables des jours suivants seront ajoutees a la fin de ce fichier.
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- Visiteurs non connectes : lecture du catalogue public uniquement.
-- Aucun droit sur couts_variantes, mouvements_stock, utilisateurs...
grant select on
  categories, produits, medias_produit, variantes, paliers_prix,
  attributs_produit, etiquettes, etiquettes_produit, collections,
  collections_produits, avis
to anon;

-- Clients connectes et vendeur : les politiques decident ligne par ligne.
-- couts_variantes et mouvements_stock ne reviennent qu'au vendeur
-- (aucune politique pour les clients).
grant select, insert, update, delete on
  adresses, categories, produits, medias_produit, variantes,
  couts_variantes, paliers_prix, attributs_produit, etiquettes,
  etiquettes_produit, collections, collections_produits,
  mouvements_stock, favoris, avis
to authenticated;

-- utilisateurs : lecture seulement ici. La modification est limitee aux
-- colonnes autorisees dans politiques_acces.sql (jamais role ni actif).
grant select on utilisateurs to authenticated;