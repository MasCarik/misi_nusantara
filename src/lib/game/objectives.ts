/**
 * Deskripsi tujuan pembelajaran untuk umpan balik.
 *
 * MENGAPA BERKAS INI ADA:
 * Umpan balik lama hanya berkata "Belum tepat. Baca lagi dengan cermat."
 * Kalimat itu tidak mengajarkan apa pun — anak tidak tahu APA yang salah atau
 * MENGAPA. Untuk produk edukasi, itu cacat inti: kesalahan adalah momen paling
 * berharga untuk belajar, dan justru di situ aplikasi tidak berkata apa-apa.
 *
 * Setiap soal sudah memetakan ke tujuan pembelajaran (`objectiveId`), dan
 * tujuan itu punya deskripsi terkurasi. Deskripsi itulah yang dipakai untuk
 * menerangkan konsep di balik soal.
 *
 * ATURAN KEAMANAN — INI PENTING:
 * Umpan balik TIDAK BOLEH mengungkap jawaban benar. Bila jawaban diungkap,
 * anak dapat memulai misi baru, menemui soal yang sama, dan langsung tahu
 * jawabannya — bank soal bisa dienumerasi sedikit demi sedikit. Karena itu yang
 * diungkap adalah KONSEP-nya, bukan jawabannya.
 *
 * Deskripsi tujuan aman untuk itu: sifatnya tingkat topik, bukan tingkat soal.
 * "Membedakan jenis teks berdasarkan tujuannya" tidak memberi tahu bahwa
 * jawaban sebuah soal tertentu adalah "persuasi" — anak tetap harus berpikir.
 *
 * Berkas ini aman dikirim ke browser: tidak memuat kunci jawaban apa pun.
 */

/**
 * Deskripsi tujuan pembelajaran, disalin dari `supabase/seed.sql`.
 *
 * Disimpan sebagai peta statis karena bank soal yang dipakai aplikasi juga
 * statis (`SEED_QUESTIONS`). Bila kelak soal diambil dari database, peta ini
 * dapat digantikan `fetchLearningObjectives()` di repository.ts — yang sudah
 * ada dan sudah menangani jalur database, tetapi belum dipakai.
 */
export const OBJECTIVE_DESCRIPTIONS: Readonly<Record<string, string>> = {
  "mtk-4-pecahan":
    "Peserta didik dapat membandingkan dan menyederhanakan pecahan senilai.",
  "mtk-4-bilangan-cacah":
    "Peserta didik dapat membaca, membandingkan, dan mengurutkan bilangan cacah besar.",
  "mtk-4-operasi-hitung":
    "Peserta didik dapat melakukan operasi hitung bilangan cacah.",
  "mtk-4-pecahan-operasi":
    "Peserta didik dapat menjumlahkan dan mengurangkan pecahan berpenyebut sama.",
  "mtk-4-bangun-datar":
    "Peserta didik dapat menentukan keliling dan luas bangun datar.",
  "mtk-4-kpk-fpb":
    "Peserta didik dapat menentukan KPK dan FPB dua bilangan.",
  "mtk-5-pecahan-desimal":
    "Peserta didik dapat mengubah dan mengoperasikan pecahan, desimal, dan persen.",
  "mtk-6-bilangan-bulat":
    "Peserta didik dapat melakukan operasi hitung bilangan bulat termasuk negatif.",
  "mtk-6-operasi-campuran":
    "Peserta didik dapat menghitung operasi campuran sesuai urutan pengerjaan.",
  "mtk-6-bangun-ruang":
    "Peserta didik dapat menentukan volume bangun ruang.",
  "mtk-7-bilangan-bulat-negatif":
    "Peserta didik dapat mengoperasikan bilangan bulat dan pecahan.",
  "mtk-7-aljabar-dasar":
    "Peserta didik dapat menyederhanakan bentuk aljabar dan menyubstitusi nilainya.",
  "mtk-7-perbandingan":
    "Peserta didik dapat menyelesaikan masalah perbandingan senilai dan skala.",
  "mtk-8-persamaan-linear":
    "Peserta didik dapat menyelesaikan persamaan dan pertidaksamaan linear satu variabel.",
  "mtk-8-teorema-pythagoras":
    "Peserta didik dapat menerapkan teorema Pythagoras.",
  "mtk-8-statistika":
    "Peserta didik dapat menganalisis data dengan ukuran pemusatan.",
  "mtk-9-perpangkatan":
    "Peserta didik dapat mengoperasikan bilangan berpangkat dan bentuk akar.",
  "mtk-9-fungsi-kuadrat":
    "Peserta didik dapat menganalisis fungsi kuadrat.",
  "mtk-9-kesebangunan":
    "Peserta didik dapat menerapkan kesebangunan dan kekongruenan.",
  "mtk-9-transformasi":
    "Peserta didik dapat menerapkan transformasi geometri.",
  "mtk-7-bilangan-bulat":
    "Peserta didik dapat mengidentifikasi bilangan prima dan faktorisasi.",
  "bi-4-ide-pokok":
    "Peserta didik dapat menemukan ide pokok dalam paragraf.",
  "bi-4-kosakata":
    "Peserta didik dapat menentukan sinonim dan antonim kata.",
  "bi-4-teks-sastra":
    "Peserta didik dapat menemukan tokoh, peristiwa, hubungan sebab, dan petunjuk sikap dalam teks sastra sederhana.",
  "bi-4-teks-informasi":
    "Peserta didik dapat memahami gagasan utama, rincian pendukung, dan simpulan dari teks informasi sederhana.",
  "bi-4-teks-prosedur":
    "Peserta didik dapat memahami tujuan, perlengkapan, dan urutan langkah dalam teks prosedur sederhana.",
  "bi-4-kaidah-bahasa":
    "Peserta didik dapat menggunakan struktur kalimat dasar, kosakata, huruf kapital, dan tanda baca dengan tepat.",
  "bi-4-komunikasi-lisan":
    "Peserta didik dapat menanggapi, menyampaikan pendapat, dan menceritakan informasi secara santun dan jelas.",
  "bi-5-kalimat-efektif":
    "Peserta didik dapat mengenali kalimat efektif dan memperbaiki kalimat yang tidak efektif.",
  "bi-6-kata-baku":
    "Peserta didik dapat membedakan kata baku dan tidak baku.",
  "bi-7-jenis-teks":
    "Peserta didik dapat membedakan jenis teks berdasarkan tujuannya.",
  "bi-8-teks-berita":
    "Peserta didik dapat mengidentifikasi unsur dan ciri teks berita.",
  "bi-9-teks-pidato":
    "Peserta didik dapat menganalisis struktur dan ciri teks pidato persuasif.",
  "bi-5-cerita-dan-puisi":
    "Peserta didik dapat memahami unsur, urutan peristiwa, dan pesan dalam cerita serta puisi.",
  "bi-5-prosedur-dan-laporan":
    "Peserta didik dapat membaca urutan petunjuk dan menyampaikan hasil pengamatan sesuai bukti.",
  "bi-5-saran-dan-pendapat":
    "Peserta didik dapat menyampaikan saran dan pendapat yang santun dengan alasan yang relevan.",
  "bi-5-penyuntingan-teks":
    "Peserta didik dapat menyunting ejaan, hubungan antarkalimat, dan kejelasan gagasan.",
  "bi-6-cerita-nusantara":
    "Peserta didik dapat menafsirkan tokoh, peristiwa, dan pesan cerita dengan petunjuk teks.",
  "bi-6-teks-eksplanasi":
    "Peserta didik dapat menjelaskan proses dan hubungan sebab-akibat dalam teks.",
  "bi-6-informasi-visual":
    "Peserta didik dapat membaca tabel dan infografik dengan memperhatikan data, satuan, serta sumber.",
  "bi-6-penyuntingan-dan-presentasi":
    "Peserta didik dapat menyusun dan menyajikan informasi secara runtut, jelas, dan sesuai bukti.",
  "bi-7-teks-deskripsi":
    "Peserta didik dapat menganalisis rincian dan pilihan kata dalam teks deskripsi.",
  "bi-7-puisi-dan-narasi":
    "Peserta didik dapat menafsirkan unsur puisi rakyat dan narasi berdasarkan teks.",
  "bi-7-teks-prosedur":
    "Peserta didik dapat menganalisis tujuan, urutan, dan keamanan dalam teks prosedur.",
  "bi-7-informasi-dan-berita":
    "Peserta didik dapat membedakan informasi, pendapat, dan klaim yang perlu diverifikasi.",
  "bi-8-laporan-observasi":
    "Peserta didik dapat menyusun dan menilai laporan berdasarkan pengamatan yang terbatas dan jelas.",
  "bi-8-iklan-dan-slogan":
    "Peserta didik dapat menilai tujuan, sasaran, pilihan kata, serta bukti pada iklan dan slogan.",
  "bi-8-artikel-ilmiah-populer":
    "Peserta didik dapat memahami gagasan dan menilai batas klaim dalam artikel populer.",
  "bi-8-ulasan-dan-pidato":
    "Peserta didik dapat mendukung ulasan dan pidato dengan alasan serta bukti yang relevan.",
  "bi-9-rekon-faktual":
    "Peserta didik dapat menyusun peristiwa faktual secara runtut dan membedakan urutan dari sebab.",
  "bi-9-literasi-digital":
    "Peserta didik dapat memeriksa sumber, konteks, waktu, dan bukti pada informasi digital.",
  "bi-9-argumen-dan-bukti":
    "Peserta didik dapat mengevaluasi hubungan antara klaim, alasan, bukti, dan kesimpulan.",
  "bi-9-pidato-persuasif":
    "Peserta didik dapat menyusun ajakan yang sesuai audiens dan didukung alasan yang dapat diperiksa.",
  "eng-7-greetings":
    "Peserta didik dapat menggunakan ungkapan sapaan dan perkenalan.",
  "eng-7-grammar":
    "Peserta didik dapat menggunakan 'to be' dan kata ganti bahasa Inggris dengan tepat.",
  "eng-8-tenses":
    "Peserta didik dapat membedakan simple present dan simple past.",
  "eng-9-announcement":
    "Peserta didik dapat memahami struktur dan ciri teks pemberitahuan (announcement).",
  "ipas-4-siklus-air":
    "Peserta didik dapat menjelaskan tahapan siklus air.",
  "ipas-5-flora-fauna-nusantara":
    "Peserta didik dapat mengidentifikasi flora dan fauna endemik Indonesia serta status konservasinya.",
  "ipas-6-budaya-nusantara":
    "Peserta didik dapat menghargai keanekaragaman budaya Nusantara.",
  "ipa-7-suhu-kalor":
    "Peserta didik dapat menjelaskan pengukuran suhu dan perpindahan kalor.",
  "ipa-8-fotosintesis":
    "Peserta didik dapat menjelaskan proses fotosintesis.",
  "ipa-9-listrik":
    "Peserta didik dapat menjelaskan besaran pada rangkaian listrik.",
  "ips-7-kerja-sama-asean":
    "Peserta didik dapat menjelaskan bentuk kerja sama negara ASEAN.",
  "ips-8-kerajaan-nusantara":
    "Peserta didik dapat menjelaskan kejayaan kerajaan maritim Nusantara.",
  "ips-9-globalisasi":
    "Peserta didik dapat menganalisis dampak globalisasi.",
  "bd-4-kosakata-daerah":
    "Peserta didik dapat memahami kosakata bahasa daerah.",
  "bd-7-unggah-ungguh":
    "Peserta didik dapat menggunakan tingkat tutur bahasa daerah sesuai lawan bicara.",
  "sb-5-seni-rupa":
    "Peserta didik dapat mengenali unsur dan teknik seni rupa.",
  "sb-8-musik-tradisional":
    "Peserta didik dapat mengenali alat musik tradisional Nusantara.",
  "pjok-4-kebugaran":
    "Peserta didik dapat menjelaskan latihan kebugaran jasmani dan pola hidup sehat.",
  "pjok-7-bola-besar":
    "Peserta didik dapat menjelaskan aturan dan teknik dasar permainan bola besar.",

  "pp-4-pancasila-sila":
    "Peserta didik dapat menjelaskan makna sila-sila Pancasila dan menerapkannya.",
  "pp-5-norma":
    "Peserta didik dapat membedakan jenis norma dan menaatinya dalam kehidupan sehari-hari.",
  "pp-6-bhinneka":
    "Peserta didik dapat menghargai keberagaman dan menjaga persatuan bangsa.",
  "pp-7-hak-kewajiban":
    "Peserta didik dapat membedakan hak dan kewajiban warga negara serta melaksanakannya secara seimbang.",
  "pp-8-demokrasi":
    "Peserta didik dapat menjelaskan pelaksanaan demokrasi dan musyawarah di Indonesia.",
  "pp-9-nkri":
    "Peserta didik dapat menjelaskan bentuk, dasar, dan tujuan Negara Kesatuan Republik Indonesia.",

  "eng-4-kosakata-dasar":
    "Peserta didik dapat mengenali kosakata bahasa Inggris di lingkungan terdekat.",
  "eng-5-anggota-tubuh":
    "Peserta didik dapat mengenali nama anggota tubuh dan kegiatan sehari-hari dalam bahasa Inggris.",
  "eng-6-angka-waktu":
    "Peserta didik dapat mengenali angka dan keterangan waktu dalam bahasa Inggris.",
  "bd-5-kata-kerja-daerah":
    "Peserta didik dapat memahami kata kerja bahasa daerah.",
  "bd-6-kata-benda-daerah":
    "Peserta didik dapat memahami kata benda bahasa daerah.",
  "bd-8-aksara-ungkapan":
    "Peserta didik dapat memahami aksara dan ungkapan bahasa daerah.",
  "bd-9-kawih-sisindiran":
    "Peserta didik dapat memahami kawih, tembang, dan sisindiran daerah.",
  "sb-4-lagu-tari-daerah":
    "Peserta didik dapat mengenali lagu dan tari daerah Nusantara.",
  "sb-6-musik-dasar":
    "Peserta didik dapat menjelaskan unsur dasar musik.",
  "sb-7-tari-pertunjukan":
    "Peserta didik dapat menjelaskan unsur pertunjukan tari.",
  "sb-9-rupa-terapan":
    "Peserta didik dapat membedakan seni rupa murni dan terapan.",
  "pjok-5-atletik":
    "Peserta didik dapat menjelaskan nomor dan teknik dasar atletik.",
  "pjok-6-senam-kesehatan":
    "Peserta didik dapat menjelaskan gerakan senam dan pola hidup sehat.",
  "pjok-8-kebugaran-ritmik":
    "Peserta didik dapat menjelaskan latihan kebugaran dan aktivitas ritmik.",
  "pjok-9-kesehatan-pergaulan":
    "Peserta didik dapat menjelaskan kesehatan diri dan pergaulan sehat.",

  "pjok-4-bola-kecil":
    "Peserta didik dapat menjelaskan aturan dan alat permainan bola kecil.",
  "pjok-4-pola-hidup-sehat":
    "Peserta didik dapat menjelaskan gizi seimbang dan kebiasaan hidup sehat.",
  "pjok-5-kebugaran":
    "Peserta didik dapat menjelaskan komponen kebugaran jasmani dan cara melatihnya.",
  "pjok-5-bola-besar":
    "Peserta didik dapat menjelaskan aturan permainan bola besar.",
  "pjok-6-penyakit-menular":
    "Peserta didik dapat menjelaskan penyebab, penularan, dan pencegahan penyakit menular.",
  "pjok-7-kebugaran":
    "Peserta didik dapat menjelaskan bentuk latihan kebugaran sesuai tujuannya.",
  "pjok-8-kesehatan-diri":
    "Peserta didik dapat menjelaskan dampak kebiasaan buruk bagi kesehatan diri.",
  "pjok-9-bahaya-napza":
    "Peserta didik dapat menjelaskan golongan, efek, dan akibat hukum penyalahgunaan napza.",
  "pjok-6-tes-kebugaran":
    "Peserta didik dapat menjelaskan butir tes kebugaran dan kemampuan yang diukurnya.",
  "pjok-7-kesehatan-lingkungan":
    "Peserta didik dapat menjelaskan cara menjaga kesehatan lingkungan.",
  "pjok-8-rekreasi-sehat":
    "Peserta didik dapat menjelaskan kegiatan rekreasi yang menyehatkan.",
  "pjok-9-pertolongan-pertama":
    "Peserta didik dapat menjelaskan pertolongan pertama pada cedera ringan.",

  "expedition-4-jelajah-wilayah":
    "Peserta didik mengenali fakta dasar tentang tempat, lingkungan, sejarah, dan budaya Nusantara.",
  "expedition-5-jelajah-wilayah":
    "Peserta didik menghubungkan nama tempat dengan fakta tentang lingkungan dan kehidupan masyarakat.",
  "expedition-6-jelajah-wilayah":
    "Peserta didik menjelaskan hubungan sederhana antara tempat, lingkungan, sejarah, dan budaya Nusantara.",
  "expedition-7-jelajah-wilayah":
    "Peserta didik memahami informasi wilayah dan kehidupan masyarakat melalui pertanyaan kontekstual.",
  "expedition-8-jelajah-wilayah":
    "Peserta didik menggunakan pengetahuan tentang wilayah, sejarah, dan budaya untuk menjawab pertanyaan kontekstual.",
  "expedition-9-jelajah-wilayah":
    "Peserta didik menerapkan pengetahuan tentang wilayah, sejarah, dan budaya untuk menjawab pertanyaan kontekstual.",

  "inf-7-dekomposisi":
    "Peserta didik dapat menguraikan masalah komputasional menjadi bagian yang terkelola dan saling terkait.",
  "inf-7-algoritma":
    "Peserta didik dapat menyusun dan menguji urutan instruksi yang jelas untuk menyelesaikan masalah.",
  "inf-7-data":
    "Peserta didik dapat mengumpulkan, mengelompokkan, dan menyajikan data dengan konteks yang jelas.",
  "inf-7-sistem-komputer":
    "Peserta didik dapat menjelaskan alur masukan, pemrosesan, keluaran, dan penyimpanan pada sistem komputer.",
  "inf-7-jaringan":
    "Peserta didik dapat menjelaskan pertukaran data melalui jaringan dan menggunakan layanan digital dengan aman.",
  "inf-7-warga-digital":
    "Peserta didik dapat menjaga privasi, keamanan akun, dan tanggung jawab saat berkomunikasi digital.",
  "inf-8-pola-algoritma":
    "Peserta didik dapat menemukan pola dan abstraksi untuk menyusun solusi yang lebih ringkas.",
  "inf-8-olah-data":
    "Peserta didik dapat mengolah data dengan rumus serta memeriksa kewajaran hasilnya.",
  "inf-8-sistem-data":
    "Peserta didik dapat menjelaskan cara sistem komputer memproses dan menyimpan data.",
  "inf-8-verifikasi-digital":
    "Peserta didik dapat memeriksa sumber, waktu, konteks, dan bukti pada informasi digital.",
  "inf-8-program":
    "Peserta didik dapat menggunakan percabangan, pengulangan, dan pengujian pada program sederhana.",
  "inf-8-hak-cipta":
    "Peserta didik dapat menghormati privasi dan ketentuan hak cipta saat membuat karya digital.",
  "inf-9-model-simulasi":
    "Peserta didik dapat membuat model komputasional sederhana dan menjelaskan asumsi serta batasnya.",
  "inf-9-analisis-data":
    "Peserta didik dapat menilai pola data dengan memperhatikan sebaran, sampel, satuan, dan metode.",
  "inf-9-jaringan-keamanan":
    "Peserta didik dapat menilai risiko jaringan dan menerapkan perlindungan akun serta data.",
  "inf-9-rancang-program":
    "Peserta didik dapat merancang, menguji, dan memperbaiki program berdasarkan kebutuhan dan bukti.",
  "inf-9-dampak-teknologi":
    "Peserta didik dapat menimbang manfaat, risiko, akses, privasi, dan dampak sosial teknologi.",
  "inf-9-proyek-digital":
    "Peserta didik dapat mengembangkan solusi digital secara kolaboratif melalui purwarupa dan pengujian pengguna.",

};

/**
 * Mengubah deskripsi tujuan menjadi kalimat yang ditujukan KEPADA anak.
 *
 * Deskripsi kurikulum ditulis dalam orang ketiga ("Peserta didik dapat ...")
 * karena memang untuk dokumen resmi. Membacakannya apa adanya kepada anak
 * terasa seperti membaca berkas administrasi. Di sini awalan itu dibuang
 * sehingga kalimatnya berbicara langsung kepada anak.
 *
 * Mengembalikan null bila tujuan tidak dikenal — pemanggil harus menangani
 * kasus itu, bukan menampilkan kalimat kosong.
 */
export function objectivePhrase(objectiveId: string): string | null {
  const description = OBJECTIVE_DESCRIPTIONS[objectiveId];
  if (!description) return null;

  const phrase = description.replace(/^Peserta didik (?:dapat )?/, "");

  // Buang titik di akhir: kalimat ini akan disisipkan ke kalimat lain.
  return phrase.replace(/\.$/, "");
}
