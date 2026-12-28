/**
 * BANK SOAL PJOK KELAS 5–9.
 *
 * Dipisahkan dari `pjok.ts` (yang memuat kelas 4) semata karena panjangnya.
 * Keduanya memakai mesin kartu fakta yang sama, dan alasan pemakaiannya sudah
 * dijelaskan di berkas itu: PJOK berisi FAKTA yang sudah baku — aturan
 * permainan, jumlah pemain, nama teknik, ukuran lapangan — sehingga dapat
 * dinyatakan sebagai kartu tanpa pernah mengarang jawaban.
 *
 * ============================================================
 * CATATAN PENGISIAN
 * ============================================================
 *
 * Setiap bidang fakta harus punya SEKURANGNYA EMPAT NILAI BERBEDA di seluruh
 * kartu satu keluarga, karena satu soal memerlukan tiga pengecoh. Bidang yang
 * hanya punya tiga nilai akan menggagalkan perakitan bank dengan pesan yang
 * jelas — dan itu memang yang diinginkan.
 */

import { keluargaDariKartu } from "./kartu";
import type { Bidang, Kartu } from "./kartu";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 5 — ATLETIK
// ============================================================

/**
 * Nomor atletik, beserta teknik dasarnya.
 *
 * CATATAN TENTANG BIDANG YANG DIBUANG.
 * Versi pertama daftar ini memakai bidang "nomor" untuk menyatakan bahwa lari
 * estafet termasuk nomor lari, dan seterusnya. Bidang itu DIBUANG, karena
 * cabang atletik hanya mengenal TIGA nomor — lari, lompat, dan lempar. Dengan
 * tiga nilai, sebuah soal hanya dapat menyusun DUA pengecoh, padahal empat
 * pilihan menuntut tiga. Perakitan bank menolaknya, dan penolakan itu benar:
 * memaksakannya berarti mengarang nomor keempat yang tidak ada dalam cabang
 * olahraga ini.
 *
 * Sebagai gantinya dipakai bidang "ciri", yang menyatakan hal khas tiap nomor.
 * Nilainya dua belas dan semuanya berbeda, sehingga pengecohnya cukup — dan
 * pertanyaannya justru lebih dalam, karena anak harus mengenali ciri nomornya,
 * bukan sekadar menghafal penggolongannya.
 */
const ATLETIK: readonly Kartu[] = [
  { nama: "lari jarak pendek", fakta: { ciri: "dilakukan secepat mungkin dalam waktu singkat", teknik: "start jongkok", alat: "tanpa alat" } },
  { nama: "lari jarak menengah", fakta: { ciri: "menuntut pengaturan napas dan kecepatan yang tetap", teknik: "start berdiri", alat: "tanpa alat" } },
  { nama: "lari jarak jauh", fakta: { ciri: "menuntut daya tahan tubuh yang tinggi", teknik: "start berdiri", alat: "tanpa alat" } },
  { nama: "lari estafet", fakta: { ciri: "dilakukan beregu dengan berpindah tongkat", teknik: "memberi dan menerima tongkat", alat: "tongkat estafet" } },
  { nama: "lari gawang", fakta: { ciri: "harus melewati rintangan di sepanjang lintasan", teknik: "melewati gawang", alat: "gawang" } },
  { nama: "lompat jauh", fakta: { ciri: "menolak dengan satu kaki untuk mencapai jarak terjauh", teknik: "awalan, tolakan, melayang, mendarat", alat: "bak pasir" } },
  { nama: "lompat tinggi", fakta: { ciri: "melewati mistar setinggi mungkin", teknik: "tolakan dengan satu kaki", alat: "mistar dan matras" } },
  { nama: "lompat jangkit", fakta: { ciri: "menggabungkan jingkat, langkah, dan lompat", teknik: "jingkat, langkah, lalu melompat", alat: "bak pasir" } },
  { nama: "tolak peluru", fakta: { ciri: "menolak bola besi dari dekat bahu", teknik: "menolak peluru dari bahu", alat: "peluru" } },
  { nama: "lempar lembing", fakta: { ciri: "melempar tongkat berujung runcing sejauh mungkin", teknik: "melempar melewati bahu", alat: "lembing" } },
  { nama: "lempar cakram", fakta: { ciri: "melempar piringan besi dengan memutar badan", teknik: "memutar badan lalu melempar", alat: "cakram" } },
  { nama: "lontar martil", fakta: { ciri: "melontarkan bola besi bertali dengan berputar", teknik: "memutar badan lalu melontar", alat: "martil" } },
];

const BIDANG_ATLETIK: readonly Bidang[] = [
  {
    kunci: "ciri",
    tanya: (n) => `Ciri khas ${n} adalah?`,
    tanyaBalik: (_n, v) => `Nomor atletik yang ${v} adalah?`,
    alasan: (n, v) => `${n} ${v}.`,
  },
  {
    kunci: "teknik",
    tanya: (n) => `Teknik dasar yang benar pada ${n} adalah?`,
    alasan: (n, v) => `Teknik dasar ${n} adalah ${v}.`,
  },
  {
    kunci: "alat",
    tanya: (n) => `Alat yang dipakai pada ${n} adalah?`,
    alasan: (n, v) => `${n} memakai ${v}.`,
  },
];

// ============================================================
// KELAS 5 — KEBUGARAN JASMANI
// ============================================================

const KEBUGARAN5: readonly Kartu[] = [
  { nama: "kekuatan", fakta: { arti: "kemampuan otot mengangkat beban", latihan: "angkat beban dan push up", caraUkur: "jumlah beban yang dapat diangkat" } },
  { nama: "daya tahan", fakta: { arti: "kemampuan tubuh beraktivitas lama tanpa lelah", latihan: "lari jarak jauh dan berenang", caraUkur: "lama bertahan saat beraktivitas" } },
  { nama: "kelincahan", fakta: { arti: "kemampuan mengubah arah gerak dengan cepat", latihan: "lari zig-zag dan shuttle run", caraUkur: "kecepatan berpindah arah" } },
  { nama: "kelenturan", fakta: { arti: "kemampuan sendi bergerak seluas mungkin", latihan: "peregangan dan senam", caraUkur: "luas gerak sendi" } },
  { nama: "kecepatan", fakta: { arti: "kemampuan berpindah tempat dalam waktu singkat", latihan: "lari sprint dan lari akselerasi", caraUkur: "waktu menempuh jarak pendek" } },
  { nama: "keseimbangan", fakta: { arti: "kemampuan mempertahankan posisi tubuh", latihan: "berdiri satu kaki dan sikap lilin", caraUkur: "lama mempertahankan posisi" } },
  { nama: "koordinasi", fakta: { arti: "kemampuan menyelaraskan gerak beberapa anggota tubuh", latihan: "lompat tali dan senam irama", caraUkur: "ketepatan gerak yang selaras" } },
  { nama: "daya ledak", fakta: { arti: "kemampuan mengerahkan kekuatan secepat mungkin", latihan: "lompat jauh dan squat jump", caraUkur: "jauhnya lompatan atau tinggi loncatan" } },
];

const BIDANG_KEBUGARAN5: readonly Bidang[] = [
  {
    kunci: "arti",
    tanya: (n) => `Yang dimaksud ${n} adalah?`,
    tanyaBalik: (_n, v) => `Kemampuan yang berarti ${v} disebut?`,
    alasan: (n, v) => `${n} adalah ${v}.`,
  },
  {
    kunci: "latihan",
    tanya: (n) => `Bentuk latihan yang paling tepat untuk meningkatkan ${n} adalah?`,
    tanyaBalik: (_n, v) => `Latihan ${v} bertujuan meningkatkan?`,
    alasan: (n, v) => `${n} ditingkatkan melalui ${v}.`,
  },
  {
    kunci: "caraUkur",
    tanya: (n) => `Cara mengukur ${n} adalah dengan melihat?`,
    alasan: (n, v) => `${n} diukur dari ${v}.`,
  },
];

// ============================================================
// KELAS 5 — PERMAINAN BOLA BESAR
// ============================================================

/**
 * Permainan bola besar, beserta aturan pokoknya.
 *
 * CATATAN TENTANG DUA CABANG YANG DIBUANG.
 * Versi pertama daftar ini memuat sepak takraw dan polo air. Keduanya DIBUANG
 * karena tidak termasuk permainan bola besar: bola sepak takraw terbuat dari
 * rotan dan berukuran kecil, sedangkan polo air dimainkan di kolam. Menyebut
 * keduanya "bola besar" akan mengajarkan penggolongan yang keliru, dan
 * penggolongan itulah yang sedang diujikan — bukan sekadar nama cabangnya.
 *
 * Enam cabang yang tersisa sudah cukup: setiap bidang di bawah masih punya
 * lima nilai berbeda atau lebih.
 */
const BOLA_BESAR5: readonly Kartu[] = [
  { nama: "sepak bola", fakta: { pemain: "11 orang", induk: "FIFA", tujuan: "memasukkan bola ke gawang lawan", lama: "2 × 45 menit" } },
  { nama: "bola voli", fakta: { pemain: "6 orang", induk: "FIVB", tujuan: "menjatuhkan bola di daerah lawan", lama: "3 set kemenangan" } },
  { nama: "bola basket", fakta: { pemain: "5 orang", induk: "FIBA", tujuan: "memasukkan bola ke ring lawan", lama: "4 × 10 menit" } },
  { nama: "futsal", fakta: { pemain: "5 orang", induk: "FIFA", tujuan: "memasukkan bola ke gawang lawan", lama: "2 × 20 menit" } },
  { nama: "bola tangan", fakta: { pemain: "7 orang", induk: "IHF", tujuan: "melempar bola ke gawang lawan", lama: "2 × 30 menit" } },
  { nama: "rugby", fakta: { pemain: "15 orang", induk: "World Rugby", tujuan: "membawa bola melewati garis lawan", lama: "2 × 40 menit" } },
];

const BIDANG_BOLA_BESAR5: readonly Bidang[] = [
  {
    kunci: "pemain",
    tanya: (n) => `Jumlah pemain ${n} dalam satu regu adalah?`,
    alasan: (n, v) => `Satu regu ${n} terdiri atas ${v}.`,
  },
  {
    kunci: "induk",
    tanya: (n) => `Induk organisasi internasional cabang ${n} adalah?`,
    alasan: (n, v) => `Cabang ${n} dinaungi ${v} di tingkat internasional.`,
  },
  {
    kunci: "tujuan",
    tanya: (n) => `Tujuan utama permainan ${n} adalah?`,
    tanyaBalik: (_n, v) => `Permainan yang tujuannya ${v} adalah?`,
    alasan: (n, v) => `Tujuan ${n} adalah ${v}.`,
  },
  {
    kunci: "lama",
    tanya: (n) => `Lama pertandingan ${n} adalah?`,
    alasan: (n, v) => `Pertandingan ${n} berlangsung ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 5
// ============================================================

export const PJOK_K5_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok5-atletik-nomor",
    subjectId: "pjok",
    grade: 5,
    objectiveId: "pjok-5-atletik",
    kartu: ATLETIK,
    bidang: BIDANG_ATLETIK,
    pembuka: "Cabang atletik terbagi menjadi nomor lari, lompat, dan lempar.",
    hint: "Ingat gerakan utamanya dan alat yang dipakai.",
    count: 34,
  }),
  keluargaDariKartu({
    id: "pjok5-kebugaran",
    subjectId: "pjok",
    grade: 5,
    objectiveId: "pjok-5-kebugaran",
    kartu: KEBUGARAN5,
    bidang: BIDANG_KEBUGARAN5,
    pembuka: "Kebugaran jasmani tersusun dari beberapa kemampuan yang berbeda.",
    hint: "Ingat kemampuan apa yang diukur oleh latihan itu.",
    count: 30,
  }),
  keluargaDariKartu({
    id: "pjok5-bola-besar",
    subjectId: "pjok",
    grade: 5,
    objectiveId: "pjok-5-bola-besar",
    kartu: BOLA_BESAR5,
    bidang: BIDANG_BOLA_BESAR5,
    pembuka: "Setiap permainan bola besar punya aturan dan induk organisasinya sendiri.",
    hint: "Ingat jumlah pemain dan lama pertandingannya.",
    // Setelah sepak takraw dan polo air dibuang, keluarga ini menyediakan 29
    // soal unik. Meminta 30 akan menggagalkan perakitan bank.
    count: 29,
  }),
];

// ============================================================
// KELAS 6 — SENAM DAN KESEHATAN
// ============================================================

const SENAM: readonly Kartu[] = [
  { nama: "roll depan", fakta: { bentuk: "berguling ke depan", otot: "otot perut dan punggung", kesalahan: "mendarat dengan kepala" } },
  { nama: "roll belakang", fakta: { bentuk: "berguling ke belakang", otot: "otot perut dan punggung", kesalahan: "mendarat dengan tengkuk" } },
  { nama: "sikap lilin", fakta: { bentuk: "berdiri dengan kedua tangan menopang pinggul", otot: "otot perut dan pinggang", kesalahan: "pinggul tidak ditopang tangan" } },
  { nama: "kayang", fakta: { bentuk: "melengkungkan badan ke belakang", otot: "otot punggung dan pinggang", kesalahan: "lutut tertekuk" } },
  { nama: "headstand", fakta: { bentuk: "berdiri dengan kepala sebagai tumpuan", otot: "otot leher dan lengan", kesalahan: "tumpuan pada ubun-ubun" } },
  { nama: "handstand", fakta: { bentuk: "berdiri dengan kedua tangan sebagai tumpuan", otot: "otot lengan dan bahu", kesalahan: "siku tertekuk" } },
  { nama: "lompat kangkang", fakta: { bentuk: "melompati peti dengan kaki terbuka", otot: "otot kaki dan lengan", kesalahan: "tidak menolak dengan kedua kaki" } },
  { nama: "lompat jongkok", fakta: { bentuk: "melompati peti dengan kaki ditekuk", otot: "otot kaki dan lengan", kesalahan: "mendarat dengan kaki kaku" } },
  { nama: "meroda", fakta: { bentuk: "berputar ke samping dengan tangan menumpu", otot: "otot lengan dan pinggang", kesalahan: "tangan tidak lurus" } },
  { nama: "senam irama", fakta: { bentuk: "gerakan senam mengikuti iringan musik", otot: "seluruh tubuh", kesalahan: "gerakan tidak sesuai hitungan" } },
];

const BIDANG_SENAM: readonly Bidang[] = [
  {
    kunci: "bentuk",
    tanya: (n) => `Gerakan ${n} dilakukan dengan cara?`,
    tanyaBalik: (_n, v) => `Gerakan senam yang dilakukan dengan ${v} adalah?`,
    alasan: (n, v) => `${n} dilakukan dengan ${v}.`,
  },
  {
    kunci: "otot",
    tanya: (n) => `Otot yang paling banyak dilatih oleh ${n} adalah?`,
    alasan: (n, v) => `${n} terutama melatih ${v}.`,
  },
  {
    kunci: "kesalahan",
    tanya: (n) => `Kesalahan yang sering terjadi saat melakukan ${n} adalah?`,
    alasan: (n, v) => `Pada ${n} sering terjadi kesalahan berupa ${v}.`,
  },
];

const KESEHATAN6: readonly Kartu[] = [
  { nama: "demam berdarah", fakta: { penyebab: "virus dengue", penular: "nyamuk Aedes aegypti", pencegahan: "menguras dan menutup tempat air" } },
  { nama: "malaria", fakta: { penyebab: "parasit Plasmodium", penular: "nyamuk Anopheles", pencegahan: "memakai kelambu saat tidur" } },
  { nama: "tifus", fakta: { penyebab: "bakteri Salmonella typhi", penular: "makanan dan air yang tercemar", pencegahan: "mencuci tangan dan memasak makanan hingga matang" } },
  { nama: "diare", fakta: { penyebab: "bakteri dari makanan yang tercemar", penular: "makanan dan air yang tercemar", pencegahan: "menjaga kebersihan makanan dan minuman" } },
  { nama: "influenza", fakta: { penyebab: "virus influenza", penular: "percikan air liur di udara", pencegahan: "menutup mulut saat bersin" } },
  { nama: "tuberkulosis", fakta: { penyebab: "bakteri Mycobacterium tuberculosis", penular: "percikan air liur di udara", pencegahan: "menjaga ventilasi udara ruangan" } },
  { nama: "cacingan", fakta: { penyebab: "telur cacing", penular: "tanah dan makanan yang tercemar", pencegahan: "memakai alas kaki dan mencuci tangan" } },
  { nama: "hepatitis A", fakta: { penyebab: "virus hepatitis A", penular: "makanan dan air yang tercemar", pencegahan: "mencuci tangan sebelum makan" } },
];

const BIDANG_KESEHATAN6: readonly Bidang[] = [
  {
    kunci: "penyebab",
    tanya: (n) => `Penyebab penyakit ${n} adalah?`,
    alasan: (n, v) => `${n} disebabkan oleh ${v}.`,
  },
  {
    kunci: "penular",
    tanya: (n) => `Penyakit ${n} menular melalui?`,
    tanyaBalik: (_n, v) => `Penyakit yang menular melalui ${v} adalah?`,
    alasan: (n, v) => `${n} menular melalui ${v}.`,
  },
  {
    kunci: "pencegahan",
    tanya: (n) => `Cara mencegah penyakit ${n} adalah?`,
    alasan: (n, v) => `${n} dicegah dengan ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 6
// ============================================================

export const PJOK_K6_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok6-senam",
    subjectId: "pjok",
    grade: 6,
    objectiveId: "pjok-6-senam-kesehatan",
    kartu: SENAM,
    bidang: BIDANG_SENAM,
    pembuka: "Setiap gerakan senam menuntut bentuk dan tumpuan yang benar.",
    hint: "Ingat bagian tubuh yang menjadi tumpuan dan yang dilatih.",
    count: 30,
  }),
  keluargaDariKartu({
    id: "pjok6-penyakit",
    subjectId: "pjok",
    grade: 6,
    objectiveId: "pjok-6-penyakit-menular",
    kartu: KESEHATAN6,
    bidang: BIDANG_KESEHATAN6,
    pembuka: "Penyakit menular dapat dicegah dengan menjaga kebersihan.",
    hint: "Ingat penyebabnya dan cara penularannya.",
    count: 24,
  }),
];

// ============================================================
// KELAS 7 — PERMAINAN BOLA BESAR (TEKNIK)
// ============================================================

const TEKNIK_BOLA: readonly Kartu[] = [
  { nama: "passing bawah pada bola voli", fakta: { kegunaan: "menerima bola servis dan bola rendah", bagianTubuh: "kedua lengan bawah", kesalahan: "lengan tidak lurus dan rapat" } },
  { nama: "passing atas pada bola voli", fakta: { kegunaan: "mengumpan bola kepada rekan", bagianTubuh: "kedua ujung jari", kesalahan: "bola menyentuh telapak tangan" } },
  { nama: "servis bawah pada bola voli", fakta: { kegunaan: "memulai permainan dari belakang garis", bagianTubuh: "satu tangan memukul dari bawah", kesalahan: "bola tidak melewati net" } },
  { nama: "smash pada bola voli", fakta: { kegunaan: "memukul bola ke daerah lawan dengan keras", bagianTubuh: "satu tangan di atas kepala", kesalahan: "lompatan tidak tepat waktu" } },
  { nama: "dribbling pada bola basket", fakta: { kegunaan: "membawa bola sambil berjalan", bagianTubuh: "satu tangan memantulkan bola", kesalahan: "memantulkan bola dengan dua tangan" } },
  { nama: "shooting pada bola basket", fakta: { kegunaan: "memasukkan bola ke ring lawan", bagianTubuh: "kedua tangan mendorong bola", kesalahan: "siku tidak mengarah ke ring" } },
  { nama: "chest pass pada bola basket", fakta: { kegunaan: "mengoper bola setinggi dada", bagianTubuh: "kedua tangan mendorong dari dada", kesalahan: "dorongan tidak lurus ke depan" } },
  { nama: "bounce pass pada bola basket", fakta: { kegunaan: "mengoper bola melewati lawan yang tinggi", bagianTubuh: "kedua tangan mendorong ke lantai", kesalahan: "pantulan terlalu dekat lawan" } },
  { nama: "menendang dengan kaki dalam pada sepak bola", fakta: { kegunaan: "mengoper bola jarak dekat dengan tepat", bagianTubuh: "sisi dalam kaki", kesalahan: "pergelangan kaki tidak dikunci" } },
  { nama: "menendang dengan punggung kaki pada sepak bola", fakta: { kegunaan: "menembak bola ke gawang dengan keras", bagianTubuh: "punggung kaki", kesalahan: "tidak mengayun kaki ke belakang" } },
  { nama: "menyundul bola pada sepak bola", fakta: { kegunaan: "meneruskan bola yang melambung tinggi", bagianTubuh: "dahi bagian depan", kesalahan: "mata terpejam saat menyundul" } },
  { nama: "menghentikan bola pada sepak bola", fakta: { kegunaan: "menguasai bola yang datang", bagianTubuh: "kaki bagian dalam atau dada", kesalahan: "kaki terlalu kaku saat menerima bola" } },
];

const BIDANG_TEKNIK_BOLA: readonly Bidang[] = [
  {
    kunci: "kegunaan",
    tanya: (n) => `Kegunaan ${n} adalah?`,
    tanyaBalik: (_n, v) => `Teknik yang digunakan untuk ${v} adalah?`,
    alasan: (n, v) => `${n} digunakan untuk ${v}.`,
  },
  {
    kunci: "bagianTubuh",
    tanya: (n) => `Bagian tubuh yang dipakai pada ${n} adalah?`,
    alasan: (n, v) => `${n} dilakukan dengan ${v}.`,
  },
  {
    kunci: "kesalahan",
    tanya: (n) => `Kesalahan yang sering terjadi pada ${n} adalah?`,
    alasan: (n, v) => `Pada ${n} sering terjadi kesalahan berupa ${v}.`,
  },
];

// ============================================================
// KELAS 7 — KEBUGARAN DAN KESEHATAN
// ============================================================

const KEBUGARAN7: readonly Kartu[] = [
  { nama: "latihan kekuatan", fakta: { tujuan: "meningkatkan kemampuan otot mengangkat beban", contoh: "push up dan angkat beban", prinsip: "beban ditambah bertahap" } },
  { nama: "latihan daya tahan jantung", fakta: { tujuan: "meningkatkan kemampuan jantung dan paru bekerja lama", contoh: "lari jarak jauh dan bersepeda", prinsip: "dilakukan terus-menerus dalam waktu lama" } },
  { nama: "latihan kelincahan", fakta: { tujuan: "meningkatkan kemampuan mengubah arah dengan cepat", contoh: "lari zig-zag dan shuttle run", prinsip: "gerakan dilakukan secepat mungkin" } },
  { nama: "latihan kelenturan", fakta: { tujuan: "memperluas gerak persendian", contoh: "peregangan dan yoga", prinsip: "gerakan ditahan tanpa dipaksa" } },
  { nama: "latihan kecepatan", fakta: { tujuan: "meningkatkan kemampuan berpindah tempat dengan cepat", contoh: "lari sprint berulang", prinsip: "jarak pendek dengan istirahat cukup" } },
  { nama: "latihan keseimbangan", fakta: { tujuan: "mempertahankan posisi tubuh dengan stabil", contoh: "berdiri satu kaki dan sikap lilin", prinsip: "titik tumpu diperkecil" } },
  { nama: "latihan koordinasi", fakta: { tujuan: "menyelaraskan gerak beberapa anggota tubuh", contoh: "lompat tali dan senam irama", prinsip: "gerakan dilakukan berulang dan teratur" } },
  { nama: "latihan daya ledak", fakta: { tujuan: "mengerahkan kekuatan secepat mungkin", contoh: "lompat jauh dan squat jump", prinsip: "gerakan eksplosif dan singkat" } },
];

const BIDANG_KEBUGARAN7: readonly Bidang[] = [
  {
    kunci: "tujuan",
    tanya: (n) => `Tujuan utama ${n} adalah?`,
    tanyaBalik: (_n, v) => `Bentuk latihan untuk ${v} adalah?`,
    alasan: (n, v) => `${n} bertujuan ${v}.`,
  },
  {
    kunci: "contoh",
    tanya: (n) => `Contoh ${n} adalah?`,
    alasan: (n, v) => `Contoh ${n} adalah ${v}.`,
  },
  {
    kunci: "prinsip",
    tanya: (n) => `Prinsip yang harus diperhatikan dalam ${n} adalah?`,
    alasan: (n, v) => `Pada ${n}, ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 7
// ============================================================

export const PJOK_K7_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok7-teknik-bola",
    subjectId: "pjok",
    grade: 7,
    objectiveId: "pjok-7-bola-besar",
    kartu: TEKNIK_BOLA,
    bidang: BIDANG_TEKNIK_BOLA,
    pembuka: "Setiap teknik dasar dalam permainan bola besar punya kegunaan tersendiri.",
    hint: "Ingat bagian tubuh yang dipakai dan untuk apa teknik itu digunakan.",
    count: 36,
  }),
  keluargaDariKartu({
    id: "pjok7-kebugaran",
    subjectId: "pjok",
    grade: 7,
    objectiveId: "pjok-7-kebugaran",
    kartu: KEBUGARAN7,
    bidang: BIDANG_KEBUGARAN7,
    pembuka: "Kebugaran jasmani dilatih menurut tujuan yang ingin dicapai.",
    hint: "Ingat kemampuan apa yang ingin ditingkatkan.",
    count: 24,
  }),
];

// ============================================================
// KELAS 8 — KEBUGARAN DAN AKTIVITAS RITMIK
// ============================================================

/**
 * Senam irama dengan berbagai alat.
 *
 * CATATAN TENTANG BIDANG YANG DIBUANG.
 * Versi pertama daftar ini memakai bidang "hitungan", yang isinya "2 × 8
 * hitungan" untuk SETIAP kartu. Bidang yang nilainya sama di seluruh kartu
 * tidak dapat menghasilkan pengecoh sama sekali — dan perakitan bank
 * menolaknya, dengan pesan yang menyebut nilai itu secara persis.
 *
 * Pelajarannya: bidang harus benar-benar MEMBEDAKAN satu kartu dari yang lain.
 * Bidang yang seragam hanya menambah pertanyaan tanpa menambah pilihan, dan
 * pertanyaan seperti itu tidak dapat dijawab salah — ia tidak mengukur apa pun.
 *
 * Sebagai gantinya dipakai bidang "manfaat", yang menyatakan kemampuan apa
 * yang dilatih oleh tiap rangkaian gerakan.
 */
const RITMIK8: readonly Kartu[] = [
  { nama: "senam irama dengan ayunan lengan", fakta: { alat: "tanpa alat", gerakan: "mengayun kedua lengan ke depan dan belakang", manfaat: "melatih kelenturan bahu" } },
  { nama: "senam irama dengan simpai", fakta: { alat: "simpai", gerakan: "memutar simpai di pinggang", manfaat: "melatih kelenturan pinggang" } },
  { nama: "senam irama dengan gada", fakta: { alat: "gada", gerakan: "mengayun gada ke samping", manfaat: "melatih kekuatan lengan" } },
  { nama: "senam irama dengan tali", fakta: { alat: "tali", gerakan: "melompati tali yang diputar", manfaat: "melatih koordinasi kaki dan tangan" } },
  { nama: "senam irama dengan bola", fakta: { alat: "bola", gerakan: "memantulkan dan menangkap bola", manfaat: "melatih ketepatan gerak tangan" } },
  { nama: "senam irama dengan pita", fakta: { alat: "pita", gerakan: "memutar pita membentuk lingkaran", manfaat: "melatih kehalusan gerak" } },
  { nama: "senam irama tanpa alat", fakta: { alat: "tanpa alat", gerakan: "melangkah dan mengayun mengikuti irama", manfaat: "melatih keselarasan gerak dengan musik" } },
  { nama: "senam irama beregu", fakta: { alat: "tanpa alat", gerakan: "gerakan serentak beberapa pesenam", manfaat: "melatih kekompakan regu" } },
];

const BIDANG_RITMIK8: readonly Bidang[] = [
  {
    kunci: "alat",
    tanya: (n) => `Alat yang dipakai pada ${n} adalah?`,
    alasan: (n, v) => `${n} memakai ${v}.`,
  },
  {
    kunci: "gerakan",
    tanya: (n) => `Gerakan utama pada ${n} adalah?`,
    tanyaBalik: (_n, v) => `Gerakan senam irama yang berupa ${v} adalah?`,
    alasan: (n, v) => `Pada ${n}, gerakannya ${v}.`,
  },
  {
    kunci: "manfaat",
    tanya: (n) => `Kemampuan yang dilatih oleh ${n} adalah?`,
    tanyaBalik: (_n, v) => `Rangkaian gerakan senam irama yang ${v} adalah?`,
    alasan: (n, v) => `${n} ${v}.`,
  },
];

const KESEHATAN8: readonly Kartu[] = [
  { nama: "merokok", fakta: { zat: "nikotin dan tar", dampak: "merusak paru-paru dan jantung", caraHindari: "menolak tawaran dengan tegas" } },
  { nama: "minuman beralkohol", fakta: { zat: "alkohol", dampak: "merusak hati dan daya ingat", caraHindari: "memilih minuman sehat saat berkumpul" } },
  { nama: "penyalahgunaan narkoba", fakta: { zat: "narkotika dan psikotropika", dampak: "menimbulkan ketergantungan dan merusak saraf", caraHindari: "menjauhi lingkungan yang menawarkannya" } },
  { nama: "kurang tidur", fakta: { zat: "tidak ada", dampak: "konsentrasi dan daya tahan menurun", caraHindari: "tidur cukup 8 jam sehari" } },
  { nama: "makanan cepat saji berlebihan", fakta: { zat: "lemak jenuh dan garam", dampak: "berat badan berlebih dan tekanan darah naik", caraHindari: "membiasakan makan makanan bergizi seimbang" } },
  { nama: "minuman berpemanis berlebihan", fakta: { zat: "gula tambahan", dampak: "gigi berlubang dan berat badan naik", caraHindari: "membiasakan minum air putih" } },
  { nama: "kurang bergerak", fakta: { zat: "tidak ada", dampak: "kebugaran menurun dan otot melemah", caraHindari: "berolahraga teratur setiap minggu" } },
  { nama: "stres berkepanjangan", fakta: { zat: "tidak ada", dampak: "gangguan tidur dan nafsu makan", caraHindari: "menceritakan masalah kepada orang yang dipercaya" } },
];

const BIDANG_KESEHATAN8: readonly Bidang[] = [
  {
    kunci: "dampak",
    tanya: (n) => `Dampak buruk ${n} bagi kesehatan adalah?`,
    tanyaBalik: (_n, v) => `Kebiasaan yang menyebabkan ${v} adalah?`,
    alasan: (n, v) => `${n} berdampak ${v} bagi kesehatan.`,
  },
  {
    kunci: "caraHindari",
    tanya: (n) => `Cara menghindari ${n} adalah?`,
    alasan: (n, v) => `${n} dihindari dengan ${v}.`,
  },
  {
    kunci: "zat",
    tanya: (n) => `Zat berbahaya yang terkandung dalam ${n} adalah?`,
    alasan: (n, v) => `${n} mengandung ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 8
// ============================================================

export const PJOK_K8_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok8-ritmik",
    subjectId: "pjok",
    grade: 8,
    objectiveId: "pjok-8-kebugaran-ritmik",
    kartu: RITMIK8,
    bidang: BIDANG_RITMIK8,
    pembuka: "Aktivitas ritmik menggabungkan gerakan senam dengan iringan.",
    hint: "Ingat alat yang dipakai dan gerakan utamanya.",
    count: 24,
  }),
  keluargaDariKartu({
    id: "pjok8-kesehatan",
    subjectId: "pjok",
    grade: 8,
    objectiveId: "pjok-8-kesehatan-diri",
    kartu: KESEHATAN8,
    bidang: BIDANG_KESEHATAN8,
    pembuka: "Kesehatan diri dijaga dengan menjauhi kebiasaan yang merugikan.",
    hint: "Ingat dampak buruknya dan cara menghindarinya.",
    count: 24,
  }),
];

// ============================================================
// KELAS 9 — KESEHATAN DAN PERGAULAN
// ============================================================

const PERGAULAN9: readonly Kartu[] = [
  { nama: "percaya diri", fakta: { arti: "yakin pada kemampuan diri sendiri", manfaat: "berani menyampaikan pendapat", cara: "mengenali kelebihan diri" } },
  { nama: "menghargai pendapat orang lain", fakta: { arti: "menerima perbedaan pandangan", manfaat: "hubungan pertemanan terjaga", cara: "mendengarkan sampai selesai sebelum menanggapi" } },
  { nama: "menolak ajakan yang salah", fakta: { arti: "menolak dengan tegas tanpa menyakiti", manfaat: "terhindar dari perilaku berisiko", cara: "mengucapkan penolakan dengan jelas dan sopan" } },
  { nama: "menjaga rahasia pribadi", fakta: { arti: "tidak menyebarkan data pribadi sembarangan", manfaat: "terhindar dari penyalahgunaan data", cara: "tidak membagikan alamat dan nomor kepada orang tak dikenal" } },
  { nama: "bergaul dengan teman sebaya", fakta: { arti: "menjalin pertemanan yang sehat", manfaat: "mendapat dukungan dan rasa aman", cara: "memilih teman yang membawa pengaruh baik" } },
  { nama: "menyelesaikan pertengkaran", fakta: { arti: "menyelesaikan perselisihan tanpa kekerasan", manfaat: "hubungan kembali membaik", cara: "berbicara baik-baik atau meminta bantuan guru" } },
  { nama: "menjaga kesehatan reproduksi", fakta: { arti: "menjaga kebersihan dan kesehatan organ tubuh", manfaat: "terhindar dari penyakit", cara: "menjaga kebersihan diri dan berganti pakaian dalam secara teratur" } },
  { nama: "menolak kekerasan", fakta: { arti: "tidak melakukan dan tidak membiarkan kekerasan", manfaat: "lingkungan sekolah terasa aman", cara: "melaporkan kepada guru atau orang tua" } },
];

const BIDANG_PERGAULAN9: readonly Bidang[] = [
  {
    kunci: "arti",
    tanya: (n) => `Yang dimaksud ${n} adalah?`,
    tanyaBalik: (_n, v) => `Sikap yang berarti ${v} disebut?`,
    alasan: (n, v) => `${n} berarti ${v}.`,
  },
  {
    kunci: "manfaat",
    tanya: (n) => `Manfaat ${n} dalam pergaulan adalah?`,
    alasan: (n, v) => `${n} bermanfaat karena ${v}.`,
  },
  {
    kunci: "cara",
    tanya: (n) => `Cara menerapkan ${n} dalam kehidupan sehari-hari adalah?`,
    alasan: (n, v) => `${n} diterapkan dengan ${v}.`,
  },
];

const NAPZA9: readonly Kartu[] = [
  { nama: "narkotika", fakta: { golongan: "zat yang menimbulkan penurunan kesadaran", efek: "ketergantungan berat dan kerusakan saraf", sanksi: "hukuman penjara yang berat" } },
  { nama: "psikotropika", fakta: { golongan: "zat yang memengaruhi kerja otak dan perilaku", efek: "halusinasi dan gangguan jiwa", sanksi: "hukuman penjara yang berat" } },
  { nama: "zat adiktif", fakta: { golongan: "bahan yang menimbulkan ketergantungan", efek: "sulit berhenti memakainya", sanksi: "penanganan rehabilitasi" } },
  { nama: "alkohol", fakta: { golongan: "zat yang menekan kerja saraf", efek: "mabuk dan kerusakan hati", sanksi: "dilarang dijual kepada anak" } },
  { nama: "nikotin", fakta: { golongan: "zat yang menimbulkan ketergantungan dalam rokok", efek: "kecanduan dan penyakit jantung", sanksi: "dilarang dijual kepada anak" } },
  { nama: "kafein berlebihan", fakta: { golongan: "zat perangsang yang terdapat pada kopi", efek: "jantung berdebar dan sulit tidur", sanksi: "tidak dilarang, tetapi dibatasi" } },
  { nama: "lem", fakta: { golongan: "bahan yang disalahgunakan dengan cara dihirup", efek: "kerusakan otak dan paru-paru", sanksi: "dilarang disalahgunakan" } },
  { nama: "obat penenang tanpa resep", fakta: { golongan: "obat yang seharusnya dipakai atas resep dokter", efek: "ketergantungan dan gangguan kesadaran", sanksi: "dilarang dijual bebas" } },
];

const BIDANG_NAPZA9: readonly Bidang[] = [
  {
    kunci: "efek",
    tanya: (n) => `Efek penyalahgunaan ${n} bagi tubuh adalah?`,
    tanyaBalik: (_n, v) => `Zat yang menimbulkan efek ${v} adalah?`,
    alasan: (n, v) => `Penyalahgunaan ${n} menimbulkan ${v}.`,
  },
  {
    kunci: "golongan",
    tanya: (n) => `${n} digolongkan sebagai?`,
    alasan: (n, v) => `${n} digolongkan sebagai ${v}.`,
  },
  {
    kunci: "sanksi",
    tanya: (n) => `Ketentuan hukum bagi penyalahgunaan ${n} adalah?`,
    alasan: (n, v) => `Penyalahgunaan ${n} berkonsekuensi ${v}.`,
  },
];

// ============================================================
// KELUARGA SOAL KELAS 9
// ============================================================

export const PJOK_K9_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariKartu({
    id: "pjok9-pergaulan",
    subjectId: "pjok",
    grade: 9,
    objectiveId: "pjok-9-kesehatan-pergaulan",
    kartu: PERGAULAN9,
    bidang: BIDANG_PERGAULAN9,
    pembuka: "Pergaulan yang sehat dibangun dari sikap yang menghargai diri sendiri dan orang lain.",
    hint: "Ingat sikap yang menjaga hubungan baik sekaligus melindungi diri.",
    count: 24,
  }),
  keluargaDariKartu({
    id: "pjok9-napza",
    subjectId: "pjok",
    grade: 9,
    objectiveId: "pjok-9-bahaya-napza",
    kartu: NAPZA9,
    bidang: BIDANG_NAPZA9,
    pembuka: "Penyalahgunaan zat berbahaya merusak tubuh dan melanggar hukum.",
    hint: "Ingat efeknya bagi tubuh dan akibat hukumnya.",
    count: 24,
  }),
];
