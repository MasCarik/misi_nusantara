begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, auth;

select plan(25);

select ok(not has_function_privilege('anon',
  'public.start_game_session(uuid,text,smallint,text,text)', 'execute'),
  'anon cannot execute session start');
select ok(has_function_privilege('authenticated',
  'public.start_game_session(uuid,text,smallint,text,text)', 'execute'),
  'authenticated can execute session start');
select ok(not has_table_privilege('authenticated', 'public.session_question_manifest', 'select,insert,update,delete'),
  'authenticated has no direct manifest privileges');
select is((select array_agg(argument_name order by ordinal_position)::text
  from information_schema.parameters
  where specific_schema = 'public' and specific_name = (
    select specific_name from information_schema.routines
    where routine_schema = 'public' and routine_name = 'start_game_session'
  ) and parameter_mode = 'IN'),
  '{request_id,target_mode,target_grade_level,target_subject_id,target_expedition_stop_id}',
  'start RPC accepts no user, question list, index, count, or manifest');
select ok(exists(select 1 from pg_indexes where schemaname = 'public'
  and indexname = 'game_sessions_user_start_request_uidx'),
  'request id has a user-scoped partial unique index');
select is((select public from storage.buckets where id = 'avatars'), false,
  'avatar bucket is private');
select ok(not exists(select 1 from pg_policies where schemaname = 'storage'
  and tablename = 'objects' and policyname = 'avatars_public_read'),
  'public avatar read policy is absent');
select ok(exists(select 1 from pg_policies where schemaname = 'storage'
  and tablename = 'objects' and policyname = 'avatars_owner_manage'
  and qual ilike '%storage.foldername%' and qual ilike '%auth.uid%'
  and with_check ilike '%storage.foldername%' and with_check ilike '%auth.uid%'),
  'avatar storage policy binds reads and writes to the authenticated owner');

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at
) values (
  '00000000-0000-0000-0000-000000000000',
  '10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated',
  'phase2-rpc-test@example.invalid', '', now(), '{"provider":"email","providers":["email"]}',
  '{"display_name":"RPC test student"}', now(), now()
);
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at
) values (
  '00000000-0000-0000-0000-000000000000',
  '10000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated',
  'phase2-rpc-other@example.invalid', '', now(), '{"provider":"email","providers":["email"]}',
  '{"display_name":"Other test student"}', now(), now()
);

select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claim.role', 'anon', true);
set local role anon;
select throws_ok(
  $$select * from public.start_game_session('10000000-0000-0000-0000-000000000101', 'quick_mission', 4, null, null)$$,
  '42501', 'anon start is denied');
reset role;

-- Pick a seeded grade with enough questions to exercise partial completion.
create temporary table phase2_fixture as
select grade_level from public.questions
where is_published and context_ref is null
group by grade_level having count(*) > 5 order by grade_level limit 1;
select ok(exists(select 1 from phase2_fixture), 'local seed has a usable test pool');
grant select on phase2_fixture to authenticated;
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;
select is((select count(*)::integer from public.start_game_session(
  '10000000-0000-0000-0000-000000000101', 'quick_mission',
  (select grade_level from phase2_fixture), null, null)),
  (select least(5, count(*))::integer from public.questions q
   where q.is_published and q.context_ref is null and q.grade_level = (select grade_level from phase2_fixture)),
  'authenticated session manifest has expected available count');

select is((select min(session_id)::text from public.start_game_session(
  '10000000-0000-0000-0000-000000000101', 'quick_mission',
  (select grade_level from phase2_fixture), null, null)),
  (select min(session_id)::text from public.start_game_session(
  '10000000-0000-0000-0000-000000000101', 'quick_mission',
  (select grade_level from phase2_fixture), null, null)),
  'retry returns same session id');

create temporary table phase2_session as
select session_id from public.start_game_session(
  '10000000-0000-0000-0000-000000000101', 'quick_mission',
  (select grade_level from phase2_fixture), null, null) limit 1;
select is((select count(*)::integer from public.get_session_manifest(
  (select session_id from phase2_session))),
  (select least(5, count(*))::integer from public.questions q
    where q.is_published and q.context_ref is null and q.grade_level = (select grade_level from phase2_fixture)),
  'owner manifest RPC returns full ordered manifest');

reset role;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
set local role authenticated;
select is((select count(*)::integer from public.get_session_manifest(
  (select session_id from phase2_session))), 0,
  'another student cannot read the owner manifest');
reset role;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
set local role authenticated;

select throws_ok(
  format('select public.complete_session(%L::uuid)', (select session_id from phase2_session)),
  'P0001', 'empty completion is rejected');

select throws_ok(
  format('select public.record_session_attempts(%L::uuid, %L::jsonb)',
    (select session_id from phase2_session),
    (select jsonb_build_array(jsonb_build_object('questionId', q.id, 'response', 'x'))::text
     from public.questions q where q.is_published
       and q.grade_level = (select grade_level from phase2_fixture)
       and q.context_ref is null
       and not exists (select 1 from public.get_session_manifest((select session_id from phase2_session)) m where m.question_id = q.id)
     limit 1)),
  'P0001', 'published or guessed question outside manifest is rejected');

select throws_ok(
  format('select public.record_session_attempts(%L::uuid, %L::jsonb)',
    (select session_id from phase2_session),
    (select jsonb_build_array(
        jsonb_build_object('questionId', m.question_id, 'response', 'x'),
        jsonb_build_object('questionId', m.question_id, 'response', 'x'))::text
     from public.get_session_manifest((select session_id from phase2_session)) m
     order by m.item_index limit 1)),
  'P0001', 'duplicate question with another apparent index is rejected');

-- A single manifest member is a partial answer when the chosen fixture pool has
-- more than one question; completion must remain impossible.
select public.record_session_attempts(
  (select session_id from phase2_session),
  (select jsonb_build_array(jsonb_build_object('questionId', manifest.question_id, 'response', 'x'))
   from public.get_session_manifest((select session_id from phase2_session)) manifest
   order by manifest.item_index limit 1)
);
select is(public.record_session_attempts(
  (select session_id from phase2_session),
  (select jsonb_build_array(jsonb_build_object('questionId', manifest.question_id, 'response', 'x'))
   from public.get_session_manifest((select session_id from phase2_session)) manifest
   order by manifest.item_index limit 1)
), 1, 'identical attempt retry is idempotent');
select throws_ok(
  format('select public.record_session_attempts(%L::uuid, %L::jsonb)',
    (select session_id from phase2_session),
    (select jsonb_build_array(jsonb_build_object('questionId', manifest.question_id, 'response', 'different'))::text
     from public.get_session_manifest((select session_id from phase2_session)) manifest
     order by manifest.item_index limit 1)),
  'P0001', 'changed attempt retry is rejected');
select throws_ok(
  format('select public.complete_session(%L::uuid)', (select session_id from phase2_session)),
  'P0001', 'partial completion is rejected');

select throws_ok(
  $$select * from public.start_game_session('10000000-0000-0000-0000-000000000124', 'quick_mission', 4, 'ipas', 'merauke')$$,
  'P0001', 'expedition cannot skip ahead to Merauke');

select is(public.grade_answer(
  (select q.id from public.questions q where q.is_published
    and q.grade_level = (select grade_level from phase2_fixture)
    and q.context_ref is null
    and not exists (select 1 from public.get_session_manifest((select session_id from phase2_session)) m where m.question_id = q.id)
    limit 1), 'x', (select session_id from phase2_session)),
  false, 'grading a published question outside the manifest returns false');

create temporary table phase2_complete as
select session_id from public.start_game_session(
  '10000000-0000-0000-0000-000000000102', 'quick_mission',
  (select grade_level from phase2_fixture), null, null) limit 1;
select public.record_session_attempts(
  (select session_id from phase2_complete),
  (select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('questionId', manifest.question_id, 'response', 'x') order by manifest.item_index)
   from public.get_session_manifest((select session_id from phase2_complete)) manifest)
);
select is(public.complete_session((select session_id from phase2_complete)), true,
  'full manifest completion succeeds');
select is(public.complete_session((select session_id from phase2_complete)), true,
  'completion retry is idempotent');
select is(public.grade_answer(
  (select question_id from public.get_session_manifest((select session_id from phase2_complete)) order by item_index limit 1),
  'x', (select session_id from phase2_complete)), false,
  'grading after completion is denied');

select * from finish();
rollback;
