-- ============================================================
-- MISI NUSANTARA
-- PROGRESS INTEGRITY HARDENING
-- Migration: 202612290001
-- ============================================================

begin;

-- Keep the existing dashboard stat model compatible while making
-- player_profiles the canonical source for gameplay progress.
alter table public.player_profiles
  add column if not exists coins integer not null default 0;

alter table public.player_profiles
  drop constraint if exists player_profiles_coins_valid;

alter table public.player_profiles
  add constraint player_profiles_coins_valid
  check (coins >= 0);

-- Backfill canonical profiles from the legacy stats table only when a
-- canonical row does not already exist. Existing XP is preserved.
insert into public.player_profiles as profile (
  user_id,
  xp,
  level,
  coins,
  streak_days,
  last_active_on
)
select
  ps.user_id,
  ps.xp,
  ps.level,
  ps.coins,
  ps.streak_days,
  ps.last_active_date
from public.player_stats ps
on conflict (user_id) do update
set
  coins = greatest(profile.coins, excluded.coins),
  streak_days = greatest(profile.streak_days, excluded.streak_days);

-- Legacy RPC accepted rewards supplied by the caller. It is not used by
-- the gameplay flow and must not remain callable by authenticated users.
revoke all on function public.record_mission_attempt(
  text, text, smallint, integer, integer, integer, integer, uuid
) from public, anon, authenticated;


-- Remove direct attempt mutation. Attempts may only be recorded through
-- the server-authoritative RPC below.
drop policy if exists attempts_insert_own on public.attempts;

-- Sessions may be inserted by their owner, but completion must happen
-- through the completion RPC.
drop policy if exists sessions_update_own on public.game_sessions;


-- Recompute every attempt field that affects progress.
create or replace function public.guard_attempt_integrity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  session_owner uuid;
  session_status text;
  session_grade smallint;
  session_subject text;
  question_published boolean;
  question_grade smallint;
  question_subject text;
  question_difficulty smallint;
  question_type text;
  correct_option text;
  accepted_answers text[];
  is_correct boolean;
begin
  actor_id := auth.uid();

  if actor_id is not null then
    select s.user_id, s.status, s.grade_level, s.config ->> 'subjectId'
    into session_owner, session_status, session_grade, session_subject
    from public.game_sessions s
    where s.id = new.session_id;

    if session_owner is null then
      raise exception 'Sesi tidak ditemukan';
    end if;
    if session_owner <> actor_id then
      raise exception 'Sesi ini bukan milik Anda';
    end if;
    if session_status <> 'in_progress' then
      raise exception 'Sesi tidak lagi menerima jawaban';
    end if;
  end if;

  select
    q.is_published,
    q.grade_level,
    q.subject_id,
    q.difficulty,
    q.question_type,
    k.correct_option_id,
    k.accepted_answers
  into
    question_published,
    question_grade,
    question_subject,
    question_difficulty,
    question_type,
    correct_option,
    accepted_answers
  from public.questions q
  left join public.question_keys k on k.question_id = q.id
  where q.id = new.question_id;

  if question_published is null then
    raise exception 'Soal tidak dikenal';
  end if;
  if not question_published then
    raise exception 'Soal belum diterbitkan';
  end if;

  if actor_id is not null then
    if question_grade <> session_grade then
      raise exception 'Soal tidak sesuai jenjang sesi';
    end if;
    if session_subject is not null and question_subject <> session_subject then
      raise exception 'Soal tidak sesuai mata pelajaran sesi';
    end if;
  end if;

  if question_type = 'short_answer' then
    select exists (
      select 1
      from unnest(coalesce(accepted_answers, '{}')) accepted
      where lower(btrim(regexp_replace(new.response, '\s+', ' ', 'g')))
          = lower(btrim(regexp_replace(accepted, '\s+', ' ', 'g')))
    )
    into is_correct;
  else
    is_correct := correct_option is not null and new.response = correct_option;
  end if;

  new.user_id := coalesce(actor_id, new.user_id);
  new.item_index := greatest(0, new.item_index);
  new.elapsed_ms := greatest(0, new.elapsed_ms);
  new.is_correct := is_correct;
  new.awarded_points := case
    when is_correct then 10 + greatest(0, question_difficulty - 1) * 5
    else 0
  end;

  if tg_op = 'UPDATE' then
    raise exception 'Jawaban bersifat append-only';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_attempt_integrity()
  from public, anon, authenticated;

drop trigger if exists guard_attempt_integrity on public.attempts;
create trigger guard_attempt_integrity
before insert or update on public.attempts
for each row execute function public.guard_attempt_integrity();


-- Record a whole submitted session atomically. The RPC never accepts
-- is_correct or awarded_points: those values are recomputed from question_keys.
create or replace function public.record_session_attempts(
  target_session uuid,
  submitted_attempts jsonb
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
  submitted jsonb;
  question_id text;
  item_index integer;
  response text;
  elapsed_ms integer;
  inserted_count integer := 0;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select s.user_id, s.status
  into session_owner, session_status
  from public.game_sessions s
  where s.id = target_session;

  if session_owner is null then
    raise exception 'Sesi tidak ditemukan';
  end if;
  if session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status <> 'in_progress' then
    raise exception 'Sesi tidak lagi menerima jawaban';
  end if;

  if jsonb_typeof(submitted_attempts) <> 'array' then
    raise exception 'Format jawaban tidak valid';
  end if;

  for submitted in
    select value from jsonb_array_elements(submitted_attempts)
  loop
    question_id := nullif(submitted ->> 'questionId', '');
    item_index := (submitted ->> 'itemIndex')::integer;
    response := submitted ->> 'response';
    elapsed_ms := coalesce((submitted ->> 'elapsedMs')::integer, 0);

    if question_id is null or response is null then
      raise exception 'Jawaban tidak lengkap';
    end if;

    insert into public.attempts (
      session_id,
      user_id,
      question_id,
      item_index,
      response,
      is_correct,
      awarded_points,
      elapsed_ms
    )
    values (
      target_session,
      actor_id,
      question_id,
      item_index,
      response,
      false,
      0,
      elapsed_ms
    );

    inserted_count := inserted_count + 1;
  end loop;

  return inserted_count;
end;
$$;

revoke all on function public.record_session_attempts(uuid, jsonb)
  from public, anon;
grant execute on function public.record_session_attempts(uuid, jsonb)
  to authenticated;


-- Explicitly complete a session. The old direct UPDATE policy is removed.
create or replace function public.complete_session(
  target_session uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  session_owner uuid;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select s.user_id
  into session_owner
  from public.game_sessions s
  where s.id = target_session;

  if session_owner is null then
    raise exception 'Sesi tidak ditemukan';
  end if;
  if session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;

  update public.game_sessions
  set status = 'completed',
      completed_at = now()
  where id = target_session
    and status = 'in_progress';

  return found;
end;
$$;

revoke all on function public.complete_session(uuid)
  from public, anon;
grant execute on function public.complete_session(uuid)
  to authenticated;


-- Session-bound grading prevents clients from enumerating arbitrary questions.
revoke all on function public.grade_answer(text, text)
  from public, anon, authenticated;
drop function if exists public.grade_answer(text, text);

create or replace function public.grade_answer(
  target_question text,
  submitted_response text,
  target_session uuid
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
          when 'short_answer' then exists (
            select 1
            from unnest(k.accepted_answers) accepted
            where lower(btrim(regexp_replace(submitted_response, '\s+', ' ', 'g')))
                = lower(btrim(regexp_replace(accepted, '\s+', ' ', 'g')))
          )
          else k.correct_option_id is not null
            and submitted_response = k.correct_option_id
        end
      from public.game_sessions s
      join public.questions q on q.id = target_question
      join public.question_keys k on k.question_id = q.id
      where s.id = target_session
        and s.user_id = (select auth.uid())
        and s.status = 'in_progress'
        and q.is_published = true
        and q.grade_level = s.grade_level
        and (
          s.config ->> 'subjectId' is null
          or q.subject_id = s.config ->> 'subjectId'
        )
    ),
    false
  );
$$;

revoke all on function public.grade_answer(text, text, uuid)
  from public, anon;
grant execute on function public.grade_answer(text, text, uuid)
  to authenticated;

-- Keep the canonical profile's streak updated from completed sessions.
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
  today_date date;
  previous_streak integer;
  previous_last_active date;
  new_streak integer;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select user_id, status
  into session_owner, session_status
  from public.game_sessions
  where id = target_session
  for update;

  if session_owner is null then
    raise exception 'Sesi tidak ditemukan';
  end if;
  if session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status <> 'completed' then
    raise exception 'Sesi belum selesai';
  end if;

  select coalesce(sum(amount), 0)
  into already_awarded
  from public.xp_events
  where session_id = target_session
    and reason = 'session_completed';

  if already_awarded > 0 then
    return already_awarded;
  end if;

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

  bonus := round(computed_points * accuracy * 0.2);
  total_xp := computed_points + bonus;
  today_date := (now() at time zone 'Asia/Jakarta')::date;

  insert into public.player_profiles (
    user_id,
    xp,
    level,
    coins,
    streak_days,
    last_active_on
  )
  values (actor_id, 0, 1, 0, 0, null)
  on conflict (user_id) do nothing;

  select streak_days, last_active_on
  into previous_streak, previous_last_active
  from public.player_profiles
  where user_id = actor_id
  for update;

  if previous_last_active is null then
    new_streak := 1;
  elsif previous_last_active = today_date then
    new_streak := greatest(1, previous_streak);
  elsif previous_last_active = today_date - 1 then
    new_streak := previous_streak + 1;
  else
    new_streak := 1;
  end if;

  if total_xp > 0 then
    insert into public.xp_events (user_id, session_id, amount, reason)
    values (actor_id, target_session, total_xp, 'session_completed');
  end if;

  update public.player_profiles
  set xp = (
        select coalesce(sum(amount), 0)
        from public.xp_events
        where user_id = actor_id
      ),
      level = public.level_for_xp((
        select coalesce(sum(amount), 0)
        from public.xp_events
        where user_id = actor_id
      )::integer),
      streak_days = new_streak,
      last_active_on = today_date,
      updated_at = now()
  where user_id = actor_id;

  return total_xp;
end;
$$;

revoke all on function public.award_session_xp(uuid)
  from public, anon;
grant execute on function public.award_session_xp(uuid)
  to authenticated;

commit;
