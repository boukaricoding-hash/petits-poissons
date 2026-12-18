-- =====================================================================
-- Stockage : 4 espaces et leurs regles d'acces
-- images-produits, videos-produits, medias-boutique : lecture pour tous,
--   ecriture reservee au vendeur.
-- pieces-jointes-chat : prive. Un client ecrit et lit uniquement dans son
--   dossier (nomme avec son identifiant), le vendeur lit tout.
-- Ce fichier peut etre relance sans danger.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images-produits', 'images-produits', true, 2097152,
    array['image/jpeg', 'image/png', 'image/webp']),
  ('videos-produits', 'videos-produits', true, 10485760,
    array['video/mp4', 'video/webm']),
  ('pieces-jointes-chat', 'pieces-jointes-chat', false, 5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'video/mp4',
          'audio/mpeg', 'audio/mp4', 'audio/webm']),
  ('medias-boutique', 'medias-boutique', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Lecture publique des trois espaces publics
drop policy if exists stockage_lecture_publique on storage.objects;
create policy stockage_lecture_publique on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('images-produits', 'videos-produits', 'medias-boutique'));

-- Le vendeur ajoute, modifie et supprime dans ces trois espaces
drop policy if exists stockage_vendeur_ecriture on storage.objects;
create policy stockage_vendeur_ecriture on storage.objects
  for all to authenticated
  using (
    bucket_id in ('images-produits', 'videos-produits', 'medias-boutique')
    and public.est_vendeur()
  )
  with check (
    bucket_id in ('images-produits', 'videos-produits', 'medias-boutique')
    and public.est_vendeur()
  );

-- Chat : chacun ecrit dans son dossier, le vendeur peut ecrire et lire partout
drop policy if exists chat_ajout on storage.objects;
create policy chat_ajout on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'pieces-jointes-chat'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.est_vendeur())
  );

drop policy if exists chat_lecture on storage.objects;
create policy chat_lecture on storage.objects
  for select to authenticated
  using (
    bucket_id = 'pieces-jointes-chat'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.est_vendeur())
  );

drop policy if exists chat_suppression on storage.objects;
create policy chat_suppression on storage.objects
  for delete to authenticated
  using (bucket_id = 'pieces-jointes-chat' and public.est_vendeur());