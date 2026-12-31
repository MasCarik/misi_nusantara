import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EXPEDITION_BANK_ENTRIES, EXPEDITION_OBJECTIVES } from "./expedition.server";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229081512_expedition_question_bank.sql"
  ),
  "utf8"
);
const PROGRESSION_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231130000_sabang_grade_progression.sql"),
  "utf8"
);
const DISTRACTOR_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231140000_sabang_plausible_distractors.sql"),
  "utf8"
);
const BANDA_ACEH_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231150000_banda_aceh_grade_progression.sql"),
  "utf8"
);
const ALL_STOPS_PROGRESSION_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231190000_expedition_grade_progression_all_stops.sql"),
  "utf8"
);
const SABANG_BANDA_CLAIM_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231200000_sabang_banda_source_claim_review.sql"),
  "utf8"
);
const EXPEDITION_SOURCE_REVIEW_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231210000_expedition_source_review_prompts.sql"),
  "utf8"
);
const EXPEDITION_CLEAR_PROMPTS_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231220000_expedition_clear_prompts_and_objectives.sql"),
  "utf8"
);
const EXPEDITION_DIRECT_PROMPTS_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231230000_remove_unshown_evidence_prompts.sql"),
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

  it("mempertahankan kunci dan menyinkronkan pengecoh Sabang setelah pembaruan", () => {
    const questionSection = MIGRATION.split("insert into public.questions")[1]
      ?.split("on conflict")[0];
    const keySection = MIGRATION.split("insert into public.question_keys")[1]
      ?.split("on conflict")[0];
    const questionRows = new Map(
      [...questionSection!.matchAll(/^\s+\('([^']+)', '[^']+', '[^']+', \d+, \d+, 'multiple_choice', '[^']*', '(\[.*\])'::jsonb,/gm)]
        .map((match) => [match[1]!, JSON.parse(match[2]!) as unknown])
    );
    const keyRows = new Map(
      [...keySection!.matchAll(/^\s+\('([^']+)', '([a-d])'/gm)]
        .map((match) => [match[1]!, match[2]!])
    );

    const distractorChanges: Readonly<Record<string, string>> = {
      "titik paling utara Asia": "titik paling utara Indonesia",
      "pusat pemerintahan Aceh": "titik paling selatan Indonesia",
      "batas Indonesia dan Malaysia": "titik paling timur Indonesia",
      "Selat Makassar bagian selatan": "pintu masuk Selat Sunda",
      "Laut Arafura": "pintu masuk Selat Makassar",
      "Teluk Cenderawasih": "Laut Natuna Utara",
      "padang salju": "jalur trekking dan hutan pulau",
      "hutan pinus pegunungan": "situs sejarah masa kolonial",
      "kawah belerang aktif": "pantai dan panorama perbukitan",
    };

    for (const { question, key } of EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
      question.contextRef === "expedition-sabang"
    )) {
      const originalOptions = questionRows.get(question.id) as typeof question.options;
      const expectedOptions = originalOptions.map((option) => ({
        ...option,
        text: distractorChanges[option.text] ?? option.text,
      }));
      expect(expectedOptions, question.id).toEqual(question.options);
      expect(keyRows.get(question.id), question.id).toBe(key.correctOptionId);
    }
    expect(DISTRACTOR_MIGRATION).toContain("jsonb_array_elements(question.options)");
    expect(DISTRACTOR_MIGRATION).toContain("updated_count <> 18");
    expect(DISTRACTOR_MIGRATION).not.toContain("public.question_keys");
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

  it("menyinkronkan prompt Sabang per jenjang tanpa mengganti kunci", () => {
    const expected = EXPEDITION_BANK_ENTRIES
      .filter(({ question }) => question.contextRef === "expedition-sabang")
      .map(({ question }) => [question.id, question.prompt]);
    const revised = [...PROGRESSION_MIGRATION.matchAll(/\(\$\$([^$]+)\$\$, \$\$([^$]*)\$\$\)/g)]
      .map((match) => [match[1]!, match[2]!]);

    expect(revised.filter(([questionId]) => !questionId.endsWith("-5") && !questionId.includes("-g9-"))).toEqual(
      expected.filter(([questionId]) => !questionId.endsWith("-5") && !questionId.includes("-g9-"))
    );
    for (const [questionId, prompt] of expected.filter(([id]) =>
      id.endsWith("-5") && !id.includes("-g9-")
    )) {
      expect(DISTRACTOR_MIGRATION).toContain(`when $$${questionId}$$ then $$${prompt}$$`);
    }
    expect(PROGRESSION_MIGRATION).toContain("set prompt = revised.prompt");
    expect(PROGRESSION_MIGRATION).not.toContain("public.question_keys");
    expect(PROGRESSION_MIGRATION).toContain("updated_count <> 30");
  });

  it("menyinkronkan 30 prompt Banda Aceh dan pengecoh asal Tari Saman", () => {
    const expected = EXPEDITION_BANK_ENTRIES
      .filter(({ question }) =>
        question.contextRef === "expedition-banda-aceh" && question.grade !== 9
      )
      .map(({ question }) => [question.id, question.prompt]);
    const revised = [...BANDA_ACEH_MIGRATION.matchAll(/\(\$\$([^$]+)\$\$, \$\$([^$]*)\$\$\)/g)]
      .map((match) => [match[1]!, match[2]!])
      .filter(([questionId]) => !questionId.includes("-g9-"));
    expect(revised).toEqual(expected);

    const rawQuestionSection = MIGRATION.split("insert into public.questions")[1];
    const rawKeySection = MIGRATION.split("insert into public.question_keys")[1];
    expect(rawQuestionSection).toBeDefined();
    expect(rawKeySection).toBeDefined();
    const questionSection = rawQuestionSection!.split("on conflict")[0]!;
    const keySection = rawKeySection!.split("on conflict")[0]!;
    const questionRows = new Map(
      [...questionSection.matchAll(/^\s+\('([^']+)', '[^']+', '[^']+', \d+, \d+, 'multiple_choice', '[^']*', '(\[.*\])'::jsonb,/gm)]
        .map((match) => [match[1]!, JSON.parse(match[2]!) as { id: string; text: string }[]])
    );
    const keyRows = new Map(
      [...keySection.matchAll(/^\s+\('([^']+)', '([a-d])'/gm)]
        .map((match) => [match[1]!, match[2]!])
    );
    const distractors: Readonly<Record<string, string>> = {
      Bali: "Sumatera Utara",
      Maluku: "Sumatera Barat",
      "Sulawesi Utara": "Riau",
    };

    for (const { question, key } of EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
      question.contextRef === "expedition-banda-aceh"
    )) {
      const initial = questionRows.get(question.id)!;
      const migrated = initial.map((option) => ({
        ...option,
        text: distractors[option.text] ?? option.text,
      }));
      expect(migrated, question.id).toEqual(question.options);
      expect(keyRows.get(question.id), question.id).toBe(key.correctOptionId);
    }
    expect(BANDA_ACEH_MIGRATION).toContain("updated_count <> 30");
  });

  it("mencatat pembungkus lama tanpa menganggapnya variasi belajar", () => {
    const expectedIds = EXPEDITION_BANK_ENTRIES
      .filter(({ question }) =>
        question.contextRef?.startsWith("expedition-") &&
        question.contextRef !== "expedition-sabang" &&
        question.contextRef !== "expedition-banda-aceh" &&
        question.grade < 8
      )
      .map(({ question }) => question.id);
    const revised = [...ALL_STOPS_PROGRESSION_MIGRATION.matchAll(
      /^\s+\('([^']+)', '((?:''|[^'])*)'\),?$/gm
    )]
      .map((match) => match[1]!)
      .filter((questionId) => !questionId.includes("-g8-") && !questionId.includes("-g9-"));

    expect(expectedIds).toHaveLength(440);
    expect(revised).toEqual(expectedIds);
    expect(ALL_STOPS_PROGRESSION_MIGRATION).toContain("Kartu fakta:");
    expect(ALL_STOPS_PROGRESSION_MIGRATION).toContain("catatan perjalanan");
    expect(ALL_STOPS_PROGRESSION_MIGRATION).toContain("updated_count <> 660");
    expect(ALL_STOPS_PROGRESSION_MIGRATION).not.toContain("public.question_keys");
  });

  it("mencatat migration historis yang pernah mengganti 10 prompt Sabang dan Banda Aceh", () => {
    const expected = EXPEDITION_BANK_ENTRIES
      .filter(({ question }) =>
        (question.contextRef === "expedition-sabang" || question.contextRef === "expedition-banda-aceh") &&
        question.grade === 9
      )
      .map(({ question }) => [question.id, question.prompt]);
    const revisedIds = [...SABANG_BANDA_CLAIM_MIGRATION.matchAll(
      /^\s+\(\$\$([^$]+)\$\$, \$\$([^$]*)\$\$\),?$/gm
    )].map((match) => match[1]!);

    expect(expected).toHaveLength(10);
    expect(revisedIds).toEqual(expected.map(([questionId]) => questionId));
    expect(SABANG_BANDA_CLAIM_MIGRATION).toContain("updated_count <> 10");
    expect(SABANG_BANDA_CLAIM_MIGRATION).not.toContain("public.question_keys");
  });

  it("mencatat migration historis untuk 220 prompt kelas 8-9 di 22 pos", () => {
    const expected = EXPEDITION_BANK_ENTRIES
      .filter(({ question }) =>
        question.contextRef?.startsWith("expedition-") &&
        question.contextRef !== "expedition-sabang" &&
        question.contextRef !== "expedition-banda-aceh" &&
        (question.grade === 8 || question.grade === 9)
      )
      .map(({ question }) => [question.id, question.prompt]);
    const revisedIds = [...EXPEDITION_SOURCE_REVIEW_MIGRATION.matchAll(
      /^\s+\(\$\$([^$]+)\$\$, \$\$([^$]*)\$\$\),?$/gm
    )].map((match) => match[1]!);

    expect(expected).toHaveLength(220);
    expect(revisedIds).toEqual(expected.map(([questionId]) => questionId));
    expect(EXPEDITION_SOURCE_REVIEW_MIGRATION).toContain("updated_count <> 220");
    expect(EXPEDITION_SOURCE_REVIEW_MIGRATION).not.toContain("public.question_keys");
  });

  it("membuat migrasi koreksi menghapus tugas semu dan menyelaraskan tujuan belajar", () => {
    const questionSection = EXPEDITION_CLEAR_PROMPTS_MIGRATION.split("  ), updated as (")[0]!;
    const previousIds = [...questionSection.matchAll(
      /^\s+\(\$\$([^$]+)\$\$, \$\$([^$]*)\$\$\),?$/gm
    )].map((match) => match[1]!);

    expect(previousIds).toHaveLength(240);
    expect(EXPEDITION_CLEAR_PROMPTS_MIGRATION).toContain("updated_questions <> 240");
    expect(EXPEDITION_CLEAR_PROMPTS_MIGRATION).toContain("updated_objectives <> 6");
    expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain("regexp_replace(");
    expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain("updated_questions <> 660");
    expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain("updated_objectives <> 6");
    expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain("Periksa informasi pada sumber rujukan Pos");
    for (const objective of EXPEDITION_OBJECTIVES) {
      expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain(objective.id);
      expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).toContain(objective.description);
    }
    expect(EXPEDITION_CLEAR_PROMPTS_MIGRATION).not.toContain("public.question_keys");
    expect(EXPEDITION_DIRECT_PROMPTS_MIGRATION).not.toContain("public.question_keys");
  });
});
