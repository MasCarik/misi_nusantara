import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isSubjectValidForGrade,
  SUBJECTS,
  type SubjectId,
} from "../src/lib/curriculum/framework";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";
import { OBJECTIVE_DESCRIPTIONS } from "../src/lib/game/objectives";

const outputPath = resolve(
  process.cwd(),
  "supabase/migrations/20261231233000_seed_general_question_bank.sql"
);

function text(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function json(value: unknown): string {
  return `${text(JSON.stringify(value))}::jsonb`;
}

function chunks<T>(values: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    result.push(values.slice(index, index + size));
  }
  return result;
}

const entries = BANK_ENTRIES.filter(
  ({ question }) => !question.contextRef?.startsWith("expedition-")
);
const questionIds = new Set<string>();
const objectives = new Map<
  string,
  { subjectId: string; grade: number; description: string }
>();
const subjectGrades = new Set<string>();

for (const { question, key } of entries) {
  if (questionIds.has(question.id)) throw new Error(`ID soal ganda: ${question.id}`);
  questionIds.add(question.id);
  if (!key || key.questionId !== question.id) throw new Error(`Kunci tidak cocok: ${question.id}`);
  if (!isSubjectValidForGrade(question.subjectId as SubjectId, question.grade)) {
    throw new Error(`Mapel tidak sesuai dengan kelas ${question.grade}: ${question.id}`);
  }
  if (
    !["multiple_choice", "true_false", "short_answer"].includes(question.type) ||
    (question.type === "short_answer"
      ? !key.acceptedAnswers?.some((answer) => answer.trim())
      : !key.correctOptionId)
  ) {
    throw new Error(`Kunci atau tipe soal tidak sah: ${question.id}`);
  }
  const description = OBJECTIVE_DESCRIPTIONS[question.objectiveId];
  if (!description) throw new Error(`Deskripsi tujuan tidak ada: ${question.objectiveId}`);

  const previous = objectives.get(question.objectiveId);
  if (previous && (previous.subjectId !== question.subjectId || previous.grade !== question.grade)) {
    throw new Error(`Tujuan dipakai lintas mapel/kelas: ${question.objectiveId}`);
  }
  objectives.set(question.objectiveId, {
    subjectId: question.subjectId,
    grade: question.grade,
    description,
  });
  subjectGrades.add(`${question.subjectId}:${question.grade}`);
}

const subjects = SUBJECTS.map((subject) => {
  const phases = subject.phases.map((phase) => text(phase)).join(", ");
  return `  (${text(subject.id)}, ${text(subject.name)}, array[${phases}]::text[], ${subject.isIntegratedSdSubject === true})`;
});

const objectiveRows = [...objectives].sort(([a], [b]) => a.localeCompare(b));
const questionRows = entries.map(({ question }) => {
  const options = question.options.map(({ id, text: label }) => ({ id, text: label }));
  const context = question.contextRef ? text(question.contextRef) : "null";
  return `  (${text(question.id)}, ${text(question.objectiveId)}, ${text(question.subjectId)}, ${question.grade}, ${question.difficulty}, ${text(question.type)}, ${text(question.prompt)}, ${json(options)}, ${context}, true)`;
});
const keyRows = entries.map(({ key }) => {
  const acceptedAnswers = key.acceptedAnswers ?? [];
  const accepted = `array[${acceptedAnswers.map(text).join(", ")}]::text[]`;
  const correctOption = key.correctOptionId ? text(key.correctOptionId) : "null";
  return `  (${text(key.questionId)}, ${correctOption}, ${accepted})`;
});

const statements = [
  `-- Generated from the server-only question bank. Re-running is idempotent.\n-- Non-expedition published questions: ${entries.length}.\n-- Learning objectives: ${objectives.size}; subject-grade cells: ${subjectGrades.size}.\n\nbegin;`,
  `insert into public.subjects (id, name, phases, is_integrated_sd) values\n${subjects.join(",\n")}\non conflict (id) do update set\n  name = excluded.name,\n  phases = excluded.phases,\n  is_integrated_sd = excluded.is_integrated_sd;`,
  `insert into public.topics (subject_id, name, description, grade_level) values\n${[...subjectGrades]
    .sort()
    .map((key) => {
      const [subjectId, gradeText] = key.split(":");
      const grade = Number(gradeText);
      const subject = SUBJECTS.find((item) => item.id === subjectId)!;
      return `  (${text(subjectId!)}, ${text(`Bank utama Misi Nusantara - Kelas ${grade}`)}, ${text(`Materi ${subject.name} untuk kelas ${grade}.`)}, ${grade})`;
    })
    .join(",\n")}\non conflict (subject_id, grade_level, name) do update set description = excluded.description;`,
  ...chunks(objectiveRows, 150).map((batch) =>
    `insert into public.learning_objectives (id, topic_id, code, description, pancasila_dimensions) values\n${batch
      .map(([id, objective]) => {
        const topicName = `Bank utama Misi Nusantara - Kelas ${objective.grade}`;
        return `  (${text(id)}, (select topic.id from public.topics topic where topic.subject_id = ${text(objective.subjectId)} and topic.grade_level = ${objective.grade} and topic.name = ${text(topicName)}), ${text(id)}, ${text(objective.description)}, array['bernalar-kritis']::text[])`;
      })
      .join(",\n")}\non conflict (id) do update set\n  topic_id = excluded.topic_id,\n  code = excluded.code,\n  description = excluded.description,\n  pancasila_dimensions = excluded.pancasila_dimensions;`
  ),
  ...chunks(questionRows, 250).map((batch) =>
    `insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values\n${batch.join(",\n")}\non conflict (id) do update set\n  objective_id = excluded.objective_id,\n  subject_id = excluded.subject_id,\n  grade_level = excluded.grade_level,\n  difficulty = excluded.difficulty,\n  question_type = excluded.question_type,\n  prompt = excluded.prompt,\n  options = excluded.options,\n  context_ref = excluded.context_ref,\n  is_published = excluded.is_published;`
  ),
  ...chunks(keyRows, 250).map((batch) =>
    `insert into public.question_keys (question_id, correct_option_id, accepted_answers) values\n${batch.join(",\n")}\non conflict (question_id) do update set\n  correct_option_id = excluded.correct_option_id,\n  accepted_answers = excluded.accepted_answers;`
  ),
  "commit;",
];

writeFileSync(outputPath, `${statements.join("\n\n")}\n`, "utf8");
process.stdout.write(
  `Wrote ${outputPath}: ${entries.length} questions, ${objectives.size} objectives, ${subjectGrades.size} subject-grade cells.\n`
);
