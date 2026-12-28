import { describe, expect, it } from "vitest";
import { matchesAcceptedAnswer } from "@/lib/game/answers";
import {
  buildSession,
  createSeededRandom,
  resolveDifficulty,
  shuffle,
} from "@/lib/game/session";
import type { Question } from "@/lib/game/types";

function question(
  id: string,
  overrides: Partial<Question> = {}
): Question {
  return {
    id,
    type: "multiple_choice",
    difficulty: 3,
    prompt: `Soal ${id}`,
    options: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
    ],
    objectiveId: "obj-1",
    subjectId: "matematika",
    grade: 7,
    ...overrides,
  };
}

describe("createSeededRandom — reprodusibilitas", () => {
  it("menghasilkan urutan yang sama untuk seed yang sama", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);

    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("menghasilkan urutan berbeda untuk seed berbeda", () => {
    const a = createSeededRandom(1);
    const b = createSeededRandom(2);

    expect(a()).not.toBe(b());
  });

  it("selalu menghasilkan nilai dalam rentang [0, 1)", () => {
    const random = createSeededRandom(7);

    for (let i = 0; i < 200; i += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("shuffle", () => {
  it("mempertahankan seluruh elemen tanpa kehilangan atau duplikasi", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const result = shuffle(input, createSeededRandom(3));

    expect(result).toHaveLength(input.length);
    expect([...result].sort((a, b) => a - b)).toEqual(input);
  });

  it("tidak mengubah array asli", () => {
    const input = [1, 2, 3];
    shuffle(input, createSeededRandom(1));
    expect(input).toEqual([1, 2, 3]);
  });

  it("deterministik untuk seed yang sama", () => {
    const input = [1, 2, 3, 4, 5];
    expect(shuffle(input, createSeededRandom(9))).toEqual(
      shuffle(input, createSeededRandom(9))
    );
  });
});

describe("buildSession", () => {
  const bank: Question[] = [
    question("q1", { grade: 7, difficulty: 2 }),
    question("q2", { grade: 7, difficulty: 2 }),
    question("q3", { grade: 7, difficulty: 3 }),
    question("q4", { grade: 8, difficulty: 2 }),
    question("q5", { grade: 7, difficulty: 2, subjectId: "ipas" }),
  ];

  it("menghormati batas jenjang kelas", () => {
    // Soal kelas 8 tidak boleh masuk sesi kelas 7.
    const { questions } = buildSession("quick_mission", bank, 1, { grade: 7 });
    expect(questions.every((q) => q.grade === 7)).toBe(true);
    expect(questions.map((q) => q.id)).not.toContain("q4");
  });

  it("menghormati filter mata pelajaran", () => {
    const { questions } = buildSession("quick_mission", bank, 1, {
      grade: 7,
      subjectId: "matematika",
    });
    expect(questions.every((q) => q.subjectId === "matematika")).toBe(true);
  });

  it("menghormati filter tujuan pembelajaran", () => {
    const { questions } = buildSession("quick_mission", bank, 1, {
      grade: 7,
      objectiveId: "obj-1",
    });
    expect(questions.every((q) => q.objectiveId === "obj-1")).toBe(true);
  });

  it("memperpendek sesi bila bank soal kurang, bukan mengulang soal", () => {
    const smallBank = [question("only-1"), question("only-2")];
    const { config, questions } = buildSession(
      "academy_exam",
      smallBank,
      1,
      { grade: 7 }
    );

    expect(questions).toHaveLength(2);
    expect(config.questionCount).toBe(2);
    // Tidak ada id yang duplikat — mengulang soal membuat skor menyesatkan.
    expect(new Set(questions.map((q) => q.id)).size).toBe(2);
  });

  it("mengembalikan sesi kosong bila tidak ada soal yang cocok", () => {
    const { questions } = buildSession("quick_mission", bank, 1, { grade: 9 });
    expect(questions).toEqual([]);
  });

  it("mengabaikan soal PILIHAN GANDA yang tidak punya opsi jawaban", () => {
    // Soal pilihan ganda tanpa pilihan berarti rusak — tidak ada yang dapat
    // dipilih anak, jadi harus dibuang.
    //
    // Perhatikan: penyaringnya berdasarkan TIPE, bukan berdasarkan ada
    // tidaknya pilihan. Sebelumnya penyaring memakai `options.length > 0`
    // saja, dan itu ikut membuang SELURUH soal isian singkat — yang memang
    // tidak punya pilihan, dan justru karena itu tidak dapat ditebak.
    const withEmpty = [...bank, question("kosong", { options: [] })];
    const { questions } = buildSession("random_practice", withEmpty, 1, {
      grade: 7,
    });
    expect(questions.map((q) => q.id)).not.toContain("kosong");
  });

  it("TIDAK membuang soal isian singkat", () => {
    // Soal isian punya options kosong. Penyaring lama membuangnya, sehingga
    // tipe soal yang paling kuat mengukur penguasaan hilang tanpa jejak.
    const denganIsian = [
      ...bank,
      question("isian", { type: "short_answer", options: [] }),
    ];
    const { questions } = buildSession("random_practice", denganIsian, 1, {
      grade: 7,
      overrides: { questionCount: 50 },
    });
    expect(questions.map((q) => q.id)).toContain("isian");
  });

  it("deterministik untuk seed yang sama", () => {
    const first = buildSession("quick_mission", bank, 5, { grade: 7 });
    const second = buildSession("quick_mission", bank, 5, { grade: 7 });

    expect(first.questions.map((q) => q.id)).toEqual(
      second.questions.map((q) => q.id)
    );
  });

  it("memprioritaskan tingkat kesulitan target", () => {
    const { questions } = buildSession("quick_mission", bank, 1, {
      grade: 7,
      recentAccuracy: 0.95,
    });

    // Akurasi 0.95 menargetkan kesulitan 5; bank hanya punya 2 dan 3,
    // sehingga seluruh soal tetap terpakai sebagai cadangan.
    expect(questions.length).toBeGreaterThan(0);
  });

  it("menghormati override konfigurasi", () => {
    const { config } = buildSession("quick_mission", bank, 1, {
      grade: 7,
      overrides: { questionCount: 1, immediateFeedback: false },
    });

    expect(config.immediateFeedback).toBe(false);
    expect(config.questionCount).toBeLessThanOrEqual(1);
  });
});

describe("resolveDifficulty — zona berkembang", () => {
  it("mengembalikan kesulitan tetap apa adanya", () => {
    expect(resolveDifficulty(4, 0.1)).toBe(4);
  });

  it("menaikkan kesulitan saat akurasi tinggi", () => {
    expect(resolveDifficulty("adaptive", 0.95)).toBe(5);
    expect(resolveDifficulty("adaptive", 0.8)).toBe(4);
  });

  it("menurunkan kesulitan saat akurasi rendah", () => {
    expect(resolveDifficulty("adaptive", 0.4)).toBe(2);
    expect(resolveDifficulty("adaptive", 0.1)).toBe(1);
  });

  it("memakai kesulitan sedang bila akurasi belum diketahui", () => {
    // Siswa baru tidak langsung dihadapkan pada soal tersulit.
    expect(resolveDifficulty("adaptive", undefined)).toBe(2);
  });

  it("selalu mengembalikan tingkat kesulitan yang sah", () => {
    for (let accuracy = 0; accuracy <= 1; accuracy += 0.05) {
      const level = resolveDifficulty("adaptive", accuracy);
      expect([1, 2, 3, 4, 5]).toContain(level);
    }
  });
});

describe("matchesAcceptedAnswer", () => {
  it("cocok tanpa memandang kapitalisasi dan spasi", () => {
    expect(matchesAcceptedAnswer("  JAKARTA ", ["jakarta"])).toBe(true);
  });

  it("menolak jawaban yang tidak ada dalam daftar", () => {
    expect(matchesAcceptedAnswer("bandung", ["jakarta"])).toBe(false);
  });
});
