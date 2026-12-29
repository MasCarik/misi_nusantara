-- ============================================================
-- MISI NUSANTARA
-- JOIN CLASS BY CODE
-- Migration: 20261229120000
-- PostgreSQL / Supabase
--
-- Menutup celah onboarding. Sebelum migrasi ini tidak ada satu pun jalur bagi
-- siswa untuk masuk ke kelas: `classes.class_code` sudah ada sejak migrasi 001
-- dan formatnya tervalidasi, tetapi tidak dipakai kode mana pun. Dasbor bahkan
-- menyuruh siswa "minta kode kelas kepada gurumu" tanpa menyediakan tempat
-- untuk memasukkannya.
--
-- MENGAPA HARUS RPC security definer:
-- Dua pertahanan yang sudah ada sengaja memblokir jalur naif, dan keduanya
-- benar sehingga TIDAK boleh dilonggarkan:
--   1. class_memberships_insert_authorized melarang siswa menambahkan dirinya.
--   2. guard_org_membership_change melarang siapa pun menambahkan anggota
--      organisasi tanpa peran owner/admin.
-- Karena itu satu-satunya jalur masuk adalah fungsi ini: ia memvalidasi KODE
-- lebih dulu, lalu menandai organisasi hasil validasi lewat GUC transaksi.
-- Trigger hanya menerima penanda itu sebagai bukti. GUC tidak dapat disetel
-- lewat PostgREST, sehingga siswa tidak bisa memalsukannya untuk menebak
-- organisasi mana pun.
--
-- Review sebelum diterapkan ke produksi.
-- ============================================================

begin;

-- ============================================================
-- 1. JALUR MASUK SISWA
-- ============================================================

create or replace function public.join_class_by_code(
  submitted_code text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  normalized_code text;
  match_count integer;
  target_class_id uuid;
  target_org_id uuid;
  target_class_name text;
  target_org_name text;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  normalized_code := upper(btrim(coalesce(submitted_code, '')));

  -- Format diperiksa lebih dulu supaya kode yang jelas salah tidak pernah
  -- sampai ke kueri, dan pesan galatnya bisa spesifik.
  if normalized_code !~ '^[A-Z0-9-]{4,20}$' then
    raise exception 'Kode kelas tidak valid';
  end if;

  -- class_code unik PER ORGANISASI, bukan global. Kode yang sama karena itu
  -- bisa ada di dua sekolah berbeda. Menebak salah satunya berarti memasukkan
  -- anak ke sekolah yang bukan miliknya, jadi ambiguitas DITOLAK.
  select count(*)
  into match_count
  from public.classes c
  where c.class_code = normalized_code
    and c.is_active = true;

  if match_count = 0 then
    raise exception 'Kode kelas tidak ditemukan';
  end if;

  if match_count > 1 then
    raise exception 'Kode kelas dipakai lebih dari satu sekolah. Minta kode baru kepada gurumu.';
  end if;

  select c.id, c.organization_id, c.name, o.name
  into target_class_id, target_org_id, target_class_name, target_org_name
  from public.classes c
  join public.organizations o on o.id = c.organization_id
  where c.class_code = normalized_code
    and c.is_active = true;

  -- Sekolah yang ditangguhkan tidak boleh menerima anggota baru.
  if not exists (
    select 1
    from public.organizations o
    where o.id = target_org_id
      and o.status = 'active'
  ) then
    raise exception 'Sekolah ini sedang tidak aktif. Hubungi gurumu.';
  end if;

  -- Sudah menjadi anggota kelas ini: tidak perlu diapa-apakan lagi, tetapi
  -- jangan juga dilaporkan sebagai galat — anak cukup melihat bahwa ia sudah
  -- bergabung.
  if exists (
    select 1
    from public.class_memberships cm
    where cm.class_id = target_class_id
      and cm.user_id = actor_id
  ) then
    return jsonb_build_object(
      'status', 'already_joined',
      'className', target_class_name,
      'organizationName', target_org_name
    );
  end if;

  -- Sudah menjadi anggota ORGANISASI ini tetapi bukan sebagai siswa aktif.
  -- Ini harus ditolak dengan pesan yang jelas, bukan dibiarkan jatuh ke
  -- `on conflict do nothing` — sebab bila baris lamanya tetap ada dengan peran
  -- guru atau status nonaktif, insert kelas di bawah akan gagal di trigger
  -- dan anak melihat galat basis data mentah.
  if exists (
    select 1
    from public.organization_memberships om
    where om.organization_id = target_org_id
      and om.user_id = actor_id
      and (om.role <> 'student' or om.status <> 'active')
  ) then
    raise exception 'Akunmu sudah terdaftar di sekolah ini dengan peran atau status berbeda. Hubungi gurumu.';
  end if;

  -- Penanda tervalidasi. Hanya di-set di dalam fungsi ini, dan hanya berlaku
  -- untuk transaksi ini (argumen ketiga `true`). Trigger di bawah menerimanya
  -- sebagai bukti bahwa kode sudah diverifikasi.
  perform set_config('app.joined_org', target_org_id::text, true);

  -- Baris keanggotaan organisasi diperlukan karena class_memberships memiliki
  -- FK komposit ke organization_memberships(organization_id, user_id).
  insert into public.organization_memberships (
    organization_id,
    user_id,
    role,
    status
  )
  values (
    target_org_id,
    actor_id,
    'student',
    'active'
  )
  on conflict (organization_id, user_id) do nothing;

  insert into public.class_memberships (
    organization_id,
    class_id,
    user_id,
    member_role
  )
  values (
    target_org_id,
    target_class_id,
    actor_id,
    'student'
  )
  on conflict (class_id, user_id) do nothing;

  -- Penanda dibersihkan segera setelah tidak diperlukan, agar tidak ada
  -- kesempatan tersisa di dalam transaksi yang sama.
  perform set_config('app.joined_org', '', true);

  return jsonb_build_object(
    'status', 'joined',
    'className', target_class_name,
    'organizationName', target_org_name
  );
end;
$$;

revoke all on function public.join_class_by_code(text)
  from public, anon;

grant execute on function public.join_class_by_code(text)
  to authenticated;

-- ============================================================
-- 2. TRIGGER: TERIMA HANYA KEANGGOTAAN YANG SUDAH DIVALIDASI
-- ============================================================
--
-- Menggantikan definisi di migrasi 002. Perubahan HANYA menambah satu jalur
-- masuk yang sempit; seluruh aturan hierarki yang lain tetap persis sama.
--
-- Jalur itu mensyaratkan KETIGANYA sekaligus:
--   - peran yang dimasukkan adalah 'student',
--   - barisnya adalah diri sendiri (actor_id),
--   - penanda app.joined_org cocok dengan organisasi baris ini.
-- Karena GUC hanya dapat disetel dari dalam fungsi security definer, dan tidak
-- lewat PostgREST, syarat ketiga tidak dapat dipenuhi penyerang.

create or replace function public.guard_org_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  jwt_claims_raw text;
  jwt_role text;
  is_trusted_admin boolean;
  organization_creator uuid;
  has_existing_members boolean;
  validated_org text;
begin
  actor_id := auth.uid();
  jwt_claims_raw := nullif(current_setting('request.jwt.claims', true), '');
  jwt_role := case
    when jwt_claims_raw is not null then jwt_claims_raw::jsonb ->> 'role'
    else null
  end;

  is_trusted_admin := (
    jwt_role = 'service_role'
    or (actor_id is null and jwt_claims_raw is null)
  );

  if is_trusted_admin then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  -- INSERT
  if tg_op = 'INSERT' then
    -- Jalur join-by-code: sempit dan hanya untuk diri sendiri sebagai siswa.
    if new.role = 'student' and new.user_id = actor_id then
      validated_org := nullif(
        current_setting('app.joined_org', true),
        ''
      );

      if validated_org is not null
         and validated_org = new.organization_id::text then
        return new;
      end if;
    end if;

    if new.role = 'owner' then
      select o.created_by
      into organization_creator
      from public.organizations o
      where o.id = new.organization_id;

      select exists (
        select 1
        from public.organization_memberships m
        where m.organization_id = new.organization_id
      )
      into has_existing_members;

      if organization_creator = actor_id
         and new.user_id = organization_creator
         and not has_existing_members then
        return new;
      end if;

      raise exception 'Owner assignment is restricted';
    end if;

    if public.has_org_role(new.organization_id, array['owner']) then
      if new.role not in ('admin', 'teacher', 'student') then
        raise exception 'Invalid membership role';
      end if;
      return new;
    elsif public.has_org_role(new.organization_id, array['admin']) then
      if new.role not in ('teacher', 'student') then
        raise exception 'Admin cannot assign this role';
      end if;
      return new;
    end if;

    raise exception 'Insufficient organization permissions';
  end if;

  -- UPDATE
  if tg_op = 'UPDATE' then
    if old.organization_id <> new.organization_id
       or old.user_id <> new.user_id then
      raise exception 'Membership identity cannot be changed';
    end if;

    if old.role = 'owner' or new.role = 'owner' then
      raise exception 'Owner role cannot be changed through CRUD';
    end if;

    if public.has_org_role(old.organization_id, array['owner']) then
      return new;
    elsif public.has_org_role(old.organization_id, array['admin']) then
      if old.role in ('teacher', 'student')
         and new.role in ('teacher', 'student') then
        return new;
      end if;
    end if;

    raise exception 'Insufficient organization permissions';
  end if;

  -- DELETE
  if tg_op = 'DELETE' then
    if old.role = 'owner' then
      raise exception 'Owner cannot be deleted through CRUD';
    end if;

    if public.has_org_role(old.organization_id, array['owner']) then
      return old;
    elsif public.has_org_role(old.organization_id, array['admin']) then
      if old.role in ('teacher', 'student') then
        return old;
      end if;
    end if;

    raise exception 'Insufficient organization permissions';
  end if;

  raise exception 'Unsupported membership operation';
end;
$$;

revoke all on function public.guard_org_membership_change()
  from public, anon, authenticated;

commit;
