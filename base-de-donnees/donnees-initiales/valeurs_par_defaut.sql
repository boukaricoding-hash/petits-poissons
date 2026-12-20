-- Valeurs par defaut de la boutique. Peut etre relance sans danger : aucun doublon.

-- Etiquettes
insert into etiquettes (nom, couleur, ordre) values
  ('Nouveau', '#16a34a', 1),
  ('Vedette', '#1d4e89', 2),
  ('Promotion', '#dc2626', 3),
  ('Priorité', '#d97706', 4),
  ('Nouveau venu', '#7c3aed', 5)
on conflict (nom) do nothing;

-- Collections (rayons de l'accueil)
insert into collections (nom, description, ordre)
select v.nom, v.description, v.ordre
from (values
  ('Arrivage du jour', 'Ce qui vient d''arriver', 1),
  ('Promotions de la semaine', 'Les bonnes affaires du moment', 2)
) as v(nom, description, ordre)
where not exists (select 1 from collections c where c.nom = v.nom);

-- Categories
insert into categories (nom, description, ordre)
select v.nom, v.description, v.ordre
from (values
  ('Poissons frais', 'Arrivage du marché', 1),
  ('Poissons fumés', 'Fumés et prêts à cuisiner', 2)
) as v(nom, description, ordre)
where not exists (select 1 from categories c where c.nom = v.nom);

-- Zones de livraison (frais a ajuster)
insert into zones_livraison (nom, frais, delai_estime, ordre)
select v.nom, v.frais, v.delai, v.ordre
from (values
  ('Centre-ville', 500, '30 à 45 min', 1),
  ('Bè', 700, '45 min à 1 h', 2),
  ('Agoè', 1000, '1 h à 1 h 30', 3)
) as v(nom, frais, delai, ordre)
where not exists (select 1 from zones_livraison z where z.nom = v.nom);

-- Creneaux de livraison
insert into creneaux_livraison (libelle, heure_debut, heure_fin, ordre)
select v.libelle, v.debut, v.fin, v.ordre
from (values
  ('Matin (8 h - 11 h)', '08:00'::time, '11:00'::time, 1),
  ('Midi (11 h - 14 h)', '11:00'::time, '14:00'::time, 2),
  ('Fin de journée (16 h - 19 h)', '16:00'::time, '19:00'::time, 3)
) as v(libelle, debut, fin, ordre)
where not exists (select 1 from creneaux_livraison c where c.libelle = v.libelle);

-- Verification : nombre de lignes apres insertion
select 'etiquettes' as "table", count(*) as lignes from etiquettes
union all select 'collections', count(*) from collections
union all select 'categories', count(*) from categories
union all select 'zones_livraison', count(*) from zones_livraison
union all select 'creneaux_livraison', count(*) from creneaux_livraison;