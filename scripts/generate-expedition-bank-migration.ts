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
  "20261229081512_expedition_question_bank.sql"
);
const sql = (value: string) => `'${value.replace(/'/g, "''")}'`;
const json = (value: unknown) => `${sql(JSON.stringify(value))}::jsonb`;

const subjects = [
  "  ('ipas', 'Ilmu Pengetahuan Alam dan Sosial (IPAS)', array['B', 'C']::text[], true)",
  "  ('ips', 'Ilmu Pengetahuan Sosial (IPS)', array['D', 'E', 'F']::text[], false)",
].join(",\n");

const topics = EXPEDITION_OBJECTIVES.map((objective) => {
  const topicName = `Ekspedisi Nusantara - Kelas ${objective.grade}`;
  const topicDescription =
    "Geografi, sejarah, lingkungan, dan budaya pada perjalanan Sabang-Merauke.";
  return `  (${sql(objective.subjectId)}, ${sql(topicName)}, ${sql(topicDescription)}, ${objective.grade})`;
}).join(",\n");

const objectives = EXPEDITION_OBJECTIVES.map((objective) => {
  const topicName = `Ekspedisi Nusantara - Kelas ${objective.grade}`;
  return `  (${sql(objective.id)}, (
    select id from public.topics
    where subject_id = ${sql(objective.subjectId)}
      and grade_level = ${objective.grade}
      and name = ${sql(topicName)}
  ), ${sql(objective.id)}, ${sql(objective.description)}, array['berkebinekaan-global', 'bernalar-kritis']::text[])`;
}).join(",\n");

const questionRows = EXPEDITION_BANK_ENTRIES.map(({ question }) =>
  `  (${sql(question.id)}, ${sql(question.objectiveId)}, ${sql(question.subjectId)}, ${question.grade}, ${question.difficulty}, 'multiple_choice', ${sql(question.prompt)}, ${json(question.options)}, ${sql(question.contextRef!)}, true)`
).join(",\n");

const keyRows = EXPEDITION_BANK_ENTRIES.map(({ question, key }) =>
  `  (${sql(question.id)}, ${sql(key.correctOptionId!)}, array[]::text[])`
).join(",\n");

const migration = `-- Dedicated, location-specific expedition bank.
-- Generated from src/lib/game/bank/expedition.server.ts.

begin;

insert into public.subjects (id, name, phases, is_integrated_sd) values
${subjects}
on conflict (id) do update
  set name = excluded.name,
      phases = excluded.phases,
      is_integrated_sd = excluded.is_integrated_sd;

insert into public.topics (subject_id, name, description, grade_level) values
${topics}
on conflict (subject_id, grade_level, name) do update
  set description = excluded.description;

insert into public.learning_objectives
  (id, topic_id, code, description, pancasila_dimensions) values
${objectives}
on conflict (id) do update
  set topic_id = excluded.topic_id,
      code = excluded.code,
      description = excluded.description,
      pancasila_dimensions = excluded.pancasila_dimensions;

insert into public.questions
  (id, objective_id, subject_id, grade_level, difficulty, question_type,
   prompt, options, context_ref, is_published) values
${questionRows}
on conflict (id) do update
  set objective_id = excluded.objective_id,
      subject_id = excluded.subject_id,
      grade_level = excluded.grade_level,
      difficulty = excluded.difficulty,
      question_type = excluded.question_type,
      prompt = excluded.prompt,
      options = excluded.options,
      context_ref = excluded.context_ref,
      is_published = excluded.is_published;

insert into public.question_keys
  (question_id, correct_option_id, accepted_answers) values
${keyRows}
on conflict (question_id) do update
  set correct_option_id = excluded.correct_option_id,
      accepted_answers = excluded.accepted_answers;

create or replace function public.guard_expedition_attempt_context()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  session_config jsonb;
  question_context_ref text;
  expected_context_ref text;
begin
  select coalesce(s.config, '{}'::jsonb)
  into session_config
  from public.game_sessions s
  where s.id = new.session_id;

  select q.context_ref
  into question_context_ref
  from public.questions q
  where q.id = new.question_id;

  if session_config ? 'expeditionStopId' then
    expected_context_ref := 'expedition-' || (session_config ->> 'expeditionStopId');
    if question_context_ref is distinct from expected_context_ref then
      raise exception 'Soal tidak sesuai pos ekspedisi sesi';
    end if;
  elsif coalesce(question_context_ref, '') like 'expedition-%' then
    raise exception 'Soal ekspedisi harus dijawab dalam sesi ekspedisi';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_expedition_attempt_context()
  from public, anon, authenticated;

drop trigger if exists guard_expedition_attempt_context on public.attempts;
create trigger guard_expedition_attempt_context
before insert on public.attempts
for each row execute function public.guard_expedition_attempt_context();

create or replace function public.grade_answer(
  target_question text,
  submitted_response text,
  target_session uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select
        case q.question_type
          when 'short_answer' then exists (
            select 1
            from unnest(k.accepted_answers) accepted
            where lower(btrim(regexp_replace(submitted_response, '\\s+', ' ', 'g')))
                = lower(btrim(regexp_replace(accepted, '\\s+', ' ', 'g')))
          )
          else k.correct_option_id is not null
            and submitted_response = k.correct_option_id
        end
      from public.game_sessions s
      join public.questions q on q.id = target_question
      join public.question_keys k on k.question_id = q.id
      where s.id = target_session
        and s.user_id = (select auth.uid())
        and s.status = 'in_progress'
        and q.is_published = true
        and q.grade_level = s.grade_level
        and (
          s.config ->> 'subjectId' is null
          or q.subject_id = s.config ->> 'subjectId'
        )
        and (
          (
            s.config ? 'expeditionStopId'
            and q.context_ref = 'expedition-' || (s.config ->> 'expeditionStopId')
          )
          or (
            not (s.config ? 'expeditionStopId')
            and coalesce(q.context_ref, '') not like 'expedition-%'
          )
        )
    ),
    false
  );
$$;

revoke all on function public.grade_answer(text, text, uuid)
  from public, anon;
grant execute on function public.grade_answer(text, text, uuid)
  to authenticated;

commit;
`;

writeFileSync(migrationPath, migration, "utf8");
console.log(`Wrote ${EXPEDITION_BANK_ENTRIES.length} expedition questions to ${migrationPath}`);
