import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20261231235000_complete_full_exam_coverage.sql"
);
const entries = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("coverage-"));

function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function chunk<T>(values: readonly T[], size: number): T[][] {
  const output: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    output.push(values.slice(index, index + size));
  }
  return output;
}

if (entries.length !== 161) {
  throw new Error(`Diharapkan 161 soal pelengkap ujian, ditemukan ${entries.length}.`);
}

const questions = entries.map(({ question, key }) => {
  if (!key || key.questionId !== question.id || !key.correctOptionId) {
    throw new Error(`Kunci soal tidak cocok: ${question.id}`);
  }
  if (question.options.length !== 4 || !question.options.some((option) => option.id === key.correctOptionId)) {
    throw new Error(`Pilihan atau kunci soal tidak valid: ${question.id}`);
  }
  return `  (${sqlText(question.id)}, ${sqlText(question.objectiveId)}, ${sqlText(question.subjectId)}, ${question.grade}, ${question.difficulty}, ${sqlText(question.type)}, ${sqlText(question.prompt)}, '${JSON.stringify(question.options).replaceAll("'", "''")}'::jsonb, true)`;
});
const keys = entries.map(({ key }) =>
  `  (${sqlText(key.questionId)}, ${sqlText(key.correctOptionId!)}, array[]::text[])`
);

const statements = [
  `-- Generated from the curated session-coverage families.\n-- Adds ${entries.length} questions so every active subject-grade pool can fill a 20-question exam.\nbegin;`,
  ...chunk(questions, 100).map((rows) =>
    `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, is_published) values\n${rows.join(",\n")}\non conflict (id) do update set\n  objective_id = excluded.objective_id,\n  subject_id = excluded.subject_id,\n  grade_level = excluded.grade_level,\n  difficulty = excluded.difficulty,\n  question_type = excluded.question_type,\n  prompt = excluded.prompt,\n  options = excluded.options,\n  is_published = excluded.is_published;`
  ),
  ...chunk(keys, 100).map((rows) =>
    `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${rows.join(",\n")}\non conflict (question_id) do update set\n  correct_option_id = excluded.correct_option_id,\n  accepted_answers = excluded.accepted_answers;`
  ),
  "commit;",
];

writeFileSync(outputPath, `${statements.join("\n\n")}\n`, "utf8");
process.stdout.write(`Wrote ${outputPath}: ${entries.length} questions.\n`);
