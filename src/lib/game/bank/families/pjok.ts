/**
 * BANK SOAL PJOK — SELURUH JENJANG (KELAS 4–9).
 *
 * ============================================================
 * MENGAPA BERKAS INI MEMAKAI KARTU FAKTA
 * ============================================================
 *
 * PJOK adalah mata pelajaran yang isinya FAKTA: aturan permainan, jumlah
 * pemain, nama teknik, ukuran lapangan, lama pertandingan. Fakta seperti itu
 * dapat dinyatakan sebagai kartu — satu kartu untuk satu permainan atau satu
 * konsep kesehatan — dan dari setiap kartu diturunkan beberapa soal.
 *
 * Cara itu dipilih karena tiga alasan, dan ketiganya penting:
 *
 *   1. JUMLAHNYA MENCUKUPI. Satu sesi meminta 20 soal, dan anak yang bermain
 *      berkali-kali akan menghafal jawabannya bila banknya tipis. Dengan kartu,
 *      satu tujuan pembelajaran menghasilkan sekitar 100 soal.
 *
 *   2. TIDAK ADA FAKTA YANG DIKARANG. Generator hanya menanyakan fakta yang
 *      ditulis di sini, dan pengecohnya pun fakta NYATA tentang hal lain —
 *      jumlah pemain bola voli menjadi pengecoh bagi jumlah pemain bola basket.
 *      Tidak ada pilihan yang salah secara faktual.
 *
 *   3. JAWABANNYA TIDAK DAPAT DIPERDEBATKAN. Aturan permainan dan angka-angka
 *      kesehatan sudah baku. Soal PJOK yang jawabannya bergantung pada pendapat
 *      tidak akan pernah lolos dari berkas ini.
 *
 * ============================================================
 * CATATAN PENGISIAN
 * ============================================================
 *
 * Setiap bidang fakta harus punya SEKURANGNYA EMPAT NILAI BERBEDA di seluruh
 * kartu satu keluarga, karena satu soal memerlukan tiga pengecoh. Bila sebuah
 * bidang hanya punya tiga nilai, perakitan bank akan gagal dengan pesan yang
 * jelas — dan itu memang yang diinginkan, bukan soal cacat yang lolos.
 *
 * Angka ditulis dengan gaya Indonesia: "2 × 45 menit", bukan "2 x 45 menit".
 */

import { keluargaDariKartu } from "./kartu";
import type { Bidang, Kartu } from "./kartu";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 4 — KEBUGARAN JASMANI
// ============================================================

/**
 * Latihan kebugaran, beserta bagian tubuh yang dilatih dan cara melakukannya.
 *
 * Bidang "melatih" dipakai untuk soal maju dan balik sekaligus: anak perlu tahu
 * bahwa push up melatih lengan, DAN bahwa latihan untuk lengan adalah push up.
 */
const LATIHAN: readonly Kartu[] = [
  { nama: "push up", fakta: { melatih: "otot lengan", posisi: "tengkurap", alat: "tanpa alat" } },
  { nama: "sit up", fakta: { melatih: "otot perut", posisi: "berbaring", alat: "tanpa alat" } },
  { nama: "back up", fakta: { melatih: "otot punggung", posisi: "tengkurap", alat: "tanpa alat" } },
  { nama: "squat jump", fakta: { melatih: "otot kaki", posisi: "berdiri", alat: "tanpa alat" } },
  { nama: "pull up", fakta: { melatih: "otot lengan dan bahu", posisi: "bergantung", alat: "palang tunggal" } },
  { nama: "lari jarak jauh", fakta: { melatih: "daya tahan jantung dan paru", posisi: "berdiri", alat: "tanpa alat" } },
  { nama: "lari zig-zag", fakta: { melatih: "kelincahan", posisi: "berdiri", alat: "kun" } },
  { nama: "peregangan", fakta: { melatih: "kelenturan", posisi: "berdiri", alat: "tanpa alat" } },
  { nama: "lompat tali", fakta: { melatih: "daya tahan dan koordinasi", posisi: "berdiri", alat: "tali" } },
  { nama: "angkat beban", fakta: { melatih: "kekuatan otot", posisi: "berdiri", alat: "beban" } },
  { nama: "senam irama", fakta: { melatih: "kelenturan dan koordinasi", posisi: "berdiri", alat: "musik" } },
  { nama: "berenang", fakta: { melatih: "daya tahan seluruh tubuh", posisi: "di air", alat: "kolam" } },
];

const BIDANG_LATIHAN: readonly Bidang[] = [
  {
    kunci: "melatih",
    tanya: (n) => `Bagian tubuh yang paling dilatih oleh ${n} adalah?`,
    tanyaBalik: (_n, v) =>
      `Latihan yang paling tepat untuk melatih ${v} adalah?`,
    alasan: (n, v) => `${n} melatih ${v}, karena gerakannya memang membebani bagian itu.`,
  },
  {
    kunci: "posisi",
    tanya: (n) => `Posisi awal saat melakukan ${n} adalah?`,
    alasan: (n, v) => `${n} dimulai dari posisi ${v}.`,
  },
  {
    kunci: "alat",
    tanya: (n) => `Alat yang diperlukan untuk melakukan ${n} adalah?`,
    alasan: (n, v) => `${n} dilakukan dengan ${v}.`,
  },
];

// ============================================================
// KELAS 4 — PERMAINAN BOLA KECIL
// ============================================================

const BOLA_KECIL: readonly Kartu[] = [
  { nama: "rounders", fakta: { alat: "bola kecil dan pemukul", pemain: "12 orang", lapangan: "segitiga", tujuan: "memukul bola lalu berlari ke tiang" } },
  { nama: "kasti", fakta: { alat: "bola kasti dan pemukul", pemain: "12 orang", lapangan: "persegi panjang", tujuan: "memukul bola lalu berlari ke tiang" } },
  { nama: "bulu tangkis", fakta: { alat: "raket dan kok", pemain: "2 orang", lapangan: "persegi panjang berjaring", tujuan: "menjatuhkan kok di daerah lawan" } },
  { nama: "tenis meja", fakta: { alat: "bet dan bola pingpong", pemain: "2 orang", lapangan: "meja berjaring", tujuan: "memantulkan bola melewati jaring" } },
  { nama: "bola voli mini", fakta: { alat: "bola voli", pemain: "6 orang", lapangan: "persegi panjang berjaring", tujuan: "menjatuhkan bola di daerah lawan" } },
  { nama: "sepak bola mini", fakta: { alat: "bola sepak", pemain: "7 orang", lapangan: "persegi panjang", tujuan: "memasukkan bola ke gawang lawan" } },
  { nama: "bola basket mini", fakta: { alat: "bola basket", pemain: "5 orang", lapangan: "persegi panjang", tujuan: "memasukkan bola ke ring lawan" } },
  { nama: "gobak sodor", fakta: { alat: "tanpa alat", pemain: "8 orang", lapangan: "persegi panjang bergaris", tujuan: "melewati garis penjaga" } },
  { nama: "kucing-kucingan", fakta: { alat: "bola", pemain: "5 orang", lapangan: "lapangan terbuka", tujuan: "menghindari sentuhan bola" } },
  { nama: "engklek", fakta: { alat: "gacuk dan kapur", pemain: "2 orang", lapangan: "kotak-kotak di tanah", tujuan: "melompati kotak dengan satu kaki" } },
  { nama: "lompat karet", fakta: { alat: "karet gelang", pemain: "3 orang", lapangan: "lapangan terbuka", tujuan: "melompati karet yang direntangkan" } },
  { nama: "petak umpet", fakta: { alat: "tanpa alat", pemain: "4 orang", lapangan: "lapangan terbuka", tujuan: "bersembunyi dari pencari" } },
];

const BIDANG_BOLA_KECIL: readonly Bidang[] = [
  {
    kunci: "alat",
    tanya: (n) => `Alat utama yang dipakai dalam permainan ${n} adalah?`,
    alasan: (n, v) => `${n} dimainkan dengan ${v}.`,
  },
  {
    kunci: "pemain",
    tanya: (n) => `Jumlah pemain ${n} dalam satu regu adalah?`,
    alasan: (n, v) => `Satu regu ${n} terdiri atas ${v}.`,
  },
  {
    kunci: "tujuan",
    tanya: (n) => `Tujuan utama permainan ${n} adalah?`,
    tanyaBalik: (_n, v) => `Permainan yang tujuannya ${v} adalah?`,
    alasan: (n, v) => `Tujuan ${n} adalah ${v}.`,
  },
  {
    kunci: "lapangan",
    tanya: (n) => `Bentuk lapangan permainan ${n} adalah?`,
    alasan: (n, v) => `${n} dimainkan di lapangan berbentuk ${v}.`,
  },
];

// ============================================================
// KELAS 4 — POLA HIDUP SEHAT
// ============================================================

/**
 * Zat gizi dan manfaatnya.
 *
 * Dipisahkan dari kartu kebiasaan buruk di bawah dengan sengaja. Zat gizi
 * ditanyakan lewat manfaat dan sumbernya, sedangkan kebiasaan buruk ditanyakan
 * lewat akibatnya — dan bila keduanya digabung dalam satu daftar, pengecoh
 * untuk "sumber protein" akan berisi "merokok", yang tidak berarti apa pun.
 * Memisahkannya membuat setiap pengecoh tetap masuk akal.
 */
const GIZI: readonly Kartu[] = [
  { nama: "karbohidrat", fakta: { manfaat: "sumber tenaga utama", sumber: "nasi, roti, dan umbi-umbian" } },
  { nama: "protein", fakta: { manfaat: "membangun dan memperbaiki jaringan", sumber: "ikan, telur, dan kacang-kacangan" } },
  { nama: "vitamin", fakta: { manfaat: "menjaga daya tahan tubuh", sumber: "buah dan sayur" } },
  { nama: "mineral", fakta: { manfaat: "menjaga kerja organ tubuh", sumber: "sayur, susu, dan ikan" } },
  { nama: "air", fakta: { manfaat: "mengganti cairan tubuh yang hilang", sumber: "air minum dan buah" } },
  { nama: "lemak", fakta: { manfaat: "cadangan tenaga dan pelarut vitamin", sumber: "minyak, mentega, dan kacang" } },
  { nama: "serat", fakta: { manfaat: "melancarkan pencernaan", sumber: "sayur, buah, dan biji-bijian" } },
  { nama: "kalsium", fakta: { manfaat: "memperkuat tulang dan gigi", sumber: "susu, ikan, dan sayuran hijau" } },
  { nama: "zat besi", fakta: { manfaat: "membentuk sel darah merah", sumber: "daging, hati, dan bayam" } },
  { nama: "yodium", fakta: { manfaat: "menjaga kerja kelenjar tiroid", sumber: "garam beryodium dan makanan laut" } },
];

/**
 * Kebiasaan yang mengganggu kesehatan, beserta akibatnya.
 *
 * Ditanyakan HANYA lewat akibatnya, karena justru itulah yang perlu dipahami
 * anak: bukan bahwa kebiasaan itu buruk, melainkan apa yang terjadi karenanya.
 */
const KEBIASAAN_BURUK: readonly Kartu[] = [
  { nama: "kurang tidur", fakta: { akibat: "daya tahan tubuh dan konsentrasi menurun" } },
  { nama: "makan berlebihan", fakta: { akibat: "berat badan berlebih" } },
  { nama: "malas bergerak", fakta: { akibat: "kebugaran jasmani menurun" } },
  { nama: "merokok", fakta: { akibat: "kesehatan paru-paru terganggu" } },
  { nama: "jajan sembarangan", fakta: { akibat: "mudah terkena penyakit pencernaan" } },
  { nama: "jarang mencuci tangan", fakta: { akibat: "kuman mudah masuk ke tubuh" } },
  { nama: "mengonsumsi minuman manis berlebihan", fakta: { akibat: "gigi mudah berlubang" } },
  { nama: "menonton layar terlalu lama", fakta: { akibat: "mata cepat lelah" } },
];

/**
 * Zat gizi, ditanyakan lewat manfaat dan sumbernya.
 *
 * `tanyaBalik` sengaja TIDAK dipakai di sini. "Zat gizi yang bermanfaat sebagai
 * melancarkan pencernaan adalah?" tersusun janggal, karena nilai `manfaat`
 * ditulis sebagai frasa kerja ("melancarkan pencernaan"), bukan sebagai kata
 * benda. Menuliskan kalimat yang janggal demi menambah jumlah soal akan
 * membuat bank ini terasa rusak — dan jumlahnya sudah cukup tanpa itu.
 */
const BIDANG_GIZI: readonly Bidang[] = [
  {
    kunci: "manfaat",
    tanya: (n) => `Manfaat ${n} bagi tubuh adalah?`,
    alasan: (n, v) => `${n} bermanfaat sebagai ${v} bagi tubuh.`,
  },
  {
    kunci: "sumber",
    tanya: (n) => `Bahan makanan yang menjadi sumber ${n} adalah?`,
    tanyaBalik: (_n, v) => `Zat gizi yang banyak terdapat pada ${v} adalah?`,
    alasan: (n, v) => `${n} terdapat pada ${v}.`,
  },
];

const BIDANG_KEBIASAAN: readonly Bidang[] = [
  {
    kunci: "akibat",
    tanya: (n) => `Akibat yang timbul dari kebiasaan ${n} adalah?`,
    tanyaBalik: (_n, v) => `Kebiasaan yang menyebabkan ${v} adalah?`,
    alasan: (n, v) => `Kebiasaan ${n} menyebabkan ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 4
// ============================================================

export const PJOK_K4_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok4-kebugaran",
    subjectId: "pjok",
    grade: 4,
    objectiveId: "pjok-4-kebugaran",
    kartu: LATIHAN,
    bidang: BIDANG_LATIHAN,
    pembuka: "Setiap bentuk latihan membebani bagian tubuh yang berbeda.",
    hint: "Ingat gerakan apa yang dilakukan latihan itu.",
    count: 36,
  }),
  keluargaDariKartu({
    id: "pjok4-bola-kecil",
    subjectId: "pjok",
    grade: 4,
    objectiveId: "pjok-4-bola-kecil",
    kartu: BOLA_KECIL,
    bidang: BIDANG_BOLA_KECIL,
    pembuka: "Setiap permainan bola kecil punya alat, aturan, dan tujuannya sendiri.",
    hint: "Ingat alat yang dipakai dan tujuan permainannya.",
    count: 36,
  }),
  keluargaDariKartu({
    id: "pjok4-pola-sehat",
    subjectId: "pjok",
    grade: 4,
    objectiveId: "pjok-4-pola-hidup-sehat",
    kartu: GIZI,
    bidang: BIDANG_GIZI,
    pembuka: "Kesehatan tubuh dijaga melalui makanan bergizi dan kebiasaan yang baik.",
    hint: "Ingat apa manfaatnya bagi tubuh dan bahan makanannya.",
    count: 30,
  }),
  keluargaDariKartu({
    id: "pjok4-kebiasaan-buruk",
    subjectId: "pjok",
    grade: 4,
    objectiveId: "pjok-4-pola-hidup-sehat",
    kartu: KEBIASAAN_BURUK,
    bidang: BIDANG_KEBIASAAN,
    pembuka: "Kebiasaan sehari-hari menentukan kesehatan tubuh.",
    hint: "Ingat apa yang terjadi pada tubuh bila kebiasaan itu dilakukan terus-menerus.",
    count: 16,
  }),
];
