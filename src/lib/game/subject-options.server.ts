/**
 * OPSI MATA PELAJARAN UNTUK ANTARMUKA.
 *
 * ============================================================
 * MENGAPA HANYA MEMUAT YANG PUNYA SOAL
 * ============================================================
 *
 * Kurikulum mendukung sepuluh mata pelajaran, tetapi tidak semuanya sudah
 * punya soal di setiap jenjang. Menampilkan mata pelajaran yang belum berisi
 * soal membuat pemain memilihnya, lalu masuk ke permainan yang soalnya berasal
 * dari mata pelajaran lain — dan itu tampak seperti aplikasi rusak, padahal
 * bahannya saja yang belum siap.
 *
 * Karena itu daftar ini disusun dari BANK SOAL yang benar-benar ada, bukan
 * dari daftar mata pelajaran di kurikulum. Setiap mata pelajaran yang
 * ditampilkan dijamin dapat dimainkan pada jenjangnya.
 *
 * ============================================================
 * MENGAPA DI BERKAS SERVER
 * ============================================================
 *
 * Penyusunannya membaca `question-pool.server`, yang memuat bank soal beserta
 * kuncinya. Berkas ini hanya boleh diimpor dari komponen server; hasilnya
 * dikirim ke klien sebagai daftar id dan nama yang sudah bersih.
 */

import { getSubjectsForGrade } from "@/lib/curriculum/framework";
import { selectQuestionPool } from "@/lib/game/question-pool.server";
import type { SubjectOption } from "@/lib/game/types";

export type { SubjectOption };

/**
 * Menyusun daftar mata pelajaran yang BENAR-BENAR dapat dimainkan pada sebuah
 * jenjang, lengkap dengan jumlah soalnya.
 *
 * Urutannya mengikuti urutan kurikulum, supaya tidak berubah-ubah antarjenjang
 * dan pemain menemukan mata pelajaran yang sama di posisi yang sama.
 */
export function getPlayableSubjects(grade: number): readonly SubjectOption[] {
  return getSubjectsForGrade(grade).flatMap((subject): SubjectOption[] => {
    const soal = selectQuestionPool([], { grade, subjectId: subject.id }).filter(
      (q) => q.grade === grade && q.subjectId === subject.id
    );

    // Mata pelajaran yang belum berisi soal untuk jenjang ini tidak
    // ditampilkan, supaya pemain tidak memilih sesuatu yang tidak dapat
    // dimainkan.
    if (soal.length === 0) return [];

    return [{ id: subject.id, name: subject.name, questionCount: soal.length }];
  });
}
