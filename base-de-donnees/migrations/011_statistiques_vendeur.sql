-- =====================================================================
-- 011 : statistiques et benefice reel du vendeur (jour 11)
-- Benefice reel d'un jour = produits vendus - cout d'achat de ces produits
--                           - remises - depenses (transport, glace, sacs...)
-- Les achats au marche sont affiches a part : ils ne sont PAS retires une
-- seconde fois, car le cout d'achat des produits vendus est deja compte.
-- Commandes annulees exclues. Ce fichier peut etre relance sans danger.
-- =====================================================================

create or replace function statistiques_vendeur(p_jours integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_jours integer := least(greatest(coalesce(p_jours, 30), 1), 365);
  v_debut date := current_date - (least(greatest(coalesce(p_jours, 30), 1), 365) - 1);
  v_resultat jsonb;
begin
  if not est_vendeur() then
    raise exception 'Action réservée au vendeur.';
  end if;

  with jours as (
    select generate_series(v_debut, current_date, interval '1 day')::date as jour
  ),
  ventes as (
    select o.cree_le::date as jour,
           coalesce(sum(l.total_ligne), 0) as produits_vendus,
           coalesce(sum(l.quantite * coalesce(c.prix_achat, 0)), 0) as cout_achat
    from commandes o
    join lignes_commande l on l.commande_id = o.id
    left join couts_lignes_commande c on c.ligne_id = l.id
    where o.cree_le::date >= v_debut and o.statut <> 'annulee'
    group by 1
  ),
  remises as (
    select cree_le::date as jour, count(*) as commandes, coalesce(sum(remise), 0) as remises
    from commandes
    where cree_le::date >= v_debut and statut <> 'annulee'
    group by 1
  ),
  depenses_jour as (
    select date_depense as jour, sum(montant) as depenses
    from depenses
    where date_depense >= v_debut
    group by 1
  ),
  par_jour as (
    select j.jour,
           coalesce(r.commandes, 0) as commandes,
           coalesce(v.produits_vendus, 0) as ventes,
           coalesce(v.produits_vendus, 0) - coalesce(v.cout_achat, 0) - coalesce(r.remises, 0) as marge,
           coalesce(d.depenses, 0) as depenses
    from jours j
    left join ventes v on v.jour = j.jour
    left join remises r on r.jour = j.jour
    left join depenses_jour d on d.jour = j.jour
  ),
  top_produits as (
    select l.nom_produit as nom,
           sum(l.quantite)::int as quantite,
           sum(l.total_ligne) as ventes,
           sum(l.total_ligne - l.quantite * coalesce(c.prix_achat, 0)) as marge
    from lignes_commande l
    join commandes o on o.id = l.commande_id
    left join couts_lignes_commande c on c.ligne_id = l.id
    where o.cree_le::date >= v_debut and o.statut <> 'annulee'
    group by l.nom_produit
    order by sum(l.quantite) desc
    limit 5
  ),
  top_clients as (
    select coalesce(max(o.nom_client), 'Client') as nom,
           max(o.telephone_client) as telephone,
           count(*)::int as commandes,
           sum(o.total_final) as total
    from commandes o
    where o.cree_le::date >= v_debut and o.statut <> 'annulee' and o.client_id is not null
    group by o.client_id
    order by count(*) desc, sum(o.total_final) desc
    limit 5
  )
  select jsonb_build_object(
    'jours', (
      select coalesce(jsonb_agg(
        jsonb_build_object('jour', jour, 'commandes', commandes, 'ventes', ventes,
                           'marge', marge, 'depenses', depenses, 'benefice', marge - depenses)
        order by jour desc), '[]'::jsonb)
      from par_jour
    ),
    'produits', (
      select coalesce(jsonb_agg(
        jsonb_build_object('nom', nom, 'quantite', quantite, 'ventes', ventes, 'marge', marge)
        order by quantite desc), '[]'::jsonb)
      from top_produits
    ),
    'clients', (
      select coalesce(jsonb_agg(
        jsonb_build_object('nom', nom, 'telephone', telephone, 'commandes', commandes, 'total', total)
        order by commandes desc, total desc), '[]'::jsonb)
      from top_clients
    ),
    'achats', (
      select coalesce(sum(cout_total), 0) from achats where date_achat >= v_debut
    ),
    'nombre_jours', v_jours
  ) into v_resultat;

  return v_resultat;
end;
$$;

revoke all on function statistiques_vendeur(integer) from public, anon;
grant execute on function statistiques_vendeur(integer) to authenticated;

-- Droits des tables du client (les regles RLS limitent chacun a ses lignes)
grant select, insert, update, delete on adresses, favoris to authenticated;