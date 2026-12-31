/** Soal tambahan terkurasi untuk melengkapi sesi ujian 20 soal. */
import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

function keluarga(
  id: string,
  subjectId: string,
  grade: number,
  objectiveId: string,
  daftar: readonly Butir[],
  count = daftar.length
): QuestionFamily {
  return keluargaDariDaftar({
    id,
    subjectId,
    grade,
    objectiveId,
    count,
    daftar,
    prompt: (item) => item.tanya,
    pembuka: "Perhatikan konsep yang ditanyakan.",
    hint: "Kenali konsep atau aturan yang menjadi petunjuk pada pertanyaan.",
    difficultyMix: { 1: 40, 2: 40, 3: 20, 4: 0, 5: 0 },
  });
}

export const SESSION_COVERAGE_FAMILIES: readonly QuestionFamily[] = [
  // Bahasa Daerah: mengisi kekurangan tiap jenjang dengan kosakata dan tradisi tutur.
  keluarga("coverage-bd4", "bahasa-daerah", 4, "bd-4-kosakata-daerah", [
    b("Dalam percakapan bahasa Sunda, ‘punten’ biasa dipakai untuk menyampaikan apa?", "permisi", "‘Punten’ dipakai saat meminta izin atau melewati orang lain dengan sopan."),
    b("Ungkapan Sunda ‘hatur nuhun’ berarti apa?", "terima kasih", "‘Hatur nuhun’ adalah ungkapan untuk menyampaikan rasa terima kasih."),
    b("Apa arti sapaan Sunda ‘wilujeng enjing’?", "selamat pagi", "‘Enjing’ berarti pagi; ungkapan lengkapnya digunakan untuk menyapa pada pagi hari."),
    b("Dalam bahasa Sunda, kata ‘abdi’ berarti siapa?", "saya", "‘Abdi’ adalah kata ganti orang pertama yang santun dalam bahasa Sunda."),
  ]),
  keluarga("coverage-bd5", "bahasa-daerah", 5, "bd-5-kata-kerja-daerah", [
    b("Kata Jawa ‘mlaku’ menyatakan kegiatan apa?", "berjalan", "‘Mlaku’ adalah kata kerja bahasa Jawa yang berarti berjalan."),
    b("Apa arti kata Jawa ‘mangan’?", "makan", "‘Mangan’ menyatakan kegiatan makan dalam ragam ngoko bahasa Jawa."),
    b("Kata Jawa ‘turu’ berarti kegiatan apa?", "tidur", "‘Turu’ adalah kata kerja bahasa Jawa untuk tidur."),
    b("Apa arti kata Jawa ‘maca’?", "membaca", "‘Maca’ berarti membaca; kata ini menyatakan suatu tindakan."),
  ]),
  keluarga("coverage-bd6", "bahasa-daerah", 6, "bd-6-kata-benda-daerah", [
    b("Dalam bahasa Jawa, ‘omah’ berarti apa?", "rumah", "‘Omah’ adalah kata benda bahasa Jawa yang berarti rumah."),
    b("Apa arti kata Jawa ‘banyu’?", "air", "‘Banyu’ berarti air, yaitu benda cair yang digunakan dalam kehidupan sehari-hari."),
    b("Kata Jawa ‘wit’ merujuk pada apa?", "pohon", "‘Wit’ adalah kata benda bahasa Jawa yang berarti pohon."),
    b("Apa arti kata Jawa ‘dalan’?", "jalan", "‘Dalan’ berarti jalan, tempat orang atau kendaraan melintas."),
  ]),
  keluarga("coverage-bd7", "bahasa-daerah", 7, "bd-7-unggah-ungguh", [
    b("Saat berbicara kepada orang yang lebih tua, pilihan bahasa Jawa yang lebih santun adalah?", "krama", "Ragam krama dipakai untuk menunjukkan rasa hormat kepada lawan bicara."),
    b("Dalam unggah-ungguh Jawa, ‘panjenengan’ merupakan sapaan yang lebih santun untuk?", "kamu atau Anda", "‘Panjenengan’ adalah kata ganti orang kedua yang menghormati lawan bicara."),
    b("Kata krama ‘dahar’ berarti kegiatan apa?", "makan", "‘Dahar’ merupakan bentuk santun untuk menyebut kegiatan makan."),
    b("Kata krama ‘sare’ berarti kegiatan apa?", "tidur", "‘Sare’ adalah bentuk santun untuk menyebut tidur."),
    b("Mengapa ragam bahasa perlu disesuaikan dengan lawan bicara?", "agar tutur kata menunjukkan kesantunan", "Pilihan ragam tutur membantu pembicara menunjukkan hormat sesuai hubungan sosial."),
    b("Dalam percakapan santun, sebelum menyela orang lain sebaiknya kita?", "meminta izin terlebih dahulu", "Meminta izin menjaga percakapan tetap hormat dan memberi ruang kepada lawan bicara."),
    b("Kata ‘matur nuwun’ dalam bahasa Jawa digunakan untuk?", "mengucapkan terima kasih", "‘Matur nuwun’ adalah ungkapan terima kasih dalam bahasa Jawa."),
    b("Sikap yang tepat ketika tidak memahami ungkapan daerah adalah?", "bertanya dengan sopan tentang artinya", "Bertanya dengan sopan membantu memahami bahasa tanpa merendahkan penuturnya."),
  ]),
  keluarga("coverage-bd8", "bahasa-daerah", 8, "bd-8-aksara-ungkapan", [
    b("Aksara daerah yang digunakan untuk menulis bahasa Jawa disebut?", "Aksara Jawa", "Aksara Jawa adalah sistem tulisan tradisional untuk menuliskan bahasa Jawa."),
    b("Aksara Sunda baku dikenal dengan nama?", "Aksara Sunda", "Aksara Sunda merupakan sistem tulisan daerah yang digunakan untuk bahasa Sunda."),
    b("Apa fungsi tanda vokal dalam penulisan aksara daerah?", "mengubah atau melengkapi bunyi vokal", "Tanda vokal membantu menunjukkan bunyi vokal yang menyertai aksara dasar."),
    b("Ungkapan daerah yang diwariskan secara lisan perlu dipahami bersama?", "arti dan konteks penggunaannya", "Arti dan konteks membantu kita memakai ungkapan secara tepat, bukan sekadar menghafalnya."),
    b("Apa yang sebaiknya dilakukan saat menyalin aksara daerah yang belum dikenal?", "memeriksa bentuk dan urutan aksara pada sumber tepercaya", "Bentuk aksara yang mirip dapat berbeda bunyi; pemeriksaan sumber mencegah salah tulis."),
    b("Cerita daerah yang disampaikan turun-temurun secara lisan termasuk?", "tradisi lisan", "Tradisi lisan diwariskan melalui tuturan, cerita, atau pertunjukan dari generasi ke generasi."),
    b("Mengapa bahasa daerah penting dicatat dan dipelajari?", "agar pengetahuan dan ungkapan lokal tetap diwariskan", "Pencatatan dan pembelajaran membantu bahasa serta pengetahuan lokal terus digunakan."),
    b("Saat menemukan dua variasi ejaan bahasa daerah, langkah yang tepat adalah?", "memeriksa pedoman atau sumber bahasa daerah tersebut", "Pedoman dan sumber lokal membantu membedakan variasi yang sah dari kesalahan penyalinan."),
  ]),
  keluarga("coverage-bd9", "bahasa-daerah", 9, "bd-9-kawih-sisindiran", [
    b("Dalam tradisi Sunda, nyanyian yang memiliki aturan dan makna tertentu disebut?", "kawih", "Kawih merupakan bentuk nyanyian Sunda yang disampaikan dengan lagu dan lirik."),
    b("Sisindiran biasanya menyampaikan pesan melalui?", "sampiran dan isi", "Sisindiran memakai bagian sampiran sebagai pengantar sebelum pesan pada bagian isi."),
    b("Apa yang perlu diperhatikan ketika menafsirkan sisindiran?", "hubungan sampiran dengan pesan pada bagian isi", "Makna utama sisindiran terdapat pada isi, sementara sampiran membentuk pengantar dan pola."),
    b("Tembang daerah diwariskan terutama melalui kegiatan?", "menyanyikan dan mempelajarinya bersama", "Praktik bersama membantu menjaga cara menyanyikan dan memahami tembang."),
    b("Jika lirik kawih memakai ungkapan kiasan, pembaca perlu mencari?", "makna yang dimaksud dalam konteks lirik", "Ungkapan kiasan tidak selalu bermakna harfiah; konteks lirik membantu menafsirkannya."),
    b("Sikap yang tepat saat mempelajari tembang dari daerah lain adalah?", "menghargai makna dan cara penyampaiannya", "Menghargai konteks budaya membuat pembelajaran tradisi lebih cermat dan santun."),
  ]),

  // Bahasa Indonesia: tiap paket menambah latihan yang sesuai tujuan kelasnya.
  keluarga("coverage-bi5", "bahasa-indonesia", 5, "bi-5-kalimat-efektif", [
    b("Kalimat yang paling efektif adalah?", "Siswa membaca buku di perpustakaan.", "Kalimat efektif menyampaikan satu gagasan dengan susunan yang jelas dan tidak berlebihan."),
    b("Perbaikan kalimat ‘Para siswa-siswa sedang belajar’ adalah?", "Para siswa sedang belajar.", "Kata ‘para’ sudah menyatakan jamak, sehingga kata ‘siswa’ tidak perlu diulang."),
    b("Kalimat ‘Ibu pergi ke pasar untuk membeli sayur’ menjadi efektif karena?", "subjek, tindakan, dan tujuan tersampaikan jelas", "Kalimat efektif memiliki hubungan yang jelas antara pelaku, tindakan, dan keterangan."),
    b("Kata yang sebaiknya dihapus dari ‘Ia naik ke atas tangga’ agar hemat adalah?", "ke atas", "Kata ‘naik’ sudah menunjukkan gerak ke tempat lebih tinggi; ‘ke atas’ mengulang makna."),
    b("Kalimat ‘Buku itu saya sudah baca’ lebih efektif menjadi?", "Saya sudah membaca buku itu.", "Susunan subjek dan predikat yang jelas membuat informasi mudah dipahami."),
    b("Mengapa kalimat efektif menghindari pengulangan kata yang tidak perlu?", "agar gagasan lebih ringkas dan mudah dipahami", "Pengulangan yang tidak menambah makna dapat membuat kalimat bertele-tele."),
  ]),
  keluarga("coverage-bi6", "bahasa-indonesia", 6, "bi-6-kata-baku", [
    b("Bentuk baku dari ‘apotik’ adalah?", "apotek", "Bentuk baku yang tercatat dalam bahasa Indonesia ialah ‘apotek’."),
    b("Bentuk baku dari ‘ijin’ adalah?", "izin", "Kata baku yang digunakan ialah ‘izin’, bukan ‘ijin’."),
    b("Bentuk baku dari ‘resiko’ adalah?", "risiko", "Penulisan baku kata tersebut adalah ‘risiko’."),
    b("Bentuk baku dari ‘aktifitas’ adalah?", "aktivitas", "Kata baku ditulis ‘aktivitas’ dengan huruf v."),
  ]),
  keluarga("coverage-bi7", "bahasa-indonesia", 7, "bi-7-jenis-teks", [
    b("Teks yang menyampaikan langkah melakukan sesuatu secara berurutan disebut teks?", "prosedur", "Teks prosedur memandu pembaca melalui tahapan untuk mencapai tujuan."),
    b("Teks yang menggambarkan ciri suatu tempat atau benda secara rinci disebut?", "teks deskripsi", "Teks deskripsi melukiskan objek agar pembaca dapat membayangkan cirinya."),
    b("Tujuan utama teks narasi adalah?", "menceritakan rangkaian peristiwa", "Teks narasi menyusun peristiwa, biasanya dengan tokoh dan urutan waktu."),
    b("Teks yang memaparkan alasan untuk meyakinkan pembaca disebut teks?", "persuasi", "Teks persuasi mengajak pembaca melalui alasan atau ajakan yang mendukung pendapat."),
    b("Teks laporan hasil pengamatan sebaiknya berisi?", "informasi berdasarkan hasil pengamatan", "Laporan pengamatan menyajikan fakta yang ditemukan, bukan dugaan yang tidak diuji."),
    b("Apa pembeda utama teks eksplanasi dari teks deskripsi?", "teks eksplanasi menjelaskan proses atau sebab terjadinya fenomena", "Teks eksplanasi menerangkan bagaimana atau mengapa suatu fenomena terjadi."),
  ]),
  keluarga("coverage-bi8", "bahasa-indonesia", 8, "bi-8-teks-berita", [
    b("Unsur berita yang menjawab pertanyaan ‘di mana’ adalah?", "tempat kejadian", "Unsur ‘di mana’ menunjukkan lokasi peristiwa yang diberitakan."),
    b("Informasi ‘kapan peristiwa terjadi’ dalam berita disebut unsur?", "waktu", "Unsur waktu menjelaskan kapan suatu peristiwa berlangsung."),
    b("Bagian awal berita yang merangkum informasi terpenting disebut?", "teras berita", "Teras berita merangkum pokok informasi agar pembaca segera memahami inti peristiwa."),
    b("Mengapa berita perlu membedakan fakta dari pendapat?", "agar pembaca mengetahui informasi dan penilaian secara jelas", "Fakta dapat diperiksa, sedangkan pendapat menyatakan penilaian atau sudut pandang."),
    b("Sebelum menerbitkan berita, informasi penting sebaiknya?", "diperiksa melalui sumber yang dapat dipercaya", "Pemeriksaan sumber membantu mencegah informasi keliru tersebar sebagai berita."),
    b("Judul berita yang baik seharusnya?", "mewakili isi berita secara jelas", "Judul perlu sesuai isi agar pembaca tidak mendapat gambaran yang menyesatkan."),
  ]),
  keluarga("coverage-bi9", "bahasa-indonesia", 9, "bi-9-teks-pidato", [
    b("Bagian pidato yang menyapa hadirin dan membuka pembicaraan disebut?", "pembukaan", "Pembukaan memperkenalkan topik dan membangun kesiapan pendengar."),
    b("Bagian pidato yang memuat alasan dan uraian utama disebut?", "isi", "Isi pidato mengembangkan gagasan, alasan, dan bukti yang mendukung topik."),
    b("Ajakan dalam pidato persuasif sebaiknya disertai?", "alasan yang relevan", "Alasan membantu pendengar memahami mengapa ajakan itu patut dipertimbangkan."),
    b("Mengapa pidato perlu menyesuaikan bahasa dengan pendengarnya?", "agar pesan mudah dipahami dan sesuai situasi", "Pilihan bahasa yang sesuai membantu pesan diterima oleh pendengar yang dituju."),
    b("Pernyataan yang dapat memperkuat pidato persuasif adalah?", "data yang relevan dan dapat diperiksa", "Data yang relevan memberi dasar yang lebih kuat daripada klaim tanpa bukti."),
    b("Bagian akhir pidato biasanya berisi?", "simpulan, harapan, atau ajakan penutup", "Penutup merangkum pesan dan mengakhiri pidato dengan jelas."),
  ]),

  // Bahasa Inggris: kosakata dan tata bahasa dasar sesuai tahap belajar.
  keluarga("coverage-en4", "bahasa-inggris", 4, "eng-4-kosakata-dasar", [
    b("What is the English word for ‘merah’?", "red", "‘Red’ is the English color word for merah."),
    b("What is the English word for ‘buku’?", "book", "‘Book’ means buku in English."),
    b("How do you say ‘terima kasih’ in English?", "thank you", "‘Thank you’ is used to express gratitude."),
    b("What is the English word for ‘sekolah’?", "school", "‘School’ means sekolah in English."),
  ]),
  keluarga("coverage-en5", "bahasa-inggris", 5, "eng-5-anggota-tubuh", [
    b("Which body part do you use to hear?", "ears", "Ears receive sound and are used for hearing."),
    b("Which body part do you use to smell?", "nose", "The nose helps us smell."),
    b("What is the English word for ‘bahu’?", "shoulder", "‘Shoulder’ means bahu in English."),
    b("Which body part bends between your hand and upper arm?", "elbow", "The elbow is the joint between the upper arm and forearm."),
  ]),
  keluarga("coverage-en6", "bahasa-inggris", 6, "eng-6-angka-waktu", [
    b("How many minutes are there in one hour?", "sixty", "One hour contains sixty minutes."),
    b("Which day comes after Tuesday?", "Wednesday", "Wednesday follows Tuesday in the days of the week."),
    b("What time is ‘pukul tujuh pagi’ in English?", "seven a.m.", "A.m. refers to the time from midnight up to before noon."),
    b("How many months are there in one year?", "twelve", "A calendar year has twelve months."),
  ]),
  keluarga("coverage-en8", "bahasa-inggris", 8, "eng-8-tenses", [
    b("Choose the correct sentence about a habit: ‘She ___ to school every day.’", "goes", "For a singular subject in the simple present, the verb usually takes -s or -es."),
    b("Complete the past event: ‘We ___ the museum yesterday.’", "visited", "‘Yesterday’ signals a completed past event; the regular verb takes -ed."),
    b("Choose the correct past form: ‘They ___ football last Sunday.’", "played", "The sentence describes a finished event in the past, so ‘play’ becomes ‘played’."),
    b("Complete the routine: ‘I ___ breakfast at seven.’", "eat", "With ‘I’ in the simple present, use the base form ‘eat’."),
    b("Choose the correct form: ‘He ___ his homework last night.’", "did", "‘Last night’ marks past time; the past form of ‘do’ is ‘did’."),
    b("Complete the present habit: ‘My friends ___ books after class.’", "read", "A plural subject uses the base verb in the simple present."),
  ]),
  keluarga("coverage-en9", "bahasa-inggris", 9, "eng-9-announcement", [
    b("In an announcement, what does ‘Please arrive by 8 a.m.’ tell readers?", "the latest arrival time", "‘By 8 a.m.’ sets the latest time readers should arrive."),
    b("Which detail helps readers know where an event takes place?", "the venue", "The venue gives the place where an event is held."),
    b("What is the purpose of a contact person in an announcement?", "to provide someone readers can ask for information", "A contact person helps readers get details or clarification."),
    b("Which sentence clearly states a date?", "The meeting is on 12 March.", "A date tells readers when the meeting takes place."),
    b("Why should an announcement include its audience?", "so the intended readers know the message is for them", "The audience identifies who should pay attention or respond."),
    b("A school notice says ‘Bring your permission slip’. What should students do?", "bring the permission slip", "An announcement gives information or instructions; this sentence asks students to bring the form."),
  ]),

  // Ilmu Pengetahuan Alam/IPAS.
  keluarga("coverage-ipa7", "ipa", 7, "ipa-7-suhu-kalor", [
    b("Alat untuk mengukur suhu disebut?", "termometer", "Termometer digunakan untuk mengukur suhu suatu benda atau lingkungan."),
    b("Satuan suhu pada skala Celsius ditulis dengan lambang?", "°C", "Lambang °C menyatakan derajat Celsius."),
    b("Kalor berpindah dari benda bersuhu?", "lebih tinggi ke lebih rendah", "Kalor secara alami mengalir dari suhu lebih tinggi menuju suhu lebih rendah."),
    b("Bahan yang sulit menghantarkan kalor disebut?", "isolator", "Isolator menghambat perpindahan kalor, misalnya gagang panci tertentu."),
  ], 1),
  keluarga("coverage-ipa8", "ipa", 8, "ipa-8-fotosintesis", [
    b("Gas yang diserap tumbuhan dari udara untuk fotosintesis adalah?", "karbon dioksida", "Tumbuhan menggunakan karbon dioksida dan air dengan bantuan cahaya untuk membentuk glukosa."),
    b("Zat hijau daun yang menangkap energi cahaya disebut?", "klorofil", "Klorofil menyerap energi cahaya yang dibutuhkan dalam fotosintesis."),
    b("Sumber energi utama bagi fotosintesis adalah?", "cahaya matahari", "Energi cahaya membantu tumbuhan mengubah bahan baku menjadi glukosa."),
    b("Salah satu hasil fotosintesis yang dilepas ke udara adalah?", "oksigen", "Fotosintesis menghasilkan glukosa dan melepaskan oksigen."),
  ], 1),
  keluarga("coverage-ipa9", "ipa", 9, "ipa-9-listrik", [
    b("Satuan kuat arus listrik dalam SI adalah?", "ampere", "Kuat arus listrik diukur dalam ampere, disingkat A."),
    b("Satuan beda potensial listrik adalah?", "volt", "Beda potensial atau tegangan listrik diukur dalam volt."),
    b("Alat untuk mengukur kuat arus yang dipasang seri disebut?", "amperemeter", "Amperemeter mengukur arus dan dipasang seri dengan komponen rangkaian."),
    b("Bahan yang mudah menghantarkan arus listrik disebut?", "konduktor", "Konduktor memungkinkan muatan listrik bergerak dengan relatif mudah."),
  ], 1),
  keluarga("coverage-ipas4", "ipas", 4, "ipas-4-siklus-air", [
    b("Air yang meresap melewati permukaan tanah menuju lapisan di bawahnya mengalami?", "infiltrasi", "Infiltrasi adalah proses masuknya air ke dalam tanah."),
    b("Perubahan uap air menjadi titik air pada permukaan dingin disebut?", "kondensasi", "Saat mendingin, uap air berubah menjadi cairan melalui kondensasi."),
    b("Air yang jatuh dari awan ke permukaan bumi disebut?", "presipitasi", "Presipitasi mencakup turunnya air dari awan, termasuk hujan."),
    b("Energi yang membantu air menguap dalam siklus air berasal terutama dari?", "matahari", "Panas matahari menggerakkan penguapan dalam siklus air."),
  ], 2),
  keluarga("coverage-ipas5", "ipas", 5, "ipas-5-flora-fauna-nusantara", [
    b("Tumbuhan yang hidup alami di hutan hujan Sumatra dan dikenal sebagai bunga berukuran sangat besar adalah?", "Rafflesia", "Rafflesia hidup di hutan tropis Asia Tenggara, termasuk Sumatra; bunga ini berbeda dari tumbuhan berbunga biasa karena bersifat parasit."),
    b("Apa tujuan kawasan konservasi bagi satwa liar?", "melindungi habitat dan kelangsungan hidup satwa", "Kawasan konservasi membantu menjaga habitat serta populasi satwa dan tumbuhan."),
    b("Komodo hidup alami di wilayah Indonesia bagian?", "Nusa Tenggara Timur", "Sebaran alami komodo terdapat pada beberapa pulau di Nusa Tenggara Timur."),
    b("Apa yang dimaksud habitat suatu hewan?", "tempat hidup yang menyediakan kebutuhan hidupnya", "Habitat menyediakan kondisi dan sumber daya yang dibutuhkan hewan untuk hidup."),
  ], 2),
  keluarga("coverage-ipas6", "ipas", 6, "ipas-6-budaya-nusantara", [
    b("Rumah adat, bahasa, dan tarian daerah merupakan contoh?", "keragaman budaya", "Bahasa, rumah adat, dan seni menunjukkan beragam cara hidup dan berkarya masyarakat."),
    b("Sikap yang tepat ketika teman menampilkan kesenian daerahnya adalah?", "menghargai dan menyimak dengan baik", "Menghormati kesenian daerah membantu menjaga hubungan baik di tengah keberagaman."),
    b("Bahasa daerah merupakan bagian dari?", "warisan budaya masyarakat", "Bahasa menyimpan cara berkomunikasi dan pengetahuan yang diwariskan masyarakat."),
    b("Contoh tindakan menjaga budaya lokal adalah?", "mempelajari dan menggunakan bahasa daerah dengan hormat", "Penggunaan yang tepat membantu bahasa tetap dikenal dan dihargai."),
  ], 2),

  // IPS kelas 7–9.
  keluarga("coverage-ips7", "ips", 7, "ips-7-kerja-sama-asean", [
    b("ASEAN dibentuk untuk memperkuat kerja sama negara-negara di kawasan?", "Asia Tenggara", "ASEAN merupakan organisasi kerja sama negara-negara Asia Tenggara."),
    b("Saat negara ASEAN menghadapi bencana lintas batas, kerja sama dapat membantu melalui?", "koordinasi dan bantuan kemanusiaan", "Koordinasi membantu negara menyalurkan bantuan dan menangani dampak bencana bersama."),
    b("Sekretariat ASEAN berkedudukan di kota?", "Jakarta", "Sekretariat ASEAN berada di Jakarta, Indonesia."),
    b("Pertemuan antarnegara untuk membicarakan masalah kawasan merupakan bentuk?", "dialog dan kerja sama", "Dialog memberi ruang bagi negara untuk bertukar pandangan dan mencari langkah bersama."),
  ], 2),
  keluarga("coverage-ips8", "ips", 8, "ips-8-kerajaan-nusantara", [
    b("Prasasti Kedukan Bukit merupakan salah satu sumber sejarah tentang?", "Sriwijaya", "Prasasti Kedukan Bukit menjadi sumber penting untuk mempelajari Sriwijaya."),
    b("Mengapa pelabuhan penting bagi kerajaan maritim?", "menjadi tempat kegiatan pelayaran dan perdagangan", "Pelabuhan menghubungkan kapal, pedagang, barang, dan wilayah di jalur laut."),
    b("Candi Borobudur merupakan peninggalan bercorak agama?", "Buddha", "Borobudur adalah candi Buddha yang dibangun pada masa wangsa Syailendra."),
    b("Sumber sejarah berupa tulisan pada batu atau logam disebut?", "prasasti", "Prasasti adalah tulisan yang dipahat pada bahan keras dan dapat menjadi sumber sejarah."),
  ], 2),
  keluarga("coverage-ips9", "ips", 9, "ips-9-globalisasi", [
    b("Berita yang menyebar cepat melalui internet menunjukkan globalisasi pada bidang?", "informasi dan komunikasi", "Teknologi komunikasi membuat informasi dapat berpindah lintas wilayah dengan cepat."),
    b("Salah satu cara menyikapi informasi global adalah?", "memeriksa sumber dan membandingkan informasi", "Pemeriksaan sumber membantu membedakan informasi tepercaya dari kabar keliru."),
    b("Perdagangan barang antarnegara merupakan hubungan global di bidang?", "ekonomi", "Perdagangan lintas negara menghubungkan kegiatan ekonomi berbagai masyarakat."),
    b("Menggunakan teknologi komunikasi untuk belajar bersama teman di negara lain menunjukkan hubungan?", "lintas negara", "Teknologi memungkinkan orang berinteraksi melampaui batas wilayah negara."),
  ], 2),

  // Pendidikan Pancasila.
  keluarga("coverage-pp5", "pendidikan-pancasila", 5, "pp-5-norma", [
    b("Aturan yang bersumber dari ajaran agama disebut norma?", "agama", "Norma agama bersumber dari ajaran dan keyakinan agama."),
    b("Aturan resmi yang dibuat lembaga berwenang dan memiliki sanksi tegas disebut norma?", "hukum", "Norma hukum dibuat atau ditetapkan oleh lembaga berwenang dan mengikat masyarakat."),
    b("Mengucapkan salam saat bertamu termasuk kebiasaan yang menjaga?", "kesopanan", "Norma kesopanan mengatur perilaku santun dalam hubungan sehari-hari."),
    b("Mengapa aturan kelas perlu disepakati bersama?", "agar semua memahami tanggung jawab dan batas perilaku", "Kesepakatan membantu anggota kelas mengetahui aturan yang berlaku dan alasan menaatinya."),
  ]),
  keluarga("coverage-pp6", "pendidikan-pancasila", 6, "pp-6-bhinneka", [
    b("Semboyan Bhinneka Tunggal Ika mengajarkan bahwa perbedaan dapat hidup bersama dalam?", "persatuan", "Semboyan itu menegaskan keberagaman tetap berada dalam kesatuan bangsa."),
    b("Ketika teman menggunakan bahasa daerah yang berbeda, sikap yang tepat adalah?", "menghormati dan tidak mengejeknya", "Menghargai bahasa teman merupakan wujud sikap terhadap keberagaman."),
    b("Kerja kelompok yang membagi tugas tanpa membedakan latar belakang menunjukkan?", "gotong royong", "Gotong royong berarti bekerja bersama demi tujuan yang disepakati."),
    b("Mengapa musyawarah perlu memberi kesempatan setiap anggota berbicara?", "agar pertimbangan bersama didengar sebelum keputusan dibuat", "Mendengar berbagai pendapat membuat keputusan kelompok lebih dipertimbangkan."),
    b("Jika muncul perbedaan pendapat, langkah yang sesuai semangat persatuan adalah?", "mendengarkan alasan dan mencari kesepakatan", "Dialog membantu menyelesaikan perbedaan tanpa merusak hubungan."),
    b("Menghormati teman yang menjalankan tradisi berbeda membantu?", "menjaga kerukunan dalam keberagaman", "Saling menghormati membuat warga dapat hidup bersama dengan damai."),
  ]),
  keluarga("coverage-pp7", "pendidikan-pancasila", 7, "pp-7-hak-kewajiban", [
    b("Mendapat perlindungan dan rasa aman di sekolah merupakan contoh?", "hak", "Hak adalah sesuatu yang patut diterima seseorang."),
    b("Menjaga fasilitas kelas agar dapat dipakai bersama merupakan contoh?", "kewajiban", "Kewajiban adalah tanggung jawab yang perlu dilaksanakan."),
    b("Mengapa hak perlu dijalankan bersama kewajiban?", "agar kehidupan bersama berlangsung tertib dan adil", "Menjalankan tanggung jawab membantu menjaga hak orang lain."),
    b("Sebelum memakai fasilitas umum, kita berkewajiban untuk?", "menggunakannya dengan tertib dan merawatnya", "Fasilitas bersama perlu dijaga agar dapat digunakan oleh orang lain."),
  ]),
  keluarga("coverage-pp8", "pendidikan-pancasila", 8, "pp-8-demokrasi", [
    b("Dalam musyawarah, keputusan sebaiknya dibuat setelah peserta?", "menyampaikan dan mempertimbangkan pendapat", "Musyawarah memberi ruang untuk bertukar alasan sebelum kesepakatan diambil."),
    b("Jika mufakat belum tercapai, langkah yang dapat ditempuh sesuai aturan bersama adalah?", "melakukan pemungutan suara", "Pemungutan suara dapat digunakan bila disepakati dan mufakat belum tercapai."),
    b("Sikap yang tepat setelah pendapat kita tidak dipilih dalam musyawarah adalah?", "menerima keputusan bersama dengan tanggung jawab", "Menghormati keputusan yang dibuat melalui proses bersama menjaga kerja kelompok."),
    b("Pemilihan ketua kelas secara terbuka merupakan contoh praktik?", "demokrasi", "Demokrasi melibatkan partisipasi dalam menentukan keputusan atau wakil."),
    b("Mengapa keputusan mayoritas tetap perlu menghormati hak minoritas?", "agar keputusan tetap adil bagi semua pihak", "Demokrasi juga melindungi hak setiap orang, termasuk yang berbeda pendapat."),
    b("Dalam musyawarah, alasan yang baik seharusnya?", "berkaitan dengan masalah dan dapat dipertanggungjawabkan", "Alasan yang relevan membantu peserta menilai usulan secara masuk akal."),
  ]),
  keluarga("coverage-pp9", "pendidikan-pancasila", 9, "pp-9-nkri", [
    b("Bentuk negara Indonesia menurut UUD 1945 adalah?", "negara kesatuan", "Pasal 1 ayat (1) UUD 1945 menyatakan Indonesia ialah negara kesatuan berbentuk republik."),
    b("Apa kepanjangan NKRI?", "Negara Kesatuan Republik Indonesia", "NKRI adalah singkatan resmi dari Negara Kesatuan Republik Indonesia."),
    b("UUD 1945 menegaskan bahwa kedaulatan berada di tangan?", "rakyat", "Pasal 1 ayat (2) UUD 1945 menyatakan kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar."),
    b("Menghormati hukum di seluruh wilayah Indonesia membantu menjaga?", "ketertiban dan kehidupan bernegara", "Kepatuhan pada hukum mendukung ketertiban bersama dalam negara."),
  ]),

  // Seni dan Budaya.
  keluarga("coverage-sb4", "seni-budaya", 4, "sb-4-lagu-tari-daerah", [
    b("Gerak tari yang mengikuti ketukan musik menunjukkan hubungan gerak dengan?", "irama", "Irama memberi pola waktu yang dapat diikuti oleh gerak tari."),
    b("Lagu daerah biasanya diwariskan melalui kegiatan?", "menyanyikan dan mempelajarinya", "Praktik menyanyi membantu lagu daerah terus dikenal lintas generasi."),
    b("Apa yang perlu dilakukan sebelum menirukan tari daerah?", "mempelajari gerak dan konteksnya", "Memahami gerak dan konteks membantu kita menampilkan tari dengan hormat."),
    b("Alat yang menghasilkan bunyi untuk mengiringi tarian disebut?", "alat musik", "Alat musik menghasilkan bunyi yang dapat menjadi iringan tari."),
    b("Pola gerak yang dilakukan berulang dalam tari membantu membentuk?", "susunan gerak", "Pengulangan gerak dapat menjadi bagian dari pola atau rangkaian tari."),
    b("Saat menyanyikan lagu daerah, kita sebaiknya memperhatikan?", "lirik, nada, dan cara penyampaiannya", "Lirik, nada, dan penyampaian bersama-sama membentuk penampilan lagu."),
  ]),
  keluarga("coverage-sb5", "seni-budaya", 5, "sb-5-seni-rupa", [
    b("Garis, warna, bentuk, dan tekstur merupakan unsur?", "seni rupa", "Unsur-unsur tersebut digunakan untuk membentuk karya seni rupa."),
    b("Teknik menempelkan potongan bahan untuk membentuk gambar disebut?", "kolase", "Kolase dibuat dengan menempelkan beragam bahan pada bidang dasar."),
    b("Karya yang memiliki panjang dan lebar, tetapi tidak memiliki volume disebut?", "karya dua dimensi", "Karya dua dimensi memiliki dua ukuran utama: panjang dan lebar."),
    b("Apa fungsi sketsa sebelum membuat karya?", "mencoba dan merencanakan bentuk", "Sketsa membantu perupa merencanakan komposisi sebelum karya diselesaikan."),
    b("Permukaan yang terasa kasar atau halus berkaitan dengan unsur?", "tekstur", "Tekstur menunjukkan kesan permukaan yang dapat diraba atau dilihat."),
    b("Menata objek agar tampak seimbang dalam bidang gambar disebut mengatur?", "komposisi", "Komposisi adalah penataan unsur visual di dalam karya."),
  ]),
  keluarga("coverage-sb6", "seni-budaya", 6, "sb-6-musik-dasar", [
    b("Cepat atau lambatnya lagu disebut?", "tempo", "Tempo menunjukkan kecepatan musik dimainkan atau dinyanyikan."),
    b("Kuat atau lembutnya bunyi dalam musik disebut?", "dinamika", "Dinamika mengatur tingkat keras dan lembut bunyi."),
    b("Rangkaian bunyi teratur yang membentuk pola waktu disebut?", "irama", "Irama mengatur pola panjang-pendek dan tekanan bunyi dalam musik."),
    b("Rangkaian nada yang terdengar sebagai gagasan musikal disebut?", "melodi", "Melodi adalah rangkaian nada yang membentuk bagian musik yang dapat dikenali."),
    b("Apa yang dilakukan konduktor untuk membantu kelompok musik?", "memberi aba-aba tempo dan masuknya bagian musik", "Aba-aba konduktor membantu pemain menjaga tempo dan bermain bersama."),
    b("Bernyanyi bersama dengan beberapa suara berbeda disebut?", "paduan suara", "Paduan suara menyatukan beberapa penyanyi, sering dengan pembagian jenis suara."),
  ]),
  keluarga("coverage-sb7", "seni-budaya", 7, "sb-7-tari-pertunjukan", [
    b("Orang yang menata rangkaian gerak dalam sebuah tari disebut?", "koreografer", "Koreografer merancang atau menata gerak tari."),
    b("Benda yang digunakan penari untuk mendukung penyajian tari disebut?", "properti tari", "Properti tari membantu mendukung gerak atau makna pertunjukan."),
    b("Pola posisi dan perpindahan penari di ruang pentas disebut?", "pola lantai", "Pola lantai mengatur posisi serta jalur perpindahan penari."),
    b("Mengapa penari perlu berlatih bersama sebelum pertunjukan?", "agar gerak dan waktu tampil selaras", "Latihan bersama membantu penari menjaga keselarasan gerak dan irama."),
    b("Busana dalam pertunjukan tari dapat membantu menunjukkan?", "karakter atau konteks penyajian", "Busana menjadi unsur visual yang dapat mendukung karakter dan konteks tari."),
    b("Gerak tari yang memiliki maksud atau arti tertentu disebut gerak?", "maknawi", "Gerak maknawi menyampaikan maksud, berbeda dari gerak murni yang mengutamakan keindahan."),
  ]),
  keluarga("coverage-sb8", "seni-budaya", 8, "sb-8-musik-tradisional", [
    b("Angklung menghasilkan bunyi ketika dimainkan dengan cara?", "digoyangkan", "Tabung angklung bergetar saat alat digoyangkan sehingga menghasilkan bunyi."),
    b("Sasando merupakan alat musik petik yang dikenal berasal dari?", "Nusa Tenggara Timur", "Sasando dikenal sebagai alat musik tradisional dari Pulau Rote, Nusa Tenggara Timur."),
    b("Kolintang dimainkan dengan cara?", "dipukul", "Bilahan kolintang dibunyikan dengan dipukul menggunakan pemukul."),
    b("Tifa adalah alat musik berbentuk tabung yang dimainkan dengan?", "dipukul", "Tifa merupakan alat musik pukul yang banyak dikenal di wilayah timur Indonesia."),
    b("Apa yang membantu alat musik tradisional tetap dikenal generasi muda?", "mempelajari dan memainkannya", "Pembelajaran dan praktik memberi kesempatan tradisi musik terus digunakan."),
    b("Dalam ansambel, pemain perlu menjaga kesesuaian bunyi dengan?", "pola irama dan pemain lain", "Bermain bersama memerlukan perhatian terhadap irama dan bunyi kelompok."),
  ]),
  keluarga("coverage-sb9", "seni-budaya", 9, "sb-9-rupa-terapan", [
    b("Karya seni rupa yang dibuat dengan mempertimbangkan fungsi pakai disebut?", "seni rupa terapan", "Seni rupa terapan memadukan kegunaan dengan pertimbangan keindahan."),
    b("Kursi yang dirancang nyaman sekaligus menarik merupakan contoh?", "karya seni rupa terapan", "Kursi memiliki fungsi pakai dan dapat dirancang dengan nilai estetis."),
    b("Sebelum membuat produk kerajinan, perancang sebaiknya memahami?", "kebutuhan pengguna dan bahan yang tersedia", "Kebutuhan dan bahan memengaruhi fungsi serta cara pembuatan produk."),
    b("Mengapa bahan perlu dipilih sesuai fungsi benda?", "agar benda dapat digunakan dengan tepat dan aman", "Bahan yang sesuai membantu benda memenuhi fungsi dan ketahanannya."),
    b("Nilai guna sebuah desain berkaitan dengan?", "kemampuannya memenuhi kebutuhan pengguna", "Desain berguna ketika bentuk dan cara pakainya menjawab kebutuhan."),
    b("Apa yang perlu dilakukan setelah membuat rancangan produk?", "menguji fungsi dan memperbaiki bagian yang perlu", "Pengujian membantu menemukan kekurangan sebelum produk digunakan."),
  ]),
];
