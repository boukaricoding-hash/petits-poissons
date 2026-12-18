-- =====================================================================
-- 010 : discussion en temps reel et notifications (jour 10)
-- 1. Temps reel sur messages, conversations et notifications
-- 2. Une seule conversation par client (liee a une commande au choix)
-- 3. Fonctions : ouvrir_conversation, ouvrir_conversation_commande,
--    lier_conversation_commande, marquer_conversation_lue (mise a jour)
-- 4. Notifications automatiques : nouvelle commande, nouveau message
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Temps reel
-- ---------------------------------------------------------------------
do $$
declare
  nom_table text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach nom_table in array array['messages', 'conversations', 'notifications']
    loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = nom_table
      ) then
        execute format('alter publication supabase_realtime add table public.%I', nom_table);
      end if;
    end loop;
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Une conversation par client + longueur maximale d'un message
-- ---------------------------------------------------------------------
create unique index if not exists idx_conversations_un_par_client
  on conversations (client_id);

alter table messages drop constraint if exists messages_texte_longueur;
alter table messages add constraint messages_texte_longueur
  check (texte is null or char_length(texte) <= 2000);

-- ---------------------------------------------------------------------
-- 3a. Le client ouvre SA conversation (creee si elle n'existe pas).
--     Si une commande est donnee et qu'elle lui appartient, la
--     conversation est liee a cette commande.
-- ---------------------------------------------------------------------
create or replace function ouvrir_conversation(p_commande_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_commande uuid := p_commande_id;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Vous devez être connecté pour discuter avec le vendeur.';
  end if;
  if not exists (select 1 from utilisateurs where id = v_uid and actif) then
    raise exception 'Votre compte ne peut pas utiliser la discussion.';
  end if;

  if v_commande is not null
     and not exists (select 1 from commandes where id = v_commande and client_id = v_uid) then
    v_commande := null;
  end if;

  insert into conversations (client_id, commande_id)
  values (v_uid, v_commande)
  on conflict (client_id) do update
    set commande_id = coalesce(excluded.commande_id, conversations.commande_id)
  returning id into v_id;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 3b. Le vendeur ouvre la conversation du client d'une commande
-- ---------------------------------------------------------------------
create or replace function ouvrir_conversation_commande(p_commande_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client uuid;
  v_id uuid;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  select client_id into v_client from commandes where id = p_commande_id;
  if not found then
    raise exception 'Commande introuvable.';
  end if;
  if v_client is null then
    raise exception 'Cette commande n''a plus de client associé.';
  end if;

  insert into conversations (client_id, commande_id)
  values (v_client, p_commande_id)
  on conflict (client_id) do update set commande_id = excluded.commande_id
  returning id into v_id;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 3c. Le vendeur change (ou retire) la commande liee a une conversation
-- ---------------------------------------------------------------------
create or replace function lier_conversation_commande(
  p_conversation_id uuid,
  p_commande_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client uuid;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  select client_id into v_client from conversations where id = p_conversation_id;
  if not found then
    raise exception 'Conversation introuvable.';
  end if;

  if p_commande_id is not null
     and not exists (select 1 from commandes where id = p_commande_id and client_id = v_client) then
    raise exception 'Cette commande n''appartient pas à ce client.';
  end if;

  update conversations set commande_id = p_commande_id where id = p_conversation_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Notifications
--    ajouter_notification : une seule notification "non lue" par
--    conversation (on la met a jour au lieu d'en creer 50).
--    Non appelable depuis l'application : seulement par les declencheurs.
-- ---------------------------------------------------------------------
create or replace function ajouter_notification(
  p_destinataire uuid,
  p_type text,
  p_titre text,
  p_texte text,
  p_lien text,
  p_regrouper boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_destinataire is null then
    return;
  end if;

  if p_regrouper then
    update notifications
    set titre = p_titre, texte = p_texte, cree_le = now()
    where utilisateur_id = p_destinataire
      and type = p_type
      and lien = p_lien
      and not lue;
    if found then
      return;
    end if;
  end if;

  insert into notifications (utilisateur_id, type, titre, texte, lien)
  values (p_destinataire, p_type, p_titre, p_texte, p_lien);
end;
$$;

revoke all on function ajouter_notification(uuid, text, text, text, text, boolean)
  from public, anon, authenticated;

-- Nouveau message : le vendeur est prevenu d'un message client,
-- le client d'un message du vendeur
create or replace function notifier_nouveau_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client uuid;
  v_nom text;
  v_apercu text;
  v_vendeur uuid;
begin
  select client_id into v_client from conversations where id = new.conversation_id;
  if v_client is null then
    return new;
  end if;

  v_apercu := coalesce(
    left(new.texte, 120),
    case new.type
      when 'image' then 'Photo'
      when 'video' then 'Vidéo'
      when 'audio' then 'Message vocal'
      when 'capture_paiement' then 'Capture de paiement'
      else 'Fichier'
    end
  );

  if new.auteur_id = v_client then
    select nom into v_nom from utilisateurs where id = v_client;
    for v_vendeur in select id from utilisateurs where role = 'vendeur' and actif
    loop
      perform ajouter_notification(
        v_vendeur, 'message',
        'Message de ' || coalesce(v_nom, 'un client'),
        v_apercu,
        '/vendeur/messages/' || new.conversation_id::text,
        true
      );
    end loop;
  else
    perform ajouter_notification(
      v_client, 'message', 'Nouveau message du vendeur', v_apercu, '/messages', true
    );
  end if;

  return new;
end;
$$;

drop trigger if exists messages_notification on messages;
create trigger messages_notification
  after insert on messages
  for each row execute function notifier_nouveau_message();

-- Nouvelle commande : le vendeur est prevenu
create or replace function notifier_nouvelle_commande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vendeur uuid;
begin
  for v_vendeur in select id from utilisateurs where role = 'vendeur' and actif
  loop
    perform ajouter_notification(
      v_vendeur, 'commande',
      'Nouvelle commande ' || new.numero,
      coalesce(new.nom_client, 'Client') || ' - ' || coalesce(new.adresse_quartier, ''),
      '/vendeur/commandes/' || new.id::text,
      false
    );
  end loop;
  return new;
end;
$$;

drop trigger if exists commandes_notification on commandes;
create trigger commandes_notification
  after insert on commandes
  for each row execute function notifier_nouvelle_commande();

-- ---------------------------------------------------------------------
-- Marquer une conversation comme lue (remplace la version du fichier 006) :
-- marque aussi comme lue la notification correspondante.
-- ---------------------------------------------------------------------
create or replace function marquer_conversation_lue(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client uuid;
begin
  select client_id into v_client
  from public.conversations
  where id = p_conversation_id;

  if v_client is null then
    return;
  end if;

  if public.est_vendeur() then
    update public.messages
    set lu = true
    where conversation_id = p_conversation_id and auteur_id = v_client and not lu;

    update public.conversations
    set non_lus_vendeur = 0
    where id = p_conversation_id;

    update public.notifications
    set lue = true
    where utilisateur_id = auth.uid()
      and type = 'message'
      and lien = '/vendeur/messages/' || p_conversation_id::text
      and not lue;
  elsif v_client = auth.uid() then
    update public.messages
    set lu = true
    where conversation_id = p_conversation_id and auteur_id <> v_client and not lu;

    update public.conversations
    set non_lus_client = 0
    where id = p_conversation_id;

    update public.notifications
    set lue = true
    where utilisateur_id = auth.uid()
      and type = 'message'
      and lien = '/messages'
      and not lue;
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- Droits : connectes seulement
-- ---------------------------------------------------------------------
revoke all on function ouvrir_conversation(uuid) from public, anon;
grant execute on function ouvrir_conversation(uuid) to authenticated;

revoke all on function ouvrir_conversation_commande(uuid) from public, anon;
grant execute on function ouvrir_conversation_commande(uuid) to authenticated;

revoke all on function lier_conversation_commande(uuid, uuid) from public, anon;
grant execute on function lier_conversation_commande(uuid, uuid) to authenticated;

revoke all on function marquer_conversation_lue(uuid) from public, anon;
grant execute on function marquer_conversation_lue(uuid) to authenticated;