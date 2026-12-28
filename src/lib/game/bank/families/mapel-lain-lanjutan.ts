/**
 * ISI DAFTAR LANJUTAN — MELENGKAPI JENJANG YANG MASIH KOSONG.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================
 *
 * Pemeriksaan "main per mapel x jenjang" menemukan kombinasi yang DIDUKUNG
 * kurikulum tetapi belum punya soal pada tingkatnya sendiri. Pada kombinasi
 * itu, kolam soal turun ke aturan cadangan dan menyajikan soal dari jenjang
 * lain — mapelnya benar, tetapi tingkatnya meleset, dan anak kelas 5 mendapat
 * soal kelas 8.
 *
 * Berkas ini mengisi kekosongan itu. Daftarnya dipisahkan dari berkas
 * sebelumnya supaya setiap berkas tetap dapat dibaca sebagai satu kesatuan.
 *
 * ============================================================
 * CATATAN TENTANG BAHASA INGGRIS SD
 * ============================================================
 *
 * Bahasa Inggris di SD (kelas 4–6) dibatasi pada kosakata dan ungkapan
 * sehari-hari, bukan tata bahasa. Anak SD baru berkenalan dengan bahasa
 * Inggris, sehingga menuntutnya memahami tenses akan membuat mereka berhenti
 * mencoba sebelum sempat belajar.
 */

import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// BAHASA INGGRIS KELAS 4 — BENDA DI SEKITAR DAN WARNA
// ============================================================

const ENG4: readonly Butir[] = [
  b("Arti kata 'book' dalam bahasa Indonesia adalah?", "buku", "'Book' berarti buku."),
  b("Arti kata 'pencil' dalam bahasa Indonesia adalah?", "pensil", "'Pencil' berarti pensil."),
  b("Arti kata 'chair' dalam bahasa Indonesia adalah?", "kursi", "'Chair' berarti kursi."),
  b("Arti kata 'table' dalam bahasa Indonesia adalah?", "meja", "'Table' berarti meja."),
  b("Arti kata 'bag' dalam bahasa Indonesia adalah?", "tas", "'Bag' berarti tas."),
  b("Arti kata 'door' dalam bahasa Indonesia adalah?", "pintu", "'Door' berarti pintu."),
  b("Arti kata 'window' dalam bahasa Indonesia adalah?", "jendela", "'Window' berarti jendela."),
  b("Arti kata 'red' dalam bahasa Indonesia adalah?", "merah", "'Red' berarti merah."),
  b("Arti kata 'blue' dalam bahasa Indonesia adalah?", "biru", "'Blue' berarti biru."),
  b("Arti kata 'green' dalam bahasa Indonesia adalah?", "hijau", "'Green' berarti hijau."),
  b("Arti kata 'yellow' dalam bahasa Indonesia adalah?", "kuning", "'Yellow' berarti kuning."),
  b("Arti kata 'black' dalam bahasa Indonesia adalah?", "hitam", "'Black' berarti hitam."),
  b("Bahasa Inggris dari kata 'putih' adalah?", "white", "'White' berarti putih."),
  b("Bahasa Inggris dari kata 'ibu' adalah?", "mother", "'Mother' berarti ibu."),
  b("Bahasa Inggris dari kata 'ayah' adalah?", "father", "'Father' berarti ayah."),
  b("Bahasa Inggris dari kata 'guru' adalah?", "teacher", "'Teacher' berarti guru."),
];

// ============================================================
// BAHASA INGGRIS KELAS 5 — ANGGOTA TUBUH DAN KEGIATAN
// ============================================================

const ENG5: readonly Butir[] = [
  b("Arti kata 'head' dalam bahasa Indonesia adalah?", "kepala", "'Head' berarti kepala."),
  b("Arti kata 'hand' dalam bahasa Indonesia adalah?", "tangan", "'Hand' berarti tangan."),
  b("Arti kata 'foot' dalam bahasa Indonesia adalah?", "kaki", "'Foot' berarti kaki."),
  b("Arti kata 'eye' dalam bahasa Indonesia adalah?", "mata", "'Eye' berarti mata."),
  b("Arti kata 'ear' dalam bahasa Indonesia adalah?", "telinga", "'Ear' berarti telinga."),
  b("Arti kata 'nose' dalam bahasa Indonesia adalah?", "hidung", "'Nose' berarti hidung."),
  b("Bahasa Inggris dari kata 'mulut' adalah?", "mouth", "'Mouth' berarti mulut."),
  b("Bahasa Inggris dari kata 'rambut' adalah?", "hair", "'Hair' berarti rambut."),
  b("Arti kata 'eat' dalam bahasa Indonesia adalah?", "makan", "'Eat' berarti makan."),
  b("Arti kata 'drink' dalam bahasa Indonesia adalah?", "minum", "'Drink' berarti minum."),
  b("Arti kata 'sleep' dalam bahasa Indonesia adalah?", "tidur", "'Sleep' berarti tidur."),
  b("Arti kata 'read' dalam bahasa Indonesia adalah?", "membaca", "'Read' berarti membaca."),
  b("Arti kata 'write' dalam bahasa Indonesia adalah?", "menulis", "'Write' berarti menulis."),
  b("Arti kata 'walk' dalam bahasa Indonesia adalah?", "berjalan", "'Walk' berarti berjalan."),
  b("Arti kata 'run' dalam bahasa Indonesia adalah?", "berlari", "'Run' berarti berlari."),
  b("Arti kata 'study' dalam bahasa Indonesia adalah?", "belajar", "'Study' berarti belajar."),
];

// ============================================================
// BAHASA INGGRIS KELAS 6 — ANGKA DAN WAKTU
// ============================================================

const ENG6: readonly Butir[] = [
  b("Bahasa Inggris dari angka 'satu' adalah?", "one", "'One' berarti satu."),
  b("Bahasa Inggris dari angka 'dua' adalah?", "two", "'Two' berarti dua."),
  b("Bahasa Inggris dari angka 'tiga' adalah?", "three", "'Three' berarti tiga."),
  b("Bahasa Inggris dari angka 'sepuluh' adalah?", "ten", "'Ten' berarti sepuluh."),
  b("Bahasa Inggris dari angka 'dua puluh' adalah?", "twenty", "'Twenty' berarti dua puluh."),
  b("Bahasa Inggris dari angka 'seratus' adalah?", "one hundred", "'One hundred' berarti seratus."),
  b("Arti kata 'Monday' dalam bahasa Indonesia adalah?", "Senin", "'Monday' adalah nama hari Senin."),
  b("Arti kata 'Sunday' dalam bahasa Indonesia adalah?", "Minggu", "'Sunday' adalah nama hari Minggu."),
  b("Arti kata 'today' dalam bahasa Indonesia adalah?", "hari ini", "'Today' berarti hari ini."),
  b("Arti kata 'tomorrow' dalam bahasa Indonesia adalah?", "besok", "'Tomorrow' berarti besok."),
  b("Arti kata 'yesterday' dalam bahasa Indonesia adalah?", "kemarin", "'Yesterday' berarti kemarin."),
  b("Arti kata 'morning' dalam bahasa Indonesia adalah?", "pagi", "'Morning' berarti pagi."),
  b("Arti kata 'night' dalam bahasa Indonesia adalah?", "malam", "'Night' berarti malam."),
  b("Bahasa Inggris dari kata 'jam' adalah?", "clock", "'Clock' berarti jam dinding, sedangkan 'watch' berarti jam tangan."),
  b("Bahasa Inggris dari kata 'sekarang' adalah?", "now", "'Now' berarti sekarang."),
  b("Bahasa Inggris dari kata 'bulan' (penanggalan) adalah?", "month", "'Month' berarti bulan dalam penanggalan."),
];

// ============================================================
// BAHASA DAERAH KELAS 5 — KATA KERJA
// ============================================================

const BD5: readonly Butir[] = [
  b("Kata 'mlaku' dalam bahasa Jawa berarti?", "berjalan", "'Mlaku' berarti berjalan, dan termasuk kata ngoko."),
  b("Kata 'mlayu' dalam bahasa Jawa berarti?", "berlari", "'Mlayu' berarti berlari, dan termasuk kata ngoko."),
  b("Kata 'sinau' dalam bahasa Jawa berarti?", "belajar", "'Sinau' berarti belajar, dan termasuk kata ngoko."),
  b("Kata 'maca' dalam bahasa Jawa berarti?", "membaca", "'Maca' berarti membaca, dan termasuk kata ngoko."),
  b("Kata 'nulis' dalam bahasa Jawa berarti?", "menulis", "'Nulis' berarti menulis, dan termasuk kata ngoko."),
  b("Kata 'ngrungokake' dalam bahasa Jawa berarti?", "mendengarkan", "'Ngrungokake' berarti mendengarkan."),
  b("Kata 'ndelok' dalam bahasa Jawa berarti?", "melihat", "'Ndelok' berarti melihat, dan termasuk kata ngoko."),
  b("Kata 'tuku' dalam bahasa Jawa berarti?", "membeli", "'Tuku' berarti membeli, dan termasuk kata ngoko."),
  b("Kata 'adol' dalam bahasa Jawa berarti?", "menjual", "'Adol' berarti menjual, dan termasuk kata ngoko."),
  b("Kata 'ngrewangi' dalam bahasa Jawa berarti?", "membantu", "'Ngrewangi' berarti membantu pekerjaan orang lain."),
  b("Kata 'resik' dalam bahasa Jawa berarti?", "bersih", "'Resik' berarti bersih."),
  b("Kata 'reged' dalam bahasa Jawa berarti?", "kotor", "'Reged' berarti kotor, dan merupakan lawan kata 'resik'."),
  b("Kata 'enak' dalam bahasa Jawa berarti?", "enak atau lezat", "'Enak' berarti enak, biasanya dipakai untuk makanan."),
  b("Kata 'larang' dalam bahasa Jawa berarti?", "mahal", "'Larang' berarti mahal, dan lawan katanya 'murah'."),
  b("Kata 'murah' dalam bahasa Jawa berarti?", "murah", "Kata 'murah' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
  b("Kata 'cepet' dalam bahasa Jawa berarti?", "cepat", "'Cepet' berarti cepat, dan lawan katanya 'alon' (lambat)."),
];

// ============================================================
// BAHASA DAERAH KELAS 6 — KATA BENDA DAN ALAM
// ============================================================

const BD6: readonly Butir[] = [
  b("Kata 'wit' dalam bahasa Jawa berarti?", "pohon", "'Wit' berarti pohon, dan termasuk kata ngoko."),
  b("Kata 'godhong' dalam bahasa Jawa berarti?", "daun", "'Godhong' berarti daun, dan termasuk kata ngoko."),
  b("Kata 'kembang' dalam bahasa Jawa berarti?", "bunga", "'Kembang' berarti bunga, dan termasuk kata ngoko."),
  b("Kata 'watu' dalam bahasa Jawa berarti?", "batu", "'Watu' berarti batu, dan termasuk kata ngoko."),
  b("Kata 'lemah' dalam bahasa Jawa berarti?", "tanah", "'Lemah' berarti tanah, dan termasuk kata ngoko."),
  b("Kata 'geni' dalam bahasa Jawa berarti?", "api", "'Geni' berarti api, dan termasuk kata ngoko."),
  b("Kata 'angin' dalam bahasa Jawa berarti?", "angin", "Kata 'angin' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
  b("Kata 'udan' dalam bahasa Jawa berarti?", "hujan", "'Udan' berarti hujan, dan termasuk kata ngoko."),
  b("Kata 'awan' dalam bahasa Jawa berarti?", "awan", "Kata 'awan' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
  b("Kata 'segara' dalam bahasa Jawa berarti?", "laut", "'Segara' berarti laut, dan termasuk kata krama."),
  b("Kata 'gunung' dalam bahasa Jawa berarti?", "gunung", "Kata 'gunung' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
  b("Kata 'kewan' dalam bahasa Jawa berarti?", "hewan", "'Kewan' berarti hewan atau binatang."),
  b("Kata 'manuk' dalam bahasa Jawa berarti?", "burung", "'Manuk' berarti burung, dan termasuk kata ngoko."),
  b("Kata 'iwak' dalam bahasa Jawa berarti?", "ikan", "'Iwak' berarti ikan, dan termasuk kata ngoko."),
  b("Kata 'kucing' dalam bahasa Jawa berarti?", "kucing", "Kata 'kucing' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
  b("Kata 'sapi' dalam bahasa Jawa berarti?", "sapi", "Kata 'sapi' dipakai sama dalam bahasa Jawa dan bahasa Indonesia."),
];

// ============================================================
// BAHASA DAERAH KELAS 8 — AKSARA DAN UNGKAPAN
// ============================================================

const BD8: readonly Butir[] = [
  b("Jumlah aksara dasar (nglegena) dalam aksara Jawa adalah?", "20 aksara", "Aksara Jawa memiliki dua puluh aksara dasar yang disebut aksara nglegena."),
  b("Aksara Jawa yang dibaca 'ha' adalah aksara?", "aksara pertama", "Aksara 'ha' (ꦲ) adalah aksara pertama dalam urutan aksara Jawa."),
  b("Tanda dalam aksara Jawa yang berfungsi mematikan vokal disebut?", "sandhangan", "Sandhangan adalah tanda yang mengubah atau mematikan bunyi vokal aksara."),
  b("Sandhangan 'pangkon' dalam aksara Jawa berfungsi?", "mematikan vokal aksara", "Pangkon membuat aksara berakhir tanpa vokal, seperti pada bunyi konsonan mati."),
  b("Ungkapan Jawa 'aja dumeh' berarti?", "jangan sombong karena merasa lebih", "'Aja dumeh' mengingatkan agar tidak menyombongkan kelebihan yang dimiliki."),
  b("Ungkapan Jawa 'sapa temen bakal tinemu' berarti?", "siapa yang bersungguh-sungguh akan berhasil", "Ungkapan itu mendorong ketekunan, karena usaha sungguh-sungguh akan membuahkan hasil."),
  b("Ungkapan Jawa 'mikul dhuwur mendhem jero' berarti?", "menjunjung tinggi nama baik orang tua", "Ungkapan itu mengajarkan agar kebaikan orang tua dijunjung dan keburukannya tidak dibuka."),
  b("Ungkapan Jawa 'rukun agawe santosa' berarti?", "kerukunan mendatangkan kekuatan", "Ungkapan itu menegaskan bahwa hidup rukun membuat masyarakat kuat."),
  b("Ungkapan Jawa 'gemi, nastiti, ngati-ati' berarti?", "hemat, cermat, dan berhati-hati", "Ungkapan itu mengajarkan hidup hemat, teliti, dan berhati-hati dalam bertindak."),
  b("Ungkapan Jawa 'jer basuki mawa beya' berarti?", "keberhasilan memerlukan pengorbanan", "Ungkapan itu mengingatkan bahwa usaha untuk berhasil selalu memerlukan biaya atau pengorbanan."),
  b("Ungkapan Jawa 'crah agawe bubrah' berarti?", "perpecahan mendatangkan kerusakan", "Ungkapan itu mengingatkan bahwa perselisihan akan merusak kebersamaan."),
  b("Ungkapan Jawa 'tepa selira' berarti?", "mengukur perasaan orang lain dengan perasaan sendiri", "'Tepa selira' mengajarkan agar kita memperlakukan orang lain seperti kita ingin diperlakukan."),
];

// ============================================================
// SENI BUDAYA KELAS 4 — LAGU DAN TARI DAERAH
// ============================================================

const SB4: readonly Butir[] = [
  b("Lagu 'Bungong Jeumpa' berasal dari daerah?", "Aceh", "'Bungong Jeumpa' adalah lagu daerah Aceh."),
  b("Lagu 'Ampar-Ampar Pisang' berasal dari daerah?", "Kalimantan Selatan", "'Ampar-Ampar Pisang' adalah lagu daerah Kalimantan Selatan."),
  b("Lagu 'Gundul-Gundul Pacul' berasal dari daerah?", "Jawa Tengah", "'Gundul-Gundul Pacul' adalah lagu daerah Jawa Tengah."),
  b("Lagu 'Rasa Sayange' berasal dari daerah?", "Maluku", "'Rasa Sayange' adalah lagu daerah Maluku."),
  b("Lagu 'Apuse' berasal dari daerah?", "Papua", "'Apuse' adalah lagu daerah Papua."),
  b("Lagu 'Anak Kambing Saya' berasal dari daerah?", "Nusa Tenggara Timur", "'Anak Kambing Saya' adalah lagu daerah Nusa Tenggara Timur."),
  b("Tari Kecak berasal dari daerah?", "Bali", "Tari Kecak dibawakan puluhan penari sambil menyerukan 'cak'."),
  b("Tari Saman berasal dari daerah?", "Aceh", "Tari Saman dibawakan secara duduk berbaris dengan gerakan tangan yang cepat."),
  b("Tari Piring berasal dari daerah?", "Sumatra Barat", "Tari Piring dibawakan dengan membawa piring di telapak tangan."),
  b("Tari Jaipong berasal dari daerah?", "Jawa Barat", "Tari Jaipong adalah tarian daerah Jawa Barat dengan gerakan yang lincah."),
  b("Tari Pendet berasal dari daerah?", "Bali", "Tari Pendet adalah tarian penyambutan khas Bali."),
  b("Tari Reog berasal dari daerah?", "Ponorogo, Jawa Timur", "Tari Reog berasal dari Ponorogo dan memakai topeng kepala singa."),
  b("Tari yang dibawakan untuk menyambut tamu disebut tari?", "tari penyambutan", "Tari penyambutan dibawakan untuk menghormati tamu yang datang."),
  b("Musik yang mengiringi tarian disebut?", "musik pengiring", "Musik pengiring menjaga gerak penari tetap selaras dan menghidupkan suasana."),
];

// ============================================================
// SENI BUDAYA KELAS 6 — SENI MUSIK DASAR
// ============================================================

const SB6: readonly Butir[] = [
  b("Nada yang berjumlah tujuh dan tersusun berjenjang disebut?", "tangga nada diatonis", "Tangga nada diatonis terdiri atas tujuh nada dalam satu oktaf."),
  b("Tangga nada yang berjarak satu dan setengah disebut?", "tangga nada diatonis", "Tangga nada diatonis memakai jarak satu dan setengah secara tetap."),
  b("Tangga nada pentatonis terdiri atas?", "lima nada", "'Penta' berarti lima, sehingga tangga nada pentatonis memakai lima nada."),
  b("Alat musik yang sumber bunyinya berasal dari getaran udara disebut?", "aerofon", "Aerofon adalah alat musik tiup, seperti suling dan terompet."),
  b("Alat musik yang sumber bunyinya berasal dari getaran senar disebut?", "kordofon", "Kordofon adalah alat musik bersenar, seperti gitar dan kecapi."),
  b("Alat musik yang sumber bunyinya berasal dari badannya sendiri disebut?", "idiofon", "Idiofon adalah alat musik yang bunyinya berasal dari getaran badan alatnya, seperti angklung."),
  b("Tinggi rendahnya nada disebut?", "pitch (nada)", "Pitch adalah tinggi rendahnya nada, dan dibedakan menjadi nada tinggi dan nada rendah."),
  b("Lama atau pendeknya nada disebut?", "ritme (irama)", "Irama adalah panjang pendeknya nada yang mengatur alur lagu."),
  b("Keras lembutnya nada dalam lagu disebut?", "dinamika", "Dinamika mengatur keras lembutnya nada agar lagu tidak terdengar datar."),
  b("Cepat lambatnya lagu disebut?", "tempo", "Tempo mengatur kecepatan lagu, dan dituliskan di awal partitur."),
  b("Alat musik yang dimainkan dengan cara dipukul disebut?", "alat musik pukul", "Alat musik pukul dibunyikan dengan dipukul, seperti gendang dan gong."),
  b("Fungsi tempo dalam sebuah lagu adalah?", "mengatur kecepatan lagu", "Tempo menentukan cepat lambatnya lagu, sehingga suasana lagu dapat disampaikan dengan tepat."),
  b("Lagu yang dinyanyikan tanpa iringan alat musik disebut?", "acapella", "Acapella adalah menyanyi tanpa iringan alat musik, hanya dengan suara manusia."),
  b("Suara tinggi perempuan dewasa disebut?", "sopran", "Sopran adalah suara tertinggi, biasanya dimiliki penyanyi perempuan."),
];

// ============================================================
// SENI BUDAYA KELAS 7 — SENI TARI DAN PERTUNJUKAN
// ============================================================

const SB7: readonly Butir[] = [
  b("Gerak tari yang mengandung makna tertentu disebut?", "gerak maknawi", "Gerak maknawi menyampaikan maksud tertentu, berbeda dengan gerak murni yang hanya indah dipandang."),
  b("Gerak tari yang hanya mementingkan keindahan disebut?", "gerak murni", "Gerak murni tidak menyampaikan maksud tertentu, hanya mengutamakan keindahan."),
  b("Tempat pertunjukan tari yang beratap dan berpentas disebut?", "panggung", "Panggung adalah tempat pertunjukan dengan area pentas yang jelas."),
  b("Tata rias dan tata busana dalam tari berfungsi?", "memperkuat karakter tokoh yang dibawakan", "Tata rias dan busana membuat penonton langsung mengenali karakter yang sedang dibawakan."),
  b("Tata cahaya dalam pertunjukan tari berfungsi?", "membantu membangun suasana pertunjukan", "Tata cahaya mengarahkan perhatian penonton dan membangun suasana."),
  b("Tari yang dibawakan oleh satu orang penari disebut?", "tari tunggal", "Tari tunggal dibawakan seorang penari saja."),
  b("Tari yang dibawakan oleh dua orang penari disebut?", "tari berpasangan", "Tari berpasangan dibawakan dua penari yang gerakannya saling melengkapi."),
  b("Tari yang dibawakan lebih dari dua penari disebut?", "tari kelompok", "Tari kelompok dibawakan banyak penari dengan gerakan yang ditata bersama."),
  b("Unsur utama dalam tari adalah?", "gerak, irama, dan ekspresi", "Tari memerlukan gerak yang tertata, irama pengiring, dan ekspresi penari."),
  b("Tata panggung yang menggambarkan latar tempat kejadian disebut?", "dekorasi panggung", "Dekorasi panggung membantu penonton memahami di mana cerita berlangsung."),
  b("Busana tari yang menyesuaikan gerakan penari harus?", "tidak menghambat gerakan penari", "Busana yang menghambat membuat penari sulit bergerak dan pertunjukan menjadi tidak maksimal."),
  b("Peran penata tari dalam pertunjukan adalah?", "menyusun dan menata gerakan tari", "Penata tari menyusun rangkaian gerakan menjadi satu kesatuan pertunjukan."),
  b("Latihan yang paling penting bagi penari adalah?", "berlatih gerak secara berulang dan teratur", "Gerakan tari menuntut hafalan otot, sehingga perlu diulang secara teratur."),
  b("Fungsi iringan musik dalam tari adalah?", "menjaga penari tetap selaras dan menghidupkan suasana", "Iringan musik memberi patokan gerak sekaligus memperkuat suasana tarian."),
];

// ============================================================
// SENI BUDAYA KELAS 9 — SENI RUPA TERAPAN DAN PAMERAN
// ============================================================

const SB9: readonly Butir[] = [
  b("Karya seni rupa yang mengutamakan kegunaan sekaligus keindahan disebut karya?", "seni rupa terapan", "Seni rupa terapan dapat dipakai sehari-hari, berbeda dengan seni rupa murni yang hanya untuk dinikmati."),
  b("Karya seni rupa yang hanya untuk dinikmati keindahannya disebut karya?", "seni rupa murni", "Seni rupa murni tidak mengutamakan kegunaan, melainkan keindahannya."),
  b("Kegiatan memperlihatkan karya seni kepada orang banyak disebut?", "pameran", "Pameran adalah kegiatan memperlihatkan karya agar dapat dinikmati orang lain."),
  b("Orang yang mengatur jalannya pameran disebut?", "panitia pameran", "Panitia pameran menyiapkan tempat, karya, dan acara pameran."),
  b("Tulisan yang menjelaskan karya dalam pameran disebut?", "katalog", "Katalog memuat keterangan karya, sehingga pengunjung dapat memahaminya."),
  b("Seni rupa terapan yang dibuat dari tanah liat dan dibakar disebut?", "keramik", "Keramik dibuat dari tanah liat yang dibentuk lalu dibakar hingga keras."),
  b("Teknik membentuk karya dari bahan yang dipijit dengan tangan disebut?", "teknik pijit", "Teknik pijit membentuk bahan dengan tekanan jari tangan."),
  b("Teknik membuat karya dengan menuangkan cairan logam ke dalam cetakan disebut?", "teknik cetak tuang", "Teknik cetak tuang memakai cetakan, dan cairan logamnya dituang lalu dibiarkan mengeras."),
  b("Fungsi utama kemasan pada karya seni terapan adalah?", "melindungi dan memperindah produk", "Kemasan melindungi produk sekaligus membuatnya lebih menarik."),
  b("Unsur yang paling menentukan kesan pertama sebuah karya seni rupa adalah?", "warna", "Warna paling cepat menarik perhatian, sehingga menentukan kesan pertama."),
  b("Karya seni yang dibuat dengan menyusun potongan bahan kecil menjadi gambar disebut?", "mozaik", "Mozaik menyusun potongan kecil bahan menjadi satu gambar utuh."),
  b("Karya seni yang dibuat dengan menempel potongan kertas pada bidang disebut?", "kolase", "Kolase dibuat dengan menempel bahan pada bidang datar."),
  b("Langkah pertama dalam membuat karya seni rupa adalah?", "menentukan ide atau gagasan", "Tanpa gagasan, karya tidak akan memiliki arah dan tujuan."),
  b("Hal yang harus diperhatikan saat menyajikan karya seni adalah?", "kerapian dan kebersihan penyajiannya", "Penyajian yang rapi membuat karya tampak lebih baik dan dihargai penontonnya."),
];

// ============================================================
// PJOK KELAS 5 — ATLETIK DASAR
// ============================================================

const PJOK5: readonly Butir[] = [
  b("Nomor lari jarak pendek dalam atletik adalah?", "100 meter", "Lari 100 meter termasuk jarak pendek dan menuntut kecepatan tinggi."),
  b("Nomor lari jarak menengah dalam atletik adalah?", "800 meter", "Lari 800 meter termasuk jarak menengah."),
  b("Nomor lari jarak jauh dalam atletik adalah?", "5000 meter", "Lari 5000 meter termasuk jarak jauh dan menuntut daya tahan."),
  b("Start yang dipakai pada lari jarak pendek adalah?", "start jongkok", "Lari jarak pendek memakai start jongkok untuk mendapat dorongan awal yang kuat."),
  b("Start yang dipakai pada lari jarak jauh adalah?", "start berdiri", "Lari jarak jauh memakai start berdiri karena kecepatan awal tidak sepenting daya tahan."),
  b("Aba-aba dalam lari jarak pendek yang menandakan pelari boleh berlari adalah?", "ya!", "Setelah aba-aba 'siap' dan tembakan pistol, pelari baru boleh berlari."),
  b("Gerakan yang dilakukan setelah kaki menolak pada lompat jauh disebut?", "gerakan melayang di udara", "Setelah menolak, pelari melayang di udara sebelum mendarat."),
  b("Bagian tubuh yang pertama menyentuh tanah pada lompat jauh adalah?", "kedua kaki", "Pendaratan lompat jauh dilakukan dengan kedua kaki agar tidak cedera."),
  b("Gaya lompat jauh yang paling sederhana adalah?", "gaya jongkok", "Gaya jongkok adalah gaya lompat jauh yang paling sederhana untuk dipelajari."),
  b("Nomor atletik yang menggunakan alat berupa lembing disebut?", "lempar lembing", "Lempar lembing adalah nomor lempar dalam atletik."),
  b("Nomor atletik yang menggunakan alat berupa peluru disebut?", "tolak peluru", "Tolak peluru dilakukan dengan menolak bola besi dari bahu, bukan melemparnya."),
  b("Manfaat pemanasan sebelum lari jarak pendek adalah?", "mencegah cedera otot", "Otot yang dipanaskan lebih lentur, sehingga tidak mudah cedera saat berlari cepat."),
  b("Sikap tubuh yang benar saat berlari adalah?", "badan sedikit condong ke depan", "Badan yang sedikit condong ke depan membantu pelari bergerak lebih efisien."),
  b("Yang diukur dalam lompat jauh adalah?", "jarak lompatan terjauh", "Lompatan terjauh dari titik tolakan sampai titik pendaratan yang diukur."),
];

// ============================================================
// PJOK KELAS 6 — SENAM DAN KESEHATAN
// ============================================================

const PJOK6: readonly Butir[] = [
  b("Gerakan senam yang dilakukan dengan bertumpu pada tangan dan kaki disebut?", "kayang", "Kayang adalah gerakan senam lantai dengan bertumpu pada tangan dan kaki secara terbalik."),
  b("Gerakan berguling ke depan dalam senam lantai disebut?", "roll depan", "Roll depan adalah berguling ke depan dengan tengkuk sebagai tumpuan awal."),
  b("Gerakan berguling ke belakang dalam senam lantai disebut?", "roll belakang", "Roll belakang dilakukan dengan berguling ke arah belakang."),
  b("Gerakan berdiri dengan bertumpu pada kedua tangan disebut?", "berdiri dengan tangan (handstand)", "Handstand adalah berdiri terbalik dengan bertumpu pada kedua tangan."),
  b("Gerakan keseimbangan dengan satu kaki ke depan disebut?", "sikap kapal terbang", "Sikap kapal terbang melatih keseimbangan dengan satu kaki sebagai tumpuan."),
  b("Alas yang dipakai untuk senam lantai adalah?", "matras", "Matras dipakai agar tubuh tidak cedera saat berguling atau mendarat."),
  b("Manfaat senam lantai bagi tubuh adalah?", "melatih kelenturan dan keseimbangan", "Senam lantai melatih kelenturan, kekuatan, dan keseimbangan sekaligus."),
  b("Penyakit yang ditularkan oleh nyamuk demam berdarah adalah?", "demam berdarah", "Demam berdarah ditularkan nyamuk Aedes aegypti yang berkembang biak di air bersih tergenang."),
  b("Cara mencegah demam berdarah adalah?", "menguras dan menutup tempat penampungan air", "Nyamuk demam berdarah berkembang biak di air tergenang, sehingga tempat air harus dikuras dan ditutup."),
  b("Zat berbahaya dalam rokok yang menyebabkan ketagihan adalah?", "nikotin", "Nikotin membuat perokok ketagihan, dan itulah sebabnya sulit berhenti merokok."),
  b("Bahaya merokok bagi kesehatan paru adalah?", "merusak jaringan paru-paru", "Asap rokok merusak jaringan paru dan meningkatkan risiko penyakit pernapasan."),
  b("Cara menjaga kesehatan gigi adalah?", "menyikat gigi dua kali sehari", "Menyikat gigi dua kali sehari mencegah penumpukan plak dan gigi berlubang."),
  b("Manfaat mencuci tangan dengan sabun adalah?", "membunuh kuman penyebab penyakit", "Sabun mengangkat kuman dari tangan, sehingga tidak masuk ke tubuh bersama makanan."),
  b("Kebiasaan yang dapat menularkan penyakit adalah?", "berbagi alat makan dengan orang sakit", "Alat makan dapat memindahkan kuman dari orang sakit kepada orang lain."),
];

// ============================================================
// PJOK KELAS 8 — KEBUGARAN DAN AKTIVITAS RITMIK
// ============================================================

const PJOK8: readonly Butir[] = [
  b("Latihan yang paling tepat untuk melatih kekuatan otot punggung adalah?", "back up", "Back up melatih otot punggung dengan mengangkat dada dari posisi tengkurap."),
  b("Latihan yang paling tepat untuk melatih kekuatan otot kaki adalah?", "squat", "Squat melatih otot kaki dan paha dengan menekuk dan meluruskan lutut."),
  b("Latihan mengangkat tubuh dengan bantuan palang disebut?", "pull up", "Pull up melatih otot lengan dan punggung dengan mengangkat tubuh ke atas palang."),
  b("Latihan kecepatan bereaksi terhadap rangsang disebut?", "latihan reaksi", "Latihan reaksi melatih kecepatan tubuh menanggapi rangsang, seperti bunyi atau sentuhan."),
  b("Aktivitas ritmik adalah aktivitas gerak yang diiringi?", "musik atau irama", "Aktivitas ritmik menyelaraskan gerak tubuh dengan irama pengiringnya."),
  b("Gerakan senam irama yang dilakukan dengan alat berupa simpai disebut?", "senam irama dengan simpai", "Simpai adalah alat berbentuk lingkaran yang dipakai dalam senam irama."),
  b("Alat yang biasa dipakai dalam senam irama adalah?", "pita, simpai, dan gada", "Senam irama memakai alat seperti pita, simpai, dan gada agar gerakannya lebih menarik."),
  b("Manfaat senam irama bagi tubuh adalah?", "melatih kelenturan dan koordinasi gerak", "Senam irama menuntut tubuh bergerak selaras dengan irama, sehingga melatih koordinasi."),
  b("Yang dimaksud daya tahan otot adalah?", "kemampuan otot bekerja dalam waktu lama", "Daya tahan otot membuat otot mampu bekerja berulang tanpa cepat lelah."),
  b("Yang dimaksud kelincahan adalah?", "kemampuan mengubah arah gerak dengan cepat", "Kelincahan membuat tubuh dapat berpindah arah secara cepat dan tepat."),
  b("Prinsip utama latihan kebugaran adalah?", "latihan dilakukan secara teratur dan bertahap", "Latihan yang teratur dan bertambah bebannya secara bertahap memberi hasil tanpa cedera."),
  b("Bahaya latihan berlebihan tanpa istirahat adalah?", "otot cedera dan tubuh kelelahan", "Tubuh memerlukan waktu pemulihan, sehingga latihan berlebihan justru merugikan."),
  b("Zat gizi yang membantu mempercepat pemulihan otot setelah latihan adalah?", "protein", "Protein memperbaiki jaringan otot yang lelah setelah berlatih."),
  b("Cairan yang paling tepat dikonsumsi setelah berolahraga adalah?", "air putih", "Air putih menggantikan cairan tubuh yang hilang melalui keringat."),
];

// ============================================================
// PJOK KELAS 9 — KESEHATAN DAN PERGAULAN SEHAT
// ============================================================

const PJOK9: readonly Butir[] = [
  b("Penyakit yang menyerang sistem kekebalan tubuh dan disebabkan virus HIV disebut?", "AIDS", "AIDS disebabkan virus HIV yang merusak sistem kekebalan tubuh."),
  b("Cara penularan HIV yang paling utama adalah?", "melalui darah dan hubungan yang tidak sehat", "HIV menular melalui darah, cairan tubuh, dan jarum suntik yang dipakai bergantian."),
  b("Sikap yang tepat terhadap orang dengan HIV adalah?", "tetap bersikap baik dan tidak menjauhinya", "HIV tidak menular melalui sentuhan atau pergaulan sehari-hari, sehingga penderitanya tidak perlu dijauhi."),
  b("Zat yang dapat menimbulkan ketergantungan dan merusak saraf disebut?", "narkoba", "Narkoba merusak saraf dan menimbulkan ketergantungan yang sangat sulit dilepaskan."),
  b("Cara menghindari narkoba adalah?", "menolak tawaran dan memilih pergaulan yang sehat", "Menolak dengan tegas dan memilih teman yang baik adalah cara paling ampuh menghindari narkoba."),
  b("Minuman keras bagi pelajar hukumnya?", "dilarang", "Minuman keras dilarang karena merusak kesehatan dan dapat mendorong perbuatan yang melanggar hukum."),
  b("Pergaulan sehat ditandai oleh?", "kegiatan yang positif dan saling mendukung", "Pergaulan sehat mendorong setiap anggotanya melakukan hal yang bermanfaat."),
  b("Dampak negatif pergaulan yang tidak sehat adalah?", "terjerumus pada kebiasaan yang merugikan", "Pergaulan yang buruk dapat membawa seseorang pada kebiasaan yang merusak masa depannya."),
  b("Manfaat mengikuti kegiatan ekstrakurikuler adalah?", "menyalurkan bakat dan mengisi waktu dengan hal positif", "Ekstrakurikuler memberi tempat menyalurkan energi dan bakat ke arah yang bermanfaat."),
  b("Cara menjaga kesehatan mental bagi pelajar adalah?", "mengelola waktu dan berbagi cerita dengan orang yang dipercaya", "Waktu yang terkelola dan dukungan orang terdekat mencegah tekanan menumpuk."),
  b("Yang dimaksud kesehatan reproduksi adalah?", "keadaan sehat menyangkut alat reproduksi", "Kesehatan reproduksi menyangkut kebersihan dan kesehatan organ reproduksi."),
  b("Cara menjaga kebersihan diri pada masa pubertas adalah?", "mandi teratur dan mengganti pakaian setiap hari", "Pada masa pubertas tubuh lebih banyak berkeringat, sehingga kebersihan diri harus lebih dijaga."),
  b("Penyakit menular yang dapat dicegah dengan imunisasi adalah?", "campak", "Campak dapat dicegah melalui imunisasi yang diberikan sejak bayi."),
  b("Langkah pertama menolong luka bakar ringan adalah?", "mendinginkan luka dengan air mengalir", "Air mengalir mendinginkan luka dan mengurangi rasa sakit serta kerusakan jaringan."),
];

// ============================================================
// BAHASA DAERAH KELAS 9 — KAWIH DAN SISINDIRAN
// ============================================================

const BD9: readonly Butir[] = [
  b("Kawih dalam sastra Sunda berarti?", "nyanyian atau lagu daerah", "Kawih adalah nyanyian daerah Sunda yang syairnya memuat nasihat atau cerita."),
  b("Sisindiran dalam sastra Sunda adalah?", "pantun", "Sisindiran adalah pantun Sunda yang terdiri atas sampiran dan isi."),
  b("Jumlah baris dalam satu sisindiran adalah?", "4 baris", "Sisindiran terdiri atas empat baris, dua baris sampiran dan dua baris isi."),
  b("Bagian sisindiran yang memuat maksud sebenarnya disebut?", "isi (eusi)", "Dua baris terakhir sisindiran memuat maksud yang sebenarnya ingin disampaikan."),
  b("Bagian sisindiran yang menjadi pengantar disebut?", "sampiran (cangkang)", "Dua baris pertama sisindiran berfungsi sebagai pengantar, bukan maksud sebenarnya."),
  b("Tembang dalam sastra Jawa yang berasal dari tradisi lisan disebut?", "tembang", "Tembang adalah nyanyian tradisional Jawa yang syairnya terikat aturan guru gatra, guru wilangan, dan guru lagu."),
  b("Aturan jumlah baris dalam tembang disebut?", "guru gatra", "Guru gatra mengatur berapa baris yang harus ada pada setiap bait tembang."),
  b("Aturan jumlah suku kata dalam tembang disebut?", "guru wilangan", "Guru wilangan mengatur jumlah suku kata pada setiap baris tembang."),
  b("Aturan bunyi vokal akhir baris tembang disebut?", "guru lagu", "Guru lagu mengatur bunyi vokal pada akhir setiap baris tembang."),
  b("Tembang Jawa yang berisi nasihat dan biasanya dinyanyikan orang tua disebut?", "tembang macapat", "Tembang macapat berisi nasihat dan biasanya dinyanyikan sebagai pengantar tidur atau pengajaran."),
  b("Parikan dalam sastra Jawa adalah?", "pantun", "Parikan adalah pantun Jawa yang terdiri atas sampiran dan isi."),
  b("Wangsalan dalam sastra Jawa adalah?", "teka-teki yang jawabannya tersirat", "Wangsalan memuat teka-teki yang jawabannya harus ditebak dari petunjuk di dalamnya."),
  b("Fungsi utama kawih dan tembang dalam masyarakat adalah?", "menyampaikan nasihat melalui nyanyian", "Nasihat yang disampaikan melalui nyanyian lebih mudah diterima dan diingat."),
  b("Cara melestarikan kawih dan tembang daerah adalah?", "mempelajari dan menampilkannya", "Kawih dan tembang tetap hidup bila dipelajari dan ditampilkan, bukan hanya dicatat."),
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const MAPEL_LAIN_LANJUTAN_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng4-kosakata",
    grade: 4,
    objectiveId: "eng-4-kosakata-dasar",
    count: ENG4.length,
    daftar: ENG4,
    prompt: (b) => b.tanya,
    pembuka: "Bahasa Inggris dimulai dari kosakata yang paling dekat dengan kehidupan sehari-hari.",
    hint: "Ingat arti katanya, atau ingat benda yang ditunjuknya.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng5-tubuh",
    grade: 5,
    objectiveId: "eng-5-anggota-tubuh",
    count: ENG5.length,
    daftar: ENG5,
    prompt: (b) => b.tanya,
    pembuka: "Nama anggota tubuh dan kegiatan sehari-hari dalam bahasa Inggris.",
    hint: "Ingat bagian tubuh yang ditunjuk atau kegiatan yang dimaksud.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-inggris",
    id: "eng6-angka-waktu",
    grade: 6,
    objectiveId: "eng-6-angka-waktu",
    count: ENG6.length,
    daftar: ENG6,
    prompt: (b) => b.tanya,
    pembuka: "Angka, hari, dan keterangan waktu dalam bahasa Inggris.",
    hint: "Ingat angkanya, atau ingat kapan waktu yang disebutkan.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd5-kata-kerja",
    grade: 5,
    objectiveId: "bd-5-kata-kerja-daerah",
    count: BD5.length,
    daftar: BD5,
    prompt: (b) => b.tanya,
    pembuka: "Kata kerja dalam bahasa daerah menyatakan kegiatan sehari-hari.",
    hint: "Ingat kegiatan yang dimaksud kata itu.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd6-kata-benda",
    grade: 6,
    objectiveId: "bd-6-kata-benda-daerah",
    count: BD6.length,
    daftar: BD6,
    prompt: (b) => b.tanya,
    pembuka: "Kata benda dalam bahasa daerah banyak berkaitan dengan alam.",
    hint: "Ingat benda atau bagian alam yang dimaksud.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd8-aksara-ungkapan",
    grade: 8,
    objectiveId: "bd-8-aksara-ungkapan",
    count: BD8.length,
    daftar: BD8,
    prompt: (b) => b.tanya,
    pembuka: "Bahasa daerah menyimpan aksara dan ungkapan yang sarat nasihat.",
    hint: "Ingat makna ungkapannya, bukan hanya bunyinya.",
  }),
  keluargaDariDaftar({
    subjectId: "bahasa-daerah",
    id: "bd9-kawih",
    grade: 9,
    objectiveId: "bd-9-kawih-sisindiran",
    count: BD9.length,
    daftar: BD9,
    prompt: (b) => b.tanya,
    pembuka: "Sastra daerah menyampaikan nasihat melalui nyanyian dan pantun.",
    hint: "Ingat istilah sastranya dan apa fungsinya.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb4-lagu-tari",
    grade: 4,
    objectiveId: "sb-4-lagu-tari-daerah",
    count: SB4.length,
    daftar: SB4,
    prompt: (b) => b.tanya,
    pembuka: "Setiap daerah memiliki lagu dan tarian khasnya.",
    hint: "Ingat daerah asal lagu atau tarian yang disebutkan.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb6-musik-dasar",
    grade: 6,
    objectiveId: "sb-6-musik-dasar",
    count: SB6.length,
    daftar: SB6,
    prompt: (b) => b.tanya,
    pembuka: "Musik dibangun dari nada, irama, dan dinamika.",
    hint: "Ingat istilah musiknya dan apa yang diatur olehnya.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb7-tari-pertunjukan",
    grade: 7,
    objectiveId: "sb-7-tari-pertunjukan",
    count: SB7.length,
    daftar: SB7,
    prompt: (b) => b.tanya,
    pembuka: "Pertunjukan tari melibatkan gerak, iringan, dan penataan panggung.",
    hint: "Ingat peran setiap unsur dalam pertunjukan.",
  }),
  keluargaDariDaftar({
    subjectId: "seni-budaya",
    id: "sb9-rupa-terapan",
    grade: 9,
    objectiveId: "sb-9-rupa-terapan",
    count: SB9.length,
    daftar: SB9,
    prompt: (b) => b.tanya,
    pembuka: "Seni rupa terapan mengutamakan kegunaan sekaligus keindahan.",
    hint: "Bedakan karya yang dipakai sehari-hari dari yang hanya dinikmati.",
  }),
  keluargaDariDaftar({
    subjectId: "pjok",
    id: "pjok5-atletik",
    grade: 5,
    objectiveId: "pjok-5-atletik",
    count: PJOK5.length,
    daftar: PJOK5,
    prompt: (b) => b.tanya,
    pembuka: "Atletik meliputi nomor jalan, lari, lompat, dan lempar.",
    hint: "Ingat nomor atletiknya dan teknik dasarnya.",
  }),
  keluargaDariDaftar({
    subjectId: "pjok",
    id: "pjok6-senam-sehat",
    grade: 6,
    objectiveId: "pjok-6-senam-kesehatan",
    count: PJOK6.length,
    daftar: PJOK6,
    prompt: (b) => b.tanya,
    pembuka: "Senam dan kebiasaan sehat menjaga tubuh tetap bugar.",
    hint: "Ingat gerakan senamnya, atau kebiasaan sehat yang dimaksud.",
  }),
  keluargaDariDaftar({
    subjectId: "pjok",
    id: "pjok8-kebugaran-ritmik",
    grade: 8,
    objectiveId: "pjok-8-kebugaran-ritmik",
    count: PJOK8.length,
    daftar: PJOK8,
    prompt: (b) => b.tanya,
    pembuka: "Kebugaran dilatih secara teratur, bertahap, dan beragam.",
    hint: "Ingat bagian tubuh yang dilatih oleh gerakan itu.",
  }),
  keluargaDariDaftar({
    subjectId: "pjok",
    id: "pjok9-kesehatan",
    grade: 9,
    objectiveId: "pjok-9-kesehatan-pergaulan",
    count: PJOK9.length,
    daftar: PJOK9,
    prompt: (b) => b.tanya,
    pembuka: "Kesehatan menjaga diri dimulai dari pilihan pergaulan dan kebiasaan.",
    hint: "Pikirkan pilihan yang menjaga kesehatan, bukan yang merusaknya.",
  }),
];
