import { describe, expect, it } from "vitest";
import {
  buildCompetencyProgress,
  deriveMasteryState,
  masteryStateLabel,
  type CompetencyEvidence,
} from "@/lib/learning/competency";

function makeEvidence(input: {
  count: number;
  correct?: number;
  sessions?: number;
  levels?: number;
  objectiveId?: string;
}): CompetencyEvidence[] {
  const count = input.count;
  const correct = input.correct ?? count;
  const sessions = input.sessions ?? 1;
  const levels = input.levels ?? 1;

  return Array.from({ length: count }, (_, index) => ({
    objectiveId: input.objectiveId ?? "mtk-4-pecahan",
    sessionId: `${input.objectiveId ?? "mtk-4-pecahan"}-session-${index % sessions}`,
    questionId: `${input.objectiveId ?? "mtk-4-pecahan"}-question-${index}`,
    difficulty: (index % levels) + 1,
    isCorrect: index < correct,
    grade: 4,
    subjectId: "matematika",
  }));
}

describe("evaluasi kompetensi", () => {
  it("tidak membuat kompetensi dari bukti kosong", () => {
    expect(buildCompetencyProgress([])).toEqual([]);
    expect(
      deriveMasteryState({
        total: 0,
        sessions: 0,
        difficultyLevels: 0,
        accuracy: 0,
      })
    ).toBe("NOT_STARTED");
  });

  it("menetapkan LEARNING saat jumlah bukti belum cukup", () => {
    const [progress] = buildCompetencyProgress(makeEvidence({ count: 3 }));
    expect(progress?.state).toBe("LEARNING");
  });

  it("menetapkan DEVELOPING setelah empat bukti bila mastery belum terbukti", () => {
    const [progress] = buildCompetencyProgress(
      makeEvidence({ count: 4, correct: 3, sessions: 2, levels: 2 })
    );
    expect(progress?.state).toBe("DEVELOPING");
  });

  it("menetapkan PROFICIENT dari bukti lintas sesi dan tingkat", () => {
    const [progress] = buildCompetencyProgress(
      makeEvidence({ count: 8, correct: 6, sessions: 2, levels: 2 })
    );
    expect(progress?.accuracy).toBe(0.75);
    expect(progress?.state).toBe("PROFICIENT");
  });

  it("menetapkan ADVANCED hanya dengan bukti lebih kuat", () => {
    const [progress] = buildCompetencyProgress(
      makeEvidence({ count: 10, correct: 9, sessions: 3, levels: 3 })
    );
    expect(progress?.state).toBe("ADVANCED");
  });

  it("tidak menaikkan state hanya dari akurasi tinggi tanpa variasi bukti", () => {
    const [progress] = buildCompetencyProgress(
      makeEvidence({ count: 10, correct: 10, sessions: 1, levels: 1 })
    );
    expect(progress?.state).toBe("DEVELOPING");
  });

  it("menghitung jawaban unik sekali per pasangan sesi dan soal", () => {
    const item = makeEvidence({ count: 1 })[0]!;
    const [progress] = buildCompetencyProgress([item, item]);
    expect(progress?.totalEvidence).toBe(1);
  });

  it("mengabaikan evidence dengan grade atau tingkat kesulitan tidak valid", () => {
    const valid = makeEvidence({ count: 1 })[0]!;
    const [progress] = buildCompetencyProgress([
      valid,
      { ...valid, questionId: "bad-grade", grade: 10 },
      { ...valid, questionId: "bad-difficulty", difficulty: 8 },
    ]);
    expect(progress?.totalEvidence).toBe(1);
  });

  it("memisahkan tujuan belajar saat membuat laporan", () => {
    const evidence = [
      ...makeEvidence({ count: 4, objectiveId: "a" }),
      ...makeEvidence({ count: 2, objectiveId: "b" }),
    ];
    expect(buildCompetencyProgress(evidence).map((item) => item.objectiveId)).toEqual([
      "a",
      "b",
    ]);
  });

  it("memakai label antarmuka yang dapat dipahami siswa", () => {
    expect(masteryStateLabel("NOT_STARTED")).toBe("Belum dimulai");
    expect(masteryStateLabel("LEARNING")).toBe("Sedang dipelajari");
    expect(masteryStateLabel("DEVELOPING")).toBe("Berkembang");
    expect(masteryStateLabel("PROFICIENT")).toBe("Cakap");
    expect(masteryStateLabel("ADVANCED")).toBe("Mahir");
  });
});
