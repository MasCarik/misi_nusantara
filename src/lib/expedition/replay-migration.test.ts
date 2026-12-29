import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229085614_allow_completed_expedition_replay.sql"
  ),
  "utf8"
);

describe("completed expedition stop replay", () => {
  it("allows completed stops while keeping future stops locked", () => {
    expect(MIGRATION).toMatch(
      /if not exists \([\s\S]*progress\.stop_id = target_stop_id[\s\S]*\) and stop_sequence <> completed_count \+ 1 then/
    );
    expect(MIGRATION).toContain(
      "raise exception 'Selesaikan pos sebelumnya terlebih dahulu'"
    );
  });
});
