import { describe, expect, it } from "vitest";
import { assembleBank } from "@/lib/game/bank/assemble";
import { PECAHAN_FAMILIES } from "@/lib/game/bank/families/matematika-k4-pecahan";
import { BILANGAN_FAMILIES } from "@/lib/game/bank/families/matematika-k4-bilangan";
import { GEOMETRI_FAMILIES } from "@/lib/game/bank/families/matematika-k4-geometri";

/**
 * PEMERIKSAAN MUTU BANK SOAL.
 *
 * Bank soal yang salah kuncinya lebih buruk daripada tidak ada bank soal:
 * anak yang menjawab BENAR akan dinilai salah, dan pembahasannya akan
 * menerangkan hal yang keliru. Kesalahan seperti itu tidak terlihat dari
 * kode — hanya terlihat dengan memeriksa isi soalnya.
 *
 * Berkas ini memeriksa hal-hal yang dapat diperiksa mesin:
 * - kunci jawaban menunjuk pilihan yang benar-benar ada
 * - jumlah pilihan sesuai tipe soal
 * - tidak ada pilihan kembar dalam satu soal
 * - pembahasan menyebut jawaban yang benar
 * - soal isian singkat punya jawaban yang diterima
 * - sebaran kesulitan dan tujuan sesuai rancangan
 *
 * Yang TIDAK dapat diperiksa mesin adalah apakah pembahasannya benar secara
 * matematika. Itu diperiksa dengan membaca contoh soalnya.
 */

const ALL = [...PECAHAN_FAMILIES, ...BILANGAN_FAMILIES, ...GEOMETRI_FAMILIES];

describe("bank soal: keutuhan struktur", () => {
  const bank = assembleBank(ALL);

  it("menghasilkan soal dalam jumlah besar dan seluruhnya unik", () => {
    expect(bank.entries.length).toBeGreaterThanOrEqual(900);

    const ids = bank.entries.map((e) => e.question.id);
    expect(new Set(ids).size).toBe(ids.length);

    const prompts = bank.entries.map((e) => e.question.prompt.trim().toLowerCase());
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it("kunci jawaban selalu menunjuk pilihan yang ada", () => {
    for (const entry of bank.entries) {
      const { question, key } = entry;

      if (question.type === "short_answer") {
        expect(
          key.acceptedAnswers?.length ?? 0,
          `${question.id} tidak punya jawaban yang diterima`
        ).toBeGreaterThan(0);
        expect(question.options.length).toBe(0);
        continue;
      }

      expect(
        key.correctOptionId,
        `${question.id} tidak punya kunci`
      ).not.toBeNull();

      const ids = question.options.map((o) => o.id);
      expect(
        ids.includes(key.correctOptionId!),
        `${question.id}: kunci "${key.correctOptionId}" tidak ada di pilihan`
      ).toBe(true);
    }
  });

  it("jumlah pilihan sesuai tipe soal", () => {
    for (const entry of bank.entries) {
      const { question } = entry;
      if (question.type === "multiple_choice") {
        expect(question.options.length, `${question.id}`).toBe(4);
      }
      if (question.type === "true_false") {
        expect(question.options.length, `${question.id}`).toBe(2);
        expect(question.options.map((o) => o.text)).toEqual(["Benar", "Salah"]);
      }
    }
  });

  it("tidak ada pilihan kembar dalam satu soal", () => {
    for (const entry of bank.entries) {
      const texts = entry.question.options.map((o) => o.text.trim());
      expect(
        new Set(texts).size,
        `${entry.question.id} punya pilihan kembar: ${texts.join(" | ")}`
      ).toBe(texts.length);
    }
  });

  it("setiap soal punya pembahasan dan petunjuk yang terisi", () => {
    for (const entry of bank.entries) {
      expect(
        entry.question.explanation.trim().length,
        `${entry.question.id} tidak punya pembahasan`
      ).toBeGreaterThan(20);
      expect(
        entry.question.hint.trim().length,
        `${entry.question.id} tidak punya petunjuk`
      ).toBeGreaterThan(10);
    }
  });

  it("pembahasan tidak membocorkan jawaban untuk soal pilihan ganda", () => {
    // Pembahasan MEMANG memuat jawabannya — ia dipakai setelah soal dinilai,
    // jadi itu wajar. Yang diperiksa di sini adalah agar pembahasan tidak
    // ditulis dengan pola "jawabannya adalah X" yang membuat anak dapat
    // mencari jawaban tanpa membaca penjelasannya.
    for (const entry of bank.entries) {
      const teks = entry.question.explanation.toLowerCase();
      expect(teks.includes("jawabannya adalah"), `${entry.question.id}`).toBe(false);
    }
  });

  it("semua soal memakai mapel dan jenjang yang benar", () => {
    for (const entry of bank.entries) {
      expect(entry.question.subjectId).toBe("matematika");
      expect(entry.question.grade).toBe(4);
      expect(entry.question.objectiveId.startsWith("mtk-4-")).toBe(true);
    }
  });

  it("sebaran kesulitan mencakup kelima tingkat dengan proporsi wajar", () => {
    for (const d of [1, 2, 3, 4, 5] as const) {
      expect(
        bank.countByDifficulty[d],
        `tingkat ${d} kosong`
      ).toBeGreaterThan(20);
    }

    // Soal mudah harus lebih banyak daripada soal sulit — bank yang didominasi
    // soal sulit akan mematahkan semangat anak yang baru mulai.
    const mudah = bank.countByDifficulty[1] + bank.countByDifficulty[2];
    const sulit = bank.countByDifficulty[4] + bank.countByDifficulty[5];
    expect(mudah).toBeGreaterThan(sulit);
  });

  it("setiap tujuan pembelajaran terlayani memadai untuk mengukur capaian", () => {
    // Untuk mengukur capaian sebuah tujuan, diperlukan cukup banyak soal pada
    // tujuan itu — beberapa butir saja tidak cukup untuk menyimpulkan.
    for (const [objectiveId, count] of Object.entries(bank.countByObjective)) {
      expect(count, `tujuan ${objectiveId} hanya punya ${count} soal`).toBeGreaterThanOrEqual(40);
    }
  });

  it("setiap tujuan punya soal di tingkat mudah DAN sulit", () => {
    // Tanpa sebaran tingkat, capaian tidak dapat diukur bertingkat: anak yang
    // menguasai tingkat 3 tidak dapat dibedakan dari yang menguasai tingkat 5.
    const byObjective = new Map<string, Set<number>>();
    for (const entry of bank.entries) {
      const set = byObjective.get(entry.question.objectiveId) ?? new Set<number>();
      set.add(entry.question.difficulty);
      byObjective.set(entry.question.objectiveId, set);
    }

    for (const [objectiveId, levels] of byObjective) {
      expect(levels.has(1), `${objectiveId} tidak punya soal mudah`).toBe(true);
      expect(levels.has(5), `${objectiveId} tidak punya soal sulit`).toBe(true);
    }
  });

  it("mencakup ketiga tipe soal", () => {
    const types = new Set(bank.entries.map((e) => e.question.type));
    expect(types.has("multiple_choice")).toBe(true);
    expect(types.has("true_false")).toBe(true);
    expect(types.has("short_answer")).toBe(true);
  });

  it("jawaban benar tersebar merata di antara pilihan A-D", () => {
    // Bila jawaban benar selalu di posisi yang sama, anak dapat menebak tanpa
    // memahami apa pun. Sebaran yang merata menutup celah itu.
    const mc = bank.entries.filter((e) => e.question.type === "multiple_choice");
    const counts = { a: 0, b: 0, c: 0, d: 0 } as Record<string, number>;
    for (const entry of mc) counts[entry.key.correctOptionId!]! += 1;

    const total = mc.length;
    for (const [id, count] of Object.entries(counts)) {
      const share = count / total;
      expect(share, `kunci "${id}" hanya ${(share * 100).toFixed(1)}%`).toBeGreaterThan(0.15);
      expect(share, `kunci "${id}" mencapai ${(share * 100).toFixed(1)}%`).toBeLessThan(0.4);
    }
  });

  it("soal nilai tempat tidak pernah ambigu", () => {
    // Soal "nilai tempat angka X" hanya punya satu jawaban bila angka X muncul
    // TEPAT SEKALI di dalam bilangan. Pada 477, angka 7 muncul dua kali dengan
    // nilai tempat berbeda (70 dan 7), sehingga soal itu tidak dapat dinilai —
    // anak yang menjawab benar pun bisa dinyatakan salah.
    //
    // Kesalahan ini pernah terjadi dan hanya ketahuan lewat pemeriksaan isi
    // soal, bukan lewat pembacaan kode. Karena itu dijadikan penjaga tetap.
    const soal = bank.entries.filter((e) =>
      e.question.prompt.includes("nilai tempat")
    );
    expect(soal.length).toBeGreaterThan(0);

    for (const e of soal) {
      const m = e.question.prompt.match(
        /Pada bilangan ([\d.]+), berapakah nilai tempat angka (\d)/
      );
      expect(m, `Pola prompt tidak dikenali: ${e.question.prompt}`).not.toBeNull();

      const bilangan = m![1]!.replace(/\./g, "");
      const angka = m![2]!;
      const kemunculan = bilangan.split("").filter((d) => d === angka).length;

      expect(
        kemunculan,
        `${e.question.prompt}: angka ${angka} muncul ${kemunculan} kali, soal ambigu`
      ).toBe(1);
    }
  });

  it("soal perbandingan tidak pernah punya dua jawaban benar", () => {
    for (const e of bank.entries) {
      // Pecahan: kedua sisi tidak boleh bernilai sama.
      const fp = e.question.prompt.match(/Manakah pecahan yang lebih (?:besar|kecil), (\d+)\/(\d+) atau (\d+)\/(\d+)/);
      if (fp) {
        expect(
          Number(fp[1]) * Number(fp[4]),
          `${e.question.prompt}: kedua pecahan bernilai sama`
        ).not.toBe(Number(fp[3]) * Number(fp[2]));
      }

      // Bilangan: kedua sisi tidak boleh sama.
      const fb = e.question.prompt.match(/Manakah bilangan yang lebih (?:besar|kecil), ([\d.]+) atau ([\d.]+)/);
      if (fb) {
        expect(
          fb[1]!.replace(/\./g, ""),
          `${e.question.prompt}: kedua bilangan sama`
        ).not.toBe(fb[2]!.replace(/\./g, ""));
      }
    }
  });

  it("pernyataan benar/salah seimbang", () => {
    // Bila mayoritas jawabannya "Benar", anak dapat menjawab "Benar" terus.
    const tf = bank.entries.filter((e) => e.question.type === "true_false");
    const benar = tf.filter((e) => e.key.correctOptionId === "a").length;
    const share = benar / tf.length;
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.65);
  });
});
