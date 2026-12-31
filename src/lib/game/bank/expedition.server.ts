import { EXPEDITION_STOPS } from "@/lib/expedition/itinerary";
import type { Question } from "@/lib/game/types";
import { choices } from "./choices";
import { createRng } from "./rng";
import type { BankEntry, BankQuestion } from "./types";

interface ExpeditionQuestionSpec {
  readonly prompt: string;
  readonly answer: string;
  readonly distractors: readonly [string, string, string];
  readonly explanation: string;
  readonly hint: string;
  readonly sourceReference?: string;
}

function item(
  prompt: string,
  answer: string,
  distractors: readonly [string, string, string],
  explanation: string,
  hint: string,
  sourceReference?: string
): ExpeditionQuestionSpec {
  return { prompt, answer, distractors, explanation, hint, sourceReference };
}

const QUESTION_BANK: Readonly<Record<string, readonly ExpeditionQuestionSpec[]>> = {
  medan: [
    item("Kota Medan berada di provinsi ...", "Sumatera Utara", ["Sumatera Selatan", "Riau", "Aceh"], "Medan merupakan ibu kota Provinsi Sumatera Utara.", "Provinsi ini juga mencakup kawasan Danau Toba."),
    item("Istana Maimun merupakan peninggalan Kesultanan ...", "Deli", ["Banten", "Ternate", "Gowa"], "Istana Maimun dibangun pada masa Kesultanan Deli dan menjadi landmark Medan.", "Kesultanan ini berkembang di wilayah pesisir timur Sumatra Utara."),
    item("Masjid bersejarah di Medan yang dikenal dengan nama Masjid Raya adalah ...", "Masjid Raya Al-Mashun", ["Masjid Agung Banten", "Masjid Menara Kudus", "Masjid Raya Baiturrahman"], "Masjid Raya Al-Mashun dibangun pada masa Kesultanan Deli.", "Masjid ini berada tidak jauh dari Istana Maimun."),
    item("Rumah Tjong A Fie di Medan memperlihatkan jejak sejarah ...", "seorang saudagar dan keberagaman kota", ["kerajaan maritim Sriwijaya", "perjuangan Diponegoro", "kesultanan Ternate"], "Rumah Tjong A Fie terkait dengan saudagar berpengaruh dan sejarah masyarakat majemuk Medan.", "Tokoh yang terkait dengannya dikenal sebagai saudagar Tionghoa-Medan."),
    item("Danau Toba berada di provinsi yang sama dengan Medan, yaitu ...", "Sumatera Utara", ["Sumatera Barat", "Kalimantan Barat", "Sulawesi Selatan"], "Danau Toba dan Medan sama-sama berada di Provinsi Sumatera Utara, meski lokasinya berbeda.", "Bedakan provinsi dengan kota."),
  ],
  palembang: [
    item("Palembang merupakan ibu kota provinsi ...", "Sumatera Selatan", ["Sumatera Barat", "Lampung", "Jambi"], "Palembang adalah ibu kota Provinsi Sumatera Selatan.", "Nama provinsi ini menunjukkan letaknya di bagian selatan Pulau Sumatra."),
    item("Sungai besar yang membelah Palembang adalah Sungai ...", "Musi", ["Kapuas", "Mahakam", "Barito"], "Sungai Musi menjadi unsur penting dalam sejarah, transportasi, dan kehidupan Palembang.", "Sungai ini mengalir menuju Selat Bangka."),
    item("Jembatan ikonik yang melintasi Sungai Musi di Palembang bernama ...", "Jembatan Ampera", ["Jembatan Barito", "Jembatan Mahakam", "Jembatan Suramadu"], "Jembatan Ampera menghubungkan kawasan di kedua sisi Sungai Musi.", "Namanya merupakan singkatan dari Amanat Penderitaan Rakyat."),
    item("Kerajaan maritim yang berpusat di kawasan Palembang pada masa lampau adalah ...", "Sriwijaya", ["Majapahit", "Mataram Kuno", "Kutai"], "Sriwijaya berkembang sebagai kerajaan maritim yang berpengaruh di Sumatra.", "Kerajaan ini dikenal memiliki hubungan dagang dan pelayaran luas."),
    item("Pempek khas Palembang umumnya dibuat dari campuran ...", "ikan dan tepung tapioka", ["daging sapi dan gandum", "jagung dan santan", "singkong dan kacang"], "Pempek dibuat dari ikan giling dan tepung tapioka, lalu biasanya disajikan dengan kuah cuko.", "Bahan utamanya berasal dari ikan dan pati."),
  ],
  jakarta: [
    item("Jakarta berada di pesisir utara Pulau ...", "Jawa", ["Sumatra", "Kalimantan", "Sulawesi"], "Jakarta terletak di bagian utara Pulau Jawa.", "Pulau ini juga menjadi lokasi Bandung dan Yogyakarta."),
    item("Monumen Nasional atau Monas dibangun sebagai lambang ...", "perjuangan dan kemerdekaan Indonesia", ["perdagangan rempah Maluku", "kerajaan Sriwijaya", "pelayaran Bugis"], "Monas merupakan monumen nasional yang mengenang perjuangan kemerdekaan Indonesia.", "Bentuk puncaknya menyerupai nyala api."),
    item("Kawasan Kota Tua Jakarta menyimpan banyak bangunan dari masa ...", "Batavia pada zaman kolonial", ["Kesultanan Gowa", "Kerajaan Kutai", "Kesultanan Deli"], "Kota Tua memperlihatkan jejak Batavia sebagai pusat pemerintahan dan perdagangan kolonial.", "Nama lama Jakarta pada masa kolonial adalah Batavia."),
    item("Pelabuhan lama Jakarta yang menjadi bagian sejarah perdagangan adalah ...", "Sunda Kelapa", ["Tanjung Perak", "Pelabuhan Ternate", "Teluk Bayur"], "Pelabuhan Sunda Kelapa telah lama menjadi tempat aktivitas pelayaran dan perdagangan.", "Pelabuhan ini berada dekat kawasan Kota Tua."),
    item("Kota pesisir seperti Jakarta perlu memperhatikan pengelolaan ...", "drainase, sungai, dan risiko banjir", ["gletser dan longsoran salju", "hutan tundra", "letusan gunung api bawah laut"], "Pengelolaan air dan drainase penting untuk mengurangi risiko banjir di kota pesisir.", "Pilih tantangan yang berkaitan dengan banyaknya air."),
  ],
  bandung: [
    item("Kota Bandung merupakan ibu kota provinsi ...", "Jawa Barat", ["Jawa Tengah", "Banten", "Jawa Timur"], "Bandung adalah ibu kota Provinsi Jawa Barat.", "Provinsi ini berada di bagian barat Pulau Jawa."),
    item("Gedung Sate di Bandung sekarang dikenal sebagai kantor pemerintahan ...", "Provinsi Jawa Barat", ["Provinsi Bali", "Kota Surabaya", "Kabupaten Sleman"], "Gedung Sate menjadi pusat pemerintahan Provinsi Jawa Barat.", "Nama gedung berasal dari bentuk ornamen di puncaknya."),
    item("Konferensi Asia-Afrika tahun 1955 diselenggarakan di ...", "Bandung", ["Jakarta", "Makassar", "Denpasar"], "Bandung menjadi tuan rumah Konferensi Asia-Afrika pada tahun 1955.", "Peristiwa ini dikenang melalui Museum Konferensi Asia Afrika."),
    item("Angklung, alat musik dari bambu, berkembang kuat dalam budaya ...", "Sunda di Jawa Barat", ["Asmat di Papua Selatan", "Gayo di Aceh", "Bugis di Sulawesi Selatan"], "Angklung dikenal sebagai alat musik tradisional masyarakat Sunda di Jawa Barat.", "Alat musik ini dimainkan dengan cara digoyangkan."),
    item("Udara Bandung yang relatif sejuk berkaitan dengan letaknya di kawasan ...", "dataran tinggi dan cekungan yang dikelilingi pegunungan", ["delta sungai tropis", "dataran es kutub", "gurun pasir"], "Bandung berada di cekungan dataran tinggi yang dikelilingi kawasan pegunungan.", "Perhatikan ketinggian dan bentuk wilayahnya."),
  ],
  yogyakarta: [
    item("Yogyakarta merupakan daerah istimewa di Pulau ...", "Jawa", ["Sumatra", "Bali", "Kalimantan"], "Daerah Istimewa Yogyakarta berada di bagian selatan Pulau Jawa.", "Wilayah ini bertetangga dengan Jawa Tengah."),
    item("Keraton Yogyakarta memiliki peran sebagai pusat ...", "budaya dan Kesultanan Yogyakarta", ["pemerintahan Kesultanan Deli", "pelabuhan Sriwijaya", "kawasan tambang"], "Keraton menjadi pusat budaya sekaligus tempat tinggal Sultan Yogyakarta.", "Keraton bukan hanya bangunan wisata."),
    item("Jalan terkenal yang menjadi kawasan belanja dan wisata di pusat kota adalah ...", "Malioboro", ["Braga", "Pattimura", "Losari"], "Malioboro merupakan salah satu kawasan utama wisata dan perdagangan di Yogyakarta.", "Namanya sering dikaitkan dengan pengalaman berjalan kaki di pusat kota."),
    item("Batik Yogyakarta merupakan warisan budaya berupa ...", "kain bermotif yang dibuat dengan teknik perintang warna", ["anyaman daun untuk atap", "alat musik tiup dari bambu", "perahu bercadik"], "Batik dibuat dengan menerapkan lilin pada kain sebelum proses pewarnaan.", "Perhatikan teknik menggambar motif pada kain."),
    item("Kompleks Candi Prambanan berada di perbatasan Daerah Istimewa Yogyakarta dan ...", "Jawa Tengah", ["Jawa Barat", "Banten", "Jawa Timur"], "Kompleks Prambanan berada di perbatasan Kabupaten Sleman, Daerah Istimewa Yogyakarta, dan Kabupaten Klaten, Jawa Tengah.", "Situs ini berada di sisi timur Daerah Istimewa Yogyakarta."),
  ],
  denpasar: [
    item("Denpasar merupakan ibu kota Provinsi ...", "Bali", ["Nusa Tenggara Barat", "Jawa Timur", "Nusa Tenggara Timur"], "Denpasar adalah ibu kota Provinsi Bali.", "Provinsi ini mencakup Pulau Bali dan pulau-pulau kecil di sekitarnya."),
    item("Bali Museum di Denpasar terutama menyimpan koleksi tentang ...", "sejarah dan kebudayaan Bali", ["sejarah Kesultanan Ternate", "fauna Kutub Selatan", "kerajaan Sriwijaya saja"], "Bali Museum memperkenalkan sejarah, seni, dan kebudayaan Bali.", "Museum ini berada di pusat Denpasar."),
    item("Lapangan Puputan Badung di Denpasar mengingatkan masyarakat pada ...", "peristiwa perlawanan rakyat Bali", ["Konferensi Asia-Afrika", "perang Diponegoro", "peristiwa Rengasdengklok"], "Nama Puputan Badung berkaitan dengan perlawanan masyarakat Badung pada masa kolonial.", "Puputan merujuk pada perlawanan habis-habisan."),
    item("Subak di Bali adalah sistem tradisional untuk mengatur ...", "pembagian air irigasi sawah", ["pelayaran antarpulau", "penambangan batu bara", "perdagangan kain"], "Subak mengatur kerja sama petani dalam pembagian dan pengelolaan air irigasi.", "Sistem ini berkaitan erat dengan sawah dan pertanian."),
    item("Pariwisata yang bertanggung jawab di Bali sebaiknya dilakukan dengan ...", "menghormati adat dan menjaga lingkungan", ["mengambil benda dari tempat suci", "membuang sampah ke laut", "mengabaikan aturan setempat"], "Pengunjung perlu menghormati masyarakat, tempat suci, dan lingkungan yang mereka kunjungi.", "Pilih tindakan yang menjaga hubungan baik dengan warga."),
  ],
  pontianak: [
    item("Pontianak merupakan ibu kota Provinsi ...", "Kalimantan Barat", ["Kalimantan Timur", "Kalimantan Selatan", "Kalimantan Utara"], "Pontianak adalah ibu kota Provinsi Kalimantan Barat.", "Provinsi ini berada di sisi barat Pulau Kalimantan."),
    item("Sungai besar yang melintasi Pontianak adalah Sungai ...", "Kapuas", ["Musi", "Mahakam", "Bengawan Solo"], "Sungai Kapuas melintasi Pontianak dan berperan penting bagi kehidupan wilayah tersebut.", "Sungai ini mengalir di Pulau Kalimantan."),
    item("Tugu Khatulistiwa di Pontianak menandai lokasi yang dilalui garis ...", "khatulistiwa", ["balik utara", "bujur nol dunia", "balik selatan"], "Pontianak dikenal sebagai salah satu kota yang dilalui garis khatulistiwa.", "Garis ini membagi Bumi menjadi belahan utara dan selatan."),
    item("Sungai Kapuas sejak lama membantu masyarakat untuk ...", "transportasi dan kegiatan sehari-hari", ["berpindah antargletser", "mengairi kebun kurma gurun", "membangun jalur kereta bawah laut"], "Sungai menjadi jalur transportasi dan sumber kehidupan bagi banyak permukiman di Kalimantan.", "Pilih manfaat yang paling sesuai dengan sungai besar."),
    item("Karena berada di sekitar khatulistiwa, Pontianak beriklim ...", "tropis", ["kutub", "gurun dingin", "mediterania bersalju"], "Wilayah khatulistiwa memiliki iklim tropis dengan suhu hangat sepanjang tahun.", "Wilayah ini menerima sinar Matahari cukup tinggi."),
  ],
  "palangka-raya": [
    item("Palangka Raya adalah ibu kota Provinsi ...", "Kalimantan Tengah", ["Kalimantan Barat", "Kalimantan Selatan", "Kalimantan Timur"], "Palangka Raya merupakan ibu kota Provinsi Kalimantan Tengah.", "Provinsi ini berada di bagian tengah Pulau Kalimantan."),
    item("Sungai yang mengalir melalui Palangka Raya adalah Sungai ...", "Kahayan", ["Kapuas", "Musi", "Brantas"], "Sungai Kahayan menjadi salah satu sungai utama di Kalimantan Tengah dan melewati Palangka Raya.", "Nama sungainya juga digunakan pada jembatan terkenal di kota ini."),
    item("Rumah panjang tradisional masyarakat Dayak yang dikenal luas disebut ...", "rumah betang", ["rumah gadang", "rumah kebaya", "rumah baileo"], "Rumah betang merupakan bentuk rumah panjang yang dikenal pada sejumlah masyarakat Dayak.", "Bangunan ini dirancang untuk dihuni bersama."),
    item("Lahan gambut perlu dijaga karena dapat menyimpan banyak ...", "karbon dan air", ["garam dan salju", "batu kapur cair", "pasir gurun"], "Gambut menyimpan karbon dan air, sehingga kerusakannya dapat berdampak pada iklim dan kebakaran.", "Pikirkan fungsi tanah basah yang kaya bahan organik."),
    item("Tindakan yang membantu mencegah kebakaran lahan gambut adalah ...", "tidak membuka lahan dengan cara membakar", ["mengeringkan seluruh rawa", "membakar semak saat kemarau", "membuang puntung rokok"], "Pembakaran dapat memicu kebakaran gambut yang sulit dipadamkan dan menghasilkan asap.", "Pilih tindakan pencegahan, bukan pemicu api."),
  ],
  banjarmasin: [
    item("Banjarmasin berada di Provinsi ...", "Kalimantan Selatan", ["Kalimantan Tengah", "Kalimantan Timur", "Kalimantan Barat"], "Banjarmasin adalah kota di Provinsi Kalimantan Selatan. Sejak 2022, ibu kota provinsi tersebut adalah Banjarbaru.", "Bedakan nama kota Banjarmasin dari ibu kota provinsinya, Banjarbaru."),
    item("Sungai yang membelah kawasan Banjarmasin dan menjadi jalur kehidupan kota adalah Sungai ...", "Martapura", ["Kapuas", "Mahakam", "Musi"], "Sungai Martapura mengalir melalui Banjarmasin dan terhubung dengan Sungai Barito.", "Sungai ini menjadi nama salah satu kawasan kota."),
    item("Banyaknya sungai dan kanal membuat Banjarmasin dikenal sebagai ...", "kota seribu sungai", ["kota seribu gunung", "kota seribu candi", "kota seribu danau"], "Jaringan sungai dan kanal membentuk ciri khas kehidupan Banjarmasin.", "Julukan kota ini merujuk pada bentang airnya."),
    item("Kain tradisional khas Kalimantan Selatan disebut kain ...", "Sasirangan", ["Ulos", "Tapis", "Songket Palembang"], "Sasirangan adalah kain tradisional yang berkembang di Kalimantan Selatan.", "Motif kain ini dibuat dengan teknik jelujur dan ikat celup."),
    item("Kota lahan basah seperti Banjarmasin perlu menjaga ...", "sungai dan kawasan rawa", ["terumbu karang kutub", "gletser pegunungan", "padang pasir"], "Sungai dan rawa membantu mengatur air serta menjadi bagian penting ekosistem kota.", "Pilih dua ekosistem yang banyak ditemukan di dataran rendah berair."),
  ],
  samarinda: [
    item("Samarinda merupakan ibu kota Provinsi ...", "Kalimantan Timur", ["Kalimantan Barat", "Kalimantan Selatan", "Kalimantan Tengah"], "Samarinda adalah ibu kota Provinsi Kalimantan Timur.", "Provinsi ini juga mencakup wilayah yang berbatasan dengan Kalimantan Utara."),
    item("Sungai utama yang melintasi Samarinda adalah Sungai ...", "Mahakam", ["Kapuas", "Kahayan", "Musi"], "Sungai Mahakam mengalir melalui Samarinda dan menjadi jalur penting di Kalimantan Timur.", "Sungai ini bermuara di Selat Makassar."),
    item("Kain tenun yang menjadi salah satu kerajinan khas Samarinda dikenal sebagai ...", "Sarung Samarinda", ["Ulos", "Sasirangan", "Tenun ikat Sumba"], "Sarung Samarinda merupakan kerajinan tenun yang berkembang di kota ini.", "Namanya sama dengan nama kota."),
    item("Masjid besar yang menjadi salah satu landmark Samarinda adalah ...", "Masjid Islamic Center Samarinda", ["Masjid Raya Baiturrahman", "Masjid Istiqlal", "Masjid Agung Demak"], "Masjid Islamic Center Samarinda merupakan landmark di tepi Sungai Mahakam.", "Namanya memakai istilah pusat Islam dalam bahasa Inggris."),
    item("Menjaga kualitas Sungai Mahakam penting karena sungai mendukung ...", "ekosistem, transportasi, dan kehidupan warga", ["perjalanan kereta antarbenua", "pembentukan salju abadi", "irigasi gurun"], "Sungai besar mendukung kehidupan manusia sekaligus berbagai makhluk hidup.", "Pilih manfaat sungai yang saling berkaitan."),
  ],
  makassar: [
    item("Makassar merupakan ibu kota Provinsi ...", "Sulawesi Selatan", ["Sulawesi Tengah", "Sulawesi Utara", "Gorontalo"], "Makassar adalah ibu kota Provinsi Sulawesi Selatan.", "Provinsi ini berada di bagian selatan Pulau Sulawesi."),
    item("Benteng bersejarah di Makassar yang dahulu bernama Ujung Pandang adalah ...", "Benteng Rotterdam", ["Benteng Vredeburg", "Benteng Marlborough", "Benteng Duurstede"], "Benteng Rotterdam merupakan peninggalan sejarah penting di Makassar.", "Nama lamanya berkaitan dengan nama kota ini."),
    item("Perahu tradisional yang terkenal dari masyarakat Bugis-Makassar adalah ...", "perahu pinisi", ["jukung", "sampan kajang", "perahu sandeq"], "Pinisi dikenal sebagai tradisi pembuatan kapal masyarakat Sulawesi Selatan.", "Kapal ini terkenal untuk pelayaran jarak jauh."),
    item("Kawasan Pantai Losari di Makassar terutama berfungsi sebagai ...", "ruang publik di tepi laut", ["kawasan hutan pegunungan", "pusat perkebunan teh", "danau kawah"], "Pantai Losari menjadi ruang publik dan tujuan warga menikmati kawasan pesisir kota.", "Tempat ini berada di tepi laut dan ramai dikunjungi."),
    item("Letak Makassar yang menghadap Selat Makassar mendukung perannya sebagai ...", "kota pelabuhan dan perdagangan", ["kota pertambangan es", "pusat pertanian gandum", "kota di pedalaman gurun"], "Posisi pesisir dan pelabuhannya mendukung kegiatan perdagangan dan pelayaran.", "Pilih kegiatan yang bergantung pada akses laut."),
  ],
  palu: [
    item("Palu merupakan ibu kota Provinsi ...", "Sulawesi Tengah", ["Sulawesi Selatan", "Sulawesi Utara", "Gorontalo"], "Palu adalah ibu kota Provinsi Sulawesi Tengah.", "Provinsi ini berada di bagian tengah Pulau Sulawesi."),
    item("Kota Palu berada di ujung sebuah teluk bernama ...", "Teluk Palu", ["Teluk Tomini", "Teluk Bone", "Teluk Cenderawasih"], "Teluk Palu membentuk bentang alam pesisir tempat kota ini berkembang.", "Nama teluknya sama dengan nama kotanya."),
    item("Palu berada dekat jalur sesar aktif yang dikenal sebagai ...", "Sesar Palu-Koro", ["Sesar Lembang", "Sesar Semangko", "Sesar Opak"], "Sesar Palu-Koro adalah salah satu sesar aktif di Sulawesi Tengah.", "Nama sesar ini menggabungkan nama kota dan wilayah di Sulawesi."),
    item("Pengalaman gempa dan tsunami mengajarkan warga pesisir pentingnya ...", "memahami jalur evakuasi dan kesiapsiagaan", ["membangun di pantai tanpa rencana", "mengabaikan peringatan resmi", "menutup semua jalur keluar"], "Kesiapsiagaan dan pemahaman jalur evakuasi membantu mengurangi risiko bencana.", "Pilih tindakan yang dilakukan sebelum keadaan darurat."),
    item("Teluk dan kawasan pesisir perlu dirawat dengan cara ...", "mengurangi sampah dan menjaga ekosistem laut", ["membuang limbah ke pantai", "mengambil seluruh karang", "menutup muara sungai"], "Kebersihan pesisir membantu menjaga kesehatan ekosistem laut dan kehidupan warga.", "Pilih kebiasaan yang tidak merusak habitat."),
  ],
  gorontalo: [
    item("Gorontalo adalah ibu kota Provinsi ...", "Gorontalo", ["Sulawesi Utara", "Sulawesi Tengah", "Sulawesi Selatan"], "Kota Gorontalo merupakan ibu kota Provinsi Gorontalo.", "Nama kota dan provinsinya sama."),
    item("Dulohupa di Gorontalo merupakan nama sebuah ...", "rumah adat", ["perahu tradisional", "tarian perang", "kain tenun"], "Dulohupa adalah rumah adat yang menjadi salah satu simbol budaya Gorontalo.", "Bangunan ini digunakan sebagai tempat pertemuan adat."),
    item("Busana adat pengantin Gorontalo yang dikenal dengan nama Biliu dan Makuta digunakan dalam ...", "upacara perkawinan adat", ["upacara panen garam", "perlombaan perahu", "ritual menangkap ikan"], "Biliu dan Makuta merupakan busana adat yang dikenakan dalam rangkaian perkawinan Gorontalo.", "Keduanya adalah pakaian, bukan alat atau tempat."),
    item("Danau Limboto yang berada di kawasan Gorontalo perlu dijaga karena menjadi ...", "habitat dan sumber penghidupan masyarakat", ["padang es", "gunung api aktif", "gurun pasir"], "Danau Limboto merupakan ekosistem penting bagi ikan, burung, dan masyarakat sekitar.", "Pikirkan fungsi danau bagi alam dan warga."),
    item("Salah satu cara menjaga danau adalah ...", "mengurangi pencemaran dan menjaga daerah aliran sungai", ["membuang sampah ke air", "menutup semua saluran masuk", "mengambil ikan tanpa batas"], "Kualitas danau dipengaruhi oleh sampah dan kegiatan di wilayah tangkapan airnya.", "Pilih tindakan yang menjaga sumber air dari hulu."),
  ],
  manado: [
    item("Manado merupakan ibu kota Provinsi ...", "Sulawesi Utara", ["Sulawesi Selatan", "Sulawesi Tengah", "Gorontalo"], "Manado adalah ibu kota Provinsi Sulawesi Utara.", "Provinsi ini berada di ujung utara Pulau Sulawesi."),
    item("Taman Nasional Bunaken dikenal terutama karena ekosistem ...", "laut dan terumbu karang", ["hutan pinus dan salju", "padang rumput savana kering", "gurun batu"], "Bunaken terkenal dengan keanekaragaman hayati laut dan terumbu karangnya.", "Kawasan ini berada di perairan dekat Manado."),
    item("Makanan khas Manado berbahan beragam sayuran dan dikenal sebagai ...", "tinutuan", ["pempek", "gudeg", "papeda"], "Tinutuan atau bubur Manado dibuat dengan campuran bahan pangan seperti sayuran.", "Hidangan ini sering disebut bubur Manado."),
    item("Manado menghadap kawasan perairan yang dikenal sebagai ...", "Teluk Manado", ["Teluk Jakarta", "Teluk Bayur", "Teluk Bima"], "Teluk Manado berada di sisi kota dan menjadi bagian penting bentang pesisirnya.", "Nama teluknya sama dengan nama kota."),
    item("Menjaga terumbu karang dapat dilakukan dengan ...", "tidak menginjak atau mengambil karang", ["membuang jangkar di atas karang", "memberi makan satwa laut sembarangan", "membuang plastik ke laut"], "Terumbu karang tumbuh lambat dan mudah rusak oleh sentuhan serta pencemaran.", "Pilih perilaku wisata laut yang paling ramah."),
  ],
  mataram: [
    item("Mataram merupakan ibu kota Provinsi ...", "Nusa Tenggara Barat", ["Nusa Tenggara Timur", "Bali", "Jawa Timur"], "Mataram adalah ibu kota Provinsi Nusa Tenggara Barat.", "Provinsi ini mencakup Pulau Lombok dan Pulau Sumbawa."),
    item("Kota Mataram berada di Pulau ...", "Lombok", ["Sumbawa", "Flores", "Bali"], "Mataram terletak di Pulau Lombok.", "Pulau ini berada di sebelah timur Bali."),
    item("Salah satu kelompok masyarakat dengan tradisi kuat di Pulau Lombok adalah masyarakat ...", "Sasak", ["Asmat", "Baduy", "Dayak Ngaju"], "Masyarakat Sasak memiliki tradisi dan hubungan budaya yang kuat dengan Pulau Lombok. Masyarakat Lombok juga beragam.", "Kelompok ini memiliki tradisi yang kuat di Lombok."),
    item("Pusat peribadatan dan landmark modern di Mataram adalah ...", "Islamic Center NTB", ["Monas", "Tugu Khatulistiwa", "Benteng Rotterdam"], "Islamic Center NTB menjadi salah satu landmark penting di Mataram.", "Nama tempat ini mencakup singkatan provinsinya."),
    item("Kehidupan di pulau dengan musim kering perlu didukung kebiasaan ...", "menghemat air dan menjaga sumber mata air", ["membiarkan keran terus terbuka", "mencemari sungai", "menebang hutan di daerah resapan"], "Penghematan air dan perlindungan daerah resapan membantu menghadapi musim kering.", "Pilih tindakan yang menjaga ketersediaan air."),
  ],
  bima: [
    item("Kota Bima berada di provinsi ...", "Nusa Tenggara Barat", ["Nusa Tenggara Timur", "Sulawesi Selatan", "Bali"], "Kota Bima merupakan bagian dari Provinsi Nusa Tenggara Barat.", "Kota ini berada di Pulau Sumbawa."),
    item("Pulau tempat Kota Bima berada adalah Pulau ...", "Sumbawa", ["Lombok", "Flores", "Alor"], "Kota Bima terletak di bagian timur Pulau Sumbawa.", "Pulau ini termasuk Provinsi Nusa Tenggara Barat."),
    item("Masyarakat dan budaya Bima juga dikenal dengan sebutan ...", "Mbojo", ["Sasak", "Minahasa", "Gayo"], "Mbojo adalah sebutan bagi masyarakat dan bahasa Bima.", "Istilah ini digunakan di wilayah timur Sumbawa."),
    item("Asi Mbojo di Kota Bima merupakan peninggalan ...", "Kesultanan Bima", ["Kesultanan Deli", "Kerajaan Sriwijaya", "Kesultanan Ternate"], "Asi Mbojo adalah kompleks istana yang terkait dengan sejarah Kesultanan Bima.", "Kata asi berarti istana dalam bahasa setempat."),
    item("Gunung Tambora di Pulau Sumbawa penting dipelajari karena ...", "letusan besarnya berdampak luas pada lingkungan dan iklim", ["menjadi gunung es tertinggi di Indonesia", "berada di tengah Kota Bima", "merupakan terumbu karang"], "Letusan Tambora tahun 1815 termasuk peristiwa vulkanik besar yang berdampak hingga luar wilayahnya.", "Peristiwa ini terjadi pada abad ke-19."),
  ],
  "labuan-bajo": [
    item("Labuan Bajo berada di Kabupaten Manggarai Barat, Provinsi ...", "Nusa Tenggara Timur", ["Nusa Tenggara Barat", "Bali", "Maluku"], "Labuan Bajo berada di Manggarai Barat, Nusa Tenggara Timur.", "Provinsi ini mencakup Pulau Flores."),
    item("Labuan Bajo terletak di Pulau ...", "Flores", ["Lombok", "Timor", "Sumbawa"], "Labuan Bajo berada di bagian barat Pulau Flores.", "Pulau ini termasuk Nusa Tenggara Timur."),
    item("Taman nasional yang menjadi tujuan perjalanan dari Labuan Bajo adalah ...", "Taman Nasional Komodo", ["Taman Nasional Ujung Kulon", "Taman Nasional Bunaken", "Taman Nasional Way Kambas"], "Labuan Bajo menjadi pintu perjalanan menuju Taman Nasional Komodo.", "Kawasan ini melindungi satwa bernama komodo."),
    item("Komodo hidup alami di sejumlah pulau di wilayah ...", "Nusa Tenggara Timur", ["Sumatera Barat", "Kalimantan Tengah", "Jawa Barat"], "Komodo hidup alami di pulau-pulau seperti Komodo, Rinca, dan wilayah sekitarnya di Nusa Tenggara Timur.", "Satwa ini tidak berasal dari pulau besar di Indonesia bagian barat."),
    item("Wisata alam di kawasan Komodo sebaiknya dilakukan dengan ...", "mengikuti aturan pemandu dan menjaga jarak dari satwa", ["memberi makan komodo", "meninggalkan sampah", "berjalan sendiri mendekati satwa"], "Aturan pemandu membantu melindungi pengunjung dan satwa liar.", "Pilih tindakan yang aman bagi manusia dan hewan."),
  ],
  kupang: [
    item("Kupang merupakan ibu kota Provinsi ...", "Nusa Tenggara Timur", ["Nusa Tenggara Barat", "Maluku", "Sulawesi Tenggara"], "Kupang adalah ibu kota Provinsi Nusa Tenggara Timur.", "Provinsi ini terdiri dari banyak pulau di bagian tenggara Indonesia."),
    item("Kota Kupang berada di Pulau ...", "Timor", ["Flores", "Lombok", "Buru"], "Kupang terletak di bagian barat Pulau Timor.", "Pulau ini juga terbagi dengan negara Timor-Leste."),
    item("Pada teknik tenun ikat yang berkembang di berbagai wilayah Nusa Tenggara Timur, proses pembentukan motif dilakukan dengan ...", "mengikat dan mewarnai benang sebelum ditenun", ["mencetak pola dengan mesin cetak koran", "mengukir batu", "melebur logam"], "Dalam teknik ikat, bagian benang diikat dan diwarnai sebelum benang ditenun. Tradisi tenun di Nusa Tenggara Timur beragam; soal ini menanyakan teknik ikat secara khusus.", "Perhatikan kapan benang diberi ikatan dan warna dalam teknik ikat."),
    item("Banyak wilayah Nusa Tenggara memiliki musim kering yang nyata, sehingga penting untuk ...", "menyimpan dan menggunakan air secara bijak", ["membiarkan sumber air tercemar", "membuang air bersih", "menghilangkan daerah resapan"], "Pengelolaan air yang baik penting ketika curah hujan berubah menurut musim.", "Pilih kebiasaan yang membantu saat kemarau."),
    item("Teluk Kupang menjadi bagian dari lingkungan ...", "pesisir dan laut", ["hutan tundra", "pegunungan salju", "gurun berbatu"], "Teluk Kupang adalah kawasan perairan pesisir yang berdekatan dengan kota.", "Kata teluk menunjukkan bagian laut yang menjorok ke daratan."),
  ],
  ambon: [
    item("Ambon merupakan ibu kota Provinsi ...", "Maluku", ["Maluku Utara", "Papua", "Nusa Tenggara Timur"], "Ambon adalah ibu kota Provinsi Maluku.", "Provinsi ini terdiri dari banyak pulau di kawasan timur Indonesia."),
    item("Kota Ambon berada di Pulau ...", "Ambon", ["Seram", "Halmahera", "Buru"], "Kota Ambon terletak di Pulau Ambon.", "Nama kota dan pulaunya sama."),
    item("Maluku dikenal dalam sejarah dunia sebagai wilayah penghasil ...", "rempah-rempah seperti cengkih dan pala", ["gandum dan zaitun", "teh dan kapas", "kurma dan saffron"], "Cengkih dan pala dari kepulauan Maluku pernah menjadi komoditas penting perdagangan dunia.", "Komoditas ini beraroma kuat dan digunakan sebagai bumbu."),
    item("Ambon ditetapkan UNESCO sebagai Kota ...", "Musik", ["Film", "Sastra", "Desain"], "Ambon menjadi anggota Jaringan Kota Kreatif UNESCO dalam bidang musik pada 2019.", "Bidang ini berkaitan dengan bunyi dan lagu."),
    item("Sebagai kota kepulauan, Ambon memiliki hubungan kuat dengan ...", "laut, pelabuhan, dan pelayaran", ["gletser dan kereta salju", "gurun dan oasis", "padang rumput kutub"], "Kehidupan kepulauan membuat laut dan pelayaran penting bagi hubungan antarpulau.", "Pilih sarana yang menghubungkan pulau-pulau."),
  ],
  ternate: [
    item("Ternate merupakan bagian dari Provinsi ...", "Maluku Utara", ["Maluku", "Papua Barat", "Sulawesi Utara"], "Kota Ternate berada di Provinsi Maluku Utara.", "Provinsi ini berada di utara Kepulauan Maluku."),
    item("Kota Ternate terletak di Pulau ...", "Ternate", ["Buru", "Seram", "Halmahera"], "Kota Ternate berada di Pulau Ternate, sebuah pulau vulkanik.", "Nama pulau dan kotanya sama."),
    item("Gunung api yang menjadi ciri bentang alam Pulau Ternate adalah ...", "Gunung Gamalama", ["Gunung Rinjani", "Gunung Merapi", "Gunung Tambora"], "Gamalama adalah gunung api yang berada di Pulau Ternate.", "Gunung ini terlihat dari banyak bagian kota."),
    item("Ternate memiliki peran penting dalam sejarah perdagangan ...", "cengkih", ["teh", "kopi", "lada putih saja"], "Ternate termasuk pusat penting perdagangan cengkih di Kepulauan Maluku.", "Rempah ini pernah sangat bernilai bagi pedagang dunia."),
    item("Masyarakat dapat mengurangi risiko tinggal dekat gunung api dengan ...", "memahami informasi dan arahan resmi kebencanaan", ["mendekati kawah saat ada peringatan", "mengabaikan jalur evakuasi", "menyebarkan kabar tanpa memeriksa"], "Informasi resmi dan kesiapsiagaan membantu warga menghadapi aktivitas gunung api.", "Pilih sumber tindakan yang dapat dipercaya."),
  ],
  jayapura: [
    item("Jayapura merupakan ibu kota Provinsi ...", "Papua", ["Papua Selatan", "Papua Pegunungan", "Papua Barat Daya"], "Jayapura adalah ibu kota Provinsi Papua.", "Kota ini berada di bagian utara Pulau Papua."),
    item("Perairan di depan Kota Jayapura dikenal sebagai ...", "Teluk Yos Sudarso", ["Teluk Cenderawasih", "Teluk Tomini", "Teluk Bone"], "Kota Jayapura berada di tepi Teluk Yos Sudarso.", "Nama teluk ini diambil dari nama pahlawan nasional."),
    item("Danau Sentani berada dekat Jayapura, di wilayah ...", "Kabupaten Jayapura", ["Kabupaten Merauke", "Kabupaten Mimika", "Kabupaten Biak Numfor"], "Danau Sentani terletak di Kabupaten Jayapura, tidak jauh dari Kota Jayapura.", "Bedakan kota dengan kabupaten di sekitarnya."),
    item("Masyarakat Papua memiliki beragam bahasa dan budaya, sehingga pengunjung sebaiknya ...", "menghormati adat dan bertanya dengan sopan", ["menganggap semua kelompok sama", "mengambil benda adat tanpa izin", "menertawakan bahasa setempat"], "Menghargai keragaman berarti menghormati aturan dan kebiasaan masyarakat setempat.", "Pilih sikap yang menunjukkan rasa hormat."),
    item("Kota pesisir dan perbukitan seperti Jayapura perlu menjaga ...", "kawasan hutan, lereng, dan laut", ["gletser dan padang es", "gurun dan oasis", "hutan pinus bersalju"], "Hutan, lereng, dan laut saling terhubung dalam menjaga lingkungan kota.", "Pilih bentang alam yang memang ada di kawasan ini."),
  ],
  merauke: [
    item("Merauke merupakan ibu kota Provinsi ...", "Papua Selatan", ["Papua", "Papua Tengah", "Papua Pegunungan"], "Merauke adalah ibu kota Provinsi Papua Selatan.", "Provinsi ini berada di bagian selatan Pulau Papua."),
    item("Taman nasional dekat Merauke yang melindungi lahan basah dan savana adalah ...", "Taman Nasional Wasur", ["Taman Nasional Komodo", "Taman Nasional Bunaken", "Taman Nasional Bromo Tengger Semeru"], "Taman Nasional Wasur berada di Papua Selatan dan dikenal dengan ekosistem lahan basah serta savana.", "Nama taman ini sering disebut sebagai savana luas di Papua."),
    item("Merauke berada dekat perbatasan Indonesia dengan ...", "Papua Nugini", ["Malaysia", "Timor-Leste", "Singapura"], "Wilayah Merauke di bagian selatan Papua berbatasan dengan Papua Nugini.", "Negara tetangga ini berada di sisi timur Pulau Papua."),
    item("Salah satu masyarakat adat yang telah lama tinggal di wilayah Merauke adalah ...", "Marind", ["Baduy", "Sasak", "Minahasa"], "Masyarakat Marind merupakan salah satu kelompok masyarakat adat di wilayah Merauke.", "Nama ini berasal dari Papua bagian selatan."),
    item("Lahan basah Wasur penting dijaga karena ...", "menjadi habitat satwa dan membantu mengatur air", ["hanya berguna untuk pertambangan", "merupakan padang salju", "tidak memiliki kehidupan"], "Lahan basah menyediakan habitat dan membantu menyimpan serta mengalirkan air.", "Pilih manfaat yang mendukung alam dan masyarakat."),
  ],
};

const SABANG_PROVINCE_SOURCE = "https://www.indonesia.travel/id/id/cruise/ports/sabang-aceh";
const SABANG_ZERO_POINT_SOURCE = "https://www.indonesia.travel/sg/en/cruise/ports/sabang-aceh";
const SABANG_WEH_SOURCE = "https://www.indonesia.travel/sa/en/destination/sumatra/aceh/weh-island";
const SABANG_RUBIAH_SOURCE = "https://www.indonesia.travel/gb/en/destination/sumatra/aceh/pulau-rubiah";
const BANDA_ACEH_SOURCE = "https://www.indonesia.travel/id/id/destination/sumatra/aceh/banda-aceh";
const BAITURRAHMAN_SOURCE = "https://www.indonesia.travel/id/id/destination/sumatra/aceh/banda-aceh---the-grand-mosque-of-baiturrahman";
const TSUNAMI_MUSEUM_SOURCE = "https://www.indonesia.travel/id/id/travel-ideas/pilgrimage/museum-tsunami-aceh";
const KRUENG_ACEH_SOURCE = "https://dishub.acehprov.go.id/2019/10/29/krueng-aceh-histori-dan-potensi/";
const SAMAN_SOURCE = "https://ich.unesco.org/en/lists?USL=00509";
const BANJARBARU_CAPITAL_SOURCE = "https://peraturan.bpk.go.id/Details/202556/uu-no-8-tahun-2022";

// Lima rujukan per pos mengikuti urutan soal dalam QUESTION_BANK. Sumber resmi
// ini memberi jejak editorial pada seluruh butir umum; soal Sabang dan Banda
// Aceh memakai rujukan per-butir yang sudah dicantumkan di definisinya.
const QUESTION_SOURCE_REFERENCES: Readonly<Record<string, readonly string[]>> = {
  medan: [
    "https://www.indonesia.travel/id/id/travel-ideas/adventure/38-destinations-in-indonesia",
    "https://www.indonesia.travel/id/id/destination/sumatra/north-sumatra/istana-maimun",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/tempat-bersejarah-di-medan",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/tempat-bersejarah-di-medan",
    "https://www.indonesia.travel/id/id/destination/sumatra/north-sumatra/lake-toba",
  ],
  palembang: [
    "https://www.indonesia.travel/id/id/destination/sumatra/south-sumatra",
    "https://www.indonesia.travel/id/id/destination/sumatra/south-sumatra/jembatan-ampera",
    "https://www.indonesia.travel/id/id/destination/sumatra/south-sumatra/jembatan-ampera",
    "https://www.indonesia.travel/id/id/destination/sumatra/south-sumatra",
    "https://www.indonesia.travel/id/id/travel-ideas/gastronomy/makanan-khas-palembang",
  ],
  jakarta: [
    "https://www.indonesia.travel/id/id/destination/java/jakarta/dki-jakarta",
    "https://www.indonesia.travel/id/id/destination/java/jakarta/dki-jakarta---national-monument",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/explore-jakarta-kota-tua-today-s-old-batavia",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/looking-for-a-historical-trip-in-jakarta-these-spots-will-send-you-back-in-time",
    "https://www.jakarta.go.id/index.php/landmark-jakarta",
  ],
  bandung: [
    "https://www.indonesia.travel/id/id/destination/java/west-java",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/gedung-sate",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/tempat-bersejarah-di-bandung",
    "https://www.indonesia.travel/id/id/travel-ideas/heritage/tempat-bersejarah-di-bandung",
    "https://www.indonesia.travel/id/id/destination/java/west-java",
  ],
  yogyakarta: [
    "https://www.indonesia.travel/id/id/destination/java/yogyakarta/yogyakarta",
    "https://www.indonesia.travel/id/id/destination/java/yogyakarta/karaton-ngayogyakarta",
    "https://www.indonesia.travel/id/id/destination/java/yogyakarta/yogyakarta---malioboro",
    "https://www.indonesia.travel/id/id/destination/java/yogyakarta/yogyakarta",
    "https://www.indonesia.travel/id/id/destination/java/yogyakarta/yogyakarta",
  ],
  denpasar: [
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali/museum-bali",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali/taman-puputan",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali/bali---subak",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali",
  ],
  pontianak: [
    "https://www.indonesia.travel/id/id/destination/kalimantan/west-kalimantan/pontianak",
    "https://www.indonesia.travel/id/id/destination/kalimantan/west-kalimantan/pontianak",
    "https://www.indonesia.travel/id/id/destination/kalimantan/west-kalimantan/pontianak---the-equatorial-monument",
    "https://www.indonesia.travel/id/id/destination/kalimantan/west-kalimantan/pontianak",
    "https://www.indonesia.travel/id/id/destination/kalimantan/west-kalimantan/pontianak",
  ],
  "palangka-raya": [
    "https://www.indonesia.travel/id/id/destination/kalimantan/central-kalimantan",
    "https://www.indonesia.travel/id/id/destination/kalimantan/central-kalimantan",
    "https://www.indonesia.travel/id/id/destination/kalimantan/central-kalimantan/museum-balanga",
    "https://www.indonesia.travel/id/id/destination/kalimantan/central-kalimantan",
    "https://www.indonesia.travel/id/id/destination/kalimantan/central-kalimantan",
  ],
  banjarmasin: [
    BANJARBARU_CAPITAL_SOURCE,
    "https://www.indonesia.travel/id/id/destination/kalimantan/south-kalimantan/banjarmasin",
    "https://www.indonesia.travel/id/id/destination/kalimantan/south-kalimantan/banjarmasin",
    "https://www.indonesia.travel/id/id/destination/kalimantan/south-kalimantan/banjarmasin---sasirangan",
    "https://www.indonesia.travel/id/id/destination/kalimantan/south-kalimantan",
  ],
  samarinda: [
    "https://www.indonesia.travel/id/id/destination/kalimantan/east-kalimantan",
    "https://www.indonesia.travel/id/id/travel-ideas/culture/sungai-mahakam",
    "https://www.indonesia.travel/id/id/travel-ideas/culture/tenun-samarinda",
    "https://www.indonesia.travel/id/id/destination/kalimantan/east-kalimantan",
    "https://www.indonesia.travel/id/id/travel-ideas/culture/sungai-mahakam",
  ],
  makassar: [
    "https://www.indonesia.travel/id/id/destination/sulawesi/south-sulawesi/makassar",
    "https://www.indonesia.travel/id/id/destination/sulawesi/south-sulawesi/benteng-rotterdam",
    "https://ich.unesco.org/en/RL/pinisi-art-of-boatbuilding-in-south-sulawesi-01197",
    "https://www.indonesia.travel/id/id/travel-ideas/adventure/fascinating-things-to-see-and-do-when-in-makassar",
    "https://www.indonesia.travel/id/id/destination/sulawesi/south-sulawesi/makassar",
  ],
  palu: [
    "https://www.indonesia.travel/id/id/destination/sulawesi/central-sulawesi",
    "https://www.indonesia.travel/id/id/destination/sulawesi/central-sulawesi/palu",
    "https://www.bmkg.go.id/gempabumi/ulasan-guncangan-tanah/ulasan-guncangan-tanah-akibat-gempabumi-utara-donggala-sulteng-28-september-2018",
    "https://www.bmkg.go.id/siaran-pers/peringatan-6-tahun-tsunami-palu-bmkg-laksanakan-latihan-uji-komunikasi-gempa-bumi-dan-tsunami",
    "https://www.indonesia.travel/id/id/destination/sulawesi/central-sulawesi/palu",
  ],
  gorontalo: [
    "https://www.indonesia.travel/id/id/destination/sulawesi/gorontalo",
    "https://www.indonesia.travel/gb/en/travel-ideas/culture/dulohupa",
    "https://www.indonesia.travel/id/id/travel-ideas/culture/biliu-and-paluwala-traditional-attire",
    "https://www.indonesia.travel/id/id/destination/sulawesi/gorontalo",
    "https://www.indonesia.travel/id/id/destination/sulawesi/gorontalo",
  ],
  manado: [
    "https://www.indonesia.travel/id/id/destination/sulawesi/north-sulawesi",
    "https://www.indonesia.travel/id/id/destination/sulawesi/north-sulawesi/manado---bunaken",
    "https://www.indonesia.travel/id/id/destination/sulawesi/north-sulawesi",
    "https://www.indonesia.travel/id/id/travel-ideas/adventure/exciting-experiences-in-and-around-manado",
    "https://www.indonesia.travel/id/id/destination/sulawesi/north-sulawesi/manado---bunaken",
  ],
  mataram: [
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara/lombok",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara/lombok",
    "https://www.indonesia.travel/id/en/muslim-friendly-travel/attraction/islamic-center-ntb",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara",
  ],
  bima: [
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara/upt-museum-asi-mbojo",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara/upt-museum-asi-mbojo",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara",
  ],
  "labuan-bajo": [
    "https://www.indonesia.travel/id/id/travel-ideas/marine/9-destinasi-sailing-snorkeling-di-labuan-bajo",
    "https://www.indonesia.travel/id/id/travel-ideas/marine/3-hari-2-malam-menjelajahi-labuan-bajo",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/labuan-bajo---komodo-national-park",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/labuan-bajo---komodo-national-park",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/labuan-bajo---komodo-national-park",
  ],
  kupang: [
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/kupang-on-timor",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/kupang-on-timor",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara",
    "https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/kupang-on-timor",
  ],
  ambon: [
    "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/ambon",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/ambon",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/ambon",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/ambon",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/ambon",
  ],
  ternate: [
    "https://www.indonesia.travel/id/id/destination/maluku-papua/north-maluku",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/north-maluku/ternate-and-tidore",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/north-maluku/ternate-and-tidore",
    "https://www.indonesia.travel/id/id/travel-ideas/gastronomy/afo-clove-gastronomy-tour",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/north-maluku/ternate-and-tidore",
  ],
  jayapura: [
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua/jayapura",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua/jayapura",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua/jayapura---lake-sentani",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua/jayapura",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua/jayapura",
  ],
  merauke: [
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua-selatan/merauke",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua-selatan/merauke---wasur-national-park",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua-selatan/merauke",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua-selatan/merauke---wasur-national-park",
    "https://www.indonesia.travel/id/id/destination/maluku-papua/papua-selatan/merauke---wasur-national-park",
  ],
};

const BANDA_ACEH_QUESTIONS_BY_GRADE: Readonly<Record<number, readonly ExpeditionQuestionSpec[]>> = {
  4: [
    item("Banda Aceh adalah ibu kota provinsi ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh merupakan ibu kota Provinsi Aceh.", "Cari provinsi yang berada di ujung utara Sumatra.", BANDA_ACEH_SOURCE),
    item("Masjid bersejarah yang menjadi salah satu ikon Banda Aceh adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Masjid Raya Baiturrahman berada di pusat Banda Aceh dan menjadi salah satu landmark kota.", "Nama masjid ini sering muncul dalam kisah sejarah Aceh.", BAITURRAHMAN_SOURCE),
    item("Museum Tsunami Aceh mengajak pengunjung mengenang peristiwa ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum ini menjadi tempat belajar dan mengenang tsunami yang melanda Aceh pada 2004.", "Peristiwa itu terjadi pada 26 Desember.", TSUNAMI_MUSEUM_SOURCE),
    item("Sungai yang melintasi wilayah Banda Aceh dikenal sebagai ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Krueng Aceh merupakan sungai yang berperan dalam kehidupan dan sejarah wilayah Banda Aceh.", "Kata krueng berarti sungai dalam bahasa Aceh.", KRUENG_ACEH_SOURCE),
    item("Tari Saman berkembang di masyarakat Gayo, yang berada di Provinsi ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Tari Saman merupakan warisan budaya masyarakat Gayo di Provinsi Aceh.", "Gayo adalah masyarakat yang tinggal di wilayah Aceh.", SAMAN_SOURCE),
  ],
  5: [
    item("Jika sebuah peta menempatkan Banda Aceh sebagai ibu kota provinsi, nama provinsi yang harus dicantumkan adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh adalah ibu kota Provinsi Aceh. Kota merupakan bagian dari wilayah provinsi.", "Bedakan nama kota dan nama provinsi.", BANDA_ACEH_SOURCE),
    item("Dalam rute wisata sejarah di pusat Banda Aceh, masjid bersejarah yang menjadi landmark kota adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Masjid Raya Baiturrahman berada di pusat Banda Aceh dan menjadi landmark penting kota.", "Pilih masjid yang memang berada di Banda Aceh.", BAITURRAHMAN_SOURCE),
    item("Pengunjung Museum Tsunami Aceh belajar tentang bencana yang melanda Aceh pada tahun ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum ini mengenang tsunami Aceh 2004 sekaligus membantu pengunjung belajar tentang kesiapsiagaan bencana.", "Peristiwa besar itu terjadi pada tahun 2004.", TSUNAMI_MUSEUM_SOURCE),
    item("Pada peta kota, aliran sungai yang dicatat melintasi wilayah Banda Aceh bernama ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Krueng Aceh mengalir di kawasan Banda Aceh dan Aceh Besar.", "Nama sungainya menggunakan kata Aceh.", KRUENG_ACEH_SOURCE),
    item("Tari Saman dikaitkan dengan masyarakat Gayo. Provinsi tempat masyarakat Gayo berasal adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "UNESCO mencatat Tari Saman sebagai seni tradisi masyarakat Gayo di Provinsi Aceh.", "Cari wilayah tempat masyarakat Gayo tinggal.", SAMAN_SOURCE),
  ],
  6: [
    item("Catatan geografi menyebut Banda Aceh sebagai ibu kota wilayah administratif. Wilayah yang dimaksud adalah Provinsi ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh merupakan ibu kota Provinsi Aceh. Kota dan provinsi adalah dua tingkat wilayah administratif.", "Pilih nama provinsi, bukan nama kota lain.", BANDA_ACEH_SOURCE),
    item("Seorang siswa mencari landmark bersejarah di pusat Banda Aceh. Bangunan yang sesuai dengan keterangan itu adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Masjid Raya Baiturrahman berada di pusat kota Banda Aceh dan memiliki nilai sejarah bagi masyarakat Aceh.", "Cocokkan nama bangunan dengan kotanya.", BAITURRAHMAN_SOURCE),
    item("Museum Tsunami Aceh menghubungkan ingatan terhadap bencana dengan pendidikan kesiapsiagaan. Bencana yang dipelajari adalah ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum ini menyajikan sejarah tsunami Aceh 2004 serta pembelajaran mitigasi dan kesiapsiagaan.", "Cari peristiwa yang menjadi alasan museum itu dibangun.", TSUNAMI_MUSEUM_SOURCE),
    item("Sungai yang berperan dalam sejarah dan aktivitas kawasan Banda Aceh adalah ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Krueng Aceh menjadi bagian dari sejarah kota dan pernah berfungsi sebagai jalur kegiatan masyarakat.", "Nama sungai ini juga dipakai pada kanal dan kawasan di Banda Aceh.", KRUENG_ACEH_SOURCE),
    item("Sumber UNESCO mengaitkan Tari Saman dengan masyarakat Gayo. Masyarakat Gayo berasal dari Provinsi ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "UNESCO mencatat Tari Saman sebagai seni pertunjukan tradisional masyarakat Gayo di Provinsi Aceh.", "Jangan menyamakan tempat pertunjukan nasional dengan asal tradisi.", SAMAN_SOURCE),
  ],
  7: [
    item("Untuk mengelompokkan Banda Aceh pada peta administrasi, provinsi yang menaungi kota tersebut adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh merupakan ibu kota Provinsi Aceh. Peta administrasi menunjukkan hubungan kota dengan provinsinya.", "Pilih wilayah administratif yang menaungi kota itu.", BANDA_ACEH_SOURCE),
    item("Peta pusat Banda Aceh menandai sebuah masjid bersejarah yang menjadi landmark kota. Nama tempat itu adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Masjid Raya Baiturrahman terletak di pusat Kota Banda Aceh dan menjadi landmark sejarah serta budaya.", "Cocokkan landmark dengan kota pada peta.", BAITURRAHMAN_SOURCE),
    item("Sebuah museum di Banda Aceh menggabungkan dokumentasi bencana dan edukasi mitigasi. Peristiwa utama yang didokumentasikan adalah ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum Tsunami Aceh memperingati tsunami 2004 dan mengajarkan kesiapsiagaan menghadapi bencana.", "Hubungkan nama museum dengan peristiwa yang dialami Aceh.", TSUNAMI_MUSEUM_SOURCE),
    item("Dalam catatan transportasi dan sejarah Banda Aceh, nama sungai yang muncul adalah ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Krueng Aceh berperan penting dalam sejarah kawasan dan menjadi bagian dari jaringan sungai di Banda Aceh serta Aceh Besar.", "Pilih sungai yang namanya terkait langsung dengan Aceh.", KRUENG_ACEH_SOURCE),
    item("Sebuah sumber budaya menyebut Tari Saman sebagai tradisi masyarakat Gayo. Atribusi wilayah yang tepat adalah Provinsi ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "UNESCO mengaitkan Tari Saman dengan masyarakat Gayo di Aceh. Atribusi ini tidak berarti semua masyarakat Aceh memiliki tradisi yang sama.", "Hubungkan tradisi dengan kelompok masyarakat dan wilayah yang disebut sumber.", SAMAN_SOURCE),
  ],
  8: [
    item("Banda Aceh tercatat sebagai ibu kota provinsi. Jika tabel wilayah disusun menurut provinsi, kota itu masuk ke ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh adalah ibu kota Provinsi Aceh; nama kota dan provinsi menunjukkan cakupan wilayah yang berbeda.", "Pisahkan nama kota dari nama provinsi.", BANDA_ACEH_SOURCE),
    item("Masjid Raya Baiturrahman berada di pusat Banda Aceh dan dikenal sebagai landmark bersejarah. Nama landmark yang sesuai dengan sumber adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Sumber menempatkan Masjid Raya Baiturrahman di pusat Banda Aceh. Nama dan lokasi harus dipasangkan berdasarkan bukti.", "Gunakan keterangan lokasi, bukan sekadar mengenali jenis bangunan.", BAITURRAHMAN_SOURCE),
    item("Museum Tsunami Aceh tidak hanya mengenang korban, tetapi juga mengajarkan kesiapsiagaan. Museum itu berkaitan dengan tsunami tahun ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum ini mendokumentasikan tsunami Aceh 2004 dan mengajarkan mitigasi serta kesiapsiagaan bencana.", "Pilih peristiwa yang menjadi fokus museum tersebut.", TSUNAMI_MUSEUM_SOURCE),
    item("Krueng Aceh disebut dalam sejarah kota dan aktivitas sungai. Nama sungai yang sesuai dengan sumber itu adalah ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Sumber pemerintah Aceh membahas Krueng Aceh sebagai sungai yang terkait dengan kawasan Banda Aceh.", "Cocokkan nama pada sumber dengan pilihan sungai.", KRUENG_ACEH_SOURCE),
    item("UNESCO mencatat Tari Saman sebagai seni tradisi masyarakat Gayo. Wilayah provinsi yang disebut dalam catatan tersebut adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Catatan UNESCO menempatkan masyarakat Gayo dan tradisi Saman di Provinsi Aceh.", "Baca kelompok masyarakat dan wilayah yang dinyatakan bersama dalam sumber.", SAMAN_SOURCE),
  ],
  9: [
    item("Sebuah laporan menyebut Banda Aceh sebagai ibu kota provinsi. Nama provinsi yang benar untuk melengkapi laporan tersebut adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Banda Aceh merupakan ibu kota Provinsi Aceh. Informasi ini menyatakan hubungan antara kota dan wilayah provinsi.", "Nilai pasangan kota-provinsi, bukan hanya nama provinsi.", BANDA_ACEH_SOURCE),
    item("Rute sejarah Banda Aceh mencantumkan sebuah masjid bersejarah di pusat kota. Nama landmark yang sesuai dengan sumber adalah ...", "Masjid Raya Baiturrahman", ["Masjid Istiqlal", "Masjid Menara Kudus", "Masjid Agung Demak"], "Sumber lokasi menempatkan Masjid Raya Baiturrahman di pusat Banda Aceh. Kesimpulan mengikuti bukti tempat yang dicantumkan.", "Cocokkan landmark dengan kota yang disebut sumber.", BAITURRAHMAN_SOURCE),
    item("Museum Tsunami Aceh memuat dokumentasi sejarah sekaligus pembelajaran mitigasi. Peristiwa yang menjadi konteks utamanya adalah ...", "tsunami Samudra Hindia 2004", ["letusan Krakatau 1883", "gempa Yogyakarta 2006", "banjir Jakarta 2007"], "Museum Tsunami Aceh mengenang bencana 2004 dan mengajarkan kesiapsiagaan; fungsi pendidikan itu tidak mengubah peristiwa sejarah yang menjadi konteksnya.", "Bedakan peristiwa yang dikenang dari tujuan pendidikan museum.", TSUNAMI_MUSEUM_SOURCE),
    item("Sumber pemerintah menyebut Krueng Aceh berperan dalam sejarah dan aktivitas kawasan Banda Aceh. Nama sungai yang dimaksud adalah ...", "Krueng Aceh", ["Sungai Mahakam", "Sungai Kapuas", "Sungai Bengawan Solo"], "Krueng Aceh disebut dalam sumber pemerintah Aceh sebagai sungai yang terkait dengan sejarah dan aktivitas kawasan Banda Aceh.", "Gunakan nama sungai yang secara langsung disebut sumber.", KRUENG_ACEH_SOURCE),
    item("Ketika menyebut Tari Saman, seorang penulis mengaitkannya dengan masyarakat Gayo. Provinsi yang didukung catatan UNESCO adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "UNESCO mengaitkan Tari Saman dengan masyarakat Gayo di Provinsi Aceh. Atribusi khusus ini menjaga agar asal tradisi tidak digeneralisasi ke seluruh budaya Indonesia.", "Cocokkan kelompok masyarakat dan provinsi dari sumber.", SAMAN_SOURCE),
  ],
};

const SABANG_QUESTIONS_BY_GRADE: Readonly<Record<number, readonly ExpeditionQuestionSpec[]>> = {
  4: [
    item("Sabang merupakan kota di provinsi mana?", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Sabang adalah kota di Provinsi Aceh. Kota dan provinsi adalah dua tingkat wilayah yang berbeda.", "Cari provinsi yang berada di bagian utara Sumatra.", SABANG_PROVINCE_SOURCE),
    item("Pulau tempat Kota Sabang berada bernama ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Kota Sabang terletak di Pulau Weh, di lepas pantai utara Aceh.", "Pulau ini berada di sebelah utara Banda Aceh.", SABANG_PROVINCE_SOURCE),
    item("Tugu Kilometer Nol Indonesia di Sabang menandai ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Tugu Kilometer Nol di Sabang menandai titik paling barat wilayah Indonesia.", "Bandingkan dengan Merauke yang berada jauh di timur.", SABANG_ZERO_POINT_SOURCE),
    item("Sabang berada dekat pintu masuk perairan ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Pulau Weh berada dekat pintu masuk Selat Malaka, sehingga posisinya berkaitan dengan pelayaran di kawasan itu.", "Pilih selat yang berada dekat Pulau Weh.", SABANG_WEH_SOURCE),
    item("Saat snorkeling di Pulau Rubiah, pengunjung dapat mengamati ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Pulau Rubiah dikenal untuk snorkeling dan menyelam, termasuk melihat terumbu karang dan ikan.", "Cari kegiatan yang dilakukan di laut.", SABANG_RUBIAH_SOURCE),
  ],
  5: [
    item("Sabang adalah kota di Aceh. Provinsi yang menaungi kota itu adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Sabang merupakan kota sekaligus bagian dari Provinsi Aceh; nama kota dan provinsinya tidak sama tingkatnya.", "Bedakan nama kota dengan nama provinsi.", SABANG_PROVINCE_SOURCE),
    item("Sabang tidak berada di daratan utama Sumatra. Kota itu berada di Pulau ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Sabang berada di Pulau Weh, sebuah pulau di lepas pantai utara Aceh.", "Pulau tujuan ini berada di dekat Banda Aceh.", SABANG_PROVINCE_SOURCE),
    item("Jika perjalanan dimulai dari Merauke menuju Tugu Kilometer Nol Sabang, fungsi tugu itu adalah sebagai ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Tugu di Sabang menandai titik paling barat Indonesia, sedangkan Merauke berada di bagian timur.", "Bandingkan posisi kedua kota dari barat ke timur.", SABANG_ZERO_POINT_SOURCE),
    item("Kapal yang melintasi jalur laut dekat Pulau Weh berada dekat pintu masuk ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Pulau Weh terletak dekat pintu masuk Selat Malaka, sehingga letaknya berkaitan dengan pelayaran di kawasan itu.", "Cari selat yang berada di sisi timur laut Pulau Weh.", SABANG_WEH_SOURCE),
    item("Pengunjung yang snorkeling di Pulau Rubiah dapat mengamati ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Terumbu karang adalah bagian dari lingkungan bawah laut. Pengamatan yang bertanggung jawab membantu menjaga habitat.", "Pilih lingkungan yang berkaitan dengan snorkeling dan menyelam.", SABANG_RUBIAH_SOURCE),
  ],
  6: [
    item("Catatan perjalanan menyebut Sabang berada di Pulau Weh. Provinsi yang tepat untuk melengkapi catatan itu adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Sabang berada di Pulau Weh dan termasuk Provinsi Aceh. Pulau menjelaskan letak fisik, sedangkan provinsi menjelaskan wilayah administratif.", "Pisahkan informasi tentang pulau dan provinsi.", SABANG_PROVINCE_SOURCE),
    item("Seseorang berangkat dari Banda Aceh menuju Kota Sabang. Pulau yang menjadi lokasi Kota Sabang adalah ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Kota Sabang terletak di Pulau Weh, di lepas pantai utara Aceh.", "Nama pulau ini berbeda dari nama provinsinya.", SABANG_PROVINCE_SOURCE),
    item("Keterangan paling tepat tentang fungsi Tugu Kilometer Nol di Sabang adalah sebagai ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Tugu Kilometer Nol di Sabang menandai titik paling barat Indonesia. Merauke berada di bagian timur.", "Bandingkan letak kedua tempat pada peta.", SABANG_ZERO_POINT_SOURCE),
    item("Sabang dekat pintu masuk Selat Malaka. Lokasi perairan yang berkaitan dengan posisi itu adalah ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Pulau Weh berada dekat pintu masuk Selat Malaka. Letak ini menjelaskan kaitan geografis Sabang dengan pelayaran setempat.", "Hubungkan posisi Pulau Weh dengan selat terdekat.", SABANG_WEH_SOURCE),
    item("Saat menyelam di Pulau Rubiah, pengunjung dapat mengamati ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Terumbu karang dan ikan menjadi bagian dari lingkungan bawah laut yang dapat diamati di sekitar Pulau Rubiah.", "Pikirkan hubungan antara karang dan kehidupan laut.", SABANG_RUBIAH_SOURCE),
  ],
  7: [
    item("Untuk mengelompokkan Sabang pada peta administrasi, provinsi yang harus dipilih adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Sabang adalah kota di Provinsi Aceh. Peta administrasi mengelompokkan wilayah menurut batas pemerintahan, bukan bentuk pulaunya.", "Cari batas provinsi, bukan batas pulau.", SABANG_PROVINCE_SOURCE),
    item("Peta menunjukkan Kota Sabang berada di sebuah pulau lepas pantai utara Aceh. Nama pulau yang cocok dengan keterangan itu adalah ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Pulau Weh berada di lepas pantai utara Aceh dan menjadi lokasi Kota Sabang.", "Cocokkan pulau dengan letaknya di dekat Banda Aceh.", SABANG_PROVINCE_SOURCE),
    item("Tugu Kilometer Nol di Sabang digunakan sebagai penanda geografis berupa ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Monumen Kilometer Nol di Sabang menandai titik paling barat wilayah Indonesia.", "Bedakan keterangan arah dengan batas provinsi.", SABANG_ZERO_POINT_SOURCE),
    item("Peta pelayaran menempatkan Pulau Weh dekat pintu masuk Selat Malaka. Jalur perairan yang sesuai dengan keterangan itu adalah ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Sumber lokasi menempatkan Pulau Weh dekat pintu masuk Selat Malaka. Kesimpulan ini mengikuti lokasi yang diberikan.", "Pilih perairan yang disebut dalam keterangan lokasi.", SABANG_WEH_SOURCE),
    item("Saat snorkeling di Pulau Rubiah, pengunjung terutama mengamati ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Terumbu karang dan ikan menjadi bagian dari lingkungan bawah laut Pulau Rubiah.", "Pilih daya tarik yang ada di bawah permukaan laut.", SABANG_RUBIAH_SOURCE),
  ],
  8: [
    item("Sebuah peta menempatkan Kota Sabang pada Pulau Weh di wilayah Aceh. Jika data dikelompokkan menurut provinsi, Sabang masuk ke ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Pulau Weh menjelaskan lokasi fisik Sabang, sedangkan Aceh adalah provinsinya. Kedua label itu menjawab pertanyaan peta yang berbeda.", "Tentukan dulu apakah yang dicari pulau atau provinsi.", SABANG_PROVINCE_SOURCE),
    item("Banda Aceh berada di Pulau Sumatra, sedangkan Sabang berada di sebuah pulau lepas pantai utara Aceh. Label pulau yang tepat untuk Kota Sabang adalah ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Sabang adalah kota di Pulau Weh. Keterangan lepas pantai membedakan pulau itu dari daratan utama Sumatra.", "Perhatikan keterangan bahwa Sabang berada di pulau lepas pantai.", SABANG_PROVINCE_SOURCE),
    item("Pada peta Indonesia, label Kilometer Nol di Sabang pada sisi yang berlawanan dari Merauke mengacu pada ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Sabang menandai titik paling barat Indonesia dan Merauke berada di bagian timur. Keduanya membantu membaca rentang barat–timur kepulauan.", "Bandingkan posisi Sabang dan Merauke pada peta.", SABANG_ZERO_POINT_SOURCE),
    item("Sumber menyebut Pulau Weh berada di pintu masuk Selat Malaka. Jalur perairan yang didukung oleh informasi itu adalah ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Kedekatan Pulau Weh dengan pintu masuk Selat Malaka mendukung kesimpulan lokasi tersebut, bukan perpindahan Sabang ke selat lain.", "Pilih perairan yang sesuai dengan letak Pulau Weh.", SABANG_WEH_SOURCE),
    item("Kegiatan menyelam di Pulau Rubiah memberi kesempatan untuk mengamati ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Terumbu karang merupakan bagian dari lingkungan bawah laut yang menjadi daya tarik Pulau Rubiah. Kegiatan wisata perlu menjaga habitat itu.", "Hubungkan kegiatan menyelam dengan lingkungan yang diamati.", SABANG_RUBIAH_SOURCE),
  ],
  9: [
    item("Sebuah laporan menyebut Kota Sabang berada di Pulau Weh. Untuk melengkapi identitas administratif kota tersebut, provinsi yang benar adalah ...", "Aceh", ["Sumatera Utara", "Sumatera Barat", "Riau"], "Keterangan Pulau Weh adalah lokasi fisik; keterangan Provinsi Aceh adalah identitas administratif Sabang. Keduanya tidak saling menggantikan.", "Bedakan keterangan geografis fisik dan administratif.", SABANG_PROVINCE_SOURCE),
    item("Seorang pembuat peta menempatkan Sabang di Pulau Nias. Koreksi yang didukung informasi lokasi Sabang adalah memindahkannya ke Pulau ...", "Pulau Weh", ["Pulau Nias", "Pulau Simeulue", "Pulau Enggano"], "Kota Sabang berada di Pulau Weh, bukan Pulau Nias. Ketepatan nama pulau penting ketika membaca dan membuat peta.", "Cari pulau yang disebut sebagai lokasi Kota Sabang.", SABANG_PROVINCE_SOURCE),
    item("Jika Kilometer Nol Sabang dipakai sebagai acuan paling barat, posisi yang ditandai adalah ...", "titik acuan paling barat Indonesia", ["titik paling utara Indonesia", "titik paling selatan Indonesia", "titik paling timur Indonesia"], "Sabang menandai titik paling barat Indonesia dan Merauke berada di sisi timur. Acuan ini menggambarkan rentang arah, bukan satu jalur perjalanan tunggal.", "Bandingkan letak kedua ujung pada peta, bukan memilih rute kapal tertentu.", SABANG_ZERO_POINT_SOURCE),
    item("Pernyataan: “Sabang berada dekat pintu masuk Selat Malaka.” Jalur perairan yang dimaksud adalah ...", "jalur masuk Selat Malaka", ["pintu masuk Selat Sunda", "pintu masuk Selat Makassar", "Laut Natuna Utara"], "Sumber menyebut Pulau Weh berada dekat pintu masuk Selat Malaka. Penjelasan ini mempertahankan lokasi yang disebut tanpa mengalihkannya ke perairan lain.", "Uji apakah nama perairan sesuai dengan lokasi yang diberikan.", SABANG_WEH_SOURCE),
    item("Kegiatan menyelam di Pulau Rubiah paling langsung menunjukkan daya tarik ...", "kehidupan bawah laut dan terumbu karang", ["jalur trekking dan hutan pulau", "situs sejarah masa kolonial", "pantai dan panorama perbukitan"], "Kegiatan menyelam memberi kesempatan menikmati lingkungan bawah laut Pulau Rubiah, termasuk terumbu karang dan ikan.", "Hubungkan kegiatan menyelam dengan lingkungan yang diamati.", SABANG_RUBIAH_SOURCE),
  ],
};

const GRADE_OBJECTIVES: Readonly<Record<number, string>> = {
  4: "Peserta didik mengenali letak wilayah dan ciri lingkungan serta budaya Nusantara.",
  5: "Peserta didik menghubungkan kondisi wilayah dengan kehidupan masyarakat Nusantara.",
  6: "Peserta didik menjelaskan keberagaman geografis, sejarah, dan budaya Indonesia.",
  7: "Peserta didik mengidentifikasi hubungan lokasi, bentang alam, dan aktivitas masyarakat.",
  8: "Peserta didik menjelaskan pengaruh kondisi geografis terhadap sejarah dan budaya wilayah.",
  9: "Peserta didik menganalisis hubungan lingkungan, sejarah, budaya, dan kehidupan masyarakat.",
};

const GRADE_LEVELS = [4, 5, 6, 7, 8, 9] as const;

function buildGradeProgression(
  stopName: string,
  grade: number,
  spec: ExpeditionQuestionSpec
): ExpeditionQuestionSpec {
  const sourceQuestion = spec.prompt;
  const firstDraft = spec.distractors[0];
  const secondDraft = spec.distractors[1];

  switch (grade) {
    case 4:
      return {
        ...spec,
        prompt: `Kartu fakta: ${sourceQuestion}`,
      };
    case 5:
      return {
        ...spec,
        prompt: `Lengkapi kartu perjalanan dengan fakta yang tepat: ${sourceQuestion}`,
        explanation: `${spec.explanation} Fakta ini membantu mengisi kartu perjalanan dengan informasi yang sesuai.`,
        hint: `${spec.hint} Cari kata kunci pada kartu perjalanan.`,
      };
    case 6:
      return {
        ...spec,
        prompt: `Saat mengelompokkan data wilayah, informasi yang benar adalah: ${sourceQuestion}`,
        explanation: `${spec.explanation} Hubungkan kata kunci pada soal dengan tempat, lingkungan, atau tradisi yang menjadi konteksnya.`,
        hint: `${spec.hint} Tentukan dahulu jenis informasi yang sedang dikelompokkan.`,
      };
    case 7:
      return {
        ...spec,
        prompt: `Seorang siswa memeriksa peta dan catatan perjalanan. Kesimpulan yang didukung adalah: ${sourceQuestion}`,
        explanation: `${spec.explanation} Untuk memeriksa kesimpulan, cocokkan nama dan konteks pada catatan dengan rujukan pos.`,
        hint: `${spec.hint} Cocokkan nama atau istilah pada catatan dengan konteks wilayahnya.`,
      };
    case 8:
      return {
        ...spec,
        prompt: `Dalam audit laporan Pos ${stopName}, jawaban draf untuk pertanyaan (${sourceQuestion}) adalah ${firstDraft}. Dengan memakai sumber rujukan, fakta yang perlu dicatat ialah ...`,
        explanation: `${spec.explanation} Jawaban draf ${firstDraft} tidak didukung oleh sumber untuk pertanyaan ini. Cocokkan catatan dengan rujukan Pos ${stopName}.`,
        hint: `Bandingkan jawaban draf ${firstDraft} dengan pertanyaan dan sumber rujukan. ${spec.hint}`,
      };
    case 9:
      return {
        ...spec,
        prompt: `Seorang editor menguji klaim draf ${secondDraft} untuk pertanyaan (${sourceQuestion}). Setelah membandingkannya dengan sumber rujukan Pos ${stopName}, perbaikan fakta yang tepat adalah ...`,
        explanation: `${spec.explanation} Klaim draf ${secondDraft} tidak sesuai dengan sumber untuk pertanyaan ini. Pilih koreksi yang didukung rujukan Pos ${stopName}.`,
        hint: `Uji klaim draf ${secondDraft} terhadap sumber dan fakta yang ditanyakan. ${spec.hint}`,
      };
    default:
      throw new Error(`Progresi ekspedisi belum tersedia untuk kelas ${grade}.`);
  }
}

function buildSourceClaimCheck(
  stopName: string,
  spec: ExpeditionQuestionSpec
): ExpeditionQuestionSpec {
  const draftClaim = spec.distractors[0];
  return {
    ...spec,
    prompt: `Dalam laporan, jawaban draf untuk pertanyaan (${spec.prompt}) adalah ${draftClaim}. Setelah mencocokkannya dengan sumber Pos ${stopName}, koreksi fakta yang tepat adalah ...`,
    explanation: `${spec.explanation} Klaim draf ${draftClaim} tidak sesuai dengan fakta yang dirujuk. Periksa sumber Pos ${stopName}, lalu pilih koreksi yang didukung bukti.`,
    hint: `Bandingkan klaim draf ${draftClaim} dengan sumber Pos ${stopName}. ${spec.hint}`,
  };
}

function buildBankEntries(): BankEntry[] {
  return EXPEDITION_STOPS.flatMap((stop) => {
    return GRADE_LEVELS.flatMap((grade) => {
      const questions = stop.id === "sabang"
        ? SABANG_QUESTIONS_BY_GRADE[grade]
        : stop.id === "banda-aceh"
          ? BANDA_ACEH_QUESTIONS_BY_GRADE[grade]
        : QUESTION_BANK[stop.id];
      if (!questions || questions.length !== 5) {
        throw new Error(`Bank ekspedisi untuk ${stop.id}, kelas ${grade} harus berisi tepat lima soal.`);
      }
      if (
        stop.id !== "sabang" &&
        stop.id !== "banda-aceh" &&
        QUESTION_SOURCE_REFERENCES[stop.id]?.length !== questions.length
      ) {
        throw new Error(`Setiap soal di pos ${stop.id} harus memiliki satu rujukan editorial.`);
      }

      return questions.map((baseSpec, index) => {
        const spec = stop.id === "sabang" || stop.id === "banda-aceh"
          ? grade === 9
            ? buildSourceClaimCheck(stop.name, baseSpec)
            : baseSpec
          : buildGradeProgression(stop.name, grade, baseSpec);
        const id = `expedition-${stop.id}-g${grade}-${index + 1}`;
        const sourceReference = spec.sourceReference ?? QUESTION_SOURCE_REFERENCES[stop.id]?.[index];
        const { options, correctId } = choices(
          createRng(id),
          spec.answer,
          spec.distractors
        );
        const subjectId = grade <= 6 ? "ipas" : "ips";
        const question: BankQuestion = {
          id,
          type: "multiple_choice",
          difficulty: (index + 1) as BankQuestion["difficulty"],
          prompt: `Pos ${stop.name}: ${spec.prompt}`,
          options,
          objectiveId: `expedition-${grade}-jelajah-wilayah`,
          subjectId,
          grade,
          contextRef: `expedition-${stop.id}`,
          explanation: spec.explanation,
          hint: spec.hint,
          ...(sourceReference
            ? {
                editorialReview: {
                  status: "pending_review" as const,
                  sourceReference,
                },
              }
            : {}),
        };

        return {
          question,
          key: { questionId: id, correctOptionId: correctId },
        };
      });
    });
  });
}

export const EXPEDITION_BANK_ENTRIES = buildBankEntries();

export const EXPEDITION_QUESTION_SOURCES: Readonly<Record<string, string>> =
  Object.fromEntries(
    EXPEDITION_BANK_ENTRIES.flatMap(({ question }) => {
      const sourceUrl = question.editorialReview?.sourceReference;
      return sourceUrl ? [[question.id, sourceUrl]] : [];
    })
  );

export const EXPEDITION_QUESTIONS: readonly Question[] =
  EXPEDITION_BANK_ENTRIES.map(({ question }) => ({
    id: question.id,
    type: question.type,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options.map((option) => ({ ...option })),
    objectiveId: question.objectiveId,
    subjectId: question.subjectId,
    grade: question.grade,
    contextRef: question.contextRef,
    sourceUrl: EXPEDITION_QUESTION_SOURCES[question.id],
  }));

export const EXPEDITION_OBJECTIVES = GRADE_LEVELS.map((grade) => ({
  id: `expedition-${grade}-jelajah-wilayah`,
  grade,
  subjectId: grade <= 6 ? "ipas" : "ips",
  description: GRADE_OBJECTIVES[grade]!,
}));
