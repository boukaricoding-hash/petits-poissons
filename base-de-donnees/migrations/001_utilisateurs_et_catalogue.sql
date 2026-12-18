-- =====================================================================
-- 001 : utilisateurs, adresses et catalogue
-- Tables : utilisateurs, adresses, categories, produits, medias_produit,
--          variantes, couts_variantes, paliers_prix, attributs_produit
-- Les noms sont en francais, sans accents. Les textes visibles par les
-- clients (avec accents) sont geres dans l'application.
-- Ce fichier peut etre relance sans danger (if not exists).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Comptes et adresses
-- ---------------------------------------------------------------------

-- Un profil par compte d'authentification (client ou vendeur)
create table if not exists utilisateurs (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null,
  telephone text not null unique,
  role text not null default 'client' check (role in ('client', 'vendeur')),
  photo_url text,
  langue text not null default 'fr',
  actif boolean not null default true,
  cree_le timestamptz not null default now(),
  derniere_connexion timestamptz
);

-- Adresses de livraison d'un client
create table if not exists adresses (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references utilisateurs (id) on delete cascade,
  libelle text not null default 'Domicile',
  quartier text not null,
  repere text,
  details text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  par_defaut boolean not null default false,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------

-- Rayons et sous-rayons
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  description text,
  categorie_parente_id uuid references categories (id) on delete set null,
  image_url text,
  ordre integer not null default 0,
  actif boolean not null default true
);

-- Produits (le prix est dans les variantes)
create table if not exists produits (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  description_courte text,
  description_longue text,
  categorie_id uuid references categories (id) on delete set null,
  origine text,
  mots_cles text[] not null default '{}',
  vedette boolean not null default false,
  nouveau boolean not null default false,
  nouveau_venu boolean not null default false,
  prioritaire boolean not null default false,
  rang_priorite integer not null default 0,
  en_promotion boolean not null default false,
  meilleure_vente boolean not null default false,
  statut text not null default 'brouillon'
    check (statut in ('brouillon', 'publie', 'rupture', 'bientot_disponible', 'archive')),
  disponible_a_partir_de timestamptz,
  disponible_jusqua timestamptz,
  nombre_ventes integer not null default 0,
  nombre_vues integer not null default 0,
  champ_libre jsonb not null default '{}'::jsonb,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

-- Photos et videos d'un produit
create table if not exists medias_produit (
  id uuid primary key default gen_random_uuid(),
  produit_id uuid not null references produits (id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  url text not null,
  miniature_url text,
  principale boolean not null default false,
  ordre integer not null default 0,
  texte_alternatif text
);

-- Variantes d'un produit : tas, sachet, kg, petit, grand...
create table if not exists variantes (
  id uuid primary key default gen_random_uuid(),
  produit_id uuid not null references produits (id) on delete cascade,
  nom text not null,
  reference text,
  prix_vente numeric(12, 2) not null check (prix_vente >= 0),
  ancien_prix numeric(12, 2) check (ancien_prix >= 0),
  poids_grammes integer check (poids_grammes >= 0),
  stock integer not null default 0 check (stock >= 0),
  quantite_minimale integer not null default 1 check (quantite_minimale >= 1),
  quantite_maximale integer check (quantite_maximale >= 1),
  ordre integer not null default 0,
  actif boolean not null default true
);

-- Prix d'achat : table separee, reservee au vendeur (voir politiques_acces.sql)
create table if not exists couts_variantes (
  variante_id uuid primary key references variantes (id) on delete cascade,
  prix_achat numeric(12, 2) not null check (prix_achat >= 0)
);

-- Prix degressifs : a partir de X unites, prix unitaire de Y
create table if not exists paliers_prix (
  id uuid primary key default gen_random_uuid(),
  variante_id uuid not null references variantes (id) on delete cascade,
  quantite_a_partir_de integer not null check (quantite_a_partir_de >= 2),
  prix_unitaire numeric(12, 2) not null check (prix_unitaire >= 0)
);

-- Caracteristiques : fraicheur, taille, conservation...
create table if not exists attributs_produit (
  id uuid primary key default gen_random_uuid(),
  produit_id uuid not null references produits (id) on delete cascade,
  nom text not null,
  valeur text not null
);

-- ---------------------------------------------------------------------
-- Index pour accelerer les recherches
-- ---------------------------------------------------------------------
create index if not exists idx_adresses_utilisateur on adresses (utilisateur_id);
create index if not exists idx_categories_parente on categories (categorie_parente_id);
create index if not exists idx_produits_categorie on produits (categorie_id);
create index if not exists idx_produits_statut on produits (statut);
create index if not exists idx_medias_produit on medias_produit (produit_id);
create index if not exists idx_variantes_produit on variantes (produit_id);
create index if not exists idx_paliers_variante on paliers_prix (variante_id);
create index if not exists idx_attributs_produit on attributs_produit (produit_id);

-- ---------------------------------------------------------------------
-- Fonctions automatiques
-- ---------------------------------------------------------------------

-- Met a jour la date de modification d'un produit
create or replace function mettre_a_jour_modifie_le()
returns trigger
language plpgsql
as $$
begin
  new.modifie_le = now();
  return new;
end;
$$;

drop trigger if exists produits_modifie_le on produits;
create trigger produits_modifie_le
  before update on produits
  for each row execute function mettre_a_jour_modifie_le();

-- Cree le profil a l'inscription. Le role n'est JAMAIS lu depuis les
-- donnees envoyees par l'application : tout nouveau compte est client.
create or replace function creer_profil_utilisateur()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.utilisateurs (id, nom, telephone)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nom'), ''), 'Client'),
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'telephone'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

drop trigger if exists a_la_creation_du_compte on auth.users;
create trigger a_la_creation_du_compte
  after insert on auth.users
  for each row execute function creer_profil_utilisateur();

-- ---------------------------------------------------------------------
-- Securite : on verrouille toutes les tables tout de suite.
-- Sans regle d'acces, personne ne peut rien lire ni ecrire.
-- Les regles sont ecrites dans securite/politiques_acces.sql
-- ---------------------------------------------------------------------
alter table utilisateurs enable row level security;
alter table adresses enable row level security;
alter table categories enable row level security;
alter table produits enable row level security;
alter table medias_produit enable row level security;
alter table variantes enable row level security;
alter table couts_variantes enable row level security;
alter table paliers_prix enable row level security;
alter table attributs_produit enable row level security;