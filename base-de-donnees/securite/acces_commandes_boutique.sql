-- =====================================================================
-- Droits et regles d'acces des tables des fichiers 003, 004 et 005
-- Les droits (grant) disent QUELLES tables un role peut toucher ;
-- les politiques disent QUELLES LIGNES. Il faut les deux.
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

-- ---------------------------------------------------------------------
-- DROITS
-- ---------------------------------------------------------------------

-- Numero de commande automatique
grant usage, select on sequence sequence_numero_commande to authenticated;

-- Visiteurs non connectes : pages d'information uniquement
grant select on
  zones_livraison, creneaux_livraison, parametres_boutique, medias_boutique,
  bannieres, faq, pages_legales, parametres_application
to anon;

-- Clients connectes et vendeur : tous les droits, les politiques filtrent
grant select, insert, update, delete on
  paniers, lignes_panier, zones_livraison, creneaux_livraison, coupons,
  couts_lignes_commande, abonnements_push, medias_boutique, bannieres,
  fournisseurs, achats, depenses, faq, pages_legales, notes_clients
to authenticated;

-- Commandes et ce qui s'y rattache : jamais supprimees
grant select, insert, update on
  commandes, lignes_commande, historique_statuts, paiements,
  annulations, remboursements
to authenticated;

-- Reglages : une seule ligne chacun, modifiable
grant select, update on parametres_boutique, parametres_application to authenticated;

grant select, insert on journal_audit to authenticated;

-- Notifications : on peut seulement marquer "lue" ou supprimer
grant select, insert, delete on notifications to authenticated;
grant update (lue) on notifications to authenticated;

-- Discussion : un client peut ouvrir une conversation et ecrire un message.
-- Les compteurs et le dernier message sont geres par des fonctions.
grant select on conversations, messages to authenticated;
grant insert (client_id, commande_id) on conversations to authenticated;
grant insert (conversation_id, auteur_id, texte, type, fichier_url)
  on messages to authenticated;

-- ---------------------------------------------------------------------
-- Le vendeur a tous les droits permis ci-dessus sur ces tables
-- ---------------------------------------------------------------------
do $$
declare
  nom_table text;
begin
  foreach nom_table in array array[
    'paniers', 'lignes_panier', 'zones_livraison', 'creneaux_livraison',
    'coupons', 'commandes', 'lignes_commande', 'couts_lignes_commande',
    'historique_statuts', 'paiements', 'annulations', 'remboursements',
    'conversations', 'messages', 'notifications', 'abonnements_push',
    'parametres_boutique', 'medias_boutique', 'bannieres', 'fournisseurs',
    'achats', 'depenses', 'faq', 'pages_legales', 'notes_clients',
    'journal_audit', 'parametres_application'
  ]
  loop
    execute format('drop policy if exists vendeur_tout on %I', nom_table);
    execute format(
      'create policy vendeur_tout on %I for all to authenticated
         using (est_vendeur()) with check (est_vendeur())',
      nom_table
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Panier : chacun le sien
-- ---------------------------------------------------------------------
drop policy if exists paniers_client on paniers;
create policy paniers_client on paniers for all to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

drop policy if exists lignes_panier_client on lignes_panier;
create policy lignes_panier_client on lignes_panier for all to authenticated
  using (exists (
    select 1 from paniers p
    where p.id = panier_id and p.utilisateur_id = auth.uid()
  ))
  with check (exists (
    select 1 from paniers p
    where p.id = panier_id and p.utilisateur_id = auth.uid()
  ));

-- ---------------------------------------------------------------------
-- Livraison : lisible par tous
-- ---------------------------------------------------------------------
drop policy if exists zones_lecture on zones_livraison;
create policy zones_lecture on zones_livraison for select to anon, authenticated
  using (actif);

drop policy if exists creneaux_lecture on creneaux_livraison;
create policy creneaux_lecture on creneaux_livraison for select to anon, authenticated
  using (actif);

-- coupons, couts_lignes_commande : aucune regle pour les clients.
-- Le coupon sera verifie par une fonction au jour 7.

-- ---------------------------------------------------------------------
-- Commandes : un client lit seulement les siennes (lecture seule)
-- ---------------------------------------------------------------------
drop policy if exists commandes_client_lecture on commandes;
create policy commandes_client_lecture on commandes for select to authenticated
  using (client_id = auth.uid());

drop policy if exists lignes_commande_client_lecture on lignes_commande;
create policy lignes_commande_client_lecture on lignes_commande for select to authenticated
  using (exists (select 1 from commandes o where o.id = commande_id));

drop policy if exists historique_statuts_client_lecture on historique_statuts;
create policy historique_statuts_client_lecture on historique_statuts for select to authenticated
  using (exists (select 1 from commandes o where o.id = commande_id));

drop policy if exists paiements_client_lecture on paiements;
create policy paiements_client_lecture on paiements for select to authenticated
  using (exists (select 1 from commandes o where o.id = commande_id));

drop policy if exists annulations_client_lecture on annulations;
create policy annulations_client_lecture on annulations for select to authenticated
  using (exists (select 1 from commandes o where o.id = commande_id));

drop policy if exists remboursements_client_lecture on remboursements;
create policy remboursements_client_lecture on remboursements for select to authenticated
  using (exists (select 1 from commandes o where o.id = commande_id));

-- ---------------------------------------------------------------------
-- Discussion
-- ---------------------------------------------------------------------
drop policy if exists conversations_client_lecture on conversations;
create policy conversations_client_lecture on conversations for select to authenticated
  using (client_id = auth.uid());

-- Un client ouvre une conversation a son nom, liee a l'une de SES commandes
drop policy if exists conversations_client_ajout on conversations;
create policy conversations_client_ajout on conversations for insert to authenticated
  with check (
    client_id = auth.uid()
    and (commande_id is null
         or exists (select 1 from commandes o where o.id = commande_id))
  );

drop policy if exists messages_lecture on messages;
create policy messages_lecture on messages for select to authenticated
  using (exists (select 1 from conversations c where c.id = conversation_id));

-- On ecrit seulement sous son propre nom, dans une conversation visible
drop policy if exists messages_ajout on messages;
create policy messages_ajout on messages for insert to authenticated
  with check (
    auteur_id = auth.uid()
    and exists (select 1 from conversations c where c.id = conversation_id)
  );

-- ---------------------------------------------------------------------
-- Notifications et appareils
-- ---------------------------------------------------------------------
drop policy if exists notifications_lecture on notifications;
create policy notifications_lecture on notifications for select to authenticated
  using (utilisateur_id = auth.uid());

drop policy if exists notifications_modification on notifications;
create policy notifications_modification on notifications for update to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

drop policy if exists notifications_suppression on notifications;
create policy notifications_suppression on notifications for delete to authenticated
  using (utilisateur_id = auth.uid());

drop policy if exists abonnements_push_client on abonnements_push;
create policy abonnements_push_client on abonnements_push for all to authenticated
  using (utilisateur_id = auth.uid())
  with check (utilisateur_id = auth.uid());

-- ---------------------------------------------------------------------
-- Boutique et pages d'information : lisibles par tous
-- ---------------------------------------------------------------------
drop policy if exists parametres_boutique_lecture on parametres_boutique;
create policy parametres_boutique_lecture on parametres_boutique for select to anon, authenticated
  using (true);

drop policy if exists medias_boutique_lecture on medias_boutique;
create policy medias_boutique_lecture on medias_boutique for select to anon, authenticated
  using (actif);

drop policy if exists bannieres_lecture on bannieres;
create policy bannieres_lecture on bannieres for select to anon, authenticated
  using (
    actif
    and (debut is null or debut <= now())
    and (fin is null or fin >= now())
  );

drop policy if exists faq_lecture on faq;
create policy faq_lecture on faq for select to anon, authenticated
  using (actif);

drop policy if exists pages_legales_lecture on pages_legales;
create policy pages_legales_lecture on pages_legales for select to anon, authenticated
  using (actif);

drop policy if exists parametres_application_lecture on parametres_application;
create policy parametres_application_lecture on parametres_application for select to anon, authenticated
  using (true);

-- fournisseurs, achats, depenses, notes_clients, journal_audit :
-- aucune regle pour les clients, vendeur uniquement.