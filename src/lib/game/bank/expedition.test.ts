import { describe, expect, it } from "vitest";
import { EXPEDITION_STOPS } from "@/lib/expedition/itinerary";
import { selectQuestionPool } from "@/lib/game/question-pool.server";
import {
  EXPEDITION_BANK_ENTRIES,
  EXPEDITION_OBJECTIVES,
  EXPEDITION_QUESTIONS,
} from "./expedition.server";
import { OBJECTIVE_DESCRIPTIONS } from "../objectives";

describe("bank soal ekspedisi", () => {
  it("memiliki lima soal khusus untuk setiap pos dan jenjang 4-9", () => {
    expect(EXPEDITION_BANK_ENTRIES).toHaveLength(24 * 6 * 5);

    for (let grade = 4; grade <= 9; grade += 1) {
      const prompts = EXPEDITION_BANK_ENTRIES.filter(
        ({ question }) => question.grade === grade
      ).map(({ question }) => question.prompt);
      expect(new Set(prompts).size, `prompt kelas ${grade}`).toBe(24 * 5);
    }

    for (const stop of EXPEDITION_STOPS) {
      for (let grade = 4; grade <= 9; grade += 1) {
        const questions = EXPEDITION_BANK_ENTRIES.filter(
          ({ question }) =>
            question.contextRef === `expedition-${stop.id}` &&
            question.grade === grade
        );
        expect(questions, `${stop.id}, kelas ${grade}`).toHaveLength(5);
        expect(
          new Set(questions.map(({ question }) => question.prompt)).size
        ).toBe(5);
      }
    }
  });

  it("memberi progresi prompt khusus Sabang untuk tiap jenjang", () => {
    for (let itemIndex = 1; itemIndex <= 5; itemIndex += 1) {
      const prompts = Array.from({ length: 6 }, (_, offset) => {
        const grade = offset + 4;
        return EXPEDITION_BANK_ENTRIES.find(({ question }) =>
          question.id === `expedition-sabang-g${grade}-${itemIndex}`
        )?.question.prompt;
      });
      expect(prompts.every(Boolean), `butir Sabang ${itemIndex}`).toBe(true);
      expect(new Set(prompts).size, `butir Sabang ${itemIndex} lintas kelas`).toBe(6);
    }
  });

  it("memberi progresi prompt Banda Aceh per jenjang dengan sumber faktual tercatat", () => {
    const bandaAceh = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
      question.contextRef === "expedition-banda-aceh"
    );
    expect(bandaAceh).toHaveLength(30);

    for (let itemIndex = 1; itemIndex <= 5; itemIndex += 1) {
      const prompts = Array.from({ length: 6 }, (_, offset) => {
        const grade = offset + 4;
        return bandaAceh.find(({ question }) =>
          question.id === `expedition-banda-aceh-g${grade}-${itemIndex}`
        )?.question.prompt;
      });
      expect(prompts.every(Boolean), `butir Banda Aceh ${itemIndex}`).toBe(true);
      expect(new Set(prompts).size, `butir Banda Aceh ${itemIndex} lintas kelas`).toBe(6);
    }

    for (const { question } of bandaAceh) {
      expect(question.editorialReview?.status).toBe("pending_review");
      expect(question.editorialReview?.sourceReference).toMatch(/^https:\/\//);
      expect(question.editorialReview?.reviewerId).toBeUndefined();
      expect(question.editorialReview?.reviewedAt).toBeUndefined();
    }
  });

  it("menjaga pertanyaan kelas 9 Sabang dan Banda Aceh tetap langsung dan memakai rujukan yang tersedia", () => {
    for (const stopId of ["sabang", "banda-aceh"] as const) {
      const questions = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
        question.contextRef === `expedition-${stopId}` && question.grade === 9
      );
      expect(questions, stopId).toHaveLength(5);
      for (const { question } of questions) {
        expect(question.prompt, question.id).not.toContain("jawaban draf");
        expect(question.prompt, question.id).not.toContain("klaim draf");
        expect(question.editorialReview?.sourceReference, question.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("membawa rujukan HTTPS yang dapat dibuka siswa pada setiap soal ekspedisi", () => {
    expect(EXPEDITION_QUESTIONS).toHaveLength(24 * 6 * 5);
    for (const question of EXPEDITION_QUESTIONS) {
      expect(question.sourceUrl, question.id).toMatch(/^https:\/\//);
    }
  });

  it("menjaga pertanyaan, petunjuk, dan pembahasan tetap konsisten untuk semua jenjang pos lain", () => {
    for (const stop of EXPEDITION_STOPS.filter(
      ({ id }) => id !== "sabang" && id !== "banda-aceh"
    )) {
      for (let itemIndex = 1; itemIndex <= 5; itemIndex += 1) {
        const entries = Array.from({ length: 6 }, (_, offset) => {
          const grade = offset + 4;
          return EXPEDITION_BANK_ENTRIES.find(({ question }) =>
            question.id === `expedition-${stop.id}-g${grade}-${itemIndex}`
          );
        });
        expect(entries.every(Boolean), `${stop.id}, butir ${itemIndex}`).toBe(true);
        expect(
          new Set(entries.map((entry) => entry?.question.prompt)).size,
          `${stop.id}, butir ${itemIndex} lintas kelas`
        ).toBe(1);

        for (const entry of entries) {
          expect(entry?.question.explanation.trim().length).toBeGreaterThanOrEqual(12);
          expect(entry?.question.hint.trim().length).toBeGreaterThanOrEqual(10);
          expect(entry?.question.editorialReview?.status).toBe("pending_review");
          expect(entry?.question.editorialReview?.sourceReference).toMatch(/^https:\/\//);
        }
      }
    }
  });

  it("tidak meminta siswa memeriksa bahan bukti yang tidak ditampilkan", () => {
    const posLain = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
      question.contextRef?.startsWith("expedition-") &&
      question.contextRef !== "expedition-sabang" &&
      question.contextRef !== "expedition-banda-aceh"
    );
    const unsupportedTaskPhrases = [
      "kartu fakta:",
      "lengkapi kartu perjalanan",
      "mengelompokkan data wilayah",
      "memeriksa peta dan catatan perjalanan",
      "gunakan sumber rujukan pos",
      "periksa informasi pada sumber rujukan pos",
      "editor menguji klaim",
      "jawaban draf",
    ];
    for (const { question } of posLain) {
      for (const phrase of unsupportedTaskPhrases) {
        expect(question.prompt.toLowerCase(), `${question.id}: ${phrase}`).not.toContain(phrase);
        expect(question.explanation.toLowerCase(), `${question.id}: ${phrase}`).not.toContain(phrase);
      }
    }
  });

  it("menampilkan pertanyaan Palembang secara langsung dengan pembahasan yang menjawabnya", () => {
    const entry = EXPEDITION_BANK_ENTRIES.find(({ question }) =>
      question.id === "expedition-palembang-g9-2"
    );
    expect(entry?.question.prompt).toBe(
      "Pos Palembang: Sungai besar yang membelah Palembang adalah Sungai ..."
    );
    expect(entry?.question.explanation).toContain("Sungai Musi");
    expect(entry?.question.hint).toContain("Selat Bangka");
  });

  it("memetakan soal ke mapel dan tujuan pembelajaran sesuai jenjang", () => {
    for (const { question } of EXPEDITION_BANK_ENTRIES) {
      expect(question.subjectId).toBe(question.grade <= 6 ? "ipas" : "ips");
      expect(question.objectiveId).toBe(
        `expedition-${question.grade}-jelajah-wilayah`
      );
    }
    expect(EXPEDITION_OBJECTIVES).toHaveLength(6);
    for (const objective of EXPEDITION_OBJECTIVES) {
      expect(OBJECTIVE_DESCRIPTIONS[objective.id]).toBe(objective.description);
    }
  });

  it("mencatat rujukan faktual untuk pos Sabang tanpa menandainya telah direview", () => {
    const sabang = EXPEDITION_BANK_ENTRIES.filter(({ question }) =>
      question.contextRef === "expedition-sabang"
    );
    expect(sabang).toHaveLength(30);
    for (const { question } of sabang) {
      expect(question.editorialReview?.status).toBe("pending_review");
      expect(question.editorialReview?.sourceReference).toMatch(/^https:\/\//);
      expect(question.editorialReview?.reviewerId).toBeUndefined();
      expect(question.editorialReview?.reviewedAt).toBeUndefined();
    }
  });

  it("menjaga opsi dan kunci tetap cocok serta pembahasan tersedia", () => {
    const ids = EXPEDITION_BANK_ENTRIES.map(({ question }) => question.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const { question, key } of EXPEDITION_BANK_ENTRIES) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map((option) => option.text)).size).toBe(4);
      expect(
        question.options.filter((option) => option.id === key.correctOptionId)
      ).toHaveLength(1);
      expect(question.explanation.trim().length).toBeGreaterThanOrEqual(12);
      expect(question.hint.trim().length).toBeGreaterThanOrEqual(10);
    }
  });

  it("memastikan kunci soal Kilometer Nol Sabang kelas 4 adalah titik acuan paling barat", () => {
    const entry = EXPEDITION_BANK_ENTRIES.find(
      ({ question }) => question.id === "expedition-sabang-g4-3"
    );

    expect(entry).toBeDefined();
    const correctOption = entry?.question.options.find(
      ({ id }) => id === entry.key.correctOptionId
    );
    expect(correctOption?.text).toBe("titik acuan paling barat Indonesia");
  });

  it("memisahkan soal pos dari latihan bebas", () => {
    const practice = selectQuestionPool([], { grade: 4, subjectId: "ipas" });
    expect(practice.some((question) => question.contextRef?.startsWith("expedition-"))).toBe(false);

    const sabang = selectQuestionPool([], {
      grade: 4,
      subjectId: "ipas",
      expeditionStopId: "sabang",
    });
    expect(sabang).toHaveLength(5);
    expect(sabang.every((question) => question.contextRef === "expedition-sabang")).toBe(true);
  });
});
