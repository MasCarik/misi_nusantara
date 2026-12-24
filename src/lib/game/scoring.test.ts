import { describe, expect, it } from "vitest";
import {
  basePointsForDifficulty,
  buildFeedback,
  calculateXp,
  isAnswerCorrect,
  MODE_CONFIGS,
  normalizeAnswer,
  scoreSession,
} from "@/lib/game/scoring";
import type { AnswerKey, Question, SubmittedAnswer } from "@/lib/game/types";

function mcQuestion(
  id: string,
  difficulty: Question["difficulty"] = 3
): Question {
  return {
    id,
    type: "multiple_choice",
    difficulty,
    prompt: "Ibu kota Indonesia adalah?",
    options: [
      { id: "a", text: "Jakarta" },
      { id: "b", text: "Bandung" },
      { id: "c", text: "Surabaya" },
    ],
    objectiveId: "obj-1",
    subjectId: "ips",
    grade: 7,
  };
}

const KEY_A: AnswerKey = { questionId: "q1", correctOptionId: "a" };

describe("normalizeAnswer", () => {
  it("mengabaikan kapitalisasi dan spasi berlebih", () => {
    expect(normalizeAnswer("  JAKARTA ")).toBe("jakarta");
    expect(normalizeAnswer("jakarta")).toBe("jakarta");
  });

  it("menghapus tanda baca di tepi", () => {
    expect(normalizeAnswer("Jakarta.")).toBe("jakarta");
    expect(normalizeAnswer('"Jakarta!"')).toBe("jakarta");
  });

  it("mempertahankan tanda baca di tengah", () => {
    expect(normalizeAnswer("DKI Jakarta")).toBe("dki jakarta");
  });

  it("menangani string kosong", () => {
    expect(normalizeAnswer("")).toBe("");
    expect(normalizeAnswer("   ")).toBe("");
  });
});

describe("isAnswerCorrect", () => {
  it("menilai benar untuk pilihan ganda yang tepat", () => {
    expect(isAnswerCorrect(mcQuestion("q1"), KEY_A, "a")).toBe(true);
  });

  it("menilai salah untuk pilihan ganda yang keliru", () => {
    expect(isAnswerCorrect(mcQuestion("q1"), KEY_A, "b")).toBe(false);
  });

  it("menilai salah bila kunci tidak tersedia, bukan melempar", () => {
    expect(isAnswerCorrect(mcQuestion("q1"), undefined, "a")).toBe(false);
  });

  it("menilai salah bila kunci pilihan ganda null", () => {
    const nullKey: AnswerKey = { questionId: "q1", correctOptionId: null };
    expect(isAnswerCorrect(mcQuestion("q1"), nullKey, "a")).toBe(false);
  });

  it("menerima varian ejaan untuk jawaban isian", () => {
    const shortQuestion: Question = {
      ...mcQuestion("q2"),
      type: "short_answer",
      options: [],
    };
    const key: AnswerKey = {
      questionId: "q2",
      correctOptionId: null,
      acceptedAnswers: ["Jakarta", "DKI Jakarta"],
    };

    expect(isAnswerCorrect(shortQuestion, key, "jakarta")).toBe(true);
    expect(isAnswerCorrect(shortQuestion, key, "  JAKARTA. ")).toBe(true);
    expect(isAnswerCorrect(shortQuestion, key, "dki jakarta")).toBe(true);
    expect(isAnswerCorrect(shortQuestion, key, "bandung")).toBe(false);
  });

  it("menilai salah bila daftar jawaban yang diterima kosong", () => {
    const shortQuestion: Question = {
      ...mcQuestion("q2"),
      type: "short_answer",
      options: [],
    };
    const key: AnswerKey = {
      questionId: "q2",
      correctOptionId: null,
      acceptedAnswers: [],
    };
    expect(isAnswerCorrect(shortQuestion, key, "jakarta")).toBe(false);
  });
});

describe("KEAMANAN: umpan balik tidak boleh membocorkan kunci jawaban", () => {
  it("umpan balik jawaban salah tidak menyebut teks opsi yang benar", () => {
    const question = mcQuestion("q1");
    const feedback = buildFeedback(question, false);

    // Teks jawaban benar ("Jakarta") tidak boleh muncul dalam umpan balik.
    expect(feedback).not.toContain("Jakarta");
  });

  it("umpan balik tidak memakai frasa yang mengungkap kunci", () => {
    const question = mcQuestion("q1");
    const feedback = buildFeedback(question, false).toLowerCase();

    expect(feedback).not.toContain("jawaban yang benar");
    expect(feedback).not.toContain("jawabannya adalah");
    expect(feedback).not.toContain("seharusnya");
  });

  it("umpan balik tidak mengembalikan id opsi sebagai penanda kunci", () => {
    const question = mcQuestion("q1");
    const feedback = buildFeedback(question, false);

    // Id opsi ("a") tidak boleh muncul sebagai token tersendiri. Pencocokan
    // dilakukan per-kata karena huruf "a" lazim muncul di kata Indonesia.
    const tokens = feedback.toLowerCase().split(/\s+/);
    expect(tokens).not.toContain("a");
    expect(tokens).not.toContain("b");
    expect(tokens).not.toContain("c");
  });

  it("umpan balik tidak membocorkan kunci untuk semua tipe soal", () => {
    const types: Question["type"][] = [
      "multiple_choice",
      "true_false",
      "short_answer",
    ];

    for (const type of types) {
      const question: Question = { ...mcQuestion("q1"), type, options: [] };
      const feedback = buildFeedback(question, false);
      expect(feedback).not.toContain("Jakarta");
      expect(feedback.length).toBeGreaterThan(0);
    }
  });

  it("umpan balik jawaban benar bersifat memotivasi, bukan sekadar 'benar'", () => {
    const feedback = buildFeedback(mcQuestion("q1"), true);
    expect(feedback.length).toBeGreaterThan(0);
    expect(feedback).not.toContain("Jakarta");
  });
});

describe("scoreSession", () => {
  const questions = [mcQuestion("q1", 1), mcQuestion("q2", 3)];
  const keys: AnswerKey[] = [
    { questionId: "q1", correctOptionId: "a" },
    { questionId: "q2", correctOptionId: "b" },
  ];

  it("menghitung poin hanya dari jawaban benar", () => {
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "a", elapsedMs: 1000 },
      { questionId: "q2", response: "c", elapsedMs: 2000 },
    ];

    const result = scoreSession(questions, keys, submitted, "quick_mission");

    expect(result.correctCount).toBe(1);
    expect(result.totalPoints).toBe(basePointsForDifficulty(1));
    expect(result.accuracy).toBe(0.5);
  });

  it("menghitung maxPoints dari seluruh soal yang dijawab", () => {
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "a", elapsedMs: 1 },
      { questionId: "q2", response: "b", elapsedMs: 1 },
    ];

    const result = scoreSession(questions, keys, submitted, "quick_mission");

    // Kedua jawaban benar dan beruntun, sehingga pengganda combo ikut berlaku:
    // soal pertama 1×, soal kedua 1,25×. maxPoints harus mencerminkan hal yang
    // sama, jika tidak total poin pemain bisa melampaui "maks".
    const expected =
      Math.round(basePointsForDifficulty(1) * 1) +
      Math.round(basePointsForDifficulty(3) * 1.25);

    expect(result.maxPoints).toBe(expected);
    expect(result.totalPoints).toBe(expected);
    expect(result.accuracy).toBe(1);

    // Invarian yang paling penting: sesi sempurna tidak pernah melewati maks.
    expect(result.totalPoints).toBeLessThanOrEqual(result.maxPoints);
  });

  it("mengabaikan jawaban untuk soal di luar sesi", () => {
    // Mencegah klien menyuntikkan jawaban soal yang tidak ditampilkan.
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "a", elapsedMs: 1 },
      { questionId: "q-tidak-ada", response: "a", elapsedMs: 1 },
    ];

    const result = scoreSession(questions, keys, submitted, "quick_mission");

    expect(result.answers).toHaveLength(1);
    expect(result.answers[0].questionId).toBe("q1");
  });

  it("menangani sesi tanpa jawaban tanpa pembagian nol", () => {
    const result = scoreSession(questions, keys, [], "quick_mission");

    expect(result.accuracy).toBe(0);
    expect(result.totalPoints).toBe(0);
    expect(result.xpAwarded).toBe(0);
    expect(Number.isNaN(result.accuracy)).toBe(false);
  });

  it("menjepit elapsedMs negatif menjadi nol", () => {
    // Waktu negatif menandakan manipulasi klien; jangan diteruskan mentah.
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "a", elapsedMs: -5000 },
    ];

    const result = scoreSession(questions, keys, submitted, "quick_mission");
    expect(result.answers[0].elapsedMs).toBe(0);
  });

  it("hasilnya deterministik untuk masukan yang sama", () => {
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "a", elapsedMs: 100 },
      { questionId: "q2", response: "b", elapsedMs: 200 },
    ];

    const first = scoreSession(questions, keys, submitted, "academy_exam");
    const second = scoreSession(questions, keys, submitted, "academy_exam");

    expect(first).toEqual(second);
  });

  it("tidak pernah mengembalikan kunci jawaban dalam hasil", () => {
    const submitted: SubmittedAnswer[] = [
      { questionId: "q1", response: "b", elapsedMs: 1 },
    ];

    const result = scoreSession(questions, keys, submitted, "quick_mission");
    const serialized = JSON.stringify(result);

    expect(serialized).not.toContain("correctOptionId");
    expect(serialized).not.toContain("acceptedAnswers");
  });
});

describe("calculateXp — dari penguasaan, bukan waktu layar", () => {
  it("memberi XP dasar sebesar poin", () => {
    expect(calculateXp(100, 0)).toBe(100);
  });

  it("memberi bonus akurasi", () => {
    expect(calculateXp(100, 1)).toBe(120);
  });

  it("tidak pernah mengembalikan nilai negatif", () => {
    expect(calculateXp(0, 0)).toBe(0);
  });
});

describe("konfigurasi mode", () => {
  it("mendefinisikan keempat mode yang sudah ada di domain", () => {
    expect(Object.keys(MODE_CONFIGS).sort()).toEqual(
      ["academy_exam", "duel_arena", "quick_mission", "random_practice"].sort()
    );
  });

  it("ujian akademi tanpa umpan balik langsung", () => {
    expect(MODE_CONFIGS.academy_exam.immediateFeedback).toBe(false);
  });

  it("latihan acak memakai kesulitan adaptif", () => {
    expect(MODE_CONFIGS.random_practice.difficulty).toBe("adaptive");
  });

  it("hanya arena duel yang punya batas waktu ketat", () => {
    expect(MODE_CONFIGS.duel_arena.timeLimitSeconds).toBe(30);
    expect(MODE_CONFIGS.quick_mission.timeLimitSeconds).toBeNull();
  });
});
