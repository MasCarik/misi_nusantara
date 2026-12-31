import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101000600_expand_indonesian_k5_k9_curriculum_bank.sql"
);

const objectives = [
  [5, "bi-5-cerita-dan-puisi", "Peserta didik dapat memahami unsur, urutan peristiwa, dan pesan dalam cerita serta puisi."],
  [5, "bi-5-prosedur-dan-laporan", "Peserta didik dapat membaca urutan petunjuk dan menyampaikan hasil pengamatan sesuai bukti."],
  [5, "bi-5-saran-dan-pendapat", "Peserta didik dapat menyampaikan saran dan pendapat yang santun dengan alasan yang relevan."],
  [5, "bi-5-penyuntingan-teks", "Peserta didik dapat menyunting ejaan, hubungan antarkalimat, dan kejelasan gagasan."],
  [6, "bi-6-cerita-nusantara", "Peserta didik dapat menafsirkan tokoh, peristiwa, dan pesan cerita dengan petunjuk teks."],
  [6, "bi-6-teks-eksplanasi", "Peserta didik dapat menjelaskan proses dan hubungan sebab-akibat dalam teks."],
  [6, "bi-6-informasi-visual", "Peserta didik dapat membaca tabel dan infografik dengan memperhatikan data, satuan, serta sumber."],
  [6, "bi-6-penyuntingan-dan-presentasi", "Peserta didik dapat menyusun dan menyajikan informasi secara runtut, jelas, dan sesuai bukti."],
  [7, "bi-7-teks-deskripsi", "Peserta didik dapat menganalisis rincian dan pilihan kata dalam teks deskripsi."],
  [7, "bi-7-puisi-dan-narasi", "Peserta didik dapat menafsirkan unsur puisi rakyat dan narasi berdasarkan teks."],
  [7, "bi-7-teks-prosedur", "Peserta didik dapat menganalisis tujuan, urutan, dan keamanan dalam teks prosedur."],
  [7, "bi-7-informasi-dan-berita", "Peserta didik dapat membedakan informasi, pendapat, dan klaim yang perlu diverifikasi."],
  [8, "bi-8-laporan-observasi", "Peserta didik dapat menyusun dan menilai laporan berdasarkan pengamatan yang terbatas dan jelas."],
  [8, "bi-8-iklan-dan-slogan", "Peserta didik dapat menilai tujuan, sasaran, pilihan kata, serta bukti pada iklan dan slogan."],
  [8, "bi-8-artikel-ilmiah-populer", "Peserta didik dapat memahami gagasan dan menilai batas klaim dalam artikel populer."],
  [8, "bi-8-ulasan-dan-pidato", "Peserta didik dapat mendukung ulasan dan pidato dengan alasan serta bukti yang relevan."],
  [9, "bi-9-rekon-faktual", "Peserta didik dapat menyusun peristiwa faktual secara runtut dan membedakan urutan dari sebab."],
  [9, "bi-9-literasi-digital", "Peserta didik dapat memeriksa sumber, konteks, waktu, dan bukti pada informasi digital."],
  [9, "bi-9-argumen-dan-bukti", "Peserta didik dapat mengevaluasi hubungan antara klaim, alasan, bukti, dan kesimpulan."],
  [9, "bi-9-pidato-persuasif", "Peserta didik dapat menyusun ajakan yang sesuai audiens dan didukung alasan yang dapat diperiksa."],
] as const;

const newPrefixes = [
  "bi5-cerita-puisi-", "bi5-prosedur-laporan-", "bi5-saran-pendapat-", "bi5-penyuntingan-",
  "bi6-cerita-nusantara-", "bi6-teks-eksplanasi-", "bi6-informasi-visual-", "bi6-sunting-presentasi-",
  "bi7-teks-deskripsi-", "bi7-puisi-narasi-", "bi7-teks-prosedur-", "bi7-informasi-berita-",
  "bi8-laporan-observasi-", "bi8-iklan-slogan-", "bi8-artikel-populer-", "bi8-ulasan-pidato-",
  "bi9-rekon-faktual-", "bi9-literasi-digital-", "bi9-argumen-bukti-", "bi9-pidato-persuasif-",
];
const updatePrefixes = ["bi5-kalimat-efektif-", "bi7-jenis-teks-"];
const entries = BANK_ENTRIES.filter(({ question }) =>
  [...newPrefixes, ...updatePrefixes].some((prefix) => question.id.startsWith(prefix))
);
const added = entries.filter(({ question }) => newPrefixes.some((prefix) => question.id.startsWith(prefix)));
if (added.length !== 200) {
  throw new Error(`Batch pengayaan kelas 5–9 seharusnya 200 soal, ditemukan ${added.length}.`);
}
for (const [, id] of objectives) {
  const count = added.filter(({ question }) => question.objectiveId === id).length;
  if (count !== 10) throw new Error(`Tujuan ${id} harus memiliki 10 soal baru, ditemukan ${count}.`);
}

const sqlText = (value: string): string => `'${value.replaceAll("'", "''")}'`;
const sqlJson = (value: unknown): string => `${sqlText(JSON.stringify(value))}::jsonb`;
const sqlTextArray = (values: readonly string[]): string =>
  `array[${values.map(sqlText).join(", ")}]::text[]`;
const objectiveSql = objectives.map(([grade, id, description]) => {
  const topicId = `(select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = ${grade} and topic.name = 'Bank utama Misi Nusantara - Kelas ${grade}')`;
  return `  (${sqlText(id)}, ${topicId}, ${sqlText(id)}, ${sqlText(description)}, array['bernalar-kritis']::text[])`;
}
).join(",\n");

const questionRows = entries.map(({ question }) =>
  `  (${sqlText(question.id)}, ${sqlText(question.objectiveId)}, ${sqlText(question.subjectId)}, ${question.grade}, ${question.difficulty}, ${sqlText(question.type)}, ${sqlText(question.prompt)}, ${sqlJson(question.options)}, ${question.contextRef ? sqlText(question.contextRef) : "null"}, true)`
).join(",\n");
const keyRows = entries.map(({ key }) =>
  `  (${sqlText(key.questionId)}, ${key.correctOptionId ? sqlText(key.correctOptionId) : "null"}, ${sqlTextArray(key.acceptedAnswers ?? [])})`
).join(",\n");

const migration = `-- Expand Indonesian grades 5–9 with curriculum-aligned skills and retire weak coverage placeholders.
begin;

update public.questions question set is_published = false
where question.id ~ '^coverage-bi[5-9]-'
  and not exists (
    select 1 from public.session_question_manifest manifest
    join public.game_sessions session on session.id = manifest.session_id
    where manifest.question_id = question.id and session.status = 'in_progress'
  );

insert into public.learning_objectives (id, topic_id, code, description, pancasila_dimensions) values
${objectiveSql}
on conflict (id) do update set
  topic_id = excluded.topic_id,
  code = excluded.code,
  description = excluded.description,
  pancasila_dimensions = excluded.pancasila_dimensions;

insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values
${questionRows}
on conflict (id) do update set
  objective_id = excluded.objective_id,
  subject_id = excluded.subject_id,
  grade_level = excluded.grade_level,
  difficulty = excluded.difficulty,
  question_type = excluded.question_type,
  prompt = excluded.prompt,
  options = excluded.options,
  context_ref = excluded.context_ref,
  is_published = excluded.is_published;

insert into public.question_keys (question_id, correct_option_id, accepted_answers) values
${keyRows}
on conflict (question_id) do update set
  correct_option_id = excluded.correct_option_id,
  accepted_answers = excluded.accepted_answers;

commit;
`;

writeFileSync(outputPath, migration, "utf8");
console.log(`Generated ${added.length} curriculum-aligned questions for grades 5–9 and refreshed ${entries.length - added.length} edited legacy questions.`);
