begin;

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

  if not exists (
    select 1
    from public.expedition_progress progress
    where progress.user_id = actor_id
      and progress.stop_id = target_stop_id
  ) and stop_sequence <> completed_count + 1 then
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

commit;
