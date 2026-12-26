-- Hocanın telefonla çektiği parça fotoğraflarının durduğu yer.
-- Fotoğrafı herkes görür. Ekleme ve silme yalnızca hocanın işi.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('parca-fotograflari', 'parca-fotograflari', true, 1048576, array['image/webp', 'image/jpeg']);

create policy "Hoca parca fotografi yukler" on storage.objects for insert to authenticated
  with check (bucket_id = 'parca-fotograflari' and (select public.hoca_mi()));
create policy "Hoca parca fotograflarini listeler" on storage.objects for select to authenticated
  using (bucket_id = 'parca-fotograflari' and (select public.hoca_mi()));
create policy "Hoca parca fotografi siler" on storage.objects for delete to authenticated
  using (bucket_id = 'parca-fotograflari' and (select public.hoca_mi()));
