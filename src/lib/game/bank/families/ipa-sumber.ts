/**
 * 60 soal IPA orisinal yang disusun dari capaian Fase D dan sumber sains terbuka.
 * Sumber memberi batas konsep dan fakta; skenario, pertanyaan, pilihan, dan
 * pembahasan ditulis ulang untuk Misi Nusantara dan sudah melalui pemeriksaan
 * editorial dalam sesi ini. Statusnya membedakan pemeriksaan editor ini dari
 * pengesahan reviewer manusia; keduanya tidak disamakan.
 */
import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { Butir } from "./daftar-terkurasi";
import type { BankEntry, QuestionFamily } from "../types";

const CP_IPA = "https://kurikulum.kemdikbud.go.id/file/cp/dasmen/14.%20CP%20IPA.pdf";
const FISIKA_KALOR = "https://openstax.org/books/physics/pages/11-2-heat-specific-heat-and-heat-transfer";
const BIOLOGI_FOTOSINTESIS = "https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis; https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules";
const FISIKA_LISTRIK = "https://openstax.org/books/physics/pages/19-section-summary; https://openstax.org/books/physics/pages/19-3-parallel-circuits";

function keluargaSumber(
  id: string,
  grade: number,
  objectiveId: string,
  daftar: readonly Butir[],
  sourceReference: string
): QuestionFamily {
  const family = keluargaDariDaftar({
    id,
    subjectId: "ipa",
    grade,
    objectiveId,
    count: daftar.length,
    daftar,
    prompt: (item) => item.tanya,
    pembuka: "Gunakan petunjuk pada situasi untuk menentukan konsep yang tepat.",
    hint: "Perhatikan perubahan, kondisi yang dibuat sama, atau hubungan antarbesaran dalam situasi.",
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
            notes: "Diperiksa: kejelasan konteks, satu kunci terbaik, ketepatan alasan, dan kesesuaian objective.",
          },
        },
      };
    },
  };
}

const SUHU_KALOR = [
  b("Dua gelas berisi air bersuhu 70°C dan 25°C disentuhkan melalui lempeng logam. Ke arah mana kalor berpindah pada awalnya?", "dari air 70°C menuju air 25°C", "Kalor berpindah karena perbedaan suhu, dari benda yang lebih panas ke benda yang lebih dingin.", ["dari air 25°C menuju air 70°C", "suhu kedua gelas langsung menjadi 0°C", "tidak ada perpindahan karena keduanya berisi air"]),
  b("Sinta ingin mengetahui suhu air sebelum dan sesudah dipanaskan. Alat yang memberi ukuran suhu adalah?", "termometer", "Termometer mengukur suhu. Sentuhan tangan hanya memberi kesan panas atau dingin dan tidak menghasilkan ukuran yang andal.", ["neraca", "gelas ukur", "stopwatch"]),
  b("Sendok logam dan sendok kayu diletakkan pada sup panas selama waktu yang sama. Gagang logam terasa lebih cepat hangat. Penjelasan terbaik adalah?", "logam menghantarkan kalor lebih baik daripada kayu", "Kalor merambat melalui sendok; logam lebih konduktif, sedangkan kayu lebih menghambat perpindahan kalor.", ["kayu menghasilkan dingin", "kalor hanya dapat bergerak di dalam logam", "sendok logam memiliki suhu awal yang pasti lebih tinggi"]),
  b("Air dalam panci dipanaskan dari bawah. Air yang lebih hangat naik dan air yang lebih dingin turun. Perpindahan kalor yang dominan dalam gerak air itu disebut?", "konveksi", "Pada konveksi, kalor berpindah bersama gerakan zat cair atau gas.", ["konduksi", "radiasi", "pemuaian"]),
  b("Panas Matahari dapat sampai ke Bumi walaupun sebagian besar ruang di antaranya hampa. Perpindahan kalor itu terjadi melalui?", "radiasi", "Radiasi membawa energi melalui gelombang elektromagnetik sehingga tidak membutuhkan zat perantara.", ["konduksi", "konveksi", "aliran air"]),
  b("Nadia membandingkan dua botol identik berisi air panas. Satu dibungkus kain tebal dan satu dibiarkan terbuka. Agar perbandingan adil, apa yang harus dibuat sama?", "volume dan suhu awal air serta lama pengamatan", "Jika faktor selain pembungkus berbeda, perubahan suhu tidak dapat dikaitkan dengan jenis pembungkus saja.", ["jenis pembungkus dan suhu akhir", "hanya warna meja", "suhu akhir yang harus sudah ditentukan"]),
  b("Es murni sedang mencair pada tekanan ruang biasa. Selama proses mencair berlangsung, energi dari lingkungan terutama digunakan untuk?", "mengubah wujud padat menjadi cair", "Saat perubahan wujud berlangsung, energi dipakai untuk mengubah susunan zat; suhu es murni tetap hampir konstan selama proses itu.", ["membuat es menjadi lebih dingin", "mengubah air cair menjadi gas sekaligus", "menghilangkan massa es tanpa perubahan wujud"]),
  b("Tutup logam pada sebuah stoples lebih mudah dibuka setelah disiram air hangat. Peristiwa pada tutup logam yang membantu adalah?", "tutup memuai saat menerima kalor", "Pemanasan menyebabkan kebanyakan logam memuai sehingga diameter tutup sedikit bertambah.", ["tutup menyusut karena menerima kalor", "air hangat melarutkan logam", "massa tutup berubah menjadi lebih kecil"]),
  b("Dua benda yang awalnya berbeda suhu dibiarkan saling bersentuhan cukup lama. Keadaan saat suhu keduanya sama disebut?", "kesetimbangan termal", "Kesetimbangan termal tercapai ketika tidak ada lagi perpindahan kalor bersih karena suhu kedua benda sama.", ["pemuaian tetap", "penguapan sempurna", "isolasi listrik"]),
  b("Air bermassa 0,5 kg dipanaskan. Jika kalor jenisnya 4.200 J/kg°C dan suhunya naik 10°C, kalor yang diterima adalah?", "21.000 joule", "Gunakan Q = m c ΔT: 0,5 × 4.200 × 10 = 21.000 joule.", ["2.100 joule", "42.000 joule", "210.000 joule"]),
  b("Dua cairan berbeda bermassa sama menerima kalor yang sama dan tidak kehilangan kalor. Suhu cairan pertama naik 5°C, sedangkan cairan kedua naik 10°C. Apa kesimpulan yang didukung data?", "kalor jenis cairan kedua lebih kecil", "Dari Q = m c ΔT, untuk massa dan kalor yang sama, kenaikan suhu yang lebih besar berarti kalor jenis lebih kecil.", ["kalor jenis cairan kedua dua kali lebih besar", "cairan pertama pasti mendidih", "massa cairan kedua lebih besar"]),
  b("Mengapa panci biasanya dibuat dari logam, tetapi gagangnya dari bahan yang sulit menghantarkan kalor?", "badan panci meneruskan kalor ke makanan, sedangkan gagang mengurangi panas ke tangan", "Pilihan bahan mengikuti fungsi: konduktor membantu memasak, sementara isolator membantu melindungi tangan.", ["logam menghalangi semua kalor, sedangkan gagang menghasilkan kalor", "badan panci perlu dingin dan gagangnya perlu panas", "kedua bahan dipilih agar kalor tidak berpindah sama sekali"]),
  b("Pada hari panas, udara di atas daratan menghangat lalu naik. Gerak udara ini merupakan contoh?", "konveksi", "Udara yang dipanaskan bergerak dan membawa energi; perpindahan energi melalui gerak fluida disebut konveksi.", ["konduksi di ruang hampa", "radiasi saja tanpa gerak udara", "perubahan kimia udara"]),
  b("Peneliti membungkus gelas identik berisi air dengan suhu awal dan volume yang sama menggunakan bahan berbeda. Setelah 20 menit, besaran hasil yang paling tepat dibandingkan adalah?", "perubahan suhu air pada tiap gelas", "Dengan suhu awal, volume, dan waktu pengamatan yang sama, perubahan suhu membantu membandingkan kemampuan pembungkus memperlambat perpindahan kalor.", ["warna bahan pembungkus saja", "tinggi meja", "jumlah gelas yang tersedia"]),
  b("Uap air berubah menjadi titik-titik air pada permukaan gelas dingin. Saat mengembun, air melepaskan kalor ke lingkungan. Pernyataan ini menunjukkan bahwa?", "perubahan wujud dapat melibatkan pelepasan kalor", "Pengembunan adalah perubahan gas menjadi cair dan disertai pelepasan kalor.", ["air mengembun karena menyerap semua kalor lingkungan", "massa air berubah menjadi energi dan hilang", "suhu tidak berhubungan dengan perubahan wujud"]),
  b("Termometer A menunjukkan 20°C dan termometer B menunjukkan 30°C. Pernyataan yang dapat dipastikan dari pembacaan itu adalah?", "suhu B lebih tinggi 10°C daripada suhu A", "Selisih pembacaan suhu adalah 30 − 20 = 10°C; pembacaan tidak langsung menyatakan jumlah kalor benda.", ["B memiliki kalor tepat 10 joule lebih banyak", "massa B pasti lebih besar", "A pasti berwujud padat"]),
  b("Panci berisi air dipanaskan. Air di dekat dasar menjadi lebih hangat lebih dulu, lalu bergerak naik. Mengapa pemanasan dapat menyebar ke seluruh air?", "gerakan air membentuk arus konveksi", "Air yang lebih hangat bergerak naik dan air yang lebih dingin turun, membawa kalor ke bagian lain.", ["air panas berubah menjadi logam", "radiasi membuat seluruh air bergerak ke bawah", "kalor hanya berpindah melalui dasar panci"]),
  b("Rel kereta diberi celah kecil pada sambungannya. Tujuan celah itu saat cuaca sangat panas adalah?", "memberi ruang bagi rel untuk memuai", "Rel logam bertambah panjang ketika menerima kalor; celah mengurangi risiko rel terdorong atau melengkung.", ["membuat rel menyusut saat panas", "menghentikan semua perpindahan kalor", "membiarkan air hujan memanaskan rel"]),
  b("Sebuah termos memperlambat minuman menjadi dingin, tetapi tidak membuat minuman panas selamanya. Kesimpulan yang tepat adalah?", "termos mengurangi laju perpindahan kalor, bukan menghilangkannya sepenuhnya", "Isolasi memperlambat perpindahan energi; dalam waktu cukup lama suhu tetap cenderung mendekati lingkungan.", ["termos menghasilkan kalor terus-menerus", "kalor hanya berpindah jika benda bergerak", "suhu minuman tidak bisa berubah dalam wadah"]),
  b("Saat membandingkan seberapa cepat dua cairan memanas, seorang siswa memakai wadah berbeda dan nyala api berbeda. Mengapa hasilnya sulit ditafsirkan?", "lebih dari satu faktor berubah sehingga penyebab perbedaan tidak jelas", "Eksperimen yang adil mengubah satu faktor yang diuji dan menjaga faktor lain tetap sama.", ["termometer selalu salah saat mengukur cairan", "cairan tidak dapat menerima kalor", "suhu tidak dapat dicatat dengan angka"]),
] as const;

const FOTOSINTESIS = [
  b("Dalam percobaan, dua tanaman sejenis mendapat air dan kondisi lain yang sama. Satu diletakkan di tempat terang, satu di tempat gelap. Faktor yang sengaja dibedakan adalah?", "jumlah cahaya yang diterima tanaman", "Agar pengaruh cahaya dapat diamati, kondisi lain dijaga sama dan hanya jumlah cahaya yang dibedakan.", ["jenis tanaman", "jumlah air yang diberikan", "jenis tanah yang digunakan"]),
  b("Karbon dalam gula yang dibentuk tumbuhan saat fotosintesis terutama berasal dari?", "karbon dioksida di udara", "Karbon dioksida masuk ke daun dan menyediakan atom karbon untuk pembentukan karbohidrat.", ["mineral tanah yang berubah menjadi karbon", "oksigen dari udara", "cahaya matahari yang berupa atom karbon"]),
  b("Air yang diserap akar perlu mencapai daun untuk mendukung fotosintesis. Jaringan yang terutama mengangkut air ke atas adalah?", "xilem", "Xilem mengangkut air dan mineral dari akar menuju bagian tumbuhan, termasuk daun.", ["floem", "stomata", "klorofil"]),
  b("Sebuah daun belang memiliki bagian hijau dan putih. Setelah mendapat cahaya, bagian hijau lebih banyak menunjukkan adanya hasil fotosintesis. Penjelasan yang paling sesuai adalah?", "bagian hijau mengandung klorofil yang menangkap energi cahaya", "Klorofil terdapat pada jaringan hijau dan membantu menangkap energi cahaya untuk fotosintesis.", ["bagian putih menyerap semua air", "warna hijau menghasilkan karbon dioksida", "cahaya hanya mengenai bagian hijau"]),
  b("Pada siang yang sangat kering, stomata menutup sebagian untuk mengurangi kehilangan air. Dampak yang mungkin terjadi pada fotosintesis adalah?", "masuknya karbon dioksida dapat berkurang", "Stomata menjadi jalur pertukaran gas; penutupan membantu menghemat air tetapi juga membatasi difusi CO₂ ke daun.", ["akar berhenti menyerap semua mineral secara langsung", "cahaya matahari berubah menjadi air", "glukosa langsung berubah menjadi klorofil"]),
  b("Energi cahaya yang ditangkap tumbuhan akhirnya tersimpan terutama dalam?", "ikatan kimia molekul gula", "Fotosintesis mengubah energi cahaya menjadi energi kimia yang tersimpan dalam karbohidrat.", ["gerak daun yang tidak berubah", "ruang kosong di dalam daun", "panas tanpa molekul hasil"]),
  b("Mengapa tumbuhan tetap melakukan respirasi sel ketika malam hari?", "sel tetap memerlukan energi dan respirasi dapat berlangsung tanpa cahaya", "Respirasi melepaskan energi dari gula dan berlangsung pada sel hidup baik siang maupun malam.", ["fotosintesis selalu lebih cepat pada malam", "stomata menghasilkan energi tanpa bahan", "tumbuhan hanya bernapas ketika gelap"]),
  b("Setelah tanaman disimpan dalam gelap agar amilum awal pada daunnya berkurang, siswa menutup sebagian daun lalu memberi tanaman cahaya. Ia membandingkan amilum pada kedua bagian daun. Faktor yang diuji adalah?", "pengaruh cahaya terhadap pembentukan hasil fotosintesis", "Bagian tertutup dan terbuka menerima cahaya berbeda; membandingkan amilumnya membantu menguji peran cahaya.", ["pengaruh bentuk pot terhadap tinggi daun", "apakah air dapat berubah menjadi tanah", "pengaruh suara terhadap warna klorofil"]),
  b("Dua tanaman air sejenis mendapat kadar karbon dioksida, suhu, dan air yang sama. Tanaman yang mendapat cahaya lebih kuat menghasilkan jumlah gelembung gas yang hampir sama. Kesimpulan paling hati-hati adalah?", "cahaya mungkin bukan satu-satunya faktor yang membatasi laju fotosintesis", "Hasil yang hampir sama dapat berarti ada faktor pembatas lain atau ukuran gelembung kurang peka; data ini tidak membuktikan cahaya tidak berpengaruh.", ["fotosintesis tidak pernah menghasilkan gas", "gelembung selalu berarti tanaman mati", "cahaya menghambat fotosintesis pada semua tanaman"]),
  b("Pada percobaan tanaman air, jumlah gelembung per menit bertambah saat cahaya dinaikkan dari rendah ke sedang, lalu hampir tetap pada cahaya tinggi. Tafsiran yang paling masuk akal adalah?", "faktor lain mulai membatasi laju fotosintesis", "Kenaikan awal menunjukkan respons terhadap cahaya; bagian yang mendatar menunjukkan batas dari faktor lain atau kondisi pengukuran.", ["tanaman berhenti hidup tepat saat cahaya tinggi", "oksigen berubah menjadi karbon dioksida di lampu", "jumlah gelembung tidak berkaitan dengan proses tanaman"]),
  b("Pupuk menyediakan mineral bagi tumbuhan. Mengapa pupuk saja tidak dapat menggantikan cahaya dalam fotosintesis?", "mineral bukan sumber energi cahaya yang dibutuhkan proses tersebut", "Pupuk membantu menyediakan unsur hara, sedangkan fotosintesis memerlukan energi cahaya untuk menyusun karbohidrat.", ["mineral selalu menghalangi air mencapai akar", "cahaya berfungsi hanya memberi warna pada daun", "pupuk mengandung semua gula yang dibuat daun"]),
  b("Akar tanaman rusak sehingga penyerapan air sangat berkurang. Proses yang dapat terganggu secara langsung adalah?", "pasokan air ke daun untuk fotosintesis", "Air merupakan salah satu bahan fotosintesis dan diangkut dari akar menuju daun.", ["penangkapan cahaya oleh Matahari", "pembentukan tanah di sekitar akar", "masuknya cahaya ke dalam batang sebagai satu-satunya jalur"]),
  b("Hasil fotosintesis dari daun perlu didistribusikan ke bagian lain tumbuhan. Jaringan yang berperan mengangkut gula hasil fotosintesis adalah?", "floem", "Floem mengangkut hasil fotosintesis dari daun ke bagian tumbuhan yang membutuhkan atau menyimpannya.", ["xilem", "stomata", "epidermis akar saja"]),
  b("Sebagian glukosa hasil fotosintesis dapat disimpan tumbuhan dalam bentuk?", "amilum", "Tumbuhan dapat mengubah sebagian glukosa menjadi amilum sebagai cadangan makanan.", ["oksigen cair", "klorofil", "karbon dioksida padat"]),
  b("Di dalam kloroplas, energi cahaya digunakan untuk membantu pembentukan molekul organik. Pernyataan yang paling tepat tentang perubahan energi itu adalah?", "energi cahaya diubah menjadi energi kimia", "Energi kimia tersimpan dalam molekul hasil fotosintesis dan dapat digunakan sel kemudian.", ["energi kimia hilang tanpa perubahan", "energi cahaya berubah menjadi massa tanah", "energi hanya berpindah sebagai bunyi"]),
  b("Seorang siswa ingin menguji pengaruh kadar karbon dioksida terhadap fotosintesis. Variabel apa yang sebaiknya ia ubah saja?", "kadar karbon dioksida", "Untuk menguji pengaruh satu faktor, kadar CO₂ diubah sementara jenis tanaman, cahaya, air, dan suhu dijaga sama.", ["kadar karbon dioksida, suhu, dan cahaya sekaligus", "jenis tanaman dan lama penyinaran sekaligus", "hasil yang ingin diperoleh setelah percobaan"]),
  b("Pada siang hari, daun dapat melakukan fotosintesis sekaligus respirasi. Mengapa kedua pernyataan itu tidak saling bertentangan?", "keduanya adalah proses berbeda yang dapat berlangsung pada sel tumbuhan", "Fotosintesis menyimpan energi dalam gula, sedangkan respirasi melepaskan energi dari gula untuk kebutuhan sel.", ["respirasi hanya terjadi pada hewan", "fotosintesis dan respirasi adalah nama untuk proses yang sama", "tumbuhan tidak menggunakan energi"]),
  b("Jika suatu tanaman tidak memiliki cukup klorofil pada daun, proses yang paling mungkin terganggu adalah?", "penangkapan energi cahaya untuk fotosintesis", "Klorofil merupakan pigmen yang menangkap energi cahaya; kekurangannya dapat mengurangi kemampuan fotosintesis.", ["pengangkutan air oleh xilem secara langsung", "penyerapan mineral oleh semua akar sampai nol", "pembentukan gravitasi di sekitar daun"]),
  b("Dalam percobaan, tanaman A diberi air cukup dan tanaman B kekurangan air. Keduanya mendapat cahaya sama. Mengapa perbandingan ini belum cukup untuk menyimpulkan pengaruh cahaya?", "faktor yang dibedakan adalah air, bukan cahaya", "Kesimpulan eksperimen harus mengikuti variabel yang diubah; untuk menguji cahaya, perbedaan perlakuan harus pada cahaya.", ["air tidak pernah memengaruhi tumbuhan", "semua tanaman harus menerima cahaya berbeda", "hasil fotosintesis hanya bisa diamati malam hari"]),
  b("Sebuah tanaman menghasilkan gula dari karbon dioksida dan air dengan bantuan cahaya. Peran cahaya dalam proses itu paling tepat disebut?", "sumber energi", "Cahaya menyediakan energi untuk rangkaian reaksi yang membentuk karbohidrat; cahaya bukan bahan yang menjadi gula.", ["sumber atom karbon", "bahan yang menggantikan air", "hasil utama yang disimpan sebagai amilum"]),
] as const;

const LISTRIK = [
  b("Sebuah resistor 4 Ω dihubungkan ke baterai 12 V. Berapa arus yang mengalir jika resistor bersifat ohmik?", "3 A", "Hukum Ohm memberi I = V/R = 12/4 = 3 A.", ["0,33 A", "8 A", "48 A"]),
  b("Tegangan sumber tetap. Jika hambatan sebuah komponen diperbesar, bagaimana arus pada komponen itu berubah?", "arus mengecil", "Menurut I = V/R, arus berbanding terbalik dengan hambatan ketika tegangan tetap.", ["arus membesar", "arus tetap selalu", "arus berubah menjadi tegangan"]),
  b("Dua lampu dipasang seri pada satu jalur. Besaran listrik yang sama melalui setiap lampu adalah?", "kuat arus", "Pada rangkaian seri hanya ada satu jalur, sehingga arus yang sama melewati setiap komponen.", ["hambatan setiap lampu", "daya setiap lampu", "tegangan jatuh setiap lampu selalu sama"]),
  b("Dua lampu dipasang paralel pada sumber yang sama. Besaran yang sama pada tiap cabang adalah?", "beda potensial", "Setiap cabang paralel terhubung pada pasangan titik yang sama, sehingga tegangannya sama.", ["arus pada semua cabang dalam segala keadaan", "hambatan tiap lampu", "daya tiap lampu"]),
  b("Satu resistor tambahan disambungkan seri pada rangkaian baterai dan lampu. Dengan sumber tetap, apa yang terjadi pada hambatan total?", "hambatan total bertambah", "Hambatan seri dijumlahkan, jadi menambah resistor positif memperbesar hambatan total.", ["hambatan total menjadi nol", "hambatan total pasti tidak berubah", "tegangan sumber ikut hilang dari baterai"]),
  b("Sebuah cabang lampu ditambahkan secara paralel pada sumber ideal. Apa yang terjadi pada hambatan ekuivalen rangkaian?", "hambatan ekuivalen menurun", "Cabang paralel menyediakan jalur tambahan; hambatan ekuivalennya lebih kecil daripada hambatan cabang terkecil.", ["hambatan ekuivalen selalu meningkat", "hambatan ekuivalen menjadi tak terhingga", "hambatan ekuivalen tidak mungkin dihitung"]),
  b("Untuk mengukur arus yang melewati sebuah lampu, amperemeter dipasang?", "seri dengan lampu", "Agar arus cabang melewati alat ukur, amperemeter disisipkan seri pada jalur tersebut.", ["paralel pada kedua ujung lampu", "tanpa kabel ke rangkaian", "di luar rangkaian dan tidak terhubung"]),
  b("Untuk mengukur tegangan pada sebuah lampu, voltmeter dipasang?", "paralel pada kedua ujung lampu", "Voltmeter membandingkan potensial di dua ujung komponen, sehingga dipasang paralel.", ["seri pada jalur arus lampu", "menggantikan baterai tanpa sambungan", "hanya pada sakelar yang terbuka"]),
  b("Kawat yang tidak berisolasi menyentuh langsung kedua kutub sumber. Mengapa kondisi ini berbahaya?", "hambatan jalur dapat sangat kecil sehingga arus menjadi berlebihan", "Hubungan pendek dapat menyebabkan arus besar dan pemanasan; perlindungan seperti sekring membantu memutus arus berbahaya.", ["tegangan sumber pasti berubah menjadi nol tanpa arus", "arus berhenti karena kawat menghantarkan listrik", "kawat berubah menjadi isolator saat menyentuh kutub"]),
  b("Ketika sakelar dibuka pada rangkaian sederhana, lampu padam karena?", "jalur arus terputus", "Arus hanya dapat mengalir jika rangkaian membentuk jalur tertutup dari sumber melalui komponen.", ["hambatan lampu berubah menjadi nol", "baterai berubah menjadi konduktor tanpa muatan", "tegangan berubah menjadi cahaya sebelum mencapai lampu"]),
  b("Dua resistor 6 Ω dipasang seri. Hambatan totalnya adalah?", "12 Ω", "Untuk resistor seri, hambatan dijumlahkan: 6 + 6 = 12 Ω.", ["3 Ω", "6 Ω", "36 Ω"]),
  b("Dua resistor sama besar, masing-masing 6 Ω, dipasang paralel. Hambatan ekuivalennya adalah?", "3 Ω", "Untuk dua hambatan sama yang paralel, hambatan ekuivalen adalah R/2 = 6/2 = 3 Ω.", ["6 Ω", "12 Ω", "36 Ω"]),
  b("Sebuah resistor 6 Ω mendapat tegangan 12 V. Arusnya adalah?", "2 A", "I = V/R = 12/6 = 2 A.", ["0,5 A", "6 A", "72 A"]),
  b("Sumber 9 V dipasang pada resistor 3 Ω. Hasil hitung arus dengan hukum Ohm adalah?", "3 A", "Arus = tegangan dibagi hambatan = 9/3 = 3 A.", ["0,33 A", "6 A", "27 A"]),
  b("Dalam rangkaian paralel, satu lampu dilepas tetapi lampu pada cabang lain masih menyala. Pengamatan ini mendukung kesimpulan bahwa?", "setiap cabang memiliki jalur arus sendiri", "Cabang lain tetap membentuk rangkaian tertutup sehingga arus masih dapat melewati lampu itu.", ["arus tidak memerlukan jalur tertutup", "lampu yang dilepas tetap mengalirkan arus", "semua lampu paralel harus padam bersama"]),
  b("Seseorang hendak mengganti lampu meja. Langkah keselamatan yang tepat sebelum menyentuh bagian penghantar adalah?", "memutus sumber listrik terlebih dahulu", "Memutus sumber mengurangi risiko arus melewati tubuh saat perbaikan.", ["menyentuh kabel untuk mengecek apakah panas", "membasahi tangan agar lebih mudah memegang", "menghubungkan kedua ujung kabel terbuka"]),
  b("Mengapa kabel listrik umumnya memiliki inti logam dan lapisan luar plastik?", "logam menghantarkan arus, sedangkan plastik mengisolasi bagian luar", "Inti logam membawa arus; lapisan plastik membantu mencegah kontak tidak sengaja dengan penghantar.", ["plastik membawa arus lebih baik daripada logam", "logam menghambat arus dan plastik menghasilkan listrik", "kedua bahan dipakai agar arus selalu bocor"]),
  b("Jika sumber dan hambatan tetap, tegangan dinaikkan dari 6 V menjadi 12 V. Menurut hukum Ohm, arus menjadi?", "dua kali lipat", "I = V/R. Ketika R tetap dan V menjadi dua kali, arus juga menjadi dua kali.", ["setengahnya", "tetap sama", "empat kali lipat"]),
  b("Lampu memakai tegangan 12 V dan arus 0,5 A. Daya listriknya adalah?", "6 W", "Daya listrik dihitung dengan P = V × I = 12 × 0,5 = 6 watt.", ["0,04 W", "12,5 W", "24 W"]),
  b("Dua lampu identik dipasang seri. Jika salah satu filamen putus, kedua lampu padam. Penyebabnya adalah?", "putusnya satu komponen membuka satu-satunya jalur arus", "Rangkaian seri hanya punya satu jalur; ketika terputus, arus tidak dapat mencapai lampu lain.", ["arus memilih jalur paralel yang lebih pendek", "baterai otomatis membalik kutub", "lampu kedua berubah menjadi isolator permanen"]),
] as const;

export const IPA_SUMBER_FAMILIES: readonly QuestionFamily[] = [
  keluargaSumber("ipa-sumber-7", 7, "ipa-7-suhu-kalor", SUHU_KALOR, `${CP_IPA}; ${FISIKA_KALOR}`),
  keluargaSumber("ipa-sumber-8", 8, "ipa-8-fotosintesis", FOTOSINTESIS, `${CP_IPA}; ${BIOLOGI_FOTOSINTESIS}`),
  keluargaSumber("ipa-sumber-9", 9, "ipa-9-listrik", LISTRIK, `${CP_IPA}; ${FISIKA_LISTRIK}`),
];
