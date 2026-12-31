/**
 * Batch pengayaan Bahasa Indonesia kelas 5–9. Semua kutipan dan situasi
 * ditulis baru untuk bank Misi Nusantara, dengan pertanyaan bertingkat dari
 * menemukan informasi sampai menguji alasan dan bukti.
 */
import { keluargaDariDaftar, b, type Butir } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

type Strand = {
  readonly grade: number;
  readonly objectiveId: string;
  readonly slug: string;
  readonly title: string;
  readonly hint: string;
  readonly levels: Readonly<Record<DifficultyLevel, readonly Butir[]>>;
};

function strandFamilies(strand: Strand): QuestionFamily[] {
  return ([1, 2, 3, 4, 5] as const).map((difficulty) => {
    const items = strand.levels[difficulty];
    const difficultyMix = {
      1: difficulty === 1 ? 1 : 0,
      2: difficulty === 2 ? 1 : 0,
      3: difficulty === 3 ? 1 : 0,
      4: difficulty === 4 ? 1 : 0,
      5: difficulty === 5 ? 1 : 0,
    };
    return keluargaDariDaftar({
      id: `bi${strand.grade}-${strand.slug}-d${difficulty}`,
      subjectId: "bahasa-indonesia",
      grade: strand.grade,
      objectiveId: strand.objectiveId,
      count: items.length,
      daftar: items,
      prompt: (item) => item.tanya,
      pembuka: strand.title,
      hint: strand.hint,
      difficultyMix,
    });
  });
}

const STRANDS: readonly Strand[] = [
  {
    grade: 5, objectiveId: "bi-5-cerita-dan-puisi", slug: "cerita-puisi",
    title: "Gunakan petunjuk dalam cerita atau puisi untuk mendukung jawaban.",
    hint: "Cari bagian teks yang langsung mendukung jawabanmu.",
    levels: {
      1: [
        b('Bacalah: “Mira menyimpan benih di amplop dan menulis nama tanaman di depannya.” Siapa yang menyimpan benih?', "Mira", "Nama Mira disebut sebagai orang yang menyimpan benih.", ["Dina", "Rafi", "Beni"]),
        b('Bacalah: “Pentas dimulai setelah matahari terbenam di halaman balai.” Di mana pentas berlangsung?', "di halaman balai", "Kalimat menyebut halaman balai sebagai tempat pentas.", ["di aula sekolah", "di tepi sungai", "di ruang perpustakaan"]),
      ],
      2: [
        b('Urutan peristiwa: Lani memilih buku, membaca sampai selesai, lalu menceritakannya kepada adik. Apa yang dilakukan Lani setelah membaca?', "menceritakan buku kepada adik", "Kegiatan bercerita terjadi setelah buku selesai dibaca.", ["memilih buku", "meminjam buku untuk guru", "menutup perpustakaan"]),
        b('“Tono membawa payung karena langit mendung dan angin mulai kencang.” Mengapa Tono membawa payung?', "ia memperkirakan hujan mungkin turun", "Langit mendung dan angin kencang menjadi petunjuk kemungkinan hujan.", ["ia hendak bermain bola", "ia ingin mengeringkan pakaian", "ia baru saja pulang dari pantai"]),
      ],
      3: [
        b('“Nisa berlatih membaca puisi. Ia berhenti sejenak pada tanda koma dan menaikkan suara pada bagian ajakan.” Apa yang sedang ia latih?', "jeda dan intonasi saat membaca puisi", "Jeda pada koma dan perubahan intonasi adalah cara menyampaikan puisi dengan jelas.", ["menyalin puisi tanpa tanda baca", "menghafal nama penyair", "menghitung jumlah halaman buku"]),
        b('“Kakek menutup jendela sebelum hujan. Lantai dekat jendela tetap kering.” Kesimpulan yang paling didukung teks adalah?', "menutup jendela membantu mencegah air masuk", "Teks menghubungkan tindakan menutup jendela dengan lantai yang tetap kering.", ["hujan selalu turun dari arah jendela", "lantai kering berarti hujan tidak turun", "kakek sedang membersihkan lantai"]),
      ],
      4: [
        b('“Sebelum pertunjukan, Sela gugup. Ia menarik napas, membaca catatan kecil, lalu mulai bercerita dengan suara jelas.” Petunjuk mana yang paling kuat menunjukkan Sela berusaha mengatasi gugup?', "ia menarik napas dan mulai bercerita", "Tindakan itu menunjukkan usaha menghadapi rasa gugup, bukan sekadar menyebut perasaan.", ["pertunjukan akan dimulai", "ia membawa catatan kecil", "Sela memiliki nama pendek"]),
        b('Cerita menyebut Wira menolak mengejek teman dan mengajak kelompoknya membantu teman itu berlatih. Sikap Wira paling tepat disebut?', "peduli dan menghargai teman", "Ia menghentikan ejekan lalu menawarkan bantuan yang bermanfaat.", ["ingin menjadi ketua", "takut mengikuti latihan", "tidak menyukai kegiatan kelompok"]),
      ],
      5: [
        b('Dua catatan tentang tokoh: “Rara mengembalikan uang yang bukan miliknya” dan “Rara menyembunyikan dompet temannya.” Kesimpulan yang tepat adalah?', "catatan itu bertentangan, jadi perlu memeriksa konteks sebelum menyimpulkan sifat Rara", "Dua tindakan memberi gambaran berbeda. Kita perlu mengetahui keadaan dan sumber tiap catatan.", ["Rara pasti selalu jujur", "Rara pasti selalu mengambil barang", "satu tindakan saja membuktikan semua sifat tokoh"]),
        b('Cerita: “Bayu ingin ikut lomba. Ia membuat jadwal latihan, meminta masukan, lalu memperbaiki bagian yang keliru.” Ringkasan terbaik adalah?', "Bayu mempersiapkan diri untuk lomba dengan latihan dan memperbaiki kesalahan", "Ringkasan mencakup tujuan dan tindakan utama tanpa menambahkan peristiwa baru.", ["Bayu menang lomba setelah berlatih", "Bayu tidak mau mendengar masukan", "Bayu membatalkan semua kegiatannya"]),
      ],
    },
  },
  {
    grade: 5, objectiveId: "bi-5-prosedur-dan-laporan", slug: "prosedur-laporan",
    title: "Baca tujuan, urutan langkah, dan hasil pengamatan dengan teliti.",
    hint: "Bedakan langkah yang tertulis dari dugaan yang belum didukung teks.",
    levels: {
      1: [
        b('Petunjuk membuat penanda buku menyebut kertas tebal, penggaris, pensil, dan gunting. Bahan yang diperlukan adalah?', "kertas tebal", "Kertas tebal tercantum sebagai bahan penanda buku.", ["kertas tipis", "kain perca", "karton berlapis plastik"]),
        b('Catatan pengamatan: “Dua pot kacang disiram setiap pagi.” Apa yang diamati?', "tanaman kacang di dua pot", "Catatan menyebut dua pot kacang sebagai objek pengamatan.", ["ikan di kolam", "burung di sangkar", "buku di rak"]),
      ],
      2: [
        b('Langkah membuat teh: siapkan cangkir, masukkan teh, tuang air hangat, lalu aduk. Apa yang dilakukan sebelum menuang air?', "memasukkan teh ke cangkir", "Urutan pada petunjuk menempatkan langkah itu sebelum menuang air.", ["mencuci cangkir setelah selesai", "menyimpan cangkir", "meminum teh"]),
        b('“Ukur tinggi kecambah pada hari pertama dan hari kelima dengan penggaris yang sama.” Mengapa penggaris yang sama digunakan?', "agar hasil pengukuran lebih mudah dibandingkan", "Alat ukur yang sama membantu menjaga cara pengukuran tetap konsisten.", ["agar kecambah tumbuh lebih cepat", "agar penggaris berubah panjang", "agar tidak perlu mencatat hasil"]),
      ],
      3: [
        b('Petunjuk menanam meminta wadah berlubang, tetapi langkah terakhir menyuruh menggenangi bibit terus-menerus. Perbaikan paling aman adalah?', "siram secukupnya dan pastikan air berlebih dapat keluar", "Tanaman memerlukan air, tetapi genangan terus-menerus tidak sesuai dengan wadah berlubang.", ["tutup semua lubang wadah", "tambahkan air sampai wadah penuh", "jangan gunakan tanah"]),
        b('Laporan mencatat daun pada tempat terang lebih hijau setelah satu minggu. Apa yang belum boleh disimpulkan dari satu pengamatan itu?', "semua jenis tanaman pasti tumbuh lebih baik di tempat terang", "Satu pengamatan pada tanaman dan waktu tertentu tidak membuktikan hasil untuk semua tanaman.", ["daun yang diamati berwarna lebih hijau", "pengamatan berlangsung selama satu minggu", "tanaman diletakkan di tempat terang"]),
      ],
      4: [
        b('Seorang murid mengubah sekaligus jumlah air, jenis tanah, dan cahaya, lalu membandingkan pertumbuhan dua tanaman. Mengapa hasilnya sulit menjelaskan penyebab perbedaan?', "terlalu banyak hal diubah pada waktu yang sama", "Jika beberapa variabel berubah sekaligus, kita sulit mengetahui perubahan mana yang terkait dengan hasil.", ["tanaman tidak dapat diamati", "catatan selalu salah jika ada dua tanaman", "penggaris tidak bisa mengukur tinggi"]),
        b('Dalam prosedur merakit mainan, langkah “pasang roda” ditulis sebelum “buat lubang pada badan”. Apa yang perlu diperiksa?', "apakah lubang harus dibuat sebelum roda dipasang", "Urutan perlu memungkinkan setiap langkah dilakukan dengan benar.", ["apakah posisi lubang sudah ditandai pada badan", "apakah ukuran lubang cocok dengan poros roda", "apakah roda perlu dilepas saat badan dilubangi"]),
      ],
      5: [
        b('Dua kelompok menyiram tanaman dengan jumlah air berbeda, tetapi pot dan jenis bibitnya juga berbeda. Kesimpulan paling hati-hati adalah?', "data belum cukup untuk memastikan jumlah air sebagai penyebab perbedaan", "Jenis bibit dan pot ikut berubah sehingga hasil tidak dapat dikaitkan hanya dengan air.", ["air pasti satu-satunya penyebab", "tanaman yang lebih tinggi pasti lebih sehat", "semua bibit membutuhkan jumlah air sama"]),
        b('Sebuah prosedur akan dipakai teman yang belum pernah membuat kompos. Informasi tambahan mana yang paling membantu?', "takaran bahan dan tanda bahwa kompos siap digunakan", "Takaran dan kriteria hasil membuat petunjuk lebih dapat diikuti dan diperiksa.", ["alat untuk mengaduk bahan", "lama proses pembusukan tanpa tanda hasil", "cara menata wadah kompos di halaman"]),
      ],
    },
  },
  {
    grade: 5, objectiveId: "bi-5-saran-dan-pendapat", slug: "saran-pendapat",
    title: "Saran yang baik jelas, santun, dan punya alasan yang sesuai.",
    hint: "Cari hubungan antara pendapat, alasan, dan orang yang menerima pesan.",
    levels: {
      1: [
        b('Kalimat yang menyampaikan saran adalah?', "Sebaiknya kita mengembalikan buku ke rak", "Kata “sebaiknya” menandai anjuran tentang tindakan yang dapat dilakukan.", ["Kita mengembalikan buku ke rak kemarin", "Apakah buku itu sudah dikembalikan?", "Kembalikan buku itu ke rak sekarang!"]),
        b('Dalam pantun, dua baris terakhir biasanya berisi?', "isi atau pesan pantun", "Sampiran lazimnya berada pada dua baris awal, sedangkan isi menyampaikan pesan.", ["sampiran yang membuka pantun", "pola rima pada akhir baris", "jumlah suku kata setiap baris"]),
      ],
      2: [
        b('Saran untuk teman yang sering lupa membawa botol minum adalah?', "letakkan botol di dekat tas sebelum tidur", "Saran ini memberi langkah sederhana yang berkaitan langsung dengan masalah.", ["kamu memang selalu ceroboh", "berhenti membawa tas", "jangan pernah minum di sekolah"]),
        b('Pernyataan “Jadwal piket perlu ditempel di kelas karena semua murid dapat melihat tugasnya” memuat pendapat dan?', "alasan", "Bagian setelah “karena” menjelaskan alasan untuk pendapat tentang jadwal piket.", ["tokoh utama", "sampiran pantun", "daftar alat"]),
      ],
      3: [
        b('Ketua kelas ingin mengajak murid mengurangi sampah. Kalimat yang santun dan disertai alasan adalah?', "Mari membawa wadah pakai ulang agar sampah kemasan berkurang", "Ajakan jelas dan alasannya berhubungan dengan tujuan mengurangi sampah.", ["Kalian semua harus patuh tanpa bertanya", "Orang yang memakai kemasan pasti malas", "Buang saja semua tempat sampah"]),
        b('Pantun nasihat berbunyi: “Pergi ke kebun memetik serai / singgah sebentar di tepi telaga / jika ingin cita-cita tercapai / rajin belajar dan jangan menyerah.” Pesan pantun adalah?', "berusaha tekun untuk mencapai cita-cita", "Dua baris terakhir menyampaikan pesan agar belajar rajin dan tidak menyerah.", ["memetik serai merupakan syarat meraih cita-cita", "perjalanan ke kebun menjadi inti nasihat", "cita-cita tercapai tanpa belajar atau usaha"]),
      ],
      4: [
        b('Data kelas menunjukkan banyak buku terlambat dikembalikan. Usulan yang paling sesuai dengan data adalah?', "membuat pengingat tanggal pengembalian di kartu pinjam", "Pengingat menanggapi langsung masalah keterlambatan yang dicatat.", ["menutup perpustakaan sepanjang tahun", "mengganti semua buku dengan mainan", "melarang murid membaca"]),
        b('Seorang teman berbeda pendapat saat diskusi. Tanggapan yang paling membantu adalah?', "Saya memahami alasanmu; boleh kita membandingkan bukti yang kita punya?", "Tanggapan menghargai orang lain dan mengarahkan diskusi pada bukti.", ["Pendapatmu pasti salah karena berbeda", "Jangan bicara lagi", "Aku tidak perlu mendengar alasan"]),
      ],
      5: [
        b('Seorang pembicara berkata “Semua murid selalu membuang sampah sembarangan” berdasarkan satu kejadian. Perbaikan klaim yang paling bertanggung jawab adalah?', "Pada kejadian yang diamati, ada murid yang membuang sampah sembarangan", "Pernyataan dibatasi pada bukti yang tersedia, bukan digeneralisasi kepada semua murid.", ["Semua murid di Indonesia melakukan hal yang sama", "Satu kejadian membuktikan kebiasaan setiap orang", "Tidak perlu menyebut bukti apa pun"]),
        b('Untuk mengajak teman membaca, mana susunan alasan yang paling meyakinkan?', "sebutkan manfaat yang masuk akal, beri contoh kegiatan, lalu ajukan ajakan", "Alasan relevan dan contoh konkret membantu pendengar memahami ajakan.", ["mulai dengan ejekan lalu beri perintah", "ulang ajakan tanpa alasan", "buat klaim besar tanpa contoh"]),
      ],
    },
  },
  {
    grade: 5, objectiveId: "bi-5-penyuntingan-teks", slug: "penyuntingan",
    title: "Periksa ejaan, hubungan antarkalimat, dan kejelasan gagasan.",
    hint: "Baca ulang kalimat dan pastikan setiap kata menghubungkan gagasan dengan tepat.",
    levels: {
      1: [
        b('Kalimat yang memakai huruf kapital dengan tepat adalah?', "Pada hari Senin, Rani pergi ke sekolah", "Nama hari dan awal kalimat ditulis dengan huruf kapital.", ["pada Hari senin, Rani pergi ke sekolah", "Pada hari senin, rani pergi ke sekolah", "pada hari Senin, rani pergi ke sekolah"]),
        b('Tanda baca yang tepat di akhir kalimat tanya adalah?', "tanda tanya", "Kalimat yang meminta jawaban diakhiri tanda tanya.", ["titik dua", "tanda koma", "tanda hubung"]),
      ],
      2: [
        b('Pilih kata hubung yang tepat: “Raka membawa payung, ... langit tampak gelap.”', "karena", "Kata “karena” menghubungkan tindakan dengan alasan.", ["tetapi", "meskipun", "atau"]),
        b('Kalimat yang tidak mengulang penanda jamak adalah?', "Para peserta berkumpul di aula", "Kata “para” sudah menunjukkan lebih dari satu peserta.", ["Para peserta-peserta berkumpul di aula", "Semua para peserta-peserta hadir", "Para semua peserta berkumpul bersama-sama"]),
      ],
      3: [
        b('Perbaiki kalimat “Buku yang saya pinjam kemarin itu sudah saya kembalikan kembali.”', "Buku yang saya pinjam kemarin sudah saya kembalikan", "Kata “kembalikan” sudah menyatakan tindakan mengembalikan; “kembali” tidak diperlukan.", ["Buku yang saya pinjam kemarin sudah saya kembalikan kembali", "Buku yang kemarin saya pinjam itu sudah kembali saya kembalikan", "Saya sudah mengembalikan kembali buku pinjaman kemarin"]),
        b('Pilih urutan kalimat agar menjadi paragraf runtut: (1) Bibit ditutup tanah tipis. (2) Siapkan wadah dan tanah. (3) Siram secukupnya.', "2–1–3", "Persiapan dilakukan sebelum menanam, lalu bibit ditutup dan disiram.", ["1–3–2", "3–2–1", "2–3–1"]),
      ],
      4: [
        b('Kalimat laporan “Daun bertambah 2 cm dalam empat hari, jadi tanaman ini pasti akan tumbuh paling tinggi” perlu diperbaiki karena?', "kesimpulannya terlalu luas dari pengamatan singkat", "Pertambahan selama empat hari tidak cukup untuk memastikan peringkat tinggi pada masa depan.", ["angka tidak boleh digunakan dalam laporan", "daun tidak dapat bertambah panjang", "empat hari selalu berarti satu bulan"]),
        b('Kalimat “Sinta membawa buku, lalu ia meminjamkannya kepada Tia” dapat diperjelas dengan mengganti kata “-nya” menjadi?', "buku itu", "Kata ganti dapat membingungkan jika acuannya tidak jelas; menyebut benda kembali memperjelas maksud.", ["kemarin", "karena", "sangat"]),
      ],
      5: [
        b('Sebuah paragraf berpindah dari topik kebun sekolah ke jadwal bus tanpa penghubung. Penyuntingan terbaik adalah?', "menambah kalimat penghubung yang menjelaskan kaitan kedua topik atau memisah paragraf", "Pembaca memerlukan hubungan yang jelas; bila gagasannya berbeda, paragraf baru lebih tepat.", ["menghapus semua tanda baca", "mengulang kalimat pertama tiga kali", "mengganti semua kata dengan sinonim"]),
        b('Laporan menulis “Semua bibit mati” tetapi tabel menunjukkan 8 dari 10 bibit mati. Perbaikan paling tepat adalah?', "Delapan dari sepuluh bibit mati selama masa pengamatan", "Perbaikan mengikuti angka pada tabel dan membatasi klaim sesuai data.", ["Seluruh bibit pasti mati nanti", "Hanya satu bibit yang mati", "Tabel tidak perlu dicocokkan dengan tulisan"]),
      ],
    },
  },

  {
    grade: 6, objectiveId: "bi-6-cerita-nusantara", slug: "cerita-nusantara",
    title: "Pahami tokoh, urutan peristiwa, dan pesan berdasarkan bukti cerita.",
    hint: "Gunakan tindakan tokoh dan peristiwa yang benar-benar disebutkan.",
    levels: {
      1: [
        b('“Laras mendengar suara dari kebun, lalu menemukan anak kucing di bawah bangku.” Siapa yang menemukan anak kucing?', "Laras", "Nama Laras disebut sebagai orang yang menemukan anak kucing.", ["Damar", "Tari", "Jalu"]),
        b('“Di tepi danau, para tokoh menambatkan perahu sebelum berbicara.” Di mana peristiwa itu terjadi?', "di tepi danau", "Teks secara langsung menyebut tepi danau sebagai latar tempat.", ["di ruang kelas", "di pasar malam", "di puncak bukit"]),
      ],
      2: [
        b('Urutan: warga mendengar kentongan, berkumpul di balai, lalu mencari jalan aman. Peristiwa kedua adalah?', "warga berkumpul di balai", "Kegiatan itu muncul setelah mendengar kentongan dan sebelum mencari jalan.", ["warga menanam padi", "warga membunyikan lonceng sekolah", "warga pulang sebelum berkumpul"]),
        b('“Perahu tersangkut karena tali tambatnya terlilit akar.” Penyebab perahu tersangkut adalah?', "tali tambat terlilit akar", "Kata “karena” menyatakan penyebab yang disebutkan dalam cerita.", ["air danau jernih", "awak perahu membawa bekal", "akar tumbuh di bukit"]),
      ],
      3: [
        b('Tokoh menolak mengambil buah milik tetangga meski tidak ada yang melihat. Sifat yang didukung tindakan itu adalah?', "jujur", "Ia memilih tidak mengambil barang yang bukan miliknya tanpa mengandalkan pengawasan.", ["ceroboh", "pemarah", "mudah menyerah"]),
        b('“Nenek menyimpan benih terbaik untuk musim berikutnya dan mencatat hasil panen.” Tujuan tindakannya paling mungkin?', "menyiapkan penanaman berikutnya dan belajar dari hasil panen", "Penyimpanan benih dan pencatatan hasil mendukung persiapan serta perbandingan.", ["menghentikan semua kegiatan kebun", "menjual catatan kepada tetangga", "menyembunyikan tanaman dari warga"]),
      ],
      4: [
        b('Dalam cerita, seorang anak ingin menyeberangi sungai. Ia melihat arus deras lalu menunggu orang dewasa dan memilih jembatan. Mengapa pilihan itu masuk akal?', "ia mempertimbangkan bahaya arus dan memilih jalur yang lebih aman", "Dua petunjuk itu menunjukkan penilaian risiko, bukan sekadar perubahan tujuan.", ["jembatan selalu lebih pendek", "arus deras berarti airnya dangkal", "menyeberang tanpa bantuan lebih cepat"]),
        b('Dua tokoh menghadapi hujan: satu menutup buku di tas, satu meninggalkan buku di halaman. Tindakan siapa yang menjaga buku tetap kering?', "tokoh yang menutup buku di tas", "Menutup buku melindunginya dari air hujan.", ["tokoh yang meninggalkan buku", "keduanya sama", "tidak ada petunjuk tentang hujan"]),
      ],
      5: [
        b('Ringkasan cerita hanya menyebut tokoh menemukan kunci, tetapi menghilangkan bahwa ia menyerahkannya kepada petugas. Mengapa ringkasan itu kurang utuh?', "tindakan penting yang menyelesaikan masalah tidak disertakan", "Penyerahan kunci adalah peristiwa utama yang menjelaskan akhir masalah.", ["ringkasan harus memuat semua percakapan", "nama tokoh selalu lebih penting daripada peristiwa", "cerita tidak boleh diringkas"]),
        b('Satu tokoh disebut “berani” oleh narator, tetapi tindakan yang ditampilkan hanya ia mengikuti kelompok. Apa sikap pembaca yang paling tepat?', "menilai sebutan itu dengan bukti tindakan yang tersedia dan mencari konteks lain", "Label narator perlu dibandingkan dengan tindakan, bukan langsung diterima tanpa pemeriksaan.", ["percaya semua sebutan tanpa membaca", "menganggap tokoh pasti pengecut", "menambah tindakan yang tidak ada dalam cerita"]),
      ],
    },
  },
  {
    grade: 6, objectiveId: "bi-6-teks-eksplanasi", slug: "teks-eksplanasi",
    title: "Hubungkan urutan proses, sebab, akibat, dan penanda bahasa.",
    hint: "Perhatikan kata penghubung yang menunjukkan waktu atau sebab-akibat.",
    levels: {
      1: [
        b('“Kabut tampak di lembah pada pagi hari.” Fenomena yang dibicarakan adalah?', "kabut", "Kalimat secara langsung menyebut kabut sebagai fenomena.", ["pelangi", "gempa", "ombak"]),
        b('Kata penghubung “setelah itu” paling jelas menyatakan?', "urutan waktu", "Ungkapan itu menunjukkan peristiwa berikutnya terjadi sesudah peristiwa sebelumnya.", ["pilihan", "pertentangan", "perbandingan"]),
      ],
      2: [
        b('“Air dipanaskan hingga menguap. Uap menyentuh permukaan dingin, lalu membentuk titik air.” Apa yang terjadi setelah uap menyentuh permukaan dingin?', "terbentuk titik air", "Urutan pada teks menyatakan titik air terbentuk sesudah uap menyentuh permukaan dingin.", ["air langsung membeku menjadi batu", "permukaan berubah menjadi uap", "uap menghilang sebelum menyentuh apa pun"]),
        b('Pilih penghubung yang tepat: “Jalan licin ... hujan turun sejak malam.”', "karena", "Hujan sejak malam diberikan sebagai sebab jalan menjadi licin.", ["tetapi", "atau", "sedangkan"]),
      ],
      3: [
        b('“Akar tanaman menahan sebagian tanah. Saat akar berkurang, tanah lebih mudah terbawa air.” Hubungan yang dijelaskan adalah?', "berkurangnya akar dapat membuat tanah lebih mudah terbawa air", "Kedua kalimat menghubungkan akar dengan kemampuan tanah tetap tertahan.", ["air selalu membuat akar bertambah", "tanah hanya berpindah saat tidak ada tanaman", "akar tidak berhubungan dengan tanah"]),
        b('Teks menyebut angin menggerakkan kincir, tetapi tidak memberi data tentang jumlah listrik yang dihasilkan. Simpulan yang paling aman adalah?', "angin dapat menggerakkan kincir, sedangkan jumlah listrik belum diketahui", "Simpulan membedakan informasi yang tersedia dari data yang belum diberikan.", ["kincir selalu menghasilkan listrik dalam jumlah sama", "angin pasti cukup untuk semua rumah", "tidak ada kincir yang bergerak oleh angin"]),
      ],
      4: [
        b('Dua teks menjelaskan banjir. Teks A menyebut hujan dan saluran tersumbat; teks B hanya menyebut “banjir terjadi”. Teks mana memberi penjelasan sebab lebih lengkap?', "teks A", "Teks A memberikan beberapa sebab, sedangkan teks B hanya menyatakan kejadian.", ["teks B", "keduanya sama lengkap", "tidak satu pun menyebut peristiwa"]),
        b('Kalimat “Karena hujan berhenti, sehingga lapangan mengering” perlu disunting menjadi?', "Hujan berhenti sehingga lapangan mengering", "“Karena” dan “sehingga” tidak perlu dipakai bersama sebagai penghubung sebab-akibat dalam susunan ini.", ["Karena sehingga lapangan hujan", "Lapangan, karena sehingga mengering berhenti", "Hujan sehingga karena berhenti lapangan"]),
      ],
      5: [
        b('Sebuah teks menjelaskan perubahan cuaca hanya dengan satu pengamatan sehari. Batas simpulan yang tepat adalah?', "simpulan berlaku pada pengamatan itu, belum menunjukkan pola cuaca jangka panjang", "Satu hari data tidak cukup untuk menggambarkan pola yang berlangsung lama.", ["cuaca akan selalu sama setiap hari", "satu pengamatan membuktikan iklim", "pengamatan tidak pernah berguna"]),
        b('Urutan penjelasan proses lebih mudah dipahami jika penulis?', "menyusun tahapan sesuai hubungan waktu dan sebab-akibat", "Pembaca dapat mengikuti proses bila urutan dan kaitannya dijelaskan.", ["mengacak semua tahap", "menghapus kata penghubung", "menyisipkan simpulan sebelum topik diketahui"]),
      ],
    },
  },
  {
    grade: 6, objectiveId: "bi-6-informasi-visual", slug: "informasi-visual",
    title: "Baca label, angka, satuan, dan sumber sebelum menyimpulkan isi visual.",
    hint: "Periksa judul, satuan, waktu, dan keterangan pada tabel atau infografik.",
    levels: {
      1: [
        b('Tabel “Buku dipinjam” mencatat 12 buku cerita dan 7 buku pengetahuan. Jenis buku yang dipinjam lebih banyak adalah?', "buku cerita", "Angka 12 lebih besar daripada 7.", ["buku pengetahuan", "buku gambar", "tabel tidak mencatat jenis buku"]),
        b('Pada grafik, keterangan “satuan: kilogram” berarti angka menunjukkan?', "berat dalam kilogram", "Satuan menjelaskan besaran yang diukur.", ["jarak dalam kilometer", "waktu dalam jam", "jumlah orang"]),
      ],
      2: [
        b('Data pengumpulan kertas: Senin 3 kg, Selasa 5 kg. Berapa selisih hasil kedua hari?', "2 kg", "Lima kilogram dikurangi tiga kilogram sama dengan dua kilogram.", ["8 kg", "3 kg", "15 kg"]),
        b('Diagram menunjukkan perpustakaan buka pukul 08.00–12.00 pada hari sekolah. Berapa lama jam layanan itu?', "4 jam", "Dari pukul 08.00 sampai 12.00 ada empat jam.", ["2 jam", "6 jam", "12 jam"]),
      ],
      3: [
        b('Infografik mencatat jumlah pengunjung selama tiga hari. Judul, satuan, dan angka terbaca, tetapi batang tidak memiliki label hari. Informasi apa yang sulit dipastikan?', "hari yang sesuai dengan setiap jumlah", "Tanpa label, pembaca tidak dapat memasangkan angka dengan hari tertentu.", ["jumlah total pengunjung selama tiga hari", "satuan yang digunakan pada grafik", "topik yang sedang dibandingkan"]),
        b('Tabel mencatat 18 tanaman hidup dari 20 bibit. Berapa bibit yang tidak hidup?', "2 bibit", "Dua puluh dikurangi delapan belas sama dengan dua.", ["18 bibit", "20 bibit", "38 bibit"]),
      ],
      4: [
        b('Grafik jumlah pengunjung naik dari 40 menjadi 55, tetapi rentang tanggal kedua grafik berbeda. Apa yang harus dicek sebelum membandingkan?', "apakah periode dan cara pencatatannya sebanding", "Rentang waktu atau metode berbeda dapat membuat perbandingan menyesatkan.", ["apakah jumlah hari pengamatan sama", "apakah kedua grafik memakai satuan yang sama", "apakah tempat pengamatan berubah"]),
        b('Sebuah infografik menampilkan angka besar tanpa mencantumkan sumber dan tahun. Penilaian yang tepat adalah?', "informasinya perlu ditelusuri sebelum dipakai sebagai bukti", "Sumber dan waktu membantu memeriksa asal serta kebaruan data.", ["angka besar pasti benar", "infografik selalu lebih akurat daripada tabel", "data tidak perlu diperiksa jika tampil menarik"]),
      ],
      5: [
        b('Grafik menunjukkan satu kelas mengumpulkan sampah paling banyak. Kesimpulan “kelas itu paling peduli lingkungan” didukung oleh grafik?', "belum tentu, karena jumlah sampah saja tidak menjelaskan alasan atau sikap", "Data menunjukkan jumlah, tetapi tidak langsung mengukur kepedulian atau penyebabnya.", ["ya, semua grafik membuktikan sikap", "ya, jumlah tertinggi selalu berarti paling peduli", "tidak, angka tidak dapat digunakan sama sekali"]),
        b('Dua infografik memberi angka berbeda tentang topik yang sama. Langkah pertama yang paling tepat adalah?', "membandingkan sumber, tanggal, definisi, dan metode pengumpulan datanya", "Perbedaan angka dapat berasal dari waktu atau cara ukur yang berbeda.", ["memilih angka yang paling besar", "menggabungkan angka tanpa memeriksa", "menganggap keduanya pasti palsu"]),
      ],
    },
  },
  {
    grade: 6, objectiveId: "bi-6-penyuntingan-dan-presentasi", slug: "sunting-presentasi",
    title: "Susun teks yang runtut dan sampaikan informasi dengan dukungan yang relevan.",
    hint: "Pastikan gagasan, bukti, dan penjelasan berada dalam urutan yang mudah diikuti.",
    levels: {
      1: [
        b('Kata yang ejaannya baku adalah?', "risiko", "Bentuk baku yang digunakan adalah “risiko”.", ["resiko", "ijin", "praktek"]),
        b('Kalimat yang menggunakan tanda koma untuk memisahkan sapaan adalah?', "Rani, tolong bacakan catatan itu", "Tanda koma memisahkan nama yang digunakan sebagai sapaan.", ["Rani tolong, bacakan catatan itu", "Rani tolong bacakan, catatan itu", "Rani tolong bacakan catatan, itu"]),
      ],
      2: [
        b('Urutan teks laporan yang logis adalah: tujuan pengamatan, hasil, lalu simpulan. Bagian yang dibaca sebelum simpulan adalah?', "hasil pengamatan", "Hasil menjadi dasar yang digunakan untuk menyusun simpulan.", ["daftar pembaca", "judul buku lain", "ucapan penutup sebelum pengamatan"]),
        b('Seorang murid menampilkan grafik saat menjelaskan perubahan jumlah tanaman. Grafik itu berfungsi untuk?', "membantu pendengar melihat data yang sedang dijelaskan", "Visual mendukung penjelasan dengan menyajikan data secara terlihat.", ["menggantikan semua penjelasan lisan", "membuktikan sebab tanpa data", "menghias halaman tanpa hubungan"]),
      ],
      3: [
        b('Presentasi menyebut kesimpulan sebelum menjelaskan hasil pengamatan. Perbaikan urutan yang paling membantu adalah?', "paparkan pengamatan, jelaskan maknanya, lalu simpulkan", "Urutan itu memperlihatkan dasar simpulan sebelum kesimpulan disampaikan.", ["mulai dari salam penutup", "hapus hasil pengamatan", "letakkan semua angka tanpa penjelasan"]),
        b('Kalimat “Data ini membuktikan semua anak gemar membaca” berasal dari survei 10 murid di satu kelas. Revisi paling tepat?', "Dalam survei kecil di kelas ini, beberapa murid menyatakan gemar membaca", "Revisi membatasi klaim sesuai jumlah peserta dan cakupan data.", ["Semua anak di negara ini gemar membaca", "Survei kecil membuktikan kebiasaan semua orang", "Data tidak boleh disebutkan"]),
      ],
      4: [
        b('Dalam presentasi, angka pada grafik tidak sama dengan angka yang disebut pembicara. Tindakan yang tepat adalah?', "hentikan sejenak, cocokkan sumber angka, lalu koreksi bagian yang keliru", "Ketidaksesuaian perlu diperiksa agar pendengar menerima informasi yang konsisten.", ["abaikan perbedaan", "ubah grafik tanpa memeriksa", "menyalahkan pendengar"]),
        b('Sebuah teks informatif terlalu panjang dan mengulang gagasan yang sama. Penyuntingan terbaik adalah?', "pertahankan gagasan utama dan bukti, lalu hapus pengulangan", "Teks menjadi lebih ringkas tanpa menghilangkan informasi pendukung.", ["hapus semua bukti", "tambahkan pengulangan baru", "ganti topik di setiap kalimat"]),
      ],
      5: [
        b('Pendengar belum memahami istilah “evaporasi”. Cara menjelaskan yang paling membantu adalah?', "beri arti sederhana dan contoh proses air menguap", "Definisi dan contoh menghubungkan istilah baru dengan pengalaman yang dapat dipahami.", ["mengulang istilah dengan suara lebih keras", "menambah istilah teknis lain tanpa arti", "mengabaikan pertanyaan pendengar"]),
        b('Simpulan presentasi menyatakan lebih dari yang ditunjukkan tabel. Apa yang sebaiknya dilakukan penyaji?', "batasi simpulan pada data dan sebutkan hal yang belum dapat dipastikan", "Simpulan yang sebanding dengan bukti mencegah pendengar menerima klaim berlebihan.", ["menambahkan angka yang tidak diukur", "menyembunyikan tabel", "menyebut dugaan sebagai fakta"]),
      ],
    },
  },

  {
    grade: 7, objectiveId: "bi-7-teks-deskripsi", slug: "teks-deskripsi",
    title: "Kenali objek dan rincian yang membuat pembaca dapat membayangkannya.",
    hint: "Bedakan ciri yang teramati dari penilaian pribadi penulis.",
    levels: {
      1: [
        b('“Pintu kayu itu berwarna hijau dan memiliki dua engsel besi.” Objek yang dideskripsikan adalah?', "pintu kayu", "Dua ciri dalam kalimat menjelaskan pintu kayu.", ["jendela kaca", "kursi rotan", "lampu meja"]),
        b('Rincian “beraroma jeruk dan terasa hangat” terutama menggambarkan?', "bau dan suhu", "“Beraroma” berkaitan dengan bau, sedangkan “hangat” menyatakan suhu.", ["warna dan ukuran", "jumlah dan bentuk", "bunyi dan jarak"]),
      ],
      2: [
        b('Kalimat “Di sisi timur halaman berdiri pohon mangga” memberi informasi tentang?', "letak objek", "Frasa “di sisi timur halaman” menunjukkan posisi pohon.", ["pendapat penulis", "urutan kejadian", "cara menanam"]),
        b('Pilih rincian yang paling membantu pembaca membayangkan suasana pasar pagi.', "suara pedagang menawarkan sayur dan aroma rempah dari kios", "Rincian bunyi dan aroma memakai pengalaman indra untuk menggambarkan suasana.", ["pasar itu sangat luar biasa", "pasar tersebut patut disukai", "semua orang pasti bahagia"]),
      ],
      3: [
        b('“Kain itu lembut saat disentuh, berwarna biru tua, dan memiliki garis putih.” Rincian mana yang berasal dari penglihatan?', "berwarna biru tua dan memiliki garis putih", "Warna dan garis dapat diamati dengan mata.", ["lembut saat disentuh", "terasa hangat", "berbau wangi"]),
        b('Kalimat “Pantai itu paling indah di dunia” berbeda dari “Pantai itu memiliki pasir putih dan batu hitam” karena kalimat pertama?', "menyatakan penilaian yang belum didukung ukuran atau bukti", "Kata “paling indah” adalah penilaian, sedangkan kalimat kedua memberi ciri yang dapat diamati.", ["menyebut warna yang jelas", "memberi letak yang terukur", "menjelaskan urutan proses"]),
      ],
      4: [
        b('Deskripsi ruang kelas menyebut warna dinding, tetapi tidak menjelaskan letak meja dan jendela. Perbaikan paling berguna adalah?', "menambahkan posisi benda agar pembaca memahami susunan ruang", "Letak benda melengkapi gambaran ruang, bukan sekadar menambah penilaian.", ["menambahkan penilaian pribadi tentang kelas", "membandingkan warna dinding dengan kelas lain", "menjelaskan langkah mengecat dinding"]),
        b('Penulis ingin menggambarkan bunyi hujan di atap. Pilihan kata yang paling sesuai adalah?', "rintik hujan mengetuk genting dengan suara berderak", "Kata “rintik”, “mengetuk”, dan “berderak” memberi gambaran bunyi.", ["atap itu berada di rumah", "hujan sebaiknya dihentikan", "genting dibuat dari tanah"]),
      ],
      5: [
        b('Dua deskripsi tempat sama-sama menyebut “bersih”, tetapi hanya satu memberi rincian: lantai kering, tempat sampah tertutup, dan alat tersusun. Mana yang lebih kuat?', "deskripsi dengan rincian yang dapat diamati", "Rincian memberi dasar bagi pembaca untuk memahami maksud “bersih”.", ["deskripsi yang hanya mengulang kata bersih", "deskripsi yang menyebut tempat itu terbaik", "keduanya sama meskipun tanpa ciri"]),
        b('Sebuah deskripsi menulis “semua pengunjung merasa nyaman” tanpa wawancara atau pengamatan pengunjung. Revisi yang bertanggung jawab adalah?', "jelaskan ciri tempat yang diamati dan jangan mewakili perasaan semua pengunjung", "Penulis dapat melaporkan ciri yang dilihat, tetapi tidak menyimpulkan perasaan semua orang tanpa bukti.", ["ubah menjadi “semua orang pasti senang”", "tambahkan angka pengunjung rekaan", "hapus semua ciri tempat"]),
      ],
    },
  },
  {
    grade: 7, objectiveId: "bi-7-puisi-dan-narasi", slug: "puisi-narasi",
    title: "Tafsirkan unsur puisi rakyat dan cerita melalui kata serta peristiwa.",
    hint: "Gunakan bunyi, pilihan kata, tindakan tokoh, dan urutan kejadian.",
    levels: {
      1: [
        b('“Jika pergi ke tepi kali / jangan lupa membawa tali.” Dua baris itu membentuk bagian awal pantun yang disebut?', "sampiran", "Dua baris awal pantun lazimnya menjadi sampiran.", ["penutup pidato", "daftar tokoh", "langkah prosedur"]),
        b('Dalam cerita, orang yang mengalami peristiwa disebut?', "tokoh", "Tokoh adalah pelaku dalam cerita.", ["latar", "tema", "judul"]),
      ],
      2: [
        b('“Pagi terang, burung bernyanyi; sore datang, anak pulang.” Kata “pagi” dan “sore” membantu menunjukkan?', "urutan waktu", "Kedua kata menandai kapan peristiwa berlangsung.", ["sifat tokoh", "tempat kejadian", "bahan cerita"]),
        b('Pantun nasihat memiliki pesan pada dua baris akhir. Bagian itulah yang disebut?', "isi", "Isi pantun menyampaikan gagasan atau nasihat utama.", ["sampiran", "rima", "bait pembuka"]),
      ],
      3: [
        b('“Tangan kecil itu mengangkat buku / meski jalan pulang masih jauh.” Ungkapan tersebut paling mungkin menonjolkan?', "usaha tokoh yang tetap tekun", "Kata “meski” memperlihatkan tokoh terus berusaha walau menghadapi kesulitan.", ["ukuran buku", "warna jalan", "cuaca pada hari itu"]),
        b('Tokoh berjanji menjaga rahasia temannya, lalu tidak menceritakannya saat ditanya. Tindakan itu menunjukkan?', "ia menepati janji", "Peristiwa sesuai dengan janji yang telah ia ucapkan.", ["ia melupakan teman", "ia ingin dipuji", "ia tidak memahami pertanyaan"]),
      ],
      4: [
        b('Cerita menggambarkan tokoh pulang setelah melihat langit gelap, lalu mengajak warga menyimpan hasil panen. Apa hubungan dua tindakannya?', "ia memakai petunjuk keadaan untuk menyiapkan warga", "Urutan menunjukkan pengamatan diikuti tindakan persiapan.", ["ia pulang karena panen gagal", "ia menyimpan hasil panen sebelum melihat langit", "kedua tindakan tidak berhubungan"]),
        b('Sebuah pantun memiliki bunyi akhir baris yang tidak berulang teratur. Apa yang perlu diperiksa sebelum menyebut rima pantun itu?', "bunyi akhir semua baris dan pola yang dimaksud", "Pola rima ditentukan dengan membandingkan bunyi akhir tiap baris.", ["warna kertas pantun", "jumlah tokoh cerita", "nama orang yang membacanya"]),
      ],
      5: [
        b('Narator mengatakan tokoh “tidak peduli”, tetapi tokoh kemudian membagi bekalnya dan menolong temannya. Tafsir yang paling kuat adalah?', "tindakan tokoh tidak sesuai dengan label narator sehingga konteks atau sudut pandang perlu dinilai", "Pembaca membandingkan pernyataan dengan tindakan sebelum menerima penilaian.", ["label narator selalu benar", "tokoh pasti tidak pernah peduli", "tindakan tokoh tidak penting"]),
        b('Dua versi cerita rakyat berbeda pada akhir kisah, tetapi sama-sama menyebut tokoh menolong warga. Kesimpulan yang dapat dibuat adalah?', "bagian pertolongan muncul pada kedua versi, sedangkan akhir ceritanya berbeda", "Simpulan memisahkan persamaan yang tampak dari perbedaan versi.", ["semua bagian kedua versi sama", "salah satu versi pasti palsu", "perbedaan akhir tidak boleh dicatat"]),
      ],
    },
  },
  {
    grade: 7, objectiveId: "bi-7-teks-prosedur", slug: "teks-prosedur",
    title: "Kenali tujuan, urutan, kata kerja, dan keamanan sebuah petunjuk.",
    hint: "Pastikan langkah dapat dilakukan sesuai urutan dan tujuannya.",
    levels: {
      1: [
        b('Petunjuk “Cara membuat kartu ucapan” paling mungkin bertujuan?', "memandu pembaca membuat kartu ucapan", "Judul menyebut kegiatan yang ingin dilakukan pembaca.", ["menceritakan pengalaman liburan", "menggambarkan pasar", "mengumumkan hasil lomba"]),
        b('Kata kerja perintah pada kalimat “Potong kertas mengikuti garis” adalah?', "potong", "Kata “potong” meminta pembaca melakukan tindakan.", ["kertas", "garis", "mengikuti"]),
      ],
      2: [
        b('Langkah: ukur kertas, gambar pola, lalu gunting mengikuti pola. Apa yang dilakukan sebelum menggunting?', "menggambar pola", "Pola harus dibuat setelah kertas diukur dan sebelum digunting.", ["menempel hasil", "melipat benda jadi", "membuang alat ukur"]),
        b('Daftar alat dan bahan pada prosedur membantu pembaca mengetahui?', "apa yang perlu disiapkan sebelum memulai", "Daftar itu memberi tahu kebutuhan awal kegiatan.", ["siapa penulisnya", "berapa orang yang akan membaca", "apa pendapat pembuat"]),
      ],
      3: [
        b('Petunjuk menyalakan alat meminta tangan kering sebelum menyentuh steker. Langkah itu terutama bertujuan?', "mengurangi risiko saat menggunakan listrik", "Tangan kering merupakan tindakan pencegahan keselamatan.", ["menghemat daya listrik", "mencegah kabel terpilin", "mempercepat alat menyala"]),
        b('Pada prosedur, langkah “aduk sampai rata” tidak menjelaskan bahan yang diaduk. Apa yang perlu diperjelas?', "nama campuran atau bahan yang harus diaduk", "Instruksi harus menjelaskan objek tindakannya agar pembaca tidak menebak.", ["nama pembaca", "warna meja", "waktu istirahat penulis"]),
      ],
      4: [
        b('Dua langkah dalam panduan tertukar: “tuang adonan ke cetakan” ditulis sebelum “siapkan cetakan”. Perbaikan paling masuk akal?', "siapkan cetakan lebih dahulu, lalu tuang adonan", "Alat penerima perlu siap sebelum adonan dituangkan.", ["tuang adonan sebelum ada cetakan", "hapus semua langkah", "mulai dari membersihkan hasil jadi"]),
        b('Prosedur menyarankan memakai cairan pembersih tanpa menyebut ventilasi. Tambahan keselamatan yang tepat adalah?', "ikuti label produk dan gunakan di ruang dengan sirkulasi udara yang sesuai", "Label produk dan ventilasi membantu penggunaan sesuai petunjuk keselamatan.", ["campur dengan bahan lain sesuka hati", "hirup cairan untuk mengenali isinya", "simpan cairan di wadah minum"]),
      ],
      5: [
        b('Sebuah prosedur berhasil hanya ketika pembaca sudah tahu satu langkah yang tidak ditulis. Apa kelemahan utamanya?', "petunjuk tidak cukup lengkap untuk diikuti secara mandiri", "Prosedur perlu memuat langkah penting, bukan bergantung pada pengetahuan tersembunyi.", ["judulnya terlalu singkat", "pembaca tidak boleh bertanya", "semua prosedur harus memakai gambar"]),
        b('Draf prosedur memberi dua langkah yang bertentangan tentang suhu alat. Sebelum menerbitkannya, penulis sebaiknya?', "memeriksa instruksi resmi alat dan memperbaiki langkah yang tidak konsisten", "Panduan keselamatan perlu diverifikasi dengan sumber yang sesuai.", ["memilih angka secara acak", "menghapus peringatan keselamatan", "menambah klaim bahwa semua suhu sama"]),
      ],
    },
  },
  {
    grade: 7, objectiveId: "bi-7-informasi-dan-berita", slug: "informasi-berita",
    title: "Pisahkan isi berita, pendapat, dan informasi yang perlu diverifikasi.",
    hint: "Periksa siapa yang menyampaikan, kapan, dan bukti yang mendukung klaim.",
    levels: {
      1: [
        b('Berita sekolah menulis “Perpustakaan dibuka pada Selasa pukul 09.00.” Informasi “Selasa” menjawab unsur?', "kapan", "Hari Selasa menyatakan waktu kegiatan.", ["siapa", "di mana", "mengapa"]),
        b('Pernyataan “Pertandingan dimulai pukul 10.00” termasuk?', "informasi yang dapat diperiksa", "Waktu pertandingan dapat dicocokkan dengan jadwal atau catatan.", ["perasaan pribadi", "saran", "sampiran"]),
      ],
      2: [
        b('Kalimat mana yang merupakan pendapat?', "Pentas itu paling menarik dibanding semua acara", "“Paling menarik” menyatakan penilaian yang dapat berbeda antarorang.", ["Pentas dimulai pukul 13.00", "Aula memiliki tiga pintu", "Panitia membagikan 50 tiket"]),
        b('Sebelum menulis berita tentang lomba, wartawan perlu memastikan?', "siapa peserta dan kapan lomba berlangsung", "Nama pihak dan waktu adalah informasi dasar yang harus cocok dengan catatan.", ["hasil lomba sebelum perlombaan selesai", "perkiraan pemenang dari penonton", "pendapat orang yang tidak menyaksikan lomba"]),
      ],
      3: [
        b('Sebuah unggahan menyebut jembatan ditutup, tetapi tidak memberi tanggal. Informasi penting untuk memeriksa apakah kabar masih berlaku adalah?', "tanggal dan waktu pengumuman", "Penutupan jalan dapat berubah, sehingga waktu penerbitan perlu diperiksa.", ["jumlah orang yang membagikan unggahan", "alasan penutupan yang ditulis tanpa sumber", "komentar terbaru dari akun yang tidak berada di lokasi"]),
        b('Judul “Banjir Besar Melanda Seluruh Kota” hanya didukung foto satu gang. Masalah utama judul itu adalah?', "cakupannya lebih luas daripada bukti yang ditampilkan", "Foto satu gang tidak membuktikan seluruh kota terdampak.", ["judul terlalu pendek", "foto tidak memiliki warna", "berita tidak boleh memakai lokasi"]),
      ],
      4: [
        b('Dua saksi menyebut waktu kejadian berbeda 20 menit. Penulis berita sebaiknya?', "mencatat perbedaan dan memeriksa catatan waktu lain sebelum menetapkan kronologi", "Perbedaan sumber perlu diverifikasi, bukan disembunyikan atau dipilih sembarang.", ["menggabungkan kedua waktu tanpa penjelasan", "menghapus seluruh berita", "memilih kesaksian yang paling dramatis"]),
        b('Sebuah foto lama dibagikan dengan keterangan bahwa kejadian berlangsung hari ini. Pemeriksaan awal yang relevan adalah?', "mencari tanggal asal foto dan membandingkan dengan laporan terkini", "Tanggal dan konteks asal membantu memastikan foto sesuai dengan klaim sekarang.", ["mencocokkan foto hanya dengan judul unggahan", "mengandalkan jumlah akun yang membagikannya", "menilai kebenaran dari kualitas gambar saja"]),
      ],
      5: [
        b('Satu sumber anonim menyebut air sungai berbahaya, sedangkan pengukuran resmi terbaru belum ditemukan. Kesimpulan paling bertanggung jawab?', "klaim belum terverifikasi dan perlu dibandingkan dengan pengukuran yang dapat diperiksa", "Satu pernyataan anonim belum cukup untuk memastikan kondisi air.", ["air pasti berbahaya di semua bagian", "air pasti aman karena belum ada laporan", "jumlah pembagi menentukan kebenaran"]),
        b('Sebuah berita mengutip angka tanpa menjelaskan cara pengumpulan. Pertanyaan kritis yang paling berguna adalah?', "bagaimana data dikumpulkan dan siapa yang melakukan pengukuran", "Metode dan pengumpul data membantu pembaca menilai kekuatan bukti.", ["apakah angka tampak besar", "apakah judul memakai warna merah", "apakah penulis menyukai topik"]),
      ],
    },
  },

  {
    grade: 8, objectiveId: "bi-8-laporan-observasi", slug: "laporan-observasi",
    title: "Susun laporan dari pengamatan yang dapat dibedakan dari pendapat.",
    hint: "Gunakan klasifikasi, rincian terukur, dan batas pengamatan.",
    levels: {
      1: [
        b('Catatan “di taman ada 4 bangku dan 2 tempat sampah” memuat?', "hasil pengamatan", "Jumlah benda yang dicatat merupakan informasi yang dapat diamati.", ["ajakan", "alur cerita", "pendapat tentang taman"]),
        b('Bagian yang mengenalkan objek secara umum pada laporan hasil observasi disebut?', "pernyataan umum", "Bagian itu mengenalkan atau mengelompokkan objek yang akan dibahas.", ["konflik", "sampiran", "kalimat ajakan"]),
      ],
      2: [
        b('Pengamat mencatat daun mangga berbentuk lonjong dan berwarna hijau. Rincian itu termasuk?', "ciri bagian objek", "Bentuk dan warna menjelaskan ciri daun yang diamati.", ["saran penulis", "urutan pidato", "tujuan iklan"]),
        b('Laporan mengamati satu halaman sekolah selama satu pagi. Cakupan yang tepat untuk pernyataannya adalah?', "halaman yang diamati pada pagi itu", "Klaim sebaiknya sesuai batas tempat dan waktu pengamatan.", ["semua halaman di semua sekolah", "keadaan taman sepanjang tahun", "kebiasaan seluruh warga kota"]),
      ],
      3: [
        b('Kalimat “Kantin memiliki 6 meja; menurut saya kantin itu paling nyaman” memuat pendapat pada bagian?', "menurut saya kantin itu paling nyaman", "Kenyamanan adalah penilaian, sedangkan jumlah meja dapat dihitung.", ["kantin memiliki 6 meja", "angka 6", "kata kantin"]),
        b('Dua jenis daun diamati: daun A memiliki tepi bergerigi, daun B rata. Perbandingan yang tepat adalah?', "tepi daun A bergerigi, sedangkan tepi daun B rata", "Kalimat menyatakan perbedaan yang sesuai dengan catatan kedua objek.", ["semua daun memiliki tepi sama", "daun B pasti lebih sehat", "daun A tumbuh lebih cepat"]),
      ],
      4: [
        b('Laporan menyatakan “semua burung di kota memakan biji” setelah mengamati dua burung. Masalahnya adalah?', "sampel kecil tidak mendukung klaim tentang semua burung", "Dua pengamatan tidak cukup mewakili semua burung di kota.", ["burung tidak dapat diamati", "biji bukan benda yang dapat dimakan", "laporan tidak boleh menyebut jumlah"]),
        b('Tabel pengamatan tidak mencantumkan satuan tinggi tanaman. Akibatnya?', "pembaca tidak mengetahui ukuran yang dipakai untuk angka tinggi", "Satuan diperlukan agar angka dapat ditafsirkan dengan benar.", ["tanaman berhenti tumbuh", "angka otomatis menjadi salah", "judul laporan berubah"]),
      ],
      5: [
        b('Pengamat melihat lebih banyak kupu-kupu pada satu sore cerah daripada sore hujan. Kesimpulan yang wajar adalah?', "jumlah yang terlihat berbeda pada dua waktu pengamatan itu", "Data mendukung perbedaan pengamatan, belum membuktikan penyebab umum.", ["kupu-kupu selalu hilang saat hujan", "cuaca adalah satu-satunya penyebab", "semua kupu-kupu tinggal di taman"]),
        b('Sebelum laporan dipakai untuk menyimpulkan keadaan seluruh taman, data tambahan yang paling diperlukan?', "pengamatan di bagian taman dan waktu yang lebih beragam dengan cara pencatatan sama", "Data yang lebih luas dan konsisten membantu menilai apakah pola berlaku lebih umum.", ["pengamatan sekali lagi pada sudut yang sama", "foto satu tanaman tanpa lokasi dan tanggal", "catatan dari taman lain dengan cara ukur berbeda"]),
      ],
    },
  },
  {
    grade: 8, objectiveId: "bi-8-iklan-dan-slogan", slug: "iklan-slogan",
    title: "Nilai tujuan, sasaran, bukti, dan pilihan kata pada iklan atau slogan.",
    hint: "Tanyakan siapa sasaran pesan, apa ajakannya, dan apakah klaimnya didukung.",
    levels: {
      1: [
        b('Kalimat “Bawa tumbler, kurangi sampah botol” paling tepat disebut?', "slogan ajakan", "Kalimat ringkas itu mengajak melakukan tindakan tertentu.", ["laporan pengamatan", "cerita fantasi", "daftar pustaka"]),
        b('Iklan layanan masyarakat biasanya bertujuan?', "mengajak atau memberi informasi untuk kepentingan bersama", "Iklan layanan masyarakat menyampaikan pesan sosial, bukan harus menjual barang.", ["menceritakan tokoh fiksi", "mencatat data tanpa pesan", "menyusun urutan kejadian masa lalu"]),
      ],
      2: [
        b('Poster keselamatan jalan ditujukan kepada pengendara. Ajakan yang paling sesuai adalah?', "Kurangi kecepatan saat melewati sekolah", "Ajakan berhubungan langsung dengan keselamatan di sekitar sekolah.", ["Pilih warna buku yang cerah", "Bacalah cerita sebelum tidur", "Catat jumlah pohon di halaman"]),
        b('Slogan yang mudah diingat biasanya menggunakan?', "kalimat singkat dan pilihan kata yang jelas", "Pesan ringkas lebih mudah dibaca dan diingat.", ["paragraf panjang dengan banyak istilah", "angka tanpa keterangan", "kalimat yang tidak berkaitan"]),
      ],
      3: [
        b('Iklan menyebut “minuman ini membuat semua orang pasti sehat” tanpa bukti. Masalah klaim itu?', "menjanjikan hasil mutlak yang tidak dibuktikan", "Kesehatan dipengaruhi banyak hal dan klaim iklan perlu bukti yang sesuai.", ["kalimatnya terlalu singkat", "tidak menggunakan gambar", "menyebut sebuah minuman"]),
        b('Sebuah poster mengajak hemat listrik dan menampilkan lampu yang dimatikan. Hubungan gambar dengan pesan adalah?', "gambar memberi contoh tindakan yang dianjurkan", "Visual menunjukkan tindakan yang sejalan dengan ajakan.", ["gambar membuktikan seluruh kota hemat listrik", "gambar tidak terkait dengan pesan", "gambar menggantikan semua informasi waktu"]),
      ],
      4: [
        b('Iklan makanan mencantumkan “rendah gula”, tetapi tidak menampilkan takaran atau dasar klaim. Pembaca sebaiknya?', "memeriksa keterangan gizi dan sumber klaim sebelum mempercayainya", "Informasi gizi yang terukur membantu memeriksa klaim pada kemasan.", ["percaya karena hurufnya besar", "menganggap semua iklan palsu", "memilih produk karena warnanya"]),
        b('Slogan kampanye berbunyi “Semua warga malas memilah sampah.” Perbaikan yang lebih santun dan mengajak adalah?', "Mulai pilah sampah dari rumah", "Slogan revisi mengajak melakukan tindakan tanpa merendahkan kelompok.", ["Warga yang tidak memilah tidak berguna", "Jangan peduli pada sampah", "Paksa semua orang tanpa penjelasan"]),
      ],
      5: [
        b('Dua poster memakai data: poster A mencantumkan sumber dan tahun, poster B tidak. Mana yang lebih dapat diperiksa?', "poster A", "Sumber dan tahun memberi petunjuk untuk menelusuri asal data.", ["poster B karena lebih pendek", "keduanya tidak dapat diperiksa", "yang warnanya lebih cerah"]),
        b('Iklan menyasar remaja, tetapi memakai istilah teknis yang tidak dijelaskan. Perbaikan paling tepat?', "gunakan bahasa yang dipahami sasaran dan jelaskan istilah penting", "Bahasa perlu sesuai pembaca agar pesan dapat dipahami tanpa mengubah fakta.", ["tambahkan istilah teknis lain", "hapus tujuan iklan", "ganti bukti dengan janji mutlak"]),
      ],
    },
  },
  {
    grade: 8, objectiveId: "bi-8-artikel-ilmiah-populer", slug: "artikel-populer",
    title: "Pahami gagasan artikel dan bedakan penjelasan dari klaim yang melampaui bukti.",
    hint: "Cari gagasan utama, bukti, dan batas informasi yang tersedia.",
    levels: {
      1: [
        b('Artikel menjelaskan bahwa kompos dibuat dari sisa bahan organik. Topik utamanya adalah?', "pembuatan kompos", "Kalimat itu langsung menyebut topik yang dibahas artikel.", ["cara memperbaiki radio", "sejarah kapal", "aturan permainan bola"]),
        b('Keterangan sumber pada artikel membantu pembaca mengetahui?', "dari mana informasi diperoleh", "Sumber memberi jejak untuk menelusuri dasar informasi.", ["seberapa banyak pembaca menyetujui isinya", "apakah penulis menyukai topik itu", "berapa panjang artikel tersebut"]),
      ],
      2: [
        b('“Daun kering dicacah agar lebih mudah tercampur dengan bahan lain.” Kata “agar” menyatakan?', "tujuan", "Bagian setelah “agar” menjelaskan tujuan daun dicacah.", ["perbandingan", "pertentangan", "pilihan"]),
        b('Paragraf menyebut tiga manfaat membaca, lalu memberi contoh kebiasaan membaca 15 menit. Contoh itu berfungsi?', "memperjelas gagasan melalui tindakan yang dapat dilakukan", "Contoh konkret membantu pembaca memahami cara menerapkan gagasan.", ["mengganti semua manfaat", "membuktikan semua orang membaca", "menyatakan daftar pustaka"]),
      ],
      3: [
        b('Artikel mengutip penelitian terhadap 40 peserta di satu sekolah. Klaim yang paling sesuai dengan cakupan data adalah?', "hasil penelitian itu menggambarkan peserta yang diteliti", "Cakupan kesimpulan dibatasi pada kelompok yang diteliti.", ["hasilnya pasti berlaku pada seluruh anak", "semua sekolah memperoleh hasil sama", "penelitian membuktikan semua penyebab"]),
        b('Artikel menjelaskan sebab banjir tetapi hanya menyebut satu faktor. Apa yang sebaiknya diperhatikan pembaca?', "faktor itu mungkin bukan satu-satunya penyebab", "Fenomena kompleks dapat memiliki banyak penyebab yang belum dibahas.", ["setiap banjir pasti sama", "penjelasan singkat selalu lengkap", "faktor lain tidak mungkin ada"]),
      ],
      4: [
        b('Teks populer memakai istilah “mikroorganisme” lalu menjelaskan sebagai makhluk sangat kecil. Mengapa penjelasan itu membantu?', "istilah khusus dihubungkan dengan arti yang lebih mudah dipahami", "Definisi singkat membuat istilah teknis dapat diikuti pembaca umum.", ["istilah menjadi tidak penting", "pembaca tidak perlu membaca isi", "arti istilah selalu berubah"]),
        b('Artikel menyebut angka perubahan selama setahun, tetapi tidak mencantumkan tanggal atau cara pengukuran. Apa yang perlu dicari sebelum membandingkannya dengan data lain?', "kapan dan bagaimana angka tersebut diperoleh", "Waktu dan metode menentukan konteks serta keterbandingan data.", ["pendapat penulis tentang angka itu", "urutan paragraf pada artikel", "jenis huruf pada judul grafik"]),
      ],
      5: [
        b('Dua artikel memberi kesimpulan berbeda dari topik sama. Cara membandingkan yang paling adil adalah?', "periksa pertanyaan, sampel, metode, dan waktu pada keduanya", "Perbedaan metode atau sampel dapat menjelaskan mengapa hasilnya tidak sama.", ["pilih artikel dengan judul paling tegas", "anggap artikel terbaru pasti benar", "gabungkan semua angka tanpa konteks"]),
        b('Artikel menyimpulkan sebuah kebiasaan menyebabkan nilai meningkat, tetapi hanya menunjukkan dua hal terjadi bersamaan. Kelemahan penalarannya?', "hubungan bersamaan belum membuktikan sebab-akibat", "Korelasi atau kejadian beriringan tidak otomatis menjelaskan penyebab.", ["nilai tidak dapat diamati", "kebiasaan selalu tidak penting", "kesimpulan tidak memerlukan bukti"]),
      ],
    },
  },
  {
    grade: 8, objectiveId: "bi-8-ulasan-dan-pidato", slug: "ulasan-pidato",
    title: "Berikan penilaian karya atau pidato dengan alasan yang dapat ditunjukkan.",
    hint: "Dukung penilaian dengan bagian karya, alasan, atau bukti yang relevan.",
    levels: {
      1: [
        b('Ulasan buku sebaiknya menyebut judul karya dan?', "hal yang dinilai dari karya itu", "Pembaca perlu tahu karya dan aspek yang menjadi bahan ulasan.", ["nama toko tempat buku dibeli", "tanggal pembaca menyelesaikan buku", "jumlah halaman tanpa penilaian"]),
        b('Bagian pidato yang menyampaikan gagasan utama dan alasan berada pada?', "isi", "Bagian isi mengembangkan topik, alasan, serta bukti pendukung.", ["pembukaan", "penutup", "salam pembuka"]),
      ],
      2: [
        b('Ulasan menyebut “tokoh berubah setelah berdamai dengan saudaranya”. Bagian karya yang mendukung penilaian itu adalah?', "peristiwa sebelum dan sesudah perdamaian", "Perubahan tokoh perlu ditunjukkan melalui kejadian dalam cerita.", ["ringkasan cerita pada sampul", "pendapat pengulas lain tanpa contoh", "nama penerbit buku"]),
        b('Kalimat “Menurut saya, akhir cerita terasa terburu-buru karena masalah selesai dalam satu paragraf” memuat?', "penilaian dan alasan", "Penulis menyatakan penilaian lalu menjelaskan penyebabnya.", ["data statistik dan sumber", "langkah prosedur", "salam pembuka"]),
      ],
      3: [
        b('Ulasan hanya berkata “buku ini bagus” tanpa contoh. Agar lebih berguna, pengulas perlu?', "menyebut bagian karya dan menjelaskan alasan penilaiannya", "Contoh membuat pembaca memahami dasar penilaian.", ["mengulang kata bagus", "menilai pembaca", "mengganti ulasan dengan daftar harga"]),
        b('Pidato mengajak mengurangi plastik, lalu menyebut sekolah menghabiskan 300 gelas sekali pakai sepekan berdasarkan catatan kantin. Angka itu berfungsi sebagai?', "bukti yang mendukung alasan ajakan", "Catatan kantin menjadi bukti relevan terhadap masalah yang dibahas.", ["salam penutup", "hiasan pidato", "tokoh utama cerita"]),
      ],
      4: [
        b('Seorang pengulas tidak menyukai genre fantasi lalu menyebut novel itu buruk tanpa membahas isinya. Mengapa penilaian itu lemah?', "alasan pribadi tidak menjelaskan kualitas unsur karya", "Ulasan perlu menilai isi dengan alasan yang dapat dipahami pembaca lain.", ["semua novel fantasi pasti baik", "pengulas tidak boleh memiliki selera", "genre menentukan semua mutu"]),
        b('Pidato menyajikan data yang relevan, tetapi tidak menjelaskan hubungannya dengan ajakan. Perbaikan terbaik adalah?', "jelaskan bagaimana data tersebut mendukung alasan dan tindakan yang diusulkan", "Bukti perlu dihubungkan dengan klaim agar pendengar memahami maknanya.", ["hapus ajakan", "tambahkan data yang tidak terkait", "mengulang angka tanpa penjelasan"]),
      ],
      5: [
        b('Dua ulasan memberi penilaian berbeda tetapi sama-sama mengutip bagian novel. Cara membaca yang paling tepat?', "bandingkan alasan dan bukti yang digunakan, bukan hanya label baik atau buruk", "Penilaian dapat berbeda; alasan dan bukti membantu pembaca menimbangnya.", ["pilih ulasan yang paling keras", "anggap hanya satu pembaca boleh benar", "abaikan isi yang dikutip"]),
        b('Pidato menyebut “semua siswa setuju” padahal hanya dua siswa diwawancarai. Revisi yang paling jujur?', "dua siswa yang diwawancarai menyatakan setuju", "Revisi membatasi klaim sesuai jumlah dan sumber yang benar-benar ada.", ["seluruh sekolah pasti setuju", "wawancara dua siswa mewakili semua orang", "hapus asal informasi"]),
      ],
    },
  },

  {
    grade: 9, objectiveId: "bi-9-rekon-faktual", slug: "rekon-faktual",
    title: "Susun kembali peristiwa faktual dengan urutan dan sumber yang jelas.",
    hint: "Pisahkan urutan kejadian yang tercatat dari dugaan tentang penyebab.",
    levels: {
      1: [
        b('Catatan kegiatan: pendaftaran dibuka Senin dan ditutup Jumat. Pada hari apa pendaftaran ditutup?', "Jumat", "Catatan secara jelas menyebut Jumat sebagai hari penutupan.", ["Senin", "Rabu", "Minggu"]),
        b('Teks rekon menceritakan?', "peristiwa yang telah terjadi secara berurutan", "Rekon menyusun kembali rangkaian peristiwa yang sudah berlangsung.", ["langkah merakit alat", "ajakan membeli barang", "ciri benda tanpa peristiwa"]),
      ],
      2: [
        b('Catatan: tim tiba pukul 08.00, memeriksa lokasi, lalu mencatat kerusakan. Apa yang dilakukan setelah tiba?', "memeriksa lokasi", "Urutan catatan menempatkan pemeriksaan setelah kedatangan.", ["mencatat kerusakan sebelum datang", "menutup lokasi", "mengumumkan hasil sebelum memeriksa"]),
        b('Sebuah teks rekon menggunakan “kemudian” untuk?', "menghubungkan peristiwa berikutnya dalam urutan waktu", "Kata itu menandai kelanjutan rangkaian kejadian.", ["menyatakan penolakan", "membandingkan dua tokoh", "menyebut sumber kutipan"]),
      ],
      3: [
        b('Laporan perjalanan mencatat bus terlambat 30 menit, tetapi tidak menyebut penyebabnya. Kesimpulan yang tepat?', "bus terlambat 30 menit; penyebabnya belum dicatat", "Teks mendukung keterlambatan, tetapi tidak memberi alasan.", ["bus terlambat karena hujan", "supir pasti lupa jadwal", "jalan selalu macet"]),
        b('Catatan rapat menyebut usulan diterima setelah dua perubahan. Informasi apa yang perlu dilihat untuk memahami perubahan?', "isi usulan sebelum dan sesudah diperbaiki", "Perbandingan kedua versi menunjukkan perubahan yang terjadi.", ["tanggal rapat tanpa catatan usulan", "daftar hadir tanpa pembahasan", "urutan pembicara tanpa isi usulan"]),
      ],
      4: [
        b('Dua catatan kegiatan memakai zona waktu berbeda. Sebelum menyusun urutan kejadian, penulis perlu?', "menyamakan acuan waktu atau menjelaskan perbedaan zona", "Waktu yang tidak sebanding dapat membalik urutan peristiwa.", ["mengubah semua waktu ke zona yang tidak disebutkan", "mengurutkan kejadian menurut panjang catatan", "menganggap waktu pada kedua zona langsung sebanding"]),
        b('Sebuah rekon menyebut dua kejadian, lalu menyimpulkan kejadian pertama menyebabkan kejadian kedua tanpa bukti. Revisi tepat?', "tulis urutan kejadian dan tandai bahwa hubungan sebab belum dipastikan", "Urutan waktu saja belum membuktikan hubungan sebab-akibat.", ["pastikan sebab dengan menebak", "hilangkan kejadian kedua", "sebut dugaan sebagai fakta"]),
      ],
      5: [
        b('Rekon peristiwa memakai unggahan media sosial sebagai satu-satunya sumber. Apa langkah penguatan paling tepat?', "cocokkan waktu dan isi dengan catatan atau sumber lain yang independen", "Sumber pembanding membantu memeriksa keakuratan satu unggahan.", ["mengulang unggahan berkali-kali", "menganggap jumlah suka sebagai bukti", "menghapus nama sumber"]),
        b('Dua sumber menyepakati urutan kejadian tetapi berbeda tentang jumlah peserta. Cara melaporkannya?', "nyatakan jumlah dari tiap sumber atau cari catatan yang dapat memastikan angka", "Perbedaan angka perlu diungkap atau diverifikasi, bukan dirata-ratakan tanpa dasar.", ["menulis angka terbesar sebagai fakta", "menulis angka terkecil tanpa konteks", "menggabungkan angka menjadi satu"]),
      ],
    },
  },
  {
    grade: 9, objectiveId: "bi-9-literasi-digital", slug: "literasi-digital",
    title: "Nilai konteks, sumber, waktu, dan bukti pada pesan digital.",
    hint: "Jangan menyamakan pesan yang viral dengan informasi yang sudah terverifikasi.",
    levels: {
      1: [
        b('Pesan digital yang mencantumkan tautan sumber memberi pembaca petunjuk untuk?', "menelusuri asal informasi", "Tautan dapat mengarahkan pembaca pada sumber yang dikutip.", ["menghitung jumlah pembaca", "menentukan warna gambar", "mengetahui perasaan semua orang"]),
        b('Tanggal unggahan membantu pembaca mengetahui?', "kapan informasi dibagikan", "Tanggal memberi konteks waktu publikasi pesan.", ["siapa yang menyukai unggahan", "apakah semua klaim benar", "berapa ukuran layar"]),
      ],
      2: [
        b('Tangkapan layar tidak menampilkan nama akun atau tanggal. Informasi itu perlu dicari karena?', "konteks dan asal pesan belum jelas", "Nama akun dan tanggal membantu menelusuri siapa yang menerbitkan dan kapan.", ["gambar harus selalu berwarna", "teks digital tidak boleh dibaca", "jumlah huruf menentukan kebenaran"]),
        b('Pesan meminta pembaca meneruskan kabar mendesak tanpa sumber. Sikap awal yang tepat?', "tahan penyebaran dan cari konfirmasi dari sumber tepercaya", "Meneruskan kabar belum terverifikasi dapat memperluas informasi keliru.", ["kirim ke semua grup", "ubah judul agar lebih menakutkan", "anggap mendesak berarti benar"]),
      ],
      3: [
        b('Foto lama muncul bersama keterangan peristiwa baru. Bukti apa yang dapat membantu memeriksa konteks foto?', "tanggal asal, lokasi, dan publikasi pertama foto", "Informasi itu membantu menilai apakah foto sesuai dengan peristiwa yang diklaim.", ["jumlah orang yang melihat unggahan", "komentar yang menafsirkan foto", "akun yang meneruskan ulang tanpa sumber"]),
        b('Sebuah klaim mengutip “penelitian” tanpa nama peneliti atau tautan. Informasi apa yang paling dibutuhkan untuk menelusuri penelitian itu?', "identitas dan rujukan penelitian yang menjadi dasar klaim", "Tanpa nama atau rujukan, pembaca tidak dapat menemukan dan memeriksa penelitian tersebut.", ["ukuran huruf pada klaim", "jumlah kata pada judul unggahan", "warna latar halaman"]),
      ],
      4: [
        b('Dua situs menampilkan angka berbeda tentang jumlah penduduk. Sebelum memilih salah satu, pembaca sebaiknya membandingkan?', "tanggal, wilayah yang dihitung, dan sumber datanya", "Angka berbeda dapat berasal dari waktu atau cakupan penduduk yang berbeda.", ["situs yang paling banyak dibagikan", "judul yang paling meyakinkan", "angka yang paling besar"]),
        b('Sebuah akun memiliki banyak pengikut tetapi tidak memberi bukti untuk klaimnya. Kesimpulan yang tepat?', "popularitas akun tidak menggantikan pemeriksaan bukti", "Jumlah pengikut menunjukkan jangkauan, bukan otomatis ketepatan informasi.", ["klaim pasti benar", "klaim pasti salah", "akun populer tidak boleh dikutip"]),
      ],
      5: [
        b('Sebuah grafik digital memakai sumbu yang dipotong sehingga perubahan kecil terlihat sangat besar. Pemeriksaan kritis yang tepat?', "baca skala sumbu dan bandingkan dengan angka sebenarnya", "Skala dapat memengaruhi tampilan besar-kecilnya perbedaan.", ["membandingkan tinggi batang tanpa melihat angka", "menilai besar perubahan dari judul saja", "mengabaikan rentang pada sumbu grafik"]),
        b('Sebuah tulisan menyamarkan iklan sebagai ulasan pribadi. Petunjuk apa yang perlu dicari?', "hubungan penulis dengan produk dan keterangan promosi atau sponsor", "Kepentingan penulis dapat membantu pembaca menilai konteks ulasan.", ["apakah penulis memberi penilaian positif", "apakah ulasan disertai foto produk", "apakah tulisan memakai kata ganti orang pertama"]),
      ],
    },
  },
  {
    grade: 9, objectiveId: "bi-9-argumen-dan-bukti", slug: "argumen-bukti",
    title: "Uji hubungan klaim, alasan, bukti, dan kesimpulan.",
    hint: "Tanyakan apakah bukti benar-benar mendukung klaim dan cukup untuk cakupannya.",
    levels: {
      1: [
        b('Pernyataan “Jadwal belajar dimulai pukul 07.00” termasuk?', "fakta yang dapat diperiksa", "Waktu jadwal dapat dicocokkan dengan dokumen atau pengumuman.", ["perasaan", "ajakan", "sampiran"]),
        b('Kalimat “Menurut saya, membaca novel itu menyenangkan” menyatakan?', "pendapat", "Frasa “menurut saya” menandai penilaian pribadi.", ["waktu pengamatan", "angka hasil ukur", "langkah prosedur"]),
      ],
      2: [
        b('Klaim: “Perpustakaan perlu menambah jam buka.” Alasan yang paling relevan adalah?', "banyak siswa belum sempat meminjam buku saat jam layanan sekarang", "Alasan itu langsung menjelaskan kebutuhan perubahan jam layanan.", ["dinding perpustakaan berwarna putih", "sekolah memiliki lapangan", "beberapa siswa suka olahraga"]),
        b('Dalam argumen, data digunakan terutama untuk?', "memberi dukungan yang dapat diperiksa pada klaim", "Data relevan membantu pembaca menilai alasan yang diajukan.", ["menghias paragraf", "menggantikan semua penalaran", "membuat klaim terdengar pasti"]),
      ],
      3: [
        b('Survei 12 siswa di satu kelas menunjukkan 9 siswa memilih membaca saat istirahat. Klaim yang paling sesuai?', "sebagian besar peserta survei kelas itu memilih membaca saat istirahat", "Pernyataan dibatasi pada peserta dan kelas yang benar-benar diteliti.", ["semua siswa di Indonesia memilih membaca", "anak-anak selalu membaca saat istirahat", "survei membuktikan membaca menyebabkan nilai tinggi"]),
        b('Argumen menyebut “taman perlu dirawat”, lalu memberi data jumlah tanaman layu. Data itu?', "relevan jika dipakai untuk menjelaskan kebutuhan perawatan tanaman", "Jumlah tanaman layu dapat mendukung alasan terkait perawatan taman.", ["pasti membuktikan semua warga lalai", "tidak dapat berkaitan dengan taman", "menjelaskan harga buku"]),
      ],
      4: [
        b('Klaim “program berhasil” hanya didukung foto satu peserta tersenyum. Apa yang kurang?', "ukuran keberhasilan dan data dari peserta atau hasil program yang relevan", "Satu foto tidak mengukur keseluruhan keberhasilan program.", ["foto dengan warna lebih cerah", "judul yang lebih panjang", "jumlah tanda seru"]),
        b('Bukti berasal dari sumber yang mendanai program yang sedang dinilai. Pembaca sebaiknya?', "memeriksa metode dan membandingkannya dengan sumber independen", "Kepentingan sumber tidak otomatis membuat data salah, tetapi perlu dipertimbangkan.", ["menolak semua data tanpa membaca", "menerima semua klaim", "mengabaikan metode pengumpulan"]),
      ],
      5: [
        b('Sebuah argumen mengutip data lama untuk menyimpulkan keadaan sekarang. Pemeriksaan penting adalah?', "apakah perubahan waktu membuat data itu tidak lagi mewakili kondisi kini", "Data lama mungkin tidak mencerminkan keadaan terbaru.", ["apakah cakupan dan cara pengukuran masih sama", "apakah judul laporan dicetak tebal", "apakah angka dibulatkan ke bilangan utuh"]),
        b('Dua penjelasan sama-sama mungkin cocok dengan data terbatas. Kesimpulan ilmiah yang jujur adalah?', "nyatakan keterbatasan dan sebutkan data tambahan yang diperlukan", "Ketidakpastian perlu dijelaskan daripada memilih penyebab tanpa dasar.", ["pilih penyebab paling populer", "sebut satu dugaan sebagai fakta", "menyembunyikan data yang tidak cocok"]),
      ],
    },
  },
  {
    grade: 9, objectiveId: "bi-9-pidato-persuasif", slug: "pidato-persuasif",
    title: "Bangun ajakan yang sesuai audiens dan didukung alasan yang kuat.",
    hint: "Hubungkan ajakan dengan bukti, kebutuhan pendengar, dan tindakan yang realistis.",
    levels: {
      1: [
        b('Bagian pidato yang berisi gagasan dan alasan utama adalah?', "isi", "Bagian isi mengembangkan pokok pikiran dan alasannya.", ["pembukaan", "salam penutup", "ucapan terima kasih"]),
        b('Kata “marilah” dalam pidato biasanya menandai?', "ajakan", "Kata itu mengundang pendengar melakukan tindakan bersama.", ["latar tempat", "nama narasumber", "urutan waktu"]),
      ],
      2: [
        b('Pidato mengajak warga membawa botol isi ulang. Kalimat alasan yang paling relevan?', "cara itu dapat mengurangi penggunaan botol sekali pakai", "Alasan menyambungkan tindakan dengan tujuan mengurangi sampah.", ["botol memiliki berbagai warna", "lapangan sekolah cukup luas", "setiap orang menyukai minuman berbeda"]),
        b('Pembukaan pidato kepada warga yang belum dikenal sebaiknya?', "menyapa dengan santun dan memperkenalkan topik", "Sapaan sopan dan topik membantu pendengar memahami tujuan pembicaraan.", ["langsung menyalahkan pendengar", "membacakan daftar belanja", "menyampaikan simpulan sebelum topik"]),
      ],
      3: [
        b('Pidato tentang keselamatan jalan memuat data kendaraan ramai pada jam masuk sekolah. Ajakan yang paling sesuai?', "gunakan area penyeberangan dan kurangi kecepatan di depan sekolah", "Tindakan langsung menanggapi risiko yang dijelaskan dalam data.", ["larang semua kendaraan di kota", "ubah jadwal pelajaran tanpa alasan", "abaikan jalan saat ramai"]),
        b('Pendengar bertanya apakah usulan memerlukan biaya. Jawaban pembicara yang baik adalah?', "jelaskan perkiraan biaya, sumber perkiraan, dan pilihan pelaksanaan", "Jawaban konkret membantu pendengar menilai kelayakan usulan.", ["katakan biaya tidak penting", "ubah topik tanpa menjawab", "menjanjikan biaya pasti nol tanpa bukti"]),
      ],
      4: [
        b('Pidato memakai banyak istilah teknis yang tidak dikenal audiens. Penyaji sebaiknya?', "mengganti dengan istilah sederhana atau memberi definisi singkat", "Bahasa yang sesuai audiens membantu pesan dipahami tanpa menghilangkan makna.", ["menambah istilah yang lebih rumit", "berbicara lebih cepat", "menghapus alasan"]),
        b('Sebuah ajakan didukung angka, tetapi angka tidak menyebut periode pengukuran. Sebelum dipakai, pembicara perlu?', "mencari periode dan sumber data agar angka memiliki konteks", "Tanpa periode, angka sulit dibandingkan dan ditafsirkan.", ["menambah angka perkiraan", "mengubah angka agar bulat", "menyebutnya fakta tanpa sumber"]),
      ],
      5: [
        b('Audiens menyampaikan keberatan yang masuk akal terhadap usulan. Tanggapan persuasif yang paling kuat?', "akui keberatan, jawab dengan bukti, dan sesuaikan usulan bila perlu", "Argumen yang menanggapi keberatan secara adil lebih dapat dipercaya.", ["mengejek orang yang bertanya", "mengulang ajakan tanpa alasan", "menyembunyikan risiko usulan"]),
        b('Pidato menyimpulkan bahwa satu tindakan pasti menyelesaikan masalah kompleks. Perbaikan yang lebih bertanggung jawab?', "jelaskan kontribusi tindakan itu dan faktor lain yang masih perlu ditangani", "Masalah kompleks jarang selesai oleh satu tindakan saja; batas klaim perlu jelas.", ["janjikan hasil mutlak", "hapus semua bukti", "sebut keberhasilan sebelum tindakan dicoba"]),
      ],
    },
  },
];

export const BAHASA_INDONESIA_K5_K9_KETERAMPILAN_FAMILIES: readonly QuestionFamily[] =
  STRANDS.flatMap(strandFamilies);
