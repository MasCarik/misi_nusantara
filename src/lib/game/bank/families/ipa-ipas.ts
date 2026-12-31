/**
 * ISI DAFTAR IPA DAN IPAS.
 *
 * Melayani tujuan:
 *   ipas-4-siklus-air             — tahapan siklus air
 *   ipas-5-flora-fauna-nusantara  — flora dan fauna endemik Indonesia
 *   ipas-6-budaya-nusantara       — keanekaragaman budaya Nusantara
 *   ipa-7-suhu-kalor              — pengukuran suhu dan perpindahan kalor
 *   ipa-8-fotosintesis            — proses fotosintesis
 *   ipa-9-listrik                 — besaran pada rangkaian listrik
 *
 * ============================================================
 * CATATAN TENTANG IPAS
 * ============================================================
 *
 * IPAS adalah mata pelajaran GABUNGAN IPA dan IPS yang hanya berlaku di SD
 * (Fase B dan C, yaitu kelas 3 sampai 6). Di SMP, IPA dan IPS kembali
 * dipisah. Karena itu tidak ada soal berawalan "ipas" untuk kelas 7–9 —
 * dan itu memang benar menurut kurikulum, bukan kekurangan.
 */

import { keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// IPAS KELAS 4 — SIKLUS AIR
// ============================================================

const SIKLUS_AIR: readonly Butir[] = [
  {
    tanya: "Proses perubahan air menjadi uap air karena pemanasan disebut?",
    jawab: "evaporasi (penguapan)",
    alasan:
      "Evaporasi adalah perubahan air menjadi UAP akibat panas, terutama dari sinar matahari.",
  },
  {
    tanya: "Proses perubahan uap air menjadi titik-titik air di udara disebut?",
    jawab: "kondensasi (pengembunan)",
    alasan:
      "Kondensasi terjadi ketika uap air mendingin di ketinggian dan berubah menjadi titik air.",
  },
  {
    tanya: "Proses turunnya air dari awan ke permukaan bumi disebut?",
    jawab: "presipitasi (hujan)",
    alasan:
      "Presipitasi adalah turunnya air dari awan, dapat berupa hujan, salju, atau es.",
  },
  {
    tanya: "Proses air meresap ke dalam tanah disebut?",
    jawab: "infiltrasi (peresapan)",
    alasan:
      "Infiltrasi adalah meresapnya air ke dalam TANAH, yang menyimpan air bagi tumbuhan dan sumur.",
  },
  {
    tanya: "Proses mengalirnya air di permukaan tanah menuju sungai dan laut disebut?",
    jawab: "runoff (aliran permukaan)",
    alasan:
      "Runoff adalah air yang mengalir DI PERMUKAAN tanah menuju tempat yang lebih rendah.",
  },
  {
    tanya: "Sumber energi utama yang menggerakkan siklus air adalah?",
    jawab: "matahari",
    alasan:
      "Matahari menyediakan panas yang menguapkan air. Tanpa matahari, siklus air akan berhenti.",
  },
  {
    tanya: "Urutan siklus air yang benar adalah?",
    jawab: "evaporasi → kondensasi → presipitasi",
    alasan:
      "Air menguap lebih dahulu, mengembun menjadi awan, lalu turun sebagai hujan. Urutan itu tidak dapat dibalik.",
  },
  {
    tanya: "Awan terbentuk pada tahap?",
    jawab: "kondensasi",
    alasan:
      "Awan terbentuk saat uap air mengembun menjadi titik-titik air di udara.",
  },
  {
    tanya: "Kegiatan manusia yang paling mengganggu siklus air adalah?",
    jawab: "menebang hutan secara liar",
    alasan:
      "Hutan membantu meresapkan air ke tanah. Bila hutan ditebang, air hujan langsung mengalir di permukaan dan menyebabkan banjir.",
  },
  {
    tanya: "Manfaat utama infiltrasi bagi kehidupan adalah?",
    jawab: "menyimpan air di dalam tanah",
    alasan:
      "Air yang meresap ke tanah menjadi cadangan air tanah yang dipakai sumur dan tumbuhan.",
  },
  {
    tanya: "Perubahan wujud yang terjadi saat air menguap adalah?",
    jawab: "cair menjadi gas",
    alasan:
      "Menguap berarti berubah dari wujud CAIR menjadi GAS (uap air).",
  },
  {
    tanya: "Perubahan wujud yang terjadi saat uap air mengembun adalah?",
    jawab: "gas menjadi cair",
    alasan:
      "Mengembun berarti berubah dari wujud GAS menjadi CAIR, seperti titik air di gelas dingin.",
  },
  {
    tanya: "Tetesan air di luar gelas es teh terbentuk karena?",
    jawab: "uap air di udara mengembun",
    alasan:
      "Uap air di udara mendingin saat menyentuh gelas dingin, lalu mengembun menjadi titik air.",
  },
  {
    tanya: "Yang terjadi pada air hujan yang jatuh di daerah tanpa tumbuhan adalah?",
    jawab: "langsung mengalir di permukaan tanah",
    alasan:
      "Tanpa tumbuhan, air tidak meresap ke tanah sehingga langsung mengalir dan dapat menyebabkan banjir.",
  },
  {
    tanya: "Air hujan yang tertampung di waduk dapat dimanfaatkan untuk?",
    jawab: "cadangan air dan irigasi",
    alasan: "Waduk menyimpan air hujan yang dapat digunakan saat kemarau dan untuk mengairi sawah.",
  },
  {
    tanya: "Kegiatan menanam kembali hutan yang gundul disebut?",
    jawab: "reboisasi",
    alasan: "Reboisasi memulihkan tutupan pohon sehingga tanah lebih mampu menyerap air hujan.",
  },
  {
    tanya: "Mengapa air tanah dapat berkurang saat musim kemarau panjang?",
    jawab: "hujan yang mengisi cadangan air tanah berkurang",
    alasan: "Cadangan air tanah diisi terutama oleh air hujan yang meresap ke dalam tanah.",
  },
  {
    tanya: "Cara sederhana menghemat air bersih di rumah adalah?",
    jawab: "menutup keran setelah digunakan",
    alasan: "Menutup keran mencegah air bersih terbuang sia-sia.",
  },
];

// ============================================================
// IPAS KELAS 5 — FLORA DAN FAUNA NUSANTARA
// ============================================================

const FLORA_FAUNA: readonly Butir[] = [
  {
    tanya: "Hewan endemik yang hidup alami di beberapa pulau di Nusa Tenggara Timur adalah?",
    jawab: "komodo",
    alasan:
      "Komodo hidup alami di beberapa pulau di Nusa Tenggara Timur, termasuk Komodo dan Rinca. Endemik berarti berasal dari wilayah tertentu, bukan hanya dari satu pulau.",
  },
  {
    tanya: "Hewan endemik yang hidup di Pulau Sumatra dan terancam punah adalah?",
    jawab: "harimau sumatra",
    alasan:
      "Harimau sumatra hanya hidup di Pulau Sumatra dan jumlahnya terus berkurang akibat perusakan hutan.",
  },
  {
    tanya: "Hewan endemik yang hidup di Pulau Kalimantan dan berhidung panjang adalah?",
    jawab: "bekantan",
    alasan:
      "Bekantan adalah kera berhidung panjang yang hanya hidup di hutan Kalimantan.",
  },
  {
    tanya: "Burung endemik Papua yang terkenal karena bulunya indah adalah?",
    jawab: "burung cenderawasih",
    alasan:
      "Cenderawasih adalah burung khas Papua yang terkenal karena bulunya yang sangat indah.",
  },
  {
    tanya: "Hewan endemik Sulawesi yang berukuran kecil dan berbelalai disebut?",
    jawab: "anoa",
    alasan:
      "Anoa adalah kerbau kecil khas Sulawesi, dan keberadaannya terancam punah.",
  },
  {
    tanya: "Bunga terbesar di dunia yang tumbuh di hutan Sumatra disebut?",
    jawab: "bunga rafflesia",
    alasan:
      "Rafflesia arnoldii adalah bunga terbesar di dunia dan tumbuh di hutan Sumatra.",
  },
  {
    tanya: "Bunga langka yang baunya sangat menyengat dan tumbuh di Sumatra disebut?",
    jawab: "bunga bangkai",
    alasan:
      "Bunga bangkai (Amorphophallus) mengeluarkan bau menyengat untuk menarik serangga penyerbuk.",
  },
  {
    tanya: "Hewan endemik Nusa Tenggara yang bentuknya mirip kadal raksasa adalah?",
    jawab: "komodo",
    alasan:
      "Komodo hidup di Nusa Tenggara, tepatnya di Pulau Komodo dan sekitarnya.",
  },
  {
    tanya: "Sebutan untuk hewan yang hanya hidup di suatu daerah tertentu adalah?",
    jawab: "endemik",
    alasan:
      "Hewan endemik hanya ditemukan secara alami di daerah tertentu dan tidak di tempat lain.",
  },
  {
    tanya: "Sebutan untuk hewan yang keberadaannya terancam habis adalah?",
    jawab: "terancam punah",
    alasan:
      "Hewan disebut terancam punah bila jumlahnya terus berkurang dan berisiko habis di alam.",
  },
  {
    tanya: "Penyebab utama berkurangnya hewan endemik Indonesia adalah?",
    jawab: "perusakan habitat dan perburuan liar",
    alasan:
      "Hewan endemik hidup hanya di daerah tertentu. Bila hutan tempat hidupnya dirusak atau mereka diburu, jumlahnya langsung menyusut.",
  },
  {
    tanya: "Tumbuhan endemik yang menjadi ikon Provinsi Bengkulu adalah?",
    jawab: "bunga rafflesia",
    alasan:
      "Rafflesia arnoldii ditemukan di Bengkulu dan menjadi ikon provinsi tersebut.",
  },
  {
    tanya: "Cara paling tepat melindungi hewan endemik adalah?",
    jawab: "melindungi habitat aslinya",
    alasan:
      "Hewan endemik hanya dapat hidup di habitat aslinya, sehingga melindungi habitat adalah cara yang paling tepat.",
  },
  {
    tanya: "Taman nasional yang menjadi tempat perlindungan komodo adalah?",
    jawab: "Taman Nasional Komodo",
    alasan:
      "Taman Nasional Komodo ditetapkan untuk melindungi komodo beserta habitatnya.",
  },
  {
    tanya: "Burung maleo yang bertelur di pasir hangat merupakan satwa khas?",
    jawab: "Sulawesi",
    alasan: "Maleo adalah burung endemik Sulawesi yang memanfaatkan panas pasir untuk menetaskan telurnya.",
  },
  {
    tanya: "Hewan berkantung khas Papua yang sering disebut kanguru pohon adalah?",
    jawab: "kanguru pohon",
    alasan: "Kanguru pohon hidup di hutan Papua dan mampu bergerak di pepohonan.",
  },
  {
    tanya: "Hutan bakau penting bagi wilayah pantai karena dapat?",
    jawab: "menahan abrasi dan menjadi habitat hewan",
    alasan: "Akar bakau membantu mengurangi pengikisan pantai dan menyediakan tempat hidup berbagai satwa.",
  },
  {
    tanya: "Tempat pelestarian hewan di habitat aslinya disebut pelestarian?",
    jawab: "in situ",
    alasan: "Pelestarian in situ dilakukan di habitat asli, misalnya taman nasional.",
  },
];

// ============================================================
// IPAS KELAS 6 — BUDAYA NUSANTARA
// ============================================================

const BUDAYA_NUSANTARA: readonly Butir[] = [
  {
    tanya: "Rumah adat yang berasal dari Sumatra Barat adalah?",
    jawab: "rumah Gadang",
    alasan:
      "Rumah Gadang adalah rumah adat Minangkabau, Sumatra Barat, dengan atap menyerupai tanduk kerbau.",
  },
  {
    tanya: "Rumah adat yang berasal dari Jawa Tengah dan berbentuk joglo adalah?",
    jawab: "rumah Joglo",
    alasan:
      "Rumah Joglo adalah rumah adat Jawa dengan atap bertingkat yang khas.",
  },
  {
    tanya: "Tarian daerah yang berasal dari Bali dan dibawakan banyak penari adalah?",
    jawab: "tari Kecak",
    alasan:
      "Tari Kecak dibawakan oleh puluhan penari yang duduk melingkar sambil menyerukan 'cak'.",
  },
  {
    tanya: "Alat musik tradisional yang berasal dari Jawa Barat dan terbuat dari bambu adalah?",
    jawab: "angklung",
    alasan:
      "Angklung terbuat dari bambu dan dimainkan dengan cara digoyangkan.",
  },
  {
    tanya: "Alat musik tradisional dari Nusa Tenggara Timur yang berbentuk seperti kotak kayu adalah?",
    jawab: "sasando",
    alasan:
      "Sasando berasal dari Pulau Rote, Nusa Tenggara Timur, dan dimainkan dengan dipetik.",
  },
  {
    tanya: "Lagu daerah yang berasal dari Aceh adalah?",
    jawab: "Bungong Jeumpa",
    alasan:
      "'Bungong Jeumpa' berarti bunga cempaka dan merupakan lagu daerah Aceh.",
  },
  {
    tanya: "Lagu daerah 'Ampar-Ampar Pisang' berasal dari?",
    jawab: "Kalimantan Selatan",
    alasan:
      "'Ampar-Ampar Pisang' adalah lagu daerah Kalimantan Selatan.",
  },
  {
    tanya: "Makanan khas yang berasal dari Padang, Sumatra Barat, adalah?",
    jawab: "rendang",
    alasan:
      "Rendang adalah makanan khas Minangkabau yang dimasak lama dengan santan dan rempah.",
  },
  {
    tanya: "Kain tradisional yang dibuat dengan cara menggambar lilin pada kain adalah?",
    jawab: "batik",
    alasan:
      "Batik dibuat dengan menuliskan lilin panas pada kain, lalu diwarnai dan lilinnya dihilangkan.",
  },
  {
    tanya: "Semboyan bangsa Indonesia yang berarti berbeda-beda tetapi tetap satu adalah?",
    jawab: "Bhinneka Tunggal Ika",
    alasan:
      "'Bhinneka Tunggal Ika' berarti berbeda-beda tetapi tetap satu, dan menjadi semboyan bangsa Indonesia.",
  },
  {
    tanya: "Sikap yang tepat terhadap perbedaan budaya di Indonesia adalah?",
    jawab: "menghargai dan menghormati",
    alasan:
      "Keberagaman budaya adalah kekayaan bangsa, sehingga setiap budaya patut dihargai tanpa membanding-bandingkan.",
  },
  {
    tanya: "Pakaian adat yang menggunakan kain songket berasal dari?",
    jawab: "Palembang",
    alasan:
      "Kain songket dengan benang emas merupakan kain tradisional Palembang, Sumatra Selatan.",
  },
  {
    tanya: "Upacara adat pembakaran jenazah yang berasal dari Bali disebut?",
    jawab: "Ngaben",
    alasan:
      "Ngaben adalah upacara adat Bali untuk menghormati dan melepas kepergian orang yang meninggal.",
  },
  {
    tanya: "Senjata tradisional yang berbentuk keris dan berasal dari Jawa adalah?",
    jawab: "keris",
    alasan:
      "Keris adalah senjata tradisional Jawa dengan bilah berkelok yang sarat makna budaya.",
  },
  {
    tanya: "Kain tradisional Indonesia yang dibuat dengan teknik lilin dan pewarnaan adalah?",
    jawab: "batik",
    alasan: "Batik dibuat dengan menerapkan malam sebagai perintang warna pada kain.",
  },
  {
    tanya: "Tradisi lompat batu yang terkenal berasal dari Pulau?",
    jawab: "Nias",
    alasan: "Tradisi fahombo atau lompat batu dikenal sebagai budaya masyarakat Nias.",
  },
  {
    tanya: "Alat musik tifa banyak dikenal berasal dari wilayah?",
    jawab: "Papua dan Maluku",
    alasan: "Tifa adalah alat musik pukul tradisional yang dikenal di Papua dan Maluku.",
  },
  {
    tanya: "Sikap yang tepat saat menyaksikan pertunjukan budaya daerah lain adalah?",
    jawab: "menghargai dan tidak merendahkan",
    alasan: "Menghormati pertunjukan budaya lain membantu menjaga kerukunan dalam keberagaman.",
  },
];

// ============================================================
// IPA KELAS 7 — SUHU DAN KALOR
// ============================================================

const SUHU_KALOR: readonly Butir[] = [
  {
    tanya: "Alat untuk mengukur suhu disebut?",
    jawab: "termometer",
    alasan:
      "Termometer mengukur suhu dengan memanfaatkan pemuaian zat di dalamnya.",
  },
  {
    tanya: "Satuan suhu dalam Sistem Internasional (SI) adalah?",
    jawab: "kelvin",
    alasan:
      "Kelvin adalah satuan suhu dalam SI. Celsius memang sering dipakai sehari-hari, tetapi bukan satuan SI.",
  },
  {
    tanya: "Titik beku air pada skala Celsius adalah?",
    jawab: "0 derajat Celsius",
    alasan:
      "Pada tekanan normal, air membeku pada 0 derajat Celsius dan mendidih pada 100 derajat Celsius.",
  },
  {
    tanya: "Titik didih air pada skala Celsius adalah?",
    jawab: "100 derajat Celsius",
    alasan:
      "Pada tekanan normal, air mendidih pada 100 derajat Celsius.",
  },
  {
    tanya: "Perpindahan kalor melalui zat padat tanpa perpindahan zatnya disebut?",
    jawab: "konduksi",
    alasan:
      "Konduksi terjadi melalui sentuhan, dan zat penghantarnya TIDAK ikut berpindah.",
  },
  {
    tanya: "Perpindahan kalor yang disertai perpindahan zat penghantarnya disebut?",
    jawab: "konveksi",
    alasan:
      "Konveksi terjadi pada zat cair atau gas, dan zat penghantarnya IKUT berpindah.",
  },
  {
    tanya: "Perpindahan kalor tanpa memerlukan zat perantara disebut?",
    jawab: "radiasi",
    alasan:
      "Radiasi dapat melalui ruang hampa. Panas matahari sampai ke bumi melalui radiasi.",
  },
  {
    tanya: "Panci logam menjadi panas saat dipakai memasak. Perpindahan kalor itu terjadi secara?",
    jawab: "konduksi",
    alasan:
      "Kalor merambat melalui logam panci tanpa zat logamnya ikut berpindah.",
  },
  {
    tanya: "Air mendidih bergerak naik-turun saat dipanaskan. Perpindahan kalor itu terjadi secara?",
    jawab: "konveksi",
    alasan:
      "Air panas naik dan air dingin turun, sehingga zat airnya IKUT berpindah.",
  },
  {
    tanya: "Panas matahari sampai ke bumi secara?",
    jawab: "radiasi",
    alasan:
      "Antara matahari dan bumi terdapat ruang hampa, sehingga kalor berpindah tanpa zat perantara.",
  },
  {
    tanya: "Bahan yang paling baik menghantarkan kalor adalah?",
    jawab: "logam",
    alasan:
      "Logam adalah penghantar kalor yang baik, karena itu dipakai untuk membuat panci.",
  },
  {
    tanya: "Bahan yang paling baik menahan kalor adalah?",
    jawab: "kayu",
    alasan:
      "Kayu adalah penghantar kalor yang buruk, karena itu dipakai sebagai pegangan panci.",
  },
  {
    tanya: "Mengapa pegangan panci dibuat dari kayu atau plastik?",
    jawab: "karena kayu dan plastik penghantar kalor yang buruk",
    alasan:
      "Bahan yang buruk menghantarkan kalor membuat tangan tidak cepat panas saat memegang panci.",
  },
  {
    tanya: "Yang terjadi pada zat ketika dipanaskan adalah?",
    jawab: "memuai",
    alasan:
      "Zat MEMUAI saat dipanaskan, dan menyusut saat didinginkan. Itulah dasar kerja termometer.",
  },
  {
    tanya: "Satuan kalor dalam Sistem Internasional adalah?",
    jawab: "joule",
    alasan:
      "Kalor adalah bentuk energi, sehingga satuannya dalam SI adalah joule.",
  },
  {
    tanya: "Perpindahan kalor yang dapat terjadi tanpa zat perantara disebut?",
    jawab: "radiasi",
    alasan: "Radiasi memindahkan kalor melalui gelombang, seperti panas Matahari yang sampai ke Bumi.",
  },
  {
    tanya: "Perpindahan kalor yang disertai perpindahan zat perantaranya disebut?",
    jawab: "konveksi",
    alasan: "Pada konveksi, zat cair atau gas ikut bergerak membawa kalor.",
  },
  {
    tanya: "Mengapa gagang panci biasanya dibuat dari kayu atau plastik?",
    jawab: "karena keduanya sulit menghantarkan kalor",
    alasan: "Kayu dan plastik merupakan isolator sehingga panas lebih lambat sampai ke tangan.",
  },
  {
    tanya: "Celah pada sambungan rel kereta dibuat untuk memberi ruang saat rel?",
    jawab: "memuai",
    alasan: "Rel logam memuai ketika suhu naik, sehingga celah mencegah rel melengkung.",
  },
];

// ============================================================
// IPA KELAS 8 — FOTOSINTESIS
// ============================================================

const FOTOSINTESIS: readonly Butir[] = [
  {
    tanya: "Proses tumbuhan membuat makanan sendiri dengan bantuan cahaya matahari disebut?",
    jawab: "fotosintesis",
    alasan:
      "Fotosintesis adalah proses penyusunan makanan dari air dan karbon dioksida dengan bantuan cahaya.",
  },
  {
    tanya: "Zat yang dibutuhkan tumbuhan untuk fotosintesis dari udara adalah?",
    jawab: "karbon dioksida",
    alasan:
      "Karbon dioksida masuk melalui stomata pada daun dan menjadi bahan baku fotosintesis.",
  },
  {
    tanya: "Zat yang dibutuhkan tumbuhan untuk fotosintesis dari dalam tanah adalah?",
    jawab: "air",
    alasan:
      "Air diserap akar dari dalam tanah, lalu diangkut ke daun melalui pembuluh xilem.",
  },
  {
    tanya: "Zat yang dihasilkan fotosintesis dan menjadi makanan tumbuhan adalah?",
    jawab: "glukosa",
    alasan:
      "Glukosa adalah hasil fotosintesis yang dipakai tumbuhan sebagai sumber energi.",
  },
  {
    tanya: "Gas yang dihasilkan fotosintesis dan dilepas ke udara adalah?",
    jawab: "oksigen",
    alasan:
      "Oksigen dilepas ke udara sebagai hasil samping fotosintesis, dan dipakai makhluk hidup lain untuk bernapas.",
  },
  {
    tanya: "Tempat utama terjadinya fotosintesis pada tumbuhan adalah?",
    jawab: "daun",
    alasan:
      "Daun memuat klorofil, yaitu zat hijau yang menangkap cahaya matahari.",
  },
  {
    tanya: "Zat hijau pada daun yang menangkap cahaya matahari disebut?",
    jawab: "klorofil",
    alasan:
      "Klorofil menangkap energi cahaya, dan energi itu dipakai menyusun makanan.",
  },
  {
    tanya: "Percobaan Ingenhousz membuktikan bahwa fotosintesis menghasilkan?",
    jawab: "oksigen",
    alasan:
      "Gelembung gas yang muncul pada percobaan itu terbukti adalah oksigen.",
  },
  {
    tanya: "Percobaan yang membuktikan fotosintesis memerlukan cahaya adalah?",
    jawab: "percobaan Sachs",
    alasan:
      "Percobaan Sachs memakai daun yang sebagian ditutup, dan hanya bagian yang terkena cahaya yang mengandung amilum.",
  },
  {
    tanya: "Lubang kecil pada daun tempat pertukaran gas disebut?",
    jawab: "stomata",
    alasan:
      "Stomata adalah lubang kecil pada daun tempat masuknya karbon dioksida dan keluarnya oksigen.",
  },
  {
    tanya: "Persamaan fotosintesis yang benar adalah?",
    jawab: "karbon dioksida + air + cahaya menjadi glukosa + oksigen",
    alasan:
      "Bahan bakunya karbon dioksida dan air, dengan bantuan cahaya, dan hasilnya glukosa beserta oksigen.",
  },
  {
    tanya: "Yang terjadi pada tumbuhan bila tidak mendapat cahaya cukup adalah?",
    jawab: "fotosintesisnya berkurang",
    alasan:
      "Cahaya adalah sumber energi fotosintesis. Tanpa cahaya yang cukup, fotosintesis berkurang dan tumbuhan menjadi lemah.",
  },
  {
    tanya: "Pembuluh yang mengangkut air dari akar ke daun disebut?",
    jawab: "xilem",
    alasan:
      "Xilem mengangkut air dan zat hara dari akar menuju daun.",
  },
  {
    tanya: "Pembuluh yang mengangkut hasil fotosintesis dari daun ke seluruh tubuh disebut?",
    jawab: "floem",
    alasan:
      "Floem mengangkut hasil fotosintesis dari daun ke bagian tumbuhan yang memerlukannya.",
  },
  {
    tanya: "Fotosintesis penting bagi kehidupan di bumi karena?",
    jawab: "menghasilkan oksigen dan makanan",
    alasan:
      "Fotosintesis menyediakan oksigen untuk bernapas sekaligus makanan bagi tumbuhan dan hewan.",
  },
  {
    tanya: "Organel sel tumbuhan yang menjadi tempat berlangsungnya fotosintesis adalah?",
    jawab: "kloroplas",
    alasan: "Kloroplas mengandung klorofil dan menjadi tempat utama fotosintesis dalam sel tumbuhan.",
  },
  {
    tanya: "Mengapa daun yang ditutup rapat dari cahaya tidak membentuk amilum?",
    jawab: "tidak memperoleh energi cahaya untuk fotosintesis",
    alasan: "Cahaya diperlukan sebagai sumber energi agar tumbuhan dapat menyusun glukosa.",
  },
  {
    tanya: "Bagian tumbuhan yang menyerap air dan mineral dari tanah adalah?",
    jawab: "akar",
    alasan: "Akar menyerap air dan mineral, lalu air diangkut menuju daun melalui xilem.",
  },
  {
    tanya: "Faktor yang dapat meningkatkan laju fotosintesis jika faktor lain cukup adalah?",
    jawab: "intensitas cahaya",
    alasan: "Cahaya menyediakan energi fotosintesis; peningkatannya dapat mempercepat proses sampai batas tertentu.",
  },
];

// ============================================================
// IPA KELAS 9 — LISTRIK
// ============================================================

const LISTRIK: readonly Butir[] = [
  {
    tanya: "Satuan kuat arus listrik adalah?",
    jawab: "ampere",
    alasan:
      "Kuat arus listrik diukur dalam ampere, dan alat ukurnya disebut amperemeter.",
  },
  {
    tanya: "Satuan tegangan listrik adalah?",
    jawab: "volt",
    alasan:
      "Tegangan listrik diukur dalam volt, dan alat ukurnya disebut voltmeter.",
  },
  {
    tanya: "Satuan hambatan listrik adalah?",
    jawab: "ohm",
    alasan:
      "Hambatan listrik diukur dalam ohm, dan disimbolkan dengan huruf Yunani omega.",
  },
  {
    tanya: "Hukum yang menyatakan hubungan antara tegangan, arus, dan hambatan adalah?",
    jawab: "hukum Ohm",
    alasan:
      "Hukum Ohm menyatakan bahwa tegangan sebanding dengan kuat arus dikalikan hambatan.",
  },
  {
    tanya: "Rumus hukum Ohm yang benar adalah?",
    jawab: "V = I × R",
    alasan:
      "Tegangan (V) sama dengan kuat arus (I) dikalikan hambatan (R).",
  },
  {
    tanya: "Bila tegangan 12 volt dan hambatan 4 ohm, kuat arusnya adalah?",
    jawab: "3 ampere",
    alasan:
      "Menurut hukum Ohm, kuat arus = tegangan : hambatan = 12 : 4 = 3 ampere.",
  },
  {
    tanya: "Bila kuat arus 2 ampere dan hambatan 5 ohm, tegangannya adalah?",
    jawab: "10 volt",
    alasan:
      "Tegangan = kuat arus × hambatan = 2 × 5 = 10 volt.",
  },
  {
    tanya: "Alat untuk mengukur kuat arus listrik disebut?",
    jawab: "amperemeter",
    alasan:
      "Amperemeter mengukur kuat arus dan dipasang secara SERI pada rangkaian.",
  },
  {
    tanya: "Alat untuk mengukur tegangan listrik disebut?",
    jawab: "voltmeter",
    alasan:
      "Voltmeter mengukur tegangan dan dipasang secara PARALEL pada rangkaian.",
  },
  {
    tanya: "Rangkaian yang disusun berurutan tanpa cabang disebut?",
    jawab: "rangkaian seri",
    alasan:
      "Pada rangkaian seri, arus mengalir melalui satu jalur saja, sehingga bila satu lampu putus semua lampu padam.",
  },
  {
    tanya: "Rangkaian yang memiliki cabang disebut?",
    jawab: "rangkaian paralel",
    alasan:
      "Pada rangkaian paralel, arus terbagi ke beberapa cabang, sehingga bila satu lampu putus yang lain tetap menyala.",
  },
  {
    tanya: "Keunggulan rangkaian paralel dibandingkan rangkaian seri adalah?",
    jawab: "lampu lain tetap menyala bila satu lampu putus",
    alasan:
      "Karena arus terbagi ke cabang-cabang, putusnya satu cabang tidak memutus cabang lainnya.",
  },
  {
    tanya: "Alat yang berfungsi memutus arus listrik saat terjadi korsleting disebut?",
    jawab: "sekring",
    alasan:
      "Sekring memutus arus saat terlalu besar, sehingga mencegah kebakaran akibat korsleting.",
  },
  {
    tanya: "Bahan yang TIDAK dapat menghantarkan listrik disebut?",
    jawab: "isolator",
    alasan:
      "Isolator seperti karet dan plastik tidak menghantarkan listrik, karena itu dipakai membungkus kabel.",
  },
  {
    tanya: "Bahan yang dapat menghantarkan listrik disebut?",
    jawab: "konduktor",
    alasan:
      "Konduktor seperti tembaga dan aluminium dapat menghantarkan listrik, karena itu dipakai sebagai kawat.",
  },
  {
    tanya: "Alat untuk mengukur hambatan listrik disebut?",
    jawab: "ohmmeter",
    alasan: "Ohmmeter digunakan untuk mengukur besar hambatan suatu komponen listrik.",
  },
  {
    tanya: "Jika hambatan tetap, arus listrik bertambah ketika tegangan?",
    jawab: "bertambah",
    alasan: "Menurut hukum Ohm, arus sebanding dengan tegangan jika hambatannya tetap.",
  },
  {
    tanya: "Bahan yang biasa digunakan sebagai inti kabel penghantar adalah?",
    jawab: "tembaga",
    alasan: "Tembaga merupakan konduktor yang baik dan mudah dibentuk menjadi kawat.",
  },
  {
    tanya: "Sumber energi yang mengubah energi kimia menjadi energi listrik pada senter adalah?",
    jawab: "baterai",
    alasan: "Reaksi kimia di dalam baterai menghasilkan energi listrik untuk menyalakan lampu senter.",
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const IPA_IPAS_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "ipas",
    id: "ipas4-siklus-air",
    grade: 4,
    objectiveId: "ipas-4-siklus-air",
    count: SIKLUS_AIR.length,
    daftar: SIKLUS_AIR,
    prompt: (b) => b.tanya,
    pembuka: "Siklus air berlangsung terus-menerus dan digerakkan matahari.",
    hint: "Ingat urutannya: menguap, mengembun, lalu turun sebagai hujan.",
  }),
  keluargaDariDaftar({
    subjectId: "ipas",
    id: "ipas5-flora-fauna",
    grade: 5,
    objectiveId: "ipas-5-flora-fauna-nusantara",
    count: FLORA_FAUNA.length,
    daftar: FLORA_FAUNA,
    prompt: (b) => b.tanya,
    pembuka: "Indonesia kaya akan tumbuhan dan hewan yang hanya hidup di daerah tertentu.",
    hint: "Ingat daerah asal tumbuhan atau hewan yang disebutkan.",
  }),
  keluargaDariDaftar({
    subjectId: "ipas",
    id: "ipas6-budaya",
    grade: 6,
    objectiveId: "ipas-6-budaya-nusantara",
    count: BUDAYA_NUSANTARA.length,
    daftar: BUDAYA_NUSANTARA,
    prompt: (b) => b.tanya,
    pembuka: "Setiap daerah di Indonesia memiliki budaya yang khas.",
    hint: "Ingat daerah asal budaya yang disebutkan.",
  }),
  keluargaDariDaftar({
    subjectId: "ipa",
    id: "ipa7-suhu-kalor",
    grade: 7,
    objectiveId: "ipa-7-suhu-kalor",
    count: SUHU_KALOR.length,
    daftar: SUHU_KALOR,
    prompt: (b) => b.tanya,
    pembuka: "Kalor berpindah dari tempat bersuhu tinggi ke tempat bersuhu rendah.",
    hint:
      "Bedakan konduksi, konveksi, dan radiasi dari ada atau tidaknya zat perantara.",
  }),
  keluargaDariDaftar({
    subjectId: "ipa",
    id: "ipa8-fotosintesis",
    grade: 8,
    objectiveId: "ipa-8-fotosintesis",
    count: FOTOSINTESIS.length,
    daftar: FOTOSINTESIS,
    prompt: (b) => b.tanya,
    pembuka: "Fotosintesis mengubah energi cahaya menjadi makanan.",
    hint: "Ingat bahan bakunya dan hasilnya.",
  }),
  keluargaDariDaftar({
    subjectId: "ipa",
    id: "ipa9-listrik",
    grade: 9,
    objectiveId: "ipa-9-listrik",
    count: LISTRIK.length,
    daftar: LISTRIK,
    prompt: (b) => b.tanya,
    pembuka: "Besaran listrik saling berhubungan menurut hukum Ohm.",
    hint: "Ingat hubungan tegangan, kuat arus, dan hambatan.",
  }),
];
