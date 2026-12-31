import { describe, expect, it } from "vitest";
import { SUBJECTS } from "@/lib/curriculum/framework";
import {
  getSubjectLearningGuide,
  hasLearningGuide,
} from "@/lib/game/subject-learning-guide";

describe("panduan belajar mata pelajaran", () => {
  it("mencakup semua mata pelajaran kurikulum", () => {
    for (const subject of SUBJECTS) {
      expect(hasLearningGuide(subject.id), subject.id).toBe(true);
      const guide = getSubjectLearningGuide(subject.id, 5);
      expect(guide?.title, subject.id).toBeTruthy();
      expect(guide?.description, subject.id).toBeTruthy();
      expect(guide?.steps, subject.id).toHaveLength(3);
    }
  });

  it("mengubah deskripsi dan langkah sesuai jalur kelas", () => {
    for (const subject of SUBJECTS) {
      const sdGuide = getSubjectLearningGuide(subject.id, 4);
      const smpGuide = getSubjectLearningGuide(subject.id, 9);

      expect(sdGuide?.pathway, subject.id).toBe("sd");
      expect(smpGuide?.pathway, subject.id).toBe("smp");
      expect(sdGuide?.description, subject.id).not.toBe(smpGuide?.description);
      expect(sdGuide?.steps, subject.id).not.toEqual(smpGuide?.steps);
    }
  });

  it("tidak meminta siswa memakai peta atau sumber yang tidak tersedia di soal", () => {
    for (const subject of SUBJECTS) {
      const guide = getSubjectLearningGuide(subject.id, 9);
      const visibleInstructions = `${guide?.description} ${guide?.steps.join(" ")}`.toLowerCase();

      expect(visibleInstructions, subject.id).not.toContain("sumber rujukan");
      expect(visibleInstructions, subject.id).not.toContain("baca peta");
    }
  });

  it("menyediakan jalur campuran yang berbeda dan berjenjang", () => {
    const sdGuide = getSubjectLearningGuide(undefined, 6);
    const smpGuide = getSubjectLearningGuide(undefined, 7);

    expect(sdGuide?.title).toBe("Jelajah lintas pelajaran");
    expect(sdGuide?.description).not.toBe(smpGuide?.description);
    expect(sdGuide?.steps).toHaveLength(3);
    expect(smpGuide?.steps).toHaveLength(3);
  });

  it("tidak mengarang panduan untuk id mata pelajaran yang tidak dikenal", () => {
    expect(getSubjectLearningGuide("mapel-tidak-ada", 6)).toBeNull();
    expect(getSubjectLearningGuide("__proto__", 6)).toBeNull();
    expect(hasLearningGuide("mapel-tidak-ada")).toBe(false);
    expect(hasLearningGuide("__proto__")).toBe(false);
  });
});
