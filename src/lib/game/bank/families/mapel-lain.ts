/**
 * ISI DAFTAR BAHASA DAERAH, SENI BUDAYA, DAN PJOK.
 *
 * Melayani tujuan:
 *   bd-4-kosakata-daerah    — kosakata bahasa daerah (Jawa)
 *   bd-7-unggah-ungguh      — tingkat tutur bahasa Jawa
 *   sb-5-seni-rupa          — unsur dan teknik seni rupa
 *   sb-8-musik-tradisional  — alat musik tradisional Nusantara
 *   pjok-4-kebugaran        — kebugaran jasmani dan kesehatan
 *   pjok-7-bola-besar       — permainan bola besar
 *
 * ============================================================
 * CATATAN TENTANG BAHASA DAERAH
 * ============================================================
 *
 * Bahasa daerah adalah muatan lokal, sehingga mata pelajarannya berbeda-beda
 * di setiap daerah. Bank ini memakai BAHASA JAWA, karena ia bahasa daerah
 * dengan penutur terbanyak di Indonesia. Sekolah yang memakai bahasa daerah
 * lain memerlukan banknya sendiri — dan itu bukan kekurangan berkas ini,
 * melainkan sifat mata pelajaran muatan lokal itu sendiri.
 *
 * Butir bahasa Jawa di sini sengaja dibatasi pada kosakata dan tingkat tutur
 * yang sudah mantap, bukan yang masih diperdebatkan antardaerah.
 */

import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import { MAPEL_LAIN_LANJUTAN_FAMILIES } from "./mapel-lain-lanjutan";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// BAHASA DAERAH KELAS 4 — KOSAKATA
// ============================================================

const KOSAKATA_DAERAH: readonly Butir[] = [
  b("Kata 'pangan' dalam bahasa Jawa berarti?", "makanan",
    "'Pangan' berarti makanan, dan kata ini juga dipakai dalam bahasa Indonesia."),
  b("Kata 'turu' dalam bahasa Jawa berarti?", "tidur",
    "'Turu' berarti tidur, dan termasuk kata ngoko (tingkat tutur biasa)."),
  b("Kata 'mangan' dalam bahasa Jawa berarti?", "makan",
    "'Mangan' berarti makan, dan termasuk kata ngoko."),
  b("Kata 'ngombe' dalam bahasa Jawa berarti?", "minum",
    "'Ngombe' berarti minum, dan termasuk kata ngoko."),
  b("Kata 'omah' dalam bahasa Jawa berarti?", "rumah",
    "'Omah' berarti rumah, dan termasuk kata ngoko."),
  b("Kata 'banyu' dalam bahasa Jawa berarti?", "air",
    "'Banyu' berarti air, dan termasuk kata ngoko."),
  b("Kata 'srengenge' dalam bahasa Jawa berarti?", "matahari",
    "'Srengenge' berarti matahari, dan termasuk kata ngoko."),
  b("Kata 'gedhe' dalam bahasa Jawa berarti?", "besar",
    "'Gedhe' berarti besar, dan termasuk kata ngoko."),
  b("Kata 'cilik' dalam bahasa Jawa berarti?", "kecil",
    "'Cilik' berarti kecil, dan termasuk kata ngoko."),
  b("Kata 'dhuwur' dalam bahasa Jawa berarti?", "tinggi",
    "'Dhuwur' berarti tinggi, dan termasuk kata ngoko."),
  b("Kata 'sekolahe' dalam bahasa Jawa berarti?", "sekolahnya",
    "Akhiran '-e' dalam bahasa Jawa menyatakan kepunyaan, sehingga 'sekolahe' berarti sekolahnya."),
  b("Kata 'aku' dalam bahasa Jawa ngoko berarti?", "saya",
    "'Aku' adalah kata ganti orang pertama dalam tingkat tutur ngoko."),
  b("Kata 'kowe' dalam bahasa Jawa ngoko berarti?", "kamu",
    "'Kowe' adalah kata ganti orang kedua dalam tingkat tutur ngoko, dan hanya dipakai kepada yang sederajat atau lebih muda."),
  b("Kata 'wong' dalam bahasa Jawa berarti?", "orang",
    "'Wong' berarti orang, dan termasuk kata ngoko."),
  b("Kata 'dalan' dalam bahasa Jawa berarti?", "jalan",
    "'Dalan' berarti jalan, dan termasuk kata ngoko."),
  b("Kata 'pasar' dalam bahasa Jawa berarti?", "pasar",
    "Kata 'pasar' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
];

// ============================================================
// BAHASA DAERAH KELAS 7 — TINGKAT TUTUR
// ============================================================

const UNGGAH_UNGGUH: readonly Butir[] = [
  b("Tingkat tutur bahasa Jawa yang dipakai kepada orang yang lebih tua adalah?", "krama",
    "Krama adalah tingkat tutur halus yang dipakai untuk menghormati orang yang lebih tua."),
  b("Tingkat tutur bahasa Jawa yang dipakai kepada teman sebaya adalah?", "ngoko",
    "Ngoko adalah tingkat tutur biasa yang dipakai kepada teman sebaya atau yang lebih muda."),
  b("Bentuk krama dari kata 'mangan' adalah?", "dahar",
    "'Dahar' adalah bentuk krama dari 'mangan', dipakai saat berbicara kepada orang yang dihormati."),
  b("Bentuk krama dari kata 'turu' adalah?", "sare",
    "'Sare' adalah bentuk krama dari 'turu'."),
  b("Bentuk krama dari kata 'omah' adalah?", "griya",
    "'Griya' adalah bentuk krama dari 'omah'."),
  b("Bentuk krama dari kata 'banyu' adalah?", "toya",
    "'Toya' adalah bentuk krama dari 'banyu'."),
  b("Bentuk krama dari kata 'aku' adalah?", "kula",
    "'Kula' adalah bentuk krama dari 'aku', dipakai untuk merendahkan diri di hadapan orang yang dihormati."),
  b("Bentuk krama dari kata 'kowe' adalah?", "panjenengan",
    "'Panjenengan' adalah bentuk krama dari 'kowe', dipakai untuk menghormati lawan bicara."),
  b("Tingkat tutur yang dipakai kepada orang yang belum dikenal adalah?", "krama",
    "Kepada orang yang belum dikenal, dipakai krama sebagai bentuk kehati-hatian dan penghormatan."),
  b("Akibat berbicara ngoko kepada orang yang jauh lebih tua adalah?", "dianggap tidak sopan",
    "Ngoko kepada orang yang jauh lebih tua dianggap kurang menghormati, sehingga sebaiknya dipakai krama."),
  b("Tingkat tutur krama alus dipakai kepada?", "orang yang sangat dihormati",
    "Krama alus adalah tingkat tutur paling halus, dipakai kepada orang yang sangat dihormati."),
  b("Manfaat mempelajari tingkat tutur bahasa Jawa adalah?", "dapat berbicara sesuai lawan bicara",
    "Dengan menguasai tingkat tutur, seseorang dapat bertutur secara tepat dan tetap menghormati lawan bicaranya."),
];

// ============================================================
// SENI BUDAYA KELAS 5 — SENI RUPA
// ============================================================

const SENI_RUPA: readonly Butir[] = [
  b("Unsur seni rupa yang paling dasar dan berupa titik-titik yang memanjang disebut?", "garis",
    "Garis adalah unsur paling dasar seni rupa, terbentuk dari titik yang memanjang."),
  b("Unsur seni rupa yang terbentuk dari gabungan garis yang saling bertemu disebut?", "bidang",
    "Bidang adalah area tertutup yang dibatasi garis, seperti persegi dan lingkaran."),
  b("Unsur seni rupa yang menunjukkan gelap terangnya warna disebut?", "nada",
    "Nada menunjukkan tingkat gelap terang, dan membuat gambar tampak berdimensi."),
  b("Unsur seni rupa yang membedakan satu warna dengan warna lain disebut?", "warna",
    "Warna adalah unsur yang paling menarik perhatian dan membangkitkan kesan tertentu."),
  b("Unsur seni rupa yang menunjukkan kasar-halusnya permukaan disebut?", "tekstur",
    "Tekstur adalah kesan permukaan, dapat nyata (dapat diraba) maupun semu (hanya terlihat)."),
  b("Warna yang dihasilkan dari campuran dua warna primer disebut?", "warna sekunder",
    "Warna sekunder dihasilkan dari campuran dua warna primer, misalnya hijau dari biru dan kuning."),
  b("Warna primer dalam seni rupa adalah?", "merah, biru, dan kuning",
    "Warna primer tidak dapat dihasilkan dari campuran warna lain."),
  b("Teknik menggambar dengan menggunakan titik-titik disebut?", "pointilis",
    "Pointilis menyusun gambar dari kumpulan titik, sehingga dari jauh tampak menyatu."),
  b("Teknik menggambar dengan garis-garis sejajar untuk membuat gelap terang disebut?", "arsir",
    "Arsir memakai garis sejajar atau menyilang untuk menciptakan kesan gelap terang."),
  b("Alat untuk mewarnai yang berbahan lilin dan tidak dapat dicampur air disebut?", "krayon",
    "Krayon berbahan lilin, sehingga tidak larut dalam air."),
  b("Alat mewarnai yang berbahan air dan biasa dipakai dengan kuas disebut?", "cat air",
    "Cat air larut dalam air dan dipakai dengan kuas, serta tembus pandang."),
  b("Karya seni rupa yang memiliki panjang dan lebar saja disebut karya?", "dua dimensi",
    "Karya dua dimensi hanya memiliki panjang dan lebar, tanpa volume."),
  b("Karya seni rupa yang memiliki panjang, lebar, dan volume disebut karya?", "tiga dimensi",
    "Karya tiga dimensi memiliki volume, sehingga dapat dilihat dari berbagai arah."),
  b("Contoh karya seni rupa tiga dimensi adalah?", "patung",
    "Patung memiliki volume dan dapat dilihat dari segala arah."),
];

// ============================================================
// SENI BUDAYA KELAS 8 — MUSIK TRADISIONAL
// ============================================================

const MUSIK_TRADISIONAL: readonly Butir[] = [
  b("Alat musik tradisional dari Jawa Barat yang terbuat dari bambu dan digoyangkan adalah?", "angklung",
    "Angklung terbuat dari bambu dan dimainkan dengan cara digoyangkan."),
  b("Alat musik tradisional dari Jawa Tengah yang dimainkan dengan cara dipukul adalah?", "gamelan",
    "Gamelan adalah seperangkat alat musik pukul yang menjadi ciri musik Jawa dan Bali."),
  b("Alat musik petik tradisional dari Jawa Barat adalah?", "kecapi",
    "Kecapi adalah alat musik petik dengan senar yang dimainkan dengan jari."),
  b("Alat musik tiup tradisional dari Sulawesi Utara adalah?", "kolintang",
    "Kolintang adalah alat musik pukul dari Sulawesi Utara yang berbahan kayu."),
  b("Alat musik petik tradisional dari Pulau Rote adalah?", "sasando",
    "Sasando dari Pulau Rote dimainkan dengan dipetik dan berbentuk seperti kotak kayu."),
  b("Alat musik tradisional dari Papua yang terbuat dari kulit bia adalah?", "tifa",
    "Tifa adalah alat musik pukul khas Papua yang menyerupai gendang."),
  b("Alat musik gesek tradisional dari Jawa Barat adalah?", "rebab",
    "Rebab adalah alat musik gesek yang juga dipakai dalam gamelan."),
  b("Alat musik pukul tradisional dari Bali yang terbuat dari logam adalah?", "gong",
    "Gong dipukul dengan alat khusus dan menghasilkan bunyi yang dalam."),
  b("Angklung dimainkan dengan cara?", "digoyangkan",
    "Menggoyangkan angklung membuat tabung bambunya bergetar dan menghasilkan nada."),
  b("Alat musik yang sumber bunyinya berasal dari getaran senar disebut?", "kordofon",
    "Kordofon adalah alat musik yang bunyinya berasal dari getaran senar, seperti kecapi."),
  b("Alat musik yang sumber bunyinya berasal dari getaran udara disebut?", "aerofon",
    "Aerofon adalah alat musik tiup yang bunyinya berasal dari getaran udara."),
  b("Alat musik yang sumber bunyinya berasal dari selaput yang dipukul disebut?", "membranofon",
    "Membranofon adalah alat musik yang bunyinya berasal dari selaput, seperti tifa dan gendang."),
  b("Fungsi musik tradisional dalam upacara adat adalah?", "mengiringi dan menghidupkan suasana upacara",
    "Musik tradisional bukan sekadar hiburan, tetapi bagian dari jalannya upacara adat."),
  b("Cara melestarikan musik tradisional adalah?", "mempelajari dan menampilkannya",
    "Musik tradisional tetap hidup bila dipelajari dan ditampilkan, bukan hanya disimpan."),
];

// ============================================================
// KELUARGA SOAL
// ============================================================

/**
 * Keluarga yang melengkapi jenjang yang sebelumnya masih kosong.
 *
 * Dipisahkan ke berkasnya sendiri agar berkas ini tetap terbaca sebagai satu
 * kesatuan, lalu digabung di sini supaya pemanggilnya hanya perlu mengimpor
 * satu nama.
 */
const LANJUTAN = MAPEL_LAIN_LANJUTAN_FAMILIES;

export const MAPEL_LAIN_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd4-kosakata",
    grade: 4,
    objectiveId: "bd-4-kosakata-daerah",
    count: KOSAKATA_DAERAH.length,
    daftar: KOSAKATA_DAERAH,
    prompt: (b) => b.tanya,
    pembuka: "Bahasa daerah menyimpan kosakata yang khas.",
    hint: "Ingat arti katanya dalam bahasa Indonesia.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd7-unggah-ungguh",
    grade: 7,
    objectiveId: "bd-7-unggah-ungguh",
    count: UNGGAH_UNGGUH.length,
    daftar: UNGGAH_UNGGUH,
    prompt: (b) => b.tanya,
    pembuka: "Bahasa Jawa mengenal tingkat tutur yang harus disesuaikan dengan lawan bicara.",
    hint: "Ingat kepada siapa kita berbicara, lalu pilih tingkat tuturnya.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb5-seni-rupa",
    grade: 5,
    objectiveId: "sb-5-seni-rupa",
    count: SENI_RUPA.length,
    daftar: SENI_RUPA,
    prompt: (b) => b.tanya,
    pembuka: "Seni rupa dibangun dari unsur-unsur yang dapat dipelajari.",
    hint: "Ingat unsur seni rupa dan alat yang dipakai.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb8-musik",
    grade: 8,
    objectiveId: "sb-8-musik-tradisional",
    count: MUSIK_TRADISIONAL.length,
    daftar: MUSIK_TRADISIONAL,
    prompt: (b) => b.tanya,
    pembuka: "Setiap daerah di Indonesia memiliki alat musik tradisionalnya sendiri.",
    hint: "Ingat daerah asal alat musiknya dan cara memainkannya.",
  }),
  ...LANJUTAN,
];
