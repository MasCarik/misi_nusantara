import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";

const MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231233000_seed_general_question_bank.sql"),
  "utf8"
);
const COVERAGE_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231235000_complete_full_exam_coverage.sql"),
  "utf8"
);
const IPA_SOURCE_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231235900_add_sourced_ipa_bank.sql"),
  "utf8"
);
const IPA_EDITORIAL_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000100_editorial_ipa_content_corrections.sql"),
  "utf8"
);
const OTHER_SOURCED_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000200_sourced_questions_for_other_subjects.sql"),
  "utf8"
);
const MATH_400_SUPPLEMENT_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000300_add_math_400_supplement.sql"),
  "utf8"
);
const INDONESIAN_K4_ANTONIM_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000400_add_indonesian_k4_antonim_questions.sql"),
  "utf8"
);
const INDONESIAN_K4_REBALANCE_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000500_rebalance_indonesian_k4_curriculum_bank.sql"),
  "utf8"
);
const INDONESIAN_K5_K9_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101000600_expand_indonesian_k5_k9_curriculum_bank.sql"),
  "utf8"
);
const INFORMATIKA_BANK_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20270101182000_seed_informatika_question_bank.sql"),
  "utf8"
);
const GENERAL_QUESTIONS = BANK_ENTRIES.filter(
  ({ question }) => !question.contextRef?.startsWith("expedition-")
);

describe("seed bank umum untuk sesi akun", () => {
  it("menerapkan soal, tujuan, dan kunci secara idempoten pada PostgreSQL", async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create table public.subjects (
          id text primary key, name text not null, phases text[] not null,
          is_integrated_sd boolean not null default false
        );
        create table public.topics (
          id uuid primary key default gen_random_uuid(), subject_id text not null references public.subjects(id),
          name text not null, description text, grade_level smallint not null,
          unique(subject_id, grade_level, name)
        );
        create table public.learning_objectives (
          id text primary key, topic_id uuid not null references public.topics(id),
          code text not null unique, description text not null, pancasila_dimensions text[] not null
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
        create table public.game_sessions (
          id uuid primary key, status text not null
        );
        create table public.session_question_manifest (
          session_id uuid not null references public.game_sessions(id),
          question_id text not null references public.questions(id),
          primary key (session_id, question_id)
        );
      `);

      await db.exec(MIGRATION);
      await db.exec(MIGRATION);
      await db.exec(COVERAGE_MIGRATION);
      await db.exec(COVERAGE_MIGRATION);
      await db.exec(IPA_SOURCE_MIGRATION);
      await db.exec(IPA_SOURCE_MIGRATION);
      await db.exec(IPA_EDITORIAL_MIGRATION);
      await db.exec(IPA_EDITORIAL_MIGRATION);
      await db.exec(OTHER_SOURCED_MIGRATION);
      await db.exec(OTHER_SOURCED_MIGRATION);
      await db.exec(MATH_400_SUPPLEMENT_MIGRATION);
      await db.exec(MATH_400_SUPPLEMENT_MIGRATION);
      await db.exec(INDONESIAN_K4_ANTONIM_MIGRATION);
      await db.exec(INDONESIAN_K4_ANTONIM_MIGRATION);
      await db.exec(`
        insert into public.game_sessions (id, status)
        values ('00000000-0000-0000-0000-000000000004', 'in_progress');
        insert into public.session_question_manifest (session_id, question_id)
        values
          ('00000000-0000-0000-0000-000000000004', 'bi4-kosakata-antonim-d1-9'),
          ('00000000-0000-0000-0000-000000000004', 'coverage-bi5-1');
      `);
      await db.exec(INDONESIAN_K4_REBALANCE_MIGRATION);
      await db.exec(INDONESIAN_K4_REBALANCE_MIGRATION);
      await db.exec(INDONESIAN_K5_K9_MIGRATION);
      await db.exec(INDONESIAN_K5_K9_MIGRATION);
      await db.exec(INFORMATIKA_BANK_MIGRATION);
      await db.exec(INFORMATIKA_BANK_MIGRATION);

      const counts = await db.query<{ questions: number; keys: number; objectives: number }>(`
        select
          (select count(*)::int from public.questions where is_published) as questions,
          (select count(*)::int from public.question_keys k
            join public.questions q on q.id = k.question_id where q.is_published) as keys,
          (select count(*)::int from public.learning_objectives) as objectives
      `);
      expect(counts.rows[0]).toEqual({
        questions: GENERAL_QUESTIONS.length + 2,
        keys: GENERAL_QUESTIONS.length + 2,
        objectives: new Set(GENERAL_QUESTIONS.map(({ question }) => question.objectiveId)).size,
      });

      const byCell = await db.query<{ subject_id: string; grade_level: number; count: number }>(`
        select subject_id, grade_level, count(*)::int as count
        from public.questions where is_published
        group by subject_id, grade_level order by subject_id, grade_level
      `);
      expect(byCell.rows).toHaveLength(
        new Set(GENERAL_QUESTIONS.map(({ question }) => `${question.subjectId}:${question.grade}`)).size
      );
      expect(byCell.rows.every(({ count }) => count >= 20)).toBe(true);
      const supplements = await db.query<{ count: number }>(
        "select count(*)::int as count from public.questions where id like 'coverage-%'"
      );
      expect(supplements.rows[0]?.count).toBe(161);
      const ipaSupplements = await db.query<{ grade_level: number; count: number; keyed: number }>(`
        select q.grade_level, count(*)::int as count,
          count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'ipa-sumber-%'
        group by q.grade_level order by q.grade_level
      `);
      expect(ipaSupplements.rows).toEqual([
        { grade_level: 7, count: 20, keyed: 20 },
        { grade_level: 8, count: 20, keyed: 20 },
        { grade_level: 9, count: 20, keyed: 20 },
      ]);
      const otherSupplements = await db.query<{ count: number; keyed: number }>(`
        select count(*)::int as count, count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'mapel-sumber-%'
      `);
      expect(otherSupplements.rows[0]).toEqual({ count: 108, keyed: 108 });

      const mathSupplements = await db.query<{ grade_level: number; count: number; keyed: number }>(`
        select q.grade_level, count(*)::int as count,
          count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'mn400-%'
        group by q.grade_level order by q.grade_level
      `);
      expect(mathSupplements.rows).toEqual([
        { grade_level: 5, count: 125, keyed: 125 },
        { grade_level: 6, count: 115, keyed: 115 },
        { grade_level: 7, count: 115, keyed: 115 },
        { grade_level: 8, count: 115, keyed: 115 },
        { grade_level: 9, count: 109, keyed: 109 },
      ]);

      const mathDifficulty = await db.query<{ grade_level: number; easy: number; medium: number; hard: number }>(`
        select grade_level,
          count(*) filter (where difficulty <= 2)::int as easy,
          count(*) filter (where difficulty = 3)::int as medium,
          count(*) filter (where difficulty >= 4)::int as hard
        from public.questions
        where id like 'mn400-%'
        group by grade_level order by grade_level
      `);
      expect(mathDifficulty.rows).toEqual([
        { grade_level: 5, easy: 8, medium: 72, hard: 45 },
        { grade_level: 6, easy: 3, medium: 69, hard: 43 },
        { grade_level: 7, easy: 3, medium: 69, hard: 43 },
        { grade_level: 8, easy: 3, medium: 69, hard: 43 },
        { grade_level: 9, easy: 0, medium: 66, hard: 43 },
      ]);

      const indonesianSupplements = await db.query<{ count: number; keyed: number }>(`
        select count(*)::int as count, count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'bi4-kosakata-antonim-%' and q.is_published
      `);
      expect(indonesianSupplements.rows).toEqual([{ count: 41, keyed: 41 }]);

      const indonesianDifficulty = await db.query<{ difficulty: number; count: number }>(`
        select difficulty, count(*)::int as count
        from public.questions
        where id like 'bi4-kosakata-antonim-%' and is_published
        group by difficulty order by difficulty
      `);
      expect(indonesianDifficulty.rows).toEqual([
        { difficulty: 1, count: 9 },
        { difficulty: 2, count: 8 },
        { difficulty: 3, count: 8 },
        { difficulty: 4, count: 8 },
        { difficulty: 5, count: 8 },
      ]);
      const unfinishedSessionQuestion = await db.query<{ is_published: boolean }>(`
        select question.is_published
        from public.questions question
        join public.session_question_manifest manifest on manifest.question_id = question.id
        join public.game_sessions session on session.id = manifest.session_id
        where session.status = 'in_progress'
          and question.id = 'bi4-kosakata-antonim-d1-9'
      `);
      expect(unfinishedSessionQuestion.rows).toEqual([{ is_published: true }]);

      const unfinishedLegacyQuestion = await db.query<{ is_published: boolean }>(`
        select question.is_published
        from public.questions question
        join public.session_question_manifest manifest on manifest.question_id = question.id
        join public.game_sessions session on session.id = manifest.session_id
        where session.status = 'in_progress'
          and question.id = 'coverage-bi5-1'
      `);
      expect(unfinishedLegacyQuestion.rows).toEqual([{ is_published: true }]);

      const retiredCoverage = await db.query<{ grade_level: number; published: number }>(`
        select grade_level, count(*) filter (where is_published)::int as published
        from public.questions
        where id ~ '^coverage-bi[5-9]-'
        group by grade_level order by grade_level
      `);
      expect(retiredCoverage.rows).toEqual([
        { grade_level: 5, published: 1 },
        { grade_level: 6, published: 0 },
        { grade_level: 7, published: 0 },
        { grade_level: 8, published: 0 },
        { grade_level: 9, published: 0 },
      ]);

      const indonesianK5K9 = await db.query<{ grade_level: number; count: number; keyed: number }>(`
        select q.grade_level, count(*)::int as count,
          count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'bi%' and q.grade_level between 5 and 9
          and q.objective_id like 'bi-%'
          and q.objective_id not in ('bi-5-kalimat-efektif', 'bi-6-kata-baku', 'bi-7-jenis-teks', 'bi-8-teks-berita', 'bi-9-teks-pidato')
        group by q.grade_level order by q.grade_level
      `);
      expect(indonesianK5K9.rows).toEqual([
        { grade_level: 5, count: 40, keyed: 40 },
        { grade_level: 6, count: 40, keyed: 40 },
        { grade_level: 7, count: 40, keyed: 40 },
        { grade_level: 8, count: 40, keyed: 40 },
        { grade_level: 9, count: 40, keyed: 40 },
      ]);

      const skillSupplements = await db.query<{ objective_id: string; count: number; keyed: number }>(`
        select q.objective_id, count(*)::int as count, count(k.question_id)::int as keyed
        from public.questions q
        left join public.question_keys k on k.question_id = q.id
        where q.id like 'bi4-sastra-%' or q.id like 'bi4-informasi-%'
          or q.id like 'bi4-prosedur-%' or q.id like 'bi4-kaidah-%'
          or q.id like 'bi4-komunikasi-%'
        group by q.objective_id order by q.objective_id
      `);
      expect(skillSupplements.rows).toEqual([
        { objective_id: "bi-4-kaidah-bahasa", count: 30, keyed: 30 },
        { objective_id: "bi-4-komunikasi-lisan", count: 30, keyed: 30 },
        { objective_id: "bi-4-teks-informasi", count: 30, keyed: 30 },
        { objective_id: "bi-4-teks-prosedur", count: 30, keyed: 30 },
        { objective_id: "bi-4-teks-sastra", count: 30, keyed: 30 },
      ]);
    } finally {
      await db.close();
    }
  }, 30_000);
});
