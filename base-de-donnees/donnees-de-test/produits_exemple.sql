-- =====================================================================
-- Donnees de test : a supprimer au jour 14.
-- A lancer dans le SQL Editor de Supabase (il contourne les regles d'acces).
-- Les identifiants sont fixes : le fichier peut etre relance sans doublons.
-- =====================================================================

-- Nettoyage des anciennes donnees de test
delete from collections where id = 'f0000000-0000-0000-0000-000000000001';
delete from produits where id in (
  'd0000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000002',
  'd0000000-0000-0000-0000-000000000003',
  'd0000000-0000-0000-0000-000000000004'
);
delete from categories where id in (
  'c0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000002'
);

-- Rayons
insert into categories (id, nom, description, ordre) values
  ('c0000000-0000-0000-0000-000000000001', 'Poissons frais', 'Arrivage du marché', 1),
  ('c0000000-0000-0000-0000-000000000002', 'Poissons fumés', 'Fumés et prêts à cuisiner', 2);

-- Etiquettes (si elles n'existent pas deja)
insert into etiquettes (nom, couleur, ordre) values
  ('Nouveau', '#16a34a', 1),
  ('Vedette', '#1d4e89', 2),
  ('Promotion', '#dc2626', 3),
  ('Priorité', '#d97706', 4)
on conflict (nom) do nothing;

-- Produits (le dernier est un brouillon : il ne doit pas etre visible des clients)
insert into produits
  (id, nom, description_courte, description_longue, categorie_id, origine,
   mots_cles, vedette, nouveau, prioritaire, rang_priorite, en_promotion, statut)
values
  ('d0000000-0000-0000-0000-000000000001', 'Sardines fraîches',
   'Sardines pêchées du jour', 'Sardines très fraîches, idéales grillées ou en sauce.',
   'c0000000-0000-0000-0000-000000000001', 'Port de Lomé',
   array['sardines', 'frais'], true, false, false, 0, true, 'publie'),
  ('d0000000-0000-0000-0000-000000000002', 'Maquereaux',
   'Maquereaux entiers, bien gras', 'Maquereaux de taille moyenne, vendus entiers.',
   'c0000000-0000-0000-0000-000000000001', 'Port de Lomé',
   array['maquereau', 'frais'], false, true, false, 0, false, 'publie'),
  ('d0000000-0000-0000-0000-000000000003', 'Chinchards fumés',
   'Fumés au feu de bois', 'Chinchards fumés artisanalement, se conservent plusieurs jours.',
   'c0000000-0000-0000-0000-000000000002', 'Marché de Lomé',
   array['chinchard', 'fumé'], false, false, true, 1, false, 'publie'),
  ('d0000000-0000-0000-0000-000000000004', 'Anchois (brouillon)',
   'Produit pas encore publié', null,
   'c0000000-0000-0000-0000-000000000001', null,
   array['anchois'], false, false, false, 0, false, 'brouillon');

-- Variantes : prix de vente, ancien prix, stock
insert into variantes
  (id, produit_id, nom, prix_vente, ancien_prix, poids_grammes, stock, ordre)
values
  ('e0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'Tas', 500, 600, 500, 40, 1),
  ('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'Kg', 1800, null, 1000, 25, 2),
  ('e0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000002', 'Petit', 1000, null, 500, 20, 1),
  ('e0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000002', 'Grand', 1500, null, 800, 15, 2),
  ('e0000000-0000-0000-0000-000000000005', 'd0000000-0000-0000-0000-000000000003', 'Tas', 800, null, 400, 30, 1),
  ('e0000000-0000-0000-0000-000000000006', 'd0000000-0000-0000-0000-000000000004', 'Sachet', 400, null, 250, 10, 1);

-- Prix d'achat (table reservee au vendeur)
insert into couts_variantes (variante_id, prix_achat) values
  ('e0000000-0000-0000-0000-000000000001', 350),
  ('e0000000-0000-0000-0000-000000000002', 1300),
  ('e0000000-0000-0000-0000-000000000003', 700),
  ('e0000000-0000-0000-0000-000000000004', 1100),
  ('e0000000-0000-0000-0000-000000000005', 550),
  ('e0000000-0000-0000-0000-000000000006', 250);

-- Prix degressif : sardines au kg, a partir de 5 kg
insert into paliers_prix (variante_id, quantite_a_partir_de, prix_unitaire) values
  ('e0000000-0000-0000-0000-000000000002', 5, 1700);

-- Caracteristiques
insert into attributs_produit (produit_id, nom, valeur) values
  ('d0000000-0000-0000-0000-000000000001', 'Fraîcheur', 'Pêchées du jour'),
  ('d0000000-0000-0000-0000-000000000001', 'Conservation', 'Au frais, à consommer sous 24 h'),
  ('d0000000-0000-0000-0000-000000000003', 'Conservation', 'Jusqu''à 5 jours au frais');

-- Etiquettes posees sur les produits
insert into etiquettes_produit (produit_id, etiquette_id, fin)
select 'd0000000-0000-0000-0000-000000000001', id, null from etiquettes where nom = 'Promotion';
insert into etiquettes_produit (produit_id, etiquette_id, fin)
select 'd0000000-0000-0000-0000-000000000001', id, null from etiquettes where nom = 'Vedette';
insert into etiquettes_produit (produit_id, etiquette_id, fin)
select 'd0000000-0000-0000-0000-000000000002', id, now() + interval '7 days' from etiquettes where nom = 'Nouveau';
insert into etiquettes_produit (produit_id, etiquette_id, fin)
select 'd0000000-0000-0000-0000-000000000003', id, null from etiquettes where nom = 'Priorité';

-- Collection "Arrivage du jour"
insert into collections (id, nom, description, ordre) values
  ('f0000000-0000-0000-0000-000000000001', 'Arrivage du jour', 'Ce qui vient d''arriver', 1);
insert into collections_produits (collection_id, produit_id, ordre) values
  ('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002', 1),
  ('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 2);