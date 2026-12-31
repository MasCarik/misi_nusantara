import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231230000_remove_unshown_evidence_prompts.sql"),
  "utf8"
);

describe("migrasi pertanyaan ekspedisi langsung", () => {
  it("menghapus pembungkus semu untuk keenam jenjang dan menjaga pengecualian", async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create table public.questions (
          id text primary key,
          prompt text not null,
          context_ref text not null,
          grade_level integer not null,
          is_published boolean not null,
          updated_at timestamptz
        );
        create table public.learning_objectives (
          id text primary key,
          description text not null,
          updated_at timestamptz
        );
      `);

      const wrappers = [
        "Kartu fakta: ",
        "Lengkapi kartu perjalanan dengan fakta yang tepat: ",
        "Saat mengelompokkan data wilayah, informasi yang benar adalah: ",
        "Seorang siswa memeriksa peta dan catatan perjalanan. Kesimpulan yang didukung adalah: ",
        "Gunakan sumber rujukan Pos Kota Uji. ",
        "Periksa informasi pada sumber rujukan Pos Kota Uji, lalu jawab: ",
      ];
      const questionRows = Array.from({ length: 660 }, (_, index) => {
        const grade = (index % 6) + 4;
        const wrapper = wrappers[grade - 4]!;
        return `('q-${index}', 'Pos Kota Uji: ${wrapper}Pertanyaan yang jelas?', 'expedition-kota-uji', ${grade}, true, now())`;
      });
      questionRows.push(
        "('excluded-sabang', 'Pos Sabang: Kartu fakta: Tetap seperti semula?', 'expedition-sabang', 4, true, now())",
        "('excluded-unpublished', 'Pos Uji: Kartu fakta: Tetap seperti semula?', 'expedition-kota-uji', 4, false, now())"
      );
      await db.exec(`insert into public.questions values ${questionRows.join(",")};`);
      await db.exec(`
        insert into public.learning_objectives (id, description) values
          ('expedition-4-jelajah-wilayah', 'lama'),
          ('expedition-5-jelajah-wilayah', 'lama'),
          ('expedition-6-jelajah-wilayah', 'lama'),
          ('expedition-7-jelajah-wilayah', 'lama'),
          ('expedition-8-jelajah-wilayah', 'lama'),
          ('expedition-9-jelajah-wilayah', 'lama');
      `);

      await db.exec(MIGRATION);

      const result = await db.query<{ count: number }>(
        "select count(*)::int as count from public.questions where id like 'q-%' and prompt = 'Pos Kota Uji: Pertanyaan yang jelas?'"
      );
      expect(result.rows[0]?.count).toBe(660);
      const exclusions = await db.query<{ id: string; prompt: string }>(
        "select id, prompt from public.questions where id like 'excluded-%' order by id"
      );
      expect(exclusions.rows.map(({ prompt }) => prompt)).toEqual([
        "Pos Sabang: Kartu fakta: Tetap seperti semula?",
        "Pos Uji: Kartu fakta: Tetap seperti semula?",
      ]);
      const objectives = await db.query<{ count: number }>(
        "select count(*)::int as count from public.learning_objectives where description <> 'lama'"
      );
      expect(objectives.rows[0]?.count).toBe(6);
    } finally {
      await db.close();
    }
  }, 30_000);
});
