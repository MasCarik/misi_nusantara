import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101000200_sourced_questions_for_other_subjects.sql"
);
const entries = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("mapel-sumber-"));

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

if (entries.length !== 108) {
  throw new Error(`Diharapkan 108 soal lintas mapel, ditemukan ${entries.length}.`);
}

const questions = entries.map(({ question, key }) => {
  if (!key || key.questionId !== question.id || !key.correctOptionId ||
      question.options.length !== 4 ||
      !question.options.some((option) => option.id === key.correctOptionId) ||
      !question.prompt.trim() || !question.explanation.trim()) {
    throw new Error(`Pilihan, kunci, atau pembahasan tidak valid: ${question.id}`);
  }
  return `  (${sqlText(question.id)}, ${sqlText(question.objectiveId)}, ${sqlText(question.subjectId)}, ${question.grade}, ${question.difficulty}, ${sqlText(question.type)}, ${sqlText(question.prompt)}, '${JSON.stringify(question.options).replaceAll("'", "''")}'::jsonb, true)`;
});

const keys = entries.map(({ key }) =>
  `  (${sqlText(key.questionId)}, ${sqlText(key.correctOptionId!)}, array[]::text[])`
);

const statements = [
  `-- 108 soal orisinal lintas mapel; rujukan sumber dicatat pada editorialReview di katalog server.\n-- Capaian Pembelajaran: https://kurikulum.kemdikbud.go.id/file/1692927593_manage_file.pdf\n-- Bahasa Indonesia: https://kurikulum.kemdikbud.go.id/file/cp/dasmen/8.%20CP%20Bahasa%20Indonesia.pdf\n-- IPS: https://kurikulum.kemdikbud.go.id/file/cp/dasmen/19.%20CP%20IPS.pdf\n-- UUD NRI 1945: https://jdih.dpr.go.id/dokumen-hukum/uud-1945\n-- Kamus Bahasa Jawa Tegal: https://repositori.kemendikdasmen.go.id/6072/1/Kamus%20Bahasa%20Jawa%20Tegal.pdf\n-- PJOK: https://repositori.kemendikdasmen.go.id/33612/1/6.%20Panduan%20Mata%20Pelajaran%20PJOK.pdf\n-- Aktivitas fisik: https://www.who.int/news-room/fact-sheets/detail/physical-activity\nbegin;`,
  ...chunk(questions, 100).map((rows) =>
    `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, is_published) values\n${rows.join(",\n")}\non conflict (id) do update set\n  objective_id = excluded.objective_id,\n  subject_id = excluded.subject_id,\n  grade_level = excluded.grade_level,\n  difficulty = excluded.difficulty,\n  question_type = excluded.question_type,\n  prompt = excluded.prompt,\n  options = excluded.options,\n  is_published = excluded.is_published;`
  ),
  ...chunk(keys, 100).map((rows) =>
    `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${rows.join(",\n")}\non conflict (question_id) do update set\n  correct_option_id = excluded.correct_option_id,\n  accepted_answers = excluded.accepted_answers;`
  ),
  "commit;",
];

writeFileSync(outputPath, `${statements.join("\n\n")}\n`, "utf8");
process.stdout.write(`Wrote ${outputPath}: ${entries.length} soal lintas mapel.\n`);
