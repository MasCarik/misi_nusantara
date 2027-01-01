import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20270101090000_restore_expedition_progress_on_completion.sql"
  ),
  "utf8"
);

describe("expedition completion migration", () => {
  it("backfills only completed five-question sessions with a full manifest", () => {
    expect(MIGRATION).toContain("where session.status = 'completed'");
    expect(MIGRATION).toContain("session.mode = 'quick_mission'");
    expect(MIGRATION).toContain("session.config ->> 'questionCount' = '5'");
    expect(MIGRATION).toContain("where manifest.session_id = session.id) = 5");
    expect(MIGRATION).toContain("where attempt.session_id = session.id) = 5");
    expect(MIGRATION).toContain("on conflict (user_id, stop_id) do nothing");
  });

  it("records a valid expedition completion idempotently and grants only authenticated execution", () => {
    expect(MIGRATION).toContain("actor_id uuid := (select auth.uid())");
    expect(MIGRATION).toContain("attempt_count <> manifest_count");
    expect(MIGRATION).toContain("distinct_attempt_count <> manifest_count");
    expect(MIGRATION).toContain("stop_sequence");
    expect(MIGRATION).toContain(
      "insert into public.expedition_progress (user_id, stop_id, session_id)"
    );
    expect(MIGRATION).toContain("on conflict (user_id, stop_id) do nothing");
    expect(MIGRATION).toContain(
      "revoke all on function public.complete_session(uuid) from public, anon"
    );
    expect(MIGRATION).toContain(
      "grant execute on function public.complete_session(uuid) to authenticated"
    );
  });
});
