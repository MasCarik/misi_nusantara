-- ============================================================
-- PENGHAPUSAN AKUN + PENJAGA created_by YANG NULL-SAFE
-- ============================================================
--
-- MENGAPA MIGRASI INI ADA:
-- Hak menghapus data pribadi adalah salah satu hak yang wajib dapat dipenuhi
-- platform (lihat DATA_SUBJECT_RIGHTS di src/lib/privacy/child-data.ts), dan
-- ia juga hak yang paling sering dituntut orang tua.
--
-- Saat ini hak itu TIDAK DAPAT dipenuhi. Dua foreign key tidak memiliki aksi
-- `on delete`, sehingga menghapus baris auth.users akan gagal:
--
--   organizations.created_by -> auth.users(id)      (tanpa on delete)
--   classes.created_by       -> public.profiles(id) (tanpa on delete)
--
-- MENGAPA `set null`, BUKAN `cascade`:
-- `cascade` akan menghapus SELURUH organisasi dan kelas yang dibuat pengguna
-- itu — termasuk kelas yang diikuti anak-anak lain. Menghapus satu akun tidak
-- boleh menghancurkan data orang lain yang tidak memintanya. `set null`
-- membiarkan kelas tetap ada, hanya tanpa pencatat pembuatnya.
--
-- Konsekuensi yang diterima: kelas tanpa pembuat tidak dapat disunting siapa
-- pun, karena policy penyuntingan bersandar pada `created_by = auth.uid()`.
-- Kelas itu menjadi beku — tetapi beku jauh lebih baik daripada terhapus
-- beserta isinya.
--
-- CATATAN: `profiles` sendiri sudah `on delete cascade` dari auth.users, dan
-- seluruh tabel progres (player_profiles, attempts, xp_events, dan lainnya)
-- juga cascade dari profiles. Jadi setelah dua FK di bawah diperbaiki,
-- penghapusan akun akan membersihkan seluruh jejak pengguna itu.

begin;

-- ============================================================
-- 1. PENJAGA YANG NULL-SAFE — DIPERBAIKI SEBELUM KOLOM MENJADI NULLABLE
-- ============================================================
--
-- DIKERJAKAN LEBIH DULU, DAN URUTANNYA PENTING.
--
-- Kedua penjaga di bawah memakai `new.created_by <> old.created_by`. Dalam
-- SQL, perbandingan yang melibatkan NULL menghasilkan NULL — bukan true —
-- sehingga `if NULL then raise` TIDAK PERNAH memicu exception.
--
-- Artinya, begitu `created_by` boleh bernilai null, penjaganya berhenti
-- bekerja tepat pada kasus yang paling perlu dijaga: kelas atau organisasi
-- terlantar (created_by null) dapat "diklaim" dengan mengisi created_by milik
-- sendiri, dan penjaga diam saja.
--
-- `is distinct from` adalah perbandingan null-safe: NULL is distinct from
-- 'abc' bernilai true, dan NULL is distinct from NULL bernilai false. Dengan
-- itu penjaga kembali menangkap setiap perubahan, termasuk dari dan menuju
-- null.
--
-- Memperbaiki penjaga SESUDAH kolom menjadi nullable akan meninggalkan jendela
-- waktu di mana celahnya terbuka.

-- ATURAN YANG BENAR (dan mengapa bukan sekadar `<>` atau `is distinct from`):
--
--   lama X   -> baru Y   (X,Y bukan null, X≠Y) : TOLAK  (mengaku-aku pembuat)
--   lama null -> baru Y  (Y bukan null)        : TOLAK  (mengklaim yang terlantar)
--   lama X   -> baru null                      : IZINKAN (aksi FK on delete set null)
--   lama null -> baru null                     : IZINKAN (tidak berubah)
--
-- Baris ketiga adalah alasan aturannya tidak bisa memakai `is distinct from`
-- begitu saja. Aksi `on delete set null` dari foreign key dijalankan sebagai
-- UPDATE pada baris ini, dan UPDATE itu MEMICU trigger ini. Dengan
-- `is distinct from`, transisi X -> null akan ditolak — sehingga penghapusan
-- akun gagal justru karena penjaga yang dipasang untuk mengamankannya.
--
-- Mengizinkan transisi menuju null tidak membuka celah: membuat created_by
-- menjadi null hanya membekukan baris (tidak ada yang dapat menyuntingnya
-- lagi), dan TIDAK memberikan hak apa pun kepada pelakunya — ia tetap tidak
-- dapat mengisinya kembali, karena transisi null -> non-null tetap ditolak.
--
-- Rumusannya karena itu: tolak bila nilai baru BUKAN null dan berbeda dari
-- nilai lama.

create or replace function public.guard_organization_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  jwt_claims_raw text;
  jwt_role text;
  is_trusted_admin boolean;
begin
  jwt_claims_raw := nullif(current_setting('request.jwt.claims', true), '');
  jwt_role := case
    when jwt_claims_raw is not null then jwt_claims_raw::jsonb ->> 'role'
    else null
  end;

  is_trusted_admin := (
    jwt_role = 'service_role'
    or (auth.uid() is null and jwt_claims_raw is null)
  );

  if is_trusted_admin then
    return new;
  end if;

  if new.created_by is not null
     and new.created_by is distinct from old.created_by then
    raise exception 'Organization creator cannot be changed';
  end if;

  if new.status is distinct from old.status then
    raise exception 'Organization status can only be changed by platform admin';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_organization_update()
  from public, anon, authenticated;

create or replace function public.guard_class_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.organization_id is distinct from old.organization_id then
    raise exception 'Class organization cannot be changed';
  end if;

  -- Lihat catatan aturan di atas guard_organization_update().
  if new.created_by is not null
     and new.created_by is distinct from old.created_by then
    raise exception 'Class creator cannot be changed';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_class_update()
  from public, anon, authenticated;

-- ============================================================
-- 2. organizations.created_by
-- ============================================================
--
-- Nama constraint TIDAK ditulis langsung. Kedua kolom didefinisikan dengan
-- `references` inline tanpa nama, sehingga PostgreSQL memberi nama otomatis
-- yang bergantung pada konvensi penamaannya. Menulis nama itu langsung akan
-- membuat migrasi gagal di database yang konvensinya berbeda. Blok di bawah
-- mencari constraint berdasarkan kolom yang dirujuknya, bukan namanya.

alter table public.organizations
  alter column created_by drop not null;

do $$
declare
  constraint_name text;
begin
  select con.conname into constraint_name
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_namespace ns on ns.oid = rel.relnamespace
  where ns.nspname = 'public'
    and rel.relname = 'organizations'
    and con.contype = 'f'
    and con.conkey = array[
      (select attnum from pg_attribute
       where attrelid = rel.oid and attname = 'created_by')
    ]::smallint[];

  if constraint_name is not null then
    execute format(
      'alter table public.organizations drop constraint %I',
      constraint_name
    );
  end if;
end $$;

alter table public.organizations
  add constraint organizations_created_by_fkey
  foreign key (created_by) references auth.users(id)
  on delete set null;

comment on column public.organizations.created_by is
  'Pembuat organisasi. Menjadi null bila akun pembuat dihapus; organisasi tetap ada agar kelas di dalamnya tidak ikut terhapus.';

-- ============================================================
-- 3. classes.created_by
-- ============================================================

alter table public.classes
  alter column created_by drop not null;

do $$
declare
  constraint_name text;
begin
  select con.conname into constraint_name
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_namespace ns on ns.oid = rel.relnamespace
  where ns.nspname = 'public'
    and rel.relname = 'classes'
    and con.contype = 'f'
    and con.conkey = array[
      (select attnum from pg_attribute
       where attrelid = rel.oid and attname = 'created_by')
    ]::smallint[];

  if constraint_name is not null then
    execute format(
      'alter table public.classes drop constraint %I',
      constraint_name
    );
  end if;
end $$;

alter table public.classes
  add constraint classes_created_by_fkey
  foreign key (created_by) references public.profiles(id)
  on delete set null;

comment on column public.classes.created_by is
  'Pembuat kelas. Menjadi null bila akun pembuat dihapus; kelas dan anggotanya tetap ada.';

commit;
