begin;

create table public.expedition_stops (
  stop_id text primary key,
  sequence_number smallint not null unique check (sequence_number between 1 and 24)
);

insert into public.expedition_stops (stop_id, sequence_number) values
  ('sabang', 1),
  ('banda-aceh', 2),
  ('medan', 3),
  ('palembang', 4),
  ('jakarta', 5),
  ('bandung', 6),
  ('yogyakarta', 7),
  ('denpasar', 8),
  ('pontianak', 9),
  ('palangka-raya', 10),
  ('banjarmasin', 11),
  ('samarinda', 12),
  ('makassar', 13),
  ('palu', 14),
  ('gorontalo', 15),
  ('manado', 16),
  ('mataram', 17),
  ('bima', 18),
  ('labuan-bajo', 19),
  ('kupang', 20),
  ('ambon', 21),
  ('ternate', 22),
  ('jayapura', 23),
  ('merauke', 24);

create table public.expedition_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  stop_id text not null references public.expedition_stops(stop_id),
  session_id uuid not null unique references public.game_sessions(id),
  completed_at timestamptz not null default now(),
  primary key (user_id, stop_id)
);

create index expedition_progress_user_order
  on public.expedition_progress(user_id, completed_at);

alter table public.expedition_stops enable row level security;
alter table public.expedition_progress enable row level security;
revoke all on table public.expedition_stops from public, anon, authenticated;
revoke all on table public.expedition_progress from public, anon, authenticated;
grant select on table public.expedition_progress to authenticated;

create policy expedition_progress_select_own
on public.expedition_progress for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists sessions_insert_own on public.game_sessions;
create policy sessions_insert_own
on public.game_sessions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and not (coalesce(config, '{}'::jsonb) ? 'expeditionStopId')
);

create or replace function public.start_expedition_session(
  target_stop_id text,
  target_grade_level smallint,
  target_seed integer,
  base_config jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  stop_sequence smallint;
  completed_count integer;
  new_session_id uuid;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  if target_grade_level not between 4 and 9 then
    raise exception 'Jenjang tidak valid';
  end if;

  if jsonb_typeof(base_config) <> 'object'
     or coalesce(base_config ->> 'questionCount', '') <> '5' then
    raise exception 'Misi ekspedisi harus berisi lima soal';
  end if;

  select stop.sequence_number
  into stop_sequence
  from public.expedition_stops stop
  where stop.stop_id = target_stop_id;

  if stop_sequence is null then
    raise exception 'Pos ekspedisi tidak dikenal';
  end if;

  select count(*)
  into completed_count
  from public.expedition_progress progress
  where progress.user_id = actor_id;

  if stop_sequence <> completed_count + 1 then
    raise exception 'Selesaikan pos sebelumnya terlebih dahulu';
  end if;

  insert into public.game_sessions (
    user_id,
    mode,
    grade_level,
    seed,
    config,
    status
  )
  values (
    actor_id,
    'quick_mission',
    target_grade_level,
    target_seed,
    base_config || jsonb_build_object('expeditionStopId', target_stop_id),
    'in_progress'
  )
  returning id into new_session_id;

  return new_session_id;
end;
$$;

revoke all on function public.start_expedition_session(text, smallint, integer, jsonb)
  from public, anon;
grant execute on function public.start_expedition_session(text, smallint, integer, jsonb)
  to authenticated;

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
  session_status text;
  session_mode text;
  session_config jsonb;
  expedition_stop_id text;
  stop_sequence smallint;
  completed_count integer;
  expected_attempts integer;
  submitted_attempts integer;
  distinct_questions integer;
  session_completed boolean;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select s.user_id, s.status, s.mode, coalesce(s.config, '{}'::jsonb)
  into session_owner, session_status, session_mode, session_config
  from public.game_sessions s
  where s.id = target_session
  for update;

  if session_owner is null then
    raise exception 'Sesi tidak ditemukan';
  end if;
  if session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status <> 'in_progress' then
    return false;
  end if;

  expedition_stop_id := session_config ->> 'expeditionStopId';
  if expedition_stop_id is not null then
    if session_mode <> 'quick_mission'
       or coalesce(session_config ->> 'questionCount', '') <> '5' then
      raise exception 'Konfigurasi misi ekspedisi tidak valid';
    end if;

    select stop.sequence_number
    into stop_sequence
    from public.expedition_stops stop
    where stop.stop_id = expedition_stop_id;

    if stop_sequence is null then
      raise exception 'Pos ekspedisi tidak dikenal';
    end if;

    expected_attempts := 5;
    select count(*), count(distinct attempt.question_id)
    into submitted_attempts, distinct_questions
    from public.attempts attempt
    where attempt.session_id = target_session;

    if submitted_attempts <> expected_attempts
       or distinct_questions <> expected_attempts then
      raise exception 'Jawab seluruh lima soal sebelum menyelesaikan pos';
    end if;

    select count(*)
    into completed_count
    from public.expedition_progress progress
    where progress.user_id = actor_id;

    if not exists (
      select 1
      from public.expedition_progress progress
      where progress.user_id = actor_id
        and progress.stop_id = expedition_stop_id
    ) and stop_sequence <> completed_count + 1 then
      raise exception 'Selesaikan pos sebelumnya terlebih dahulu';
    end if;
  end if;

  update public.game_sessions
  set status = 'completed',
      completed_at = now()
  where id = target_session
    and status = 'in_progress';
  session_completed := found;

  if expedition_stop_id is not null then
    insert into public.expedition_progress (user_id, stop_id, session_id)
    values (actor_id, expedition_stop_id, target_session)
    on conflict (user_id, stop_id) do nothing;
  end if;

  return session_completed;
end;
$$;

revoke all on function public.complete_session(uuid)
  from public, anon;
grant execute on function public.complete_session(uuid)
  to authenticated;

commit;
