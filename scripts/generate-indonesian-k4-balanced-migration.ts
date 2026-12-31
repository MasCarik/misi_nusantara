import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101000500_rebalance_indonesian_k4_curriculum_bank.sql"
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

const prefixes = [
  "bi4-kosakata-antonim-",
  "bi4-sastra-",
  "bi4-informasi-",
  "bi4-prosedur-",
  "bi4-kaidah-",
  "bi4-komunikasi-",
];
const entries = BANK_ENTRIES.filter(({ question }) => prefixes.some((prefix) => question.id.startsWith(prefix)));
if (entries.length !== 190) {
  throw new Error(`Kumpulan tambahan Bahasa Indonesia kelas 4 seharusnya 190 soal, ditemukan ${entries.length}.`);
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

const objectives = [
  ["bi-4-teks-sastra", "Peserta didik dapat menemukan tokoh, peristiwa, hubungan sebab, dan petunjuk sikap dalam teks sastra sederhana."],
  ["bi-4-teks-informasi", "Peserta didik dapat memahami gagasan utama, rincian pendukung, dan simpulan dari teks informasi sederhana."],
  ["bi-4-teks-prosedur", "Peserta didik dapat memahami tujuan, perlengkapan, dan urutan langkah dalam teks prosedur sederhana."],
  ["bi-4-kaidah-bahasa", "Peserta didik dapat menggunakan struktur kalimat dasar, kosakata, huruf kapital, dan tanda baca dengan tepat."],
  ["bi-4-komunikasi-lisan", "Peserta didik dapat menanggapi, menyampaikan pendapat, dan menceritakan informasi secara santun dan jelas."],
] as const;
const objectiveRows = objectives.map(([id, description]) => {
  const topicId = `(select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4')`;
  return `  (${sqlText(id)}, ${topicId}, ${sqlText(id)}, ${sqlText(description)}, array['bernalar-kritis']::text[])`;
});
const objectiveStatement = `insert into public.learning_objectives (id, topic_id, code, description, pancasila_dimensions) values\n${objectiveRows.join(",\n")}\non conflict (id) do update set\n  topic_id = excluded.topic_id,\n  code = excluded.code,\n  description = excluded.description,\n  pancasila_dimensions = excluded.pancasila_dimensions;`;

const migration = [
  "-- Rebalance the Indonesian grade 4 bank across Phase B skills. Rerunning is safe.",
  "begin;",
  "-- Keep an item readable when an unfinished session already contains it.",
  "update public.questions question set is_published = false",
  "where question.id like 'bi4-kosakata-antonim-%'",
  "  and question.id !~ '^bi4-kosakata-antonim-d[1-5]-[1-8]$'",
  "  and not exists (",
  "    select 1 from public.session_question_manifest manifest",
  "    join public.game_sessions session on session.id = manifest.session_id",
  "    where manifest.question_id = question.id and session.status = 'in_progress'",
  "  );",
  objectiveStatement,
  ...questionStatements,
  ...keyStatements,
  "commit;",
].join("\n\n") + "\n";

writeFileSync(outputPath, migration, "utf8");
console.log(`Generated a balanced ${entries.length}-question grade 4 Indonesian supplement at ${outputPath}`);
