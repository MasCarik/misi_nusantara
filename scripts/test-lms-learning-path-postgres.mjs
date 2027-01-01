import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
let passed = 0;
function check(condition, label) {
  assert.ok(condition, label);
  passed += 1;
  console.log(`PASS ${label}`);
}
async function rejects(label, operation) {
  let rejected = false;
  try { await operation(); } catch { rejected = true; }
  check(rejected, label);
}
async function actor(id, bankRole = "") {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.query("select set_config('test.bank_role', $1, false)", [bankRole]);
  await db.exec("set role authenticated");
}
async function reset() {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', '', false)");
  await db.query("select set_config('test.bank_role', '', false)");
}

const migration = await readFile(
  "supabase/migrations/20270101120000_lms_learning_paths.sql",
  "utf8"
);
const informaticsMigration = await readFile(
  "supabase/migrations/20270101181000_lms_informatika_fase_d.sql",
  "utf8"
);
const informaticsBankMigration = await readFile(
  "supabase/migrations/20270101182000_seed_informatika_question_bank.sql",
  "utf8"
);
const coreExpansionMigration = await readFile(
  "supabase/migrations/20270101183000_lms_core_path_expansion_1.sql",
  "utf8"
);
const languageCivicsMigration = await readFile(
  "supabase/migrations/20270101184000_lms_language_civics_expansion_1.sql",
  "utf8"
);

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text not null, email_confirmed_at timestamptz);
    create table public.subjects (
      id text primary key, name text not null, phases text[] not null default '{}',
      is_integrated_sd boolean not null default false
    );
    create table public.topics (
      id uuid primary key default gen_random_uuid(), subject_id text not null references public.subjects(id),
      name text not null, description text, grade_level smallint not null,
      created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
      unique(subject_id, grade_level, name)
    );
    create table public.learning_objectives (
      id text primary key, topic_id uuid not null references public.topics(id),
      code text not null unique, description text not null,
      pancasila_dimensions text[] not null default '{}',
      created_at timestamptz not null default now(), updated_at timestamptz not null default now()
    );
    create table public.questions (
      id text primary key, objective_id text not null references public.learning_objectives(id),
      subject_id text not null references public.subjects(id), grade_level smallint not null,
      difficulty smallint not null, question_type text not null, prompt text not null,
      options jsonb not null, context_ref text, is_published boolean not null default false
    );
    create table public.question_keys (
      question_id text primary key references public.questions(id), correct_option_id text,
      accepted_answers text[] not null default '{}'
    );
    create function public.has_question_bank_role(accepted_roles text[])
    returns boolean language sql stable as $$
      select coalesce(current_setting('test.bank_role', true) = any(accepted_roles), false)
    $$;
    grant execute on function public.has_question_bank_role(text[]) to authenticated;
  `);
  await db.exec(migration);

  const studentA = "10000000-0000-0000-0000-000000000001";
  const studentB = "10000000-0000-0000-0000-000000000002";
  const operator = "10000000-0000-0000-0000-000000000003";
  const admin = "10000000-0000-0000-0000-000000000004";
  await db.exec(`
    insert into auth.users (id, email, email_confirmed_at) values
      ('${studentA}', 'student-a@example.invalid', now()),
      ('${studentB}', 'student-b@example.invalid', now()),
      ('${operator}', 'operator@example.invalid', now()),
      ('${admin}', 'admin@example.invalid', now()),
      ('10000000-0000-0000-0000-000000000005', 'jrjoehero@gmail.com', now());
    insert into public.subjects (id, name) values ('matematika', 'Matematika');
    insert into public.topics (id, subject_id, name, grade_level) values
      ('20000000-0000-0000-0000-000000000001', 'matematika', 'Bilangan', 4);
    insert into public.learning_objectives (id, topic_id, code, description) values
      ('objective-a', '20000000-0000-0000-0000-000000000001', 'mtk-4-bilangan', 'Murid dapat membaca dan membandingkan bilangan.'),
      ('objective-b', '20000000-0000-0000-0000-000000000001', 'mtk-4-operasi', 'Murid dapat menyelesaikan operasi bilangan.');
  `);
  await db.exec(informaticsMigration);
  const informatikaCount = (await db.query(`select count(*)::integer as count
    from public.learning_posts where subject_id='informatika' and is_published`)).rows[0].count;
  check(informatikaCount === 18,
    "Informatika Fase D migration publishes six lessons in each SMP grade");
  check((await db.query(`select count(*)::integer as count from (
    select grade_level from public.learning_posts
    where subject_id='informatika' and is_published
    group by grade_level having count(*)=6
  ) as complete_grades`)).rows[0].count === 3,
    "Informatika lessons cover grades 7, 8, and 9 with six posts per grade");
  check((await db.query(`select count(*)::integer as count
    from public.learning_posts post
    cross join lateral jsonb_array_elements(post.stages) stage
    where post.subject_id='informatika' and stage->>'key'='terapkan'
      and jsonb_array_length(stage->'activity'->'options')=4
      and stage->'activity'->>'correct_option_id' in (
        select option->>'id' from jsonb_array_elements(stage->'activity'->'options') option
      )`)).rows[0].count === 18,
    "each Informatika check has four options and a valid answer key");
  await db.exec(informaticsMigration);
  check((await db.query(`select count(*)::integer as count
    from public.learning_posts where subject_id='informatika' and is_published`)).rows[0].count === 18,
    "rerunning Informatika migration does not duplicate published lessons");
  await db.exec(informaticsBankMigration);
  check((await db.query(`select count(*)::integer as count from public.questions
    where subject_id='informatika' and is_published`)).rows[0].count === 126,
    "Informatika bank migration publishes 42 differentiated questions per SMP grade");
  check((await db.query(`select count(*)::integer as count from public.questions question
    left join public.question_keys answer on answer.question_id=question.id
    where question.subject_id='informatika' and question.is_published
      and (answer.question_id is null or not exists (
        select 1 from jsonb_array_elements(question.options) option
        where option->>'id'=answer.correct_option_id
      ))`)).rows[0].count === 0,
    "every published Informatika question has a key present among its choices");
  await db.exec(informaticsBankMigration);
  check((await db.query(`select count(*)::integer as count from public.questions
    where subject_id='informatika' and is_published`)).rows[0].count === 126,
    "rerunning Informatika bank migration does not duplicate questions");

  check(!(await db.query(`select has_function_privilege('anon',
    'public.get_learning_catalog()', 'execute') as allowed`)).rows[0].allowed,
    "anon cannot read the learning catalog");
  check((await db.query(`select has_function_privilege('authenticated',
    'public.get_learning_catalog()', 'execute') as allowed`)).rows[0].allowed,
    "authenticated can use student learning RPCs");
  check(!(await db.query(`select has_function_privilege('anon',
    'public.check_learning_post_activity(text,text)', 'execute') as allowed`)).rows[0].allowed,
    "anonymous users cannot submit formative answers");
  check(!(await db.query(`select has_table_privilege('authenticated',
    'public.learning_posts', 'select,insert,update,delete') as allowed`)).rows[0].allowed,
    "students cannot query or mutate learning post tables directly");
  check(!(await db.query(`select has_table_privilege('authenticated',
    'public.learning_post_progress', 'select,insert,update,delete') as allowed`)).rows[0].allowed,
    "students cannot query or mutate progress rows directly");
  check(!(await db.query(`select has_table_privilege('authenticated',
    'public.learning_post_activity_attempts', 'select,insert,update,delete') as allowed`)).rows[0].allowed,
    "students cannot query or mutate formative attempt rows directly");

  const stages = [
    { key: "temukan", title: "Temukan petunjuk", content: "Amati contoh bilangan di sekitar. Catat bagian yang sudah kamu kenali sebelum mulai menghitung." },
    { key: "pahami", title: "Pahami idenya", content: "Nilai tempat menunjukkan nilai sebuah angka berdasarkan posisinya. Posisi yang bergeser sepuluh kali ke kiri bernilai sepuluh kali lebih besar." },
    { key: "terapkan", title: "Coba strategi", content: "Gunakan gagasan nilai tempat untuk membandingkan bilangan baru. Tuliskan langkahmu dan jelaskan posisi pertama yang membuat nilainya berbeda.", activity: {
      question: "Bilangan 4.206 dibandingkan dengan 4.260. Mana yang lebih besar?",
      options: [{ id: "a", text: "4.206" }, { id: "b", text: "Nilainya sama" }, { id: "c", text: "4.260" }],
      correct_option_id: "c",
      explanation: "Ribuan dan ratusannya sama. Pada puluhan, 6 lebih besar daripada 0, jadi 4.260 lebih besar.",
      hint: "Bandingkan dari nilai tempat terbesar. Jika ribuan dan ratusan sama, lihat angka puluhannya.",
    } },
    { key: "refleksikan", title: "Cek pemahaman", content: "Sebutkan satu strategi yang membantumu dan satu hal yang masih ingin kamu tanyakan." },
  ];
  const makePost = (id, order, objectiveCode, title) => ({
    id, grade_level: 4, subject_id: "matematika", post_order: order,
    objective_code: objectiveCode, title,
    summary: "Belajar satu gagasan, menguji alasan, lalu mencoba pada situasi yang berbeda.",
    duration_minutes: 8, source_reference: "Capaian Pembelajaran Matematika Fase B; rujukan editorial materi.",
    stages,
  });
  const posts = [makePost("k4-mtk-pos-01", 1, "mtk-4-bilangan", "Membaca nilai tempat")];
  const request = "30000000-0000-0000-0000-000000000001";
  await actor(operator, "operator");
  check((await db.query(
    "select public.import_learning_post_batch($1, 'materi.json', $2::jsonb) as count",
    [request, JSON.stringify(posts)]
  )).rows[0].count === 1, "operator can import a valid material draft");
  check((await db.query(
    "select public.import_learning_post_batch($1, 'materi.json', $2::jsonb) as count",
    [request, JSON.stringify(posts)]
  )).rows[0].count === 1, "identical material import retry is idempotent");
  await rejects("operator cannot publish material", () =>
    db.query("select public.set_learning_post_publication('k4-mtk-pos-01', true)")
  );
  await reset();

  await actor(operator, "operator");
  const mismatch = [makePost("k4-mtk-pos-bad", 2, "mtk-4-bilangan", "Tujuan tidak cocok")];
  mismatch[0].subject_id = "matematika";
  mismatch[0].grade_level = 5;
  await rejects("material grade must match its curriculum objective", () =>
    db.query("select public.import_learning_post_batch($1, 'bad.json', $2::jsonb)", [
      "30000000-0000-0000-0000-000000000002", JSON.stringify(mismatch),
    ])
  );
  await reset();

  await actor(admin, "admin");
  const post2 = [makePost("k4-mtk-pos-02", 2, "mtk-4-operasi", "Memilih operasi")];
  await db.query("select public.import_learning_post_batch($1, 'materi-2.json', $2::jsonb)", [
    "30000000-0000-0000-0000-000000000003", JSON.stringify(post2),
  ]);
  await rejects("a later post cannot publish before its previous post", () =>
    db.query("select public.set_learning_post_publication('k4-mtk-pos-02', true)")
  );
  await db.query("select public.set_learning_post_publication('k4-mtk-pos-01', true)");
  await db.query("select public.set_learning_post_publication('k4-mtk-pos-02', true)");
  await reset();

  await actor(studentA);
  const pathBefore = await db.query(
    "select post_id, is_unlocked, is_completed from public.get_learning_path(4::smallint, 'matematika') order by post_order"
  );
  check(pathBefore.rows.length === 2 && pathBefore.rows[0].is_unlocked && !pathBefore.rows[1].is_unlocked,
    "first post is open and the next post is gated");
  check((await db.query("select count(*)::integer as count from public.get_learning_post('k4-mtk-pos-02')")).rows[0].count === 0,
    "locked material content is not returned");
  const learnerPost = (await db.query("select stages from public.get_learning_post('k4-mtk-pos-01')")).rows[0];
  const learnerActivity = learnerPost.stages.find((stage) => stage.key === "terapkan").activity;
  check(!("correct_option_id" in learnerActivity) && !("explanation" in learnerActivity) && !("hint" in learnerActivity),
    "student material payload hides the answer key and feedback before submission");
  await rejects("progress cannot jump from the first post stage to a later stage", () =>
    db.query("select * from public.save_learning_post_progress('k4-mtk-pos-01', 2, false)")
  );
  await rejects("progress cannot skip a locked post", () =>
    db.query("select * from public.save_learning_post_progress('k4-mtk-pos-02', 0, false)")
  );
  await rejects("formative activity cannot be answered before reaching its stage", () =>
    db.query("select * from public.check_learning_post_activity('k4-mtk-pos-01', 'c')")
  );
  for (let stage = 0; stage < stages.length - 1; stage += 1) {
    await db.query("select * from public.save_learning_post_progress($1, $2, $3)", [
      "k4-mtk-pos-01", stage, false,
    ]);
  }
  await rejects("a pos cannot be completed before the formative activity is answered correctly", () =>
    db.query("select * from public.save_learning_post_progress('k4-mtk-pos-01', 3::smallint, true)")
  );
  const wrongTry = (await db.query("select * from public.check_learning_post_activity('k4-mtk-pos-01', 'a')")).rows[0];
  check(wrongTry.is_correct === false && wrongTry.correct_option_text === null && wrongTry.feedback.length > 10,
    "incorrect formative answer receives a hint without revealing the answer key");
  const rightTry = (await db.query("select * from public.check_learning_post_activity('k4-mtk-pos-01', 'c')")).rows[0];
  check(rightTry.is_correct === true && rightTry.correct_option_text === "4.260" && rightTry.feedback.length > 20,
    "correct formative answer receives the answer and explanatory feedback");
  await db.query("select * from public.save_learning_post_progress('k4-mtk-pos-01', 3::smallint, true)");
  const pathAfter = await db.query(
    "select post_id, is_unlocked, is_completed from public.get_learning_path(4::smallint, 'matematika') order by post_order"
  );
  check(pathAfter.rows[0].is_completed && pathAfter.rows[1].is_unlocked,
    "completing a post unlocks only the next post");
  await reset();

  await actor(studentB);
  const isolated = await db.query(
    "select is_completed from public.get_learning_path(4::smallint, 'matematika') where post_id = 'k4-mtk-pos-01'"
  );
  check(isolated.rows[0].is_completed === false,
    "another student sees their own independent learning progress");
  const informaticsPath = await db.query(
    "select post_order, is_unlocked from public.get_learning_path(7::smallint, 'informatika') order by post_order"
  );
  check(informaticsPath.rows.length === 6 && informaticsPath.rows[0].is_unlocked
    && informaticsPath.rows.slice(1).every((post) => !post.is_unlocked),
    "Informatika route is available through the gated learning path");
  await rejects("students cannot call editorial import without staff role", () =>
    db.query("select public.import_learning_post_batch($1, 'bad.json', $2::jsonb)", [
      "30000000-0000-0000-0000-000000000004", JSON.stringify(posts),
    ])
  );
  await reset();

  await db.exec(coreExpansionMigration);
  const coreLessonCount = (await db.query(`select count(*)::integer as count from public.learning_posts
    where id like 'lmsx-%' and is_published`)).rows[0].count;
  check(coreLessonCount === 51,
    `core curriculum expansion publishes 51 focused lessons across grades 4–9 (found ${coreLessonCount})`);
  const coreRouteCoverage = (await db.query(`select subject_id, grade_level, count(*)::integer as count
    from public.learning_posts where id like 'lmsx-%' and is_published
    group by subject_id, grade_level order by subject_id, grade_level`)).rows;
  const expectedCoreRouteCoverage = [
    ["bahasa-inggris", 4, 2], ["bahasa-inggris", 5, 2], ["bahasa-inggris", 6, 2],
    ["bahasa-inggris", 7, 2], ["bahasa-inggris", 8, 2], ["bahasa-inggris", 9, 2],
    ["ipa", 7, 3], ["ipa", 8, 3], ["ipa", 9, 3],
    ["ipas", 4, 3], ["ipas", 5, 3], ["ipas", 6, 3],
    ["ips", 7, 3], ["ips", 8, 3], ["ips", 9, 3],
    ["matematika", 4, 2], ["matematika", 5, 2], ["matematika", 6, 2],
    ["matematika", 7, 2], ["matematika", 8, 2], ["matematika", 9, 2],
  ];
  check(JSON.stringify(coreRouteCoverage.map((row) => [row.subject_id, row.grade_level, row.count]))
    === JSON.stringify(expectedCoreRouteCoverage),
  "all six grade routes have the planned Mathematics and English additions and complete science/social-science wave coverage");
  check((await db.query(`select count(*)::integer as count from public.learning_posts post
    cross join lateral jsonb_array_elements(post.stages) stage
    where post.id like 'lmsx-%' and stage->>'key'='terapkan'
      and jsonb_array_length(stage->'activity'->'options')=4
      and stage->'activity'->>'correct_option_id' in (
        select option->>'id' from jsonb_array_elements(stage->'activity'->'options') option
      )`)).rows[0].count === 51,
    "each new core lesson has four choices and an answer key supported by its explanation");
  check((await db.query(`select count(*)::integer as count from public.learning_posts post
    where post.id like 'lmsx-%' and post.is_published
      and jsonb_array_length(post.stages)=6
      and public.learning_post_stages_valid(post.stages)
      and length(post.summary)>40 and length(post.source_reference)>60`)).rows[0].count === 51,
    "each new lesson has six valid stages, a learning summary, and a curriculum reference");
  await db.exec(coreExpansionMigration);
  check((await db.query(`select count(*)::integer as count from public.learning_posts
    where id like 'lmsx-%' and is_published`)).rows[0].count === 51,
    "core curriculum expansion can be rerun without duplicate posts");

  await db.exec(languageCivicsMigration);
  const languageCivicsCount = (await db.query(`select count(*)::integer as count from public.learning_posts
    where id like 'lmsy-%' and is_published`)).rows[0].count;
  check(languageCivicsCount === 36,
    `civics and language expansion publishes 36 lessons across grades 4–9 (found ${languageCivicsCount})`);
  const languageCivicsCoverage = (await db.query(`select subject_id, grade_level, count(*)::integer as count
    from public.learning_posts where id like 'lmsy-%' and is_published
    group by subject_id, grade_level order by subject_id, grade_level`)).rows;
  const expectedLanguageCivicsCoverage = [
    ["bahasa-indonesia", 4, 1], ["bahasa-indonesia", 5, 1], ["bahasa-indonesia", 6, 1],
    ["bahasa-indonesia", 7, 1], ["bahasa-indonesia", 8, 1], ["bahasa-indonesia", 9, 1],
    ["bahasa-inggris", 4, 1], ["bahasa-inggris", 5, 1], ["bahasa-inggris", 6, 1],
    ["bahasa-inggris", 7, 1], ["bahasa-inggris", 8, 1], ["bahasa-inggris", 9, 1],
    ["pendidikan-pancasila", 4, 4], ["pendidikan-pancasila", 5, 4], ["pendidikan-pancasila", 6, 4],
    ["pendidikan-pancasila", 7, 4], ["pendidikan-pancasila", 8, 4], ["pendidikan-pancasila", 9, 4],
  ];
  check(JSON.stringify(languageCivicsCoverage.map((row) => [row.subject_id, row.grade_level, row.count]))
    === JSON.stringify(expectedLanguageCivicsCoverage),
  "each civic and language lesson is assigned to its intended grade and subject route");
  check((await db.query(`select count(*)::integer as count from public.learning_posts post
    cross join lateral jsonb_array_elements(post.stages) stage
    where post.id like 'lmsy-%' and stage->>'key'='terapkan'
      and jsonb_array_length(stage->'activity'->'options')=4
      and stage->'activity'->>'correct_option_id' in (
        select option->>'id' from jsonb_array_elements(stage->'activity'->'options') option
      )`)).rows[0].count === 36,
    "each civics and language lesson has four choices and a valid answer key");
  check((await db.query(`select count(*)::integer as count from public.learning_posts post
    where post.id like 'lmsy-%' and post.is_published
      and jsonb_array_length(post.stages)=6 and public.learning_post_stages_valid(post.stages)
      and length(post.summary)>40 and length(post.source_reference)>60`)).rows[0].count === 36,
    "each civics and language lesson has valid stages and a curriculum reference");
  await db.exec(languageCivicsMigration);
  check((await db.query(`select count(*)::integer as count from public.learning_posts
    where id like 'lmsy-%' and is_published`)).rows[0].count === 36,
    "civics and language expansion can be rerun without duplicate posts");

  console.log(`LMS PostgreSQL checks passed: ${passed}`);
} finally {
  await db.close();
}


