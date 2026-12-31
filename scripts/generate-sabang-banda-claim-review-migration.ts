import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXPEDITION_BANK_ENTRIES } from "../src/lib/game/bank/expedition.server";

const migrationPath = join(
  process.cwd(),
  "supabase",
  "migrations",
  "20261231200000_sabang_banda_source_claim_review.sql"
);
const entries = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
  (question.contextRef === "expedition-sabang" || question.contextRef === "expedition-banda-aceh") &&
  question.grade === 9
);

if (entries.length !== 10) {
  throw new Error(`Diharapkan sepuluh soal pemeriksaan klaim; ditemukan ${entries.length}.`);
}

const dollarQuote = (value: string) => `$$${value.replaceAll("$$", "$ $ ")}$$`;
const rows = entries
  .map(({ question }) =>
    `    (${dollarQuote(question.id)}, ${dollarQuote(question.prompt)})`
  )
  .join(",\n");

const migration = `-- Align grade 9 Sabang and Banda Aceh questions with source-based claim checking.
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
      and question.context_ref in ('expedition-sabang', 'expedition-banda-aceh')
      and question.is_published = true
    returning question.id
  )
  select count(*) into updated_count from updated;

  if updated_count <> 10 then
    raise exception
      'Pemeriksaan klaim Sabang dan Banda Aceh mengharapkan tepat 10 soal; terbarui: %',
      updated_count;
  end if;
end;
$migration$;

commit;
`;

writeFileSync(migrationPath, migration, "utf8");
console.log(`Wrote ${entries.length} source-based claim checks to ${migrationPath}`);
