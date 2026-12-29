import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229084133_authenticated_rls_table_grants.sql"
  ),
  "utf8"
);

describe("authenticated RLS table grants", () => {
  it("allows the operations already guarded by authenticated RLS policies", () => {
    expect(MIGRATION).toContain(
      "grant select, insert, update, delete on table public.questions to authenticated"
    );
    expect(MIGRATION).toContain(
      "grant select, insert, delete on table public.class_memberships to authenticated"
    );
    expect(MIGRATION).toContain(
      "grant select, insert on table public.game_sessions to authenticated"
    );
    expect(MIGRATION).toContain(
      "grant select, insert, update, delete on table public.classes to authenticated"
    );
  });

  it("does not grant direct access to answer keys or expedition stops", () => {
    expect(MIGRATION).not.toMatch(/grant .*public\.question_keys/i);
    expect(MIGRATION).not.toMatch(/grant .*public\.expedition_stops/i);
  });
});
