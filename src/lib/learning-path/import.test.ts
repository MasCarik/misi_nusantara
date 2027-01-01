import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { parseLearningPostImportFile } from "@/lib/learning-path/import.server";

const reference = {
  objective_code: "mtk-4-bilangan-cacah",
  objective_description: "Membaca dan membandingkan bilangan cacah besar.",
  subject_id: "matematika",
  subject_name: "Matematika",
  grade_level: 4,
};

describe("learning post spreadsheet import", () => {
  it("accepts the editorial starter row with a complete ordered lesson", async () => {
    const csv = await readFile("public/panduan-impor-materi.csv", "utf8");
    const result = await parseLearningPostImportFile(
      new File([csv], "materi.csv", { type: "text/csv" }),
      [reference],
    );
    expect(result.errors).toEqual([]);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({ grade_level: 4, subject_id: "matematika", post_order: 1 });
    expect(result.rows[0].stages.map((stage) => stage.key)).toEqual([
      "temukan", "pahami", "jelajahi", "nalar", "terapkan", "refleksikan",
    ]);
  });

  it("rejects a row mapped to another grade or subject", async () => {
    const csv = (await readFile("public/panduan-impor-materi.csv", "utf8"))
      .replace(',"matematika","4","1",', ',"ipas","5","1",');
    const result = await parseLearningPostImportFile(
      new File([csv], "salah-mapel.csv", { type: "text/csv" }),
      [reference],
    );
    expect(result.rows).toHaveLength(0);
    expect(result.errors[0]?.message).toContain("Kelas atau mapel");
  });

  it("rejects unsupported or oversized upload files before parsing", async () => {
    await expect(parseLearningPostImportFile(
      new File(["irrelevant"], "materi.txt"), [reference],
    )).rejects.toThrow("Format belum didukung");
    await expect(parseLearningPostImportFile(
      new File([new Uint8Array(8 * 1024 * 1024 + 1)], "besar.csv"), [reference],
    )).rejects.toThrow("lebih kecil dari 8 MB");
  });
});
