import { describe, expect, it } from "vitest";
import { isSubjectValidForGrade } from "@/lib/curriculum/framework";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { SEED_QUESTIONS } from "@/lib/game/content";
import type { SubjectId } from "@/lib/curriculum/framework";

describe("integritas bank soal", () => {
  it("tidak ada id soal yang duplikat", () => {
    const ids = SEED_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("setiap soal memiliki kunci jawaban", () => {
    const keyIds = new Set(ANSWER_KEYS.map((k) => k.questionId));

    for (const question of SEED_QUESTIONS) {
      expect(keyIds.has(question.id)).toBe(true);
    }
  });

  it("tidak ada kunci jawaban yatim (tanpa soal)", () => {
    const questionIds = new Set(SEED_QUESTIONS.map((q) => q.id));

    for (const key of ANSWER_KEYS) {
      expect(questionIds.has(key.questionId)).toBe(true);
    }
  });

  it("setiap soal memiliki prompt yang tidak kosong", () => {
    for (const question of SEED_QUESTIONS) {
      expect(question.prompt.trim().length).toBeGreaterThan(0);
    }
  });

  it("setiap soal memetakan ke tujuan pembelajaran", () => {
    for (const question of SEED_QUESTIONS) {
      expect(question.objectiveId.trim().length).toBeGreaterThan(0);
    }
  });

  it("setiap soal pilihan ganda punya minimal dua opsi", () => {
    for (const question of SEED_QUESTIONS) {
      if (question.type === "multiple_choice") {
        expect(question.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("tidak ada id opsi yang duplikat dalam satu soal", () => {
    for (const question of SEED_QUESTIONS) {
      const ids = question.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("KEPATUHAN KURIKULUM: setiap soal sah untuk jenjangnya", () => {
  it("setiap soal dipetakan ke mata pelajaran yang sah untuk kelasnya", () => {
    // Ini gerbang utama: mencegah soal "IPAS kelas 8" atau mata pelajaran
    // SMA bocor ke jenjang SD.
    for (const question of SEED_QUESTIONS) {
      const valid = isSubjectValidForGrade(
        question.subjectId as SubjectId,
        question.grade
      );

      expect(
        valid,
        `Soal ${question.id}: "${question.subjectId}" tidak sah untuk kelas ${question.grade}`
      ).toBe(true);
    }
  });

  it("tidak ada soal IPAS di jenjang SMP", () => {
    // IPAS hanya berlaku di SD (kelas 3-6). Di SMP, IPA dan IPS dipisah.
    const ipasSmp = SEED_QUESTIONS.filter(
      (q) => q.subjectId === "ipas" && q.grade >= 7
    );
    expect(ipasSmp).toEqual([]);
  });

  it("tidak ada soal IPA atau IPS di jenjang SD", () => {
    const ipaIpsSd = SEED_QUESTIONS.filter(
      (q) => (q.subjectId === "ipa" || q.subjectId === "ips") && q.grade <= 6
    );
    expect(ipaIpsSd).toEqual([]);
  });

  it("seluruh soal berada dalam rentang kelas yang didukung platform", () => {
    for (const question of SEED_QUESTIONS) {
      expect([4, 5, 6, 7, 8, 9]).toContain(question.grade);
    }
  });
});

describe("KEPATUHAN KURIKULUM: kunci jawaban sah", () => {
  it("kunci pilihan ganda menunjuk opsi yang benar-benar ada", () => {
    for (const key of ANSWER_KEYS) {
      if (key.correctOptionId === null) continue;

      const question = SEED_QUESTIONS.find((q) => q.id === key.questionId);
      expect(question).toBeDefined();

      const optionIds = question?.options.map((o) => o.id) ?? [];
      expect(
        optionIds,
        `Kunci ${key.questionId} menunjuk opsi "${key.correctOptionId}" yang tidak ada`
      ).toContain(key.correctOptionId);
    }
  });

  it("soal pilihan ganda selalu punya correctOptionId", () => {
    for (const question of SEED_QUESTIONS) {
      if (question.type !== "multiple_choice") continue;

      const key = ANSWER_KEYS.find((k) => k.questionId === question.id);
      expect(key?.correctOptionId).not.toBeNull();
    }
  });

  it("soal isian punya daftar jawaban yang diterima dan tidak kosong", () => {
    for (const question of SEED_QUESTIONS) {
      if (question.type !== "short_answer") continue;

      const key = ANSWER_KEYS.find((k) => k.questionId === question.id);
      expect(key?.acceptedAnswers).toBeDefined();
      expect(key?.acceptedAnswers?.length).toBeGreaterThan(0);
    }
  });

  it("soal true_false hanya punya opsi Benar/Salah", () => {
    for (const question of SEED_QUESTIONS) {
      if (question.type !== "true_false") continue;
      expect(question.options).toHaveLength(2);
    }
  });
});

describe("konten Nusantara", () => {
  it("memuat soal dengan konteks Nusantara yang dapat dirujuk", () => {
    const withContext = SEED_QUESTIONS.filter((q) => q.contextRef);
    expect(withContext.length).toBeGreaterThan(0);
  });

  it("setiap contextRef memakai penamaan yang konsisten", () => {
    for (const question of SEED_QUESTIONS) {
      if (!question.contextRef) continue;
      // Format: <kategori>-<slug>, mis. "species-komodo".
      expect(question.contextRef).toMatch(/^[a-z]+-[a-z0-9-]+$/);
    }
  });

  it("memuat soal yang menyentuh kekayaan Nusantara, bukan hanya materi umum", () => {
    const nusantaraTopics = SEED_QUESTIONS.filter(
      (q) =>
        q.contextRef?.startsWith("species-") ||
        q.contextRef?.startsWith("cultural-") ||
        q.contextRef?.startsWith("historical-")
    );
    expect(nusantaraTopics.length).toBeGreaterThanOrEqual(3);
  });
});

describe("cakupan mata pelajaran", () => {
  it("mencakup seluruh mata pelajaran inti yang ada di domain", () => {
    const subjects = new Set(SEED_QUESTIONS.map((q) => q.subjectId));
    expect(subjects).toContain("matematika");
    expect(subjects).toContain("bahasa-indonesia");
    expect(subjects).toContain("bahasa-inggris");
  });

  it("mencakup jenjang SD dan SMP", () => {
    const grades = new Set(SEED_QUESTIONS.map((q) => q.grade));
    const hasSd = [...grades].some((g) => g <= 6);
    const hasSmp = [...grades].some((g) => g >= 7);

    expect(hasSd).toBe(true);
    expect(hasSmp).toBe(true);
  });

  it("setiap mata pelajaran punya minimal dua soal agar sesi tidak kosong", () => {
    const counts = new Map<string, number>();
    for (const question of SEED_QUESTIONS) {
      counts.set(question.subjectId, (counts.get(question.subjectId) ?? 0) + 1);
    }

    for (const [subject, count] of counts) {
      expect(count, `Mata pelajaran ${subject} hanya punya ${count} soal`).toBeGreaterThanOrEqual(2);
    }
  });
});
