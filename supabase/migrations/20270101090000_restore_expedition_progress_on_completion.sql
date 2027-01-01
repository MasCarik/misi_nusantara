begin;

-- The Phase 2 integrity migration replaced complete_session but omitted the
-- expedition ledger write. Restore valid completed stops before new requests
-- rely on the ledger to unlock the next sequence number.
insert into public.expedition_progress (user_id, stop_id, session_id, completed_at)
select distinct on (session.user_id, stop.stop_id)
  session.user_id,
  stop.stop_id,
  session.id,
  coalesce(session.completed_at, session.started_at, pg_catalog.now())
from public.game_sessions session
join public.expedition_stops stop
  on stop.stop_id = nullif(session.config ->> 'expeditionStopId', '')
where session.status = 'completed'
  and session.mode = 'quick_mission'
  and session.config ->> 'questionCount' = '5'
  and (select count(*)
       from public.session_question_manifest manifest
       where manifest.session_id = session.id) = 5
  and (select count(*)
       from public.attempts attempt
       where attempt.session_id = session.id) = 5
  and (select count(distinct attempt.question_id)
       from public.attempts attempt
       where attempt.session_id = session.id) = 5
  and not exists (
    select 1
    from public.attempts attempt
    where attempt.session_id = session.id
      and not exists (
        select 1
        from public.session_question_manifest manifest
        where manifest.session_id = session.id
          and manifest.question_id = attempt.question_id
      )
  )
order by session.user_id, stop.stop_id, session.completed_at, session.id
on conflict (user_id, stop_id) do nothing;

create or replace function public.complete_session(target_session uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  session_owner uuid;
  session_status text;
  session_mode text;
  session_config jsonb;
  expedition_stop_id text;
  stop_sequence smallint;
  manifest_count integer;
  attempt_count integer;
  distinct_attempt_count integer;
begin
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  select session.user_id, session.status, session.mode,
         coalesce(session.config, '{}'::jsonb)
    into session_owner, session_status, session_mode, session_config
  from public.game_sessions session
  where session.id = target_session
  for update;

  if session_owner is null or session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status not in ('in_progress', 'completed') then
    raise exception 'Sesi tidak dapat diselesaikan';
  end if;

  select count(*) into manifest_count
  from public.session_question_manifest manifest
  where manifest.session_id = target_session;

  select count(*), count(distinct attempt.question_id)
    into attempt_count, distinct_attempt_count
  from public.attempts attempt
  where attempt.session_id = target_session;

  if manifest_count = 0
     or attempt_count <> manifest_count
     or distinct_attempt_count <> manifest_count
     or exists (
       select 1
       from public.attempts attempt
       where attempt.session_id = target_session
         and not exists (
           select 1
           from public.session_question_manifest manifest
           where manifest.session_id = target_session
             and manifest.question_id = attempt.question_id
         )
     ) then
    raise exception 'Sesi belum memiliki seluruh jawaban manifest';
  end if;

  expedition_stop_id := nullif(session_config ->> 'expeditionStopId', '');
  if expedition_stop_id is not null then
    if session_mode <> 'quick_mission'
       or session_config ->> 'questionCount' <> '5'
       or manifest_count <> 5 then
      raise exception 'Konfigurasi misi ekspedisi tidak valid';
    end if;

    select stop.sequence_number into stop_sequence
    from public.expedition_stops stop
    where stop.stop_id = expedition_stop_id;
    if stop_sequence is null then
      raise exception 'Pos ekspedisi tidak dikenal';
    end if;

    if not exists (
      select 1
      from public.expedition_progress progress
      where progress.user_id = actor_id
        and progress.stop_id = expedition_stop_id
    ) and stop_sequence <> (
      select count(*) + 1
      from public.expedition_progress progress
      where progress.user_id = actor_id
    ) then
      raise exception 'Selesaikan pos sebelumnya terlebih dahulu';
    end if;
  end if;

  if session_status = 'in_progress' then
    update public.game_sessions
    set status = 'completed', completed_at = pg_catalog.now()
    where id = target_session and user_id = actor_id and status = 'in_progress';
  end if;

  if expedition_stop_id is not null then
    insert into public.expedition_progress (user_id, stop_id, session_id)
    values (actor_id, expedition_stop_id, target_session)
    on conflict (user_id, stop_id) do nothing;
  end if;

  return true;
end;
$$;

revoke all on function public.complete_session(uuid) from public, anon;
grant execute on function public.complete_session(uuid) to authenticated;

commit;
