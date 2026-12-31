import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101000100_editorial_ipa_content_corrections.sql"
);
const entries = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("ipa-sumber-"));

function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

if (entries.length !== 60) {
  throw new Error(`Diharapkan 60 soal IPA bersumber, ditemukan ${entries.length}.`);
}

const questions = entries.map(({ question, key }) => {
  if (!key || key.questionId !== question.id || !key.correctOptionId ||
      question.options.length !== 4 ||
      !question.options.some((option) => option.id === key.correctOptionId)) {
    throw new Error(`Pilihan atau kunci soal tidak valid: ${question.id}`);
  }
  return `  (${sqlText(question.id)}, ${sqlText(question.objectiveId)}, 'ipa', ${question.grade}, ${question.difficulty}, ${sqlText(question.type)}, ${sqlText(question.prompt)}, '${JSON.stringify(question.options).replaceAll("'", "''")}'::jsonb, true)`;
});
const keys = entries.map(({ key }) =>
  `  (${sqlText(key.questionId)}, ${sqlText(key.correctOptionId!)}, array[]::text[])`
);

const statements = [
  `-- 60 soal orisinal ditulis dengan acuan Capaian Pembelajaran IPA Fase D BSKAP dan OpenStax.\n-- Referensi: https://kurikulum.kemdikbud.go.id/file/cp/dasmen/14.%20CP%20IPA.pdf\n-- Kalor: https://openstax.org/books/physics/pages/11-2-heat-specific-heat-and-heat-transfer\n-- Fotosintesis: https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis\n-- Listrik: https://openstax.org/books/physics/pages/19-section-summary\nbegin;`,
  `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, is_published) values\n${questions.join(",\n")}\non conflict (id) do update set\n  objective_id = excluded.objective_id,\n  subject_id = excluded.subject_id,\n  grade_level = excluded.grade_level,\n  difficulty = excluded.difficulty,\n  question_type = excluded.question_type,\n  prompt = excluded.prompt,\n  options = excluded.options,\n  is_published = excluded.is_published;`,
  `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${keys.join(",\n")}\non conflict (question_id) do update set\n  correct_option_id = excluded.correct_option_id,\n  accepted_answers = excluded.accepted_answers;`,
  "commit;",
];

writeFileSync(outputPath, `${statements.join("\n\n")}\n`, "utf8");
process.stdout.write(`Wrote ${outputPath}: ${entries.length} soal IPA bersumber.\n`);
const totals = new Map<string, number>();
for (const { question } of BANK_ENTRIES) {
  totals.set(question.subjectId, (totals.get(question.subjectId) ?? 0) + 1);
}
for (const [subjectId, count] of [...totals].sort(([left], [right]) => left.localeCompare(right))) {
  process.stdout.write(`${subjectId}: ${count}\n`);
}
