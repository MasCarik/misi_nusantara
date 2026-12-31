/**
 * ISI DAFTAR BAHASA INDONESIA KELAS 4–5.
 *
 * Dipisahkan dari pola soalnya agar setiap butir dapat dibaca dan diperiksa
 * sebagai teks biasa, bukan tersembunyi di dalam kode penyusun soal.
 */

import { keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 4 — IDE POKOK
// ============================================================

/**
 * Setiap paragraf ditulis dengan SATU gagasan utama yang jelas di kalimat
 * pertama atau terakhir, dan kalimat lain yang benar-benar mendukungnya.
 * Paragraf yang gagasan utamanya kabur akan membuat soal ini dapat
 * diperdebatkan — dan itu merusak tujuannya.
 */
const IDE_POKOK: readonly Butir[] = [
  {
    tanya:
      "Pagi itu hujan turun sangat deras. Jalanan di depan sekolah tergenang air. Anak-anak terpaksa berjalan pelan-pelan agar sepatu mereka tidak basah. Beberapa di antaranya memilih berteduh di halte.",
    jawab: "Hujan deras pagi itu membuat anak-anak kesulitan ke sekolah",
    alasan:
      "Kalimat pertama menyebut hujan deras, dan tiga kalimat berikutnya menjelaskan AKIBATNYA bagi anak-anak. Jadi gagasan utamanya adalah hujan deras beserta akibatnya.",
    pengecoh: [
      "Jalanan di depan sekolah tergenang air",
      "Anak-anak berteduh di halte",
      "Anak-anak berjalan pelan agar sepatu tidak basah",
    ],
  },
  {
    tanya:
      "Lebah memiliki peran penting bagi tumbuhan. Saat menghisap nektar, lebah membawa serbuk sari dari satu bunga ke bunga lain. Perpindahan serbuk sari itulah yang membantu tumbuhan berkembang biak.",
    jawab: "Lebah berperan penting dalam penyerbukan tumbuhan",
    alasan:
      "Kalimat pertama menyatakan gagasan utamanya, lalu dua kalimat berikutnya menjelaskan BAGAIMANA lebah melakukannya. Yang dijelaskan adalah peran lebah, bukan cara terbangnya.",
    pengecoh: [
      "Lebah menghisap nektar dari bunga",
      "Lebah terbang dari bunga ke bunga",
      "Lebah membawa serbuk sari antar bunga",
    ],
  },
  {
    tanya:
      "Membaca buku setiap hari memberi banyak manfaat. Kosakata kita bertambah karena menemui kata-kata baru. Kita juga lebih mudah memahami pelajaran di sekolah. Bahkan, membaca dapat membuat kita lebih tenang.",
    jawab: "Membaca setiap hari memberi banyak manfaat",
    alasan:
      "Kalimat pertama adalah gagasan utamanya, dan tiga kalimat sesudahnya adalah CONTOH manfaat yang disebutkan. Semuanya mendukung satu gagasan yang sama.",
    pengecoh: [
      "Kosakata kita bertambah karena membaca",
      "Membaca membuat kita lebih mudah memahami pelajaran",
      "Membaca membuat kita lebih tenang",
    ],
  },
  {
    tanya:
      "Sampah plastik membutuhkan waktu ratusan tahun untuk terurai. Bila dibuang ke sungai, sampah itu menyumbat aliran air dan menyebabkan banjir. Karena itu, membuang sampah plastik pada tempatnya sangat penting.",
    jawab: "Membuang sampah plastik pada tempatnya sangat penting",
    alasan:
      "Dua kalimat pertama menyebutkan MASALAHNYA, dan kalimat terakhir menyimpulkan apa yang seharusnya dilakukan. Simpulan itulah gagasan utamanya.",
    pengecoh: [
      "Sampah plastik menyumbat aliran sungai",
      "Sampah plastik sulit terurai",
      "Sampah plastik menyebabkan banjir",
    ],
  },
  {
    tanya:
      "Sungai di kampung kami dulu sangat jernih. Ikan-ikan kecil terlihat berenang di antara batu. Anak-anak sering bermain air di sana pada sore hari.",
    jawab: "Sungai di kampung itu dulu sangat jernih",
    alasan:
      "Kalimat pertama menyatakan keadaan sungai, dan dua kalimat berikutnya memberi BUKTI bahwa airnya jernih. Bukti selalu mendukung gagasan utama, bukan menggantikannya.",
    pengecoh: [
      "Ikan-ikan kecil terlihat berenang di antara batu",
      "Anak-anak bermain air di sungai",
      "Anak-anak sering bermain air pada sore hari",
    ],
  },
  {
    tanya:
      "Sarapan sebelum berangkat sekolah sangat dianjurkan. Tubuh memerlukan tenaga untuk memulai kegiatan. Anak yang sarapan juga lebih mudah berkonsentrasi saat belajar.",
    jawab: "Sarapan sebelum sekolah sangat dianjurkan",
    alasan:
      "Kalimat pertama menyatakan anjurannya, dan dua kalimat berikutnya memberi ALASAN mengapa anjuran itu penting.",
    pengecoh: [
      "Tubuh memerlukan tenaga untuk memulai kegiatan",
      "Sarapan memberi tenaga",
      "Anak yang sarapan lebih mudah berkonsentrasi",
    ],
  },
  {
    tanya:
      "Kupu-kupu mengalami perubahan bentuk yang menakjubkan. Ia memulai hidup sebagai telur, lalu menjadi ulat, kemudian kepompong, dan akhirnya kupu-kupu dewasa.",
    jawab: "Kupu-kupu mengalami perubahan bentuk yang menakjubkan",
    alasan:
      "Kalimat pertama menyatakan gagasan utamanya, dan kalimat kedua menyebutkan TAHAPANNYA secara berurutan sebagai penjelas.",
    pengecoh: [
      "Kupu-kupu memulai hidup sebagai telur",
      "Ulat berubah menjadi kepompong",
      "Kupu-kupu menjadi kepompong sebelum dewasa",
    ],
  },
  {
    tanya:
      "Menabung adalah kebiasaan yang baik. Uang yang disisihkan sedikit demi sedikit dapat menjadi banyak. Saat ada keperluan mendadak, tabungan itu sangat menolong.",
    jawab: "Menabung adalah kebiasaan yang baik",
    alasan:
      "Kalimat pertama menyatakan gagasan utamanya, dan dua kalimat berikutnya menjelaskan MANFAAT menabung.",
    pengecoh: [
      "Uang yang disisihkan dapat menjadi banyak",
      "Menabung dilakukan sedikit demi sedikit",
      "Tabungan menolong saat ada keperluan mendadak",
    ],
  },
  {
    tanya:
      "Pohon bakau memiliki akar yang tumbuh menyembul ke permukaan tanah. Akar itu menahan lumpur agar tidak hanyut terbawa ombak. Karena itu, pohon bakau sangat berguna untuk menjaga pantai.",
    jawab: "Pohon bakau berguna untuk menjaga pantai",
    alasan:
      "Dua kalimat pertama menjelaskan CIRI pohon bakau, dan kalimat terakhir menyimpulkan kegunaannya. Simpulan itu gagasan utamanya.",
    pengecoh: [
      "Akar bakau menahan lumpur agar tidak hanyut",
      "Pohon bakau tumbuh di tepi pantai",
      "Pohon bakau memiliki akar yang menyembul",
    ],
  },
  {
    tanya:
      "Pasar tradisional di dekat rumah kami selalu ramai pada pagi hari. Pedagang sayur menata dagangannya sejak subuh. Pembeli datang untuk membeli bahan masakan segar.",
    jawab: "Pasar tradisional itu ramai pada pagi hari",
    alasan:
      "Kalimat pertama menyatakan keadaannya, dan dua kalimat berikutnya menjelaskan SIAPA yang membuat pasar itu ramai.",
    pengecoh: [
      "Pedagang sayur menata dagangan sejak subuh",
      "Pasar tradisional menjual bahan masakan segar",
      "Pembeli datang membeli bahan masakan segar",
    ],
  },
];

// ============================================================
// KELAS 4 — SINONIM DAN ANTONIM
// ============================================================

const KOSAKATA: readonly Butir[] = [
  {
    tanya: "Sinonim dari kata 'pandai' adalah?",
    jawab: "cerdas",
    alasan:
      "'Pandai' dan 'cerdas' sama-sama berarti memiliki kemampuan berpikir yang baik, sehingga keduanya bersinonim.",
  },
  {
    tanya: "Sinonim dari kata 'gembira' adalah?",
    jawab: "senang",
    alasan:
      "'Gembira' dan 'senang' sama-sama menyatakan perasaan suka, jadi keduanya bersinonim.",
  },
  {
    tanya: "Sinonim dari kata 'indah' adalah?",
    jawab: "elok",
    alasan:
      "'Indah' dan 'elok' sama-sama berarti bagus dipandang. 'Elok' lebih sering dipakai dalam bahasa sastra.",
  },
  {
    tanya: "Antonim dari kata 'rajin' adalah?",
    jawab: "malas",
    alasan:
      "'Rajin' berarti suka bekerja, sedangkan 'malas' berarti tidak suka bekerja. Keduanya berlawanan makna.",
  },
  {
    tanya: "Antonim dari kata 'tinggi' adalah?",
    jawab: "rendah",
    alasan:
      "'Tinggi' dan 'rendah' menyatakan ukuran dari atas ke bawah pada dua ujung yang berlawanan.",
  },
  {
    tanya: "Antonim dari kata 'terang' adalah?",
    jawab: "gelap",
    alasan:
      "'Terang' berarti banyak cahaya, sedangkan 'gelap' berarti sedikit atau tanpa cahaya. Keduanya berlawanan.",
  },
  {
    tanya: "Sinonim dari kata 'cepat' adalah?",
    jawab: "lekas",
    alasan:
      "'Cepat' dan 'lekas' sama-sama berarti memerlukan waktu yang singkat.",
  },
  {
    tanya: "Antonim dari kata 'berani' adalah?",
    jawab: "takut",
    alasan:
      "'Berani' berarti tidak gentar menghadapi sesuatu, sedangkan 'takut' berarti gentar. Keduanya berlawanan.",
  },
  {
    tanya: "Sinonim dari kata 'besar' adalah?",
    jawab: "raksasa",
    alasan:
      "'Raksasa' dipakai untuk menyatakan ukuran yang sangat besar. Dalam pemakaian sehari-hari, 'besar' dan 'raksasa' dapat saling menggantikan untuk menyatakan ukuran yang melebihi biasa.",
  },
  {
    tanya: "Antonim dari kata 'mahal' adalah?",
    jawab: "murah",
    alasan:
      "'Mahal' berarti harganya tinggi, sedangkan 'murah' berarti harganya rendah.",
  },
  {
    tanya: "Sinonim dari kata 'teman' adalah?",
    jawab: "kawan",
    alasan:
      "'Teman' dan 'kawan' sama-sama berarti orang yang bersama kita dalam suatu kegiatan.",
  },
  {
    tanya: "Antonim dari kata 'ramai' adalah?",
    jawab: "sepi",
    alasan:
      "'Ramai' berarti banyak orang dan suara, sedangkan 'sepi' berarti sedikit orang dan sunyi.",
  },
  {
    tanya: "Sinonim dari kata 'sulit' adalah?",
    jawab: "sukar",
    alasan:
      "'Sulit' dan 'sukar' sama-sama berarti tidak mudah dikerjakan.",
  },
  {
    tanya: "Antonim dari kata 'kuat' adalah?",
    jawab: "lemah",
    alasan:
      "'Kuat' berarti bertenaga, sedangkan 'lemah' berarti kurang bertenaga.",
  },
  {
    tanya: "Sinonim dari kata 'membantu' adalah?",
    jawab: "menolong",
    alasan:
      "'Membantu' dan 'menolong' sama-sama berarti memberi bantuan kepada orang lain.",
  },
  {
    tanya: "Antonim dari kata 'panas' adalah?",
    jawab: "dingin",
    alasan:
      "'Panas' dan 'dingin' menyatakan suhu pada dua ujung yang berlawanan.",
  },
];

// ============================================================
// KELAS 5 — KALIMAT EFEKTIF
// ============================================================

/**
 * Setiap butir memuat satu kalimat yang PEMBOROSAN katanya jelas dan tidak
 * dapat diperdebatkan — mis. pemakaian "agar supaya" yang berarti hal yang
 * sama. Kalimat yang pemborosan katanya samar akan membuat soal ini menuntut
 * anak menebak selera guru, bukan memahami keefektifan kalimat.
 */
const KALIMAT_EFEKTIF: readonly Butir[] = [
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan pemakaian kata 'agar supaya')",
    jawab: "Aku belajar tekun agar lulus ujian.",
    alasan:
      "'Agar' dan 'supaya' bermakna sama, sehingga memakai keduanya sekaligus adalah pemborosan. Cukup salah satu.",
    pengecoh: [
      "Aku belajar tekun agar supaya lulus ujian.",
      "Aku belajar agar supaya dengan tekun lulus ujian.",
      "Aku belajar tekun demi agar lulus ujian.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'saling')",
    jawab: "Mereka tolong-menolong di sekolah.",
    alasan:
      "'Saling' sudah terkandung dalam kata 'tolong-menolong', sehingga menambahkan 'saling' membuat maknanya berulang.",
    pengecoh: [
      "Mereka saling tolong-menolong di sekolah.",
      "Mereka saling tolong dan saling menolong di sekolah.",
      "Mereka saling tolong-menolong satu sama lain di sekolah.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'naik ke atas')",
    jawab: "Ia naik ke lantai dua.",
    alasan:
      "'Naik' sudah berarti menuju tempat yang lebih tinggi, sehingga menambahkan 'ke atas' mengulang makna yang sama.",
    pengecoh: [
      "Ia naik ke atas lantai dua.",
      "Ia naik ke atas menuju lantai dua.",
      "Ia naik naik ke lantai dua.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'turun ke bawah')",
    jawab: "Kami turun melalui tangga.",
    alasan:
      "'Turun' sudah berarti menuju tempat yang lebih rendah, sehingga 'ke bawah' hanya mengulang maknanya.",
    pengecoh: [
      "Kami turun ke bawah melalui tangga.",
      "Kami turun ke bawah menuruni tangga.",
      "Kami turun turun melalui tangga.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'sangat ... sekali')",
    jawab: "Pemandangan di sana indah sekali.",
    alasan:
      "'Sangat' dan 'sekali' sama-sama menyatakan tingkat paling tinggi, sehingga memakai keduanya sekaligus berlebihan.",
    pengecoh: [
      "Pemandangan di sana sangat indah sekali.",
      "Pemandangan di sana amat sangat indah sekali.",
      "Pemandangan di sana sangat sekali indah.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'para ... semua')",
    jawab: "Para siswa berkumpul di lapangan.",
    alasan:
      "'Para' sudah berarti jamak (banyak), sehingga menambahkan 'semua' membuat maknanya berulang.",
    pengecoh: [
      "Para semua siswa berkumpul di lapangan.",
      "Para siswa-siswa berkumpul di lapangan.",
      "Para semua siswa-siswa berkumpul di lapangan.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'mundur ke belakang')",
    jawab: "Mobil itu mundur perlahan.",
    alasan:
      "'Mundur' sudah berarti bergerak ke belakang, sehingga 'ke belakang' mengulang maknanya.",
    pengecoh: [
      "Mobil itu mundur ke belakang perlahan.",
      "Mobil itu mundur kembali ke belakang perlahan.",
      "Mobil itu bergerak mundur ke belakang.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'di mana')",
    jawab: "Rumah tempat aku lahir sudah dijual.",
    alasan:
      "Pemakaian 'di mana' sebagai penghubung adalah pengaruh bahasa asing dan membuat kalimat berbelit. Kata 'tempat' lebih ringkas dan lebih Indonesiawi.",
    pengecoh: [
      "Rumah di mana aku lahir sudah dijual.",
      "Rumah yang di mana aku dilahirkan sudah dijual.",
      "Rumah tempat di mana aku lahir sudah dijual.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'adalah merupakan')",
    jawab: "Membaca merupakan kebiasaan yang baik.",
    alasan:
      "'Adalah' dan 'merupakan' bermakna sama. Memakai keduanya sekaligus adalah pemborosan.",
    pengecoh: [
      "Membaca adalah merupakan kebiasaan yang baik.",
      "Membaca merupakan adalah kebiasaan yang baik.",
      "Membaca adalah merupakan sebuah kebiasaan yang baik.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'disebabkan karena')",
    jawab: "Banjir disebabkan oleh sampah yang menumpuk.",
    alasan:
      "'Disebabkan' dan 'karena' bermakna sama. Memakai keduanya sekaligus mengulang makna.",
    pengecoh: [
      "Banjir disebabkan karena sampah yang menumpuk.",
      "Banjir disebabkan oleh karena sampah yang menumpuk.",
      "Banjir disebabkan karena oleh sampah yang menumpuk.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan pengulangan kata 'anak')",
    jawab: "Anak-anak bermain di halaman.",
    alasan:
      "Pengulangan kata yang tidak perlu membuat kalimat panjang tanpa menambah makna. Bentuk jamak sudah cukup dinyatakan sekali.",
    pengecoh: [
      "Para anak-anak bermain di halaman.",
      "Anak-anak semua bermain bersama-sama di halaman.",
      "Semua anak-anak bermain bersama di halaman.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'hanya ... saja')",
    jawab: "Aku hanya membawa dua buku.",
    alasan:
      "'Hanya' dan 'saja' sama-sama membatasi, sehingga memakai keduanya sekaligus berlebihan.",
    pengecoh: [
      "Aku hanya membawa dua buku saja.",
      "Aku cuma hanya membawa dua buku.",
      "Aku hanya membawa dua buku saja untuk dibawa.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'demi untuk')",
    jawab: "Ia berlatih keras demi meraih juara.",
    alasan:
      "'Demi' dan 'untuk' bermakna sama. Cukup salah satu.",
    pengecoh: [
      "Ia berlatih keras demi untuk meraih juara.",
      "Ia berlatih keras untuk demi meraih juara.",
      "Ia berlatih demi untuk bisa meraih juara.",
    ],
  },
  {
    tanya:
      "Kalimat berikut yang paling efektif adalah? (perhatikan kata 'berulang-ulang kembali')",
    jawab: "Ia membaca ulang catatannya.",
    alasan:
      "Kata 'ulang' sudah menyatakan pengulangan, sehingga menambahkan 'kembali' mengulang maknanya.",
    pengecoh: [
      "Ia membaca ulang kembali catatannya.",
      "Ia membaca berulang-ulang kembali catatannya.",
      "Ia membaca kembali ulang catatannya.",
    ],
  },
];

// ============================================================
// KELAS 6 — KATA BAKU
// ============================================================

const KATA_BAKU: readonly Butir[] = [
  {
    tanya: "Bentuk baku dari kata 'apotik' adalah?",
    jawab: "apotek",
    alasan:
      "Bentuk baku menurut Kamus Besar Bahasa Indonesia adalah 'apotek', bukan 'apotik'.",
  },
  {
    tanya: "Bentuk baku dari kata 'ijasah' adalah?",
    jawab: "ijazah",
    alasan:
      "Bentuk baku menurut KBBI adalah 'ijazah', ditulis dengan huruf z.",
  },
  {
    tanya: "Bentuk baku dari kata 'praktek' adalah?",
    jawab: "praktik",
    alasan:
      "Bentuk baku menurut KBBI adalah 'praktik', bukan 'praktek'.",
  },
  {
    tanya: "Bentuk baku dari kata 'nasehat' adalah?",
    jawab: "nasihat",
    alasan:
      "Bentuk baku menurut KBBI adalah 'nasihat', ditulis dengan huruf i.",
  },
  {
    tanya: "Bentuk baku dari kata 'aktifitas' adalah?",
    jawab: "aktivitas",
    alasan:
      "Bentuk baku menurut KBBI adalah 'aktivitas', memakai huruf v.",
  },
  {
    tanya: "Bentuk baku dari kata 'jadual' adalah?",
    jawab: "jadwal",
    alasan:
      "Bentuk baku menurut KBBI adalah 'jadwal', tanpa huruf u setelah a.",
  },
  {
    tanya: "Bentuk baku dari kata 'kwalitas' adalah?",
    jawab: "kualitas",
    alasan:
      "Bentuk baku menurut KBBI adalah 'kualitas', memakai huruf u.",
  },
  {
    tanya: "Bentuk baku dari kata 'tehnik' adalah?",
    jawab: "teknik",
    alasan:
      "Bentuk baku menurut KBBI adalah 'teknik', tanpa huruf h.",
  },
  {
    tanya: "Bentuk baku dari kata 'silahkan' adalah?",
    jawab: "silakan",
    alasan:
      "Bentuk baku menurut KBBI adalah 'silakan', tanpa huruf h.",
  },
  {
    tanya: "Bentuk baku dari kata 'analisa' adalah?",
    jawab: "analisis",
    alasan:
      "Bentuk baku menurut KBBI adalah 'analisis', berakhiran -is.",
  },
  {
    tanya: "Bentuk baku dari kata 'hipotesa' adalah?",
    jawab: "hipotesis",
    alasan:
      "Bentuk baku menurut KBBI adalah 'hipotesis', berakhiran -is.",
  },
  {
    tanya: "Bentuk baku dari kata 'sistim' adalah?",
    jawab: "sistem",
    alasan:
      "Bentuk baku menurut KBBI adalah 'sistem', memakai huruf e.",
  },
  {
    tanya: "Bentuk baku dari kata 'kongkret' adalah?",
    jawab: "konkret",
    alasan:
      "Bentuk baku menurut KBBI adalah 'konkret', tanpa huruf g.",
  },
  {
    tanya: "Bentuk baku dari kata 'jaman' adalah?",
    jawab: "zaman",
    alasan:
      "Bentuk baku menurut KBBI adalah 'zaman', memakai huruf z.",
  },
  {
    tanya: "Bentuk baku dari kata 'rejeki' adalah?",
    jawab: "rezeki",
    alasan:
      "Bentuk baku menurut KBBI adalah 'rezeki', memakai huruf z.",
  },
  {
    tanya: "Bentuk baku dari kata 'sekedar' adalah?",
    jawab: "sekadar",
    alasan:
      "Bentuk baku menurut KBBI adalah 'sekadar', memakai huruf a pada suku terakhir.",
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const BAHASA_INDONESIA_K4_K6_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi4-ide-pokok",
    grade: 4,
    objectiveId: "bi-4-ide-pokok",
    count: IDE_POKOK.length,
    daftar: IDE_POKOK,
    prompt: (b) =>
      `Bacalah paragraf berikut, lalu tentukan gagasan utamanya.\n\n"${b.tanya}"`,
    pembuka: "Gagasan utama adalah inti yang dibicarakan seluruh paragraf.",
    hint:
      "Cari kalimat yang menjadi inti, lalu periksa apakah kalimat lain mendukungnya.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi4-kosakata",
    grade: 4,
    objectiveId: "bi-4-kosakata",
    count: KOSAKATA.length,
    daftar: KOSAKATA,
    prompt: (b) => b.tanya,
    pembuka: "Perhatikan makna katanya.",
    hint:
      "Sinonim berarti sama makna; antonim berarti berlawanan makna.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi5-kalimat-efektif",
    grade: 5,
    objectiveId: "bi-5-kalimat-efektif",
    count: KALIMAT_EFEKTIF.length,
    daftar: KALIMAT_EFEKTIF,
    prompt: (b) => b.tanya,
    pembuka: "Kalimat efektif tidak memboroskan kata.",
    hint:
      "Cari kalimat yang tidak memakai dua kata bermakna sama sekaligus.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi6-kata-baku",
    grade: 6,
    objectiveId: "bi-6-kata-baku",
    count: KATA_BAKU.length,
    daftar: KATA_BAKU,
    prompt: (b) => b.tanya,
    pembuka: "Kata baku adalah bentuk yang sesuai Kamus Besar Bahasa Indonesia.",
    hint:
      "Ingat ejaan yang tercantum di Kamus Besar Bahasa Indonesia.",
  }),
];
