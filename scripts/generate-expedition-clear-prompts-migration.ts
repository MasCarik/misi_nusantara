import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  EXPEDITION_BANK_ENTRIES,
  EXPEDITION_OBJECTIVES,
} from "../src/lib/game/bank/expedition.server";

const migrationPath = join(
  process.cwd(),
  "supabase",
  "migrations",
  "20261231220000_expedition_clear_prompts_and_objectives.sql"
);
const entries = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
  question.contextRef?.startsWith("expedition-") &&
  (question.grade === 8 || question.grade === 9)
);

if (entries.length !== 240 || EXPEDITION_OBJECTIVES.length !== 6) {
  throw new Error(
    `Diharapkan 240 soal kelas 8-9 dan 6 tujuan; ditemukan ${entries.length} soal dan ${EXPEDITION_OBJECTIVES.length} tujuan.`
  );
}

const dollarQuote = (value: string) => `$$${value.replaceAll("$$", "$ $ ")}$$`;
const questionRows = entries
  .map(({ question }) => `    (${dollarQuote(question.id)}, ${dollarQuote(question.prompt)})`)
  .join(",\n");
const objectiveRows = EXPEDITION_OBJECTIVES
  .map((objective) => `    (${dollarQuote(objective.id)}, ${dollarQuote(objective.description)})`)
  .join(",\n");

const migration = `-- Replace confusing nested claim prompts and align expedition learning objectives.
begin;

do $migration$
declare
  updated_questions integer;
  updated_objectives integer;
begin
  with revised_questions (id, prompt) as (
    values
${questionRows}
  ), updated as (
    update public.questions as question
    set prompt = revised.prompt,
        updated_at = now()
    from revised_questions as revised
    where question.id = revised.id
      and question.context_ref like 'expedition-%'
      and question.grade_level in (8, 9)
      and question.is_published = true
    returning question.id
  )
  select count(*) into updated_questions from updated;

  with revised_objectives (id, description) as (
    values
${objectiveRows}
  ), updated as (
    update public.learning_objectives as objective
    set description = revised.description,
        updated_at = now()
    from revised_objectives as revised
    where objective.id = revised.id
    returning objective.id
  )
  select count(*) into updated_objectives from updated;

  if updated_questions <> 240 then
    raise exception
      'Penyederhanaan prompt ekspedisi mengharapkan 240 soal kelas 8-9; terbarui: %',
      updated_questions;
  end if;
  if updated_objectives <> 6 then
    raise exception
      'Tujuan belajar ekspedisi mengharapkan 6 baris; terbarui: %',
      updated_objectives;
  end if;
end;
$migration$;

commit;
`;

writeFileSync(migrationPath, migration, "utf8");
console.log(`Wrote ${entries.length} clear prompts and ${EXPEDITION_OBJECTIVES.length} objectives to ${migrationPath}`);
