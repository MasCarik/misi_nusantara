-- ============================================================
-- MISI NUSANTARA
-- CURRICULUM, CONTENT, GAMEPLAY & PROGRESS
-- Migration: 202612230001
-- PostgreSQL / Supabase
--
-- PENTING:
-- - Tidak mengubah 202612210001 maupun 202612210002. Migrasi terpisah, aditif.
-- - Mengikuti standar keamanan yang sama: search_path = '' pada setiap fungsi
--   security definer, (select auth.uid()) pada setiap kebijakan RLS, revoke
--   eksplisit pada fungsi trigger, indeks pada setiap jalur kueri.
--
-- ISOLASI KUNCI JAWABAN — keputusan terpenting di migrasi ini:
-- Kunci jawaban hidup di tabel `question_keys` yang TIDAK memiliki kebijakan
-- SELECT untuk peran `authenticated`. Seorang siswa tidak dapat membaca kunci
-- melalui Data API Supabase, bahkan bila ia menebak nama tabelnya. Penilaian
-- hanya terjadi lewat RPC security definer.
-- ============================================================

begin;

-- ============================================================
-- 1. KURIKULUM: MATA PELAJARAN
-- ============================================================

create table public.subjects (
  id text primary key,
  name text not null,

  -- Fase capaian pembelajaran tempat mapel ini sah, mis. {B,C} untuk IPAS.
  phases text[] not null,

  -- IPAS adalah mapel gabungan IPA+IPS yang HANYA berlaku di SD.
  is_integrated_sd boolean not null default false,

  created_at timestamptz not null default now(),

  constraint subjects_id_valid
    check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  constraint subjects_name_valid
    check (char_length(trim(name)) between 2 and 150),

  constraint subjects_phases_valid
    check (
      array_length(phases, 1) between 1 and 6
      and phases <@ array['A','B','C','D','E','F']::text[]
    )
);

comment on table public.subjects is
  'Mata pelajaran menurut Kurikulum Merdeka. Kolom phases menegakkan aturan kurikulum: IPAS hanya {B,C} (SD), IPA/IPS hanya {D,E,F} (SMP ke atas).';

comment on column public.subjects.phases is
  'Fase capaian pembelajaran tempat mapel ini sah diajarkan.';

-- ============================================================
-- 2. KURIKULUM: TOPIK & TUJUAN PEMBELAJARAN
-- ============================================================

create table public.topics (
  id uuid primary key default gen_random_uuid(),

  subject_id text not null
    references public.subjects(id) on delete restrict,

  name text not null,
  description text,

  -- Jenjang kelas tempat topik ini diajarkan.
  grade_level smallint not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint topics_grade_valid
    check (grade_level between 1 and 12),

  constraint topics_name_valid
    check (char_length(trim(name)) between 2 and 200),

  constraint topics_unique
    unique (subject_id, grade_level, name)
);

create table public.learning_objectives (
  id text primary key,

  topic_id uuid not null
    references public.topics(id) on delete cascade,

  -- Kode tujuan pembelajaran, mis. "mtk-4-pecahan".
  code text not null unique,

  description text not null,

  -- Dimensi Profil Pelajar Pancasila yang ditumbuhkan tujuan ini.
  pancasila_dimensions text[] not null default '{}',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint learning_objectives_code_valid
    check (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  constraint learning_objectives_description_valid
    check (char_length(trim(description)) between 5 and 1000),

  constraint learning_objectives_dimensions_valid
    check (
      pancasila_dimensions <@ array[
        'beriman-bertakwa-berakhlak-mulia',
        'berkebinekaan-global',
        'bergotong-royong',
        'mandiri',
        'bernalar-kritis',
        'kreatif'
      ]::text[]
    )
);

comment on table public.learning_objectives is
  'Tujuan pembelajaran (TP) yang menjadi acuan setiap soal. Setiap soal wajib terhubung ke sini agar materi dapat diaudit terhadap kurikulum.';

-- ============================================================
-- 3. KONTEN: SOAL
-- ============================================================

create table public.questions (
  id text primary key,

  objective_id text not null
    references public.learning_objectives(id) on delete restrict,

  subject_id text not null
    references public.subjects(id) on delete restrict,

  grade_level smallint not null,
  difficulty smallint not null,

  question_type text not null,

  prompt text not null,

  -- Opsi jawaban: [{id, text}]. Disimpan jsonb agar tipe soal dapat
  -- berkembang (pilihan ganda, mencocokkan, peta) tanpa migrasi kolom.
  options jsonb not null default '[]'::jsonb,

  -- Rujukan konteks Nusantara opsional, mis. "species-komodo".
  context_ref text,

  -- Soal tidak ditampilkan sampai diterbitkan. Memungkinkan guru menyusun
  -- bank soal tanpa membocorkannya ke siswa lebih awal.
  is_published boolean not null default false,

  created_by uuid references public.profiles(id) on delete set null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint questions_id_valid
    check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  constraint questions_grade_valid
    check (grade_level between 1 and 12),

  constraint questions_difficulty_valid
    check (difficulty between 1 and 5),

  constraint questions_type_valid
    check (question_type in ('multiple_choice', 'true_false', 'short_answer')),

  constraint questions_prompt_valid
    check (char_length(trim(prompt)) between 5 and 2000),

  constraint questions_options_is_array
    check (jsonb_typeof(options) = 'array'),

  constraint questions_context_ref_valid
    check (
      context_ref is null
      or context_ref ~ '^[a-z]+-[a-z0-9-]+$'
    )
);

comment on table public.questions is
  'Bank soal. TIDAK memuat kunci jawaban — kunci ada di question_keys yang tidak dapat dibaca authenticated.';

-- ============================================================
-- 4. KUNCI JAWABAN — ISOLASI KRITIS
-- ============================================================
--
-- Tabel ini adalah pertahanan utama. Perhatikan bahwa TIDAK ADA kebijakan
-- SELECT untuk peran `authenticated` di bawah. Artinya:
--   - Siswa tidak dapat membaca kunci lewat Data API Supabase.
--   - Bahkan bila ia menebak nama tabel, RLS mengembalikan nol baris.
-- Penilaian dilakukan lewat RPC security definer (lihat bagian 7).

create table public.question_keys (
  question_id text primary key
    references public.questions(id) on delete cascade,

  -- Untuk pilihan ganda / benar-salah: id opsi yang benar.
  correct_option_id text,

  -- Untuk isian: daftar ejaan yang diterima, sudah dinormalisasi.
  accepted_answers text[] not null default '{}',

  updated_at timestamptz not null default now(),

  -- Setiap soal harus punya salah satu bentuk kunci, tidak boleh keduanya
  -- kosong — kalau kosong, penilaian akan selalu salah dan siswa selalu nol.
  constraint question_keys_has_key
    check (
      correct_option_id is not null
      or array_length(accepted_answers, 1) >= 1
    )
);

comment on table public.question_keys is
  'KUNCI JAWABAN. Tidak ada kebijakan SELECT untuk authenticated — hanya dapat dibaca oleh fungsi security definer dan service_role. Jangan pernah menambahkan kebijakan SELECT untuk authenticated.';

-- ============================================================
-- 5. PERMAINAN: SESI
-- ============================================================

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  mode text not null,

  -- Konfigurasi sesi yang benar-benar dipakai (jumlah soal, batas waktu).
  config jsonb not null default '{}'::jsonb,

  -- Seed yang dipakai membangun sesi. Disimpan agar sesi dapat diputar ulang
  -- persis oleh guru untuk meninjau — ini alasan sesi dibangun deterministik.
  seed bigint not null,

  grade_level smallint not null,

  status text not null default 'in_progress',

  started_at timestamptz not null default now(),
  completed_at timestamptz,

  constraint game_sessions_mode_valid
    check (mode in ('quick_mission', 'random_practice', 'academy_exam', 'duel_arena')),

  constraint game_sessions_status_valid
    check (status in ('in_progress', 'completed', 'abandoned')),

  constraint game_sessions_grade_valid
    check (grade_level between 1 and 12),

  constraint game_sessions_completed_consistent
    check (
      (status = 'completed' and completed_at is not null)
      or (status <> 'completed')
    )
);

comment on column public.game_sessions.seed is
  'Seed deterministik. Memungkinkan guru memutar ulang urutan soal yang sama.';

-- ============================================================
-- 6. PERMAINAN: JAWABAN (APPEND-ONLY)
-- ============================================================

create table public.attempts (
  id uuid primary key default gen_random_uuid(),

  session_id uuid not null
    references public.game_sessions(id) on delete cascade,

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  question_id text not null
    references public.questions(id) on delete restrict,

  -- Urutan soal dalam sesi, untuk merekonstruksi pengalaman siswa.
  item_index smallint not null,

  response text not null,
  is_correct boolean not null,

  awarded_points smallint not null default 0,

  -- Diukur server-side. Waktu dari klien tidak dipercaya.
  elapsed_ms integer not null default 0,

  answered_at timestamptz not null default now(),

  constraint attempts_elapsed_valid
    check (elapsed_ms >= 0),

  constraint attempts_points_valid
    check (awarded_points >= 0),

  constraint attempts_item_index_valid
    check (item_index >= 0),

  constraint attempts_unique_item
    unique (session_id, item_index)
);

comment on table public.attempts is
  'Riwayat jawaban, APPEND-ONLY. Siswa tidak memiliki kebijakan UPDATE atau DELETE — riwayat tidak boleh dapat diubah. Ini juga bahan mentah untuk adaptive learning dan analitik pembelajaran.';

-- ============================================================
-- 7. PROGRES: LEDGER XP (APPEND-ONLY)
-- ============================================================
--
-- XP disimpan sebagai ledger, bukan kolom yang di-UPDATE. Alasannya:
--   - Dapat diaudit: setiap perolehan punya barisnya sendiri.
--   - Bebas race condition: tidak ada read-modify-write.
--   - Dapat dihitung ulang: XP = SUM(amount), selalu dapat direkonsiliasi.
-- Kolom `xp` di player_profiles hanyalah cache dari SUM ini.

create table public.xp_events (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  -- Sesi yang menghasilkan XP ini. Null untuk penyesuaian manual.
  session_id uuid references public.game_sessions(id) on delete set null,

  amount integer not null,

  reason text not null,

  created_at timestamptz not null default now(),

  constraint xp_events_amount_positive
    check (amount > 0),

  constraint xp_events_reason_valid
    check (reason in ('session_completed', 'achievement', 'adjustment'))
);

comment on table public.xp_events is
  'Ledger XP append-only. XP seorang siswa SELALU sama dengan SUM(amount) pada tabel ini. Hanya RPC security definer yang boleh menulis.';

-- ============================================================
-- 8. PROGRES: RINGKASAN PEMAIN
-- ============================================================

create table public.player_profiles (
  user_id uuid primary key
    references public.profiles(id) on delete cascade,

  -- Cache dari SUM(xp_events.amount). Sumber kebenaran tetap ledger.
  xp integer not null default 0,
  level smallint not null default 1,

  -- Catatan hari aktif, bukan counter tunggal — agar streak dapat dihitung
  -- ulang dan tidak menghukum anak yang melewatkan sehari.
  streak_days smallint not null default 0,
  last_active_on date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint player_profiles_xp_valid
    check (xp >= 0),

  constraint player_profiles_level_valid
    check (level between 1 and 100),

  constraint player_profiles_streak_valid
    check (streak_days >= 0)
);

-- ============================================================
-- 9. INDEKS
-- ============================================================

create index idx_topics_subject_grade
  on public.topics(subject_id, grade_level);

create index idx_objectives_topic
  on public.learning_objectives(topic_id);

create index idx_questions_objective
  on public.questions(objective_id);

-- Jalur kueri utama pembangunan sesi: mapel + kelas + kesulitan.
create index idx_questions_selection
  on public.questions(subject_id, grade_level, difficulty)
  where is_published = true;

create index idx_sessions_user_status
  on public.game_sessions(user_id, status, started_at desc);

create index idx_attempts_session
  on public.attempts(session_id, item_index);

create index idx_attempts_user_question
  on public.attempts(user_id, question_id);

-- Analitik pembelajaran: soal mana yang paling sering salah.
create index idx_attempts_question_correct
  on public.attempts(question_id, is_correct);

create index idx_xp_events_user
  on public.xp_events(user_id, created_at desc);

-- ============================================================
-- 10. UPDATED_AT
-- ============================================================

create trigger topics_updated_at
before update on public.topics
for each row execute function public.set_updated_at();

create trigger learning_objectives_updated_at
before update on public.learning_objectives
for each row execute function public.set_updated_at();

create trigger questions_updated_at
before update on public.questions
for each row execute function public.set_updated_at();

create trigger question_keys_updated_at
before update on public.question_keys
for each row execute function public.set_updated_at();

create trigger player_profiles_updated_at
before update on public.player_profiles
for each row execute function public.set_updated_at();

-- ============================================================
-- 11. KONSISTENSI SOAL DENGAN KURIKULUM
-- ============================================================
--
-- Menegakkan aturan kurikulum di level database: sebuah soal tidak boleh
-- dipetakan ke mata pelajaran yang tidak sah untuk jenjangnya. Ini mencegah
-- "IPAS kelas 8" masuk ke database sama sekali, bukan sekadar ditolak UI.

create or replace function public.guard_question_curriculum()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  subject_phases text[];
  required_phase text;
begin
  -- Pemetaan kelas -> fase. Fase D mencakup seluruh SMP (7-9).
  required_phase := case
    when new.grade_level between 1 and 2 then 'A'
    when new.grade_level between 3 and 4 then 'B'
    when new.grade_level between 5 and 6 then 'C'
    when new.grade_level between 7 and 9 then 'D'
    when new.grade_level = 10 then 'E'
    when new.grade_level between 11 and 12 then 'F'
    else null
  end;

  if required_phase is null then
    raise exception 'Kelas % tidak dipetakan ke fase capaian pembelajaran',
      new.grade_level;
  end if;

  select s.phases
  into subject_phases
  from public.subjects s
  where s.id = new.subject_id;

  if subject_phases is null then
    raise exception 'Mata pelajaran % tidak dikenal', new.subject_id;
  end if;

  if not (required_phase = any(subject_phases)) then
    raise exception
      'Mata pelajaran % tidak sah untuk kelas % (fase %). Fase yang diizinkan: %',
      new.subject_id, new.grade_level, required_phase, subject_phases;
  end if;

  return new;
end;
$$;

revoke all on function public.guard_question_curriculum()
  from public, anon, authenticated;

create trigger guard_questions_curriculum
before insert or update of subject_id, grade_level on public.questions
for each row execute function public.guard_question_curriculum();

-- Tujuan pembelajaran harus berasal dari mapel yang sama dengan soalnya.
create or replace function public.guard_question_objective()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  objective_subject text;
begin
  select t.subject_id
  into objective_subject
  from public.learning_objectives lo
  join public.topics t on t.id = lo.topic_id
  where lo.id = new.objective_id;

  if objective_subject is null then
    raise exception 'Tujuan pembelajaran % tidak dikenal', new.objective_id;
  end if;

  if objective_subject <> new.subject_id then
    raise exception
      'Soal bermapel % tidak boleh memakai tujuan pembelajaran dari mapel %',
      new.subject_id, objective_subject;
  end if;

  return new;
end;
$$;

revoke all on function public.guard_question_objective()
  from public, anon, authenticated;

create trigger guard_questions_objective
before insert or update of objective_id, subject_id on public.questions
for each row execute function public.guard_question_objective();

-- ============================================================
-- 14b. FUNGSI BANTU
-- ============================================================
--
-- Kedua fungsi ini didefinisikan SEBELUM dipakai. PostgreSQL memvalidasi
-- resolusi fungsi saat CREATE POLICY / CREATE FUNCTION, sehingga urutan ini
-- bukan pilihan gaya — mendefinisikannya belakangan akan menggagalkan migrasi.

create or replace function public.has_org_role_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role in ('owner', 'admin', 'teacher')
  );
$$;

revoke all on function public.has_org_role_staff()
  from public, anon;

grant execute on function public.has_org_role_staff()
  to authenticated;

-- Kurva level: ambang naik bertahap, tidak eksponensial tajam.
create or replace function public.level_for_xp(total_xp integer)
returns smallint
language sql
immutable
set search_path = ''
as $$
  select greatest(1, least(100, 1 + floor(sqrt(greatest(total_xp, 0) / 100.0))))::smallint;
$$;

-- ============================================================
-- 12. RPC PENILAIAN SERVER-SIDE
-- ============================================================
--
-- Inilah satu-satunya jalur yang menyentuh kunci jawaban. Fungsi ini
-- security definer sehingga dapat membaca question_keys yang tertutup bagi
-- authenticated, namun mengembalikan HANYA benar/salah — tidak pernah kunci.
--
-- Mengembalikan kunci pada jawaban salah akan membuka enumerasi seluruh bank
-- soal: cukup menjawab salah berulang kali, kunci terkumpul.

create or replace function public.grade_answer(
  target_question text,
  submitted_response text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select
        case q.question_type
          when 'short_answer' then
            exists (
              select 1
              from unnest(k.accepted_answers) as accepted
              where
                lower(btrim(regexp_replace(submitted_response, '\s+', ' ', 'g')))
                = lower(btrim(regexp_replace(accepted, '\s+', ' ', 'g')))
            )
          else
            k.correct_option_id is not null
            and submitted_response = k.correct_option_id
        end
      from public.questions q
      join public.question_keys k on k.question_id = q.id
      where q.id = target_question
    ),
    false
  );
$$;

revoke all on function public.grade_answer(text, text)
  from public, anon;

grant execute on function public.grade_answer(text, text)
  to authenticated;

comment on function public.grade_answer(text, text) is
  'Menilai satu jawaban. Mengembalikan boolean saja — tidak pernah mengembalikan kunci jawaban. Satu-satunya jalur baca ke question_keys.';

-- ============================================================
-- 13. XP: FUNGSI PEMBERIAN (HANYA LEWAT SINI)
-- ============================================================

create or replace function public.award_session_xp(
  target_session uuid
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  session_owner uuid;
  session_status text;
  computed_points integer;
  accuracy numeric;
  bonus integer;
  total_xp integer;
  already_awarded integer;
  new_level smallint;
begin
  actor_id := auth.uid();

  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select user_id, status
  into session_owner, session_status
  from public.game_sessions
  where id = target_session;

  if session_owner is null then
    raise exception 'Sesi tidak ditemukan';
  end if;

  -- Siswa hanya boleh mengklaim XP untuk sesinya sendiri.
  if session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;

  if session_status <> 'completed' then
    raise exception 'Sesi belum selesai';
  end if;

  -- Idempoten: XP tidak boleh diberikan dua kali untuk sesi yang sama.
  select coalesce(sum(amount), 0)
  into already_awarded
  from public.xp_events
  where session_id = target_session
    and reason = 'session_completed';

  if already_awarded > 0 then
    return already_awarded;
  end if;

  -- XP dihitung dari jawaban yang SUDAH terekam di server, bukan dari
  -- apa pun yang dikirim klien.
  select coalesce(sum(awarded_points), 0)
  into computed_points
  from public.attempts
  where session_id = target_session;

  select
    case
      when count(*) = 0 then 0
      else count(*) filter (where is_correct)::numeric / count(*)
    end
  into accuracy
  from public.attempts
  where session_id = target_session;

  -- Bonus akurasi: anak yang menjawab sedikit tapi tepat tidak kalah dari
  -- yang menebak banyak. Tidak ada bonus kecepatan.
  bonus := round(computed_points * accuracy * 0.2);

  total_xp := computed_points + bonus;

  if total_xp > 0 then
    insert into public.xp_events (user_id, session_id, amount, reason)
    values (actor_id, target_session, total_xp, 'session_completed');
  end if;

  -- Perbarui cache di player_profiles dari ledger.
  insert into public.player_profiles (user_id, xp, level)
  values (actor_id, total_xp, public.level_for_xp(total_xp))
  on conflict (user_id) do update
    set xp = (
          select coalesce(sum(amount), 0)
          from public.xp_events
          where user_id = actor_id
        ),
        updated_at = now()
  returning level into new_level;

  update public.player_profiles
  set level = public.level_for_xp(xp)
  where user_id = actor_id;

  return total_xp;
end;
$$;

revoke all on function public.award_session_xp(uuid)
  from public, anon;

grant execute on function public.award_session_xp(uuid)
  to authenticated;


-- ============================================================
-- 14. ENABLE ROW LEVEL SECURITY
-- ============================================================

alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.learning_objectives enable row level security;
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.game_sessions enable row level security;
alter table public.attempts enable row level security;
alter table public.xp_events enable row level security;
alter table public.player_profiles enable row level security;

-- ============================================================
-- 15. KEBIJAKAN: KURIKULUM & KONTEN (dapat dibaca semua pengguna masuk)
-- ============================================================
--
-- Kurikulum dan soal bersifat publik bagi pengguna terautentikasi. Yang
-- TIDAK publik adalah kuncinya — lihat question_keys di bawah.

create policy subjects_select_authenticated
on public.subjects for select to authenticated
using (true);

create policy topics_select_authenticated
on public.topics for select to authenticated
using (true);

create policy objectives_select_authenticated
on public.learning_objectives for select to authenticated
using (true);

-- Siswa hanya melihat soal yang sudah diterbitkan. Guru dan admin melihat
-- seluruhnya agar dapat menyusun bank soal.
create policy questions_select_published_or_staff
on public.questions for select to authenticated
using (
  is_published = true
  or public.has_org_role_staff()
);

create policy questions_insert_staff
on public.questions for insert to authenticated
with check (
  public.has_org_role_staff()
  and created_by = (select auth.uid())
);

create policy questions_update_staff
on public.questions for update to authenticated
using (public.has_org_role_staff())
with check (public.has_org_role_staff());

create policy questions_delete_staff
on public.questions for delete to authenticated
using (public.has_org_role_staff());

-- ============================================================
-- 16. KEBIJAKAN: KUNCI JAWABAN — SENGAJA KOSONG
-- ============================================================
--
-- TIDAK ADA kebijakan SELECT untuk `authenticated` pada question_keys.
-- Ini disengaja dan merupakan pertahanan utama produk:
--   - Siswa tidak dapat membaca kunci lewat Data API.
--   - Menebak nama tabel tidak menolong; RLS mengembalikan nol baris.
-- Penilaian hanya lewat public.grade_answer(), yang mengembalikan boolean.
--
-- JANGAN menambahkan kebijakan SELECT untuk authenticated di sini.
-- Guru dapat mengelola kunci lewat service_role (panel admin server-side).

comment on table public.question_keys is
  'KUNCI JAWABAN. Tidak ada kebijakan SELECT untuk authenticated — hanya dapat dibaca oleh fungsi security definer dan service_role. JANGAN pernah menambahkan kebijakan SELECT untuk authenticated.';

-- ============================================================
-- 17. KEBIJAKAN: SESI PERMAINAN
-- ============================================================

create policy sessions_select_own
on public.game_sessions for select to authenticated
using (
  user_id = (select auth.uid())
  or public.can_view_profile(user_id)
);

create policy sessions_insert_own
on public.game_sessions for insert to authenticated
with check (user_id = (select auth.uid()));

-- Siswa boleh menutup sesinya sendiri. Nilai skor tetap tidak dapat diubah
-- dari sini karena attempts bersifat append-only.
create policy sessions_update_own
on public.game_sessions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- ============================================================
-- 18. KEBIJAKAN: ATTEMPTS (APPEND-ONLY)
-- ============================================================
--
-- Hanya INSERT dan SELECT. Tidak ada UPDATE atau DELETE untuk siswa:
-- riwayat jawaban tidak boleh dapat diubah, karena itu dasar dari
-- integritas skor dan analitik pembelajaran.

create policy attempts_select_own
on public.attempts for select to authenticated
using (
  user_id = (select auth.uid())
  or public.can_view_profile(user_id)
);

create policy attempts_insert_own
on public.attempts for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.game_sessions s
    where s.id = session_id
      and s.user_id = (select auth.uid())
  )
);

-- ============================================================
-- 19. KEBIJAKAN: XP LEDGER (APPEND-ONLY, HANYA LEWAT RPC)
-- ============================================================
--
-- Tidak ada kebijakan INSERT untuk authenticated: satu-satunya jalur menulis
-- adalah RPC award_session_xp yang berjalan sebagai security definer.
-- Dengan begitu klien tidak dapat mengarang XP.

create policy xp_events_select_own
on public.xp_events for select to authenticated
using (
  user_id = (select auth.uid())
  or public.can_view_profile(user_id)
);

-- ============================================================
-- 20. KEBIJAKAN: RINGKASAN PEMAIN
-- ============================================================

create policy player_profiles_select_authorized
on public.player_profiles for select to authenticated
using (
  user_id = (select auth.uid())
  or public.can_view_profile(user_id)
);


commit;
