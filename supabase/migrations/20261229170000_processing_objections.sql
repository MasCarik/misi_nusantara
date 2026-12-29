-- ============================================================
-- HAK KEBERATAN ATAS PEMROSESAN
-- ============================================================
--
-- MENGAPA MIGRASI INI ADA:
-- Hak keberatan adalah hak terakhir yang belum dapat dipenuhi (lihat
-- DATA_SUBJECT_RIGHTS). Ia tidak dapat dipenuhi bukan karena tombolnya belum
-- dibuat, melainkan karena platform ini belum punya TUJUAN PEMROSESAN yang
-- dapat ditolak: tidak ada analytics, tidak ada iklan, tidak ada pembuatan
-- profil. Satu-satunya tujuan adalah menjalankan permainan, dan menolak itu
-- sama dengan berhenti memakai layanan — yang jalannya adalah hak penghapusan,
-- bukan hak keberatan.
--
-- Keadaan itu baik, tetapi ia rapuh: begitu ada yang menambahkan analytics,
-- hak keberatan berubah dari "tidak ada yang perlu ditolak" menjadi "ada yang
-- perlu ditolak tetapi tidak ada caranya" — dan tidak ada yang akan menyadari
-- perubahannya. Migrasi ini menyediakan tempatnya lebih dahulu, sehingga hak
-- itu tetap dapat dipenuhi saat tujuan baru muncul.
--
-- MENGAPA DISIMPAN PER TUJUAN, BUKAN SATU BENDERA:
-- Keberatan selalu terhadap tujuan tertentu. Menyimpannya sebagai satu nilai
-- boolean akan memaksa satu pilihan untuk semua tujuan — pengguna yang menolak
-- analytics akan tampak juga menolak tujuan lain yang mungkin ia setujui.

begin;

-- ============================================================
-- 1. TABEL PENOLAKAN
-- ============================================================
--
-- Baris di sini berarti "pengguna ini MENOLAK tujuan ini".
--
-- Ketiadaan baris berarti "tidak menolak" — bukan "belum ditanya". Untuk
-- tujuan opsional, tidak menolak sudah cukup sebagai dasar pemrosesan, dan
-- menyimpan baris "setuju" hanya akan menggandakan keadaan yang harus dijaga
-- konsisten tanpa menambah jaminan apa pun.

create table public.processing_objections (
  user_id uuid not null
    references public.profiles(id) on delete cascade,

  -- Id tujuan dari PROCESSING_PURPOSES di src/lib/privacy/child-data.ts.
  --
  -- Sengaja TIDAK memakai foreign key ke tabel tujuan, karena daftar tujuan
  -- adalah keputusan produk yang hidup di kode — tempat yang dapat ditinjau
  -- dan diubah. Tabel database yang mencerminkannya akan menjadi salinan
  -- kedua yang cepat atau lambat berbeda dari aslinya.
  purpose_id text not null,

  objected_at timestamptz not null default now(),

  primary key (user_id, purpose_id),

  constraint processing_objections_purpose_valid
    check (char_length(trim(purpose_id)) between 1 and 100)
);

create index idx_processing_objections_user
  on public.processing_objections(user_id);

comment on table public.processing_objections is
  'Tujuan pemrosesan yang ditolak pengguna. Ketiadaan baris berarti tidak menolak.';

-- ============================================================
-- 2. RLS — BACA SENDIRI SAJA
-- ============================================================
--
-- Sama seperti guardian_consents: pengguna boleh melihat penolakannya
-- sendiri, tetapi tidak boleh menulis langsung. Penulisan lewat RPC di bawah
-- agar tujuan yang tidak dikenal tidak dapat disisipkan, dan agar waktunya
-- dicatat oleh database — bukan oleh klien yang jamnya bisa salah.

alter table public.processing_objections enable row level security;

create policy processing_objections_select_self
on public.processing_objections
for select
to authenticated
using (user_id = (select auth.uid()));

grant select on table public.processing_objections to authenticated;

-- ============================================================
-- 3. RPC — MENOLAK DAN MEMBATALKAN PENOLAKAN
-- ============================================================

create or replace function public.object_to_processing(
  target_purpose text
)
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
    raise exception 'Autentikasi diperlukan untuk mengajukan keberatan';
  end if;

  if target_purpose is null
     or char_length(trim(target_purpose)) not between 1 and 100 then
    raise exception 'Tujuan pemrosesan tidak valid';
  end if;

  -- Tujuan wajib tidak dapat ditolak: menolaknya berarti layanan tidak dapat
  -- berjalan sama sekali, dan menyimpan penolakan itu akan menghasilkan
  -- keadaan yang tidak dapat dipatuhi — pengguna tetap diproses meski ia
  -- tercatat menolak. Jalan yang benar untuk tujuan wajib adalah berhenti
  -- memakai akun, yaitu hak penghapusan.
  --
  -- Daftar tujuan wajib di sini sengaja hanya berisi satu nilai, dan itu harus
  -- dijaga tetap sinkron dengan PROCESSING_PURPOSES di kode.
  if target_purpose = 'gameplay' then
    raise exception
      'Tujuan ini wajib agar permainan dapat berjalan dan tidak dapat ditolak. Untuk berhenti, gunakan penghapusan akun.';
  end if;

  insert into public.processing_objections (user_id, purpose_id)
  values (actor_id, trim(target_purpose))
  on conflict (user_id, purpose_id) do nothing;
end;
$$;

create or replace function public.withdraw_objection(
  target_purpose text
)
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
    raise exception 'Autentikasi diperlukan untuk membatalkan keberatan';
  end if;

  delete from public.processing_objections
  where user_id = actor_id
    and purpose_id = trim(target_purpose);
end;
$$;

revoke all on function public.object_to_processing(text) from public, anon;
revoke all on function public.withdraw_objection(text) from public, anon;
grant execute on function public.object_to_processing(text) to authenticated;
grant execute on function public.withdraw_objection(text) to authenticated;

commit;
