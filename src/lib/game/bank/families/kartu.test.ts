import { describe, expect, it } from "vitest";
import { assembleBank } from "@/lib/game/bank/assemble";
import { hitungSoalUnik, keluargaDariKartu } from "@/lib/game/bank/families/kartu";
import type { Bidang, Kartu } from "@/lib/game/bank/families/kartu";

/**
 * Memeriksa mesin pembangkit kartu fakta dengan data kecil yang sengaja
 * dipilih supaya setiap sifat pentingnya teruji.
 */
/**
 * CATATAN PENTING TENTANG DATA UJI INI.
 *
 * Setiap bidang harus punya SEKURANGNYA EMPAT NILAI BERBEDA di seluruh kartu,
 * karena satu soal memerlukan tiga pengecoh dan tidak satu pun boleh sama
 * dengan jawaban benarnya.
 *
 * Versi pertama data uji ini hanya punya TIGA nilai "cara" (digoyangkan,
 * dipukul, dipetik). Untuk soal yang jawabannya "dipukul", hanya tersisa dua
 * nilai lain — dan mesinnya MENOLAK merakit bank, bukan mengarang pengecoh.
 * Perilaku itu benar; datanya yang kurang. Kartu "gong" ditambahkan supaya
 * bidang "cara" punya nilai keempat.
 */
const KARTU: readonly Kartu[] = [
  { nama: "angklung", fakta: { asal: "Jawa Barat", bahan: "bambu", cara: "digoyangkan" } },
  { nama: "kolintang", fakta: { asal: "Sulawesi Utara", bahan: "kayu", cara: "dipukul" } },
  { nama: "sasando", fakta: { asal: "Nusa Tenggara Timur", bahan: "daun lontar", cara: "dipetik" } },
  { nama: "tifa", fakta: { asal: "Papua", bahan: "kayu dan kulit", cara: "dipukul" } },
  { nama: "gong", fakta: { asal: "Bali", bahan: "logam", cara: "ditabuh" } },
];

const BIDANG: readonly Bidang[] = [
  {
    kunci: "asal",
    tanya: (n) => `${n} berasal dari daerah?`,
    tanyaBalik: (_n, v) => `Alat musik yang berasal dari ${v} adalah?`,
    alasan: (n, v) => `${n} berasal dari ${v}.`,
  },
  {
    kunci: "bahan",
    tanya: (n) => `${n} terbuat dari?`,
    alasan: (n, v) => `${n} terbuat dari ${v}.`,
  },
  {
    kunci: "cara",
    tanya: (n) => `${n} dimainkan dengan cara?`,
    alasan: (n, v) => `${n} dimainkan dengan cara ${v}.`,
  },
];

function keluarga(count: number) {
  return keluargaDariKartu({
    id: "uji-alat-musik",
    subjectId: "seni-budaya",
    grade: 8,
    objectiveId: "sb-8-musik-tradisional",
    kartu: KARTU,
    bidang: BIDANG,
    pembuka: "Setiap daerah punya alat musiknya sendiri.",
    hint: "Ingat daerah asalnya.",
    count,
  });
}

describe("mesin kartu fakta", () => {
  it("menghitung soal unik dari kartu dan bidang", () => {
    // 5 kartu × (1 maju + 1 balik untuk asal, 1 maju untuk bahan, 1 untuk cara)
    // = 5 × 4 = 20
    expect(hitungSoalUnik(KARTU, BIDANG)).toBe(20);
  });

  it("menghasilkan soal sebanyak yang diminta", () => {
    const bank = assembleBank([keluarga(20)]);
    expect(bank.entries.length).toBe(20);
  });

  it("setiap soal punya empat pilihan yang berbeda", () => {
    const bank = assembleBank([keluarga(20)]);
    for (const e of bank.entries) {
      const teks = e.question.options.map((o) => o.text);
      expect(new Set(teks).size, `soal ${e.question.id}: ${teks.join(" | ")}`).toBe(4);
      expect(teks).toContain(
        e.question.options.find((o) => o.id === e.key.correctOptionId)!.text
      );
    }
  });

  it("pengecoh berasal dari bidang yang sama, bukan bidang lain", () => {
    // Inilah sifat yang membuat soalnya bermutu: pilihan untuk pertanyaan
    // "berasal dari daerah?" harus semuanya nama daerah, bukan nama bahan.
    const bank = assembleBank([keluarga(20)]);
    const asal = bank.entries.filter((e) => e.question.prompt.includes("berasal dari daerah"));

    expect(asal.length).toBeGreaterThan(0);
    const semuaNilaiAsal = new Set(KARTU.map((k) => k.fakta["asal"]!));

    for (const e of asal) {
      for (const o of e.question.options) {
        expect(
          semuaNilaiAsal.has(o.text),
          `pilihan "${o.text}" bukan nama daerah`
        ).toBe(true);
      }
    }
  });

  it("soal balik menanyakan nama, dan pengecohnya nama kartu lain", () => {
    const bank = assembleBank([keluarga(20)]);
    const balik = bank.entries.filter((e) =>
      e.question.prompt.startsWith("Alat musik yang berasal dari")
    );

    expect(balik.length).toBeGreaterThan(0);
    const semuaNama = new Set(KARTU.map((k) => k.nama));

    for (const e of balik) {
      for (const o of e.question.options) {
        expect(semuaNama.has(o.text), `pilihan "${o.text}" bukan nama alat musik`).toBe(true);
      }
      const benar = e.question.options.find((o) => o.id === e.key.correctOptionId)!;
      expect(semuaNama.has(benar.text)).toBe(true);
    }
  });

  it("setiap soal punya pembahasan dan petunjuk", () => {
    const bank = assembleBank([keluarga(20)]);
    for (const e of bank.entries) {
      expect(e.question.explanation.length).toBeGreaterThan(10);
      expect(e.question.hint.length).toBeGreaterThan(0);
    }
  });

  it("gagal dengan jelas bila count melebihi persediaan", () => {
    // Meminta lebih banyak daripada yang dapat dihasilkan harus BERISIK,
    // bukan diam-diam mengulang soal.
    expect(() => assembleBank([keluarga(21)])).toThrow(/hanya menghasilkan/);
  });

  it("menghasilkan bank yang sama persis setiap kali dirakit", () => {
    const a = assembleBank([keluarga(20)]);
    const b = assembleBank([keluarga(20)]);
    expect(a.entries.map((e) => e.question.prompt)).toEqual(
      b.entries.map((e) => e.question.prompt)
    );
    expect(a.entries.map((e) => e.key.correctOptionId)).toEqual(
      b.entries.map((e) => e.key.correctOptionId)
    );
  });
});
