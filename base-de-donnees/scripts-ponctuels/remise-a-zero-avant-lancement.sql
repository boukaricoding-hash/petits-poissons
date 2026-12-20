-- REMISE A ZERO : supprime toutes les donnees de test et garde le(s) compte(s) vendeur.
-- Tout le bloc est atomique : en cas d'erreur, rien n'est supprime.
do $$
declare
  conservees text[] := array['utilisateurs', 'parametres_boutique', 'parametres_application'];
  liste text;
  seq record;
  nb_vendeurs int;
begin
  -- Securite 1 : il faut au moins un compte vendeur a conserver
  select count(*) into nb_vendeurs from public.utilisateurs where role = 'vendeur';
  if nb_vendeurs = 0 then
    raise exception 'Aucun compte vendeur trouve : rien n''a ete supprime.';
  end if;

  -- Securite 2 : chaque vendeur doit exister dans les comptes de connexion
  if exists (
    select 1 from public.utilisateurs u
    where u.role = 'vendeur' and not exists (select 1 from auth.users a where a.id = u.id)
  ) then
    raise exception 'Un vendeur n''a pas de compte de connexion correspondant : rien n''a ete supprime.';
  end if;

  -- 1. Vider toutes les tables sauf celles a conserver (sans CASCADE : s'arrete en cas de doute)
  select string_agg(format('public.%I', tablename), ', ') into liste
  from pg_tables
  where schemaname = 'public' and tablename <> all (conservees);
  if liste is not null then
    execute 'truncate table ' || liste || ' restart identity';
  end if;

  -- 2. Supprimer les comptes clients de test (les vendeurs restent)
  delete from public.utilisateurs where role is distinct from 'vendeur';
  delete from auth.users where id not in (select id from public.utilisateurs);

  -- 3. Remettre tous les compteurs a 1
  for seq in
    select sequence_name from information_schema.sequences where sequence_schema = 'public'
  loop
    execute format('alter sequence public.%I restart with 1', seq.sequence_name);
  end loop;

  raise notice 'Remise a zero terminee : % vendeur(s) conserve(s).', nb_vendeurs;
end $$;