-- =====================================================================
-- 006 : fonctions automatiques
-- 1. Discussion : dernier message, compteurs de non lus, marquer comme lu
-- 2. Commandes : total d'une ligne, total des produits, total final
-- (Le numero de commande PP-00001... est deja gere dans le fichier 003.)
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Discussion
-- ---------------------------------------------------------------------

-- A chaque nouveau message : on met a jour la conversation.
-- Si l'auteur est le client, c'est le vendeur qui a un message de plus a lire,
-- et inversement.
create or replace function mettre_a_jour_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client uuid;
begin
  select client_id into v_client
  from public.conversations
  where id = new.conversation_id;

  update public.conversations
  set
    dernier_message = coalesce(
      left(new.texte, 200),
      case new.type
        when 'image' then 'Photo'
        when 'video' then 'Video'
        when 'audio' then 'Message vocal'
        when 'capture_paiement' then 'Capture de paiement'
        else 'Fichier'
      end
    ),
    dernier_message_le = new.cree_le,
    nombre_messages = nombre_messages + 1,
    non_lus_vendeur = non_lus_vendeur + (case when new.auteur_id = v_client then 1 else 0 end),
    non_lus_client = non_lus_client + (case when new.auteur_id <> v_client then 1 else 0 end)
  where id = new.conversation_id;

  return new;
end;
$$;

drop trigger if exists messages_apres_ajout on messages;
create trigger messages_apres_ajout
  after insert on messages
  for each row execute function mettre_a_jour_conversation();

-- Appelee par l'application quand quelqu'un ouvre une conversation :
-- marque comme lus les messages de l'autre personne et remet le compteur a 0.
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
  elsif v_client = auth.uid() then
    update public.messages
    set lu = true
    where conversation_id = p_conversation_id and auteur_id <> v_client and not lu;

    update public.conversations
    set non_lus_client = 0
    where id = p_conversation_id;
  end if;
end;
$$;

revoke all on function marquer_conversation_lue(uuid) from public, anon;
grant execute on function marquer_conversation_lue(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 2. Commandes
-- ---------------------------------------------------------------------

-- Total d'une ligne = quantite x prix unitaire (jamais fourni par l'application)
create or replace function calculer_total_ligne()
returns trigger
language plpgsql
as $$
begin
  new.total_ligne = new.quantite * new.prix_unitaire;
  return new;
end;
$$;

drop trigger if exists lignes_commande_total_ligne on lignes_commande;
create trigger lignes_commande_total_ligne
  before insert or update on lignes_commande
  for each row execute function calculer_total_ligne();

-- Total des produits = somme des lignes de la commande
create or replace function recalculer_total_commande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_commande uuid;
begin
  if tg_op = 'DELETE' then
    v_commande := old.commande_id;
  else
    v_commande := new.commande_id;
  end if;

  update public.commandes
  set total_produits = coalesce(
    (select sum(total_ligne) from public.lignes_commande where commande_id = v_commande),
    0
  )
  where id = v_commande;

  return null;
end;
$$;

drop trigger if exists lignes_commande_total_commande on lignes_commande;
create trigger lignes_commande_total_commande
  after insert or update or delete on lignes_commande
  for each row execute function recalculer_total_commande();

-- Total final = produits + livraison - remise (jamais en dessous de zero)
create or replace function calculer_total_final()
returns trigger
language plpgsql
as $$
begin
  new.total_final = greatest(
    new.total_produits + new.frais_livraison - new.remise,
    0
  );
  return new;
end;
$$;

drop trigger if exists commandes_total_final on commandes;
create trigger commandes_total_final
  before insert or update on commandes
  for each row execute function calculer_total_final();