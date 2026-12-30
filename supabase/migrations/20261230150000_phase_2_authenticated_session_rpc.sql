begin;

-- The migration status of 20261230130000 could not be verified against every
-- deployment. Keep it immutable and apply this additive correction instead.
alter table public.game_sessions
  add column if not exists start_request_id uuid;

create unique index if not exists game_sessions_user_start_request_uidx
  on public.game_sessions (user_id, start_request_id)
  where start_request_id is not null;

-- The manifest is readable only through owner-checked SECURITY DEFINER RPCs.
revoke all on table public.session_question_manifest from public, anon, authenticated, service_role;
drop policy if exists sessions_insert_own on public.game_sessions;
revoke all on function public.create_game_session_with_manifest(uuid, text, smallint, bigint, jsonb, text[], text)
  from public, anon, authenticated, service_role;
drop function if exists public.create_game_session_with_manifest(uuid, text, smallint, bigint, jsonb, text[], text);
revoke all on function public.start_expedition_session(text, smallint, integer, jsonb)
  from public, anon, authenticated, service_role;
drop function if exists public.start_expedition_session(text, smallint, integer, jsonb);

create or replace function public.start_game_session(
  request_id uuid,
  target_mode text,
  target_grade_level smallint,
  target_subject_id text default null,
  target_expedition_stop_id text default null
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
language plpgsql
security definer
set search_path = ''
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
    if existing.mode <> target_mode or existing.grade_level <> target_grade_level
       or nullif(existing.config ->> 'subjectId', '') is distinct from normalized_subject
       or nullif(existing.config ->> 'expeditionStopId', '') is distinct from target_expedition_stop_id then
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
    and (target_expedition_stop_id is null
      and coalesce(question.context_ref, '') not like 'expedition-%'
      or question.context_ref = 'expedition-' || target_expedition_stop_id)
    and question.difficulty = target_difficulty;

  target_quota := pg_catalog.ceil(wanted_count * 0.75)::integer;
  select least(wanted_count,
    (select count(*) from public.questions question
      where question.is_published and question.grade_level = target_grade_level
        and (normalized_subject is null or question.subject_id = normalized_subject)
        and (target_expedition_stop_id is null
          and coalesce(question.context_ref, '') not like 'expedition-%'
          or question.context_ref = 'expedition-' || target_expedition_stop_id))
  ) into actual_count;

  if target_expedition_stop_id is not null and actual_count <> 5 then
    raise exception 'Pos ekspedisi memerlukan tepat lima soal yang tersedia';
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

revoke all on function public.start_game_session(uuid, text, smallint, text, text) from public, anon, service_role;
grant execute on function public.start_game_session(uuid, text, smallint, text, text) to authenticated;

create or replace function public.get_session_manifest(target_session uuid)
returns table (
  session_id uuid, mode text, grade_level smallint, subject_id text,
  config jsonb, status text, item_index smallint, question_id text
)
language sql stable security definer set search_path = ''
as $$
  select session.id, session.mode, session.grade_level,
    nullif(session.config ->> 'subjectId', ''), session.config, session.status,
    manifest.item_index, manifest.question_id
  from public.game_sessions session
  join public.session_question_manifest manifest on manifest.session_id = session.id
  where session.id = target_session and session.user_id = (select auth.uid())
    and (select auth.uid()) is not null
  order by manifest.item_index;
$$;
revoke all on function public.get_session_manifest(uuid) from public, anon, service_role;
grant execute on function public.get_session_manifest(uuid) to authenticated;

-- Store exactly the answered manifest subset for a run that can end early.
-- Completion still requires every manifest item; partial runs are abandoned.
create or replace function public.record_session_attempts(target_session uuid, submitted_attempts jsonb)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  owner_id uuid;
  session_status text;
  item jsonb;
  qid text;
  response_value text;
  manifest_index smallint;
  existing_count integer;
  submitted_count integer;
  inserted_count integer := 0;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  if pg_catalog.jsonb_typeof(submitted_attempts) <> 'array' then raise exception 'Format jawaban tidak valid'; end if;
  select session.user_id, session.status into owner_id, session_status
  from public.game_sessions session where session.id = target_session for update;
  if owner_id is null or owner_id <> actor_id then raise exception 'Sesi ini bukan milik Anda'; end if;
  submitted_count := pg_catalog.jsonb_array_length(submitted_attempts);
  if session_status not in ('in_progress', 'completed', 'abandoned') then
    raise exception 'Status sesi tidak dikenal';
  end if;
  if exists (
    select 1 from pg_catalog.jsonb_array_elements(submitted_attempts) as entry(value)
    where nullif(entry.value ->> 'questionId', '') is null
      or entry.value ->> 'response' is null
      or not exists (select 1 from public.session_question_manifest manifest
        where manifest.session_id = target_session and manifest.question_id = entry.value ->> 'questionId')
  ) or (select count(distinct entry.value ->> 'questionId')
        from pg_catalog.jsonb_array_elements(submitted_attempts) as entry(value)) <> submitted_count then
    raise exception 'Jawaban tidak cocok dengan manifest sesi';
  end if;
  select count(*) into existing_count from public.attempts attempt where attempt.session_id = target_session;
  if existing_count > 0 then
    if existing_count <> submitted_count then raise exception 'Retry berbeda dari jawaban tersimpan'; end if;
    for item in select value from pg_catalog.jsonb_array_elements(submitted_attempts)
    loop
      if not exists (select 1 from public.attempts attempt
        where attempt.session_id = target_session
          and attempt.question_id = item ->> 'questionId'
          and attempt.response = item ->> 'response') then
        raise exception 'Retry berbeda dari jawaban tersimpan';
      end if;
    end loop;
    return existing_count;
  end if;
  if session_status <> 'in_progress' then raise exception 'Sesi tidak lagi menerima jawaban'; end if;
  for item in select value from pg_catalog.jsonb_array_elements(submitted_attempts)
  loop
    qid := item ->> 'questionId';
    response_value := item ->> 'response';
    select manifest.item_index into manifest_index from public.session_question_manifest manifest
      where manifest.session_id = target_session and manifest.question_id = qid;
    insert into public.attempts(session_id, user_id, question_id, item_index, response, is_correct, awarded_points, elapsed_ms)
    values (target_session, actor_id, qid, manifest_index, response_value, false, 0,
      greatest(0, coalesce((item ->> 'elapsedMs')::integer, 0)));
    inserted_count := inserted_count + 1;
  end loop;
  return inserted_count;
end;
$$;
revoke all on function public.record_session_attempts(uuid, jsonb) from public, anon, service_role;
grant execute on function public.record_session_attempts(uuid, jsonb) to authenticated;

create or replace function public.abandon_game_session(target_session uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare actor_id uuid := (select auth.uid()); owner_id uuid; current_status text;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  select session.user_id, session.status into owner_id, current_status
    from public.game_sessions session where session.id = target_session for update;
  if owner_id is null or owner_id <> actor_id then raise exception 'Sesi ini bukan milik Anda'; end if;
  if current_status = 'abandoned' then return true; end if;
  if current_status <> 'in_progress' then raise exception 'Sesi tidak dapat dibatalkan'; end if;
  update public.game_sessions set status = 'abandoned' where id = target_session;
  return true;
end;
$$;
revoke all on function public.abandon_game_session(uuid) from public, anon, service_role;
grant execute on function public.abandon_game_session(uuid) to authenticated;

commit;
