import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101000400_add_indonesian_k4_antonim_questions.sql"
);

function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function sqlJson(value: unknown): string {
  return `${sqlText(JSON.stringify(value))}::jsonb`;
}

function batches<T>(values: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    result.push(values.slice(index, index + size));
  }
  return result;
}

const entries = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("bi4-kosakata-antonim-"));
if (entries.length !== 190) {
  throw new Error(`Kumpulan antonim Bahasa Indonesia kelas 4 seharusnya 190 soal, ditemukan ${entries.length}.`);
}

const ids = new Set<string>();
for (const { question, key } of entries) {
  if (ids.has(question.id)) throw new Error(`ID suplemen ganda: ${question.id}`);
  ids.add(question.id);
  if (!key || key.questionId !== question.id || !key.correctOptionId) {
    throw new Error(`Kunci suplemen tidak lengkap: ${question.id}`);
  }
  if (!question.options.some((option) => option.id === key.correctOptionId)) {
    throw new Error(`Kunci tidak menunjuk opsi yang ada: ${question.id}`);
  }
}

const questionStatements = batches(entries, 150).map((batch) => {
  const rows = batch.map(({ question }) => {
    const context = question.contextRef ? sqlText(question.contextRef) : "null";
    return `  (${sqlText(question.id)}, ${sqlText(question.objectiveId)}, ${sqlText(question.subjectId)}, ${question.grade}, ${question.difficulty}, ${sqlText(question.type)}, ${sqlText(question.prompt)}, ${sqlJson(question.options)}, ${context}, true)`;
  });
  return `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values\n${rows.join(",\n")}\non conflict (id) do update set\n  objective_id = excluded.objective_id,\n  subject_id = excluded.subject_id,\n  grade_level = excluded.grade_level,\n  difficulty = excluded.difficulty,\n  question_type = excluded.question_type,\n  prompt = excluded.prompt,\n  options = excluded.options,\n  context_ref = excluded.context_ref,\n  is_published = excluded.is_published;`;
});

const keyStatements = batches(entries, 150).map((batch) => {
  const rows = batch.map(({ key }) => `  (${sqlText(key.questionId)}, ${sqlText(key.correctOptionId!)}, '{}')`);
  return `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${rows.join(",\n")}\non conflict (question_id) do update set\n  correct_option_id = excluded.correct_option_id,\n  accepted_answers = excluded.accepted_answers;`;
});

const migration = [
  "-- Generated from the server-owned grade 4 Indonesian vocabulary bank. Rerunning is safe.",
  "begin;",
  ...questionStatements,
  ...keyStatements,
  "commit;",
].join("\n\n") + "\n";

writeFileSync(outputPath, migration, "utf8");
console.log(`Generated ${entries.length} grade 4 Indonesian questions and answer keys at ${outputPath}`);
