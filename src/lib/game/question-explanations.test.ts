import { describe, expect, it } from "vitest";
import {
  BUILT_IN_EXPLANATIONS,
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  findCorrectAnswerText,
} from "@/lib/game/question-pool.server";
import { isAnswerCorrect, isAnswerTextCorrect } from "@/lib/game/scoring";
import { BANK_ENTRIES, SOURCES } from "@/lib/game/bank/catalog.server";

describe("pembahasan bank soal", () => {
  it("setiap sumber mapel mendaftarkan soal, kunci, dan pembahasan bersama", () => {
    for (const source of SOURCES) {
      expect(
        source.questions.map((question) => question.id),
        `${source.subjectId}: daftar soal berbeda dari entri berkunci`
      ).toEqual(source.entries.map((entry) => entry.question.id));
      for (const entry of source.entries) {
        expect(findAnswerKey(entry.question.id), `${entry.question.id}: kunci`).toEqual(entry.key);
        expect(BUILT_IN_EXPLANATIONS[entry.question.id], `${entry.question.id}: pembahasan`).toEqual({
          explanation: entry.question.explanation,
          hint: entry.question.hint,
        });
      }
    }
    expect(BANK_ENTRIES.length).toBeGreaterThan(0);
  });

  it("id soal unik di seluruh bank bawaan", () => {
    const ids = BUILT_IN_QUESTIONS.map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("setiap soal bawaan memiliki pembahasan yang cukup untuk mengajar", () => {
    const missing = BUILT_IN_QUESTIONS.filter((question) => {
      const explanation = BUILT_IN_EXPLANATIONS[question.id]?.explanation.trim();
      return !explanation || explanation.length < 12;
    }).map((question) => question.id);

    expect(missing).toEqual([]);
  });

  it("setiap soal bawaan dapat menampilkan teks jawaban yang benar", () => {
    const missing = BUILT_IN_QUESTIONS.filter(
      (question) => !findCorrectAnswerText(question.id)?.trim()
    ).map((question) => question.id);

    expect(missing).toEqual([]);
  });

  it("kunci setiap soal cocok dengan tepat satu jawaban yang ditampilkan", () => {
    const invalid: string[] = [];

    for (const question of BUILT_IN_QUESTIONS) {
      const key = findAnswerKey(question.id);
      if (!key) {
        invalid.push(`${question.id}: kunci tidak ditemukan`);
        continue;
      }

      if (question.type === "short_answer") {
        const accepted = key.acceptedAnswers ?? [];
        if (accepted.length === 0 || !accepted.every((answer) =>
          isAnswerCorrect(question, key, answer)
        )) {
          invalid.push(`${question.id}: jawaban isian tidak cocok dengan kunci`);
        }
        continue;
      }

      const correctOptions = question.options.filter((option) =>
        isAnswerCorrect(question, key, option.id)
      );
      if (correctOptions.length !== 1) {
        invalid.push(
          `${question.id}: ${correctOptions.length} opsi dinilai benar (harus tepat satu)`
        );
      }
    }

    expect(invalid).toEqual([]);
  });

  it("kunci benar/salah tidak bertentangan dengan pembahasannya", () => {
    const contradictory: string[] = [];
    for (const question of BUILT_IN_QUESTIONS) {
      if (question.type !== "true_false") continue;
      const explanation = BUILT_IN_EXPLANATIONS[question.id]?.explanation ?? "";
      const claim = explanation.match(/Pernyataan itu (benar|salah)/i)?.[1]?.toLowerCase();
      const key = findAnswerKey(question.id);
      const answer = question.options.find((option) => option.id === key?.correctOptionId)?.text;
      if (claim && ((answer === "Benar") !== (claim === "benar"))) {
        contradictory.push(question.id);
      }
    }
    expect(contradictory).toEqual([]);
  });

  it("soal empat sudut siku-siku sesuai sifat bangunnya", () => {
    const invalid: string[] = [];
    for (const question of BUILT_IN_QUESTIONS) {
      if (!question.id.startsWith("mtk4-bangun-sifat-") || !question.prompt.includes("empat sudut siku-siku")) continue;
      const nama = question.prompt.split(" ")[0]!.toLowerCase();
      const seharusnyaBenar = nama === "persegi";
      const key = findAnswerKey(question.id);
      const jawaban = question.options.find((option) => option.id === key?.correctOptionId)?.text;
      const menyatakanBenar = !question.prompt.includes("tidak memiliki empat sudut siku-siku.");
      const hasilBenar = menyatakanBenar === seharusnyaBenar;
      if ((jawaban === "Benar") !== hasilBenar) invalid.push(question.id);
    }
    expect(invalid).toEqual([]);
  });

  it("menilai teks opsi benar meski ID atau urutan opsi berbeda", () => {
    const question = BUILT_IN_QUESTIONS.find(
      (item) => item.prompt === "2 + 7 × 5 = ?"
    );
    expect(question).toBeDefined();
    expect(
      isAnswerTextCorrect(question!, findAnswerKey(question!.id), "37")
    ).toBe(true);
  });
});
