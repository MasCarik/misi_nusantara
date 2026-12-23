/**
 * Normalisasi dan pencocokan jawaban.
 *
 * Dipisahkan ke modul tersendiri agar penilaian (scoring.ts) dan pembangunan
 * sesi (session.ts) berbagi satu definisi kebenaran. Dua salinan logika
 * pencocokan jawaban adalah cara paling mudah membuat nilai tidak konsisten.
 */

/**
 * Menormalkan jawaban isian bebas sebelum dibandingkan.
 *
 * Menghapus kapitalisasi, spasi berlebih, dan tanda baca tepi — sehingga
 * "  Jakarta " dan "jakarta." dinilai sama. Ini penting untuk anak: menilai
 * salah karena huruf kapital adalah kesalahan pedagogis, bukan ketelitian.
 */
export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[.,;:!?"']+|[.,;:!?"']+$/g, "");
}

/**
 * Memeriksa apakah jawaban isian cocok dengan salah satu varian yang diterima.
 *
 * Guru dapat menambah varian ejaan tanpa mengubah logika penilaian.
 */
export function matchesAcceptedAnswer(
  response: string,
  acceptedAnswers: readonly string[]
): boolean {
  const normalized = normalizeAnswer(response);
  return acceptedAnswers.some((a) => normalizeAnswer(a) === normalized);
}
