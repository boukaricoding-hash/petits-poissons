-- =====================================================================
-- 005 : boutique, bannieres, achats, depenses, FAQ et gestion
-- Tables : parametres_boutique, medias_boutique, bannieres, fournisseurs,
--          achats, depenses, faq, pages_legales, notes_clients,
--          journal_audit, parametres_application
-- Ce fichier peut etre relance sans danger (if not exists).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Boutique : une seule ligne (id = 1), modifiable par le vendeur
-- ---------------------------------------------------------------------
create table if not exists parametres_boutique (
  id integer primary key default 1 check (id = 1),
  nom text not null default 'Petits Poissons',
  logo_url text,
  presentation text,
  histoire text,
  horaires text,
  zones_livrees text,
  conditions_paiement text,
  conditions_livraison text,
  modifie_le timestamptz not null default now()
);

-- Photos et videos de toi, de ton etal et du marche (pour rassurer)
create table if not exists medias_boutique (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('image', 'video')),
  url text not null,
  miniature_url text,
  legende text,
  section text not null default 'autre'
    check (section in ('vendeur', 'etal', 'marche', 'autre')),
  ordre integer not null default 0,
  actif boolean not null default true
);

-- Bandeaux de l'accueil et promotions
create table if not exists bannieres (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  sous_titre text,
  image_url text,
  lien text,
  debut timestamptz,
  fin timestamptz,
  ordre integer not null default 0,
  actif boolean not null default true
);

-- ---------------------------------------------------------------------
-- Achats, depenses et fournisseurs (pour le benefice reel)
-- ---------------------------------------------------------------------
create table if not exists fournisseurs (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  telephone text,
  lieu text,
  notes text,
  actif boolean not null default true,
  cree_le timestamptz not null default now()
);

create table if not exists achats (
  id uuid primary key default gen_random_uuid(),
  fournisseur_id uuid references fournisseurs (id) on delete set null,
  produit_id uuid references produits (id) on delete set null,
  variante_id uuid references variantes (id) on delete set null,
  description text,
  quantite numeric(12, 2) not null check (quantite > 0),
  cout_total numeric(12, 2) not null check (cout_total >= 0),
  date_achat date not null default current_date,
  notes text,
  cree_le timestamptz not null default now()
);

create table if not exists depenses (
  id uuid primary key default gen_random_uuid(),
  categorie text not null default 'autre'
    check (categorie in ('transport', 'glace', 'sacs', 'credit_telephone', 'autre')),
  libelle text not null,
  montant numeric(12, 2) not null check (montant >= 0),
  date_depense date not null default current_date,
  notes text,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Pages d'information
-- ---------------------------------------------------------------------
create table if not exists faq (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  reponse text not null,
  ordre integer not null default 0,
  actif boolean not null default true
);

-- Conditions d'achat, de livraison... (slug = nom court dans l'adresse)
create table if not exists pages_legales (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  slug text not null unique,
  contenu text not null default '',
  actif boolean not null default true,
  modifie_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Gestion interne
-- ---------------------------------------------------------------------

-- Tes notes privees sur un client
create table if not exists notes_clients (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references utilisateurs (id) on delete cascade,
  note text not null,
  auteur_id uuid references utilisateurs (id) on delete set null,
  cree_le timestamptz not null default now()
);

-- Historique des changements importants
create table if not exists journal_audit (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid references utilisateurs (id) on delete set null,
  action text not null,
  table_concernee text,
  enregistrement_id text,
  details jsonb not null default '{}'::jsonb,
  cree_le timestamptz not null default now()
);

-- Mode maintenance, message d'annonce, version : une seule ligne (id = 1)
create table if not exists parametres_application (
  id integer primary key default 1 check (id = 1),
  mode_maintenance boolean not null default false,
  message_annonce text,
  version text not null default '1.0.0',
  modifie_le timestamptz not null default now()
);

-- Lignes de depart (une seule ligne chacune)
insert into parametres_boutique (id) values (1) on conflict (id) do nothing;
insert into parametres_application (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------
create index if not exists idx_medias_boutique_section on medias_boutique (section, ordre);
create index if not exists idx_achats_date on achats (date_achat desc);
create index if not exists idx_achats_fournisseur on achats (fournisseur_id);
create index if not exists idx_achats_variante on achats (variante_id);
create index if not exists idx_depenses_date on depenses (date_depense desc);
create index if not exists idx_notes_clients_client on notes_clients (client_id);
create index if not exists idx_journal_audit_date on journal_audit (cree_le desc);

-- ---------------------------------------------------------------------
-- Mise a jour automatique de la date de modification
-- (la fonction mettre_a_jour_modifie_le vient du fichier 001)
-- ---------------------------------------------------------------------
drop trigger if exists parametres_boutique_modifie_le on parametres_boutique;
create trigger parametres_boutique_modifie_le
  before update on parametres_boutique
  for each row execute function mettre_a_jour_modifie_le();

drop trigger if exists pages_legales_modifie_le on pages_legales;
create trigger pages_legales_modifie_le
  before update on pages_legales
  for each row execute function mettre_a_jour_modifie_le();

drop trigger if exists parametres_application_modifie_le on parametres_application;
create trigger parametres_application_modifie_le
  before update on parametres_application
  for each row execute function mettre_a_jour_modifie_le();

-- ---------------------------------------------------------------------
-- Securite : tout est verrouille jusqu'aux regles de politiques_acces.sql
-- ---------------------------------------------------------------------
alter table parametres_boutique enable row level security;
alter table medias_boutique enable row level security;
alter table bannieres enable row level security;
alter table fournisseurs enable row level security;
alter table achats enable row level security;
alter table depenses enable row level security;
alter table faq enable row level security;
alter table pages_legales enable row level security;
alter table notes_clients enable row level security;
alter table journal_audit enable row level security;
alter table parametres_application enable row level security;