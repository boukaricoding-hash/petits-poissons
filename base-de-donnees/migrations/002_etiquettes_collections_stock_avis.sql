-- =====================================================================
-- 002 : etiquettes, collections, stock, favoris et avis
-- Tables : etiquettes, etiquettes_produit, collections,
--          collections_produits, mouvements_stock, favoris, avis
-- Ce fichier peut etre relance sans danger (if not exists).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Etiquettes (Nouveau, Vedette, Promo...) : le vendeur en invente quand il veut
-- ---------------------------------------------------------------------
create table if not exists etiquettes (
  id uuid primary key default gen_random_uuid(),
  nom text not null unique,
  couleur text not null default '#1d4e89',
  icone text,
  ordre integer not null default 0,
  actif boolean not null default true
);

-- Etiquette posee sur un produit, avec une periode facultative
create table if not exists etiquettes_produit (
  id uuid primary key default gen_random_uuid(),
  produit_id uuid not null references produits (id) on delete cascade,
  etiquette_id uuid not null references etiquettes (id) on delete cascade,
  debut timestamptz,
  fin timestamptz
);

-- ---------------------------------------------------------------------
-- Collections : "Arrivage du jour", "Promotions de la semaine"...
-- ---------------------------------------------------------------------
create table if not exists collections (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  description text,
  image_url text,
  ordre integer not null default 0,
  actif boolean not null default true,
  debut timestamptz,
  fin timestamptz
);

create table if not exists collections_produits (
  collection_id uuid not null references collections (id) on delete cascade,
  produit_id uuid not null references produits (id) on delete cascade,
  ordre integer not null default 0,
  primary key (collection_id, produit_id)
);

-- ---------------------------------------------------------------------
-- Stock : chaque entree, vente, perte ou correction est enregistree
-- ---------------------------------------------------------------------
create table if not exists mouvements_stock (
  id uuid primary key default gen_random_uuid(),
  variante_id uuid not null references variantes (id) on delete cascade,
  type text not null check (type in ('entree', 'vente', 'perte', 'correction')),
  quantite integer not null,
  motif text,
  auteur_id uuid references utilisateurs (id) on delete set null,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Favoris et avis des clients
-- ---------------------------------------------------------------------
create table if not exists favoris (
  utilisateur_id uuid not null references utilisateurs (id) on delete cascade,
  produit_id uuid not null references produits (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (utilisateur_id, produit_id)
);

-- Un avis par client et par produit, visible seulement apres validation
create table if not exists avis (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references utilisateurs (id) on delete cascade,
  produit_id uuid not null references produits (id) on delete cascade,
  note integer not null check (note between 1 and 5),
  commentaire text,
  photos text[] not null default '{}',
  valide boolean not null default false,
  cree_le timestamptz not null default now(),
  unique (utilisateur_id, produit_id)
);

-- ---------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------
create index if not exists idx_etiquettes_produit_produit on etiquettes_produit (produit_id);
create index if not exists idx_etiquettes_produit_etiquette on etiquettes_produit (etiquette_id);
create index if not exists idx_collections_produits_produit on collections_produits (produit_id);
create index if not exists idx_mouvements_stock_variante on mouvements_stock (variante_id);
create index if not exists idx_favoris_produit on favoris (produit_id);
create index if not exists idx_avis_produit on avis (produit_id);

-- ---------------------------------------------------------------------
-- Securite : tout est verrouille jusqu'aux regles de politiques_acces.sql
-- ---------------------------------------------------------------------
alter table etiquettes enable row level security;
alter table etiquettes_produit enable row level security;
alter table collections enable row level security;
alter table collections_produits enable row level security;
alter table mouvements_stock enable row level security;
alter table favoris enable row level security;
alter table avis enable row level security;