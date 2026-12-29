-- ============================================================
-- HAK PENGHAPUSAN — MENGHAPUS AKUN BESERTA SELURUH DATANYA
-- ============================================================
--
-- MENGAPA MIGRASI INI ADA:
-- Hak menghapus data pribadi (lihat DATA_SUBJECT_RIGHTS) saat ini tidak dapat
-- dipenuhi. Migrasi 20261229140000 sudah memperbaiki dua foreign key yang
-- membuat penghapusan GAGAL, tetapi belum ada cara untuk benar-benar
-- memicunya.
--
-- MENGAPA TIDAK MEMAKAI SERVICE ROLE KEY:
-- Cara lazim menghapus pengguna Supabase adalah lewat Admin API dengan service
-- role key. Kunci itu tidak ada di proyek ini, dan menambahkannya berarti
-- menaruh kunci yang dapat melewati SELURUH RLS di lingkungan aplikasi —
-- risiko yang jauh lebih besar daripada manfaatnya untuk satu operasi.
--
-- Sebagai gantinya, fungsi di bawah berjalan `security definer` sehingga
-- memiliki hak pemiliknya (peran yang menjalankan migrasi, yaitu `postgres`,
-- yang memang berhak atas skema `auth`). Dengan begitu penghapusan dapat
-- dilakukan tanpa menyebarkan kunci apa pun.
--
-- BATAS KEAMANAN — INI BAGIAN TERPENTING:
-- Fungsi ini sangat kuat: ia dapat menghapus baris di `auth.users`. Karena itu
-- ia dikunci pada satu hal saja:
--
--   * Pemanggil harus terautentikasi.
--   * Target SELALU `auth.uid()` — tidak ada parameter, sehingga tidak ada
--     cara meminta penghapusan akun orang lain. Tidak ada input yang dapat
--     disalahgunakan karena memang tidak ada input.
--
-- Tanpa batas itu, fungsi ini akan menjadi cara siapa pun menghapus akun siapa
-- pun. Dengan batas itu, kekuatannya hanya cukup untuk menghapus diri sendiri.
--
-- KONSEKUENSI YANG PERLU DIKETAHUI:
-- Menghapus baris `auth.users` secara langsung (bukan lewat Admin API) adalah
-- praktik yang perlu diuji di staging. Sesi yang sedang aktif menjadi tidak
-- valid, dan tabel `auth.*` lain (sessions, refresh_tokens, identities)
-- dibersihkan lewat cascade miliknya sendiri. Seluruhnya berjalan dalam SATU
-- transaksi: bila ada bagian yang gagal, tidak ada yang terhapus setengah
-- jalan — lebih baik gagal utuh daripada meninggalkan akun yang sebagian
-- datanya hilang.
--
-- BELUM DIUJI TERHADAP DATABASE NYATA. Jalankan di staging lebih dahulu.

begin;

-- ============================================================
-- 1. JEJAK PENGHAPUSAN
-- ============================================================
--
-- MENGAPA ADA TABEL JEJAK, PADAHAL TUJUANNYA MENGHAPUS DATA:
-- Karena ada kewajiban akuntabilitas yang berlawanan arah dengan hak
-- penghapusan: platform perlu dapat membuktikan bahwa permintaan penghapusan
-- benar-benar dipenuhi, dan perlu mencegah penyalahgunaan (mis. membuat dan
-- menghapus akun berulang kali).
--
-- Karena itu jejak ini sengaja TIDAK menyimpan identitas: tanpa email, tanpa
-- nama, tanpa user_id. Yang tersimpan hanyalah bahwa SATU penghapusan terjadi
-- pada waktu tertentu. Tidak ada yang dapat dihubungkan kembali ke anak mana
-- pun, sehingga hak penghapusan tetap utuh sementara akuntabilitas tetap ada.
--
-- Inilah bentuk yang benar untuk kebutuhan ini: hitungan, bukan identitas.

create table public.account_deletions (
  id uuid primary key default gen_random_uuid(),
  deleted_at timestamptz not null default now(),

  -- Cara penghapusan diminta. Berguna untuk menilai apakah hak ini benar-benar
  -- dipakai anak, atau hanya ada di atas kertas.
  source text not null default 'self_service',

  constraint account_deletions_source_valid
    check (source in ('self_service', 'guardian_request', 'admin'))
);

create index idx_account_deletions_deleted_at
  on public.account_deletions(deleted_at);

comment on table public.account_deletions is
  'Jejak penghapusan akun tanpa identitas, untuk akuntabilitas. Sengaja tidak menyimpan user_id atau email.';

-- Tidak ada RLS yang mengizinkan siapa pun membacanya, dan tidak ada grant
-- kepada authenticated. Hanya peran pemilik (dan service_role) yang dapat
-- melihatnya — sesuai tujuannya: bukti, bukan data yang ditampilkan.
alter table public.account_deletions enable row level security;

-- ============================================================
-- 2. FUNGSI PENGHAPUSAN
-- ============================================================

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
begin
  actor_id := auth.uid();

  if actor_id is null then
    raise exception 'Autentikasi diperlukan untuk menghapus akun';
  end if;

  -- Jejak dicatat LEBIH DULU. Setelah baris auth.users terhapus, tidak ada
  -- lagi yang tersisa untuk dijadikan dasar pencatatan — dan urutan ini juga
  -- berarti jejak hanya ada bila penghapusan benar-benar dijalankan.
  insert into public.account_deletions (source)
  values ('self_service');

  -- Satu penghapusan ini membersihkan seluruhnya:
  --   auth.users -> profiles (cascade)
  --   profiles   -> player_profiles, game_sessions, attempts, xp_events,
  --                 organization_memberships, class_memberships,
  --                 user_achievements, expedition_progress, guardian_consents
  --                 (seluruhnya cascade)
  --
  -- organizations dan classes TIDAK ikut terhapus: foreign key-nya sudah
  -- diubah menjadi `on delete set null` di migrasi 20261229140000, supaya
  -- menghapus satu akun tidak menghancurkan kelas milik anak lain.
  delete from auth.users
  where id = actor_id;

  -- Bila baris tidak ada (mis. akun sudah terhapus), penghapusan dianggap
  -- selesai: tujuan pemanggil sudah tercapai. Melempar kesalahan di sini akan
  -- membuat pengguna yang menekan tombol dua kali melihat pesan gagal, padahal
  -- datanya memang sudah tidak ada.
end;
$$;

-- Hanya pengguna terautentikasi, dan hanya untuk dirinya sendiri.
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

commit;
