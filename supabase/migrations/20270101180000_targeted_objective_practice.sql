-- Latihan yang ditujukan pada satu tujuan pembelajaran.
--
-- ============================================================
-- MENGAPA MIGRASI INI ADA
-- ============================================================
--
-- Sebelum ini, pos materi dan latihan adalah dua aplikasi yang tidak saling
-- mengenal. Seorang anak menuntaskan pos "nilai tempat", lalu menekan tombol
-- latihan, dan menerima sepuluh soal acak dari SELURUH mata pelajaran. Materi
-- yang baru saja ia pelajari tidak muncul; yang muncul justru materi lain.
--
-- Akibatnya rantai belajarnya putus di langkah terakhir. Anak sudah membaca,
-- sudah menjawab cek penerapan, dan justru pada saat paling siap berlatih ia
-- dilepas ke soal yang tidak berhubungan. Tidak ada cara memilih "latih lagi
-- yang tadi" — fitur yang paling jelas dibutuhkan setelah sebuah pos selesai.
--
-- Migrasi ini menambahkan penyaring tujuan pembelajaran pada pemilihan soal.
-- Dengan itu tautan dari pos ke latihan dapat meminta soal untuk tujuan yang
-- BARU SAJA dipelajari, bukan untuk seluruh mapel.
--
-- ============================================================
-- MENGAPA FUNGSI LAMA DI-DROP, BUKAN CUKUP create or replace
-- ============================================================
--
-- `create or replace function` mencocokkan fungsi berdasarkan DAFTAR
-- ARGUMENNYA, bukan namanya. Menambahkan argumen keenam lewat `create or
-- replace` karena itu TIDAK menggantikan fungsi lima argumen — ia membuat
-- fungsi BARU di sampingnya. Setelah itu pemanggilan dengan lima argumen
-- menjadi ambigu, dan Postgres menolaknya sebagai "function is not unique".
--
-- Jadi fungsi lama dibuang lebih dahulu. Ini juga menutup celah yang lebih
-- berbahaya: bila fungsi lima argumen dibiarkan hidup, jalur lama yang tanpa
-- penyaring tujuan akan tetap dapat dipanggil, dan perilaku lama yang justru
-- ingin diperbaiki akan tetap tersedia.
--
-- Kunci jawaban tidak tersentuh migrasi ini. Yang berubah hanya SOAL MANA
-- yang dipilih, bukan bagaimana jawaban dinilai.

begin;

drop function if exists public.start_game_session(uuid, text, smallint, text, text);

create or replace function public.start_game_session(
  request_id uuid,
  target_mode text,
  target_grade_level smallint,
  target_subject_id text default null,
  target_expedition_stop_id text default null,
  target_objective_id text default null
)
returns table (
  session_id uuid,
  mode text,
  grade_level smallint,
  subject_id text,
  seed bigint,
  config jsonb,
  status text,
  item_index smallint,
  question_id text
)
language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  wanted_count integer;
  target_difficulty integer;
  target_quota integer;
  target_count integer;
  actual_count integer;
  generated_seed bigint;
  new_session_id uuid;
  normalized_subject text := nullif(btrim(target_subject_id), '');
  normalized_objective text := nullif(btrim(target_objective_id), '');
  normalized_config jsonb;
  expedition_sequence smallint;
  completed_count integer;
  existing public.game_sessions%rowtype;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  if request_id is null then raise exception 'Request ID wajib diisi'; end if;
  if target_grade_level not between 4 and 9 then raise exception 'Jenjang tidak valid'; end if;
  case target_mode
    when 'quick_mission' then wanted_count := 5; target_difficulty := 2;
    when 'random_practice' then wanted_count := 10; target_difficulty := 2;
    when 'academy_exam' then wanted_count := 20; target_difficulty := 3;
    when 'duel_arena' then wanted_count := 10; target_difficulty := 3;
    else raise exception 'Mode permainan tidak valid';
  end case;
  if normalized_subject is not null and not exists (
    select 1 from public.subjects subject where subject.id = normalized_subject
  ) then raise exception 'Mata pelajaran tidak dikenal'; end if;

  -- ============================================================
  -- TUJUAN PEMBELAJARAN YANG DIMINTA
  -- ============================================================
  --
  -- Tujuan harus benar-benar ada DAN cocok dengan jenjang yang diminta.
  -- Memeriksa keberadaannya saja tidak cukup: tanpa pemeriksaan jenjang,
  -- tautan yang rusak dapat meminta tujuan kelas 4 pada sesi kelas 9, dan
  -- anak menerima soal yang tidak sesuai kelasnya tanpa penjelasan.
  --
  -- Bila tujuan tidak sah, permintaan DITOLAK — bukan diabaikan diam-diam.
  -- Mengabaikannya akan mengembalikan sepuluh soal acak seluruh mapel, yaitu
  -- persis perilaku menyesatkan yang migrasi ini hendak hentikan: anak
  -- mengira berlatih materi yang baru dipelajari, padahal tidak.
  if normalized_objective is not null then
    if not exists (
      select 1
      from public.learning_objectives objective
      join public.topics topic on topic.id = objective.topic_id
      where objective.id = normalized_objective
        and topic.grade_level = target_grade_level
        and (normalized_subject is null or topic.subject_id = normalized_subject)
    ) then raise exception 'Tujuan pembelajaran tidak sesuai jenjang atau mata pelajaran'; end if;
    if target_mode <> 'random_practice' then
      raise exception 'Latihan bertujuan hanya tersedia pada mode Latihan Bebas';
    end if;
  end if;

  if target_expedition_stop_id is not null then
    if target_mode <> 'quick_mission' then raise exception 'Ekspedisi hanya tersedia pada Misi Kilat'; end if;
    if normalized_subject is distinct from (case when target_grade_level <= 6 then 'ipas' else 'ips' end) then
      raise exception 'Mata pelajaran ekspedisi tidak sesuai jenjang';
    end if;
    select stop.sequence_number into expedition_sequence
    from public.expedition_stops stop where stop.stop_id = target_expedition_stop_id;
    if expedition_sequence is null then raise exception 'Pos ekspedisi tidak dikenal'; end if;
  end if;

  -- Serialize retries and expedition starts for this owner. The unique index
  -- remains the final concurrency guard if a caller bypasses this lock.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(actor_id::text || ':' || request_id::text, 0)
  );
  if target_expedition_stop_id is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(actor_id::text || ':expedition', 0)
    );
  end if;

  select session.* into existing
  from public.game_sessions session
  where session.user_id = actor_id and session.start_request_id = request_id;
  if found then
    -- Tujuan ikut dibandingkan. Tanpa itu, percobaan ulang dengan tujuan
    -- berbeda akan mengembalikan sesi LAMA, sehingga anak yang menekan
    -- "latih tujuan ini" justru menerima soal tujuan sebelumnya.
    if existing.mode <> target_mode or existing.grade_level <> target_grade_level
       or nullif(existing.config ->> 'subjectId', '') is distinct from normalized_subject
       or nullif(existing.config ->> 'expeditionStopId', '') is distinct from target_expedition_stop_id
       or nullif(existing.config ->> 'objectiveId', '') is distinct from normalized_objective then
      raise exception 'Request ID sudah digunakan dengan pilihan berbeda';
    end if;
    return query
      select existing.id, existing.mode, existing.grade_level,
        nullif(existing.config ->> 'subjectId', ''), existing.seed,
        existing.config, existing.status, manifest.item_index, manifest.question_id
      from public.session_question_manifest manifest
      where manifest.session_id = existing.id order by manifest.item_index;
    return;
  end if;

  if target_expedition_stop_id is not null then
    select count(*) into completed_count
    from public.expedition_progress progress where progress.user_id = actor_id;
    if not exists (
      select 1 from public.expedition_progress progress
      where progress.user_id = actor_id and progress.stop_id = target_expedition_stop_id
    ) and expedition_sequence <> completed_count + 1 then
      raise exception 'Selesaikan pos sebelumnya terlebih dahulu';
    end if;
  end if;

  select count(*) into target_count
  from public.questions question
  where question.is_published and question.grade_level = target_grade_level
    and (normalized_subject is null or question.subject_id = normalized_subject)
    and (normalized_objective is null or question.objective_id = normalized_objective)
    and (target_expedition_stop_id is null
      and coalesce(question.context_ref, '') not like 'expedition-%'
      or question.context_ref = 'expedition-' || target_expedition_stop_id)
    and question.difficulty = target_difficulty;

  target_quota := pg_catalog.ceil(wanted_count * 0.75)::integer;
  select least(wanted_count,
    (select count(*) from public.questions question
      where question.is_published and question.grade_level = target_grade_level
        and (normalized_subject is null or question.subject_id = normalized_subject)
        and (normalized_objective is null or question.objective_id = normalized_objective)
        and (target_expedition_stop_id is null
          and coalesce(question.context_ref, '') not like 'expedition-%'
          or question.context_ref = 'expedition-' || target_expedition_stop_id))
  ) into actual_count;

  if target_expedition_stop_id is not null and actual_count <> 5 then
    raise exception 'Pos ekspedisi memerlukan tepat lima soal yang tersedia';
  end if;
  -- Pesan dibedakan agar anak tahu apa yang harus dilakukan. "Belum ada soal
  -- untuk tujuan ini" menuntun ke pos lain; "belum ada soal untuk pilihan
  -- ini" tidak memberi petunjuk apa pun.
  if actual_count < 1 and normalized_objective is not null then
    raise exception 'Belum ada soal latihan untuk tujuan ini. Coba tujuan lain atau materi berikutnya.';
  end if;
  if actual_count < 1 then raise exception 'Belum ada soal yang tersedia untuk pilihan ini'; end if;

  generated_seed := pg_catalog.floor(pg_catalog.random() * 2147483647)::bigint;
  normalized_config := pg_catalog.jsonb_build_object(
    'questionCount', actual_count,
    'requestedQuestionCount', wanted_count,
    'timeLimitSeconds', case target_mode when 'academy_exam' then 120 when 'duel_arena' then 30 else null end,
    'immediateFeedback', target_mode in ('quick_mission', 'random_practice'),
    'lives', case when target_mode in ('academy_exam', 'duel_arena') then 3 else null end,
    'subjectId', normalized_subject,
    'expeditionStopId', target_expedition_stop_id,
    'objectiveId', normalized_objective,
    'manifestVersion', 2,
    'selectionAlgorithmVersion', 1,
    'targetDifficulty', target_difficulty,
    'targetDifficultyQuota', target_quota
  );

  insert into public.game_sessions(user_id, mode, grade_level, seed, config, status, start_request_id)
  values (actor_id, target_mode, target_grade_level, generated_seed, normalized_config, 'in_progress', request_id)
  returning id into new_session_id;

  with eligible as (
    select question.id, question.difficulty,
      pg_catalog.md5(generated_seed::text || ':' || question.id) as random_key
    from public.questions question
    where question.is_published and question.grade_level = target_grade_level
      and (normalized_subject is null or question.subject_id = normalized_subject)
      and (normalized_objective is null or question.objective_id = normalized_objective)
      and (target_expedition_stop_id is null
        and coalesce(question.context_ref, '') not like 'expedition-%'
        or question.context_ref = 'expedition-' || target_expedition_stop_id)
  ), chosen as (
    select eligible.id, eligible.random_key
    from eligible where eligible.difficulty = target_difficulty
    order by eligible.random_key, eligible.id limit target_quota
  ), filled as (
    select eligible.id, eligible.random_key
    from eligible
    where eligible.difficulty <> target_difficulty
      and not exists (select 1 from chosen where chosen.id = eligible.id)
    order by eligible.random_key, eligible.id
    limit actual_count - (select count(*) from chosen)
  ), final_order as (
    select selection.id,
      row_number() over (order by pg_catalog.md5(generated_seed::text || ':final:' || selection.id), selection.id) - 1 as item_index
    from (select * from chosen union all select * from filled) selection
  )
  insert into public.session_question_manifest(session_id, question_id, item_index)
  select new_session_id, final_order.id, final_order.item_index::smallint
  from final_order order by final_order.item_index;

  if (select count(*) from public.session_question_manifest manifest where manifest.session_id = new_session_id) <> actual_count then
    raise exception 'Pemilihan soal tidak lengkap';
  end if;

  return query
    select session.id, session.mode, session.grade_level,
      nullif(session.config ->> 'subjectId', ''), session.seed, session.config,
      session.status, manifest.item_index, manifest.question_id
    from public.game_sessions session
    join public.session_question_manifest manifest on manifest.session_id = session.id
    where session.id = new_session_id order by manifest.item_index;
end;
$$;

revoke all on function public.start_game_session(uuid, text, smallint, text, text, text) from public, anon, service_role;
grant execute on function public.start_game_session(uuid, text, smallint, text, text, text) to authenticated;

-- ============================================================
-- TUJUAN PADA POS MATERI
-- ============================================================
--
-- `get_learning_post` sebelumnya hanya mengembalikan `objective_code` — kode
-- kurikulum yang enak dibaca manusia, bukan kunci yang dipakai soal. Latihan
-- bertujuan membutuhkan `objective_id`, karena itulah nilai yang tersimpan di
-- `questions.objective_id`. Mengirim kode ke penyaring soal akan menghasilkan
-- nol soal, dan anak melihat "belum ada soal" untuk materi yang sebenarnya
-- punya puluhan soal.
--
-- Keduanya dikembalikan: kode untuk ditampilkan, id untuk dipakai.

drop function if exists public.get_learning_post(text);

create or replace function public.get_learning_post(target_post_id text)
returns table (
  post_id text, grade_level smallint, subject_id text, post_order smallint,
  objective_id text, objective_code text, title text, summary text,
  duration_minutes smallint, stages jsonb, current_stage smallint,
  is_completed boolean, source_reference text
)
language plpgsql stable security definer set search_path = ''
as $$
declare actor_id uuid := (select auth.uid());
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  return query
  select post.id, post.grade_level, post.subject_id, post.post_order,
    post.objective_id, objective.code, post.title, post.summary, post.duration_minutes,
    (select pg_catalog.jsonb_agg(
       case when stage.value ->> 'key' = 'terapkan'
         then pg_catalog.jsonb_set(stage.value, '{activity}',
           (stage.value -> 'activity') - array['correct_option_id', 'explanation', 'hint']::text[])
         else stage.value end
       order by stage.ordinality)
     from pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, ordinality)),
    coalesce(progress.current_stage, 0)::smallint, progress.completed_at is not null,
    post.source_reference
  from public.learning_posts post
  join public.learning_objectives objective on objective.id = post.objective_id
  left join public.learning_post_progress progress
    on progress.post_id = post.id and progress.user_id = actor_id
  where post.id = target_post_id and post.is_published
    and not exists (
      select 1 from public.learning_posts previous
      where previous.is_published and previous.grade_level = post.grade_level
        and previous.subject_id = post.subject_id and previous.post_order < post.post_order
        and not exists (
          select 1 from public.learning_post_progress previous_progress
          where previous_progress.user_id = actor_id
            and previous_progress.post_id = previous.id
            and previous_progress.completed_at is not null
        )
    );
end;
$$;

revoke all on function public.get_learning_post(text) from public, anon, service_role;
grant execute on function public.get_learning_post(text) to authenticated;

commit;
