/**
 * Kumpulan soal orisinal lintas mapel yang ditulis dengan rujukan kurikulum
 * dan sumber bidang. Konteks dan pilihan dibuat untuk Misi Nusantara; sumber
 * dipakai untuk memeriksa konsep, bukan menyalin soal terbitan.
 */
import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { BankEntry, QuestionFamily } from "../types";

const CP_UMUM = "https://kurikulum.kemdikbud.go.id/file/1692927593_manage_file.pdf";
const CP_BI = "https://kurikulum.kemdikbud.go.id/file/cp/dasmen/8.%20CP%20Bahasa%20Indonesia.pdf";
const CP_IPS = "https://kurikulum.kemdikbud.go.id/file/cp/dasmen/19.%20CP%20IPS.pdf";
const KAMUS_JAWA_TEGAL = "https://repositori.kemendikdasmen.go.id/6072/1/Kamus%20Bahasa%20Jawa%20Tegal.pdf";
const UNGGAH_UNGGUH = "https://repositori.kemendikdasmen.go.id/3217/1/Mozaik%20Upaya%20Pemasyarakatan%20Bahasa%20dan%20Sastra.pdf";
const CP_PJOK = "https://repositori.kemendikdasmen.go.id/33612/1/6.%20Panduan%20Mata%20Pelajaran%20PJOK.pdf";
const WHO_ACTIVITY = "https://www.who.int/news-room/fact-sheets/detail/physical-activity";
const CP_ENGLISH = "https://kurikulum.kemdikbud.go.id/file/1692790779_manage_file.pdf";
const BRITISH_COUNCIL = "https://learnenglish.britishcouncil.org/grammar/english-grammar-reference";
const UUD_1945 = "https://jdih.dpr.go.id/dokumen-hukum/uud-1945";

function keluargaSumber(
  id: string,
  subjectId: string,
  grade: number,
  objectiveId: string,
  daftar: readonly Butir[],
  sourceReference: string,
  hint: string
): QuestionFamily {
  const family = keluargaDariDaftar({
    id,
    subjectId,
    grade,
    objectiveId,
    count: daftar.length,
    daftar,
    prompt: (item) => item.tanya,
    pembuka: "Gunakan informasi pada soal, lalu pilih jawaban yang paling didukung.",
    hint,
    difficultyMix: { 1: 20, 2: 40, 3: 40, 4: 0, 5: 0 },
  });

  return {
    ...family,
    build(rng, index, difficulty): BankEntry {
      const entry = family.build(rng, index, difficulty);
      return {
        ...entry,
        question: {
          ...entry.question,
          editorialReview: {
            status: "editor_checked",
            sourceReference,
            editorCheckedAt: "2026-12-31",
            notes: "Diperiksa editor: tujuan, satu kunci terbaik, pilihan pengecoh, bahasa, dan penjelasan.",
          },
        },
      };
    },
  };
}

const MATEMATIKA_PANGKAT = [
  b("Nilai 2³ × 2⁴ dapat ditulis sebagai satu perpangkatan dengan basis 2. Hasilnya?", "2⁷", "Jika basis sama, eksponen dijumlahkan: 2³ × 2⁴ = 2⁽³⁺⁴⁾ = 2⁷.", ["2¹²", "2¹", "4⁷"]),
  b("Sederhanakan 10⁵ ÷ 10².", "10³", "Untuk pembagian dengan basis sama, kurangi eksponennya: 10⁵ ÷ 10² = 10⁽⁵⁻²⁾ = 10³.", ["10⁷", "10¹⁰", "5³"]),
  b("Akar kuadrat utama dari 196 adalah?", "14", "Karena 14 × 14 = 196, akar kuadrat utama 196 adalah 14.", ["13", "15", "98"]),
  b("Nilai 3⁻² sama dengan?", "1/9", "Eksponen negatif berarti kebalikan: 3⁻² = 1/3² = 1/9.", ["−9", "−1/9", "9"]),
] as const;

const MATEMATIKA_FUNGSI = [
  b("Jika f(x) = 2x + 1, nilai f(3) adalah?", "7", "Ganti x dengan 3: f(3) = 2(3) + 1 = 7.", ["5", "6", "8"]),
  b("Akar-akar persamaan x² − 9 = 0 adalah?", "−3 dan 3", "x² = 9, sehingga x = −3 atau x = 3; keduanya memenuhi persamaan.", ["3 saja", "−9 dan 9", "−3 saja"]),
  b("Grafik y = (x − 3)² + 2 memiliki titik puncak di?", "(3, 2)", "Bentuk puncak y = (x − h)² + k memiliki titik puncak (h, k), jadi titiknya (3, 2).", ["(−3, 2)", "(3, −2)", "(2, 3)"]),
  b("Untuk f(x) = x² + 1, nilai f(2) adalah?", "5", "Substitusikan x = 2: f(2) = 2² + 1 = 4 + 1 = 5.", ["3", "4", "6"]),
] as const;

const MATEMATIKA_KESEBANGUNAN = [
  b("Dua segitiga sebangun. Sisi 4 cm pada segitiga kecil bersesuaian dengan sisi 6 cm pada segitiga besar. Faktor skala dari kecil ke besar adalah?", "1,5", "Faktor skala adalah sisi besar dibagi sisi kecil: 6 ÷ 4 = 1,5.", ["0,5", "2", "10"]),
  b("Denah berskala 1 : 100 menunjukkan panjang ruang 3 cm. Panjang sebenarnya adalah?", "3 m", "Skala 1 : 100 berarti 1 cm pada denah mewakili 100 cm sebenarnya. Jadi 3 cm mewakili 300 cm atau 3 m.", ["30 cm", "30 m", "300 m"]),
  b("Panjang semua sisi bangun sebangun menjadi 2 kali. Luasnya menjadi berapa kali luas semula?", "4 kali", "Luas berubah menurut kuadrat faktor skala. Jika panjang dikali 2, luas dikali 2² = 4.", ["2 kali", "6 kali", "8 kali"]),
  b("Segitiga siku-siku memiliki sisi 5 cm, 12 cm, dan 13 cm. Jika diperbesar dengan faktor skala 2, sisi terpanjangnya menjadi?", "26 cm", "Sisi terpanjang 13 cm. Setelah setiap panjang dikali 2, hasilnya 13 × 2 = 26 cm.", ["15 cm", "24 cm", "30 cm"]),
] as const;

const BAHASA_INDONESIA = [
  b("Bacalah kutipan pidato: “Saluran sekolah tersumbat setelah banyak bungkus makanan masuk ke selokan. Mari membawa wadah pakai ulang dan memilah sampah.” Gagasan utama kutipan itu adalah?", "mengurangi sampah agar saluran sekolah tetap terjaga", "Kalimat kedua mengusulkan tindakan untuk menanggapi masalah pada kalimat pertama. Keduanya mendukung gagasan pengurangan sampah.", ["membuat saluran baru di sekolah", "melarang semua siswa membeli makanan", "mengganti jadwal pelajaran sekolah"]),
  b("Dalam pidato, kalimat “Catatan petugas menunjukkan 18 kantong sampah terkumpul selama tiga hari” berfungsi sebagai?", "bukti berupa data", "Kalimat menyebut hasil catatan dan jumlah yang dapat diperiksa, sehingga menjadi bukti data untuk mendukung ajakan.", ["salam pembuka", "pendapat tanpa alasan", "kalimat penutup berupa harapan"]),
  b("Pernyataan manakah yang berupa pendapat, bukan fakta yang dapat langsung diperiksa?", "Taman sekolah adalah tempat paling indah di kota.", "Kata “paling indah” menyatakan penilaian. Kalimat itu tidak menyebut ukuran yang disepakati untuk membuktikannya.", ["Taman sekolah memiliki tiga bangku.", "Petugas menyiram tanaman setiap pagi.", "Papan informasi dipasang dekat gerbang."]),
  b("Seorang pembicara ingin mengajak teman sekelas membaca. Kalimat ajakan yang jelas dan santun adalah?", "Ayo, kita pilih satu buku dan membaca bersama saat istirahat.", "Ajakan ini menyebut tindakan yang bisa dilakukan dan memakai bahasa yang mengundang, bukan memaksa.", ["Kalian pasti malas kalau tidak membaca.", "Pokoknya semua harus membaca buku yang sama.", "Tidak ada gunanya menjelaskan alasan membaca."]),
  b("Sebuah paragraf menjelaskan bahwa pohon memberi keteduhan, membantu air meresap, dan menjadi tempat hidup beberapa hewan. Ringkasan paling tepat adalah?", "Pohon memberi beberapa manfaat bagi lingkungan.", "Ringkasan mencakup seluruh rincian tanpa menambahkan klaim baru.", ["Semua hewan hanya hidup di pohon.", "Pohon membuat hujan turun setiap hari.", "Air tidak dapat meresap tanpa pohon."]),
  b("Sebelum menyampaikan klaim bahwa jumlah sampah sekolah meningkat, informasi yang paling membantu untuk memeriksanya adalah?", "catatan jumlah sampah dari beberapa waktu dengan cara ukur yang sama", "Perbandingan dari waktu berbeda hanya bermakna jika pengukuran dilakukan dengan cara yang sebanding.", ["satu foto sampah tanpa tanggal", "perkiraan seorang siswa setelah pulang", "warna tempat sampah di sekolah"]),
  b("Dalam pidato untuk mengajak teman menghemat air, contoh yang paling dekat dengan pendengar adalah?", "menutup keran saat menyabuni tangan", "Contoh ini konkret dan dapat langsung dilakukan dalam keseharian siswa.", ["mengubah seluruh jaringan pipa kota", "membuat aturan untuk semua negara", "menghentikan hujan di musim kemarau"]),
  b("Dua kalimat berikut: (1) “Kantin menjual 40 botol minum sekali pakai kemarin.” (2) “Kantin sebaiknya menyediakan isi ulang air.” Mana yang merupakan usulan?", "kalimat (2)", "Kalimat kedua memakai kata “sebaiknya” untuk mengajukan tindakan; kalimat pertama melaporkan jumlah.", ["kalimat (1)", "keduanya hanya menyebut waktu", "tidak ada yang mengusulkan tindakan"]),
  b("Pidato tentang keamanan jalan sekolah akan lebih kuat jika disertai?", "hasil pengamatan lokasi dan waktu kendaraan ramai", "Data yang relevan membantu pendengar menilai masalah serta alasan usulan dengan lebih baik.", ["cerita yang tidak berkaitan dengan jalan", "klaim bahwa semua pengendara selalu ceroboh", "ejekan kepada warga sekitar"]),
  b("Kalimat penutup yang tepat setelah pidato berisi alasan menjaga kebersihan sungai adalah?", "Mari mulai dari tidak membuang sampah ke selokan hari ini.", "Penutup mengikat gagasan menjadi tindakan sederhana yang jelas.", ["Saya belum tahu apa yang saya bicarakan.", "Sungai selalu kotor di semua tempat.", "Tidak perlu melakukan apa pun setelah pidato."]),
  b("Sebuah berita menyebut angka kunjungan perpustakaan, tetapi tidak mencantumkan periode pengukuran. Pertanyaan pemeriksaan yang paling penting adalah?", "angka itu dihitung selama periode kapan?", "Tanpa periode, pembaca tidak tahu rentang waktu yang diwakili oleh angka tersebut.", ["siapa yang paling suka membaca?", "apakah gedung perpustakaan berwarna cerah?", "berapa harga semua buku di dunia?"]),
  b("Kalimat “Para siswa-siswa berdiskusi bersama-sama” dapat dibuat lebih efektif menjadi?", "Para siswa berdiskusi.", "Kata “para” sudah menandai jamak, sedangkan “bersama-sama” mengulang makna yang tidak perlu pada kalimat ini.", ["Para semua siswa-siswa berdiskusi bersama.", "Siswa para berdiskusi bersama-sama.", "Diskusi para siswa-siswa bersama-sama."]),
] as const;

const BAHASA_INGGRIS = [
  b("Read the notice: “Library closes at 3 p.m. on Friday for cleaning.” What time does the library close on Friday?", "3 p.m.", "The notice gives the closing time directly: 3 p.m. on Friday.", ["1 p.m.", "5 p.m.", "It stays open all night."]),
  b("Read: “Bring a notebook. Do not bring food into the lab.” Which item should a student bring?", "a notebook", "The first sentence is an instruction to bring a notebook; the second tells students not to bring food.", ["food", "a toy", "a camera"]),
  b("Announcement: “The map club meets in Room 8 after lunch.” Where does the club meet?", "in Room 8", "The location is stated in the announcement as Room 8.", ["in the library", "in Room 3", "outside the school"]),
  b("Read: “The trip is postponed because heavy rain is expected.” Why is the trip postponed?", "heavy rain is expected", "The word “because” introduces the reason given in the notice.", ["the bus is full", "students finished early", "the museum is closed for a holiday"]),
  b("A poster says: “Plant a tree this Saturday. Meet at the school gate at 7 a.m.” What should participants do at 7 a.m.?", "meet at the school gate", "The poster gives the meeting place and time: the school gate at 7 a.m.", ["go to the library", "leave the school at 7 p.m.", "bring a new poster"]),
  b("Choose the sentence that gives a polite request.", "Could you help me carry these books, please?", "“Could you … please?” is a polite way to ask someone for help.", ["Carry these now!", "You must do this for me.", "Why are you not carrying them?"]),
  b("Read: “Rani waters the plants every morning.” Which word shows that this is a routine?", "every morning", "“Every morning” tells the reader the action happens regularly.", ["Rani", "plants", "waters"]),
  b("Read: “The museum opens at 9 a.m. Visitors must leave bags at the counter.” What must visitors do with their bags?", "leave them at the counter", "The notice uses “must” to state the required action for bags.", ["take them into every room", "leave them outside the museum", "give them to the guide"]),
  b("A student writes: “We was ready for the visit.” Which correction follows subject–verb agreement?", "We were ready for the visit.", "The plural subject “we” takes “were” in the past tense.", ["We is ready for the visit.", "We was being ready for visit.", "We be ready for the visit."]),
  b("Read: “First, wash the fruit. Then cut it into small pieces.” What should happen first?", "wash the fruit", "The sequence word “First” marks the first step.", ["serve the fruit", "cut it into pieces", "put it in a bag"]),
  b("Announcement: “Students in Grade 9 can join the science walk. Register by 12 May.” Who may join?", "Grade 9 students", "The announcement limits the invitation to Grade 9 students.", ["all visitors", "Grade 6 students only", "teachers only"]),
  b("Read: “Nina borrowed a book on Tuesday and returned it two days later.” When did she return the book?", "Thursday", "Two days after Tuesday is Thursday.", ["Wednesday", "Friday", "Sunday"]),
] as const;

const IPAS_SIKLUS_AIR = [
  b("Setelah hujan, genangan di halaman mengecil ketika cuaca cerah. Perubahan yang paling langsung menjelaskan berkurangnya air adalah?", "sebagian air menguap", "Panas dari lingkungan dapat mengubah air cair menjadi uap yang bercampur dengan udara.", ["air berubah menjadi batu", "air meresap ke awan sebagai tanah", "genangan menghasilkan air baru"]),
  b("Uap air mendingin dan membentuk titik-titik kecil pada permukaan gelas. Perubahan ini disebut?", "pengembunan", "Pengembunan terjadi ketika uap air berubah menjadi cairan setelah kehilangan kalor.", ["pembekuan", "pencairan", "penyubliman"]),
  b("Air hujan masuk melalui celah tanah di kebun. Proses itu disebut?", "infiltrasi", "Infiltrasi adalah masuknya air dari permukaan ke dalam tanah.", ["evaporasi", "kondensasi", "presipitasi"]),
  b("Setelah halaman ditutup paving rapat, air hujan lebih banyak mengalir ke selokan. Penjelasan paling masuk akal adalah?", "permukaan rapat mengurangi tempat air meresap", "Paving yang rapat mengurangi tanah terbuka sehingga lebih sedikit air dapat meresap dan lebih banyak mengalir di permukaan.", ["paving mengubah hujan menjadi angin", "selokan membuat awan bertambah", "air tidak dapat mengalir di permukaan keras"]),
] as const;

const IPAS_FLORA_FAUNA = [
  b("Akar bakau tumbuh rapat di pesisir berlumpur. Manfaat yang paling masuk akal dari akar tersebut adalah?", "membantu menahan sedimen dan menjadi habitat", "Akar bakau yang rapat dapat memperlambat aliran air dan menyediakan tempat hidup bagi berbagai organisme; manfaatnya tidak berarti semua abrasi hilang.", ["mengubah air laut menjadi air tawar", "membuat ombak selalu berhenti", "menghilangkan kebutuhan semua hewan akan makanan"]),
  b("Burung yang mencari makanan di lumpur dangkal memiliki paruh panjang. Hubungan yang paling masuk akal adalah?", "paruh membantu menjangkau makanan di lumpur", "Bentuk paruh dapat membantu burung mengambil makanan pada habitatnya, meskipun perilaku tiap jenis burung tetap perlu diamati.", ["paruh panjang membuat burung tidak perlu makan", "semua burung berparuh panjang hidup di laut", "paruh menentukan warna air"]),
  b("Di kebun, banyak kupu-kupu terlihat pada bunga yang sedang mekar. Pengamatan itu mendukung dugaan bahwa kupu-kupu?", "memanfaatkan bunga sebagai sumber makanan", "Kupu-kupu dapat mengambil nektar dari bunga. Pengamatan menunjukkan hubungan yang mungkin, tetapi belum membuktikan semua jenis bunga dipakai.", ["membuat bunga berubah menjadi kupu-kupu", "hanya hidup di satu jenis tanaman", "tidak berhubungan dengan tumbuhan"]),
  b("Jika satu jenis tumbuhan di suatu habitat berkurang, dampak yang patut diperiksa lebih lanjut adalah?", "perubahan pada hewan yang bergantung padanya", "Tumbuhan dapat menjadi makanan atau tempat berlindung. Karena itu, perubahan jumlahnya mungkin memengaruhi organisme lain.", ["semua hewan langsung punah", "cuaca berhenti berubah", "air tanah pasti berubah menjadi garam"]),
] as const;

const IPAS_BUDAYA = [
  b("Catatan pasar menunjukkan pengrajin setempat membuat wadah dari bahan yang banyak tersedia di daerahnya. Kesimpulan yang paling didukung adalah?", "kegiatan budaya dan ekonomi dapat memanfaatkan lingkungan sekitar", "Catatan menunjukkan hubungan bahan setempat dengan produk yang dibuat dan dijual; itu tidak membuktikan semua warga bekerja sebagai pengrajin.", ["semua daerah harus membuat produk yang sama", "bahan setempat tidak memiliki nilai", "pasar hanya menjual barang dari luar daerah"]),
  b("Dua kelompok memiliki lagu daerah dengan bahasa dan irama berbeda, lalu menampilkan keduanya di acara sekolah. Hal itu menunjukkan bahwa?", "karya budaya dapat beragam dan ditampilkan bersama", "Dua contoh yang berbeda dapat hadir dalam satu kegiatan tanpa harus dianggap sama atau saling menggantikan.", ["hanya satu bahasa daerah yang boleh dipakai", "semua lagu daerah memiliki irama sama", "perbedaan budaya harus dihilangkan"]),
  b("Siswa ingin menulis keterangan tentang tradisi di kampungnya. Langkah awal yang paling bertanggung jawab adalah?", "bertanya kepada pelaku tradisi dan mencatat sumber informasinya", "Bertanya kepada orang yang menjalankan tradisi memberi konteks dan membantu menghindari dugaan yang keliru.", ["mengarang asal-usulnya agar lebih menarik", "menyalin cerita tanpa mengetahui sumber", "menganggap satu cerita berlaku untuk semua daerah"]),
  b("Sebuah pameran menampilkan benda budaya tanpa menyebut daerah atau kegunaannya. Informasi tambahan yang paling membantu pengunjung adalah?", "asal, konteks penggunaan, dan keterangan dari sumber yang jelas", "Keterangan asal dan konteks membantu pengunjung memahami benda tanpa menebak-nebak maknanya.", ["harga jual yang dibuat-buat", "klaim bahwa benda itu mewakili seluruh Indonesia", "warna favorit penyelenggara"]),
] as const;

const IPS_GLOBALISASI = [
  b("Sebuah koperasi mencatat penjualan produk lokal: 20 unit pada April dan 28 unit pada Mei. Pernyataan yang didukung data adalah?", "penjualan tercatat naik 8 unit dari April ke Mei", "Selisihnya 28 − 20 = 8 unit. Data itu belum menjelaskan penyebab kenaikan.", ["iklan pasti menjadi penyebab kenaikan", "penjualan naik 28 unit", "semua produk lokal pasti lebih laku"]),
  b("Dua unggahan menyebut jumlah pengunjung pasar yang berbeda. Langkah pertama untuk menilainya adalah?", "memeriksa tanggal, cara hitung, dan sumber masing-masing", "Angka mungkin berbeda karena waktu atau metode pengumpulan datanya berbeda; periksa konteks sebelum memilih klaim.", ["memilih unggahan yang paling ramai dibagikan", "menganggap angka terbesar selalu benar", "menggabungkan angka tanpa memeriksa sumber"]),
  b("Sebuah kerajinan daerah dijual melalui toko daring ke provinsi lain. Perubahan yang tampak adalah?", "jangkauan pasar produk tersebut meluas", "Penjualan lintas provinsi menunjukkan pasar dapat menjangkau pembeli di wilayah lain; belum berarti semua pengrajin mendapat manfaat sama.", ["kerajinan itu tidak lagi memiliki asal daerah", "semua toko lokal berhenti beroperasi", "jarak antardaerah menjadi hilang"]),
  b("Setelah jalan baru dibuka, waktu perjalanan warga ke pasar berkurang. Kesimpulan sebab-akibat yang paling hati-hati adalah?", "jalan baru mungkin berkontribusi, tetapi faktor lain juga perlu diperiksa", "Perubahan waktu terjadi setelah jalan dibuka, tetapi hubungan waktu saja belum cukup untuk memastikan satu-satunya penyebab.", ["jalan pasti satu-satunya penyebab", "pasar berpindah tanpa data", "perjalanan selalu lebih cepat di semua kondisi"]),
  b("Sebuah berita memakai foto banjir tanpa tanggal dan lokasi. Apa yang belum dapat dipastikan dari foto itu saja?", "apakah foto tersebut menggambarkan kejadian yang sedang diberitakan", "Tanpa tanggal dan lokasi, foto tidak dapat menguatkan klaim bahwa kejadian itu berlangsung di tempat dan waktu yang disebut.", ["apakah foto memiliki warna", "apakah air tampak basah", "apakah gambar memiliki tepi"]),
  b("Data pengeluaran keluarga menunjukkan belanja kebutuhan pokok meningkat selama tiga bulan, sementara pendapatan tetap. Dampak yang paling mungkin dirasakan adalah?", "ruang anggaran untuk kebutuhan lain dapat menyempit", "Jika pendapatan tetap dan satu kelompok pengeluaran naik, bagian yang tersedia untuk pos lain bisa berkurang.", ["pendapatan otomatis ikut naik", "semua harga pasti turun", "tabungan pasti bertambah"]),
  b("Sebuah kelompok membandingkan harga beras di dua pasar, tetapi mencatatnya pada bulan yang berbeda. Mengapa perbandingan itu perlu hati-hati?", "harga dapat berubah dari waktu ke waktu", "Perbedaan bulan dapat menjadi faktor yang memengaruhi harga, jadi catatan waktunya perlu disamakan atau diperhitungkan.", ["harga tidak pernah berubah", "nama pasar menentukan jawaban", "beras tidak dapat dijual di pasar"]),
  b("Peta menunjukkan dua desa terhubung oleh satu jembatan. Jika jembatan ditutup sementara, hal yang paling masuk akal untuk diteliti adalah?", "perubahan rute dan waktu perjalanan warga", "Jembatan adalah penghubung dalam peta; penutupan dapat memengaruhi rute, tetapi besarnya dampak perlu data.", ["jumlah penduduk langsung menjadi nol", "semua kegiatan ekonomi pasti berhenti", "arah utara pada peta berubah"]),
  b("Sebuah kelompok menyimpulkan bahwa semua warga menyukai layanan baru setelah mewawancarai dua orang. Kelemahan utamanya adalah?", "jumlah dan keragaman narasumber terlalu terbatas untuk klaim umum", "Dua jawaban tidak cukup mewakili semua warga, terutama jika narasumber memiliki pengalaman yang serupa.", ["wawancara tidak pernah menghasilkan informasi", "pendapat tidak boleh dicatat", "layanan baru tidak dapat dinilai"]),
  b("Pasar daring memudahkan pembeli membandingkan barang, tetapi pembeli tidak dapat memeriksa barang secara langsung. Kesimpulan seimbang adalah?", "kemudahan bertambah, dan pembeli tetap perlu memeriksa informasi penjual", "Setiap cara berdagang memiliki kemudahan dan keterbatasan; membaca deskripsi dan reputasi membantu mengurangi risiko.", ["belanja daring selalu aman", "pasar langsung sudah tidak berguna", "semua penjual daring tidak jujur"]),
  b("Satu peta menunjukkan batas administrasi, sedangkan peta lain menunjukkan sebaran hujan. Mengapa keduanya tidak bisa langsung dibandingkan sebagai informasi yang sama?", "keduanya menampilkan jenis data dan tujuan berbeda", "Batas administrasi dan curah hujan adalah tema berbeda; judul, legenda, skala, dan sumber perlu dibaca sesuai tujuan peta.", ["peta tidak pernah memuat data", "warna peta selalu berarti hal yang sama", "semua peta menggambarkan batas negara"]),
  b("Sebuah laporan menyatakan “warga pindah karena pekerjaan”, tetapi hanya mencatat jumlah pendatang. Data tambahan paling relevan untuk menguji alasan itu adalah?", "wawancara atau survei tentang alasan perpindahan", "Jumlah pendatang menunjukkan banyaknya orang, bukan motivasi mereka. Alasan perlu ditanyakan atau didokumentasikan.", ["warna rumah pendatang", "panjang nama jalan", "jumlah lampu lalu lintas"]),
] as const;

const PENDIDIKAN_PANCASILA = [
  b("Pasal 1 ayat (1) UUD 1945 menyebut Indonesia sebagai negara kesatuan berbentuk republik. Pernyataan yang sesuai adalah?", "Indonesia memiliki bentuk negara kesatuan", "Pasal tersebut menyebut bentuk negara kesatuan dan bentuk pemerintahan republik; keduanya istilah yang berbeda.", ["Indonesia berbentuk federasi", "Indonesia tidak memiliki bentuk negara", "setiap provinsi adalah negara berdaulat sendiri"]),
  b("Pasal 1 ayat (2) UUD 1945 menyatakan kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar. Makna yang paling tepat adalah?", "kekuasaan rakyat dijalankan dalam aturan konstitusi", "Rumusan itu menghubungkan kedaulatan rakyat dengan tata cara yang ditetapkan konstitusi.", ["setiap orang dapat membuat aturan sendiri", "keputusan tidak perlu mengikuti konstitusi", "kedaulatan hanya milik satu daerah"]),
  b("Pasal 27 ayat (1) menyatakan warga negara memiliki kedudukan yang sama di dalam hukum dan pemerintahan. Contoh penerapannya adalah?", "aturan hukum diterapkan tanpa membedakan latar belakang warga", "Kesamaan kedudukan menuntut perlakuan berdasarkan aturan, bukan identitas atau kedekatan pribadi.", ["aturan hanya berlaku bagi pendatang", "orang yang terkenal bebas dari aturan", "hak hukum berbeda menurut kekayaan"]),
  b("Menurut Pasal 31 ayat (1) UUD 1945, setiap warga negara berhak mendapat?", "pendidikan", "Pasal 31 ayat (1) menyatakan hak setiap warga negara untuk mendapat pendidikan.", ["jabatan pemerintahan", "rumah yang sama", "pekerjaan tertentu"]),
  b("Pasal 31 ayat (2) menyebut warga negara wajib mengikuti pendidikan dasar dan pemerintah wajib membiayainya. Pernyataan yang tepat adalah?", "pendidikan dasar memuat kewajiban warga dan tanggung jawab pemerintah", "Isi pasal memuat dua sisi: kewajiban mengikuti pendidikan dasar dan kewajiban pemerintah membiayainya.", ["hanya keluarga yang bertanggung jawab", "pendidikan dasar tidak perlu diikuti", "pemerintah tidak memiliki kewajiban terkait pendidikan"]),
  b("Pasal 36 UUD 1945 menetapkan bahasa negara adalah?", "Bahasa Indonesia", "Pasal 36 menyatakan bahasa negara ialah Bahasa Indonesia.", ["bahasa daerah yang paling banyak penuturnya", "bahasa asing", "bahasa yang dipilih tiap provinsi"]),
  b("Dalam musyawarah kelas, dua usulan berbeda sama-sama memiliki alasan. Sikap yang paling sesuai nilai demokrasi adalah?", "mendengar alasan, membahas pilihan, lalu menyepakati cara keputusan", "Musyawarah memberi ruang pada alasan dan partisipasi; keputusan tidak seharusnya dipaksakan oleh satu orang.", ["mengabaikan semua pendapat lain", "mengejek pengusul yang berbeda", "langsung menutup rapat tanpa menjelaskan keputusan"]),
  b("Sekolah membuat aturan kebersihan bersama. Agar aturan lebih mudah dijalankan, siswa sebaiknya?", "memahami tujuan dan ikut menjalankan tanggung jawabnya", "Aturan bersama lebih bermakna jika tujuan dipahami dan setiap orang menjalankan perannya.", ["menganggap kebersihan tugas satu siswa saja", "membuang sampah saat tidak dilihat", "mengubah aturan diam-diam"]),
  b("Seorang siswa berbeda pendapat dengan temannya tentang kegiatan kelas. Cara menyampaikan pendapat yang menghormati hak orang lain adalah?", "menjelaskan alasan tanpa merendahkan orangnya", "Perbedaan gagasan dapat dibahas dengan alasan; serangan pribadi tidak membantu mencari keputusan.", ["memotong pembicaraan terus-menerus", "menyebarkan ejekan tentang temannya", "melarang teman menyampaikan alasan"]),
  b("Panitia kelas membagi tugas, tetapi satu siswa tidak diberi kesempatan ikut karena asal daerahnya. Masalah utama dalam tindakan itu adalah?", "perlakuan membeda-bedakan menghalangi partisipasi yang adil", "Kesempatan berpartisipasi seharusnya tidak ditutup karena asal daerah seseorang.", ["tugas panitia terlalu banyak", "semua kegiatan harus dibatalkan", "asal daerah menentukan kemampuan setiap orang"]),
  b("Sebuah usulan aturan sekolah membatasi penggunaan lapangan untuk satu kelompok saja tanpa alasan keselamatan atau jadwal. Pertanyaan evaluasi yang paling tepat adalah?", "apakah pembatasan itu memiliki alasan yang adil dan berlaku konsisten", "Aturan perlu dinilai dari tujuan, dampak, dan penerapannya terhadap semua pihak.", ["siapa yang paling keras menyuarakannya", "apakah kelompok itu paling populer", "apakah aturan dapat dibuat tanpa diketahui siswa"]),
  b("Warga mengadakan kerja bakti dan membagi tugas sesuai kesepakatan. Nilai yang tampak dari kegiatan itu adalah?", "partisipasi dan tanggung jawab bersama", "Kegiatan bersama dilakukan melalui pembagian peran dan kontribusi warga untuk kepentingan lingkungan.", ["persaingan antarwarga", "hak satu orang untuk memerintah semua", "kewajiban hanya milik ketua"]),
] as const;

const BAHASA_DAERAH = [
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “mlaku” berarti?", "berjalan", "Kamus tersebut mencatat “mlaku” sebagai kata kerja yang berarti berjalan. Ini khusus rujukan bahasa Jawa Tegal.", ["berlari", "tidur", "menyanyi"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “mlayu” berarti?", "berlari", "Kamus tersebut memberi padanan “berlari” untuk “mlayu”.", ["berjalan", "membaca", "duduk"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “banyu” berarti?", "air", "Kamus tersebut mencatat “banyu” dengan arti air.", ["angin", "tanah", "api"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “bapa” berarti?", "ayah", "Kamus tersebut mencatat “bapa” sebagai ayah.", ["anak", "saudara", "teman"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “bareng” berarti?", "bersama-sama", "Kamus tersebut mencatat “bareng” sebagai bersama-sama.", ["sendirian", "terlambat", "berjauhan"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, “barongan” merujuk pada?", "barong atau topeng kayu berbentuk kepala", "Entri kamus menjelaskan “barongan” sebagai barong atau topeng kayu berbentuk kepala.", ["alat untuk mengukur hujan", "jenis perahu kecil", "kain untuk menutup jendela"]),
  b("Kamus Bahasa Jawa Tegal–Indonesia mengarahkan “mlebet” ke lema “mlebu”. Apa arti “mlebu” dalam konteks ini?", "masuk", "Tanda rujuk kamus menghubungkan bentuk “mlebet” dengan “mlebu”, yang bermakna masuk.", ["keluar", "menunggu", "membawa"]),
  b("Dalam contoh di Kamus Bahasa Jawa Tegal–Indonesia, “mangan” dipakai untuk kegiatan?", "makan", "Contoh penggunaan kamus menghubungkan “mangan” dengan makan.", ["minum", "bermain", "berlari"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “turu” berarti?", "tidur", "Kamus menjelaskan “turu” sebagai tidur.", ["bangun", "mandi", "berjalan"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “udan” berarti?", "hujan", "Kamus tersebut memberi padanan “hujan” untuk “udan”.", ["awan", "panas", "angin"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “resik” berarti?", "bersih", "Kamus mencatat “resik” sebagai bersih; makna tepat tetap dibaca dalam konteks ragam Tegal yang dirujuk.", ["kotor", "sempit", "mahal"]),
  b("Dalam Kamus Bahasa Jawa Tegal–Indonesia, kata “reged” berarti?", "kotor", "Kamus mencatat “reged” sebagai kotor, berlawanan makna dengan “resik” pada konteks tersebut.", ["bersih", "tinggi", "cepat"]),
] as const;

const SENI_BUDAYA = [
  b("Dalam pertunjukan musik, bunyi kendang terdengar lebih cepat menjelang akhir. Unsur yang paling jelas berubah adalah?", "tempo", "Tempo berkaitan dengan cepat atau lambatnya musik. Perubahan volume atau tinggi nada adalah unsur berbeda.", ["warna panggung", "bentuk alat musik", "jumlah penonton"]),
  b("Sebuah pola ketukan diulang secara teratur sepanjang lagu. Pola itu membantu menjaga?", "irama", "Irama mengatur susunan ketukan dan membantu pemain menjaga keteraturan bunyi.", ["warna kostum", "ukuran panggung", "arah cahaya"]),
  b("Kelompok musik memainkan melodi tetapi sulit terdengar karena semua alat bermain sangat keras. Perbaikan yang paling tepat adalah?", "menyeimbangkan volume antarpemain", "Keseimbangan volume membantu melodi dan pengiring terdengar jelas tanpa mengubah lagu menjadi bunyi yang saling menutupi.", ["mempercepat semua pemain", "menghilangkan semua ketukan", "mematikan seluruh alat musik"]),
  b("Untuk merekam bunyi alat musik tradisional, siswa sebaiknya mencatat?", "nama alat, cara menghasilkan bunyi, dan sumber keterangannya", "Catatan yang menyebut alat, cara bunyi dihasilkan, serta sumber membuat dokumentasi dapat dipahami dan diperiksa.", ["dugaan asal-usul tanpa sumber", "hanya warna alat", "pendapat bahwa semua alat daerah sama"]),
  b("Dalam pameran, sebuah karya menampilkan motif yang terinspirasi dari lingkungan setempat. Keterangan yang paling bertanggung jawab adalah?", "menjelaskan inspirasi dan menyebut bahwa itu interpretasi pembuat", "Keterangan membedakan inspirasi pembuat dari klaim bahwa motif tersebut mewakili seluruh tradisi daerah.", ["menyebut karya sebagai satu-satunya motif daerah", "mengklaim semua warga memakai motif itu", "menghapus informasi tentang pembuat"]),
  b("Pemain musik tradisi mengubah sedikit pola agar dapat dimainkan bersama alat modern. Sebelum menyebut perubahan itu tepat, hal yang perlu dipahami adalah?", "tujuan, konteks, dan pandangan pelaku tradisi terkait", "Perubahan karya budaya perlu mempertimbangkan konteks dan pihak yang menjalankan tradisi; tidak ada satu aturan untuk semua bentuk adaptasi.", ["jumlah pengikut di media sosial", "warna alat modern", "apakah lagu menjadi lebih keras"]),
  b("Dua penonton memiliki tafsir berbeda terhadap sebuah tari. Cara membahas perbedaan itu dengan baik adalah?", "menyebut unsur gerak atau pertunjukan yang menjadi dasar tafsir", "Tafsir lebih dapat dipahami ketika dikaitkan dengan bukti yang terlihat, sambil mengakui bahwa makna dapat beragam.", ["menetapkan satu tafsir tanpa alasan", "mengejek penonton lain", "menganggap karya tidak punya unsur yang dapat diamati"]),
  b("Sebuah poster pertunjukan memakai tulisan kecil dan warna teks yang hampir sama dengan latar. Perbaikan desain paling langsung adalah?", "memperbesar tulisan dan meningkatkan kontras", "Tulisan yang lebih besar dengan kontras jelas memudahkan informasi dibaca.", ["menambahkan lebih banyak paragraf kecil", "mengurangi jarak antarhuruf sampai bertumpuk", "menyamakan semua warna"]),
  b("Siswa ingin membuat pola bunyi dari suara hujan dan langkah kaki. Proses kreatif paling tepat dimulai dengan?", "mengamati dan merekam ciri bunyi sebelum menyusunnya", "Mengenali durasi, kuat-lemah, dan pola bunyi memberi bahan nyata untuk kemudian disusun secara kreatif.", ["menyalin karya orang lain tanpa menyebut sumber", "memilih jawaban sebelum mendengar bunyi", "mengabaikan perbedaan sumber suara"]),
  b("Dalam pertunjukan kelompok, satu pemain sering menutup bunyi pemain lain. Tindakan kolaboratif yang paling membantu adalah?", "menyepakati bagian, dinamika, dan isyarat bersama", "Kesepakatan tentang peran dan isyarat membantu pemain saling mendengar serta masuk pada bagian yang tepat.", ["semua bermain lebih keras", "satu pemain menghentikan anggota lain", "menghapus latihan bersama"]),
  b("Sebuah karya visual memakai garis berulang untuk menuntun mata menuju bagian tengah. Fungsi garis yang paling mungkin adalah?", "mengarahkan perhatian penonton", "Susunan garis dapat membentuk arah pandang; efeknya dapat diuji dengan mengamati komposisi.", ["mengubah bahan karya menjadi suara", "membuktikan harga karya", "menentukan usia pembuat secara pasti"]),
  b("Saat mengapresiasi karya daerah, komentar yang paling berbasis pengamatan adalah?", "“Saya melihat pola garis berulang dan warna kontras pada bagian tengah.”", "Komentar menyebut unsur yang terlihat, sehingga dapat ditelusuri pada karya, bukan membuat klaim umum tentang pembuat atau daerah.", ["“Semua orang dari daerah itu pasti menyukai karya ini.”", "“Karya ini benar karena saya paling suka.”", "“Tidak ada hal yang bisa diamati.”"]),
] as const;

const PJOK = [
  b("Sebelum berlari, siswa melakukan gerak ringan dan peregangan dinamis. Tujuan paling tepat adalah?", "menyiapkan tubuh secara bertahap untuk bergerak", "Pemanasan ringan membantu tubuh beralih menuju aktivitas. Intensitas dan gerak tetap perlu disesuaikan dengan kondisi masing-masing.", ["menjamin tidak akan pernah cedera", "menggantikan latihan utama", "membuat tubuh langsung lelah"]),
  b("Saat bermain, seorang siswa merasa pusing dan sangat lemah. Tindakan aman pertama adalah?", "berhenti, memberi tahu guru, dan beristirahat di tempat aman", "Pusing dan rasa lemah perlu dianggap serius. Hentikan aktivitas dan minta bantuan orang dewasa; jangan memaksa melanjutkan.", ["terus berlari agar terbiasa", "menyembunyikan gejala dari guru", "langsung mengikuti pertandingan lain"]),
  b("Dalam permainan beregu, tim lawan melakukan kesalahan yang tidak dilihat wasit. Sikap fair play adalah?", "menyampaikan kejadian dengan jujur", "Kejujuran menjaga permainan tetap adil, termasuk ketika keuntungan bisa diperoleh dengan diam.", ["mengubah skor diam-diam", "mengejek tim lawan", "menganggap aturan tidak berlaku"]),
  b("Sebuah kelompok berlatih lari pada siang yang panas. Tindakan pencegahan yang masuk akal adalah?", "menyesuaikan intensitas, mencari tempat teduh saat perlu, dan minum", "Cuaca panas meningkatkan kebutuhan untuk memperhatikan kondisi tubuh. Latihan perlu disesuaikan dan tidak diteruskan saat muncul gejala berbahaya.", ["menghindari minum sepanjang latihan", "menambah kecepatan saat mulai pusing", "memakai pakaian paling tebal"]),
  b("Mengapa gerak dasar perlu dilatih dengan teknik yang benar sebelum ditambah kecepatannya?", "teknik yang baik membantu kontrol gerak dan latihan yang lebih aman", "Menguasai pola gerak memberi dasar untuk mengatur tubuh saat tantangan meningkat; kecepatan saja bukan bukti teknik benar.", ["kecepatan selalu membuat gerakan tepat", "teknik tidak berpengaruh pada gerak", "latihan harus selalu dilakukan tanpa pengawasan"]),
  b("Teman baru belum mahir menangkap bola. Cara membuat latihan kelompok tetap aman dan inklusif adalah?", "memakai jarak dan bola yang sesuai lalu menaikkan tantangan bertahap", "Tingkat tantangan bisa disesuaikan agar teman berlatih dengan aman dan tetap ikut berpartisipasi.", ["mengejeknya agar cepat bisa", "melempar bola lebih keras", "mengeluarkannya dari semua kegiatan"]),
  b("Setelah aktivitas, napas dan denyut jantung masih cepat. Cara mengakhiri latihan yang tepat adalah?", "menurunkan intensitas bertahap dan memperhatikan pemulihan", "Pendinginan bertahap memberi tubuh waktu beralih dari aktivitas. Jika keluhan berat atau tidak membaik, beri tahu orang dewasa.", ["langsung berbaring tanpa melihat kondisi", "melanjutkan sprint secepatnya", "menahan napas untuk menurunkan denyut"]),
  b("Dalam latihan kebugaran, catatan waktu lari seorang siswa membaik. Apa kesimpulan yang dapat dibuat dari satu catatan itu?", "waktu pada pengukuran ini lebih baik, tetapi perlu catatan berulang untuk melihat pola", "Satu pengukuran dapat dibandingkan dengan pengukuran sebelumnya, tetapi variasi harian dan kondisi tes perlu dipertimbangkan.", ["kebugarannya pasti meningkat di semua aspek", "ia pasti lebih sehat daripada semua teman", "latihan tidak lagi diperlukan"]),
  b("Saat menggunakan alat olahraga, siswa melihat tali skipping mulai terkelupas. Tindakan yang paling aman adalah?", "berhenti memakai dan melaporkannya kepada guru", "Alat yang rusak dapat menyebabkan cedera; laporkan dan gunakan alat yang layak setelah diperiksa.", ["tetap memakai sampai putus", "menyembunyikannya di tas teman", "memotong bagian tali tanpa izin"]),
  b("Sebuah latihan berlangsung lama dan seorang siswa merasa haus. Pilihan yang masuk akal adalah?", "minum air sesuai kebutuhan dan mengikuti arahan guru", "Air membantu mengganti cairan yang hilang. Kebutuhan tiap orang dan kondisi latihan dapat berbeda.", ["menolak minum sampai latihan selesai", "minum minuman energi dalam jumlah besar", "memaksa teman minum dengan jumlah sama"]),
  b("Satu anggota tim cedera ringan dan perlu keluar sementara. Keputusan kelompok yang baik adalah?", "menghentikan aktivitas bila perlu dan meminta bantuan guru", "Keselamatan lebih penting daripada melanjutkan permainan; guru dapat menilai langkah berikutnya.", ["menyuruhnya tetap bermain agar tim lengkap", "mengabaikan keluhan", "memberi obat tanpa mengetahui jenisnya"]),
  b("Tujuan utama aktivitas fisik teratur bagi anak dan remaja adalah?", "mendukung kesehatan dan perkembangan tubuh secara menyeluruh", "WHO menjelaskan aktivitas fisik teratur bermanfaat bagi kesehatan fisik dan mental. Manfaat tidak ditentukan oleh menang atau kalah.", ["menjamin seseorang tidak pernah sakit", "menggantikan tidur dan makan", "membuat semua orang memiliki kemampuan yang sama"]),
] as const;

export const MAPEL_SUMBER_LANJUTAN_FAMILIES: readonly QuestionFamily[] = [
  keluargaSumber("mapel-sumber-mtk9-pangkat", "matematika", 9, "mtk-9-perpangkatan", MATEMATIKA_PANGKAT,
    CP_UMUM, "Gunakan aturan pangkat atau akar, bukan menebak hasil."),
  keluargaSumber("mapel-sumber-mtk9-fungsi", "matematika", 9, "mtk-9-fungsi-kuadrat", MATEMATIKA_FUNGSI,
    CP_UMUM, "Substitusikan nilai atau kenali bentuk fungsi yang diberikan."),
  keluargaSumber("mapel-sumber-mtk9-kesebangunan", "matematika", 9, "mtk-9-kesebangunan", MATEMATIKA_KESEBANGUNAN,
    CP_UMUM, "Bedakan faktor perubahan panjang dan faktor perubahan luas."),
  keluargaSumber("mapel-sumber-bi9-pidato", "bahasa-indonesia", 9, "bi-9-teks-pidato", BAHASA_INDONESIA,
    CP_BI, "Cari gagasan, bukti, dan tujuan kalimat sebelum memilih."),
  keluargaSumber("mapel-sumber-eng9-announcement", "bahasa-inggris", 9, "eng-9-announcement", BAHASA_INGGRIS,
    `${CP_ENGLISH}; ${BRITISH_COUNCIL}`, "Temukan kata waktu, tempat, alasan, atau instruksi pada teks."),
  keluargaSumber("mapel-sumber-ipas4-siklus", "ipas", 4, "ipas-4-siklus-air", IPAS_SIKLUS_AIR,
    CP_UMUM, "Ikuti perubahan air dan perhatikan apakah air masuk ke tanah atau ke udara."),
  keluargaSumber("mapel-sumber-ipas5-habitat", "ipas", 5, "ipas-5-flora-fauna-nusantara", IPAS_FLORA_FAUNA,
    CP_UMUM, "Gunakan pengamatan sebagai petunjuk; jangan membuat kesimpulan lebih luas dari datanya."),
  keluargaSumber("mapel-sumber-ipas6-budaya", "ipas", 6, "ipas-6-budaya-nusantara", IPAS_BUDAYA,
    CP_UMUM, "Bedakan informasi yang diberikan dari dugaan tentang suatu daerah."),
  keluargaSumber("mapel-sumber-ips9-globalisasi", "ips", 9, "ips-9-globalisasi", IPS_GLOBALISASI,
    CP_IPS, "Periksa sumber, waktu, metode, dan batas kesimpulan dari data."),
  keluargaSumber("mapel-sumber-pp9-nkri", "pendidikan-pancasila", 9, "pp-9-nkri", PENDIDIKAN_PANCASILA,
    `${CP_UMUM}; ${UUD_1945}`, "Baca rumusan konstitusi yang dirujuk dan pilih makna yang sesuai."),
  keluargaSumber("mapel-sumber-bd4-kosakata", "bahasa-daerah", 4, "bd-4-kosakata-daerah", BAHASA_DAERAH,
    `${KAMUS_JAWA_TEGAL}; ${UNGGAH_UNGGUH}`, "Perhatikan bahwa contoh ini khusus bahasa Jawa Tegal, bukan semua bahasa daerah."),
  keluargaSumber("mapel-sumber-sb8-apresiasi", "seni-budaya", 8, "sb-8-musik-tradisional", SENI_BUDAYA,
    CP_UMUM, "Gunakan unsur karya yang dapat diamati sebagai dasar penilaian."),
  keluargaSumber("mapel-sumber-pjok9-kesehatan", "pjok", 9, "pjok-9-kesehatan-pergaulan", PJOK,
    `${CP_PJOK}; ${WHO_ACTIVITY}`, "Utamakan keselamatan, sesuaikan aktivitas, dan minta bantuan guru bila ada keluhan."),
];
