/**
 * ISI DAFTAR PENDIDIKAN PANCASILA KELAS 4–9.
 *
 * Melayani tujuan:
 *   pp-4-pancasila-sila      — makna sila-sila Pancasila
 *   pp-5-norma               — norma dan aturan dalam kehidupan bersama
 *   pp-6-bhinneka            — keberagaman dan persatuan
 *   pp-7-hak-kewajiban       — hak dan kewajiban warga negara
 *   pp-8-demokrasi           — demokrasi dan musyawarah
 *   pp-9-nkri                — Negara Kesatuan Republik Indonesia
 *
 * ============================================================
 * CATATAN TENTANG SENSITIVITAS
 * ============================================================
 *
 * Mata pelajaran ini menyentuh keyakinan dan lambang negara. Karena itu butir
 * di sini HANYA memuat hal yang sudah menjadi kesepakatan bersama dan
 * tercantum dalam dokumen resmi — bukan tafsir, bukan pendapat, dan bukan hal
 * yang masih diperdebatkan. Soal yang jawabannya bergantung pada tafsir
 * seseorang tidak layak dinilai benar atau salah.
 */

import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 4 — SILA-SILA PANCASILA
// ============================================================

const SILA: readonly Butir[] = [
  b("Bunyi sila pertama Pancasila adalah?", "Ketuhanan yang Maha Esa",
    "Sila pertama menyatakan bahwa bangsa Indonesia mengakui adanya Tuhan Yang Maha Esa."),
  b("Bunyi sila kedua Pancasila adalah?", "Kemanusiaan yang adil dan beradab",
    "Sila kedua menekankan bahwa setiap manusia diperlakukan secara adil dan beradab."),
  b("Bunyi sila ketiga Pancasila adalah?", "Persatuan Indonesia",
    "Sila ketiga menekankan persatuan seluruh bangsa Indonesia di atas perbedaan."),
  b("Bunyi sila keempat Pancasila adalah?", "Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan",
    "Sila keempat menekankan bahwa keputusan diambil melalui musyawarah yang bijaksana."),
  b("Bunyi sila kelima Pancasila adalah?", "Keadilan sosial bagi seluruh rakyat Indonesia",
    "Sila kelima menekankan keadilan bagi SELURUH rakyat, tanpa terkecuali."),
  b("Sila Pancasila yang mengajarkan musyawarah untuk mengambil keputusan adalah?", "sila keempat",
    "Musyawarah adalah cara pengambilan keputusan yang ditekankan pada sila keempat."),
  b("Sila Pancasila yang mengajarkan sikap adil terhadap sesama manusia adalah?", "sila kedua",
    "Keadilan dan perlakuan yang beradab terhadap manusia ditekankan pada sila kedua."),
  b("Sila Pancasila yang mengajarkan persatuan bangsa adalah?", "sila ketiga",
    "Persatuan Indonesia adalah bunyi sila ketiga."),
  b("Sila Pancasila yang menyatakan pengakuan terhadap Tuhan adalah?", "sila pertama",
    "Pengakuan terhadap Tuhan Yang Maha Esa adalah bunyi sila pertama."),
  b("Contoh sikap yang sesuai sila pertama adalah?", "menghormati teman yang beribadah",
    "Menghormati orang lain beribadah adalah wujud pengakuan terhadap Tuhan sekaligus menghargai keyakinan orang lain."),
  b("Contoh sikap yang sesuai sila kedua adalah?", "menolong teman yang terkena musibah",
    "Menolong orang lain tanpa membedakan latar belakangnya adalah wujud sila kedua."),
  b("Contoh sikap yang sesuai sila ketiga adalah?", "bangga memakai produk dalam negeri",
    "Mencintai produk dalam negeri memperkuat persatuan dan perekonomian bangsa."),
  b("Contoh sikap yang sesuai sila keempat adalah?", "menyelesaikan masalah kelas dengan musyawarah",
    "Musyawarah untuk mencapai kesepakatan bersama adalah wujud sila keempat."),
  b("Contoh sikap yang sesuai sila kelima adalah?", "berlaku adil kepada semua teman",
    "Berlaku adil tanpa memihak adalah wujud sila kelima."),
  b("Lambang sila pertama Pancasila adalah?", "bintang",
    "Bintang melambangkan cahaya Tuhan bagi seluruh bangsa Indonesia."),
  b("Lambang sila kedua Pancasila adalah?", "rantai",
    "Rantai melambangkan manusia yang saling terhubung dan saling membutuhkan."),
  b("Lambang sila ketiga Pancasila adalah?", "pohon beringin",
    "Pohon beringin melambangkan tempat berlindung bagi seluruh rakyat Indonesia."),
  b("Lambang sila keempat Pancasila adalah?", "kepala banteng",
    "Kepala banteng melambangkan kekuatan rakyat yang bermusyawarah."),
  b("Lambang sila kelima Pancasila adalah?", "padi dan kapas",
    "Padi dan kapas melambangkan kecukupan pangan dan sandang bagi seluruh rakyat."),
  b("Pancasila disahkan sebagai dasar negara pada tanggal?", "18 Agustus 1945",
    "Pancasila disahkan bersamaan dengan pengesahan Undang-Undang Dasar 1945."),
  b("Lambang sila yang menggambarkan persatuan dalam keberagaman adalah?", "pohon beringin",
    "Pohon beringin menjadi lambang sila ketiga tentang Persatuan Indonesia."),
  b("Mengutamakan kepentingan bersama daripada kepentingan pribadi mencerminkan sila?", "sila ketiga",
    "Mendahulukan kepentingan bersama membantu menjaga persatuan bangsa."),
  b("Berbagi tugas secara adil saat kerja kelompok mencerminkan sila?", "sila kelima",
    "Pembagian tugas yang adil memberi kesempatan dan tanggung jawab secara seimbang."),
  b("Memberi kesempatan teman menyampaikan pendapat saat rapat kelas mencerminkan sila?", "sila keempat",
    "Sila keempat mengajarkan musyawarah dan menghargai suara setiap peserta."),
];

// ============================================================
// KELAS 5 — NORMA DAN ATURAN
// ============================================================

const NORMA: readonly Butir[] = [
  b("Aturan yang bersumber dari hati nurani manusia disebut norma?", "kesusilaan",
    "Norma kesusilaan bersumber dari hati nurani, dan pelanggarnya merasa bersalah."),
  b("Aturan yang bersumber dari kebiasaan masyarakat disebut norma?", "kesopanan",
    "Norma kesopanan tumbuh dari kebiasaan dan adat pergaulan masyarakat."),
  b("Aturan yang memiliki sanksi tegas dan tertulis disebut norma?", "hukum",
    "Norma hukum bersifat memaksa dan tertulis, serta sanksinya tegas."),
  b("Aturan yang bersumber dari Tuhan disebut norma?", "agama",
    "Norma agama bersumber dari ajaran Tuhan dan pelanggarnya merasa berdosa."),
  b("Sanksi bagi pelanggar norma kesopanan biasanya berupa?", "dicela atau dikucilkan masyarakat",
    "Pelanggaran kesopanan tidak dihukum negara, melainkan mendapat celaan dari masyarakat."),
  b("Sanksi bagi pelanggar norma hukum adalah?", "hukuman yang tegas sesuai aturan",
    "Norma hukum ditegakkan oleh negara, sehingga sanksinya tegas dan memaksa."),
  b("Manfaat menaati norma bagi kehidupan bersama adalah?", "tercipta ketertiban dan kedamaian",
    "Norma ada agar kehidupan bersama berjalan tertib, sehingga semua pihak merasa aman."),
  b("Contoh menaati norma di sekolah adalah?", "mengumpulkan tugas tepat waktu",
    "Mengumpulkan tugas tepat waktu adalah bentuk menaati aturan sekolah."),
  b("Contoh menaati norma di rumah adalah?", "membantu pekerjaan rumah orang tua",
    "Membantu orang tua adalah bentuk menaati norma kesopanan di keluarga."),
  b("Contoh menaati norma di masyarakat adalah?", "menjaga ketenangan saat ada tetangga beribadah",
    "Menjaga ketenangan adalah bentuk norma kesopanan sekaligus menghargai keyakinan tetangga."),
  b("Akibat yang terjadi bila masyarakat tidak menaati norma adalah?", "kehidupan menjadi tidak teratur",
    "Tanpa norma, kepentingan masing-masing bertabrakan dan ketertiban hilang."),
  b("Norma yang paling kuat sanksinya adalah?", "norma hukum",
    "Norma hukum memiliki sanksi paling tegas karena ditegakkan oleh negara."),
  b("Mengantre dengan tertib di tempat umum merupakan contoh menaati norma?", "kesopanan",
    "Mengantre menunjukkan sikap tertib dan menghargai hak orang lain."),
  b("Rambu lalu lintas dibuat agar pengguna jalan?", "berkendara dengan aman dan tertib",
    "Rambu lalu lintas memberi aturan bersama untuk mengurangi risiko kecelakaan."),
  b("Aturan tertulis yang berlaku dan mengikat warga negara disebut?", "peraturan hukum",
    "Peraturan hukum ditetapkan oleh lembaga berwenang dan memiliki sanksi."),
  b("Mengembalikan barang yang ditemukan kepada pemiliknya menunjukkan sikap?", "jujur dan bertanggung jawab",
    "Mengembalikan barang menunjukkan kejujuran serta tanggung jawab terhadap hak orang lain."),
];

// ============================================================
// KELAS 6 — KEBERAGAMAN DAN PERSATUAN
// ============================================================

const BHINNEKA: readonly Butir[] = [
  b("Semboyan bangsa Indonesia yang berarti berbeda-beda tetapi tetap satu adalah?", "Bhinneka Tunggal Ika",
    "'Bhinneka Tunggal Ika' berasal dari bahasa Jawa Kuno dan menjadi semboyan persatuan bangsa."),
  b("Keberagaman di Indonesia meliputi?", "suku, agama, bahasa, dan budaya",
    "Indonesia memiliki beragam suku, agama, bahasa daerah, dan budaya yang hidup berdampingan."),
  b("Sikap yang tepat terhadap teman yang berbeda agama adalah?", "menghormati dan tidak mengganggu ibadahnya",
    "Menghormati keyakinan orang lain adalah wujud persatuan sekaligus hak asasi manusia."),
  b("Sikap yang tepat terhadap teman yang berbeda suku adalah?", "berteman tanpa membedakan suku",
    "Perbedaan suku bukan penghalang pertemanan, dan menghargainya memperkuat persatuan."),
  b("Bahasa yang menjadi bahasa persatuan Indonesia adalah?", "Bahasa Indonesia",
    "Bahasa Indonesia menyatukan berbagai suku yang memiliki bahasa daerah berbeda."),
  b("Manfaat keberagaman budaya bagi bangsa Indonesia adalah?", "menjadi kekayaan dan daya tarik bangsa",
    "Keberagaman budaya adalah kekayaan bangsa yang tidak dimiliki banyak negara lain."),
  b("Akibat yang timbul bila keberagaman tidak dihargai adalah?", "timbul perpecahan",
    "Ketidakharmonisan antar kelompok dapat memecah persatuan bangsa."),
  b("Contoh sikap yang memperkuat persatuan adalah?", "gotong royong tanpa membedakan latar belakang",
    "Gotong royong mengumpulkan semua orang dalam satu tujuan, sehingga persatuan terjaga."),
  b("Arti penting persatuan bagi bangsa Indonesia adalah?", "menjaga keutuhan negara dari perpecahan",
    "Persatuan membuat bangsa kuat menghadapi tantangan dan tidak mudah dipecah belah."),
  b("Sikap yang menunjukkan rasa bangga terhadap budaya daerah adalah?", "mempelajari dan menampilkan tarian daerah",
    "Mempelajari budaya daerah membuatnya tetap hidup dan dikenal generasi berikutnya."),
  b("Saat teman berbicara dengan logat daerah yang berbeda, sebaiknya kita?", "mendengarkan dengan hormat",
    "Logat adalah bagian dari keberagaman bahasa dan tidak pantas dijadikan bahan ejekan."),
  b("Kegiatan bersama warga dari berbagai suku dapat memperkuat?", "persatuan dan kerukunan",
    "Kerja bersama memberi kesempatan untuk saling mengenal dan menghargai perbedaan."),
  b("Contoh menjaga persatuan di lingkungan sekolah adalah?", "bekerja sama dengan semua teman",
    "Kerja sama tanpa membeda-bedakan latar belakang membangun kebersamaan."),
  b("Jika terjadi salah paham karena perbedaan kebiasaan, langkah baik adalah?", "berdialog dengan tenang",
    "Dialog membantu setiap pihak memahami kebiasaan dan maksud satu sama lain."),
];

// ============================================================
// KELAS 7 — HAK DAN KEWAJIBAN
// ============================================================

const HAK_KEWAJIBAN: readonly Butir[] = [
  b("Yang dimaksud hak adalah?", "sesuatu yang pantas diterima seseorang",
    "Hak adalah hal yang seharusnya DITERIMA, misalnya hak mendapat pendidikan."),
  b("Yang dimaksud kewajiban adalah?", "sesuatu yang harus dilakukan seseorang",
    "Kewajiban adalah hal yang HARUS DILAKUKAN, misalnya menaati hukum."),
  b("Hak siswa di sekolah adalah?", "mendapat pengajaran dari guru",
    "Setiap siswa berhak mendapat pengajaran sebagai bagian dari hak atas pendidikan."),
  b("Kewajiban siswa di sekolah adalah?", "mengikuti pelajaran dengan tertib",
    "Mengikuti pelajaran dengan tertib adalah kewajiban siswa agar haknya bermakna."),
  b("Hak warga negara yang dijamin Undang-Undang Dasar adalah?", "hak mendapat pendidikan",
    "Undang-Undang Dasar menjamin hak setiap warga negara untuk mendapat pendidikan."),
  b("Kewajiban warga negara terhadap negara adalah?", "membayar pajak",
    "Membayar pajak adalah kewajiban warga negara yang membiayai pembangunan."),
  b("Hubungan antara hak dan kewajiban adalah?", "keduanya harus dijalankan secara seimbang",
    "Menuntut hak tanpa menjalankan kewajiban akan merugikan orang lain, sehingga keduanya harus seimbang."),
  b("Contoh menjalankan hak sekaligus kewajiban di rumah adalah?", "mendapat kasih sayang dan membantu orang tua",
    "Anak berhak mendapat kasih sayang, dan sekaligus berkewajiban membantu orang tua."),
  b("Akibat bila seseorang hanya menuntut haknya tanpa menjalankan kewajiban adalah?", "merugikan orang lain",
    "Hak seseorang berbatasan dengan hak orang lain, sehingga menuntut hak tanpa kewajiban akan merugikannya."),
  b("Hak anak menurut Konvensi Hak Anak meliputi?", "hak hidup, tumbuh, berkembang, dan berpartisipasi",
    "Konvensi Hak Anak menjamin hak hidup, tumbuh kembang, perlindungan, dan partisipasi."),
  b("Kewajiban terhadap lingkungan adalah?", "menjaga kebersihan dan tidak mencemarinya",
    "Lingkungan yang bersih adalah hak bersama, sehingga menjaganya menjadi kewajiban bersama."),
  b("Hak yang dimiliki setiap orang tanpa memandang latar belakangnya disebut?", "hak asasi manusia",
    "Hak asasi manusia melekat pada setiap orang sejak lahir, tanpa memandang latar belakangnya."),
  b("Hak siswa untuk menyampaikan pendapat sebaiknya dilakukan dengan?", "sopan dan bertanggung jawab",
    "Kebebasan berpendapat harus disertai sikap menghormati hak orang lain."),
  b("Kewajiban warga negara terhadap lingkungan sekitar adalah?", "ikut menjaga kebersihan lingkungan",
    "Lingkungan bersih bermanfaat bagi semua orang sehingga perlu dijaga bersama."),
  b("Hak dan kewajiban di sekolah dapat berjalan seimbang jika siswa?", "belajar dengan tertib dan menghormati orang lain",
    "Siswa mendapat hak belajar sekaligus berkewajiban menjaga suasana belajar."),
  b("Contoh menghormati hak orang lain di ruang publik adalah?", "tidak membuat kebisingan yang mengganggu",
    "Menjaga ketenangan membantu orang lain menggunakan ruang publik dengan nyaman."),
];

// ============================================================
// KELAS 8 — DEMOKRASI DAN MUSYAWARAH
// ============================================================

const DEMOKRASI: readonly Butir[] = [
  b("Demokrasi berarti pemerintahan yang berasal dari?", "rakyat",
    "'Demos' berarti rakyat dan 'kratos' berarti kekuasaan, sehingga demokrasi berarti kekuasaan rakyat."),
  b("Cara pengambilan keputusan yang ditekankan Pancasila adalah?", "musyawarah untuk mencapai mufakat",
    "Musyawarah diutamakan agar keputusan diterima semua pihak, bukan hanya sebagian."),
  b("Bila musyawarah tidak mencapai mufakat, keputusan diambil melalui?", "pemungutan suara",
    "Pemungutan suara adalah cara terakhir bila musyawarah tidak menghasilkan kesepakatan."),
  b("Sikap yang tepat terhadap hasil musyawarah yang berbeda dengan pendapat kita adalah?", "menghormati dan melaksanakannya",
    "Keputusan musyawarah mengikat semua peserta, sehingga harus dihormati meski berbeda pendapat."),
  b("Pemilihan umum di Indonesia dilaksanakan berdasarkan asas?", "langsung, umum, bebas, rahasia, jujur, dan adil",
    "Asas itu menjamin setiap warga negara dapat memilih sesuai kehendaknya sendiri."),
  b("Contoh pelaksanaan demokrasi di sekolah adalah?", "memilih ketua kelas melalui pemungutan suara",
    "Memilih ketua kelas adalah bentuk demokrasi yang paling dekat dengan kehidupan siswa."),
  b("Contoh pelaksanaan demokrasi di keluarga adalah?", "membicarakan rencana liburan bersama",
    "Membicarakan rencana bersama membuat setiap anggota keluarga merasa dilibatkan."),
  b("Sikap yang harus dihindari dalam bermusyawarah adalah?", "memaksakan pendapat sendiri",
    "Memaksakan pendapat membuat musyawarah kehilangan maknanya sebagai pencarian kesepakatan."),
  b("Yang dimaksud mufakat adalah?", "kesepakatan bersama seluruh peserta musyawarah",
    "Mufakat adalah kesepakatan yang diterima semua peserta, tanpa ada yang merasa dipaksa."),
  b("Nilai penting demokrasi bagi kehidupan bersama adalah?", "setiap orang berhak menyampaikan pendapatnya",
    "Demokrasi memberi ruang bagi setiap orang untuk menyampaikan pendapatnya secara bertanggung jawab."),
  b("Sebelum menyampaikan pendapat dalam musyawarah, peserta sebaiknya?", "mendengarkan pendapat peserta lain",
    "Mendengarkan membuat pembahasan mempertimbangkan pandangan semua peserta."),
  b("Pemimpin musyawarah bertugas menjaga agar diskusi berjalan?", "tertib dan memberi kesempatan yang seimbang",
    "Kesempatan bicara yang seimbang membantu musyawarah berlangsung adil."),
  b("Keputusan hasil musyawarah perlu dilaksanakan dengan?", "tanggung jawab bersama",
    "Peserta yang telah menyepakati keputusan bersama berkewajiban menjalankannya."),
  b("Mengubah pilihan suara teman dengan paksaan bertentangan dengan asas pemilu?", "bebas",
    "Asas bebas berarti pemilih menentukan pilihannya tanpa tekanan atau paksaan."),
];

// ============================================================
// KELAS 9 — NEGARA KESATUAN REPUBLIK INDONESIA
// ============================================================

const NKRI: readonly Butir[] = [
  b("Bentuk negara Indonesia adalah?", "kesatuan",
    "Indonesia adalah negara KESATUAN, yaitu negara yang tidak terbagi menjadi beberapa negara bagian."),
  b("Bentuk pemerintahan Indonesia adalah?", "republik",
    "Indonesia berbentuk republik, sehingga kepala negaranya dipilih dan tidak diwariskan."),
  b("Dasar negara Republik Indonesia adalah?", "Pancasila",
    "Pancasila adalah dasar negara, sedangkan Undang-Undang Dasar 1945 adalah konstitusinya."),
  b("Konstitusi Republik Indonesia adalah?", "Undang-Undang Dasar 1945",
    "Undang-Undang Dasar 1945 adalah hukum dasar tertinggi yang mengikat seluruh warga negara."),
  b("Semboyan negara Indonesia adalah?", "Bhinneka Tunggal Ika",
    "Semboyan itu menegaskan bahwa perbedaan adalah kenyataan yang tetap terikat dalam satu bangsa."),
  b("Lambang negara Republik Indonesia adalah?", "Garuda Pancasila",
    "Garuda Pancasila memuat lima lambang sila dan semboyan Bhinneka Tunggal Ika."),
  b("Tujuan negara Indonesia tercantum dalam?", "Pembukaan Undang-Undang Dasar 1945",
    "Tujuan negara dirumuskan pada alinea keempat Pembukaan Undang-Undang Dasar 1945."),
  b("Tujuan negara Indonesia meliputi?", "melindungi bangsa, mencerdaskan kehidupan bangsa, dan memajukan kesejahteraan umum",
    "Tujuan negara mencakup perlindungan, pencerdasan, kesejahteraan, dan perdamaian dunia."),
  b("Yang dimaksud kedaulatan adalah?", "kekuasaan tertinggi dalam suatu negara",
    "Kedaulatan adalah kekuasaan tertinggi, dan di Indonesia kedaulatan berada di tangan rakyat."),
  b("Kedaulatan rakyat Indonesia dilaksanakan menurut?", "Undang-Undang Dasar",
    "Kedaulatan rakyat dijalankan melalui wakil-wakil yang dipilih, sesuai Undang-Undang Dasar."),
  b("Sikap yang menunjukkan cinta tanah air adalah?", "menjaga nama baik bangsa di mana pun berada",
    "Menjaga nama baik bangsa adalah wujud cinta tanah air yang dapat dilakukan siapa saja."),
  b("Cara pelajar ikut menjaga keutuhan Negara Kesatuan Republik Indonesia adalah?", "belajar dengan sungguh-sungguh dan menaati hukum",
    "Pelajar menjaga keutuhan negara dengan mempersiapkan diri menjadi warga negara yang baik."),
  b("Salah satu unsur wilayah negara adalah?", "darat, laut, dan udara",
    "Wilayah negara mencakup wilayah daratan, perairan, dan ruang udara di atasnya."),
  b("Pemerintahan daerah di Indonesia tetap berada dalam negara berbentuk?", "kesatuan",
    "Otonomi daerah dijalankan dalam kerangka satu Negara Kesatuan Republik Indonesia."),
  b("Menghormati lambang negara saat upacara merupakan bentuk?", "rasa hormat dan cinta tanah air",
    "Sikap tertib terhadap lambang negara menunjukkan penghargaan kepada bangsa Indonesia."),
  b("Perbedaan daerah di Indonesia dipersatukan oleh identitas sebagai?", "bangsa Indonesia",
    "Identitas kebangsaan menyatukan warga dari berbagai daerah dalam satu negara."),
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const PENDIDIKAN_PANCASILA_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp4-sila",
    grade: 4,
    objectiveId: "pp-4-pancasila-sila",
    count: SILA.length,
    daftar: SILA,
    prompt: (b) => b.tanya,
    pembuka: "Setiap sila Pancasila memiliki makna dan lambangnya sendiri.",
    hint: "Ingat urutan sila dan lambang yang mewakilinya.",
  }),
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp5-norma",
    grade: 5,
    objectiveId: "pp-5-norma",
    count: NORMA.length,
    daftar: NORMA,
    prompt: (b) => b.tanya,
    pembuka: "Norma adalah aturan yang menjaga ketertiban kehidupan bersama.",
    hint: "Ingat dari mana norma itu bersumber dan apa sanksinya.",
  }),
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp6-bhinneka",
    grade: 6,
    objectiveId: "pp-6-bhinneka",
    count: BHINNEKA.length,
    daftar: BHINNEKA,
    prompt: (b) => b.tanya,
    pembuka: "Keberagaman Indonesia adalah kekayaan yang harus dijaga.",
    hint: "Pikirkan sikap yang memperkuat persatuan, bukan yang memecahnya.",
  }),
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp7-hak-kewajiban",
    grade: 7,
    objectiveId: "pp-7-hak-kewajiban",
    count: HAK_KEWAJIBAN.length,
    daftar: HAK_KEWAJIBAN,
    prompt: (b) => b.tanya,
    pembuka: "Hak dan kewajiban berjalan seimbang.",
    hint: "Hak adalah yang pantas diterima; kewajiban adalah yang harus dilakukan.",
  }),
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp8-demokrasi",
    grade: 8,
    objectiveId: "pp-8-demokrasi",
    count: DEMOKRASI.length,
    daftar: DEMOKRASI,
    prompt: (b) => b.tanya,
    pembuka: "Demokrasi memberi ruang bagi setiap orang untuk berpendapat.",
    hint: "Ingat bahwa keputusan bersama mengikat semua pihak.",
  }),
  keluargaDariDaftar({
    subjectId: "pendidikan-pancasila",
    id: "pp9-nkri",
    grade: 9,
    objectiveId: "pp-9-nkri",
    count: NKRI.length,
    daftar: NKRI,
    prompt: (b) => b.tanya,
    pembuka: "Negara Kesatuan Republik Indonesia berdasar Pancasila dan Undang-Undang Dasar 1945.",
    hint: "Ingat dasar negara, konstitusi, dan lambang negaranya.",
  }),
];
