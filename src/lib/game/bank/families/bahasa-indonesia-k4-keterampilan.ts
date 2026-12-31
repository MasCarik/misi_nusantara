/**
 * Soal Bahasa Indonesia kelas 4 yang mencakup bacaan sastra dan informasi,
 * prosedur, kaidah bahasa, serta komunikasi lisan. Bacaan di bawah ini ditulis
 * khusus untuk bank Misi Nusantara; setiap jawaban dapat ditemukan langsung
 * pada teks atau disimpulkan dari petunjuk yang disebutkan.
 */
import { keluargaDariKartu, type Bidang, type Kartu } from "./kartu";
import { b, keluargaDariDaftar, type Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

type Cerita = {
  readonly teks: string;
  readonly tokoh: string;
  readonly tempat: string;
  readonly peristiwa: string;
  readonly alasan: string;
  readonly sikap: string;
};

const CERITA: readonly Cerita[] = [
  {
    teks: "Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.",
    tokoh: "Alya", tempat: "taman kampung", peristiwa: "Alya menemukan buku yang tertinggal",
    alasan: "di halaman pertama tertulis nama pemilik buku", sikap: "jujur dan suka menolong",
  },
  {
    teks: "Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.",
    tokoh: "Dito", tempat: "perpustakaan sekolah", peristiwa: "Dito membantu memindahkan buku dari rak yang miring",
    alasan: "rak yang miring dapat membuat buku jatuh", sikap: "peduli terhadap keselamatan dan barang bersama",
  },
  {
    teks: "Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.",
    tokoh: "Sari", tempat: "lapangan desa", peristiwa: "Sari mengulang gerakan tari yang belum tepat",
    alasan: "ia ingin gerakannya tepat saat tampil", sikap: "tekun dan mau menerima bantuan",
  },
  {
    teks: "Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.",
    tokoh: "Bima", tempat: "halte dekat rumah", peristiwa: "Bima membantu membawa kantong belanja",
    alasan: "nenek itu kesulitan membawa dua kantong", sikap: "perhatian dan santun kepada orang lain",
  },
  {
    teks: "Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.",
    tokoh: "Rani", tempat: "kebun nenek", peristiwa: "Rani menanam bibit cabai bersama ibunya",
    alasan: "bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak", sikap: "teliti dan bertanggung jawab",
  },
  {
    teks: "Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.",
    tokoh: "Fajar", tempat: "pantai kecil", peristiwa: "Fajar memungut bungkus makanan yang tertiup angin",
    alasan: "ia tidak ingin sampah masuk ke air", sikap: "peduli menjaga kebersihan lingkungan",
  },
];

type Informasi = {
  readonly teks: string;
  readonly gagasan: string;
  readonly rincian: string;
  readonly sebab: string;
  readonly tindakan: string;
  readonly simpulan: string;
};

const TEKS_INFORMASI: readonly Informasi[] = [
  {
    teks: "Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.",
    gagasan: "Murid kelas IV merawat dan mengamati kebun sekolah", rincian: "tinggi tanaman dicatat setiap Jumat",
    sebab: "catatan membantu murid membandingkan pertumbuhan tanaman", tindakan: "menyiram tanaman sesuai jadwal",
    simpulan: "pengamatan teratur membantu melihat perubahan tanaman",
  },
  {
    teks: "Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.",
    gagasan: "Perpustakaan keliling menyediakan layanan pinjam buku bagi warga", rincian: "kunjungan berlangsung setiap Rabu sore",
    sebab: "petugas mencatat peminjam supaya buku tidak tertukar", tindakan: "mengembalikan buku pada kunjungan berikutnya",
    simpulan: "pencatatan membantu layanan peminjaman berjalan tertib",
  },
  {
    teks: "Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.",
    gagasan: "Daun kering dapat diolah menjadi kompos untuk tanaman", rincian: "daun dipotong kecil-kecil sebelum dicampur tanah",
    sebab: "tumpukan kompos perlu diaduk agar bahan tercampur", tindakan: "membasahi campuran secukupnya",
    simpulan: "sampah daun dapat dimanfaatkan kembali",
  },
  {
    teks: "Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.",
    gagasan: "Jadwal piket membagi tugas menjaga kebersihan kelas", rincian: "tugas dilakukan setelah pelajaran selesai",
    sebab: "murid perlu memberi kabar jika tidak dapat hadir saat piket", tindakan: "menyapu lantai dan merapikan meja",
    simpulan: "pembagian tugas membuat tanggung jawab lebih jelas",
  },
  {
    teks: "Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.",
    gagasan: "Air hujan dapat ditampung dan digunakan untuk keperluan tertentu", rincian: "air tampungan dipakai untuk menyiram tanaman",
    sebab: "wadah ditutup agar air tidak kemasukan kotoran", tindakan: "memeriksa wadah secara berkala",
    simpulan: "air tampungan perlu digunakan dan dirawat dengan tepat",
  },
  {
    teks: "Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.",
    gagasan: "Kelompok tari berlatih bersama agar siap tampil", rincian: "penari menjaga jarak saat bergerak",
    sebab: "jarak dijaga supaya penari tidak bertabrakan", tindakan: "mendengarkan aba-aba pemimpin kelompok",
    simpulan: "latihan bersama membutuhkan perhatian dan kerja sama",
  },
];

type Prosedur = {
  readonly teks: string;
  readonly tujuan: string;
  readonly alat: string;
  readonly awal: string;
  readonly tengah: string;
  readonly akhir: string;
};

const TEKS_PROSEDUR: readonly Prosedur[] = [
  {
    teks: "Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.",
    tujuan: "membersihkan tangan", alat: "air bersih, sabun, dan handuk bersih",
    awal: "membasahi tangan dengan air bersih", tengah: "menggosok sela jari dan kuku",
    akhir: "mengeringkan tangan dengan handuk bersih",
  },
  {
    teks: "Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.",
    tujuan: "menanam biji kacang hijau", alat: "wadah berlubang, tanah, dan biji kacang hijau",
    awal: "menyiapkan wadah berlubang dan tanah", tengah: "menutup biji tipis dengan tanah",
    akhir: "meletakkan wadah di tempat yang mendapat cahaya",
  },
  {
    teks: "Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.",
    tujuan: "menyiapkan tas sekolah agar barang yang diperlukan tertata", alat: "tas sekolah, buku, dan alat tulis",
    awal: "mengeluarkan barang dari tas", tengah: "menyimpan alat tulis di tempatnya",
    akhir: "memeriksa isi tas sebelum ditutup",
  },
  {
    teks: "Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.",
    tujuan: "membuat pembatas buku dari karton", alat: "karton, pensil, gunting, dan pita",
    awal: "mengukur karton", tengah: "menghias permukaan karton",
    akhir: "memasang pita pada lubang kecil",
  },
  {
    teks: "Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.",
    tujuan: "menyiram tanaman pot secukupnya", alat: "gembor berisi air",
    awal: "memeriksa keadaan tanah", tengah: "menuangkan air perlahan di sekitar tanah",
    akhir: "mengembalikan gembor ke tempatnya",
  },
  {
    teks: "Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.",
    tujuan: "membuat daftar barang yang perlu dibeli", alat: "kertas dan alat tulis",
    awal: "menulis barang yang dibutuhkan", tengah: "memeriksa persediaan di rumah",
    akhir: "membawa daftar saat berbelanja",
  },
];

type FactField<T> = {
  readonly key: keyof T & string;
  readonly prompt: string;
  readonly explanation: string;
  readonly hint: string;
  readonly difficulty: DifficultyLevel;
};

const WEIGHTS = (level: DifficultyLevel): Readonly<Record<DifficultyLevel, number>> => ({
  1: level === 1 ? 1 : 0,
  2: level === 2 ? 1 : 0,
  3: level === 3 ? 1 : 0,
  4: level === 4 ? 1 : 0,
  5: level === 5 ? 1 : 0,
});

function familyFromText<T extends { readonly teks: string }>(options: {
  readonly id: string;
  readonly objectiveId: string;
  readonly cards: readonly T[];
  readonly field: FactField<T>;
}): QuestionFamily {
  const { id, objectiveId, cards, field } = options;
  const kartu: readonly Kartu[] = cards.map((card) => ({
    nama: card.teks,
    fakta: { answer: String(card[field.key]) },
  }));
  const bidang: readonly Bidang[] = [{
    kunci: "answer",
    tanya: (text) => `Bacalah teks berikut.\n\n${text}\n\n${field.prompt}`,
    alasan: (_text, answer) => `${field.explanation} Petunjuknya ada pada informasi dalam bacaan: ${answer}.`,
  }];

  return keluargaDariKartu({
    id,
    subjectId: "bahasa-indonesia",
    grade: 4,
    objectiveId,
    kartu,
    bidang,
    pembuka: "Gunakan informasi yang tertulis pada bacaan.",
    hint: field.hint,
    count: cards.length,
    difficultyMix: WEIGHTS(field.difficulty),
  });
}

const CERITA_FIELDS: readonly FactField<Cerita>[] = [
  { key: "tokoh", prompt: "Siapa tokoh yang melakukan tindakan utama?", explanation: "Tokoh utama adalah orang yang tindakannya menjadi pusat cerita.", hint: "Cari nama yang melakukan tindakan utama.", difficulty: 1 },
  { key: "tempat", prompt: "Di mana peristiwa utama berlangsung?", explanation: "Latar tempat menunjukkan lokasi terjadinya peristiwa.", hint: "Perhatikan lokasi yang disebutkan dalam cerita.", difficulty: 2 },
  { key: "peristiwa", prompt: "Peristiwa apa yang dilakukan tokoh?", explanation: "Peristiwa utama adalah tindakan yang paling penting dalam bagian cerita ini.", hint: "Cari tindakan yang menggerakkan cerita.", difficulty: 3 },
  { key: "alasan", prompt: "Mengapa tindakan itu dilakukan?", explanation: "Alasan menjelaskan penyebab tokoh memilih tindakan tersebut.", hint: "Hubungkan tindakan tokoh dengan masalah atau petunjuk sebelumnya.", difficulty: 4 },
  { key: "sikap", prompt: "Sikap apa yang paling didukung oleh tindakan tokoh?", explanation: "Sikap tokoh dapat disimpulkan dari tindakannya, bukan dari tebakan tentang perasaannya.", hint: "Cocokkan perilaku tokoh dengan sifat yang tampak.", difficulty: 5 },
];

const INFORMASI_FIELDS: readonly FactField<Informasi>[] = [
  { key: "gagasan", prompt: "Apa gagasan utama teks tersebut?", explanation: "Gagasan utama merangkum hal yang dibicarakan oleh seluruh teks.", hint: "Pilih jawaban yang mencakup isi umum, bukan satu rincian saja.", difficulty: 1 },
  { key: "rincian", prompt: "Rincian apa yang disebutkan secara langsung?", explanation: "Rincian pendukung adalah informasi khusus yang memperjelas gagasan utama.", hint: "Cari kalimat yang menyebut waktu, kegiatan, atau fakta tertentu.", difficulty: 2 },
  { key: "sebab", prompt: "Hubungan sebab atau tujuan apa yang dijelaskan?", explanation: "Kata seperti 'agar' atau 'supaya' membantu menemukan tujuan suatu tindakan.", hint: "Periksa alasan yang mengikuti tindakan dalam bacaan.", difficulty: 3 },
  { key: "tindakan", prompt: "Tindakan apa yang dilakukan dalam teks?", explanation: "Jawaban harus berupa kegiatan yang benar-benar disebutkan, bukan kegiatan lain yang hanya terdengar masuk akal.", hint: "Temukan kata kerja pada kalimat yang menjelaskan kegiatan.", difficulty: 4 },
  { key: "simpulan", prompt: "Simpulan mana yang paling sesuai dengan informasi teks?", explanation: "Simpulan yang baik menggabungkan petunjuk bacaan tanpa menambah fakta baru.", hint: "Pilih gagasan yang didukung oleh lebih dari satu rincian.", difficulty: 5 },
];

const PROSEDUR_FIELDS: readonly FactField<Prosedur>[] = [
  { key: "tujuan", prompt: "Apa tujuan langkah-langkah tersebut?", explanation: "Tujuan menjelaskan hasil yang ingin dicapai melalui urutan langkah.", hint: "Perhatikan judul dan hasil akhir kegiatan.", difficulty: 1 },
  { key: "alat", prompt: "Alat atau bahan apa yang perlu disiapkan?", explanation: "Perlengkapan harus sesuai dengan bahan yang disebutkan dalam prosedur.", hint: "Cari benda yang digunakan dalam langkah-langkah.", difficulty: 2 },
  { key: "awal", prompt: "Apa langkah yang dilakukan terlebih dahulu?", explanation: "Langkah awal dilakukan sebelum tindakan-tindakan berikutnya.", hint: "Perhatikan bagian pertama setelah judul.", difficulty: 3 },
  { key: "tengah", prompt: "Langkah mana yang dilakukan sebelum kegiatan selesai?", explanation: "Urutan langkah membantu membedakan tindakan awal, lanjutan, dan akhir.", hint: "Cari langkah yang berada sebelum tindakan penutup.", difficulty: 4 },
  { key: "akhir", prompt: "Apa tindakan terakhir dalam prosedur?", explanation: "Tindakan terakhir menutup urutan kegiatan yang dijelaskan.", hint: "Periksa kalimat paling akhir pada daftar langkah.", difficulty: 5 },
];

function textFamilies<T extends { readonly teks: string }>(
  prefix: string,
  objectiveId: string,
  cards: readonly T[],
  fields: readonly FactField<T>[]
): QuestionFamily[] {
  return fields.map((field) => familyFromText({
    id: `${prefix}-d${field.difficulty}`,
    objectiveId,
    cards,
    field,
  }));
}

const KAIDAH: readonly Butir[] = [
  b("Kalimat mana yang memiliki objek setelah kata kerja?", "Rina membawa bekal.", "Kata kerja 'membawa' diikuti objek 'bekal', sehingga kalimat ini transitif.", ["Rina tersenyum.", "Burung itu terbang.", "Adik tertidur."]),
  b("Kalimat mana yang tidak memerlukan objek?", "Bayi itu tertawa.", "Kata 'tertawa' sudah menyatakan kegiatan dan tidak diikuti objek; kalimatnya intransitif.", ["Ibu mencuci piring.", "Doni membaca buku.", "Kakak menutup pintu."]),
  b("Objek dalam kalimat 'Tono menyusun balok' adalah ...", "balok", "Tono adalah subjek, menyusun adalah predikat, dan balok adalah benda yang dikenai tindakan.", ["Tono", "menyusun", "di rumah"]),
  b("Kalimat 'Nenek menanam bunga' termasuk kalimat ...", "transitif", "Kata kerja 'menanam' memiliki objek, yaitu bunga.", ["intransitif", "tanya", "seru"]),
  b("Kalimat 'Anak-anak berlari di halaman' termasuk kalimat ...", "intransitif", "Kata 'berlari' tidak membutuhkan objek; 'di halaman' hanya menerangkan tempat.", ["transitif", "perintah dengan objek", "kalimat tanpa predikat"]),
  b("Kalimat mana yang memakai huruf kapital dengan benar?", "Pada hari Senin, kami berlatih menari.", "Nama hari diawali huruf kapital, dan huruf pertama kalimat juga kapital.", ["pada Senin, kami berlatih menari.", "Pada hari senin, kami berlatih bermain.", "pada hari rabu, kami berlatih lagu."]),
  b("Tanda baca yang tepat untuk mengakhiri pertanyaan adalah ...", "tanda tanya (?)", "Kalimat yang meminta jawaban diakhiri tanda tanya.", ["tanda titik (.)", "tanda koma (,)", "tanda seru (!)"]),
  b("Tanda baca yang tepat untuk kalimat 'Tolong tutup pintu ...' adalah ...", "tanda titik (.)", "Kalimat itu menyampaikan permintaan biasa, bukan pertanyaan atau seruan kuat.", ["tanda tanya (?)", "tanda koma (,)", "tanda petik (' ')"]),
  b("Kalimat mana yang menulis nama orang dengan huruf kapital tepat?", "Siti membaca bersama Wawan.", "Nama orang diawali huruf kapital, termasuk jika berada di tengah kalimat.", ["siti menggambar bersama Wawan.", "Beni membaca bersama wawan.", "nana membaca bersama Riko."]),
  b("Kalimat mana yang menggunakan tanda tanya dengan tepat?", "Di mana kamu menyimpan pensil?", "Kalimat tersebut menanyakan tempat, jadi diakhiri tanda tanya.", ["Di mana kamu menyimpan pensil.", "Di mana kamu menyimpan pensil!", "Di mana, kamu menyimpan pensil."]),
  b("Kalimat mana yang menggunakan koma untuk memisahkan sapaan?", "Terima kasih, Bu Guru.", "Koma memisahkan ungkapan terima kasih dari sapaan 'Bu Guru'.", ["Terima kasih Bu, Guru.", "Terima, kasih Bu Guru.", "Terima kasih Bu Guru,"]),
  b("Kalimat mana yang menulis nama tempat dengan huruf kapital tepat?", "Kami tinggal di Padang.", "Nama kota 'Padang' adalah nama geografi, sehingga huruf pertamanya ditulis kapital.", ["kami tinggal di Banda Aceh.", "Kami tinggal di bukittinggi.", "saya tinggal di Medan."]),
  b("Kata kerja berawalan 'ber-' terdapat dalam kalimat ...", "Paman berkebun pada hari Minggu.", "Kata 'berkebun' memakai awalan ber- dan menyatakan kegiatan.", ["Paman menanam cabai.", "Paman menyapu halaman.", "Paman membaca koran."]),
  b("Kalimat mana yang memiliki subjek dan predikat dengan jelas?", "Kucing itu tidur.", "'Kucing itu' menjadi subjek dan 'tidur' menjadi predikat.", ["Di bawah pohon besar.", "Buku cerita yang tebal.", "Karena hujan deras."]),
  b("Kalimat perintah yang ditulis dengan tepat adalah ...", "Simpanlah sepatu di rak.", "Kalimat itu memberi perintah dengan jelas; tanda titik dapat mengakhiri perintah biasa.", ["Apakah sepatu di rak?", "Sepatu di rak sekali.", "Siapa yang menyimpan sepatu."]),
  b("Kalimat mana yang memakai kata penghubung urutan dengan tepat?", "Setelah itu, aduk adonan perlahan.", "'Setelah itu' menandai bahwa langkah tersebut mengikuti langkah sebelumnya.", ["Karena itu, aduk adonan perlahan.", "Tetapi itu, aduk adonan perlahan.", "Meskipun itu, aduk adonan perlahan."]),
  b("Kalimat mana yang menggunakan tanda seru dengan tepat?", "Wah, pemandangannya indah sekali!", "Tanda seru cocok untuk ungkapan kagum yang kuat.", ["Wah, pemandangannya indah sekali?", "Wah pemandangannya, indah sekali.", "Wah, pemandangannya indah sekali."]),
  b("Kalimat mana yang objeknya adalah 'surat'?", "Mira menulis surat.", "Surat adalah benda yang dikenai tindakan menulis.", ["Surat itu panjang.", "Mira tersenyum.", "Mira di kelas."]),
  b("Kalimat mana yang tidak memiliki objek?", "Ayah duduk di teras.", "'Di teras' menunjukkan tempat, bukan objek yang dikenai tindakan duduk.", ["Ayah membaca koran.", "Ayah membawa tas.", "Ayah mencuci sepeda."]),
  b("Kalimat mana yang penulisan nama bulannya tepat?", "Ujian dimulai pada bulan April.", "Nama bulan diawali huruf kapital; huruf pertama kalimat juga kapital.", ["ujian dimulai pada April.", "Ujian dimulai pada tanggal april.", "Ujian dimulai pada bulan april dan segera selesai."]),
  b("Kalimat mana yang memakai tanda titik dengan tepat?", "Kami membawa bekal dari rumah.", "Kalimat berita biasa diakhiri tanda titik.", ["Kami membawa bekal dari rumah?", "Kami membawa bekal dari rumah,", "Kami membawa bekal dari rumah!"]),
  b("Kalimat mana yang menempatkan tanda koma setelah kata penghubung di awal?", "Namun, hujan segera reda.", "Koma diletakkan setelah kata penghubung 'Namun' yang berada di awal kalimat.", ["Namun hujan, segera reda.", "Namun hujan segera, reda.", "Namun; hujan segera reda."]),
  b("Kalimat mana yang menyampaikan ajakan?", "Mari kita membaca di perpustakaan.", "Kata 'mari' mengajak orang lain melakukan sesuatu bersama.", ["Kapan kita membaca di perpustakaan?", "Buku itu ada di perpustakaan.", "Aku sudah membaca buku."]),
  b("Kalimat mana yang memakai kata 'karena' untuk menyatakan sebab?", "Jalan licin karena hujan turun.", "Bagian setelah 'karena' menjelaskan penyebab jalan licin.", ["Jalan licin tetapi hujan turun.", "Jalan licin lalu hujan turun.", "Jalan licin atau hujan turun."]),
  b("Kalimat mana yang urutan katanya paling jelas?", "Dina menyiram tanaman setiap pagi.", "Subjek, tindakan, objek, dan keterangan waktunya tersusun jelas.", ["Setiap tanaman Dina pagi menyiram.", "Menyiram Dina pagi tanaman setiap.", "Tanaman setiap Dina pagi menyiram."]),
  b("Kalimat 'Kakek memperbaiki kursi' memiliki predikat ...", "memperbaiki", "Predikat menyatakan tindakan subjek; dalam kalimat ini tindakannya adalah memperbaiki.", ["Kakek", "kursi", "di rumah"]),
  b("Kalimat mana yang memakai huruf kapital setelah tanda titik?", "Lani menutup buku. Ia lalu merapikan meja.", "Huruf pertama kalimat baru setelah tanda titik ditulis kapital.", ["Lani menutup buku, ia lalu merapikan meja.", "Lani menutup buku. ia segera merapikan meja.", "lani menutup cerita. Ia lalu merapikan meja."]),
  b("Kalimat mana yang paling tepat untuk petunjuk pada poster kebersihan?", "Buanglah sampah pada tempatnya.", "Kalimat perintah itu singkat dan menjelaskan tindakan yang diharapkan.", ["Sampah itu mungkin tempatnya.", "Apakah sampah ada di tempatnya?", "Tempatnya membuang sampah kemarin."]),
  b("Kalimat mana yang menggunakan kata 'dan' untuk menggabungkan dua kegiatan?", "Raka membaca dan mencatat informasi.", "Kata 'dan' menghubungkan dua kegiatan yang dilakukan Raka.", ["Raka membaca karena mencatat informasi.", "Raka membaca tetapi mencatat informasi.", "Raka membaca agar mencatat informasi."]),
  b("Kalimat mana yang memiliki tanda baca dan huruf kapital yang tepat?", "Di mana letak ruang UKS?", "Awal kalimat memakai huruf kapital dan pertanyaan diakhiri tanda tanya.", ["di mana letak ruang UKS.", "Di mana letak ruang UKS!", "Di mana, letak ruang UKS?"]),
];

const KOMUNIKASI: readonly Butir[] = [
  b("Temanmu sedang menjelaskan pendapat. Sikap yang tepat adalah ...", "mendengarkan sampai selesai sebelum menanggapi", "Diskusi yang tertib memberi kesempatan setiap orang menyampaikan pendapat.", ["memotong pembicaraan", "berbicara lebih keras", "meninggalkan kelompok tanpa izin"]),
  b("Kamu tidak setuju dengan usul teman. Kalimat yang santun adalah ...", "Aku punya pendapat berbeda. Boleh kujelaskan alasannya?", "Kita dapat berbeda pendapat sambil tetap berbicara dengan hormat.", ["Usulmu pasti buruk.", "Diam saja, pendapatku yang benar.", "Aku tidak mau mendengar siapa pun."]),
  b("Saat menceritakan hasil pengamatan di depan kelas, volume suara sebaiknya ...", "cukup terdengar oleh seluruh teman", "Volume disesuaikan dengan tempat agar pendengar dapat memahami cerita.", ["sangat pelan hingga tidak terdengar", "berteriak sekeras mungkin", "berbisik sambil membelakangi teman"]),
  b("Agar cerita lisan mudah diikuti, peristiwa sebaiknya disampaikan ...", "secara berurutan", "Urutan waktu membantu pendengar memahami kejadian dari awal sampai akhir.", ["acak tanpa penjelasan", "hanya bagian akhir", "dengan mengganti tokoh setiap kalimat"]),
  b("Teman bertanya tentang buku yang kamu baca. Jawaban yang membantu adalah ...", "menyebutkan judul dan menceritakan sedikit isi buku", "Judul dan ringkasan singkat memberi informasi yang diminta teman.", ["mengganti topik", "menertawakan pertanyaannya", "menjawab dengan suara yang tidak terdengar"]),
  b("Kamu belum memahami instruksi kelompok. Tindakan yang tepat adalah ...", "meminta teman mengulangi instruksi dengan sopan", "Bertanya membantu memastikan kita memahami arahan sebelum bertindak.", ["menebak lalu langsung mengerjakan", "menyalahkan teman", "diam dan mengganggu kelompok lain"]),
  b("Saat membaca puisi di depan kelas, intonasi sebaiknya ...", "berubah sesuai tanda baca dan makna kalimat", "Jeda dan naik-turun suara membantu pendengar menangkap isi puisi.", ["selalu datar tanpa jeda", "selalu berteriak", "sangat cepat hingga kata tidak jelas"]),
  b("Kamu ingin memberi tanggapan setelah teman bercerita. Awali dengan ...", "Aku mendengar ceritamu tentang ...", "Menyebut hal yang didengar menunjukkan bahwa tanggapan berkaitan dengan cerita teman.", ["Kamu selalu salah.", "Cerita itu tidak penting.", "Aku tidak peduli dengan ceritamu."]),
  b("Ketika menyampaikan pendapat, sikap tubuh yang tepat adalah ...", "menghadap pendengar dengan sikap tenang", "Sikap tubuh yang sesuai membantu pendengar melihat bahwa pembicara siap berkomunikasi.", ["membelakangi pendengar", "menutup telinga", "berjalan keluar saat berbicara"]),
  b("Temanmu lupa membawa pensil dan meminta pinjam. Jawaban santun adalah ...", "Silakan pinjam pensilku, nanti kembalikan setelah dipakai.", "Jawaban itu membantu sekaligus menjelaskan kesepakatan pengembalian.", ["Ambil saja tanpa izin.", "Kamu selalu merepotkan.", "Tidak usah belajar."]),
  b("Saat giliran berbicara belum tiba, kamu sebaiknya ...", "menunggu dan menyimak pembicara", "Menunggu giliran membuat diskusi berjalan tertib.", ["menyela setiap kalimat", "mengajak teman mengobrol keras", "berbicara bersamaan dengan pembicara"]),
  b("Kamu diminta menyampaikan kembali isi cerita. Cara yang tepat adalah ...", "menyebut tokoh dan peristiwa penting dengan bahasamu sendiri", "Menceritakan kembali berarti mempertahankan informasi penting, bukan menyalin seluruh kalimat.", ["mengarang peristiwa baru", "hanya menyebut warna sampul", "mengulang satu kata berkali-kali"]),
  b("Saat menjelaskan cara membuat prakarya, gunakan kata seperti ...", "pertama, kemudian, dan terakhir", "Kata urutan membantu pendengar mengikuti langkah-langkah.", ["mungkin, entah, dan terserah", "tetapi, padahal, dan walaupun", "kemarin, besok, dan kapan-kapan"]),
  b("Teman menyampaikan kabar yang membuatnya sedih. Tanggapan yang empatik adalah ...", "Aku turut prihatin. Mau bercerita lebih lanjut?", "Tanggapan empatik mengakui perasaan teman dan memberi ruang untuk bercerita.", ["Itu bukan urusanku.", "Jangan pernah merasa sedih.", "Kamu pasti penyebabnya."]),
  b("Dalam presentasi, gambar sebaiknya digunakan untuk ...", "membantu menjelaskan informasi yang sedang dibicarakan", "Gambar pendukung harus sesuai dengan gagasan agar pendengar lebih mudah memahami.", ["menutupi semua tulisan", "mengalihkan perhatian dari topik", "menggantikan semua penjelasan lisan"]),
  b("Jika tidak tahu jawaban pertanyaan teman, jawaban yang jujur adalah ...", "Aku belum tahu. Mari kita cari informasinya bersama.", "Mengakui belum tahu lebih baik daripada mengarang jawaban.", ["mengarang fakta agar terlihat tahu", "mengejek pertanyaannya", "mengubah jawaban teman tanpa alasan"]),
  b("Kamu akan bercerita kepada teman yang duduk jauh. Hal yang perlu kamu lakukan adalah ...", "berbicara cukup jelas dan menghadap teman", "Kejelasan suara dan arah tubuh membantu pendengar menangkap pesan.", ["berbicara sambil menutup mulut", "membelakangi teman", "berbisik sangat pelan"]),
  b("Tanggapan yang sesuai setelah teman menyampaikan ide menjaga kelas adalah ...", "Kita dapat membuat jadwal piket agar tugasnya terbagi.", "Tanggapan itu berkaitan dengan ide teman dan memberi usul yang dapat dilakukan.", ["Aku ingin membicarakan permainan.", "Idemu tidak perlu didengar.", "Semua orang harus diam saja."]),
  b("Saat menceritakan pengalaman, keterangan waktu membantu pendengar mengetahui ...", "kapan peristiwa terjadi", "Kata seperti 'kemarin' atau 'pagi tadi' menunjukkan waktu kejadian.", ["siapa yang mencetak buku", "berapa harga sepatu", "warna suara pembicara"]),
  b("Kamu ingin meminta izin berbicara dalam diskusi. Ucapan yang tepat adalah ...", "Maaf, bolehkah saya menyampaikan pendapat?", "Permintaan izin yang santun menghargai aturan giliran dalam diskusi.", ["Aku bicara sekarang, semua diam.", "Pendapatku paling penting.", "Tidak perlu ada giliran."]),
  b("Saat presentasi, jeda singkat setelah satu gagasan berguna untuk ...", "memberi waktu kepada pendengar memahami isi", "Jeda yang wajar membantu pendengar mengikuti gagasan tanpa mengubah informasi.", ["membuat presentasi tidak selesai", "menghilangkan semua tanda baca", "mengganti topik tanpa alasan"]),
  b("Kamu mendengar dua petunjuk yang berbeda. Langkah terbaik adalah ...", "bertanya kembali agar instruksinya jelas", "Memastikan instruksi mencegah kesalahan karena salah memahami arahan.", ["memilih salah satu secara acak", "mengabaikan keduanya", "menyalahkan pemberi instruksi"]),
  b("Kalimat yang paling tepat untuk menutup cerita lisan adalah ...", "Akhirnya, kami pulang setelah semua barang dirapikan.", "Kalimat penutup menyampaikan bagian akhir cerita secara runtut.", ["Sebelumnya kami belum berangkat.", "Entah apa yang terjadi selanjutnya.", "Di tengah cerita ada banyak kata."]),
  b("Saat pendapat teman berbeda dengan pendapatmu, kamu sebaiknya ...", "menanyakan alasan teman dengan nada tenang", "Pertanyaan tentang alasan membantu diskusi tanpa merendahkan orang lain.", ["langsung menyebut teman salah", "menertawakan teman", "berhenti mendengarkan"]),
  b("Bahasa yang tepat saat berbicara dengan guru adalah ...", "kata-kata yang santun dan jelas", "Pilihan kata disesuaikan dengan lawan bicara dan tujuan percakapan.", ["teriakan dan ejekan", "kata-kata yang sengaja membingungkan", "bisikan yang tidak terdengar"]),
  b("Kamu diminta menceritakan isi pengumuman. Informasi yang sebaiknya disebut adalah ...", "kegiatan, waktu, dan tempat yang tercantum", "Menceritakan kembali pengumuman perlu mempertahankan rincian pokoknya.", ["warna pakaian pembaca", "cerita lain yang tidak terkait", "dugaan tentang hal yang tidak tertulis"]),
  b("Dalam diskusi, mencatat kata kunci membantu kamu ...", "mengingat gagasan penting yang akan ditanggapi", "Kata kunci menangkap pokok pembicaraan tanpa harus menulis semua kalimat.", ["mengabaikan pembicara", "mengganti isi pendapat teman", "berbicara sebelum memahami topik"]),
  b("Teman meminta pendapat tentang gambar buatannya. Tanggapan yang jelas adalah ...", "Warna langitnya mudah terlihat; mungkin bentuk rumah bisa dibuat lebih jelas.", "Tanggapan menyebut bagian yang diamati dan saran yang dapat dicoba.", ["Jelek sekali.", "Aku tidak melihat gambarnya.", "Kamu harus membuat gambar yang sama denganku."]),
  b("Agar pendengar mengetahui kata yang penting, pembicara dapat ...", "memberi tekanan suara pada kata kunci", "Tekanan suara yang wajar membantu menonjolkan informasi penting.", ["mengucapkan semua kata tanpa jeda", "menutup suara dengan batuk", "mengubah semua kata menjadi bisikan"]),
  b("Saat membacakan dialog dua tokoh, pembaca dapat ...", "membedakan intonasi sesuai tokoh dan tanda baca", "Perubahan intonasi yang wajar membantu pendengar mengenali pergantian tokoh.", ["membaca semua bagian tanpa jeda", "menghilangkan nama tokoh", "membaca sambil berbicara dengan orang lain"]),
];

function daftarFamily(
  id: string,
  objectiveId: string,
  items: readonly Butir[],
  difficulty: DifficultyLevel,
  hint: string
): QuestionFamily {
  return keluargaDariDaftar({
    id,
    subjectId: "bahasa-indonesia",
    grade: 4,
    objectiveId,
    count: items.length,
    daftar: items,
    prompt: (item) => item.tanya,
    pembuka: "Perhatikan isi dan kaidah bahasa pada soal.",
    hint,
    difficultyMix: WEIGHTS(difficulty),
  });
}

const KAIDAH_EASY = KAIDAH.slice(0, 12);
const KAIDAH_MEDIUM = KAIDAH.slice(12, 24);
const KAIDAH_HARD = KAIDAH.slice(24);
const KOMUNIKASI_EASY = KOMUNIKASI.slice(0, 12);
const KOMUNIKASI_MEDIUM = KOMUNIKASI.slice(12, 24);
const KOMUNIKASI_HARD = KOMUNIKASI.slice(24);

export const BAHASA_INDONESIA_K4_KETERAMPILAN_FAMILIES: readonly QuestionFamily[] = [
  ...textFamilies("bi4-sastra", "bi-4-teks-sastra", CERITA, CERITA_FIELDS),
  ...textFamilies("bi4-informasi", "bi-4-teks-informasi", TEKS_INFORMASI, INFORMASI_FIELDS),
  ...textFamilies("bi4-prosedur", "bi-4-teks-prosedur", TEKS_PROSEDUR, PROSEDUR_FIELDS),
  daftarFamily("bi4-kaidah-d1", "bi-4-kaidah-bahasa", KAIDAH_EASY, 1, "Periksa fungsi kata dan tanda baca pada kalimat."),
  daftarFamily("bi4-kaidah-d3", "bi-4-kaidah-bahasa", KAIDAH_MEDIUM, 3, "Tentukan fungsi kata dalam susunan kalimat."),
  daftarFamily("bi4-kaidah-d5", "bi-4-kaidah-bahasa", KAIDAH_HARD, 5, "Periksa hubungan antarkata serta tanda baca yang dibutuhkan."),
  daftarFamily("bi4-komunikasi-d1", "bi-4-komunikasi-lisan", KOMUNIKASI_EASY, 1, "Pilih tindakan atau ucapan yang sesuai dengan situasi."),
  daftarFamily("bi4-komunikasi-d3", "bi-4-komunikasi-lisan", KOMUNIKASI_MEDIUM, 3, "Pikirkan tujuan percakapan dan siapa yang mendengarkan."),
  daftarFamily("bi4-komunikasi-d5", "bi-4-komunikasi-lisan", KOMUNIKASI_HARD, 5, "Gunakan informasi yang tersedia dan tanggapi dengan santun."),
];
