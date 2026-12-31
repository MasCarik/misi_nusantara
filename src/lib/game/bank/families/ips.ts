/**
 * ISI DAFTAR IPS KELAS 7–9.
 *
 * Melayani tujuan:
 *   ips-7-kerja-sama-asean   — bentuk kerja sama negara ASEAN
 *   ips-8-kerajaan-nusantara — kejayaan kerajaan maritim Nusantara
 *   ips-9-globalisasi        — dampak globalisasi
 */

import { keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

// ============================================================
// KELAS 7 — KERJA SAMA ASEAN
// ============================================================

const ASEAN: readonly Butir[] = [
  {
    tanya: "ASEAN didirikan pada tanggal?",
    jawab: "8 Agustus 1967",
    alasan:
      "ASEAN didirikan di Bangkok pada 8 Agustus 1967 melalui Deklarasi Bangkok.",
  },
  {
    tanya: "Jumlah negara pendiri ASEAN adalah?",
    jawab: "5 negara",
    alasan:
      "Pendirinya adalah Indonesia, Malaysia, Singapura, Thailand, dan Filipina.",
  },
  {
    tanya: "Negara ASEAN yang tidak pernah dijajah oleh bangsa Eropa adalah?",
    jawab: "Thailand",
    alasan:
      "Thailand tidak pernah berada di bawah pemerintahan kolonial Eropa secara formal. Negara ini tetap menghadapi tekanan dan harus membuat konsesi wilayah dalam persaingan kolonial di kawasan.",
  },
  {
    tanya: "Kerja sama negara ASEAN di bidang pendidikan diwujudkan melalui?",
    jawab: "pertukaran pelajar antarnegara ASEAN",
    alasan:
      "Pertukaran pelajar adalah bentuk kerja sama pendidikan yang nyata di ASEAN.",
  },
  {
    tanya: "Kerja sama ASEAN di bidang ekonomi yang paling dikenal adalah?",
    jawab: "Masyarakat Ekonomi ASEAN (MEA)",
    alasan:
      "MEA mendorong integrasi ekonomi dan mengurangi hambatan perdagangan. Aturan nasional dan sejumlah hambatan tetap ada, jadi perdagangan tidak sepenuhnya bebas.",
  },
  {
    tanya: "Kerja sama ASEAN di bidang sosial budaya diwujudkan melalui?",
    jawab: "pesta olahraga SEA Games",
    alasan:
      "SEA Games adalah ajang olahraga yang mempertemukan negara ASEAN dan mempererat hubungan sosial.",
  },
  {
    tanya: "Sekretariat ASEAN berkedudukan di?",
    jawab: "Jakarta, Indonesia",
    alasan:
      "Sekretariat ASEAN berkedudukan di Jakarta, dan itu salah satu peran penting Indonesia di ASEAN.",
  },
  {
    tanya: "Tujuan utama berdirinya ASEAN adalah?",
    jawab: "mempererat kerja sama dan perdamaian di Asia Tenggara",
    alasan:
      "ASEAN didirikan untuk mempererat kerja sama sekaligus menjaga perdamaian kawasan Asia Tenggara.",
  },
  {
    tanya: "Bentuk kerja sama ASEAN di bidang politik dan keamanan adalah?",
    jawab: "perjanjian kawasan bebas senjata nuklir",
    alasan:
      "Negara ASEAN sepakat menjadikan Asia Tenggara kawasan bebas senjata nuklir, dan itu bentuk kerja sama politik.",
  },
  {
    tanya: "Negara yang bergabung dengan ASEAN pada tahun 1999 adalah?",
    jawab: "Kamboja",
    alasan:
      "Kamboja bergabung dengan ASEAN pada 1999. Tahun itu adalah fakta sejarah; keanggotaan ASEAN kemudian bertambah lagi.",
  },
  {
    tanya: "Kerja sama ASEAN di bidang pangan diwujudkan melalui?",
    jawab: "kerja sama cadangan pangan darurat",
    alasan:
      "Negara ASEAN menyepakati cadangan pangan bersama agar dapat saling membantu saat terjadi kekurangan pangan.",
  },
  {
    tanya: "Manfaat ASEAN bagi Indonesia di bidang ekonomi adalah?",
    jawab: "memperluas pasar bagi produk Indonesia",
    alasan:
      "Dengan kerja sama ekonomi ASEAN, produk Indonesia dapat dijual ke negara anggota lainnya tanpa hambatan besar.",
  },
  {
    tanya: "Bentuk kerja sama ASEAN di bidang kesehatan adalah?",
    jawab: "kerja sama penanganan wabah penyakit",
    alasan:
      "Negara ASEAN bekerja sama memantau dan menangani wabah penyakit yang dapat menyeberang batas negara.",
  },
  {
    tanya: "Prinsip ASEAN yang melarang campur tangan urusan dalam negeri negara anggota disebut?",
    jawab: "non-intervensi",
    alasan:
      "Prinsip non-intervensi berarti setiap negara anggota tidak mencampuri urusan dalam negeri anggota lain.",
  },
  {
    tanya: "Deklarasi yang menjadi dasar berdirinya ASEAN ditandatangani di kota?",
    jawab: "Bangkok",
    alasan: "Deklarasi Bangkok ditandatangani pada 8 Agustus 1967 oleh lima negara pendiri ASEAN.",
  },
  {
    tanya: "Negara ASEAN yang memiliki ibu kota Hanoi adalah?",
    jawab: "Vietnam",
    alasan: "Hanoi merupakan ibu kota Vietnam, salah satu negara anggota ASEAN.",
  },
  {
    tanya: "Kerja sama ASEAN untuk menjaga kestabilan kawasan dilakukan melalui dialog dan?",
    jawab: "penyelesaian konflik secara damai",
    alasan: "Dialog dan penyelesaian damai membantu mencegah konflik antarnegara di kawasan.",
  },
  {
    tanya: "Pertukaran barang antarnegara anggota ASEAN termasuk kerja sama bidang?",
    jawab: "ekonomi",
    alasan: "Perdagangan barang merupakan kegiatan ekonomi yang menghubungkan negara-negara ASEAN.",
  },
];

// ============================================================
// KELAS 8 — KERAJAAN MARITIM NUSANTARA
// ============================================================

const KERAJAAN: readonly Butir[] = [
  {
    tanya: "Kerajaan maritim terbesar di Nusantara yang berpusat di Palembang adalah?",
    jawab: "Kerajaan Sriwijaya",
    alasan:
      "Sriwijaya berpusat di Palembang dan menguasai jalur perdagangan laut di Asia Tenggara.",
  },
  {
    tanya: "Kerajaan Hindu-Buddha terbesar di Jawa Timur yang memiliki armada laut kuat adalah?",
    jawab: "Kerajaan Majapahit",
    alasan:
      "Majapahit mencapai puncak kejayaan pada masa Hayam Wuruk dan Patih Gajah Mada.",
  },
  {
    tanya: "Kerajaan maritim Islam yang berpusat di Demak adalah?",
    jawab: "Kerajaan Demak",
    alasan:
      "Demak adalah kerajaan Islam pertama di Jawa dan memiliki armada laut yang kuat.",
  },
  {
    tanya: "Kerajaan Islam di Sulawesi Selatan yang terkenal sebagai pelaut ulung adalah?",
    jawab: "Kerajaan Gowa-Tallo",
    alasan:
      "Gowa-Tallo di Makassar terkenal karena pelautnya yang ulung dan menguasai jalur perdagangan rempah.",
  },
  {
    tanya: "Kerajaan maritim Islam yang berpusat di Ternate adalah?",
    jawab: "Kerajaan Ternate",
    alasan:
      "Ternate menguasai perdagangan rempah-rempah, terutama cengkih, di Maluku.",
  },
  {
    tanya: "Faktor utama yang membuat kerajaan maritim Nusantara berkembang pesat adalah?",
    jawab: "letaknya strategis di jalur perdagangan laut",
    alasan:
      "Nusantara terletak di antara dua benua dan dua samudra, sehingga menjadi tempat persinggahan kapal dagang.",
  },
  {
    tanya: "Komoditas utama yang diperdagangkan kerajaan maritim Nusantara adalah?",
    jawab: "rempah-rempah",
    alasan:
      "Rempah-rempah seperti cengkih dan pala hanya tumbuh di Nusantara dan sangat dicari di Eropa.",
  },
  {
    tanya: "Selat yang menjadi jalur perdagangan paling ramai bagi kerajaan maritim Nusantara adalah?",
    jawab: "Selat Malaka",
    alasan:
      "Selat Malaka menghubungkan jalur dagang dari India ke Tiongkok, sehingga sangat ramai.",
  },
  {
    tanya: "Prasasti peninggalan Kerajaan Sriwijaya yang ditemukan di Bangka adalah?",
    jawab: "Prasasti Kota Kapur",
    alasan:
      "Prasasti Kota Kapur memuat kutipan tentang kekuasaan Sriwijaya atas jalur laut.",
  },
  {
    tanya: "Sumpah Palapa yang terkenal diucapkan oleh?",
    jawab: "Patih Gajah Mada",
    alasan:
      "Gajah Mada bersumpah tidak akan memakan buah palapa sebelum berhasil menyatukan Nusantara.",
  },
  {
    tanya: "Yang dimaksud kerajaan maritim adalah kerajaan yang?",
    jawab: "kekuatannya bertumpu pada perdagangan dan armada laut",
    alasan:
      "Kerajaan maritim menggantungkan kekuatannya pada LAUT — perdagangan, pelabuhan, dan armadanya.",
  },
  {
    tanya: "Kerajaan Sriwijaya mencapai puncak kejayaan pada masa pemerintahan?",
    jawab: "Balaputradewa",
    alasan:
      "Pada masa Balaputradewa, Sriwijaya menjadi pusat perdagangan dan pendidikan agama Buddha.",
  },
  {
    tanya: "Bukti bahwa Sriwijaya adalah kerajaan maritim yang kuat adalah?",
    jawab: "penguasaan jalur pelayaran Selat Malaka",
    alasan:
      "Menguasai jalur pelayaran berarti menguasai perdagangan, dan itulah tanda kerajaan maritim yang kuat.",
  },
  {
    tanya: "Penyebab utama kemunduran kerajaan maritim Nusantara adalah?",
    jawab: "datangnya bangsa Eropa yang menguasai jalur perdagangan",
    alasan:
      "Bangsa Eropa memonopoli perdagangan rempah, sehingga kerajaan Nusantara kehilangan kendali atas jalur lautnya.",
  },
  {
    tanya: "Pelabuhan penting yang menjadi pusat perdagangan Kerajaan Sriwijaya adalah?",
    jawab: "Palembang",
    alasan: "Palembang berada di jalur Sungai Musi dan menjadi pusat pemerintahan serta perdagangan Sriwijaya.",
  },
  {
    tanya: "Raja Majapahit yang memerintah saat kerajaan mencapai puncak kejayaan adalah?",
    jawab: "Hayam Wuruk",
    alasan: "Majapahit mencapai masa kejayaan pada pemerintahan Hayam Wuruk dengan dukungan Gajah Mada.",
  },
  {
    tanya: "Pala dan cengkih dahulu banyak dicari pedagang karena termasuk?",
    jawab: "rempah-rempah",
    alasan: "Rempah Nusantara bernilai tinggi sebagai bumbu dan bahan pengawet sehingga menarik pedagang dunia.",
  },
  {
    tanya: "Kerajaan Islam yang berkembang sebagai pusat perdagangan di Aceh adalah?",
    jawab: "Samudra Pasai",
    alasan: "Samudra Pasai menjadi kerajaan Islam awal dan pusat perdagangan di pesisir utara Sumatra.",
  },
];

// ============================================================
// KELAS 9 — GLOBALISASI
// ============================================================

const GLOBALISASI: readonly Butir[] = [
  {
    tanya: "Globalisasi adalah proses?",
    jawab: "masuknya pengaruh negara lain ke suatu negara",
    alasan:
      "Globalisasi membuat batas antarnegara seolah menghilang, sehingga pengaruh dari luar mudah masuk.",
  },
  {
    tanya: "Faktor utama yang mempercepat globalisasi adalah?",
    jawab: "kemajuan teknologi informasi dan transportasi",
    alasan:
      "Teknologi membuat jarak seolah tidak lagi menjadi penghalang dalam berkomunikasi dan berpindah.",
  },
  {
    tanya: "Dampak positif globalisasi di bidang komunikasi adalah?",
    jawab: "komunikasi menjadi cepat dan mudah",
    alasan:
      "Dengan internet, seseorang dapat berkomunikasi dengan orang di negara lain dalam sekejap.",
  },
  {
    tanya: "Dampak negatif globalisasi di bidang budaya adalah?",
    jawab: "masuknya budaya asing yang bertentangan dengan budaya lokal",
    alasan:
      "Budaya asing masuk tanpa penyaringan, sehingga dapat menggeser budaya lokal yang seharusnya dijaga.",
  },
  {
    tanya: "Dampak positif globalisasi di bidang ekonomi adalah?",
    jawab: "produk dalam negeri dapat dipasarkan ke luar negeri",
    alasan:
      "Globalisasi membuka pasar luar negeri bagi produk Indonesia, sehingga pendapatan meningkat.",
  },
  {
    tanya: "Dampak negatif globalisasi di bidang ekonomi adalah?",
    jawab: "produk lokal kalah bersaing dengan produk asing",
    alasan:
      "Produk asing yang lebih murah dapat menggeser produk lokal bila produsen dalam negeri tidak mampu bersaing.",
  },
  {
    tanya: "Sikap yang tepat dalam menghadapi globalisasi adalah?",
    jawab: "menyaring budaya asing dan melestarikan budaya sendiri",
    alasan:
      "Globalisasi tidak dapat ditolak, tetapi pengaruhnya dapat DISARING agar yang masuk hanya yang bermanfaat.",
  },
  {
    tanya: "Contoh globalisasi di bidang budaya yang berdampak positif adalah?",
    jawab: "batik Indonesia dikenal hingga ke luar negeri",
    alasan:
      "Globalisasi membuat budaya Indonesia dapat dikenal dan dihargai di negara lain.",
  },
  {
    tanya: "Contoh dampak negatif globalisasi bagi generasi muda adalah?",
    jawab: "lebih mengenal budaya asing daripada budaya sendiri",
    alasan:
      "Banjirnya hiburan asing membuat generasi muda dapat melupakan budaya daerahnya sendiri.",
  },
  {
    tanya: "Upaya menghadapi globalisasi di bidang budaya adalah?",
    jawab: "mempelajari dan melestarikan budaya daerah",
    alasan:
      "Budaya daerah tetap hidup bila dipelajari dan dipraktikkan, bukan hanya dikenang.",
  },
  {
    tanya: "Globalisasi di bidang informasi ditandai oleh?",
    jawab: "informasi dari seluruh dunia dapat diakses dengan cepat",
    alasan:
      "Internet membuat informasi dari belahan dunia mana pun dapat diakses dalam hitungan detik.",
  },
  {
    tanya: "Dampak globalisasi terhadap gaya hidup masyarakat adalah?",
    jawab: "gaya hidup masyarakat menjadi lebih terbuka terhadap hal baru",
    alasan:
      "Globalisasi membuat masyarakat lebih mudah menerima gaya hidup dari luar, baik yang baik maupun yang tidak.",
  },
  {
    tanya: "Peran pemerintah dalam menghadapi globalisasi adalah?",
    jawab: "melindungi produk dan budaya dalam negeri",
    alasan:
      "Pemerintah perlu menjaga agar produk dan budaya dalam negeri tidak tergerus oleh pengaruh luar.",
  },
  {
    tanya: "Contoh kerja sama internasional yang diperlukan akibat globalisasi adalah?",
    jawab: "kerja sama penanganan perubahan iklim",
    alasan:
      "Perubahan iklim adalah masalah bersama, sehingga penyelesaiannya memerlukan kerja sama antarnegara.",
  },
  {
    tanya: "Sikap bijak saat menerima berita dari media sosial adalah?",
    jawab: "memeriksa kebenaran sumber sebelum membagikannya",
    alasan: "Memeriksa sumber membantu mencegah penyebaran informasi keliru di tengah arus global.",
  },
  {
    tanya: "Membeli produk lokal dapat membantu?",
    jawab: "mendukung usaha dan pekerja dalam negeri",
    alasan: "Permintaan terhadap produk lokal membantu usaha dalam negeri berkembang dan menyerap tenaga kerja.",
  },
  {
    tanya: "Penggunaan internet untuk mengikuti pelajaran dari negara lain merupakan globalisasi bidang?",
    jawab: "pendidikan",
    alasan: "Teknologi memungkinkan pertukaran pengetahuan dan pengalaman belajar lintas negara.",
  },
  {
    tanya: "Agar budaya daerah tetap dikenal generasi muda, kita dapat?",
    jawab: "mempelajari dan memperkenalkannya",
    alasan: "Mempelajari dan memperkenalkan budaya membuatnya tetap hidup di tengah perubahan global.",
  },
];

// ============================================================
// KELUARGA SOAL
// ============================================================

export const IPS_FAMILIES: readonly QuestionFamily[] = [
  keluargaDariDaftar({
    subjectId: "ips",
    id: "ips7-asean",
    grade: 7,
    objectiveId: "ips-7-kerja-sama-asean",
    count: ASEAN.length,
    daftar: ASEAN,
    prompt: (b) => b.tanya,
    pembuka: "Negara ASEAN bekerja sama di berbagai bidang kehidupan.",
    hint: "Ingat bidang kerja samanya: ekonomi, sosial, pendidikan, atau politik.",
  }),
  keluargaDariDaftar({
    subjectId: "ips",
    id: "ips8-kerajaan",
    grade: 8,
    objectiveId: "ips-8-kerajaan-nusantara",
    count: KERAJAAN.length,
    daftar: KERAJAAN,
    prompt: (b) => b.tanya,
    pembuka: "Kerajaan maritim Nusantara bertumpu pada laut dan perdagangan.",
    hint: "Ingat letak kerajaannya dan apa yang diperdagangkannya.",
  }),
  keluargaDariDaftar({
    subjectId: "ips",
    id: "ips9-globalisasi",
    grade: 9,
    objectiveId: "ips-9-globalisasi",
    count: GLOBALISASI.length,
    daftar: GLOBALISASI,
    prompt: (b) => b.tanya,
    pembuka: "Globalisasi membawa pengaruh baik dan buruk sekaligus.",
    hint: "Pikirkan apakah pengaruhnya menguntungkan atau merugikan.",
  }),
];
