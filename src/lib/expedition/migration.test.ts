import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229080234_place_based_expedition.sql"
  ),
  "utf8"
);

describe("expedition progress database integrity", () => {
  it("keeps the ledger read-only to clients and session-bound to the owner", () => {
    expect(MIGRATION).toContain(
      "revoke all on table public.expedition_progress from public, anon, authenticated"
    );
    expect(MIGRATION).toContain(
      "grant select on table public.expedition_progress to authenticated"
    );
    expect(MIGRATION).toContain(
      "and not (coalesce(config, '{}'::jsonb) ? 'expeditionStopId')"
    );
    expect(MIGRATION).toContain("public.start_expedition_session");
  });

  it("only records the next stop after five distinct submitted questions", () => {
    expect(MIGRATION).toContain("stop_sequence <> completed_count + 1");
    expect(MIGRATION).toContain("submitted_attempts <> expected_attempts");
    expect(MIGRATION).toContain(
      "distinct_questions <> expected_attempts"
    );
    expect(MIGRATION).toContain(
      "insert into public.expedition_progress (user_id, stop_id, session_id)"
    );
  });
});
