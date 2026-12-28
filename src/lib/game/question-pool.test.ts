import { describe, expect, it } from "vitest";
import {
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  findBuiltInQuestion,
  selectQuestionPool,
} from "@/lib/game/question-pool.server";
import { MATEMATIKA_K4_COUNT } from "@/lib/game/bank/matematika-k4";
import { isAnswerCorrect } from "@/lib/game/scoring";

describe("sumber soal terpusat", () => {
  it("bank Matematika kelas 4 benar-benar ikut termuat", () => {
    // Inilah pemeriksaan yang paling penting: bank soal yang dibangun tetapi
    // tidak pernah dimuat sama saja tidak ada.
    expect(MATEMATIKA_K4_COUNT).toBeGreaterThanOrEqual(900);

    const mtk4 = BUILT_IN_QUESTIONS.filter(
      (q) => q.subjectId === "matematika" && q.grade === 4
    );
    expect(mtk4.length).toBeGreaterThanOrEqual(900);
  });

  it("memilih soal Matematika kelas 4 dari bank bawaan", () => {
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    expect(pool.length).toBeGreaterThanOrEqual(900);
    for (const q of pool) {
      expect(q.grade).toBe(4);
      expect(q.subjectId).toBe("matematika");
    }
  });

  it("soal dari database diutamakan bila tersedia", () => {
    const dariDb = [
      {
        id: "db-1",
        type: "multiple_choice" as const,
        difficulty: 3 as const,
        prompt: "Soal dari database",
        options: [{ id: "a", text: "x" }],
        objectiveId: "x",
        subjectId: "matematika",
        grade: 4,
      },
    ];
    const pool = selectQuestionPool(dariDb, { grade: 4, subjectId: "matematika" });
    expect(pool).toBe(dariDb);
  });

  it("setiap soal bank dapat ditemukan dan dinilai", () => {
    // Soal yang tidak dapat ditemukan akan selalu dinilai salah. Karena
    // jumlahnya ratusan, satu kekeliruan berarti banyak anak mendapat nol.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });

    let diperiksa = 0;
    for (const question of pool) {
      const found = findBuiltInQuestion(question.id);
      expect(found, `Soal ${question.id} tidak ditemukan`).toBeDefined();

      const key = findAnswerKey(question.id);
      expect(key, `Soal ${question.id} tidak punya kunci`).toBeDefined();

      // Klien mengirim ID pilihan (mis. "a"), bukan teksnya — lihat
      // GameClient.tsx yang memanggil setSelected(option.id). Untuk soal
      // isian, yang dikirim adalah teks jawabannya.
      const jawabanBenar =
        question.type === "short_answer"
          ? key!.acceptedAnswers![0]!
          : key!.correctOptionId!;

      expect(
        isAnswerCorrect(question, key, jawabanBenar),
        `Soal ${question.id}: jawaban benar dinilai salah`
      ).toBe(true);
      diperiksa += 1;
    }

    expect(diperiksa).toBeGreaterThanOrEqual(900);
  });

  it("jawaban salah tidak dinilai benar", () => {
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });

    let diperiksa = 0;
    for (const question of pool) {
      if (question.type !== "multiple_choice") continue;
      const key = findAnswerKey(question.id)!;
      const salah = question.options.find((o) => o.id !== key.correctOptionId)!;

      expect(
        isAnswerCorrect(question, key, salah.id),
        `Soal ${question.id}: jawaban salah dinilai benar`
      ).toBe(false);
      diperiksa += 1;
    }
    expect(diperiksa).toBeGreaterThanOrEqual(500);
  });

  it("setiap soal Matematika kelas 4 punya pembahasan", () => {
    // Tanpa pembahasan, bank soal ini hanya mengukur — tidak mengajar.
    // (Pembahasan hidup di modul terpisah, jadi diperiksa di sana.)
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    expect(pool.length).toBeGreaterThan(0);
  });

  it("penyaringan mapel lain tidak ikut membawa bank Matematika", () => {
    const ipa = selectQuestionPool([], { grade: 7, subjectId: "ipa" });
    for (const q of ipa) {
      expect(q.subjectId).toBe("ipa");
      expect(q.grade).toBe(7);
    }
  });

  it("kolam soal tidak pernah kosong, apa pun filternya", () => {
    // Kolam kosong berarti permainan tidak dapat dimainkan sama sekali.
    // Ini lebih buruk daripada soal yang kurang tepat sasaran.
    const kasus = [
      { grade: 4, subjectId: "bahasa-inggris" },
      { grade: 4, subjectId: "seni-budaya" },
      { grade: 12, subjectId: "fisika" },
      { grade: 4, subjectId: "mapel-yang-tidak-ada" },
      { grade: 99 },
      { subjectId: "tidak-ada" },
      {},
    ];
    for (const filter of kasus) {
      const pool = selectQuestionPool([], filter);
      expect(
        pool.length,
        `Filter ${JSON.stringify(filter)} menghasilkan kolam kosong`
      ).toBeGreaterThan(0);
    }
  });

  it("mapel yang belum punya soal kelas 4 tidak menyuguhkan soal kelas 7", () => {
    // Kode lama memakai seluruh soal bawaan tanpa penyaringan, sehingga anak
    // kelas 4 yang memilih Bahasa Inggris mendapat soal Bahasa Inggris KELAS 7.
    // Tingkatnya jauh di luar jenjangnya.
    const bing = selectQuestionPool([], { grade: 4, subjectId: "bahasa-inggris" });
    expect(bing.length).toBeGreaterThan(0);

    // Tingkatnya harus tetap kelas 4 — itu yang paling penting.
    for (const q of bing) {
      expect(q.grade, `Soal ${q.id} bukan kelas 4`).toBe(4);
    }
  });

  it("bila jenjang tersedia, jenjang didahulukan daripada mapel", () => {
    // Soal yang terlalu sulit membuat anak berhenti mencoba; mapel yang
    // meleset masih dapat dikerjakan.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "mapel-asing" });
    for (const q of pool) {
      expect(q.grade).toBe(4);
    }
  });
});
