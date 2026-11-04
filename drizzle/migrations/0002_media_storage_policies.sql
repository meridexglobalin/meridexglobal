
create policy "Staff read media files" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_staff(auth.uid()));
create policy "Staff upload media files" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff(auth.uid()));
create policy "Staff update media files" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_staff(auth.uid()));
create policy "Staff delete media files" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_staff(auth.uid()));
