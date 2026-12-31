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

      const counts = await db.query<{ questions: number; keys: number; objectives: number }>(`
        select
          (select count(*)::int from public.questions where is_published) as questions,
          (select count(*)::int from public.question_keys) as keys,
          (select count(*)::int from public.learning_objectives) as objectives
      `);
      expect(counts.rows[0]).toEqual({
        questions: GENERAL_QUESTIONS.length,
        keys: GENERAL_QUESTIONS.length,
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
        where q.id like 'bi4-kosakata-antonim-%'
      `);
      expect(indonesianSupplements.rows).toEqual([{ count: 190, keyed: 190 }]);

      const indonesianDifficulty = await db.query<{ difficulty: number; count: number }>(`
        select difficulty, count(*)::int as count
        from public.questions
        where id like 'bi4-kosakata-antonim-%'
        group by difficulty order by difficulty
      `);
      expect(indonesianDifficulty.rows).toEqual([
        { difficulty: 1, count: 38 },
        { difficulty: 2, count: 38 },
        { difficulty: 3, count: 66 },
        { difficulty: 4, count: 24 },
        { difficulty: 5, count: 24 },
      ]);
    } finally {
      await db.close();
    }
  }, 30_000);
});
