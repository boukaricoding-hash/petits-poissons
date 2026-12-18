-- Donnees d'exemple du jour 7 (a supprimer ou adapter le jour 14)
-- Peut etre relance sans doublon.

insert into zones_livraison (nom, frais, delai_estime, ordre)
select z.nom, z.frais, z.delai, z.ordre
from (values
  ('Centre-ville', 500, '30 à 45 min', 1),
  ('Bè', 700, '45 min à 1 h', 2),
  ('Agoè', 1000, '1 h à 1 h 30', 3)
) as z(nom, frais, delai, ordre)
where not exists (select 1 from zones_livraison e where e.nom = z.nom);

insert into creneaux_livraison (libelle, heure_debut, heure_fin, ordre)
select c.libelle, c.debut, c.fin, c.ordre
from (values
  ('Matin (8 h - 11 h)', '08:00'::time, '11:00'::time, 1),
  ('Midi (11 h - 14 h)', '11:00'::time, '14:00'::time, 2),
  ('Fin de journée (16 h - 19 h)', '16:00'::time, '19:00'::time, 3)
) as c(libelle, debut, fin, ordre)
where not exists (select 1 from creneaux_livraison e where e.libelle = c.libelle);

insert into coupons (code, description, type_remise, valeur)
values ('BIENVENUE', '10 % de réduction', 'pourcentage', 10)
on conflict (code) do nothing;

insert into coupons (code, description, type_remise, valeur)
values ('MERCI500', '500 FCFA de réduction', 'montant', 500)
on conflict (code) do nothing;
