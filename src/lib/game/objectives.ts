/**
 * Deskripsi tujuan pembelajaran untuk umpan balik.
 *
 * MENGAPA BERKAS INI ADA:
 * Umpan balik lama hanya berkata "Belum tepat. Baca lagi dengan cermat."
 * Kalimat itu tidak mengajarkan apa pun — anak tidak tahu APA yang salah atau
 * MENGAPA. Untuk produk edukasi, itu cacat inti: kesalahan adalah momen paling
 * berharga untuk belajar, dan justru di situ aplikasi tidak berkata apa-apa.
 *
 * Setiap soal sudah memetakan ke tujuan pembelajaran (`objectiveId`), dan
 * tujuan itu punya deskripsi terkurasi. Deskripsi itulah yang dipakai untuk
 * menerangkan konsep di balik soal.
 *
 * ATURAN KEAMANAN — INI PENTING:
 * Umpan balik TIDAK BOLEH mengungkap jawaban benar. Bila jawaban diungkap,
 * anak dapat memulai misi baru, menemui soal yang sama, dan langsung tahu
 * jawabannya — bank soal bisa dienumerasi sedikit demi sedikit. Karena itu yang
 * diungkap adalah KONSEP-nya, bukan jawabannya.
 *
 * Deskripsi tujuan aman untuk itu: sifatnya tingkat topik, bukan tingkat soal.
 * "Membedakan jenis teks berdasarkan tujuannya" tidak memberi tahu bahwa
 * jawaban sebuah soal tertentu adalah "persuasi" — anak tetap harus berpikir.
 *
 * Berkas ini aman dikirim ke browser: tidak memuat kunci jawaban apa pun.
 */

/**
 * Deskripsi tujuan pembelajaran, disalin dari `supabase/seed.sql`.
 *
 * Disimpan sebagai peta statis karena bank soal yang dipakai aplikasi juga
 * statis (`SEED_QUESTIONS`). Bila kelak soal diambil dari database, peta ini
 * dapat digantikan `fetchLearningObjectives()` di repository.ts — yang sudah
 * ada dan sudah menangani jalur database, tetapi belum dipakai.
 */
export const OBJECTIVE_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "mtk-4-pecahan":
    "Peserta didik dapat membandingkan dan menyederhanakan pecahan senilai.",
  "mtk-7-bilangan-bulat":
    "Peserta didik dapat mengidentifikasi bilangan prima dan faktorisasi.",
  "bi-4-ide-pokok":
    "Peserta didik dapat menemukan ide pokok dalam paragraf.",
  "bi-7-jenis-teks":
    "Peserta didik dapat membedakan jenis teks berdasarkan tujuannya.",
  "eng-7-greetings":
    "Peserta didik dapat menggunakan ungkapan sapaan dan perkenalan.",
  "ipas-4-siklus-air":
    "Peserta didik dapat menjelaskan tahapan siklus air.",
  "ipas-5-flora-fauna-nusantara":
    "Peserta didik dapat mengidentifikasi flora dan fauna endemik Indonesia serta status konservasinya.",
  "ipas-6-budaya-nusantara":
    "Peserta didik dapat menghargai keanekaragaman budaya Nusantara.",
  "ipa-7-suhu-kalor":
    "Peserta didik dapat menjelaskan pengukuran suhu dan perpindahan kalor.",
  "ipa-8-fotosintesis":
    "Peserta didik dapat menjelaskan proses fotosintesis.",
  "ipa-9-listrik":
    "Peserta didik dapat menjelaskan besaran pada rangkaian listrik.",
  "ips-7-kerja-sama-asean":
    "Peserta didik dapat menjelaskan bentuk kerja sama negara ASEAN.",
  "ips-8-kerajaan-nusantara":
    "Peserta didik dapat menjelaskan kejayaan kerajaan maritim Nusantara.",
  "ips-9-globalisasi":
    "Peserta didik dapat menganalisis dampak globalisasi.",
};

/**
 * Mengubah deskripsi tujuan menjadi kalimat yang ditujukan KEPADA anak.
 *
 * Deskripsi kurikulum ditulis dalam orang ketiga ("Peserta didik dapat ...")
 * karena memang untuk dokumen resmi. Membacakannya apa adanya kepada anak
 * terasa seperti membaca berkas administrasi. Di sini awalan itu dibuang
 * sehingga kalimatnya berbicara langsung kepada anak.
 *
 * Mengembalikan null bila tujuan tidak dikenal — pemanggil harus menangani
 * kasus itu, bukan menampilkan kalimat kosong.
 */
export function objectivePhrase(objectiveId: string): string | null {
  const description = OBJECTIVE_DESCRIPTIONS[objectiveId];
  if (!description) return null;

  const prefix = "Peserta didik dapat ";
  const phrase = description.startsWith(prefix)
    ? description.slice(prefix.length)
    : description;

  // Buang titik di akhir: kalimat ini akan disisipkan ke kalimat lain.
  return phrase.replace(/\.$/, "");
}
