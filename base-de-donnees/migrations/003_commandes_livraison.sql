-- =====================================================================
-- 003 : paniers, livraison, coupons, commandes et paiements
-- Tables : paniers, lignes_panier, zones_livraison, creneaux_livraison,
--          coupons, commandes, lignes_commande, couts_lignes_commande,
--          historique_statuts, paiements, annulations, remboursements
-- Ce fichier peut etre relance sans danger (if not exists).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Panier : un par client
-- ---------------------------------------------------------------------
create table if not exists paniers (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null unique references utilisateurs (id) on delete cascade,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

create table if not exists lignes_panier (
  id uuid primary key default gen_random_uuid(),
  panier_id uuid not null references paniers (id) on delete cascade,
  variante_id uuid not null references variantes (id) on delete cascade,
  quantite integer not null check (quantite >= 1),
  unique (panier_id, variante_id)
);

-- ---------------------------------------------------------------------
-- Livraison et coupons
-- ---------------------------------------------------------------------
create table if not exists zones_livraison (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  frais numeric(12, 2) not null default 0 check (frais >= 0),
  delai_estime text,
  ordre integer not null default 0,
  actif boolean not null default true
);

create table if not exists creneaux_livraison (
  id uuid primary key default gen_random_uuid(),
  libelle text not null,
  heure_debut time not null,
  heure_fin time not null,
  ordre integer not null default 0,
  actif boolean not null default true
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  type_remise text not null default 'montant'
    check (type_remise in ('montant', 'pourcentage')),
  valeur numeric(12, 2) not null check (valeur > 0),
  debut timestamptz,
  fin timestamptz,
  utilisations_autorisees integer check (utilisations_autorisees >= 1),
  utilisations integer not null default 0 check (utilisations >= 0),
  actif boolean not null default true
);

-- ---------------------------------------------------------------------
-- Commandes
-- ---------------------------------------------------------------------

-- Numero lisible : PP-00001, PP-00002...
create sequence if not exists sequence_numero_commande;

create table if not exists commandes (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique
    default ('PP-' || lpad(nextval('sequence_numero_commande')::text, 5, '0')),
  client_id uuid references utilisateurs (id) on delete set null,
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'paiement_confirme', 'en_preparation',
                      'en_livraison', 'livree', 'annulee')),
  total_produits numeric(12, 2) not null default 0 check (total_produits >= 0),
  frais_livraison numeric(12, 2) not null default 0 check (frais_livraison >= 0),
  remise numeric(12, 2) not null default 0 check (remise >= 0),
  total_final numeric(12, 2) not null default 0 check (total_final >= 0),
  mode_paiement text not null default 'especes'
    check (mode_paiement in ('especes', 'mobile_money')),
  etat_paiement text not null default 'en_attente'
    check (etat_paiement in ('en_attente', 'paye', 'rembourse')),
  coupon_id uuid references coupons (id) on delete set null,
  zone_livraison_id uuid references zones_livraison (id) on delete set null,
  creneau_id uuid references creneaux_livraison (id) on delete set null,
  creneau_souhaite text,
  -- Adresse copiee au moment de la commande (ne change plus apres)
  nom_client text,
  telephone_client text,
  adresse_quartier text,
  adresse_repere text,
  adresse_details text,
  adresse_latitude numeric(9, 6),
  adresse_longitude numeric(9, 6),
  note_client text,
  note_interne text,
  -- Dates de chaque etape
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  paiement_confirme_le timestamptz,
  preparation_le timestamptz,
  livraison_le timestamptz,
  livree_le timestamptz,
  annulee_le timestamptz
);

create table if not exists lignes_commande (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  produit_id uuid references produits (id) on delete set null,
  variante_id uuid references variantes (id) on delete set null,
  -- Noms copies : la commande reste lisible meme si le produit change
  nom_produit text not null,
  nom_variante text,
  quantite integer not null check (quantite >= 1),
  prix_unitaire numeric(12, 2) not null check (prix_unitaire >= 0),
  total_ligne numeric(12, 2) not null check (total_ligne >= 0)
);

-- Prix d'achat au moment de la vente : table reservee au vendeur
create table if not exists couts_lignes_commande (
  ligne_id uuid primary key references lignes_commande (id) on delete cascade,
  prix_achat numeric(12, 2) not null check (prix_achat >= 0)
);

create table if not exists historique_statuts (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  ancien_statut text,
  nouveau_statut text not null,
  auteur_id uuid references utilisateurs (id) on delete set null,
  raison text,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Paiements, annulations, remboursements
-- ---------------------------------------------------------------------
create table if not exists paiements (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  montant numeric(12, 2) not null check (montant >= 0),
  moyen text not null check (moyen in ('especes', 'mobile_money')),
  reference text,
  capture_url text,
  confirme_par uuid references utilisateurs (id) on delete set null,
  confirme_le timestamptz,
  cree_le timestamptz not null default now()
);

create table if not exists annulations (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  motif text not null,
  decide_par uuid references utilisateurs (id) on delete set null,
  cree_le timestamptz not null default now()
);

create table if not exists remboursements (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references commandes (id) on delete cascade,
  montant numeric(12, 2) not null check (montant >= 0),
  motif text,
  decide_par uuid references utilisateurs (id) on delete set null,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------
create index if not exists idx_lignes_panier_panier on lignes_panier (panier_id);
create index if not exists idx_commandes_client on commandes (client_id);
create index if not exists idx_commandes_statut on commandes (statut);
create index if not exists idx_commandes_cree_le on commandes (cree_le desc);
create index if not exists idx_lignes_commande_commande on lignes_commande (commande_id);
create index if not exists idx_historique_statuts_commande on historique_statuts (commande_id);
create index if not exists idx_paiements_commande on paiements (commande_id);
create index if not exists idx_annulations_commande on annulations (commande_id);
create index if not exists idx_remboursements_commande on remboursements (commande_id);

-- ---------------------------------------------------------------------
-- Mise a jour automatique de la date de modification
-- (la fonction mettre_a_jour_modifie_le vient du fichier 001)
-- ---------------------------------------------------------------------
drop trigger if exists paniers_modifie_le on paniers;
create trigger paniers_modifie_le
  before update on paniers
  for each row execute function mettre_a_jour_modifie_le();

drop trigger if exists commandes_modifie_le on commandes;
create trigger commandes_modifie_le
  before update on commandes
  for each row execute function mettre_a_jour_modifie_le();

-- ---------------------------------------------------------------------
-- Securite : tout est verrouille jusqu'aux regles de politiques_acces.sql
-- ---------------------------------------------------------------------
alter table paniers enable row level security;
alter table lignes_panier enable row level security;
alter table zones_livraison enable row level security;
alter table creneaux_livraison enable row level security;
alter table coupons enable row level security;
alter table commandes enable row level security;
alter table lignes_commande enable row level security;
alter table couts_lignes_commande enable row level security;
alter table historique_statuts enable row level security;
alter table paiements enable row level security;
alter table annulations enable row level security;
alter table remboursements enable row level security;