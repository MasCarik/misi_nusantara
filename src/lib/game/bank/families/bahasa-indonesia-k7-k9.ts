/**
 * ISI DAFTAR BAHASA INDONESIA KELAS 7–9.
 *
 * Melayani tujuan:
 *   bi-7-jenis-teks   — jenis teks berdasarkan tujuannya
 *   bi-8-teks-berita  — unsur dan ciri teks berita
 *   bi-9-teks-pidato  — struktur dan ciri teks pidato persuasif
 */

import { keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 7 — JENIS TEKS
// ============================================================

/**
 * Setiap butir memuat CIRI yang benar-benar membedakan jenis teks itu dari
 * yang lain — bukan sekadar temanya. "Teks tentang banjir" tidak menentukan
 * jenisnya; yang menentukan adalah TUJUAN penulisnya.
 */
const JENIS_TEKS: readonly Butir[] = [
  {
    tanya:
      "Teks yang berisi ajakan atau bujukan agar pembaca melakukan sesuatu disebut?",
    jawab: "teks persuasi",
    alasan:
      "Ciri utama teks persuasi adalah AJAKAN. Kata-kata seperti 'marilah', 'sebaiknya', dan 'hendaknya' menandainya.",
  },
  {
    tanya:
      "Teks yang menggambarkan objek sehingga pembaca seolah melihat, mendengar, atau merasakannya disebut?",
    jawab: "teks deskripsi",
    alasan:
      "Teks deskripsi melukiskan objek melalui pancaindra. Tujuannya membuat pembaca MEMBAYANGKAN, bukan melakukan sesuatu.",
  },
  {
    tanya:
      "Teks yang menceritakan rangkaian peristiwa secara berurutan disebut?",
    jawab: "teks narasi",
    alasan:
      "Teks narasi mementingkan URUTAN PERISTIWA dan biasanya memuat tokoh, latar, serta alur.",
  },
  {
    tanya:
      "Teks yang memaparkan informasi atau pengetahuan secara objektif disebut?",
    jawab: "teks eksposisi",
    alasan:
      "Teks eksposisi bertujuan MEMBERI INFORMASI. Ia memuat fakta dan tidak mengajak pembaca melakukan apa pun.",
  },
  {
    tanya:
      "Teks yang berisi pendapat disertai alasan untuk meyakinkan pembaca disebut?",
    jawab: "teks argumentasi",
    alasan:
      "Teks argumentasi bertujuan MEYAKINKAN melalui bukti dan alasan, bukan sekadar mengajak seperti persuasi.",
  },
  {
    tanya:
      "Teks yang berisi langkah-langkah yang harus diikuti agar suatu pekerjaan berhasil disebut?",
    jawab: "teks prosedur",
    alasan:
      "Ciri teks prosedur adalah LANGKAH BERURUTAN yang harus diikuti, sering memakai kata kerja perintah.",
  },
  {
    tanya:
      "Teks yang melaporkan hasil pengamatan atau percobaan secara apa adanya disebut?",
    jawab: "teks laporan",
    alasan:
      "Teks laporan menyajikan HASIL PENGAMATAN secara objektif, tanpa ajakan dan tanpa pendapat pribadi penulisnya.",
  },
  {
    tanya:
      "Teks yang menceritakan kejadian dengan urutan waktu dan memuat konflik yang diselesaikan disebut?",
    jawab: "teks narasi",
    alasan:
      "Unsur KONFLIK dan penyelesaiannya adalah penanda narasi. Teks lain tidak memerlukan konflik.",
  },
  {
    tanya:
      "Teks yang berisi penjelasan tentang proses terjadinya sesuatu, seperti proses terjadinya hujan, disebut?",
    jawab: "teks eksplanasi",
    alasan:
      "Teks eksplanasi menjelaskan PROSES 'mengapa' dan 'bagaimana' sesuatu terjadi, berdasarkan sebab dan akibat.",
  },
  {
    tanya:
      "Teks yang menyajikan ciri objek berdasarkan pengamatan secara tersusun disebut?",
    jawab: "teks laporan hasil observasi",
    alasan:
      "Laporan hasil observasi menyusun ciri dan informasi tentang objek berdasarkan pengamatan.",
  },
  {
    tanya:
      "Teks deskripsi membantu pembaca membayangkan objek melalui?",
    jawab: "rincian ciri yang dapat ditangkap pancaindra",
    alasan:
      "Teks deskripsi memakai rincian seperti warna, bentuk, bunyi, atau aroma agar objek dapat dibayangkan.",
    pengecoh: [
      "urutan langkah untuk menyelesaikan pekerjaan",
      "ajakan agar pembaca melakukan sesuatu",
      "daftar angka tanpa keterangan objek",
    ],
  },
  {
    tanya:
      "Iklan layanan masyarakat yang mengajak hidup sehat termasuk jenis teks?",
    jawab: "teks persuasi",
    alasan:
      "Iklan layanan masyarakat bertujuan MENGAJAK, sehingga tergolong teks persuasi meskipun tidak menjual barang.",
  },
  {
    tanya:
      "Teks yang memuat kata 'pertama', 'kedua', 'selanjutnya', dan 'akhirnya' paling mungkin adalah?",
    jawab: "teks prosedur",
    alasan:
      "Kata-kata penanda urutan seperti itu menunjukkan LANGKAH-LANGKAH, dan itu ciri teks prosedur.",
  },
  {
    tanya:
      "Teks yang memuat kata 'marilah', 'sebaiknya', dan 'hendaknya' paling mungkin adalah?",
    jawab: "teks persuasi",
    alasan:
      "Kata-kata itu adalah penanda AJAKAN, dan ciri utama teks persuasi adalah mengajak pembaca.",
  },
];

// ============================================================
// KELAS 8 — TEKS BERITA
// ============================================================

const TEKS_BERITA: readonly Butir[] = [
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'apa yang terjadi' disebut?",
    jawab: "what (peristiwa)",
    alasan:
      "Unsur 'what' menyatakan PERISTIWA apa yang terjadi — inti dari sebuah berita.",
  },
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'kapan peristiwa itu terjadi' disebut?",
    jawab: "when (waktu)",
    alasan:
      "Unsur 'when' menyatakan WAKTU terjadinya peristiwa, dan berita wajib memuatnya agar tidak menjadi kabar basi.",
  },
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'di mana peristiwa itu terjadi' disebut?",
    jawab: "where (tempat)",
    alasan:
      "Unsur 'where' menyatakan TEMPAT terjadinya peristiwa.",
  },
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'siapa yang terlibat' disebut?",
    jawab: "who (siapa)",
    alasan:
      "Unsur 'who' menyatakan PIHAK yang terlibat dalam peristiwa.",
  },
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'mengapa peristiwa itu terjadi' disebut?",
    jawab: "why (sebab)",
    alasan:
      "Unsur 'why' menyatakan SEBAB terjadinya peristiwa.",
  },
  {
    tanya:
      "Unsur berita yang menjawab pertanyaan 'bagaimana peristiwa itu berlangsung' disebut?",
    jawab: "how (cara)",
    alasan:
      "Unsur 'how' menyatakan CARA atau proses berlangsungnya peristiwa.",
  },
  {
    tanya:
      "Bagian berita yang memuat inti peristiwa terpenting dan diletakkan di awal disebut?",
    jawab: "kepala berita (lead)",
    alasan:
      "Kepala berita memuat inti terpenting lebih dahulu, karena pembaca harus tahu hal terpenting sejak awal.",
  },
  {
    tanya:
      "Bagian berita yang memuat penjelasan lebih rinci dan uraian latar belakang disebut?",
    jawab: "tubuh berita",
    alasan:
      "Tubuh berita menjelaskan RINCIAN peristiwa yang sudah diringkas di kepala berita.",
  },
  {
    tanya:
      "Bagian berita yang memuat informasi tambahan yang tidak terlalu penting disebut?",
    jawab: "ekor berita",
    alasan:
      "Ekor berita memuat informasi TAMBAHAN. Bila bagian ini dihilangkan, inti beritanya tetap utuh.",
  },
  {
    tanya:
      "Bahasa berita harus bersifat?",
    jawab: "objektif dan faktual",
    alasan:
      "Berita menyampaikan FAKTA apa adanya, tanpa mencampurkan pendapat atau perasaan penulisnya.",
  },
  {
    tanya:
      "Ciri bahasa teks berita yang membedakannya dari teks lain adalah?",
    jawab: "lugas, baku, dan tidak berbelit",
    alasan:
      "Bahasa berita disusun LUGAS agar informasi tersampaikan dengan cepat dan tidak menimbulkan tafsir ganda.",
  },
  {
    tanya:
      "Judul berita yang baik harus?",
    jawab: "singkat, padat, dan mewakili isi berita",
    alasan:
      "Judul harus membuat pembaca langsung tahu isi beritanya tanpa harus membaca seluruhnya.",
  },
  {
    tanya:
      "Kalimat berikut yang paling sesuai untuk teks berita adalah?",
    jawab: "Kebakaran itu terjadi pada Senin dini hari.",
    alasan:
      "Kalimat berita memaparkan FAKTA secara lugas, tanpa kata yang menyatakan perasaan penulisnya.",
  },
  {
    tanya:
      "Pertanyaan 'siapa, apa, kapan, di mana, mengapa, bagaimana' dalam berita dikenal dengan sebutan?",
    jawab: "ADIKSIMBA (5W + 1H)",
    alasan:
      "ADIKSIMBA adalah singkatan dari apa, di mana, kapan, siapa, mengapa, dan bagaimana — unsur wajib sebuah berita.",
  },
];

// ============================================================
// KELAS 9 — TEKS PIDATO PERSUASIF
// ============================================================

const TEKS_PIDATO: readonly Butir[] = [
  {
    tanya:
      "Bagian pidato yang memuat salam, sapaan, dan ucapan syukur disebut?",
    jawab: "pembuka",
    alasan:
      "Pembuka berisi SALAM dan sapaan, yang berfungsi menarik perhatian sekaligus menunjukkan kesopanan.",
  },
  {
    tanya:
      "Bagian pidato yang memuat inti gagasan yang ingin disampaikan disebut?",
    jawab: "isi",
    alasan:
      "Isi memuat INTI gagasan. Di bagian inilah penulis menyampaikan pendapat beserta alasannya.",
  },
  {
    tanya:
      "Bagian pidato yang memuat simpulan dan harapan disebut?",
    jawab: "penutup",
    alasan:
      "Penutup memuat SIMPULAN dan harapan, sekaligus menandai bahwa pidato akan berakhir.",
  },
  {
    tanya:
      "Kalimat yang berisi ajakan kepada pendengar dalam pidato persuasif disebut?",
    jawab: "kalimat ajakan",
    alasan:
      "Kalimat ajakan ditandai kata seperti 'marilah', 'mari', dan 'ayo', dan berfungsi mendorong pendengar bertindak.",
  },
  {
    tanya:
      "Metode berpidato dengan membaca naskah secara penuh disebut?",
    jawab: "metode membaca naskah",
    alasan:
      "Pada metode ini, naskah dibaca PENUH. Metode ini paling aman dari kesalahan kata, tetapi paling kaku.",
  },
  {
    tanya:
      "Metode berpidato dengan menghafal naskah lebih dahulu disebut?",
    jawab: "metode menghafal",
    alasan:
      "Pada metode ini, naskah DIHAFAL lebih dahulu. Pembicara tampak lebih lepas, tetapi berisiko lupa.",
  },
  {
    tanya:
      "Metode berpidato hanya dengan menyiapkan pokok-pokok gagasannya saja disebut?",
    jawab: "metode ekstemporan",
    alasan:
      "Metode ekstemporan hanya menyiapkan POKOK GAGASAN, lalu mengembangkan kalimatnya saat berbicara.",
  },
  {
    tanya:
      "Metode berpidato tanpa persiapan apa pun disebut?",
    jawab: "metode impromptu",
    alasan:
      "Metode impromptu dilakukan TANPA persiapan, biasanya karena diminta berbicara mendadak.",
  },
  {
    tanya:
      "Kalimat berikut yang paling tepat untuk membuka pidato persuasif adalah?",
    jawab: "Assalamualaikum, salam sejahtera bagi kita semua.",
    alasan:
      "Pidato dibuka dengan SALAM, karena itu menunjukkan kesopanan dan menghormati pendengar.",
  },
  {
    tanya:
      "Ciri utama pidato persuasif yang membedakannya dari pidato lain adalah?",
    jawab: "berisi ajakan disertai alasan yang meyakinkan",
    alasan:
      "Pidato persuasif tidak sekadar mengajak, tetapi menyertakan ALASAN agar pendengar benar-benar yakin.",
  },
  {
    tanya:
      "Hal yang harus diperhatikan saat berpidato agar pendengar tertarik adalah?",
    jawab: "intonasi, mimik, dan gerak tubuh",
    alasan:
      "INTONASI, mimik, dan gerak tubuh membuat pidato hidup dan membantu pendengar memahami maksudnya.",
  },
  {
    tanya:
      "Kalimat penutup pidato yang tepat adalah?",
    jawab: "Demikian yang dapat saya sampaikan. Terima kasih atas perhatiannya.",
    alasan:
      "Penutup pidato menandai berakhirnya penyampaian sekaligus mengucapkan TERIMA KASIH kepada pendengar.",
  },
  {
    tanya:
      "Pidato yang bertujuan memengaruhi pendengar agar melakukan sesuatu termasuk jenis pidato?",
    jawab: "pidato persuasif",
    alasan:
      "Tujuan MEMENGARUHI pendengar agar bertindak adalah ciri khas pidato persuasif.",
  },
  {
    tanya:
      "Bagian pidato yang memuat salam penutup dan ucapan terima kasih disebut?",
    jawab: "penutup",
    alasan:
      "Salam penutup dan ucapan terima kasih diletakkan di bagian PENUTUP, sebagai tanda pidato berakhir.",
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const BAHASA_INDONESIA_K7_K9_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi7-jenis-teks",
    grade: 7,
    objectiveId: "bi-7-jenis-teks",
    count: JENIS_TEKS.length,
    daftar: JENIS_TEKS,
    prompt: (b) => b.tanya,
    pembuka: "Jenis teks ditentukan oleh TUJUAN penulisnya.",
    hint:
      "Tanyakan pada diri sendiri: apa yang ingin dilakukan penulis terhadap pembacanya?",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi8-teks-berita",
    grade: 8,
    objectiveId: "bi-8-teks-berita",
    count: TEKS_BERITA.length,
    daftar: TEKS_BERITA,
    prompt: (b) => b.tanya,
    pembuka: "Berita menyampaikan fakta secara objektif dan lengkap.",
    hint:
      "Ingat ADIKSIMBA: apa, di mana, kapan, siapa, mengapa, bagaimana.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-indonesia",
    id: "bi9-teks-pidato",
    grade: 9,
    objectiveId: "bi-9-teks-pidato",
    count: TEKS_PIDATO.length,
    daftar: TEKS_PIDATO,
    prompt: (b) => b.tanya,
    pembuka: "Pidato persuasif mengajak disertai alasan yang meyakinkan.",
    hint:
      "Perhatikan bagian pidato dan tujuan yang ingin dicapainya.",
  }),
];
