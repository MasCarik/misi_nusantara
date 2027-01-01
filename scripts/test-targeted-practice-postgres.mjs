import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

/**
 * Uji latihan bertujuan pada PostgreSQL sungguhan (PGlite).
 *
 * Yang diperiksa bukan bentuk berkas migrasi, melainkan PERILAKU penyaringnya:
 * apakah soal yang dipilih benar-benar terbatas pada tujuan yang diminta, dan
 * apakah permintaan yang tidak sah ditolak alih-alih diam-diam diabaikan.
 *
 * Pemeriksaan jenis ini tidak dapat dilakukan oleh uji unit TypeScript, karena
 * penyaringnya hidup di dalam SQL.
 */

const root = process.cwd();
const sql = async (relativePath) => readFile(join(root, relativePath), "utf8");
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

async function setActor(userId) {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
  await db.exec("set role authenticated");
}

async function resetRole() {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', '', false)");
}

const userA = "10000000-0000-0000-0000-0000000000a1";
const userB = "10000000-0000-0000-0000-0000000000a2";

try {
  await db.exec(await sql("supabase/tests/phase_2_p0_postgres_bootstrap.sql"));
  await db.exec(await sql("supabase/migrations/20261230130000_phase_2_p0_integrity.sql"));
  await db.exec(await sql("supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql"));
  await db.exec(await sql("supabase/migrations/20270101180000_targeted_objective_practice.sql"));

  // ------------------------------------------------------------------
  // Data uji: dua tujuan pada jenjang yang sama, satu tujuan pada jenjang
  // lain, dan satu tujuan pada mata pelajaran lain.
  // ------------------------------------------------------------------
  await db.exec(`
    insert into public.subjects (id) values ('matematika'), ('ipas');
    insert into public.topics (id, subject_id, name, grade_level) values
      ('30000000-0000-0000-0000-000000000001', 'matematika', 'Bilangan', 4),
      ('30000000-0000-0000-0000-000000000002', 'matematika', 'Pecahan', 4),
      ('30000000-0000-0000-0000-000000000003', 'matematika', 'Bilangan', 5),
      ('30000000-0000-0000-0000-000000000004', 'ipas', 'Air', 4),
      ('30000000-0000-0000-0000-000000000005', 'matematika', 'Pengukuran', 4);
    insert into public.learning_objectives (id, topic_id, code, description) values
      ('obj-nilai-tempat', '30000000-0000-0000-0000-000000000001', 'mtk-4-nilai-tempat', 'Nilai tempat'),
      ('obj-pecahan',     '30000000-0000-0000-0000-000000000002', 'mtk-4-pecahan',      'Pecahan'),
      ('obj-kelas-lima',  '30000000-0000-0000-0000-000000000003', 'mtk-5-bilangan',     'Bilangan kelas lima'),
      ('obj-siklus-air',  '30000000-0000-0000-0000-000000000004', 'ipas-4-siklus-air',  'Siklus air'),
      ('obj-pengukuran',  '30000000-0000-0000-0000-000000000005', 'mtk-4-pengukuran',   'Pengukuran');
    insert into public.questions
      (id, subject_id, grade_level, difficulty, question_type, is_published, context_ref, objective_id)
    values
      ('nt-1', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-nilai-tempat'),
      ('nt-2', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-nilai-tempat'),
      ('nt-3', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-nilai-tempat'),
      ('nt-4', 'matematika', 4, 1, 'multiple_choice', true, null, 'obj-nilai-tempat'),
      ('pc-1', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('pc-2', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('pc-3', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('pc-4', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('pc-5', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('pc-6', 'matematika', 4, 2, 'multiple_choice', true, null, 'obj-pecahan'),
      ('uk-1', 'matematika', 4, 1, 'multiple_choice', true, null, 'obj-pengukuran'),
      ('uk-2', 'matematika', 4, 1, 'multiple_choice', true, null, 'obj-pengukuran'),
      ('uk-3', 'matematika', 4, 3, 'multiple_choice', true, null, 'obj-pengukuran'),
      ('uk-4', 'matematika', 4, 3, 'multiple_choice', true, null, 'obj-pengukuran'),
      ('k5-1', 'matematika', 5, 2, 'multiple_choice', true, null, 'obj-kelas-lima'),
      ('k5-2', 'matematika', 5, 2, 'multiple_choice', true, null, 'obj-kelas-lima'),
      ('air-1', 'ipas',       4, 2, 'multiple_choice', true, null, 'obj-siklus-air'),
      ('air-2', 'ipas',       4, 2, 'multiple_choice', true, null, 'obj-siklus-air');
  `);

  // ------------------------------------------------------------------
  // 1. Soal yang dipilih benar-benar terbatas pada tujuan yang diminta.
  // ------------------------------------------------------------------
  await setActor(userA);
  const targeted = await db.query(
    `select question_id from public.start_game_session(
       '20000000-0000-0000-0000-0000000000b1', 'random_practice', 4::smallint,
       'matematika', null, 'obj-nilai-tempat') order by item_index`
  );
  const targetedIds = targeted.rows.map((row) => row.question_id);
  check(targetedIds.length === 4, "sesi bertujuan hanya memakai soal yang tersedia pada tujuan itu");
  check(
    targetedIds.every((id) => id.startsWith("nt-")),
    "tidak satu pun soal dari tujuan lain ikut terpilih"
  );

  // ------------------------------------------------------------------
  // 2. Tujuan tersimpan di config, sehingga percobaan ulang dapat dibedakan.
  // ------------------------------------------------------------------
  const configObjective = (await db.query(
    `select config ->> 'objectiveId' as objective
     from public.game_sessions
     where start_request_id = '20000000-0000-0000-0000-0000000000b1'`
  )).rows[0].objective;
  check(configObjective === "obj-nilai-tempat", "tujuan tercatat pada config sesi");

  // Percobaan ulang identik mengembalikan sesi yang sama (idempoten).
  const retry = await db.query(
    `select session_id from public.start_game_session(
       '20000000-0000-0000-0000-0000000000b1', 'random_practice', 4::smallint,
       'matematika', null, 'obj-nilai-tempat') limit 1`
  );
  const originalSession = (await db.query(
    `select id from public.game_sessions
     where start_request_id = '20000000-0000-0000-0000-0000000000b1'`
  )).rows[0].id;
  check(retry.rows[0].session_id === originalSession, "percobaan ulang identik mengembalikan sesi yang sama");

  // Percobaan ulang dengan TUJUAN BERBEDA harus ditolak, bukan mengembalikan
  // sesi lama. Bila ini lolos, anak yang menekan "latih tujuan ini" akan
  // menerima soal tujuan sebelumnya tanpa tahu.
  await rejects(
    "percobaan ulang dengan tujuan berbeda ditolak",
    () => db.query(
      `select * from public.start_game_session(
         '20000000-0000-0000-0000-0000000000b1', 'random_practice', 4::smallint,
         'matematika', null, 'obj-pecahan')`
    )
  );

  // ------------------------------------------------------------------
  // 3. Permintaan tidak sah DITOLAK, bukan diabaikan diam-diam.
  // ------------------------------------------------------------------
  await rejects(
    "tujuan kelas lain pada jenjang yang salah ditolak",
    () => db.query(
      `select * from public.start_game_session(
         '20000000-0000-0000-0000-0000000000b2', 'random_practice', 4::smallint,
         'matematika', null, 'obj-kelas-lima')`
    )
  );
  await rejects(
    "tujuan mata pelajaran lain ditolak",
    () => db.query(
      `select * from public.start_game_session(
         '20000000-0000-0000-0000-0000000000b3', 'random_practice', 4::smallint,
         'matematika', null, 'obj-siklus-air')`
    )
  );
  await rejects(
    "tujuan yang tidak ada ditolak",
    () => db.query(
      `select * from public.start_game_session(
         '20000000-0000-0000-0000-0000000000b4', 'random_practice', 4::smallint,
         'matematika', null, 'obj-tidak-ada')`
    )
  );

  // ------------------------------------------------------------------
  // 4. Latihan bertujuan hanya pada mode Latihan Bebas.
  // ------------------------------------------------------------------
  await rejects(
    "latihan bertujuan ditolak pada Misi Kilat",
    () => db.query(
      `select * from public.start_game_session(
         '20000000-0000-0000-0000-0000000000b5', 'quick_mission', 4::smallint,
         'matematika', null, 'obj-nilai-tempat')`
    )
  );

  // ------------------------------------------------------------------
  // 5. Tanpa tujuan, perilaku lama tetap utuh (seluruh mapel).
  // ------------------------------------------------------------------
  const untargeted = await db.query(
    `select question_id from public.start_game_session(
       '20000000-0000-0000-0000-0000000000b6', 'random_practice', 4::smallint,
       'matematika', null, null) order by item_index`
  );
  check(untargeted.rows.length === 10, "latihan tanpa tujuan tetap mengambil sepuluh soal");
  check(
    untargeted.rows.some((row) => row.question_id.startsWith("pc-")),
    "latihan tanpa tujuan masih mencakup tujuan lain"
  );

  // Tujuan yang kosong diperlakukan sebagai tidak ada, bukan sebagai galat.
  const blankObjective = await db.query(
    `select count(*)::integer as count from public.start_game_session(
       '20000000-0000-0000-0000-0000000000b7', 'random_practice', 4::smallint,
       'matematika', null, '   ')`
  );
  check(blankObjective.rows[0].count === 10, "tujuan berisi spasi diperlakukan sebagai tanpa tujuan");

  // ------------------------------------------------------------------
  // 6. Sesi tetap terikat pemiliknya.
  // ------------------------------------------------------------------
  await resetRole();
  await setActor(userB);
  const otherUserSessions = (await db.query(
    "select count(*)::integer as count from public.game_sessions where user_id = $1",
    [userA]
  )).rows[0].count;
  check(otherUserSessions === 0, "siswa lain tidak melihat sesi bertujuan milik siswa pertama");

  // ------------------------------------------------------------------
  // 7. Hak akses RPC: anon ditolak, authenticated diizinkan.
  // ------------------------------------------------------------------
  await resetRole();
  const anonCanStart = (await db.query(
    `select has_function_privilege('anon',
       'public.start_game_session(uuid,text,smallint,text,text,text)', 'execute') as allowed`
  )).rows[0].allowed;
  const authenticatedCanStart = (await db.query(
    `select has_function_privilege('authenticated',
       'public.start_game_session(uuid,text,smallint,text,text,text)', 'execute') as allowed`
  )).rows[0].allowed;
  check(anonCanStart === false, "anon tidak dapat memanggil RPC sesi bertujuan");
  check(authenticatedCanStart === true, "authenticated dapat memanggil RPC sesi bertujuan");

  // Fungsi lama lima argumen harus benar-benar hilang. Bila masih ada,
  // pemanggilan dengan lima argumen menjadi ambigu dan jalur tanpa penyaring
  // tetap dapat dipakai.
  const legacyOverloads = (await db.query(`
    select count(*)::integer as count
    from pg_catalog.pg_proc
    where proname = 'start_game_session'
      and pronamespace = 'public'::regnamespace
      and pronargs = 5
  `)).rows[0].count;
  check(legacyOverloads === 0, "fungsi lima argumen yang lama sudah tidak ada, sehingga tidak ambigu");

  const sessionRpcCount = (await db.query(`
    select count(*)::integer as count
    from pg_catalog.pg_proc
    where proname = 'start_game_session' and pronamespace = 'public'::regnamespace
  `)).rows[0].count;
  check(sessionRpcCount === 1, "hanya ada satu fungsi start_game_session");

  const stillSecurityDefiner = (await db.query(`
    select prosecdef, proconfig from pg_catalog.pg_proc
    where oid = 'public.start_game_session(uuid,text,smallint,text,text,text)'::regprocedure
  `)).rows[0];
  check(stillSecurityDefiner.prosecdef === true, "RPC baru tetap security definer");
  check(
    (stillSecurityDefiner.proconfig ?? []).some((entry) => entry === 'search_path=""'),
    "RPC baru tetap mengunci search_path"
  );

  console.log(`\nTargeted practice PostgreSQL checks passed: ${passed}`);
} catch (error) {
  console.error(`\nFAILED after ${passed} passing checks`);
  throw error;
}
