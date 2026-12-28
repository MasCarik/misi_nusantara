/**
 * ISI DAFTAR BAHASA INGGRIS KELAS 7–9.
 *
 * Melayani tujuan:
 *   eng-7-greetings  — sapaan dan perkenalan
 *   eng-7-grammar    — to be, kata ganti, dan kata kerja dasar
 *   eng-8-tenses     — simple present dan simple past
 *   eng-9-announcement — teks pemberitahuan (announcement)
 *
 * ============================================================
 * CATATAN TENTANG BAHASA PENGANTAR
 * ============================================================
 *
 * Pertanyaan ditulis dalam bahasa Indonesia, sedangkan bahan yang diuji tetap
 * bahasa Inggris. Alasannya: yang sedang diuji adalah PEMAHAMAN bahasa
 * Inggris, bukan kemampuan membaca instruksi berbahasa Inggris. Bila
 * instruksinya pun berbahasa Inggris, anak yang belum lancar akan gagal
 * karena instruksinya, bukan karena bahannya — dan skornya menjadi tidak
 * menggambarkan kemampuan yang sebenarnya.
 */

import { keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 7 — SAPAAN DAN PERKENALAN
// ============================================================

const GREETINGS: readonly Butir[] = [
  {
    tanya: "Ungkapan yang tepat untuk menyapa seseorang pada pagi hari adalah?",
    jawab: "Good morning",
    alasan:
      "'Good morning' dipakai sejak pagi hingga sekitar tengah hari. Salam Inggris memang dibedakan menurut waktu.",
  },
  {
    tanya: "Ungkapan yang tepat untuk menyapa seseorang pada malam hari adalah?",
    jawab: "Good evening",
    alasan:
      "'Good evening' dipakai saat MENYAPA pada malam hari, sedangkan 'good night' dipakai saat berpisah atau hendak tidur.",
  },
  {
    tanya: "Ungkapan yang diucapkan saat berpisah pada malam hari adalah?",
    jawab: "Good night",
    alasan:
      "'Good night' diucapkan saat BERPISAH pada malam hari, bukan saat menyapa.",
  },
  {
    tanya: "Ungkapan yang tepat untuk menanyakan kabar seseorang adalah?",
    jawab: "How are you?",
    alasan:
      "'How are you?' menanyakan keadaan atau kabar seseorang.",
  },
  {
    tanya: "Jawaban yang tepat untuk 'How are you?' adalah?",
    jawab: "I am fine, thank you.",
    alasan:
      "Pertanyaan tentang kabar dijawab dengan menyebut keadaan, lalu berterima kasih.",
  },
  {
    tanya: "Ungkapan yang tepat untuk memperkenalkan diri adalah?",
    jawab: "Let me introduce myself.",
    alasan:
      "'Let me introduce myself' berarti 'izinkan saya memperkenalkan diri'.",
  },
  {
    tanya: "Ungkapan yang tepat untuk memperkenalkan orang lain adalah?",
    jawab: "I would like to introduce you to my friend.",
    alasan:
      "'Introduce you to' dipakai saat memperkenalkan orang lain kepada seseorang.",
  },
  {
    tanya: "Ungkapan yang diucapkan saat pertama kali bertemu seseorang adalah?",
    jawab: "Nice to meet you.",
    alasan:
      "'Nice to meet you' diucapkan saat PERTAMA KALI bertemu. Bila bertemu lagi, dipakai 'nice to see you again'.",
  },
  {
    tanya: "Ungkapan yang tepat untuk mengucapkan terima kasih adalah?",
    jawab: "Thank you very much.",
    alasan:
      "'Thank you' adalah ungkapan terima kasih, dan 'very much' menambah kesopanan.",
  },
  {
    tanya: "Jawaban yang tepat atas ucapan 'Thank you' adalah?",
    jawab: "You are welcome.",
    alasan:
      "'You are welcome' berarti 'tidak apa-apa' dan dipakai menjawab ucapan terima kasih.",
  },
  {
    tanya: "Ungkapan yang tepat untuk meminta maaf adalah?",
    jawab: "I am sorry.",
    alasan:
      "'I am sorry' dipakai untuk menyatakan penyesalan atau meminta maaf.",
  },
  {
    tanya: "Jawaban yang tepat atas ucapan 'I am sorry' adalah?",
    jawab: "That is all right.",
    alasan:
      "'That is all right' berarti 'tidak apa-apa' dan dipakai memaafkan seseorang.",
  },
  {
    tanya: "Ungkapan yang tepat untuk mengucapkan selamat pagi sambil berpisah adalah?",
    jawab: "Good bye",
    alasan:
      "'Good bye' dipakai saat berpisah, tanpa memandang waktu.",
  },
  {
    tanya: "Ungkapan yang tepat untuk menanyakan nama seseorang adalah?",
    jawab: "What is your name?",
    alasan:
      "'What is your name?' menanyakan nama seseorang.",
  },
  {
    tanya: "Ungkapan yang tepat untuk menanyakan asal seseorang adalah?",
    jawab: "Where are you from?",
    alasan:
      "'Where are you from?' menanyakan asal atau daerah asal seseorang.",
  },
  {
    tanya: "Ungkapan yang tepat untuk menanyakan alamat seseorang adalah?",
    jawab: "Where do you live?",
    alasan:
      "'Where do you live?' menanyakan tempat tinggal seseorang.",
  },
];

// ============================================================
// KELAS 7 — TO BE DAN KATA GANTI
// ============================================================

const GRAMMAR_DASAR: readonly Butir[] = [
  {
    tanya: "Bentuk 'to be' yang tepat untuk subjek 'I' adalah?",
    jawab: "am",
    alasan:
      "'I' selalu berpasangan dengan 'am'. Pasangan ini tidak berubah oleh waktu.",
  },
  {
    tanya: "Bentuk 'to be' yang tepat untuk subjek 'She' adalah?",
    jawab: "is",
    alasan:
      "Subjek tunggal orang ketiga (he, she, it) berpasangan dengan 'is'.",
  },
  {
    tanya: "Bentuk 'to be' yang tepat untuk subjek 'They' adalah?",
    jawab: "are",
    alasan:
      "Subjek jamak (we, you, they) berpasangan dengan 'are'.",
  },
  {
    tanya: "Bentuk 'to be' yang tepat untuk subjek 'We' adalah?",
    jawab: "are",
    alasan:
      "'We' adalah subjek jamak, sehingga berpasangan dengan 'are'.",
  },
  {
    tanya: "Kata ganti yang tepat untuk menggantikan 'Budi and I' adalah?",
    jawab: "we",
    alasan:
      "'Budi and I' berarti pembicara beserta orang lain, sehingga digantikan 'we'.",
  },
  {
    tanya: "Kata ganti yang tepat untuk menggantikan 'my mother' adalah?",
    jawab: "she",
    alasan:
      "'My mother' adalah satu orang perempuan, sehingga digantikan 'she'.",
  },
  {
    tanya: "Kata ganti yang tepat untuk menggantikan 'the books' adalah?",
    jawab: "they",
    alasan:
      "'The books' adalah benda jamak, sehingga digantikan 'they'.",
  },
  {
    tanya: "Kalimat 'She ... a teacher.' bentuk yang tepat adalah?",
    jawab: "is",
    alasan:
      "Subjek 'she' berpasangan dengan 'is', jadi kalimatnya 'She is a teacher'.",
  },
  {
    tanya: "Kalimat 'They ... my friends.' bentuk yang tepat adalah?",
    jawab: "are",
    alasan:
      "Subjek 'they' berpasangan dengan 'are', jadi kalimatnya 'They are my friends'.",
  },
  {
    tanya: "Kalimat 'I ... a student.' bentuk yang tepat adalah?",
    jawab: "am",
    alasan:
      "Subjek 'I' berpasangan dengan 'am', jadi kalimatnya 'I am a student'.",
  },
  {
    tanya: "Bentuk kata ganti kepunyaan (possessive) dari 'I' adalah?",
    jawab: "my",
    alasan:
      "'My' menyatakan kepunyaan untuk orang pertama tunggal, seperti pada 'my book'.",
  },
  {
    tanya: "Bentuk kata ganti kepunyaan (possessive) dari 'she' adalah?",
    jawab: "her",
    alasan:
      "'Her' menyatakan kepunyaan untuk orang ketiga tunggal perempuan.",
  },
  {
    tanya: "Kata yang tepat untuk melengkapi 'This ... my pen.' adalah?",
    jawab: "is",
    alasan:
      "'This' menunjuk satu benda, sehingga berpasangan dengan 'is'.",
  },
  {
    tanya: "Kata yang tepat untuk melengkapi 'These ... my books.' adalah?",
    jawab: "are",
    alasan:
      "'These' menunjuk benda jamak, sehingga berpasangan dengan 'are'.",
  },
];

// ============================================================
// KELAS 8 — SIMPLE PRESENT DAN SIMPLE PAST
// ============================================================

const TENSES: readonly Butir[] = [
  {
    tanya: "Kalimat 'She ... to school every day.' bentuk yang tepat adalah?",
    jawab: "goes",
    alasan:
      "Simple present untuk subjek orang ketiga tunggal menambahkan akhiran -es pada kata kerjanya.",
  },
  {
    tanya: "Kalimat 'They ... football every Sunday.' bentuk yang tepat adalah?",
    jawab: "play",
    alasan:
      "Simple present untuk subjek jamak memakai kata kerja bentuk dasar, tanpa tambahan akhiran.",
  },
  {
    tanya: "Kalimat 'He ... not like coffee.' bentuk yang tepat adalah?",
    jawab: "does",
    alasan:
      "Simple present negatif untuk orang ketiga tunggal memakai 'does not'.",
  },
  {
    tanya: "Kalimat 'I ... not understand.' bentuk yang tepat adalah?",
    jawab: "do",
    alasan:
      "Simple present negatif untuk subjek 'I' memakai 'do not'.",
  },
  {
    tanya: "Kalimat 'We ... to the beach yesterday.' bentuk yang tepat adalah?",
    jawab: "went",
    alasan:
      "'Yesterday' menandakan waktu lampau, sehingga dipakai bentuk kedua dari 'go', yaitu 'went'.",
  },
  {
    tanya: "Kalimat 'She ... a letter last night.' bentuk yang tepat adalah?",
    jawab: "wrote",
    alasan:
      "'Last night' menandakan waktu lampau, sehingga dipakai bentuk kedua dari 'write', yaitu 'wrote'.",
  },
  {
    tanya: "Kalimat 'They ... happy at the party.' bentuk yang tepat adalah?",
    jawab: "were",
    alasan:
      "'Were' adalah bentuk lampau dari 'are', dipakai untuk subjek jamak.",
  },
  {
    tanya: "Kalimat 'He ... tired last night.' bentuk yang tepat adalah?",
    jawab: "was",
    alasan:
      "'Was' adalah bentuk lampau dari 'is', dipakai untuk subjek tunggal.",
  },
  {
    tanya: "Bentuk lampau (past) dari kata kerja 'eat' adalah?",
    jawab: "ate",
    alasan:
      "'Eat' adalah kata kerja tak beraturan, dan bentuk lampaunya adalah 'ate'.",
  },
  {
    tanya: "Bentuk lampau (past) dari kata kerja 'buy' adalah?",
    jawab: "bought",
    alasan:
      "'Buy' adalah kata kerja tak beraturan, dan bentuk lampaunya adalah 'bought'.",
  },
  {
    tanya: "Bentuk lampau (past) dari kata kerja 'study' adalah?",
    jawab: "studied",
    alasan:
      "'Study' berakhiran huruf y yang didahului konsonan, sehingga y berubah menjadi i lalu ditambah -ed.",
  },
  {
    tanya: "Kalimat 'Did you ... the film last night?' bentuk yang tepat adalah?",
    jawab: "watch",
    alasan:
      "Setelah 'did' dalam kalimat tanya, kata kerjanya kembali ke bentuk dasar.",
  },
  {
    tanya: "Kalimat 'My sister ... breakfast every morning.' bentuk yang tepat adalah?",
    jawab: "has",
    alasan:
      "Subjek 'my sister' adalah orang ketiga tunggal, sehingga 'have' berubah menjadi 'has'.",
  },
  {
    tanya: "Kalimat 'The sun ... in the east.' bentuk yang tepat adalah?",
    jawab: "rises",
    alasan:
      "Kebenaran umum dinyatakan dengan simple present, dan subjek 'the sun' adalah orang ketiga tunggal.",
  },
];

// ============================================================
// KELAS 9 — TEKS PEMBERITAHUAN
// ============================================================

const ANNOUNCEMENT: readonly Butir[] = [
  {
    tanya: "Tujuan utama teks announcement (pemberitahuan) adalah?",
    jawab: "to inform people about something",
    alasan:
      "Announcement bertujuan MEMBERI TAHU orang banyak tentang suatu hal yang perlu diketahui bersama.",
  },
  {
    tanya: "Bagian announcement yang menyatakan hal pokok yang diberitahukan disebut?",
    jawab: "the content of the announcement",
    alasan:
      "Isi pemberitahuan memuat hal pokok yang perlu diketahui pembacanya.",
  },
  {
    tanya: "Bagian announcement yang menyatakan siapa yang memberitahukan disebut?",
    jawab: "the sender of the announcement",
    alasan:
      "Pemberitahuan harus jelas menyebut SIAPA yang mengeluarkannya, agar dapat dipercaya.",
  },
  {
    tanya: "Bagian announcement yang menyatakan kepada siapa pemberitahuan ditujukan disebut?",
    jawab: "the addressee",
    alasan:
      "Penerima pemberitahuan perlu disebut agar yang bukan sasarannya tidak salah mengikuti.",
  },
  {
    tanya: "Ciri bahasa yang paling menandai teks announcement adalah?",
    jawab: "singkat, jelas, dan langsung pada intinya",
    alasan:
      "Pemberitahuan dibaca sekilas, sehingga harus singkat dan langsung pada intinya.",
  },
  {
    tanya: "Kata yang paling sering muncul dalam announcement adalah?",
    jawab: "please, be, dan to be held",
    alasan:
      "Announcement sering memuat kata perintah halus seperti 'please' dan kata kerja pasif seperti 'will be held'.",
  },
  {
    tanya: "Pemberitahuan tentang acara sekolah biasanya memuat hal berikut, KECUALI?",
    jawab: "the writer's personal opinion",
    alasan:
      "Pemberitahuan memuat FAKTA tentang acara, bukan pendapat pribadi penulisnya.",
  },
  {
    tanya: "Kalimat 'The meeting will ... in the school hall.' bentuk yang tepat adalah?",
    jawab: "be held",
    alasan:
      "Announcement memakai bentuk pasif untuk menyatakan kegiatan, sehingga 'will be held' berarti 'akan diadakan'.",
  },
  {
    tanya: "Kalimat yang paling tepat dipakai dalam announcement adalah?",
    jawab: "All students are expected to attend the ceremony.",
    alasan:
      "Kalimat itu menyatakan harapan kepada pembaca secara lugas dan sopan, sesuai gaya announcement.",
  },
  {
    tanya: "Bila sebuah announcement tidak menyebutkan waktunya, akibatnya adalah?",
    jawab: "pembaca tidak tahu kapan harus hadir",
    alasan:
      "Waktu adalah unsur wajib pemberitahuan. Tanpa waktu, pemberitahuan itu tidak berguna bagi pembacanya.",
  },
  {
    tanya: "Announcement yang ditujukan kepada seluruh siswa sebaiknya dibuka dengan?",
    jawab: "To all students",
    alasan:
      "'To all students' menyatakan penerima pemberitahuan secara jelas sejak awal.",
  },
  {
    tanya: "Perbedaan announcement dengan iklan adalah?",
    jawab: "announcement memberi tahu, iklan menawarkan barang atau jasa",
    alasan:
      "Announcement bertujuan MEMBERI TAHU, sedangkan iklan bertujuan menawarkan sesuatu agar dibeli.",
  },
  {
    tanya: "Kata 'postponed' dalam sebuah announcement berarti?",
    jawab: "ditunda",
    alasan:
      "'Postponed' berarti kegiatan yang semula dijadwalkan lalu DITUNDA ke waktu lain.",
  },
  {
    tanya: "Kata 'cancelled' dalam sebuah announcement berarti?",
    jawab: "dibatalkan",
    alasan:
      "'Cancelled' berarti kegiatan itu DIBATALKAN, bukan sekadar dipindahkan waktunya.",
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const BAHASA_INGGRIS_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng7-greetings",
    grade: 7,
    objectiveId: "eng-7-greetings",
    count: GREETINGS.length,
    daftar: GREETINGS,
    prompt: (b) => b.tanya,
    pembuka: "Salam dan sapaan dalam bahasa Inggris dibedakan menurut waktu dan keadaan.",
    hint:
      "Perhatikan waktu pemakaiannya dan apakah situasinya bertemu atau berpisah.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng7-grammar",
    grade: 7,
    objectiveId: "eng-7-grammar",
    count: GRAMMAR_DASAR.length,
    daftar: GRAMMAR_DASAR,
    prompt: (b) => b.tanya,
    pembuka: "'To be' harus sesuai dengan subjeknya.",
    hint:
      "Ingat pasangannya: I dengan am, subjek tunggal dengan is, subjek jamak dengan are.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng8-tenses",
    grade: 8,
    objectiveId: "eng-8-tenses",
    count: TENSES.length,
    daftar: TENSES,
    prompt: (b) => b.tanya,
    pembuka: "Bentuk kata kerja harus sesuai dengan waktunya.",
    hint:
      "Cari penanda waktu dalam kalimatnya: every day, yesterday, last night.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng9-announcement",
    grade: 9,
    objectiveId: "eng-9-announcement",
    count: ANNOUNCEMENT.length,
    daftar: ANNOUNCEMENT,
    prompt: (b) => b.tanya,
    pembuka: "Teks pemberitahuan bertujuan memberi tahu, bukan menawarkan.",
    hint:
      "Pikirkan siapa yang perlu tahu, tentang apa, dan kapan.",
  }),
];
