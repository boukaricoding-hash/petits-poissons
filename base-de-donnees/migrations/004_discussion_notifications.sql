-- =====================================================================
-- 004 : discussion (chat) et notifications
-- Tables : conversations, messages, notifications, abonnements_push
-- Ce fichier peut etre relance sans danger (if not exists).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Conversations : un fil de discussion entre un client et le vendeur
-- ---------------------------------------------------------------------
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references utilisateurs (id) on delete cascade,
  commande_id uuid references commandes (id) on delete set null,
  dernier_message text,
  dernier_message_le timestamptz,
  nombre_messages integer not null default 0 check (nombre_messages >= 0),
  non_lus_client integer not null default 0 check (non_lus_client >= 0),
  non_lus_vendeur integer not null default 0 check (non_lus_vendeur >= 0),
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Messages : texte, image, video, audio ou capture de paiement
-- ---------------------------------------------------------------------
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations (id) on delete cascade,
  auteur_id uuid not null references utilisateurs (id) on delete cascade,
  texte text,
  type text not null default 'texte'
    check (type in ('texte', 'image', 'video', 'audio', 'capture_paiement')),
  fichier_url text,
  lu boolean not null default false,
  cree_le timestamptz not null default now(),
  -- Un message doit contenir du texte ou un fichier
  check (texte is not null or fichier_url is not null)
);

-- ---------------------------------------------------------------------
-- Notifications dans l'application (la cloche)
-- ---------------------------------------------------------------------
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references utilisateurs (id) on delete cascade,
  type text not null,
  titre text not null,
  texte text,
  lien text,
  lue boolean not null default false,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Appareils inscrits aux alertes sur le telephone
-- ---------------------------------------------------------------------
create table if not exists abonnements_push (
  id uuid primary key default gen_random_uuid(),
  utilisateur_id uuid not null references utilisateurs (id) on delete cascade,
  endpoint text not null unique,
  cle_p256dh text not null,
  cle_auth text not null,
  appareil text,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------
create index if not exists idx_conversations_client on conversations (client_id);
create index if not exists idx_conversations_commande on conversations (commande_id);
create index if not exists idx_conversations_dernier on conversations (dernier_message_le desc);
create index if not exists idx_messages_conversation on messages (conversation_id, cree_le);
create index if not exists idx_notifications_utilisateur on notifications (utilisateur_id, cree_le desc);
create index if not exists idx_abonnements_push_utilisateur on abonnements_push (utilisateur_id);

-- ---------------------------------------------------------------------
-- Securite : tout est verrouille jusqu'aux regles de politiques_acces.sql
-- ---------------------------------------------------------------------
alter table conversations enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;
alter table abonnements_push enable row level security;