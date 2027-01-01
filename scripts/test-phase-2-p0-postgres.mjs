import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const root = process.cwd();
const sql = async (relativePath) =>
  readFile(join(root, relativePath), "utf8");
const db = new PGlite();
let passed = 0;

function check(condition, label) {
  assert.ok(condition, label);
  passed += 1;
  console.log(`PASS ${label}`);
}

async function rejects(label, operation) {
  let rejected = false;
  try {
    await operation();
  } catch {
    rejected = true;
  }
  check(rejected, label);
}

async function setActor(userId, role = "authenticated") {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
  await db.exec(`set role ${role}`);
}

async function resetRole() {
  await db.exec("reset role");
}

try {
  console.log(
    (await db.query("select version() as version")).rows[0].version
  );
  await db.exec(await sql("supabase/tests/phase_2_p0_postgres_bootstrap.sql"));
  await db.exec(await sql("supabase/migrations/20261230130000_phase_2_p0_integrity.sql"));
  await db.exec(await sql("supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql"));
  await db.exec(await sql("supabase/migrations/20261231100000_private_profile_avatars.sql"));

  const userA = "10000000-0000-0000-0000-000000000001";
  const userB = "10000000-0000-0000-0000-000000000002";
  const teacher = "10000000-0000-0000-0000-000000000003";
  const requestA = "20000000-0000-0000-0000-000000000001";
  const requestB = "20000000-0000-0000-0000-000000000002";
  const requestC = "20000000-0000-0000-0000-000000000003";

  await db.exec(`
    insert into public.subjects (id) values ('ipas'), ('ips');
    insert into public.questions
      (id, subject_id, grade_level, difficulty, question_type, is_published, context_ref)
    values
      ('pool-1', 'ipas', 4, 2, 'multiple_choice', true, null),
      ('pool-2', 'ipas', 4, 2, 'multiple_choice', true, null),
      ('pool-3', 'ipas', 4, 2, 'multiple_choice', true, null),
      ('pool-4', 'ipas', 4, 2, 'multiple_choice', true, null),
      ('pool-5', 'ipas', 4, 1, 'multiple_choice', true, null),
      ('pool-6', 'ipas', 4, 3, 'multiple_choice', true, null),
      ('pool-7', 'ipas', 4, 1, 'multiple_choice', true, null),
      ('pool-8', 'ipas', 4, 3, 'multiple_choice', true, null),
      ('outside-subject', 'ips', 4, 2, 'multiple_choice', true, null),
      ('sabang-1', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-sabang'),
      ('sabang-2', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-sabang'),
      ('sabang-3', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-sabang'),
      ('sabang-4', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-sabang'),
      ('sabang-5', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-sabang'),
      ('palembang-1', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-palembang'),
      ('palembang-2', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-palembang'),
      ('palembang-3', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-palembang'),
      ('palembang-4', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-palembang'),
      ('palembang-5', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-palembang'),
      ('palembang-6', 'ipas', 4, 1, 'multiple_choice', true, 'expedition-palembang'),
      ('jakarta-1', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-jakarta'),
      ('jakarta-2', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-jakarta'),
      ('jakarta-3', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-jakarta'),
      ('jakarta-4', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-jakarta'),
      ('jakarta-5', 'ipas', 4, 2, 'multiple_choice', true, 'expedition-jakarta'),
      ('jakarta-6', 'ipas', 4, 1, 'multiple_choice', true, 'expedition-jakarta');
    insert into public.question_keys (question_id, correct_option_id)
    select id, 'A' from public.questions;
    insert into public.expedition_stops (stop_id, sequence_number)
    values
      ('sabang', 1), ('banda-aceh', 2), ('medan', 3), ('palembang', 4),
      ('jakarta', 5), ('bandung', 6), ('yogyakarta', 7), ('denpasar', 8),
      ('pontianak', 9), ('palangka-raya', 10), ('banjarmasin', 11),
      ('samarinda', 12), ('makassar', 13), ('palu', 14), ('gorontalo', 15),
      ('manado', 16), ('mataram', 17), ('bima', 18), ('labuan-bajo', 19),
      ('kupang', 20), ('ambon', 21), ('ternate', 22), ('jayapura', 23),
      ('merauke', 24);
  `);

  // Recreate the affected production shape: the first three stops are in the
  // ledger, while a completed Palembang session has valid manifest/attempts
  // but no progress row because the replaced completion RPC forgot to insert it.
  await db.exec(`
    insert into public.game_sessions
      (id, user_id, mode, grade_level, seed, config, status, started_at, completed_at)
    values
      ('40000000-0000-0000-0000-000000000001', '${userA}', 'quick_mission', 4, 1, '{}', 'completed', now(), now()),
      ('40000000-0000-0000-0000-000000000002', '${userA}', 'quick_mission', 4, 2, '{}', 'completed', now(), now()),
      ('40000000-0000-0000-0000-000000000003', '${userA}', 'quick_mission', 4, 3, '{}', 'completed', now(), now());
    insert into public.expedition_progress (user_id, stop_id, session_id)
    values
      ('${userA}', 'sabang', '40000000-0000-0000-0000-000000000001'),
      ('${userA}', 'banda-aceh', '40000000-0000-0000-0000-000000000002'),
      ('${userA}', 'medan', '40000000-0000-0000-0000-000000000003');
  `);

  await setActor(userA);
  const legacyPalembangSession = (await db.query(
    "select session_id from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', 'palembang') limit 1",
    ["20000000-0000-0000-0000-000000000004"]
  )).rows[0].session_id;
  const legacyPalembangAnswers = (await db.query(
    "select question_id from public.get_session_manifest($1) order by item_index",
    [legacyPalembangSession]
  )).rows.map((row) => ({ questionId: row.question_id, response: "A" }));
  await db.query("select public.record_session_attempts($1, $2::jsonb)", [legacyPalembangSession, JSON.stringify(legacyPalembangAnswers)]);
  check((await db.query("select public.complete_session($1) as completed", [legacyPalembangSession])).rows[0].completed === true, "legacy completion RPC closes Palembang session");
  check((await db.query("select count(*)::integer as count from public.expedition_progress where user_id = $1 and stop_id = 'palembang'", [userA])).rows[0].count === 0, "legacy defect leaves completed Palembang out of the ledger");
  await resetRole();

  await db.exec(await sql("supabase/migrations/20270101090000_restore_expedition_progress_on_completion.sql"));

  const backfilledPalembang = (await db.query(`
    select count(*)::integer as count
    from public.expedition_progress
    where user_id = $1 and stop_id = 'palembang'
  `, [userA])).rows[0].count;
  check(backfilledPalembang === 1, "valid completed Palembang session is restored to the progress ledger");

  const anonCanStart = (await db.query(`
    select has_function_privilege('anon',
      'public.start_game_session(uuid,text,smallint,text,text)', 'execute') as allowed
  `)).rows[0].allowed;
  const authenticatedCanStart = (await db.query(`
    select has_function_privilege('authenticated',
      'public.start_game_session(uuid,text,smallint,text,text)', 'execute') as allowed
  `)).rows[0].allowed;
  const manifestDirectPrivilege = (await db.query(`
    select has_table_privilege('authenticated',
      'public.session_question_manifest', 'select,insert,update,delete') as allowed
  `)).rows[0].allowed;
  const rpcSecurity = (await db.query(`
    select prosecdef as security_definer, proconfig
    from pg_catalog.pg_proc
    where oid = 'public.start_game_session(uuid,text,smallint,text,text)'::regprocedure
  `)).rows[0];
  const idempotencyIndex = (await db.query(`
    select indexdef from pg_catalog.pg_indexes
    where schemaname = 'public' and indexname = 'game_sessions_user_start_request_uidx'
  `)).rows[0]?.indexdef;
  check(anonCanStart === false, "anon cannot execute start RPC");
  check(authenticatedCanStart === true, "authenticated can execute owner-bound start RPC");
  check(manifestDirectPrivilege === false, "students have no direct manifest table privilege");
  check(rpcSecurity.security_definer && rpcSecurity.proconfig.includes('search_path=""'), "start RPC is SECURITY DEFINER with an empty search_path");
  check(idempotencyIndex?.includes('WHERE (start_request_id IS NOT NULL)'), "owner/request id has a partial unique index");

  const rpcArguments = (await db.query(`
    select array_agg(parameter_name order by ordinal_position)::text as names
    from information_schema.parameters
    where specific_schema = 'public'
      and specific_name = (select specific_name from information_schema.routines
        where routine_schema = 'public' and routine_name = 'start_game_session')
      and parameter_mode = 'IN'
  `)).rows[0].names;
  check(
    rpcArguments === "{request_id,target_mode,target_grade_level,target_subject_id,target_expedition_stop_id}",
    "start RPC accepts no target user or client manifest fields"
  );

  await setActor(userA, "anon");
  await rejects("anon session start is denied", () =>
    db.query("select * from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', null)", [requestA])
  );
  await resetRole();

  await setActor(userA);
  const started = await db.query(
    "select * from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', null)",
    [requestA]
  );
  const sessionA = started.rows[0].session_id;
  check(started.rows.length === 5, "server creates the required five-question manifest");
  check(
    started.rows.map((row) => Number(row.item_index)).join(",") === "0,1,2,3,4",
    "manifest indices are contiguous and ordered"
  );
  await resetRole();
  const eligibility = (await db.query(`
    select bool_and(question.grade_level = 4 and question.subject_id = 'ipas'
      and question.context_ref is null) as valid,
      count(distinct manifest.question_id) as unique_count,
      count(*) filter (where question.difficulty = 2) as target_count
    from public.session_question_manifest manifest
    join public.questions question on question.id = manifest.question_id
    where manifest.session_id = $1
  `, [sessionA])).rows[0];
  check(eligibility.valid && Number(eligibility.unique_count) === 5, "manifest contains unique eligible published questions");
  check(Number(eligibility.target_count) >= 3, "selection fills the available target-difficulty pool before fallback");
  await setActor(userA);
  const retried = await db.query(
    "select * from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', null)",
    [requestA]
  );
  check(retried.rows[0].session_id === sessionA, "same request ID retries the same session");
  await rejects("reusing request ID with different parameters is denied", () =>
    db.query("select * from public.start_game_session($1, 'quick_mission', 5::smallint, 'ipas', null)", [requestA])
  );
  await rejects("manifest cannot be read directly by authenticated user", () =>
    db.query("select * from public.session_question_manifest")
  );

  await setActor(userB);
  const privateManifest = await db.query(
    "select * from public.get_session_manifest($1)",
    [sessionA]
  );
  check(privateManifest.rows.length === 0, "another student cannot read owner manifest");
  await rejects("another student cannot submit attempts to owner session", () =>
    db.query("select public.record_session_attempts($1, '[]'::jsonb)", [sessionA])
  );
  await resetRole();

  await setActor(userA);
  await rejects("published question outside manifest cannot create an attempt", () =>
    db.query("select public.record_session_attempts($1, $2::jsonb)", [
      sessionA,
      JSON.stringify([{ questionId: "outside-subject", response: "A" }]),
    ])
  );
  const manifestQuestion = started.rows[0].question_id;
  await rejects("duplicate question under another submitted index is denied", () =>
    db.query("select public.record_session_attempts($1, $2::jsonb)", [
      sessionA,
      JSON.stringify([
        { questionId: manifestQuestion, response: "A" },
        { questionId: manifestQuestion, response: "A" },
      ]),
    ])
  );
  await rejects("empty session completion is denied", () =>
    db.query("select public.complete_session($1)", [sessionA])
  );
  const oneAnswer = JSON.stringify([{ questionId: manifestQuestion, response: "A" }]);
  check(Number((await db.query("select public.record_session_attempts($1, $2::jsonb) as count", [sessionA, oneAnswer])).rows[0].count) === 1, "partial answer set is stored for an unfinished run");
  check(Number((await db.query("select public.record_session_attempts($1, $2::jsonb) as count", [sessionA, oneAnswer])).rows[0].count) === 1, "identical attempt retry is idempotent");
  await rejects("changed attempt retry is rejected", () =>
    db.query("select public.record_session_attempts($1, $2::jsonb)", [
      sessionA,
      JSON.stringify([{ questionId: manifestQuestion, response: "B" }]),
    ])
  );
  await rejects("partial session completion is denied", () =>
    db.query("select public.complete_session($1)", [sessionA])
  );
  check(
    (await db.query("select public.grade_answer('outside-subject', 'A', $1) as correct", [sessionA])).rows[0].correct === false,
    "grading a published question outside manifest returns false"
  );

  await resetRole();
  await setActor(userB);
  const completedSession = (await db.query(
    "select session_id from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', null) limit 1",
    [requestB]
  )).rows[0].session_id;
  const completeManifest = (await db.query(
    "select question_id from public.get_session_manifest($1) order by item_index",
    [completedSession]
  )).rows.map((row) => ({ questionId: row.question_id, response: "A" }));
  await db.query("select public.record_session_attempts($1, $2::jsonb)", [completedSession, JSON.stringify(completeManifest)]);
  check((await db.query("select public.complete_session($1) as completed", [completedSession])).rows[0].completed === true, "full manifest completion succeeds");
  check((await db.query("select public.complete_session($1) as completed", [completedSession])).rows[0].completed === true, "completion retry is idempotent");
  check((await db.query("select public.grade_answer($1, 'A', $2) as correct", [completeManifest[0].questionId, completedSession])).rows[0].correct === false, "grading after completion is denied");
  const ownRows = (await db.query("select count(*)::integer as count from public.attempts")).rows[0].count;
  check(ownRows === 5, "student sees only own attempts through RLS");
  await resetRole();

  await setActor(userA);
  const wrongForNewOwner = await db.query(
    "select count(*)::integer as count from public.attempts where session_id = $1",
    [completedSession]
  );
  check(wrongForNewOwner.rows[0].count === 0, "student RLS excludes another student's evidence");
  await resetRole();

  await setActor(userA);
  await rejects("expedition cannot skip directly to Merauke", () =>
    db.query("select * from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', 'merauke')", ["20000000-0000-0000-0000-000000000003"])
  );

  const jakartaSession = (await db.query(
    "select session_id from public.start_game_session($1, 'quick_mission', 4::smallint, 'ipas', 'jakarta') limit 1",
    [requestC]
  )).rows[0].session_id;
  const jakartaManifest = (await db.query(
    "select question_id from public.get_session_manifest($1) order by item_index",
    [jakartaSession]
  )).rows.map((row) => ({ questionId: row.question_id, response: "A" }));
  check(jakartaManifest.length === 5, "Jakarta becomes playable immediately after recovered Palembang progress");
  await db.query("select public.record_session_attempts($1, $2::jsonb)", [jakartaSession, JSON.stringify(jakartaManifest)]);
  check((await db.query("select public.complete_session($1) as completed", [jakartaSession])).rows[0].completed === true, "completing Jakarta writes the next progress row");
  check((await db.query("select count(*)::integer as count from public.expedition_progress where user_id = $1 and stop_id = 'jakarta'", [userA])).rows[0].count === 1, "Jakarta appears exactly once after completion");
  check((await db.query("select public.complete_session($1) as completed", [jakartaSession])).rows[0].completed === true, "expedition completion retry remains idempotent");
  await resetRole();

  await db.exec(`
    insert into public.organization_memberships values
      ('30000000-0000-0000-0000-000000000001', '${teacher}', 'teacher', 'active'),
      ('30000000-0000-0000-0000-000000000001', '${userA}', 'student', 'active'),
      ('30000000-0000-0000-0000-000000000002', '${userB}', 'student', 'active');
    insert into public.class_memberships values
      ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '${teacher}', 'teacher'),
      ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '${userA}', 'student');
  `);
  await setActor(teacher);
  check((await db.query("select public.can_view_student_competency($1) as allowed", [userA])).rows[0].allowed === true, "teacher can view student in assigned class");
  check((await db.query("select public.can_view_student_competency($1) as allowed", [userB])).rows[0].allowed === false, "teacher cannot view student outside authority");
  await resetRole();

  const privateBucket = (await db.query("select public from storage.buckets where id = 'avatars'")).rows[0].public;
  const publicReadPolicy = (await db.query("select count(*)::integer as count from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'avatars_public_read'")).rows[0].count;
  const ownerPolicy = (await db.query("select count(*)::integer as count from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'avatars_owner_manage' and qual ilike '%auth.uid%' and with_check ilike '%auth.uid%'")).rows[0].count;
  check(privateBucket === false && publicReadPolicy === 0, "avatar bucket is private without public read policy");
  check(ownerPolicy === 1, "avatar object policy is owner-scoped for reads and writes");

  console.log(`\n${passed} PostgreSQL 17 integration assertions passed.`);
} finally {
  await db.close();
}
