import { describe, expect, it } from "vitest";
import {
  buildAchievementReport,
  summarizeAchievement,
  type AchievementAttempt,
} from "@/lib/game/achievement";

function attempt(
  objectiveId: string,
  difficulty: 1 | 2 | 3 | 4 | 5,
  isCorrect: boolean
): AchievementAttempt {
  return { objectiveId, difficulty, isCorrect };
}

describe("laporan capaian", () => {
  it("tujuan yang belum dikerjakan tidak muncul sama sekali", () => {
    // "Belum diukur" berbeda dari "belum dikuasai". Menyamakan keduanya akan
    // menyesatkan guru.
    const report = buildAchievementReport([attempt("mtk-4-pecahan", 1, true)]);
    expect(report.length).toBe(1);
    expect(report[0]!.objectiveId).toBe("mtk-4-pecahan");
  });

  it("menghitung ketepatan per tujuan", () => {
    const report = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, false),
      attempt("a", 2, true),
      attempt("a", 2, true),
    ]);
    expect(report[0]!.total).toBe(4);
    expect(report[0]!.correct).toBe(3);
    expect(report[0]!.accuracy).toBeCloseTo(0.75);
  });

  it("membedakan penguasaan tingkat mudah dan tingkat sulit", () => {
    // Inilah gunanya mencatat tingkat: benar semua di soal mudah tidak berarti
    // anak siap diberi soal sulit.
    const report = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, true),
      attempt("a", 3, false),
      attempt("a", 3, false),
    ]);
    const r = report[0]!;
    expect(r.highestMastered).toBe(1);
    expect(r.needsPractice).toBe(3);
  });

  it("satu jawaban benar belum cukup disebut menguasai", () => {
    // Satu soal benar bisa saja kebetulan.
    const report = buildAchievementReport([attempt("a", 5, true)]);
    expect(report[0]!.highestMastered).toBeNull();
  });

  it("memilih tingkat terendah yang perlu dilatih lebih dahulu", () => {
    // Memperbaiki dasar lebih berguna daripada melompat ke soal sulit.
    const report = buildAchievementReport([
      attempt("a", 1, false),
      attempt("a", 1, false),
      attempt("a", 4, false),
      attempt("a", 4, false),
    ]);
    expect(report[0]!.needsPractice).toBe(1);
  });

  it("menandai bukti yang belum cukup", () => {
    const kurang = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, true),
    ]);
    expect(kurang[0]!.sufficientEvidence).toBe(false);

    const cukup = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, true),
      attempt("a", 2, true),
      attempt("a", 2, true),
    ]);
    expect(cukup[0]!.sufficientEvidence).toBe(true);
  });

  it("mengurutkan dari yang paling perlu perhatian", () => {
    const report = buildAchievementReport([
      attempt("kuat", 1, true),
      attempt("kuat", 1, true),
      attempt("lemah", 1, false),
      attempt("lemah", 1, false),
    ]);
    expect(report[0]!.objectiveId).toBe("lemah");
  });

  it("tidak mengubah larik masukan", () => {
    const input = [attempt("a", 1, true), attempt("b", 1, false)];
    const copy = [...input];
    buildAchievementReport(input);
    expect(input).toEqual(copy);
  });
});

describe("ringkasan capaian", () => {
  it("tidak menyebut tujuan dikuasai bila buktinya belum cukup", () => {
    // Dua soal benar semua tidak boleh berubah menjadi klaim "sudah dikuasai".
    const report = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, true),
    ]);
    const ringkas = summarizeAchievement(report);
    expect(ringkas.objectivesMastered).toBe(0);
  });

  it("menyebut tujuan dikuasai bila seluruh tingkat sudah tuntas", () => {
    const report = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, true),
      attempt("a", 2, true),
      attempt("a", 2, true),
    ]);
    const ringkas = summarizeAchievement(report);
    expect(ringkas.objectivesMastered).toBe(1);
    expect(ringkas.accuracy).toBe(1);
  });

  it("menghitung ketepatan keseluruhan", () => {
    const report = buildAchievementReport([
      attempt("a", 1, true),
      attempt("a", 1, false),
      attempt("a", 1, true),
      attempt("a", 1, false),
    ]);
    expect(summarizeAchievement(report).accuracy).toBeCloseTo(0.5);
  });

  it("menangani laporan kosong tanpa membagi nol", () => {
    const ringkas = summarizeAchievement([]);
    expect(ringkas.accuracy).toBe(0);
    expect(ringkas.totalAttempts).toBe(0);
    expect(Number.isNaN(ringkas.accuracy)).toBe(false);
  });
});
