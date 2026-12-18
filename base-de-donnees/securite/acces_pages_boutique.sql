-- =====================================================================
-- Acces : boutique, FAQ, pages legales, achats, depenses (jour 11)
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

grant select on parametres_boutique, medias_boutique, faq, pages_legales to anon, authenticated;
grant update on parametres_boutique to authenticated;
grant insert, update, delete on medias_boutique, faq, pages_legales to authenticated;
grant select, insert, update, delete on fournisseurs, achats, depenses, notes_clients to authenticated;

-- Le vendeur a tous les droits sur ces tables
do $$
declare
  nom_table text;
begin
  foreach nom_table in array array[
    'parametres_boutique', 'medias_boutique', 'faq', 'pages_legales',
    'fournisseurs', 'achats', 'depenses', 'notes_clients'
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

-- Lecture publique des informations qui rassurent les clients
drop policy if exists boutique_lecture on parametres_boutique;
create policy boutique_lecture on parametres_boutique for select to anon, authenticated
  using (true);

drop policy if exists medias_boutique_lecture on medias_boutique;
create policy medias_boutique_lecture on medias_boutique for select to anon, authenticated
  using (actif);

drop policy if exists faq_lecture on faq;
create policy faq_lecture on faq for select to anon, authenticated
  using (actif);

drop policy if exists pages_legales_lecture on pages_legales;
create policy pages_legales_lecture on pages_legales for select to anon, authenticated
  using (actif);

-- fournisseurs, achats, depenses, notes_clients : aucune regle pour les clients,
-- seule la regle "vendeur_tout" s'applique.