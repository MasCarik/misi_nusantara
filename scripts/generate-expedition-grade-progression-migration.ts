import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXPEDITION_BANK_ENTRIES } from "../src/lib/game/bank/expedition.server";

const migrationPath = join(
  process.cwd(),
  "supabase",
  "migrations",
  "20261231190000_expedition_grade_progression_all_stops.sql"
);
const quote = (value: string) => `'${value.replace(/'/g, "''")}'`;
const entries = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
  question.contextRef?.startsWith("expedition-") &&
  question.contextRef !== "expedition-sabang" &&
  question.contextRef !== "expedition-banda-aceh"
);

if (entries.length !== 22 * 6 * 5) {
  throw new Error(`Diharapkan 660 soal progresi; ditemukan ${entries.length}.`);
}

const rows = entries
  .map(({ question }) => `    (${quote(question.id)}, ${quote(question.prompt)})`)
  .join(",\n");

const migration = `-- Add grade-specific prompts for the 22 stops that previously reused one prompt per item.
-- Stable IDs and option IDs preserve answer keys and existing session manifests.
begin;

do $migration$
declare
  updated_count integer;
begin
  with revised_questions (id, prompt) as (
    values
${rows}
  ), updated as (
    update public.questions as question
    set prompt = revised.prompt,
        updated_at = now()
    from revised_questions as revised
    where question.id = revised.id
      and question.context_ref like 'expedition-%'
      and question.context_ref not in ('expedition-sabang', 'expedition-banda-aceh')
      and question.is_published = true
    returning question.id
  )
  select count(*) into updated_count from updated;

  if updated_count <> 660 then
    raise exception
      'Progresi semua pos mengharapkan tepat 660 soal (22 pos × 6 kelas × 5 butir); terbarui: %',
      updated_count;
  end if;
end;
$migration$;

commit;
`;

writeFileSync(migrationPath, migration, "utf8");
console.log(`Wrote ${entries.length} grade-specific prompts to ${migrationPath}`);
