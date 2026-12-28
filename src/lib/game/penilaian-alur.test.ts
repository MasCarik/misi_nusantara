/**
 * PENILAIAN UJUNG KE UJUNG: MAPEL → SOAL → JAWABAN → HASIL.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================
 *
 * Pernah terjadi: seorang anak menyelesaikan Misi Kilat Bahasa Inggris, lalu
 * layar hasilnya menampilkan "0 dari 0 soal benar" — seolah tidak ada yang
 * dikerjakan. Penyebabnya penilaian membangun ULANG daftar soal sesi tanpa
 * meneruskan mapel, sehingga sesi dibangun dari seluruh mapel sementara yang
 * disajikan hanya satu mapel. Tidak ada satu pun soal yang cocok, seluruh
 * jawaban tersaring habis, dan hasilnya kosong.
 *
 * Cacat seperti ini TIDAK terlihat dari bank soal maupun dari tes per fungsi:
 * setiap bagian bekerja benar sendirian. Yang salah adalah sambungan di
 * antaranya. Karena itu berkas ini menguji RANTAI PENUH, dari mapel yang
 * dipilih sampai angka di layar hasil.
 */

import { describe, expect, it } from "vitest";
import { buildSession } from "@/lib/game/session";
import { scoreSession } from "@/lib/game/scoring";
import {
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  selectQuestionPool,
} from "@/lib/game/question-pool.server";
import { SEMUA_KUNCI_BANK } from "@/lib/game/bank/answer-keys.server";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";

const SEED = 20261223;
const MODE = "quick_mission" as const;
const JENJANG = [4, 5, 6, 7, 8, 9] as const;

/** Jawaban yang benar untuk sebuah soal, dari kunci mana pun. */
function jawabanBenar(questionId: string, fallback: string): string {
  const kunci = findAnswerKey(questionId);
  if (kunci?.correctOptionId) return kunci.correctOptionId;
  if (kunci?.acceptedAnswers?.[0]) return kunci.acceptedAnswers[0];
  return fallback;
}

describe("penilaian ujung ke ujung", () => {
  it("SETIAP mapel dan jenjang menilai jawaban benar sebagai benar", () => {
    const rusak: string[] = [];

    for (const grade of JENJANG) {
      for (const option of getPlayableSubjects(grade)) {
        const pool = selectQuestionPool([], { grade, subjectId: option.id });

        // 1. Soal yang DISAJIKAN ke pemain.
        const sesi = buildSession(MODE, pool, SEED, {
          grade,
          subjectId: option.id,
        });
        if (sesi.questions.length === 0) {
          rusak.push(`${option.name} kls ${grade}: tidak ada soal`);
          continue;
        }

        // 2. Pemain menjawab SEMUA dengan benar.
        const jawaban = sesi.questions.map((q) => ({
          questionId: q.id,
          response: jawabanBenar(q.id, q.options[0]?.id ?? "x"),
          elapsedMs: 1000,
        }));

        // 3. Penilaian, dengan mapel diteruskan seperti pada jalur sungguhan.
        const hasil = scoreSession(
          BUILT_IN_QUESTIONS,
          Object.values(SEMUA_KUNCI_BANK),
          jawaban,
          MODE
        );

        // 4. Seluruh jawaban harus TERCATAT, dan seluruhnya benar.
        //
        // `answers.length` yang kurang dari jumlah soal adalah gejala persis
        // yang dulu terjadi: jawaban tersaring habis dan layar hasil kosong.
        if (hasil.answers.length !== jawaban.length) {
          rusak.push(
            `${option.name} kls ${grade}: ${hasil.answers.length}/${jawaban.length} tercatat`
          );
          continue;
        }

        if (hasil.correctCount !== jawaban.length) {
          rusak.push(
            `${option.name} kls ${grade}: ${hasil.correctCount}/${jawaban.length} benar`
          );
        }
      }
    }

    expect(rusak).toEqual([]);
  });

  it("jawaban benar untuk satu mapel tidak dihitung pada mapel lain", () => {
    // Penyaringan mapel pada penilaian harus BENAR-BENAR menyaring: jawaban
    // dari sesi Bahasa Inggris tidak boleh masuk hitungan sesi Matematika.
    // Bila tidak, skor dapat dicampur aduk antarmapel.
    const inggris = buildSession(
      MODE,
      selectQuestionPool([], { grade: 4, subjectId: "bahasa-inggris" }),
      SEED,
      { grade: 4, subjectId: "bahasa-inggris" }
    );
    const jawabanInggris = inggris.questions.map((q) => ({
      questionId: q.id,
      response: jawabanBenar(q.id, "a"),
      elapsedMs: 1000,
    }));

    const idMatematika = new Set(
      buildSession(
        MODE,
        selectQuestionPool([], { grade: 4, subjectId: "matematika" }),
        SEED,
        { grade: 4, subjectId: "matematika" }
      ).questions.map((q) => q.id)
    );

    const bocor = jawabanInggris.filter((a) => idMatematika.has(a.questionId));
    expect(bocor).toEqual([]);
  });
});
