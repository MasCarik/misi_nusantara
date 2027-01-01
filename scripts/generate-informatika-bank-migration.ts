import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { INFORMATIKA_BANK_ENTRIES } from "../src/lib/game/bank/informatika";
import { OBJECTIVE_DESCRIPTIONS } from "../src/lib/game/objectives";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20270101182000_seed_informatika_question_bank.sql"
);
const text = (value: string): string => `'${value.replaceAll("'", "''")}'`;
const json = (value: unknown): string => `${text(JSON.stringify(value))}::jsonb`;

const entries = INFORMATIKA_BANK_ENTRIES;
if (entries.length !== 126) {
  throw new Error(`Informatika bank must contain 126 distinct questions, found ${entries.length}.`);
}

const objectives = new Map<string, { grade: number; description: string }>();
for (const { question, key } of entries) {
  if (question.subjectId !== "informatika" || question.grade < 7 || question.grade > 9) {
    throw new Error(`Unexpected Informatika bank cell: ${question.id}`);
  }
  if (key.questionId !== question.id || !key.correctOptionId) {
    throw new Error(`Missing or mismatched answer key: ${question.id}`);
  }
  const description = OBJECTIVE_DESCRIPTIONS[question.objectiveId];
  if (!description) throw new Error(`Objective description missing: ${question.objectiveId}`);
  objectives.set(question.objectiveId, { grade: question.grade, description });
}

const counts = [7, 8, 9].map((grade) =>
  entries.filter(({ question }) => question.grade === grade).length
);
if (counts.some((count) => count !== 42)) {
  throw new Error(`Expected 42 questions per grade, found ${counts.join(", ")}.`);
}

const statements = [
  `-- Generated from the server-only Informatika question bank. Re-running is idempotent.\n-- Questions: ${entries.length}; objectives: ${objectives.size}; grades 7-9.\n\nbegin;`,
  `insert into public.subjects (id, name, phases, is_integrated_sd)\nvalues ('informatika', 'Informatika', array['D']::text[], false)\non conflict (id) do update set name=excluded.name, phases=excluded.phases,\n  is_integrated_sd=excluded.is_integrated_sd;`,
  `insert into public.topics (subject_id, name, description, grade_level) values\n${[7, 8, 9]
    .map((grade) => `  ('informatika', ${text(`Jalur inti Informatika kelas ${grade}`)}, ${text(`Tujuan Informatika kelas ${grade} pada fase D.`)}, ${grade})`)
    .join(",\n")}\non conflict (subject_id, grade_level, name) do update set description=excluded.description;`,
  `insert into public.learning_objectives (id, topic_id, code, description, pancasila_dimensions) values\n${[...objectives]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, objective]) => {
      const topic = `Jalur inti Informatika kelas ${objective.grade}`;
      return `  (${text(id)}, (select topic.id from public.topics topic where topic.subject_id='informatika' and topic.grade_level=${objective.grade} and topic.name=${text(topic)}), ${text(id)}, ${text(objective.description)}, array['bernalar-kritis','kreatif']::text[])`;
    })
    .join(",\n")}\non conflict (id) do update set topic_id=excluded.topic_id, code=excluded.code,\n  description=excluded.description, pancasila_dimensions=excluded.pancasila_dimensions;`,
  `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values\n${entries
    .map(({ question }) => `  (${text(question.id)}, ${text(question.objectiveId)}, 'informatika', ${question.grade}, ${question.difficulty}, ${text(question.type)}, ${text(question.prompt)}, ${json(question.options)}, null, true)`)
    .join(",\n")}\non conflict (id) do update set objective_id=excluded.objective_id, subject_id=excluded.subject_id,\n  grade_level=excluded.grade_level, difficulty=excluded.difficulty,\n  question_type=excluded.question_type, prompt=excluded.prompt, options=excluded.options,\n  context_ref=excluded.context_ref, is_published=excluded.is_published;`,
  `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${entries
    .map(({ key }) => `  (${text(key.questionId)}, ${text(key.correctOptionId!)}, array[]::text[])`)
    .join(",\n")}\non conflict (question_id) do update set correct_option_id=excluded.correct_option_id,\n  accepted_answers=excluded.accepted_answers;`,
  "commit;",
];

writeFileSync(outputPath, `${statements.join("\n\n")}\n`, "utf8");
console.log(`Wrote ${outputPath}: ${entries.length} questions in grades 7-9.`);
