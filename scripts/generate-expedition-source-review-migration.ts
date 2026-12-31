import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXPEDITION_BANK_ENTRIES } from "../src/lib/game/bank/expedition.server";

const migrationPath = join(
  process.cwd(),
  "supabase",
  "migrations",
  "20261231210000_expedition_source_review_prompts.sql"
);
const entries = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
  question.contextRef?.startsWith("expedition-") &&
  question.contextRef !== "expedition-sabang" &&
  question.contextRef !== "expedition-banda-aceh" &&
  (question.grade === 8 || question.grade === 9)
);

if (entries.length !== 220) {
  throw new Error(`Diharapkan 220 prompt audit klaim kelas 8-9; ditemukan ${entries.length}.`);
}

const dollarQuote = (value: string) => `$$${value.replaceAll("$$", "$ $ ")}$$`;
const rows = entries
  .map(({ question }) => `    (${dollarQuote(question.id)}, ${dollarQuote(question.prompt)})`)
  .join(",\n");

const migration = `-- Replace grade 8-9 wrappers with source-visible audit and claim-check tasks.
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
      and question.grade_level in (8, 9)
      and question.is_published = true
    returning question.id
  )
  select count(*) into updated_count from updated;

  if updated_count <> 220 then
    raise exception
      'Audit dan uji klaim ekspedisi mengharapkan tepat 220 soal; terbarui: %',
      updated_count;
  end if;
end;
$migration$;

commit;
`;

writeFileSync(migrationPath, migration, "utf8");
console.log(`Wrote ${entries.length} source-review prompts to ${migrationPath}`);
