/**
 * TUJUAN KETIGA PJOK KELAS 6–9.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================
 *
 * Setelah keluarga di `pjok-lanjutan.ts` dirakit, jenjang 6 sampai 9 baru
 * memiliki DUA tujuan pembelajaran, sedangkan jenjang 4 dan 5 sudah tiga.
 *
 * Satu tujuan yang hilang bukan sekadar berarti soal berkurang. Penilaian
 * capaian dilakukan PER TUJUAN, sehingga jenjang yang tujuannya kurang akan
 * tampak lebih tipis pemetaannya daripada jenjang lain — padahal yang kurang
 * hanya cakupan bahannya, bukan mutu soalnya. Karena itu tiap jenjang
 * dilengkapi satu tujuan lagi, dan bahannya dipilih yang memang belum
 * tercakup di berkas sebelumnya.
 */

import { keluargaDariKartu } from "./kartu";
import type { Bidang, Kartu } from "./kartu";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 6 — TES KEBUGARAN JASMANI
// ============================================================

/**
 * Butir tes kebugaran, beserta kemampuan yang diukurnya.
 *
 * Bidang "mengukur" dipakai dua arah: anak perlu tahu bahwa lari 1000 meter
 * mengukur daya tahan, DAN bahwa tes untuk daya tahan adalah lari 1000 meter.
 */
const TES_KEBUGARAN: readonly Kartu[] = [
  { nama: "lari cepat 50 meter", fakta: { mengukur: "kecepatan", cara: "berlari secepat mungkin menempuh jarak 50 meter", satuan: "detik" } },
  { nama: "baring duduk 30 detik", fakta: { mengukur: "kekuatan otot perut", cara: "mengangkat badan dari posisi berbaring selama 30 detik", satuan: "jumlah ulangan" } },
  { nama: "angkat tubuh 30 detik", fakta: { mengukur: "kekuatan otot lengan", cara: "mengangkat badan pada palang selama 30 detik", satuan: "jumlah ulangan" } },
  { nama: "loncat tegak", fakta: { mengukur: "daya ledak otot kaki", cara: "melompat setinggi mungkin dari posisi berdiri", satuan: "sentimeter" } },
  { nama: "lari 1000 meter", fakta: { mengukur: "daya tahan jantung dan paru", cara: "berlari menempuh jarak 1000 meter tanpa berhenti", satuan: "menit" } },
  { nama: "sikap lilin", fakta: { mengukur: "keseimbangan tubuh", cara: "berdiri dengan kedua tangan menopang pinggul", satuan: "detik" } },
  { nama: "lari zig-zag", fakta: { mengukur: "kelincahan", cara: "berlari berbelok-belok melewati kun", satuan: "detik" } },
  { nama: "duduk jangkau", fakta: { mengukur: "kelenturan", cara: "duduk lalu menjangkau ujung kaki selurus mungkin", satuan: "sentimeter" } },
];

const BIDANG_TES_KEBUGARAN: readonly Bidang[] = [
  {
    kunci: "mengukur",
    tanya: (n) => `Tes ${n} bertujuan mengukur?`,
    tanyaBalik: (_n, v) => `Tes kebugaran untuk mengukur ${v} adalah?`,
    alasan: (n, v) => `Tes ${n} mengukur ${v}.`,
  },
  {
    kunci: "cara",
    tanya: (n) => `Cara melaksanakan tes ${n} adalah?`,
    alasan: (n, v) => `Tes ${n} dilaksanakan dengan ${v}.`,
  },
  {
    kunci: "satuan",
    tanya: (n) => `Hasil tes ${n} dicatat dalam satuan?`,
    alasan: (n, v) => `Hasil ${n} dicatat dalam ${v}.`,
  },
];

// ============================================================
// KELAS 7 — KESEHATAN LINGKUNGAN
// ============================================================

const LINGKUNGAN7: readonly Kartu[] = [
  { nama: "membuang sampah pada tempatnya", fakta: { manfaat: "lingkungan bersih dan bebas penyakit", dampakBuruk: "lingkungan kotor dan menjadi sarang penyakit" } },
  { nama: "menguras bak air", fakta: { manfaat: "nyamuk tidak dapat berkembang biak", dampakBuruk: "nyamuk berkembang biak dan menyebarkan demam berdarah" } },
  { nama: "menanam pohon", fakta: { manfaat: "udara menjadi segar dan teduh", dampakBuruk: "udara panas dan lingkungan gersang" } },
  { nama: "menghemat air", fakta: { manfaat: "persediaan air bersih terjaga", dampakBuruk: "air bersih cepat habis" } },
  { nama: "menggunakan sepeda ke sekolah", fakta: { manfaat: "mengurangi polusi udara dan menyehatkan tubuh", dampakBuruk: "polusi udara bertambah" } },
  { nama: "memisahkan sampah organik dan anorganik", fakta: { manfaat: "sampah lebih mudah diolah dan didaur ulang", dampakBuruk: "sampah menumpuk dan sulit diolah" } },
  { nama: "membersihkan saluran air", fakta: { manfaat: "air mengalir lancar dan terhindar dari banjir", dampakBuruk: "saluran tersumbat dan terjadi banjir" } },
  { nama: "mengurangi penggunaan plastik sekali pakai", fakta: { manfaat: "sampah plastik berkurang", dampakBuruk: "sampah plastik menumpuk dan sulit terurai" } },
];

const BIDANG_LINGKUNGAN7: readonly Bidang[] = [
  {
    kunci: "manfaat",
    tanya: (n) => `Manfaat ${n} bagi lingkungan adalah?`,
    tanyaBalik: (_n, v) => `Tindakan yang membuat ${v} adalah?`,
    alasan: (n, v) => `${n} membuat ${v}.`,
  },
  {
    kunci: "dampakBuruk",
    tanya: (n) => `Akibat yang timbul bila tidak melakukan ${n} adalah?`,
    alasan: (n, v) => `Bila ${n} tidak dilakukan, ${v}.`,
  },
];

// ============================================================
// KELAS 8 — PENDIDIKAN JASMANI DAN REKREASI
// ============================================================

const REKREASI8: readonly Kartu[] = [
  { nama: "berkebun", fakta: { manfaat: "melatih kesabaran dan mengisi waktu luang", tempat: "halaman rumah", alat: "cangkul dan pot" } },
  { nama: "berkemah", fakta: { manfaat: "melatih kemandirian dan kerja sama", tempat: "alam terbuka", alat: "tenda dan perlengkapan tidur" } },
  { nama: "mendaki gunung", fakta: { manfaat: "melatih daya tahan dan keberanian", tempat: "pegunungan", alat: "sepatu dan tas carrier" } },
  { nama: "bersepeda", fakta: { manfaat: "melatih daya tahan jantung", tempat: "jalan atau lintasan", alat: "sepeda dan helm" } },
  { nama: "berenang", fakta: { manfaat: "melatih seluruh otot tubuh", tempat: "kolam renang", alat: "pakaian renang dan kacamata renang" } },
  { nama: "memancing", fakta: { manfaat: "melatih kesabaran dan ketenangan", tempat: "sungai atau kolam", alat: "joran dan umpan" } },
  { nama: "jogging", fakta: { manfaat: "menjaga kebugaran jantung dan paru", tempat: "jalan atau taman", alat: "sepatu olahraga" } },
  { nama: "bermain bulu tangkis", fakta: { manfaat: "melatih kelincahan dan refleks", tempat: "lapangan bulu tangkis", alat: "raket dan kok" } },
];

const BIDANG_REKREASI8: readonly Bidang[] = [
  {
    kunci: "manfaat",
    tanya: (n) => `Manfaat kegiatan ${n} bagi kesehatan adalah?`,
    tanyaBalik: (_n, v) => `Kegiatan rekreasi yang ${v} adalah?`,
    alasan: (n, v) => `${n} ${v}.`,
  },
  {
    kunci: "tempat",
    tanya: (n) => `Tempat yang biasa dipakai untuk ${n} adalah?`,
    alasan: (n, v) => `${n} biasa dilakukan di ${v}.`,
  },
  {
    kunci: "alat",
    tanya: (n) => `Peralatan yang diperlukan untuk ${n} adalah?`,
    alasan: (n, v) => `${n} memerlukan ${v}.`,
  },
];

// ============================================================
// KELAS 9 — PERTOLONGAN PERTAMA PADA CEDERA
// ============================================================

const P3K9: readonly Kartu[] = [
  { nama: "luka lecet", fakta: { tanda: "kulit tergores dan terasa perih", tindakan: "membersihkan luka dengan air bersih lalu menutupnya", larangan: "menggosok luka dengan kain kotor" } },
  { nama: "luka bakar ringan", fakta: { tanda: "kulit memerah dan terasa panas", tindakan: "mengalirkan air dingin pada luka", larangan: "mengolesi luka dengan odol" } },
  { nama: "memar", fakta: { tanda: "kulit membiru dan terasa nyeri", tindakan: "mengompres dengan air dingin", larangan: "memijat bagian yang memar" } },
  { nama: "keseleo", fakta: { tanda: "sendi bengkak dan sulit digerakkan", tindakan: "membalut sendi dan mengistirahatkannya", larangan: "memaksa sendi untuk digerakkan" } },
  { nama: "mimisan", fakta: { tanda: "darah keluar dari hidung", tindakan: "menundukkan kepala dan menekan cuping hidung", larangan: "mendongakkan kepala ke belakang" } },
  { nama: "pingsan", fakta: { tanda: "hilang kesadaran sementara", tindakan: "membaringkan korban dan meninggikan kakinya", larangan: "memberi minum saat belum sadar" } },
  { nama: "terkilir", fakta: { tanda: "otot terasa nyeri saat digerakkan", tindakan: "mengistirahatkan bagian yang terkilir", larangan: "melanjutkan aktivitas berat" } },
  { nama: "keram otot", fakta: { tanda: "otot menegang dan terasa sakit", tindakan: "meregangkan otot yang keram dengan lembut", larangan: "menarik otot secara mendadak" } },
];

const BIDANG_P3K9: readonly Bidang[] = [
  {
    kunci: "tindakan",
    tanya: (n) => `Pertolongan pertama yang benar pada ${n} adalah?`,
    tanyaBalik: (_n, v) => `Cedera yang ditangani dengan ${v} adalah?`,
    alasan: (n, v) => `Pada ${n}, pertolongan pertamanya adalah ${v}.`,
  },
  {
    kunci: "tanda",
    tanya: (n) => `Tanda yang muncul pada ${n} adalah?`,
    alasan: (n, v) => `${n} ditandai dengan ${v}.`,
  },
  {
    kunci: "larangan",
    tanya: (n) => `Tindakan yang HARUS DIHINDARI pada ${n} adalah?`,
    alasan: (n, v) => `Pada ${n}, hindari ${v} karena dapat memperburuk keadaan.`,
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const PJOK_TAMBAHAN_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok6-tes-kebugaran",
    subjectId: "pjok",
    grade: 6,
    objectiveId: "pjok-6-tes-kebugaran",
    kartu: TES_KEBUGARAN,
    bidang: BIDANG_TES_KEBUGARAN,
    pembuka: "Setiap butir tes kebugaran mengukur kemampuan yang berbeda.",
    hint: "Ingat kemampuan apa yang diukur dan satuannya.",
    count: 24,
  }),
  keluargaDariKartu({
    id: "pjok7-lingkungan",
    subjectId: "pjok",
    grade: 7,
    objectiveId: "pjok-7-kesehatan-lingkungan",
    kartu: LINGKUNGAN7,
    bidang: BIDANG_LINGKUNGAN7,
    pembuka: "Kesehatan lingkungan dijaga melalui kebiasaan sehari-hari.",
    hint: "Ingat manfaatnya bagi lingkungan dan akibat bila ditinggalkan.",
    count: 16,
  }),
  keluargaDariKartu({
    id: "pjok8-rekreasi",
    subjectId: "pjok",
    grade: 8,
    objectiveId: "pjok-8-rekreasi-sehat",
    kartu: REKREASI8,
    bidang: BIDANG_REKREASI8,
    pembuka: "Rekreasi yang sehat sekaligus melatih kebugaran tubuh.",
    hint: "Ingat kemampuan yang dilatih dan peralatan yang dipakai.",
    count: 24,
  }),
  keluargaDariKartu({
    id: "pjok9-p3k",
    subjectId: "pjok",
    grade: 9,
    objectiveId: "pjok-9-pertolongan-pertama",
    kartu: P3K9,
    bidang: BIDANG_P3K9,
    pembuka: "Pertolongan pertama yang tepat mencegah cedera menjadi lebih berat.",
    hint: "Ingat tanda cederanya dan tindakan yang benar.",
    count: 24,
  }),
];
