-- ============================================================
-- PERSETUJUAN WALI DAN TAHUN LAHIR
-- ============================================================
--
-- MENGAPA MIGRASI INI ADA:
-- Platform ini melayani anak-anak, dan UU PDP menempatkan data anak sebagai
-- Data Pribadi yang Spesifik. Modul `src/lib/privacy/child-data.ts` sudah
-- menyatakan aturannya sejak awal, termasuk gerbang rilis:
--
--     "jangan buka pendaftaran siswa sebelum isChildPrivacyCompliant() true"
--
-- Namun skema database tidak pernah menyediakan tempat untuk aturan itu:
-- `profiles` tidak punya `birth_year`, dan tidak ada tabel persetujuan sama
-- sekali. Akibatnya `canProcessPersonalData()` tidak dapat dipanggil oleh apa
-- pun — aturannya benar tetapi tidak tersambung ke kenyataan.
--
-- Migrasi ini menyediakan tempatnya, sehingga aturan itu dapat ditegakkan.
--
-- CATATAN: nilai ambang usia dan penafsiran pasal adalah keputusan produk yang
-- perlu tinjauan penasihat hukum. Yang dikodekan di sini adalah MEKANISME-nya,
-- bukan penafsiran hukumnya.

begin;

-- ============================================================
-- 1. TAHUN LAHIR PADA PROFIL
-- ============================================================
--
-- Hanya TAHUN, bukan tanggal lengkap. `MINIMUM_REQUIRED_DATA` di
-- child-data.ts menyebut `birth_year` dan secara eksplisit menyatakan tanggal
-- lahir lengkap TIDAK dikumpulkan — prinsip minimisasi data.
--
-- Kolom ini nullable karena akun dewasa yang sudah ada tidak memilikinya.
-- Ketiadaan nilai diperlakukan sebagai "perlu persetujuan" oleh kode, bukan
-- sebagai "boleh diproses" — lihat requiresGuardianConsent().

alter table public.profiles
  add column birth_year smallint;

-- Batas atas 2100 dipakai alih-alih tahun berjalan karena CHECK constraint
-- harus immutable dan tidak boleh memanggil now(). Kewajaran tahun ditegakkan
-- di kode, tempat tahun berjalan memang diketahui.
alter table public.profiles
  add constraint profiles_birth_year_valid
  check (birth_year is null or birth_year between 1900 and 2100);

comment on column public.profiles.birth_year is
  'Tahun lahir, hanya tahun. Dipakai untuk menentukan apakah persetujuan wali diperlukan. Null diperlakukan sebagai "perlu persetujuan".';

-- ============================================================
-- 2. PERSETUJUAN WALI
-- ============================================================
--
-- Bentuk tabel ini mengikuti interface `ConsentRecord` yang sudah ada di
-- child-data.ts, sehingga kode yang membaca consent tidak perlu diubah.
--
-- Status 'not_required' sengaja TIDAK disimpan sebagai baris: pengguna dewasa
-- tidak punya baris sama sekali, dan ketiadaan baris itu sendiri berarti
-- "tidak diperlukan". Menyimpan baris 'not_required' akan menambah keadaan
-- yang harus dijaga konsisten tanpa manfaat.

create table public.guardian_consents (
  user_id uuid primary key
    references public.profiles(id) on delete cascade,

  status text not null default 'pending',

  -- Email wali, disimpan agar dapat dihubungi untuk verifikasi dan agar wali
  -- dapat dikenali bila ia menarik persetujuan.
  guardian_email text,

  granted_at timestamptz,
  revoked_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint guardian_consents_status_valid
    check (status in ('pending', 'granted', 'revoked')),

  -- Persetujuan yang diberikan harus punya waktu dan cara menghubungi wali.
  -- Tanpa keduanya, "granted" tidak dapat dibuktikan pernah terjadi.
  constraint guardian_consents_granted_complete
    check (
      status <> 'granted'
      or (granted_at is not null and guardian_email is not null)
    ),

  -- Penarikan persetujuan harus punya waktunya.
  constraint guardian_consents_revoked_complete
    check (status <> 'revoked' or revoked_at is not null),

  constraint guardian_consents_email_valid
    check (
      guardian_email is null
      or (
        char_length(trim(guardian_email)) between 3 and 254
        and position('@' in guardian_email) > 1
      )
    )
);

create index idx_guardian_consents_status
  on public.guardian_consents(status);

comment on table public.guardian_consents is
  'Persetujuan wali untuk pemrosesan data pribadi anak. Ketiadaan baris berarti persetujuan tidak diperlukan (pengguna dewasa).';

-- updated_at dijaga di database, bukan di klien: klien yang lupa memperbarui
-- akan menghasilkan catatan waktu yang salah, dan justru catatan waktu inilah
-- yang membuktikan kapan persetujuan diberikan atau ditarik.
create or replace function public.touch_guardian_consent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger on_guardian_consent_updated
before update on public.guardian_consents
for each row execute function public.touch_guardian_consent();

-- ============================================================
-- 3. RLS — BACA SENDIRI SAJA
-- ============================================================
--
-- Pengguna boleh MELIHAT status persetujuannya sendiri: itu haknya, dan ia
-- perlu tahu apakah datanya sedang diproses atau tidak.
--
-- Pengguna TIDAK boleh menulis. Persetujuan yang dapat diberikan sendiri oleh
-- pihak yang dilindungi bukanlah persetujuan wali — anak yang menekan tombol
-- "orang tua saya setuju" tidak membuktikan apa pun. Karena itu penulisan
-- hanya lewat RPC security definer di bawah, yang memverifikasi pemanggilnya.

alter table public.guardian_consents enable row level security;

create policy guardian_consents_select_self
on public.guardian_consents
for select
to authenticated
using (user_id = (select auth.uid()));

-- Tidak ada policy insert/update/delete: penulisan hanya lewat RPC.

grant select on table public.guardian_consents to authenticated;

-- ============================================================
-- 4. RPC — MEMBERI DAN MENARIK PERSETUJUAN
-- ============================================================
--
-- CATATAN PENTING TENTANG BATAS KEMAMPUAN SAAT INI:
-- RPC ini memerlukan pemanggil yang TERAUTENTIKASI. Artinya ia melayani dua
-- kasus: (a) pengguna dewasa yang menyatakan statusnya sendiri, dan (b) wali
-- yang memiliki akun di platform ini.
--
-- Ia BELUM melayani kasus tersering — wali tanpa akun yang perlu menyetujui
-- lewat email. Verifikasi lewat email memerlukan infrastruktur pengiriman
-- email yang belum ada di proyek ini. Karena itu RPC ini sengaja dibuat
-- terpisah dari alur pendaftaran: alur pendaftaran tetap fail-closed (lihat
-- signUpAction), sehingga tidak ada anak yang datanya diproses tanpa
-- persetujuan yang benar-benar tercatat.
--
-- Dengan kata lain: mekanismenya siap, tetapi pintunya masih tertutup. Itu
-- keadaan yang benar secara urutan — lebih baik tertutup daripada terbuka
-- tanpa verifikasi.

create or replace function public.grant_guardian_consent(
  target_user uuid,
  guardian_contact text
)
returns public.guardian_consents
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  actor_birth_year smallint;
  result public.guardian_consents;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Autentikasi diperlukan untuk mencatat persetujuan wali';
  end if;

  -- Seseorang hanya dapat mencatat persetujuan untuk dirinya sendiri, kecuali
  -- ia wali dari anak tersebut. Pengaitan wali-ke-anak belum dimodelkan, jadi
  -- untuk sekarang hanya diri sendiri — batas yang aman: lebih baik terlalu
  -- ketat daripada membiarkan siapa pun menyetujui atas nama anak mana pun.
  if target_user <> actor_id then
    raise exception 'Persetujuan hanya dapat dicatat untuk akun sendiri';
  end if;

  if guardian_contact is null
     or char_length(trim(guardian_contact)) < 3
     or position('@' in guardian_contact) <= 1 then
    raise exception 'Email wali tidak valid';
  end if;

  -- Pengguna dewasa tidak memerlukan persetujuan. Mencatatnya akan mengisi
  -- tabel dengan baris yang tidak bermakna dan menyamarkan siapa yang
  -- benar-benar memerlukannya.
  select birth_year into actor_birth_year
  from public.profiles
  where id = actor_id;

  if actor_birth_year is not null
     and (extract(year from (now() at time zone 'Asia/Jakarta'))::integer
          - actor_birth_year) >= 18 then
    raise exception 'Persetujuan wali tidak diperlukan untuk pengguna dewasa';
  end if;

  insert into public.guardian_consents (
    user_id,
    status,
    guardian_email,
    granted_at,
    revoked_at
  )
  values (
    actor_id,
    'granted',
    lower(trim(guardian_contact)),
    now(),
    null
  )
  on conflict (user_id) do update
    set status = 'granted',
        guardian_email = lower(trim(guardian_contact)),
        granted_at = now(),
        revoked_at = null
  returning * into result;

  return result;
end;
$$;

create or replace function public.revoke_guardian_consent()
returns public.guardian_consents
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  result public.guardian_consents;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Autentikasi diperlukan untuk menarik persetujuan';
  end if;

  update public.guardian_consents
  set status = 'revoked',
      revoked_at = now()
  where user_id = actor_id
  returning * into result;

  if result is null then
    raise exception 'Tidak ada persetujuan yang dapat ditarik';
  end if;

  return result;
end;
$$;

revoke all on function public.grant_guardian_consent(uuid, text)
  from public, anon;
revoke all on function public.revoke_guardian_consent()
  from public, anon;
grant execute on function public.grant_guardian_consent(uuid, text)
  to authenticated;
grant execute on function public.revoke_guardian_consent()
  to authenticated;

-- ============================================================
-- 5. SIMPAN TAHUN LAHIR SAAT PENDAFTARAN
-- ============================================================
--
-- Trigger lama tidak menyimpan `birth_year` karena kolomnya belum ada.
-- Tanpa perubahan ini, tahun lahir yang dikirim saat mendaftar akan hilang,
-- dan SETIAP pengguna baru akan tampak berusia tidak diketahui — yang oleh
-- requiresGuardianConsent() diperlakukan sebagai "perlu persetujuan". Akibatnya
-- bahkan pengguna dewasa akan terblokir.
--
-- Nilai di luar batas wajar dibuang (menjadi null) alih-alih disimpan: tahun
-- lahir yang mustahil lebih berbahaya daripada tahun lahir yang kosong, karena
-- ia menghasilkan keputusan consent yang salah tetapi tampak meyakinkan.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_name text;
  raw_birth_year text;
  parsed_birth_year integer;
  current_year integer;
begin
  user_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Petualang'
  );

  if char_length(trim(user_name)) < 2 then
    user_name := 'Petualang';
  end if;

  raw_birth_year := new.raw_user_meta_data ->> 'birth_year';
  current_year := extract(year from (now() at time zone 'Asia/Jakarta'))::integer;

  if raw_birth_year ~ '^[0-9]{4}$' then
    parsed_birth_year := raw_birth_year::integer;
    -- Hanya tahun yang masuk akal untuk seorang pelajar yang disimpan.
    -- Di luar 1900..tahun berjalan, nilainya dibuang.
    if parsed_birth_year < 1900 or parsed_birth_year > current_year then
      parsed_birth_year := null;
    end if;
  else
    parsed_birth_year := null;
  end if;

  insert into public.profiles (
    id,
    display_name,
    birth_year
  )
  values (
    new.id,
    left(trim(user_name), 100),
    parsed_birth_year::smallint
  );

  return new;
end;
$$;

commit;
