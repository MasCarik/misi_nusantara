begin;

-- Manifest dibuat oleh RPC server-only yang dipanggil menggunakan service_role.
-- Pengguna authenticated tidak dapat membuat atau mengubah daftar soal sesi.
create table public.session_question_manifest (
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  question_id text not null references public.questions(id) on delete restrict,
  item_index smallint not null,
  created_at timestamptz not null default now(),
  constraint session_question_manifest_index_valid check (item_index >= 0),
  constraint session_question_manifest_unique_index unique (session_id, item_index),
  constraint session_question_manifest_unique_question unique (session_id, question_id)
);

create index session_question_manifest_question_idx
  on public.session_question_manifest(question_id, session_id);

alter table public.session_question_manifest enable row level security;
revoke all on table public.session_question_manifest from public, anon, authenticated;
grant select, insert, update, delete on table public.session_question_manifest to service_role;

-- Satu-satunya jalur pembuatan sesi baru. Soal berasal dari manifest yang
-- dikirim Server Action terautentikasi dan diverifikasi terhadap bank soal.
-- RPC ini tidak dapat dipanggil dengan publishable/authenticated key.
create or replace function public.create_game_session_with_manifest(
  target_user uuid,
  target_mode text,
  target_grade_level smallint,
  target_seed bigint,
  target_config jsonb,
  target_question_ids text[],
  target_expedition_stop_id text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_session_id uuid;
  expected_count integer;
  eligible_count integer;
  completed_count integer;
  stop_sequence smallint;
  question_subject text;
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Server session creator required';
  end if;
  if target_user is null or target_mode not in
    ('quick_mission', 'random_practice', 'academy_exam', 'duel_arena') then
    raise exception 'Sesi tidak valid';
  end if;
  if target_grade_level not between 4 and 9 then
    raise exception 'Jenjang tidak valid';
  end if;
  if jsonb_typeof(target_config) <> 'object'
     or jsonb_typeof(to_jsonb(target_question_ids)) <> 'array'
     or cardinality(target_question_ids) is null
     or cardinality(target_question_ids) = 0 then
    raise exception 'Manifest sesi tidak valid';
  end if;

  expected_count := cardinality(target_question_ids);
  if coalesce((target_config ->> 'questionCount')::integer, -1) <> expected_count
     or (select count(distinct requested.question_id)
         from unnest(target_question_ids) as requested(question_id))
          <> expected_count then
    raise exception 'Jumlah atau keunikan soal manifest tidak valid';
  end if;

  question_subject := nullif(target_config ->> 'subjectId', '');
  select count(*) into eligible_count
  from public.questions question
  where question.id = any(target_question_ids)
    and question.is_published
    and question.grade_level = target_grade_level
    and (question_subject is null or question.subject_id = question_subject)
    and (
      (target_expedition_stop_id is null
        and coalesce(question.context_ref, '') not like 'expedition-%')
      or question.context_ref = 'expedition-' || target_expedition_stop_id
    );
  if eligible_count <> expected_count then
    raise exception 'Manifest berisi soal yang tidak memenuhi sesi';
  end if;

  if target_expedition_stop_id is not null then
    if target_mode <> 'quick_mission' or expected_count <> 5 then
      raise exception 'Manifest ekspedisi harus berisi lima soal';
    end if;
    select stop.sequence_number into stop_sequence
    from public.expedition_stops stop
    where stop.stop_id = target_expedition_stop_id;
    if stop_sequence is null then
      raise exception 'Pos ekspedisi tidak dikenal';
    end if;
    select count(*) into completed_count
    from public.expedition_progress progress
    where progress.user_id = target_user;
    if not exists (
      select 1 from public.expedition_progress progress
      where progress.user_id = target_user
        and progress.stop_id = target_expedition_stop_id
    ) and stop_sequence <> completed_count + 1 then
      raise exception 'Selesaikan pos sebelumnya terlebih dahulu';
    end if;
    target_config := target_config || jsonb_build_object(
      'expeditionStopId', target_expedition_stop_id,
      'manifestVersion', 1
    );
  else
    target_config := target_config || jsonb_build_object('manifestVersion', 1);
  end if;

  insert into public.game_sessions (
    user_id, mode, grade_level, seed, config, status
  ) values (
    target_user, target_mode, target_grade_level, target_seed, target_config, 'in_progress'
  ) returning id into new_session_id;

  insert into public.session_question_manifest (session_id, question_id, item_index)
  select new_session_id, question_id, (ordinality - 1)::smallint
  from unnest(target_question_ids) with ordinality as requested(question_id, ordinality);

  return new_session_id;
end;
$$;

revoke all on function public.create_game_session_with_manifest(
  uuid, text, smallint, bigint, jsonb, text[], text
) from public, anon, authenticated;
grant execute on function public.create_game_session_with_manifest(
  uuid, text, smallint, bigint, jsonb, text[], text
) to service_role;

-- Membatalkan pembuatan sesi tanpa manifest melalui jalur lama.
drop policy if exists sessions_insert_own on public.game_sessions;
revoke all on function public.start_expedition_session(text, smallint, integer, jsonb)
  from public, anon, authenticated;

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
  expected_index smallint;
  question_published boolean;
  question_grade smallint;
  question_subject text;
  session_subject text;
  question_difficulty smallint;
  question_type text;
  correct_option text;
  accepted_answers text[];
  is_correct boolean;
begin
  actor_id := auth.uid();
  select session.user_id, session.status, session.grade_level,
         nullif(session.config ->> 'subjectId', '')
  into session_owner, session_status, session_grade, session_subject
  from public.game_sessions session
  where session.id = new.session_id
  for update;

  if session_owner is null then raise exception 'Sesi tidak ditemukan'; end if;
  if actor_id is null or session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status <> 'in_progress' then
    raise exception 'Sesi tidak lagi menerima jawaban';
  end if;

  select manifest.item_index into expected_index
  from public.session_question_manifest manifest
  where manifest.session_id = new.session_id
    and manifest.question_id = new.question_id;
  if expected_index is null then
    raise exception 'Soal bukan bagian manifest sesi';
  end if;
  if new.item_index <> expected_index then
    raise exception 'Indeks attempt tidak sesuai manifest';
  end if;
  if exists (
    select 1 from public.attempts attempt
    where attempt.session_id = new.session_id
      and attempt.question_id = new.question_id
  ) then
    raise exception 'Evidence soal ini sudah tercatat';
  end if;

  select question.is_published, question.grade_level, question.subject_id,
         question.difficulty, question.question_type, key.correct_option_id,
         key.accepted_answers
  into question_published, question_grade, question_subject,
       question_difficulty, question_type, correct_option, accepted_answers
  from public.questions question
  left join public.question_keys key on key.question_id = question.id
  where question.id = new.question_id;
  if question_published is distinct from true then
    raise exception 'Soal tidak diterbitkan';
  end if;
  if question_grade <> session_grade then
    raise exception 'Soal tidak sesuai jenjang sesi';
  end if;
  if session_subject is not null and question_subject <> session_subject then
    raise exception 'Soal tidak sesuai mata pelajaran sesi';
  end if;

  if question_type = 'short_answer' then
    select exists (
      select 1 from unnest(coalesce(accepted_answers, '{}')) accepted
      where lower(btrim(regexp_replace(new.response, '\s+', ' ', 'g')))
          = lower(btrim(regexp_replace(accepted, '\s+', ' ', 'g')))
    ) into is_correct;
  else
    is_correct := correct_option is not null and new.response = correct_option;
  end if;

  new.user_id := actor_id;
  new.elapsed_ms := greatest(0, new.elapsed_ms);
  new.is_correct := is_correct;
  new.awarded_points := case
    when is_correct then 10 + greatest(0, question_difficulty - 1) * 5
    else 0
  end;
  if tg_op = 'UPDATE' then raise exception 'Jawaban bersifat append-only'; end if;
  return new;
end;
$$;

revoke all on function public.guard_attempt_integrity() from public, anon, authenticated;
drop trigger if exists guard_attempt_integrity on public.attempts;
create trigger guard_attempt_integrity
before insert or update on public.attempts
for each row execute function public.guard_attempt_integrity();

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
  actor_id uuid := auth.uid();
  session_owner uuid;
  session_status text;
  manifest_count integer;
  attempt_count integer;
  submitted jsonb;
  question_id text;
  response text;
  elapsed_ms integer;
  manifest_index smallint;
  inserted_count integer := 0;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  select session.user_id, session.status into session_owner, session_status
  from public.game_sessions session where session.id = target_session for update;
  if session_owner is null or session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  if session_status not in ('in_progress', 'completed') then
    raise exception 'Sesi tidak lagi menerima jawaban';
  end if;
  if jsonb_typeof(submitted_attempts) <> 'array' then
    raise exception 'Format jawaban tidak valid';
  end if;

  select count(*) into manifest_count
  from public.session_question_manifest manifest
  where manifest.session_id = target_session;
  if manifest_count = 0
     or jsonb_array_length(submitted_attempts) <> manifest_count
     or (select count(distinct value ->> 'questionId')
         from jsonb_array_elements(submitted_attempts)) <> manifest_count
     or exists (
       select 1 from jsonb_array_elements(submitted_attempts) item
       where not exists (
         select 1 from public.session_question_manifest manifest
         where manifest.session_id = target_session
           and manifest.question_id = item.value ->> 'questionId'
       )
     ) then
    raise exception 'Jawaban tidak cocok dengan manifest sesi';
  end if;

  select count(*) into attempt_count
  from public.attempts attempt where attempt.session_id = target_session;
  if attempt_count > 0 then
    if attempt_count <> manifest_count then
      raise exception 'Sesi memiliki penyimpanan jawaban parsial';
    end if;
    for submitted in select value from jsonb_array_elements(submitted_attempts)
    loop
      question_id := nullif(submitted ->> 'questionId', '');
      response := submitted ->> 'response';
      if response is null or not exists (
        select 1 from public.attempts attempt
        where attempt.session_id = target_session
          and attempt.question_id = question_id
          and attempt.response = response
      ) then
        raise exception 'Retry berbeda dari jawaban yang sudah disimpan';
      end if;
    end loop;
    return manifest_count;
  end if;
  if session_status = 'completed' then
    raise exception 'Sesi selesai tanpa penyimpanan jawaban yang sah';
  end if;

  for submitted in select value from jsonb_array_elements(submitted_attempts)
  loop
    question_id := nullif(submitted ->> 'questionId', '');
    response := submitted ->> 'response';
    elapsed_ms := greatest(0, coalesce((submitted ->> 'elapsedMs')::integer, 0));
    select manifest.item_index into manifest_index
    from public.session_question_manifest manifest
    where manifest.session_id = target_session
      and manifest.question_id = question_id;
    if response is null then raise exception 'Jawaban tidak lengkap'; end if;
    insert into public.attempts (
      session_id, user_id, question_id, item_index, response,
      is_correct, awarded_points, elapsed_ms
    ) values (
      target_session, actor_id, question_id, manifest_index, response,
      false, 0, elapsed_ms
    );
    inserted_count := inserted_count + 1;
  end loop;
  return inserted_count;
end;
$$;

revoke all on function public.record_session_attempts(uuid, jsonb) from public, anon;
grant execute on function public.record_session_attempts(uuid, jsonb) to authenticated;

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
  select coalesce((
    select case question.question_type
      when 'short_answer' then exists (
        select 1 from unnest(key.accepted_answers) accepted
        where lower(btrim(regexp_replace(submitted_response, '\s+', ' ', 'g')))
            = lower(btrim(regexp_replace(accepted, '\s+', ' ', 'g')))
      )
      else key.correct_option_id is not null
        and submitted_response = key.correct_option_id
    end
    from public.game_sessions session
    join public.session_question_manifest manifest
      on manifest.session_id = session.id
     and manifest.question_id = target_question
    join public.questions question on question.id = manifest.question_id
    join public.question_keys key on key.question_id = question.id
    where session.id = target_session
      and session.user_id = (select auth.uid())
      and session.status = 'in_progress'
      and question.is_published
      and question.grade_level = session.grade_level
      and (
        nullif(session.config ->> 'subjectId', '') is null
        or question.subject_id = session.config ->> 'subjectId'
      )
  ), false);
$$;

revoke all on function public.grade_answer(text, text, uuid) from public, anon;
grant execute on function public.grade_answer(text, text, uuid) to authenticated;

create or replace function public.complete_session(target_session uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  session_owner uuid;
  session_status text;
  manifest_count integer;
  attempt_count integer;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  select session.user_id, session.status into session_owner, session_status
  from public.game_sessions session where session.id = target_session for update;
  if session_owner is null or session_owner <> actor_id then
    raise exception 'Sesi ini bukan milik Anda';
  end if;
  select count(*) into manifest_count
  from public.session_question_manifest manifest
  where manifest.session_id = target_session;
  select count(*) into attempt_count
  from public.attempts attempt
  join public.session_question_manifest manifest
    on manifest.session_id = attempt.session_id
   and manifest.question_id = attempt.question_id
  where attempt.session_id = target_session;
  if manifest_count = 0 or attempt_count <> manifest_count then
    raise exception 'Sesi belum memiliki seluruh jawaban manifest';
  end if;
  if session_status = 'completed' then return true; end if;
  if session_status <> 'in_progress' then
    raise exception 'Sesi tidak dapat diselesaikan';
  end if;
  update public.game_sessions
  set status = 'completed', completed_at = now()
  where id = target_session;
  return true;
end;
$$;

revoke all on function public.complete_session(uuid) from public, anon;
grant execute on function public.complete_session(uuid) to authenticated;

-- Akses laporan staf diperiksa berdasarkan siswa target, bukan can_view_profile
-- yang cakupannya juga dipakai fitur lain.
create or replace function public.can_view_student_competency(target_student uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships staff
    join public.organization_memberships student
      on student.organization_id = staff.organization_id
    where staff.user_id = (select auth.uid())
      and staff.status = 'active'
      and staff.role in ('owner', 'admin')
      and student.user_id = target_student
      and student.status = 'active'
      and student.role = 'student'
  ) or exists (
    select 1
    from public.class_memberships staff_class
    join public.class_memberships student_class
      on student_class.class_id = staff_class.class_id
     and student_class.organization_id = staff_class.organization_id
    join public.organization_memberships staff_org
      on staff_org.organization_id = staff_class.organization_id
     and staff_org.user_id = staff_class.user_id
    join public.organization_memberships student_org
      on student_org.organization_id = student_class.organization_id
     and student_org.user_id = student_class.user_id
    where staff_class.user_id = (select auth.uid())
      and staff_class.member_role = 'teacher'
      and staff_org.status = 'active'
      and staff_org.role = 'teacher'
      and student_class.user_id = target_student
      and student_class.member_role = 'student'
      and student_org.status = 'active'
      and student_org.role = 'student'
  );
$$;

revoke all on function public.can_view_student_competency(uuid) from public, anon;
grant execute on function public.can_view_student_competency(uuid) to authenticated;

commit;
