import { describe, expect, it } from "vitest";
import { selectQuestionPool } from "@/lib/game/question-pool.server";
import { buildSession } from "@/lib/game/session";
import { MATEMATIKA_K4_COUNT } from "@/lib/game/bank/matematika-k4";

/**
 * PEMERIKSAAN INTEGRASI: DARI BANK SOAL SAMPAI KE SESI PERMAINAN.
 *
 * Seluruh pemeriksaan sebelumnya bekerja pada bank soal itu sendiri. Berkas ini
 * memeriksa hal yang berbeda dan tidak kalah penting: apakah bank itu benar-
 * benar SAMPAI ke tangan anak. Bank soal yang bermutu tetapi tidak pernah
 * dimuat sama saja tidak ada.
 */
describe("integrasi: bank soal sampai ke sesi permainan", () => {
  it("anak kelas 4 yang memilih Matematika mendapat soal bank", () => {
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    expect(pool.length).toBeGreaterThanOrEqual(900);

    const { questions } = buildSession("quick_mission", pool, 12345, {
      grade: 4,
      subjectId: "matematika",
    });

    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q.grade).toBe(4);
      expect(q.subjectId).toBe("matematika");
    }
  });

  it("soal yang sampai ke anak tidak memuat kunci jawaban", () => {
    // Soal menempuh perjalanan server → klien. Yang diperiksa di sini adalah
    // bentuk akhir yang benar-benar diterima klien.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    const { questions } = buildSession("quick_mission", pool, 999, {
      grade: 4,
      subjectId: "matematika",
    });

    for (const q of questions) {
      const teks = JSON.stringify(q);
      expect(teks).not.toContain("correctOptionId");
      expect(teks).not.toContain("acceptedAnswers");
      // Pembahasan membeberkan jawaban, jadi ia pun tidak boleh ikut.
      expect(teks).not.toContain("explanation");
      expect(teks).not.toContain("hint");
    }
  });

  it("sesi kelas 4 tidak pernah berisi soal jenjang lain", () => {
    // Ini kesalahan yang pernah terjadi: soal kelas 7 disuguhkan ke anak
    // kelas 4 karena penyaringan jenjang dilewati.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    for (let seed = 0; seed < 40; seed += 1) {
      const { questions } = buildSession("quick_mission", pool, seed, {
        grade: 4,
        subjectId: "matematika",
      });
      for (const q of questions) {
        expect(q.grade, `Seed ${seed}: soal ${q.id} bukan kelas 4`).toBe(4);
      }
    }
  });

  it("sesi berisi soal dari lebih dari satu tujuan pembelajaran", () => {
    // Sesi yang seluruhnya berisi satu tujuan tidak dapat dipakai menilai
    // capaian secara menyeluruh.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    const { questions } = buildSession("quick_mission", pool, 777, {
      grade: 4,
      subjectId: "matematika",
    });

    const tujuan = new Set(questions.map((q) => q.objectiveId));
    expect(tujuan.size).toBeGreaterThan(1);
  });

  it("sesi berisi soal dengan tingkat kesulitan yang beragam", () => {
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    const { questions } = buildSession("quick_mission", pool, 2024, {
      grade: 4,
      subjectId: "matematika",
    });

    const tingkat = new Set(questions.map((q) => q.difficulty));
    expect(tingkat.size).toBeGreaterThan(1);
  });

  it("jumlah soal bank jauh melebihi kebutuhan satu sesi", () => {
    // Inilah gunanya bank soal: soal dapat berbeda setiap sesi, sehingga anak
    // tidak menghafal jawaban alih-alih memahami konsepnya.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    expect(MATEMATIKA_K4_COUNT).toBeGreaterThan(500);
    // Kolam juga memuat soal lama yang kebetulan sejenjang dan semapel, jadi
    // jumlahnya sedikit lebih banyak daripada bank itu sendiri.
    expect(pool.length).toBeGreaterThanOrEqual(MATEMATIKA_K4_COUNT);
  });

  it("sesi memuat tepat sejumlah soal yang diminta", () => {
    // Versi lama menghasilkan sesi berisi 931 soal: pengambilan sejumlah
    // questionCount selalu jatuh di dalam kelompok tingkat target, sehingga
    // batas jumlahnya tidak pernah berlaku.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });

    for (const mode of ["quick_mission", "random_practice", "academy_exam"] as const) {
      const { config, questions } = buildSession(mode, pool, 4242, {
        grade: 4,
        subjectId: "matematika",
      });
      expect(
        questions.length,
        `Mode ${mode} menghasilkan ${questions.length} soal`
      ).toBe(config.questionCount);
      expect(questions.length).toBeLessThanOrEqual(20);
    }
  });

  it("soal isian singkat tidak dibuang dari sesi", () => {
    // Soal isian punya options kosong. Sebuah penyaring lama membuang setiap
    // soal tanpa pilihan, sehingga SELURUH soal isian hilang tanpa jejak —
    // padahal justru tipe inilah yang tidak dapat ditebak.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    const isianDiBank = pool.filter((q) => q.type === "short_answer").length;
    expect(isianDiBank, "bank tidak punya soal isian").toBeGreaterThan(40);

    // Cari sesi yang benar-benar memuat soal isian. Dengan 55 soal isian dari
    // 985, sesi 20 soal seharusnya hampir selalu memuatnya.
    let sesiDenganIsian = 0;
    for (let seed = 0; seed < 30; seed += 1) {
      const { questions } = buildSession("academy_exam", pool, seed, {
        grade: 4,
        subjectId: "matematika",
      });
      if (questions.some((q) => q.type === "short_answer")) sesiDenganIsian += 1;
    }

    expect(
      sesiDenganIsian,
      `Hanya ${sesiDenganIsian} dari 30 sesi memuat soal isian`
    ).toBeGreaterThan(20);
  });

  it("sesi memuat campuran tingkat kesulitan, bukan satu tingkat saja", () => {
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });
    const { questions } = buildSession("academy_exam", pool, 31337, {
      grade: 4,
      subjectId: "matematika",
    });

    const tingkat = new Set(questions.map((q) => q.difficulty));
    expect(tingkat.size, "sesi hanya berisi satu tingkat kesulitan").toBeGreaterThan(1);
  });

  it("sesi berbeda memakai soal yang berbeda", () => {
    // Bila setiap sesi memakai soal yang sama, anak akan menghafal jawabannya.
    const pool = selectQuestionPool([], { grade: 4, subjectId: "matematika" });

    const sesiA = buildSession("quick_mission", pool, 111, { grade: 4, subjectId: "matematika" });
    const sesiB = buildSession("quick_mission", pool, 222, { grade: 4, subjectId: "matematika" });

    const idA = new Set(sesiA.questions.map((q) => q.id));
    const idB = new Set(sesiB.questions.map((q) => q.id));
    const sama = [...idA].filter((id) => idB.has(id)).length;

    // Tidak menuntut nol — sesi pendek dapat kebetulan beririsan — tetapi
    // harus jelas berbeda.
    expect(sama).toBeLessThan(Math.min(idA.size, idB.size));
  });
});
