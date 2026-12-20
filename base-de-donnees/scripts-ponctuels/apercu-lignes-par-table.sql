-- Apercu (lecture seule) : nombre de lignes dans chaque table. Rien n'est modifie.
select
  table_name as table,
  (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from public.%I', table_name), false, true, '')))[1]::text::int as lignes
from information_schema.tables
where table_schema = 'public' and table_type = 'BASE TABLE'
order by lignes desc, table_name;