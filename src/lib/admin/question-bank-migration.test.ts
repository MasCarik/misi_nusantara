import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const superadmin = "10000000-0000-0000-0000-000000000001";
const operator = "10000000-0000-0000-0000-000000000002";
const admin = "10000000-0000-0000-0000-000000000003";
const student = "10000000-0000-0000-0000-000000000004";
const requestId = "20000000-0000-4000-8000-000000000001";

let db: PGlite;

async function setActor(id: string, role = "authenticated") {
  await db.exec(`set role ${role}`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
}

async function resetActor() {
  await db.exec("reset role");
}

async function queryRows(statement: string, parameters: unknown[] = []) {
  const result = await db.query(statement, parameters);
  return result.rows as Record<string, unknown>[];
}

const validRows = [
  {
    objective_code: "mtk-4-bangun-datar",
    subject_id: "matematika",
    grade_level: 4,
    difficulty: 2,
    question_type: "multiple_choice",
    prompt: "Sebuah taman memiliki panjang 8 m dan lebar 5 m. Berapa kelilingnya?",
    options: [
      { id: "a", text: "13 m" },
      { id: "b", text: "26 m" },
      { id: "c", text: "40 m" },
      { id: "d", text: "80 m" },
    ],
    correct_option_id: "b",
    accepted_answers: [],
    explanation:
      "Keliling persegi panjang adalah dua kali jumlah panjang dan lebar. Jadi 2 × (8 + 5) = 26 meter.",
    hint: "Jumlahkan panjang dan lebar terlebih dahulu.",
    source_reference: "Buku Matematika Kelas 4, Bab Pengukuran",
    context_ref: null,
  },
];

describe("question bank import center PostgreSQL/RLS", () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      grant usage on schema public, auth to anon, authenticated;
      create function auth.uid()
      returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant execute on function auth.uid() to anon, authenticated;
      create table auth.users (
        id uuid primary key,
        email text unique,
        email_confirmed_at timestamptz
      );
      create table public.profiles (
        id uuid primary key,
        display_name text not null
      );
      create table public.subjects (id text primary key, name text not null);
      create table public.topics (
        id uuid primary key,
        subject_id text not null references public.subjects(id),
        grade_level smallint not null
      );
      create table public.learning_objectives (
        id text primary key,
        topic_id uuid not null references public.topics(id),
        code text not null unique,
        description text not null
      );
      create table public.questions (
        id text primary key,
        objective_id text not null references public.learning_objectives(id),
        subject_id text not null references public.subjects(id),
        grade_level smallint not null,
        difficulty smallint not null,
        question_type text not null,
        prompt text not null,
        options jsonb not null default '[]'::jsonb,
        context_ref text,
        is_published boolean not null default false,
        created_by uuid references auth.users(id),
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );
      create table public.question_keys (
        question_id text primary key references public.questions(id) on delete cascade,
        correct_option_id text,
        accepted_answers text[] not null default '{}',
        check (correct_option_id is not null or cardinality(accepted_answers) > 0)
      );
      create table public.game_sessions (
        id uuid primary key,
        user_id uuid not null references auth.users(id),
        status text not null
      );
      create table public.attempts (
        session_id uuid not null references public.game_sessions(id),
        user_id uuid not null references auth.users(id),
        question_id text not null references public.questions(id)
      );
      create function public.has_org_role_staff()
      returns boolean language sql stable as $$ select false $$;
      alter table public.questions enable row level security;
      grant select on public.questions to authenticated;
    `);
    await db.exec(
      await readFile(
        join(
          process.cwd(),
          "supabase/migrations/20270101000700_question_bank_import_center.sql"
        ),
        "utf8"
      )
    );
    await db.exec(`
      insert into auth.users (id, email, email_confirmed_at) values
        ('${superadmin}', 'jrjoehero@gmail.com', now()),
        ('${operator}', 'operator@example.test', now()),
        ('${admin}', 'editor@example.test', now()),
        ('${student}', 'student@example.test', now());
      insert into public.profiles (id, display_name) values
        ('${superadmin}', 'Pemilik'),
        ('${operator}', 'Operator'),
        ('${admin}', 'Editor'),
        ('${student}', 'Siswa');
      insert into public.subjects (id, name) values ('matematika', 'Matematika');
      insert into public.topics (id, subject_id, grade_level)
        values ('30000000-0000-4000-8000-000000000001', 'matematika', 4);
      insert into public.learning_objectives (id, topic_id, code, description)
        values ('mtk-4-bangun-datar', '30000000-0000-4000-8000-000000000001',
          'mtk-4-bangun-datar', 'Menghitung keliling dan luas bangun datar.');
    `);
  }, 30_000);

  afterAll(async () => {
    await db?.close();
  });

  it("enforces roles, protects keys and feedback, imports atomically, and returns feedback only to the session owner", async () => {
    await setActor(superadmin);
    const superRole = await queryRows("select public.get_question_bank_role() as role");
    expect(superRole[0].role).toBe("superadmin");
    await db.query(
      "select public.set_question_bank_staff($1, 'operator', true)",
      ["operator@example.test"]
    );
    await db.query(
      "select public.set_question_bank_staff($1, 'admin', true)",
      ["editor@example.test"]
    );
    await resetActor();

    const anonCanImport = (
      await queryRows(`
        select has_function_privilege('anon',
          'public.import_question_batch(uuid,text,jsonb)', 'execute') as allowed
      `)
    )[0].allowed;
    expect(anonCanImport).toBe(false);

    await setActor(student);
    expect((await queryRows("select public.get_question_bank_role() as role"))[0].role).toBeNull();
    await expect(
      db.query("select public.import_question_batch($1, 'student.csv', $2::jsonb)", [
        requestId,
        JSON.stringify(validRows),
      ])
    ).rejects.toThrow(/Akses impor bank soal ditolak/);
    const studentQuestionRows = await queryRows(
      "select count(*)::int as count from public.questions where is_published = false"
    );
    expect(studentQuestionRows[0].count).toBe(0);
    await expect(db.query("select * from public.question_feedback")).rejects.toThrow();
    await expect(db.query("select * from public.question_keys")).rejects.toThrow();
    await resetActor();

    const directFeedbackPrivilege = (
      await queryRows(`
        select has_table_privilege('authenticated',
          'public.question_feedback', 'select,insert,update,delete') as allowed
      `)
    )[0].allowed;
    expect(directFeedbackPrivilege).toBe(false);

    await setActor(operator);
    const imported = await queryRows(
      "select public.import_question_batch($1, 'soal.xlsx', $2::jsonb) as count",
      [requestId, JSON.stringify(validRows)]
    );
    expect(imported[0].count).toBe(1);
    const retry = await queryRows(
      "select public.import_question_batch($1, 'soal.xlsx', $2::jsonb) as count",
      [requestId, JSON.stringify(validRows)]
    );
    expect(retry[0].count).toBe(1);
    const staffQuestion = await queryRows("select * from public.get_question_bank_questions()");
    expect(staffQuestion[0].correct_answer).toBe("26 m");
    const stats = await queryRows("select * from public.get_question_bank_stats()");
    expect(stats[0].draft_count).toBe(1);
    expect(stats[0].imported_count).toBe(1);
    const firstPage = await queryRows(
      "select * from public.get_question_bank_questions($1, $2)",
      [1, 0]
    );
    expect(firstPage).toHaveLength(1);
    await expect(
      db.query("select * from public.get_question_bank_questions($1, $2)", [101, 0])
    ).rejects.toThrow(/Rentang daftar soal tidak valid/);
    await resetActor();
    await setActor(student);
    const hiddenDraft = await queryRows(
      "select count(*)::int as count from public.questions where id = 'import-20000000000040008000000000000001-1'"
    );
    expect(hiddenDraft[0].count).toBe(0);
    await resetActor();
    await setActor(operator);
    await expect(
      db.query(
        "select public.import_question_batch($1, 'soal.xlsx', $2::jsonb)",
        [requestId, JSON.stringify([{ ...validRows[0], prompt: "Isi permintaan berubah." }])]
      )
    ).rejects.toThrow(/digunakan untuk isi yang berbeda/);

    await expect(
      db.query(
        "select public.import_question_batch($1, 'bad.xlsx', $2::jsonb)",
        [
          "20000000-0000-4000-8000-000000000002",
          JSON.stringify([
            { ...validRows[0], id: "would-rollback" },
            { ...validRows[0], id: "bad-options", options: [
              { id: "a", text: "Pilihan sama" },
              { id: "b", text: "pilihan sama" },
            ] },
          ]),
        ]
      )
    ).rejects.toThrow(/tidak boleh berulang/);
    await resetActor();

    const rollback = await queryRows(
      "select count(*)::int as count from public.questions where id = 'would-rollback'"
    );
    expect(rollback[0].count).toBe(0);

    await setActor(operator);
    await expect(
      db.query("select public.set_question_publication('import-20000000000040008000000000000001-1', true)")
    ).rejects.toThrow(/Hanya Admin/);
    await resetActor();

    await setActor(admin);
    const published = await queryRows(
      "select public.set_question_publication('import-20000000000040008000000000000001-1', true) as published"
    );
    expect(published[0].published).toBe(true);
    const staffMutationAllowed = (
      await queryRows(`
        select has_function_privilege('authenticated',
          'public.set_question_bank_staff(text,text,boolean)', 'execute') as callable
      `)
    )[0].callable;
    expect(staffMutationAllowed).toBe(true);
    await expect(
      db.query(
        "select public.set_question_bank_staff('student@example.test', 'operator', true)"
      )
    ).rejects.toThrow(/Hanya Superadmin/);
    await resetActor();

    await db.exec(`
      insert into public.game_sessions (id, user_id, status)
      values ('40000000-0000-4000-8000-000000000001', '${student}', 'completed');
      insert into public.attempts (session_id, user_id, question_id)
      values ('40000000-0000-4000-8000-000000000001', '${student}',
        'import-20000000000040008000000000000001-1');
    `);
    await setActor(student);
    const feedback = await queryRows(
      "select * from public.get_session_question_feedback($1)",
      ["40000000-0000-4000-8000-000000000001"]
    );
    expect(feedback[0].correct_answer).toBe("26 m");
    expect(feedback[0].explanation).toContain("Keliling persegi panjang");
    await resetActor();

    await setActor(operator);
    await expect(
      db.query(
        "select * from public.get_session_question_feedback($1)",
        ["40000000-0000-4000-8000-000000000001"]
      )
    ).rejects.toThrow(/milikmu/);
    await resetActor();
  });
});
