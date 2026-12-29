import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EXPEDITION_BANK_ENTRIES } from "./expedition.server";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229081512_expedition_question_bank.sql"
  ),
  "utf8"
);

function rowIds(section: string, pattern: RegExp): string[] {
  return [...section.matchAll(pattern)].map((match) => match[1]!);
}

describe("seed bank ekspedisi", () => {
  it("menyediakan mata pelajaran yang dibutuhkan sebelum topik ekspedisi", () => {
    expect(MIGRATION.indexOf("insert into public.subjects")).toBeLessThan(
      MIGRATION.indexOf("insert into public.topics")
    );
    expect(MIGRATION).toContain(
      "('ipas', 'Ilmu Pengetahuan Alam dan Sosial (IPAS)'"
    );
    expect(MIGRATION).toContain(
      "('ips', 'Ilmu Pengetahuan Sosial (IPS)'"
    );
  });

  it("menyimpan tepat bank soal dan kunci yang dipakai fallback lokal", () => {
    const questionSection = MIGRATION.split("insert into public.questions")[1]
      ?.split("on conflict")[0];
    const keySection = MIGRATION.split("insert into public.question_keys")[1]
      ?.split("on conflict")[0];
    expect(questionSection).toBeDefined();
    expect(keySection).toBeDefined();

    const expected = EXPEDITION_BANK_ENTRIES.map(({ question }) => question.id).sort();
    const seededQuestions = rowIds(
      questionSection!,
      /^\s+\('([^']+)', 'expedition-[4-9]-jelajah-wilayah'/gm
    ).sort();
    const seededKeys = rowIds(
      keySection!,
      /^\s+\('([^']+)', '[a-d]'/gm
    ).sort();

    expect(seededQuestions).toEqual(expected);
    expect(seededKeys).toEqual(expected);
  });

  it("membatasi penilaian dan attempt pada konteks pos yang sama", () => {
    expect(MIGRATION).toContain(
      "create trigger guard_expedition_attempt_context"
    );
    expect(MIGRATION).toContain(
      "Soal tidak sesuai pos ekspedisi sesi"
    );
    expect(MIGRATION).toContain(
      "q.context_ref = 'expedition-' || (s.config ->> 'expeditionStopId')"
    );
  });
});
