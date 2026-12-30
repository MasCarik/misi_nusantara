begin;

-- Uploaded student profile photos must not be publicly retrievable by URL.
update storage.buckets
set public = false
where id = 'avatars';

drop policy if exists avatars_public_read on storage.objects;

drop policy if exists avatars_owner_manage on storage.objects;
create policy avatars_owner_manage
on storage.objects
for all
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Server pages issue short-lived signed URLs after this owner-only RLS check.

commit;
