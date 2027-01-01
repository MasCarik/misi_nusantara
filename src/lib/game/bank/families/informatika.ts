/**
 * Bank Informatika Fase D. Setiap butir menguji penerapan konsep pada situasi
 * yang berbeda; bukan satu fakta yang diulang dengan angka atau nama baru.
 */
import { b, keluargaDariDaftar } from "./daftar-terkurasi";
import type { QuestionFamily } from "../types";

type Row = readonly [tanya: string, jawab: string, alasan: string];
type Definition = {
  readonly grade: 7 | 8 | 9;
  readonly objective: string;
  readonly hint: string;
  readonly rows: readonly Row[];
};

const definitions: readonly Definition[] = [
  {
    grade: 7, objective: "inf-7-dekomposisi",
    hint: "Pisahkan tujuan menjadi bagian yang dapat dikerjakan dan diperiksa, lalu perhatikan hubungan antarbagian.",
    rows: [
      ["Kelompok merancang peminjaman buku digital. Bagian apa yang perlu dipisahkan sejak awal?", "katalog buku, data peminjam, dan transaksi pinjam-kembali", "Ketiganya menyimpan jenis informasi berbeda, tetapi harus terhubung ketika satu buku dipinjam."],
      ["Formulir pendaftaran kegiatan sering membuat peserta bingung. Cara menguraikan masalah yang tepat adalah ...", "identitas, pilihan kegiatan, dan konfirmasi pendaftaran", "Bagian-bagian ini menjelaskan informasi yang dibutuhkan dan urutan pengguna menyelesaikan pendaftaran."],
      ["Robot penyiram tanaman tidak bekerja sesuai tujuan. Tim hendak membagi pemeriksaan. Bagian yang masuk akal ialah ...", "sensor kelembapan, keputusan penyiraman, aliran air, dan uji hasil", "Pemeriksaan per bagian membantu menemukan sumber masalah tanpa melupakan cara bagian tersebut bekerja bersama."],
      ["Situs jadwal sekolah perlu dibuat. Sebelum memilih warna, kelompok sebaiknya memisahkan ...", "kebutuhan pengguna, isi jadwal, navigasi, dan cara memperbarui informasi", "Warna bukan inti masalah. Kebutuhan dan alur informasi harus jelas agar situs berguna."],
      ["Data sampah dikumpulkan dari empat kelas. Agar perbandingan dapat dilakukan, pekerjaan dapat diurai menjadi ...", "mencatat tiap kelas dengan satuan dan rentang waktu yang sama", "Bagian pengumpulan yang seragam memungkinkan hasil dari kelas berbeda dibandingkan secara adil."],
      ["Komputer tidak menampilkan berkas yang baru dibuat. Pemeriksaan awal yang membagi masalah dengan baik ialah ...", "memeriksa masukan, proses aplikasi, keluaran layar, dan lokasi penyimpanan", "Alur masukan hingga penyimpanan membantu menentukan pada tahap mana berkas tidak muncul."],
      ["Pembuatan poster digital terasa terlalu besar untuk satu orang. Pembagian kerja yang tetap menuju tujuan sama ialah ...", "riset isi, penulisan, desain, dan pemeriksaan sumber", "Setiap tugas memiliki hasil yang dapat diperiksa, lalu digabung menjadi poster yang akurat."],
    ],
  },
  {
    grade: 7, objective: "inf-7-algoritma",
    hint: "Urutkan langkah dari kondisi awal sampai hasil, lalu pastikan instruksi dapat diikuti dan memiliki kondisi berhenti.",
    rows: [
      ["Instruksi mencari buku di perpustakaan harus berhenti ketika buku ditemukan atau semua rak telah diperiksa. Ini menunjukkan perlunya ...", "kondisi berhenti yang jelas", "Tanpa kondisi berhenti, pencarian dapat terus berjalan walau buku sudah ditemukan atau tidak tersedia."],
      ["Robot harus maju dua petak lalu belok kanan. Instruksi paling dapat dijalankan adalah ...", "menyebut jumlah petak dan arah belok secara tegas", "Kata yang terukur mengurangi tafsir berbeda saat instruksi dijalankan."],
      ["Resep minuman meminta gula ditambahkan sebelum air diukur, padahal takaran dihitung setelah larut. Perbaikan yang diperlukan adalah ...", "mengurutkan langkah sesuai ketergantungan proses", "Langkah yang bergantung pada hasil sebelumnya harus dilakukan setelah hasil itu tersedia."],
      ["Sebuah algoritma memeriksa semua nama pada daftar. Setelah nama cocok ditemukan, langkah yang tepat ialah ...", "mencatat posisi nama dan menghentikan pencarian", "Pencarian tidak perlu memeriksa sisa daftar setelah hasil yang diminta ditemukan."],
      ["Perintah 'ambil beberapa buku' sulit diuji robot. Instruksi yang lebih baik adalah ...", "ambil tiga buku dari rak berlabel IPA", "Jumlah dan lokasi yang jelas membuat instruksi dapat diuji dengan hasil yang sama."],
      ["Urutan membuat akun meminta pengguna mengisi kata sandi sebelum memasukkan nama pengguna. Hal yang perlu dicek ialah ...", "apakah prasyarat setiap langkah sudah tersedia", "Langkah berikutnya memerlukan konteks akun; algoritma harus menyediakan prasyaratnya terlebih dahulu."],
      ["Kelompok menguji rute robot tetapi tidak pernah mencoba titik tujuan yang terhalang. Pengujian yang kurang adalah ...", "menguji keadaan batas dan jalur yang tidak dapat dilalui", "Uji keadaan berbeda dapat menunjukkan kapan aturan berhenti atau pilihan rute perlu diperbaiki."],
    ],
  },
  {
    grade: 7, objective: "inf-7-data",
    hint: "Tanyakan siapa atau apa yang dicatat, kapan, dengan satuan apa, dan apakah nilainya dapat dipercaya.",
    rows: [
      ["Tabel tinggi tanaman hanya berisi angka 12, 15, dan 18. Agar dapat dimaknai, catatan tambahan yang penting adalah ...", "nama tanaman, tanggal pengukuran, dan satuan sentimeter", "Angka tanpa objek, waktu, dan satuan tidak memberi arti yang cukup bagi pembaca."],
      ["Survei pilihan buku hanya diisi anggota klub baca, tetapi hasilnya disebut mewakili seluruh sekolah. Kelemahan utamanya ialah ...", "responden tidak mewakili semua kelompok siswa", "Cara memilih responden dapat membuat hasil tidak berlaku untuk populasi yang lebih luas."],
      ["Grafik jumlah pengunjung memakai batang tanpa judul sumbu mendatar. Pembaca belum dapat mengetahui ...", "kategori yang dibandingkan", "Label sumbu menjelaskan arti tiap batang; tanpa label, nilai sulit ditafsirkan."],
      ["Dua catatan suhu kelas akan dibandingkan. Agar adil, pengukuran perlu menggunakan ...", "alat, satuan, dan waktu pengamatan yang sebanding", "Perbedaan cara ukur dapat memengaruhi hasil dan menyesatkan perbandingan."],
      ["Satu entri jumlah buku tertulis 'seratus' sementara lainnya berupa angka. Sebelum membuat grafik, data perlu ...", "diseragamkan formatnya tanpa mengubah nilai", "Format yang konsisten membantu perangkat mengolah setiap nilai dengan cara yang sama."],
      ["Daftar alamat rumah siswa hendak dipajang di papan digital umum. Keputusan yang tepat adalah ...", "tidak mempublikasikan data pribadi yang tidak diperlukan", "Alamat dapat mengidentifikasi dan membahayakan siswa; data itu tidak diperlukan untuk menampilkan hasil umum."],
      ["Jumlah peminjaman bulanan dikumpulkan dari sebagian hari saja. Saat menyajikannya, kelompok harus ...", "menjelaskan hari yang tercakup dan keterbatasan data", "Pembaca perlu tahu cakupan data sebelum menarik kesimpulan tentang satu bulan penuh."],
    ],
  },
  {
    grade: 7, objective: "inf-7-sistem-komputer",
    hint: "Ikuti alur data: perangkat menerima masukan, sistem memproses, hasil ditampilkan, lalu data dapat disimpan.",
    rows: [
      ["Saat merekam suara, mikrofon menjalankan fungsi ...", "masukan", "Mikrofon menangkap suara dan mengirimkannya ke sistem untuk diproses."],
      ["Aplikasi mengubah foto menjadi lebih terang. Bagian yang melakukan perhitungan adalah ...", "pemrosesan oleh perangkat lunak dan prosesor", "Instruksi aplikasi dijalankan sistem untuk mengubah data gambar menjadi hasil baru."],
      ["Setelah mengetik, dokumen terlihat pada monitor. Monitor berfungsi sebagai ...", "keluaran", "Monitor menyajikan hasil pemrosesan agar dapat dilihat pengguna."],
      ["Dokumen harus tetap tersedia setelah komputer dimatikan. Dokumen perlu ...", "disimpan pada media penyimpanan", "Penyimpanan mempertahankan berkas ketika perangkat tidak sedang menjalankan aplikasi."],
      ["Papan ketik dan tetikus sama-sama digunakan saat mengedit gambar. Keduanya terutama menjadi perangkat ...", "masukan", "Keduanya mengirimkan perintah atau data dari pengguna ke sistem."],
      ["Speaker memutar bunyi dari video yang sedang dibuka. Fungsi speaker adalah ...", "keluaran audio", "Speaker menyampaikan hasil pemrosesan berupa suara kepada pengguna."],
      ["Aplikasi macet saat banyak tugas berjalan. Penjelasan yang paling masuk akal ialah ...", "sumber daya pemrosesan atau memori kerja sedang terbebani", "Banyak tugas dapat menggunakan memori dan waktu pemrosesan; perangkat perlu mengelola sumber daya tersebut."],
    ],
  },
  {
    grade: 7, objective: "inf-7-jaringan",
    hint: "Bedakan masalah koneksi, alamat tujuan, perangkat, dan isi informasi; internet tidak menjamin informasi benar.",
    rows: [
      ["Situs sekolah tidak terbuka pada satu perangkat. Pemeriksaan pertama yang relevan adalah ...", "koneksi jaringan dan ketepatan alamat situs", "Kedua hal tersebut langsung menentukan apakah perangkat dapat menjangkau layanan yang diminta."],
      ["Dua laptop terhubung ke jaringan sekolah agar dapat berbagi berkas. Manfaat jaringan yang sedang digunakan adalah ...", "pertukaran data antarperangkat", "Jaringan menghubungkan perangkat agar data dan layanan dapat dipertukarkan."],
      ["Sebuah halaman berhasil dibuka tetapi berisi kabar tanpa sumber. Kesimpulan yang benar adalah ...", "koneksi berhasil, tetapi kebenaran isi masih perlu diperiksa", "Jaringan mengirim data; jaringan tidak memeriksa apakah klaim di dalamnya benar."],
      ["Teman meminta kata sandi Wi-Fi pribadi melalui grup umum. Tindakan yang lebih aman ialah ...", "gunakan cara berbagi akses yang disetujui pemilik jaringan", "Kredensial sebaiknya tidak dibagikan ke ruang umum; pemilik dapat memberi akses secara terbatas."],
      ["Pesan meminta kode OTP agar akun tetap aktif. Tindakan yang tepat adalah ...", "jangan berikan kode dan periksa layanan melalui kanal resmi", "Kode verifikasi memberi akses ke akun dan tidak boleh diberikan kepada pengirim pesan."],
      ["Situs tiruan memakai nama layanan yang dikenal tetapi alamatnya berbeda. Petunjuk yang perlu diamati ialah ...", "alamat domain dan jalur situs sebelum memasukkan data", "Nama dan tampilan dapat ditiru; alamat tujuan perlu diperiksa dengan teliti."],
      ["Video pembelajaran tersendat pada semua perangkat di ruang kelas. Langkah diagnosis yang masuk akal adalah ...", "memeriksa koneksi bersama atau kapasitas jaringan", "Jika banyak perangkat terdampak, penyebab bersama pada jaringan lebih mungkin daripada kerusakan satu perangkat."],
    ],
  },
  {
    grade: 7, objective: "inf-7-warga-digital",
    hint: "Pikirkan persetujuan, kebutuhan data, keamanan akun, sumber informasi, dan dampak membagikan sesuatu.",
    rows: [
      ["Foto kegiatan kelas menampilkan wajah teman. Sebelum diunggah ke ruang publik, sebaiknya ...", "meminta persetujuan orang yang tampak dan memeriksa informasi lokasi", "Persetujuan dan perlindungan lokasi membantu menghormati privasi teman."],
      ["Seseorang mengaku petugas lalu meminta kode OTP. Respons yang aman adalah ...", "menolak membagikan kode dan menghubungi layanan lewat kanal resmi", "Petugas yang sah tidak membutuhkan kode rahasia pengguna melalui pesan pribadi."],
      ["Sebuah kabar mengejutkan hanya berasal dari akun anonim. Sebelum meneruskan, lakukan ...", "pemeriksaan sumber dan pencarian konfirmasi yang dapat dipercaya", "Klaim yang berdampak perlu diperiksa sebelum disebarkan agar tidak memperluas informasi keliru."],
      ["Teman mengirim gambar pribadi siswa lain tanpa izin. Sikap bertanggung jawab ialah ...", "tidak meneruskan dan meminta pengirim menghormati privasi", "Meneruskan memperluas dampak; persetujuan pemilik gambar perlu dihormati."],
      ["Akun kelas memakai satu kata sandi yang sama dengan akun pribadi banyak siswa. Risiko yang muncul adalah ...", "kebocoran satu akun dapat membuka akses ke akun lain", "Kata sandi yang dipakai ulang membuat satu insiden berdampak pada beberapa layanan."],
      ["Komentar daring menyerang teman karena berbeda pendapat. Tindakan yang membantu ruang aman ialah ...", "menanggapi gagasannya dengan sopan dan melaporkan ancaman", "Kritik dapat membahas isi tanpa merendahkan orang; ancaman perlu ditangani melalui fitur pelaporan."],
      ["Aplikasi meminta akses kontak untuk menampilkan jadwal pelajaran. Sebelum menyetujui, pengguna sebaiknya ...", "memeriksa alasan izin dan memilih akses minimum yang diperlukan", "Izin data harus sepadan dengan fungsi; akses yang tidak perlu dapat ditolak."],
    ],
  },
  {
    grade: 8, objective: "inf-8-pola-algoritma",
    hint: "Cari pengulangan atau kesamaan yang dapat diringkas, lalu pastikan aturan tetap bekerja pada contoh berbeda.",
    rows: [
      ["Enam kelas mengisi laporan mingguan dengan kolom yang sama. Cara mengenali pola agar pekerjaan lebih ringkas adalah ...", "membuat satu format laporan yang dapat dipakai setiap kelas", "Struktur yang berulang dapat dijadikan pola bersama sehingga data mudah dibandingkan."],
      ["Untuk mencari nama pada daftar yang sudah diurutkan, strategi yang memanfaatkan pola urutan adalah ...", "membandingkan dengan bagian tengah lalu mempersempit sisi pencarian", "Urutan memungkinkan sebagian daftar dikesampingkan setelah perbandingan yang tepat."],
      ["Tugas pemeriksaan berkas sering mengulang langkah identik untuk tiap berkas. Abstraksi yang tepat adalah ...", "merumuskan prosedur umum yang menerima satu berkas sebagai masukan", "Prosedur umum menangkap langkah yang sama tanpa menulis ulang untuk setiap berkas."],
      ["Pola nomor kursi bertambah tiga mulai dari 4. Aturan berikutnya dapat ditentukan dengan ...", "menambahkan tiga pada nomor sebelumnya", "Selisih tetap memberi aturan yang dapat diterapkan untuk memprediksi suku berikutnya."],
      ["Sebuah aturan jadwal tampak benar pada hari Senin saja. Agar pola dapat dipercaya, uji juga ...", "hari dengan kegiatan berbeda dan batas akhir pekan", "Contoh bervariasi menunjukkan apakah aturan benar-benar umum atau hanya cocok untuk satu kasus."],
      ["Dua kelompok memeriksa berkas yang sama sehingga banyak pekerjaan terulang. Perbaikan pembagian yang tepat adalah ...", "membuat bagian daftar yang tidak tumpang tindih dan mencatat kepemilikan", "Batas kerja yang jelas mengurangi duplikasi sekaligus membantu memastikan tidak ada berkas terlewat."],
      ["Dalam peta rute, setiap jalan memiliki aturan serupa untuk diperiksa. Bentuk pola yang membantu adalah ...", "daftar pemeriksaan yang sama untuk tiap ruas jalan", "Pemeriksaan seragam membuat hasil dapat dibandingkan dan langkah penting tidak terlewat."],
    ],
  },
  {
    grade: 8, objective: "inf-8-olah-data",
    hint: "Periksa rentang sel, rumus, satuan, dan apakah nilai ringkasan masuk akal dibandingkan data asal.",
    rows: [
      ["Rumus rata-rata tiga nilai menghasilkan angka di atas nilai tertinggi. Pemeriksaan pertama adalah ...", "rentang sel dan tanda operasi yang dipakai rumus", "Rata-rata nilai seharusnya berada di antara nilai terendah dan tertinggi; rumus mungkin salah merujuk data."],
      ["Jumlah sampah dijumlahkan dari sel kosong dan teks 'belum ditimbang'. Sebelum membuat kesimpulan, ...", "bedakan data hilang dari nilai nol dan catat aturan pengolahan", "Data yang belum diukur bukan berarti jumlahnya nol; pencampuran keduanya mengubah hasil."],
      ["Grafik menunjukkan kenaikan besar, tetapi sumbu vertikal dimulai dari 98. Agar tidak menyesatkan, ...", "periksa skala sumbu dan tampilkan konteks nilai lengkap", "Sumbu yang dipotong dapat membesar-besarkan perubahan kecil secara visual."],
      ["Salin rumus ke baris berikutnya tetapi hasilnya tetap memakai sel baris pertama. Periksa ...", "referensi sel relatif atau absolut dalam rumus", "Jenis referensi menentukan apakah alamat sel ikut berubah saat rumus disalin."],
      ["Data jumlah buku dari tiga kelas ingin dibandingkan. Bentuk yang membantu pembaca melihat kategori adalah ...", "tabel atau diagram dengan label kelas dan satuan yang jelas", "Label membuat pembaca mengetahui kategori dan ukuran yang sedang dibandingkan."],
      ["Dua kelompok survei memberikan hasil berbeda. Sebelum menyebut salah satunya keliru, bandingkan ...", "cara memilih responden dan rumusan pertanyaan", "Sampel dan pertanyaan yang berbeda dapat menghasilkan jawaban yang tidak sebanding."],
      ["Satu nilai 950 muncul di antara nilai sekitar 95. Langkah yang bertanggung jawab ialah ...", "mengecek catatan sumber sebelum mengubah atau menghapus nilai", "Nilai ekstrem mungkin kesalahan ketik atau kejadian nyata; sumber harus diperiksa sebelum memutuskan."],
    ],
  },
  {
    grade: 8, objective: "inf-8-sistem-data",
    hint: "Bedakan instruksi, data yang sedang diproses, memori kerja, dan berkas yang disimpan.",
    rows: [
      ["Perubahan dokumen hilang setelah aplikasi tertutup mendadak. Penyebab yang masuk akal adalah ...", "perubahan belum tersimpan sebagai berkas", "Data yang masih dalam proses kerja belum tentu bertahan setelah aplikasi berhenti."],
      ["Papan ketik mengirim huruf, aplikasi mengatur dokumen, dan monitor menampilkannya. Ini menggambarkan ...", "masukan, pemrosesan, dan keluaran", "Setiap komponen berperan pada tahap berbeda dalam alur sistem komputasi."],
      ["Satu gambar beresolusi tinggi memenuhi ruang penyimpanan lebih besar. Hal yang terutama memengaruhinya ialah ...", "jumlah dan representasi data piksel pada berkas", "Gambar yang menyimpan lebih banyak detail biasanya memerlukan lebih banyak data."],
      ["Aplikasi memakai memori kerja untuk data yang sedang dibuka. Memori kerja berbeda dari penyimpanan karena ...", "memori membantu proses aktif, sedangkan penyimpanan mempertahankan berkas", "Keduanya punya fungsi berbeda meskipun sama-sama berkaitan dengan data."],
      ["Berkas berekstensi gambar dibuka sebagai teks acak. Pemeriksaan awal yang tepat ialah ...", "jenis berkas dan aplikasi yang digunakan untuk membukanya", "Aplikasi yang tidak sesuai dapat menafsirkan data dengan cara yang salah."],
      ["Komputer dapat menampilkan hasil tetapi tidak menyimpan dokumen. Komponen yang paling perlu diperiksa adalah ...", "media penyimpanan dan izin menulis berkas", "Keluaran layar berfungsi, sedangkan kegagalan menyimpan berkaitan dengan penyimpanan atau hak akses."],
      ["Aplikasi berjalan lambat ketika banyak tab dan berkas terbuka. Tindakan diagnosis yang masuk akal adalah ...", "memeriksa penggunaan memori dan menutup pekerjaan yang tidak diperlukan", "Banyak proses aktif menggunakan sumber daya bersama dan dapat memperlambat sistem."],
    ],
  },
  {
    grade: 8, objective: "inf-8-verifikasi-digital",
    hint: "Telusuri sumber pertama, tanggal, konteks lengkap, dan bukti yang menguatkan klaim.",
    rows: [
      ["Foto lama diunggah dengan klaim sebagai kejadian hari ini. Cara menguji konteksnya adalah ...", "menelusuri sumber atau versi gambar yang lebih lama", "Pencarian asal gambar dan tanggal membantu mengetahui kapan serta untuk apa gambar digunakan."],
      ["Unggahan menyebut aturan baru tetapi tidak menyertakan dokumen. Tindakan yang tepat ialah ...", "mencari pengumuman pada kanal resmi dan mengecek tanggal berlaku", "Kanal berwenang dan tanggal dokumen membantu memeriksa keaslian serta keberlakuan aturan."],
      ["Grafik viral tidak mencantumkan asal angka. Sebelum memakai klaimnya, ...", "cari data asli, definisi ukuran, dan cara pengumpulannya", "Angka tanpa asal dan metode tidak cukup untuk menilai apa yang sebenarnya diukur."],
      ["Dua situs mengulang kalimat yang sama dan menunjuk satu unggahan anonim. Ini belum menjadi dua konfirmasi karena ...", "keduanya mungkin bergantung pada sumber asal yang sama", "Banyak salinan tidak menambah bukti independen jika semuanya merujuk sumber yang sama."],
      ["Judul berita menyatakan kejadian pasti, sementara isi menyebut dugaan. Pembaca perlu ...", "membedakan tingkat kepastian dalam judul dan bukti di isi", "Kata dugaan atau kemungkinan menunjukkan klaim belum terbukti seperti fakta pasti."],
      ["Sebuah kutipan dibagikan tanpa paragraf sebelum dan sesudahnya. Pemeriksaan penting adalah ...", "membaca konteks lengkap dan mencari dokumen asal", "Potongan dapat mengubah makna; sumber asli memberi konteks yang hilang."],
      ["Sumber A terbit lebih baru, tetapi tidak menyebut metode. Sumber B lebih lama dengan data terbuka. Perbandingan yang baik ...", "menilai tanggal, metode, dan kecocokan sumber dengan klaim", "Kebaruan saja tidak menentukan mutu; metode dan relevansi juga harus diperiksa."],
    ],
  },
  {
    grade: 8, objective: "inf-8-program",
    hint: "Gunakan percabangan untuk pilihan berdasarkan kondisi, pengulangan untuk pekerjaan berulang, lalu uji beberapa masukan.",
    rows: [
      ["Program mengirim pengingat untuk setiap buku yang belum kembali. Struktur yang sesuai adalah ...", "pengulangan untuk memeriksa setiap catatan buku", "Tindakan yang sama perlu diterapkan pada banyak catatan, sehingga pengulangan sesuai."],
      ["Program menampilkan 'perlu isi ulang' hanya jika baterai di bawah 20%. Struktur yang dipakai ialah ...", "percabangan berdasarkan kondisi baterai", "Keluaran dipilih berdasarkan apakah kondisi tertentu benar atau tidak."],
      ["Variabel jumlah berkas diperiksa selalu kembali menjadi nol pada tiap putaran. Penyebab yang mungkin adalah ...", "inisialisasi ditempatkan di dalam pengulangan", "Jika nilai diatur ulang setiap putaran, penjumlahan sebelumnya akan hilang."],
      ["Program berjalan tanpa henti karena syarat pengulangannya tidak pernah berubah. Perbaikannya adalah ...", "perbarui nilai kondisi atau tentukan batas pengulangan", "Pengulangan harus memiliki kemajuan menuju kondisi berhenti."],
      ["Program daftar hadir berhasil pada daftar penuh tetapi gagal pada daftar kosong. Kasus uji tambahan ialah ...", "masukan kosong dan batas jumlah data", "Kasus kosong dapat memicu kegagalan yang tidak terlihat pada masukan biasa."],
      ["Dua syarat harus benar sebelum tombol aktif. Kondisi logika yang sesuai ialah ...", "gunakan operator DAN untuk menguji keduanya", "Operator DAN bernilai benar hanya jika kedua syarat terpenuhi."],
      ["Kode program menghasilkan keluaran berbeda dari perkiraan. Cara mencari kesalahan logika adalah ...", "menelusuri nilai variabel pada tiap langkah dengan masukan contoh", "Pelacakan menunjukkan kapan nilai atau cabang program mulai berbeda dari yang diharapkan."],
    ],
  },
  {
    grade: 8, objective: "inf-8-hak-cipta",
    hint: "Periksa izin atau lisensi karya, ikuti ketentuannya, dan minta persetujuan sebelum membagikan data orang lain.",
    rows: [
      ["Ilustrasi daring berlisensi boleh digunakan dengan menyebut pembuatnya. Langkah yang perlu dilakukan adalah ...", "mencatat nama pembuat dan sumber sesuai lisensi", "Atribusi memenuhi syarat penggunaan yang dinyatakan oleh lisensi tersebut."],
      ["Musik tersedia untuk diputar di situs, tetapi lisensinya melarang penggunaan ulang. Untuk video kelas, ...", "pilih musik dengan izin yang mengizinkan penggunaan itu", "Dapat didengar secara daring tidak berarti karya bebas dimasukkan ke video."],
      ["Siswa menyalin paragraf dari situs ke laporan tanpa tanda kutip atau sumber. Perbaikannya adalah ...", "menulis dengan kata sendiri dan mencantumkan sumber gagasan", "Atribusi mengakui asal gagasan; parafrasa tetap memerlukan sumber."],
      ["Teman mengirim nomor telepon siswa lain untuk poster umum. Tindakan tepat ialah ...", "hapus nomor dan minta persetujuan sebelum membagikan data", "Nomor telepon adalah data pribadi dan harus dibagikan hanya bila perlu serta disetujui."],
      ["Kelompok menemukan gambar tetapi tidak memahami simbol lisensinya. Sebelum memakai, ...", "baca ketentuan lisensi atau cari karya yang izinnya jelas", "Ketentuan yang belum dipahami tidak dapat dianggap sebagai izin penggunaan."],
      ["Membagikan ulang foto teman dengan menandai namanya tetap bisa melanggar privasi karena ...", "tag tidak menggantikan persetujuan untuk memublikasikan foto", "Penyebutan identitas tidak memberi izin atas gambar atau informasi pribadi seseorang."],
      ["Sumber gambar tidak diketahui dan pencipta tidak dapat ditemukan. Pilihan paling aman ialah ...", "gunakan karya dengan izin jelas atau buat karya sendiri", "Tanpa mengetahui pemegang hak dan ketentuannya, izin penggunaan tidak dapat dipastikan."],
    ],
  },
  {
    grade: 9, objective: "inf-9-model-simulasi",
    hint: "Tentukan pertanyaan, variabel, asumsi, dan faktor yang tidak dimasukkan sebelum menarik kesimpulan dari simulasi.",
    rows: [
      ["Simulasi antrean hanya menghitung jumlah loket dan pengunjung. Kesimpulan tentang waktu tunggu perlu dibatasi karena ...", "lama pelayanan tiap orang belum dimodelkan", "Waktu pelayanan memengaruhi antrean, sehingga model belum menggambarkan faktor itu."],
      ["Model pertumbuhan tanaman menganggap cahaya selalu sama. Hasilnya hanya berlaku bila ...", "asumsi cahaya tetap sesuai dengan keadaan yang diteliti", "Kesimpulan model bergantung pada asumsi; perubahan cahaya dapat menghasilkan pola berbeda."],
      ["Simulasi penyebaran pesan memasukkan jumlah akun tetapi tidak perilaku membaca. Keterbatasan utamanya ialah ...", "model belum membedakan akun yang melihat dan tidak melihat pesan", "Jumlah akun saja tidak menjelaskan paparan atau penyebaran pesan."],
      ["Dua model memprediksi hasil berbeda karena satu mengabaikan hujan. Langkah berikutnya adalah ...", "bandingkan asumsi dan uji model dengan data pengamatan", "Perbedaan asumsi dapat menjelaskan hasil; data nyata membantu menilai model mana yang sesuai."],
      ["Model sekolah menganggap semua siswa bergerak dengan kecepatan sama. Hasilnya perlu ditafsirkan sebagai ...", "perkiraan berdasarkan penyederhanaan, bukan gambaran setiap siswa", "Kecepatan yang bervariasi tidak tertangkap oleh asumsi tunggal."],
      ["Satu variabel diubah dalam simulasi sementara variabel lain tetap. Tujuan cara ini adalah ...", "mengamati pengaruh satu variabel pada hasil", "Menahan variabel lain membantu melihat hubungan perubahan yang sedang diuji."],
      ["Simulasi cocok dengan satu hari pengamatan tetapi tidak dengan hari lain. Pengujian yang lebih baik ialah ...", "mencoba data dari beberapa kondisi dan menjelaskan batas model", "Satu contoh tidak cukup untuk menilai kecocokan model pada keadaan yang berubah."],
    ],
  },
  {
    grade: 9, objective: "inf-9-analisis-data",
    hint: "Lihat lebih dari rata-rata: periksa sebaran, ukuran sampel, satuan, cara pemilihan responden, dan nilai ekstrem.",
    rows: [
      ["Dua kelas memiliki rata-rata sama, tetapi rentang nilainya berbeda. Informasi tambahan yang menjelaskan perbedaan adalah ...", "sebaran dan variasi nilai masing-masing kelas", "Rata-rata tidak menunjukkan apakah nilai berkumpul dekat atau tersebar jauh."],
      ["Survei daring dijawab secara sukarela oleh siswa yang tertarik pada topik. Risiko kesimpulannya adalah ...", "responden mungkin tidak mewakili seluruh siswa", "Partisipasi sukarela dapat membuat kelompok tertentu lebih banyak terwakili."],
      ["Rata-rata waktu tempuh naik tajam karena satu perjalanan sangat lama. Ukuran lain yang layak dibandingkan adalah ...", "median bersama sebaran data", "Median lebih tahan terhadap nilai ekstrem, sedangkan sebaran menunjukkan variasi."],
      ["Grafik membandingkan jumlah pengunjung dari dua kota dengan ukuran populasi berbeda. Perbandingan yang lebih adil ialah ...", "gunakan proporsi atau angka per penduduk dengan definisi sama", "Jumlah mentah dipengaruhi ukuran populasi; proporsi dapat memberi dasar perbandingan yang sepadan."],
      ["Data mendukung bahwa dua hal berubah bersamaan. Hal itu belum membuktikan ...", "bahwa satu perubahan menyebabkan perubahan lainnya", "Hubungan waktu atau korelasi dapat muncul karena faktor lain dan bukan bukti sebab-akibat."],
      ["Sebuah tabel menggabungkan hasil tiga tahun tetapi menggunakan satuan yang berubah. Sebelum dianalisis, ...", "samakan satuan atau ubah secara konsisten dan dokumentasikan caranya", "Perubahan satuan dapat tampak seperti perubahan nilai padahal hanya beda cara ukur."],
      ["Kesimpulan dibuat dari lima responden lalu diterapkan ke ribuan siswa. Kelemahan terpenting ialah ...", "ukuran dan cara pemilihan sampel belum mendukung generalisasi", "Sampel kecil atau bias belum tentu menggambarkan populasi luas."],
    ],
  },
  {
    grade: 9, objective: "inf-9-jaringan-keamanan",
    hint: "Lindungi kredensial, verifikasi alamat dan penerima, batasi izin, serta gunakan saluran resmi.",
    rows: [
      ["Pesan mengarahkan siswa ke situs yang meniru halaman sekolah untuk meminta kata sandi. Tindakan aman adalah ...", "buka layanan melalui alamat resmi yang sudah dikenal", "Mencari layanan secara mandiri menghindari tautan palsu pada pesan."],
      ["Aplikasi meminta akses lokasi sepanjang waktu padahal hanya menampilkan catatan. Sebaiknya ...", "tolak izin yang tidak diperlukan dan cari penjelasan pengembang", "Izin harus sebanding dengan fungsi; lokasi tidak diperlukan untuk membaca catatan."],
      ["Akun memakai kata sandi sama pada beberapa layanan. Perbaikan yang mengurangi dampak kebocoran ialah ...", "gunakan kata sandi kuat dan unik untuk setiap layanan", "Kredensial unik mencegah kebocoran satu layanan langsung membuka layanan lainnya."],
      ["Tautan pembayaran diterima dari nomor baru yang mengaku teman. Sebelum membuka, ...", "konfirmasi identitas melalui saluran lain yang sudah diketahui", "Nama pengirim dapat dipalsukan; konfirmasi terpisah memeriksa apakah permintaan benar."],
      ["Perangkat bersama masih menyimpan sesi akun setelah digunakan. Tindakan yang tepat ialah ...", "keluar dari akun dan hapus sesi tersimpan sesuai petunjuk perangkat", "Keluar membantu mencegah pengguna berikutnya mengakses akun yang masih terbuka."],
      ["Pembaruan keamanan tersedia untuk perangkat sekolah. Menundanya terus-menerus dapat ...", "membiarkan kelemahan yang sudah diperbaiki tetap terbuka", "Pembaruan sering menutup celah yang telah diketahui, meskipun tetap perlu dipasang dari sumber resmi."],
      ["Seseorang menemukan berkas pribadi terbuka pada folder umum. Langkah bertanggung jawab adalah ...", "berhenti membagikan dan melapor kepada pengelola yang berwenang", "Pengelola dapat membatasi akses dan menilai dampak tanpa memperluas penyebaran data."],
    ],
  },
  {
    grade: 9, objective: "inf-9-rancang-program",
    hint: "Ubah kebutuhan menjadi aturan yang dapat diuji, sertakan kasus batas, lalu perbaiki berdasarkan hasil.",
    rows: [
      ["Program rata-rata gagal saat daftar nilai kosong. Perbaikan yang tepat adalah ...", "menangani daftar kosong sebelum melakukan pembagian", "Jumlah data nol tidak boleh diproses seperti daftar berisi nilai."],
      ["Formulir usia menerima angka negatif. Pengujian yang diperlukan adalah ...", "nilai batas bawah dan masukan di luar rentang", "Kasus batas memastikan validasi menolak nilai yang tidak masuk akal."],
      ["Pengguna tidak menemukan tombol simpan pada purwarupa. Tahap berikutnya ialah ...", "amati penggunaan, catat hambatan, lalu revisi antarmuka", "Bukti dari pengguna memberi arah perbaikan yang sesuai kebutuhan nyata."],
      ["Fitur baru membuat halaman lama gagal. Proses yang dapat menemukan dampak itu adalah ...", "uji regresi pada fungsi yang sudah ada", "Uji regresi memeriksa bahwa perubahan baru tidak merusak kemampuan sebelumnya."],
      ["Kebutuhan menyebut 'cepat', tetapi tidak memberi ukuran. Agar dapat diuji, tim perlu ...", "menetapkan ukuran waktu dan kondisi pengujian", "Kriteria terukur membuat tim dapat menentukan apakah kebutuhan sudah tercapai."],
      ["Program memiliki kesalahan yang hanya muncul saat masukan tidak lengkap. Catatan uji yang berguna berisi ...", "masukan, langkah pemicu, keluaran aktual, dan keluaran yang diharapkan", "Informasi tersebut membantu orang lain mengulang masalah dan menemukan penyebabnya."],
      ["Satu perubahan kode memperbaiki satu kasus tetapi merusak dua kasus lain. Langkah yang tepat adalah ...", "tinjau aturan umum lalu uji seluruh kasus terkait lagi", "Perbaikan perlu memenuhi kebutuhan secara konsisten, bukan hanya satu contoh."],
    ],
  },
  {
    grade: 9, objective: "inf-9-dampak-teknologi",
    hint: "Nilai manfaat, risiko, kebutuhan data, akses kelompok berbeda, dan dampak jangka panjang sebelum memilih solusi.",
    rows: [
      ["Aplikasi sekolah mengumpulkan lokasi siswa sepanjang hari. Pertanyaan penting sebelum dipakai adalah ...", "apa tujuan, kebutuhan, akses, dan masa penyimpanan data tersebut", "Lokasi sensitif perlu dikumpulkan sesedikit mungkin dan dikelola dengan batas yang jelas."],
      ["Sistem antrean hanya dapat dipakai melalui ponsel pintar. Kelompok yang berpotensi tertinggal adalah ...", "pengguna yang tidak memiliki perangkat atau koneksi memadai", "Solusi harus mempertimbangkan akses, bukan hanya kemudahan bagi sebagian orang."],
      ["Pengenalan wajah mempercepat peminjaman, tetapi dapat menyimpan data biometrik. Penilaian yang seimbang ialah ...", "bandingkan manfaat dengan risiko privasi dan sediakan alternatif", "Biometrik sulit diganti jika bocor; manfaat perlu dibandingkan dengan risiko dan pilihan pengguna."],
      ["Sistem otomatis menolak pengajuan tanpa menjelaskan alasannya. Perbaikan yang mendukung keadilan adalah ...", "sediakan alasan keputusan dan jalur pemeriksaan manusia", "Penjelasan dan banding membantu menemukan kesalahan atau dampak tidak adil."],
      ["Sekolah ingin mengganti formulir kertas dengan aplikasi. Dampak yang juga perlu dinilai adalah ...", "aksesibilitas, kebutuhan bantuan, privasi, dan pemeliharaan", "Solusi berkelanjutan mencakup pengguna berbeda dan biaya mengelola layanan setelah dibuat."],
      ["Rekomendasi video hanya menampilkan satu pandangan karena riwayat klik. Risiko yang mungkin muncul adalah ...", "pengguna makin jarang melihat informasi yang beragam", "Sistem rekomendasi dapat mempersempit paparan jika terus mengulang pola sebelumnya."],
      ["Aplikasi gratis meminta banyak data yang tidak berkaitan dengan tugas. Sikap kritis yang tepat adalah ...", "tanyakan kebutuhan dan cara data digunakan sebelum menyetujui", "Layanan gratis tetap dapat memiliki biaya berupa pengumpulan data; pengguna perlu memahami tujuannya."],
    ],
  },
  {
    grade: 9, objective: "inf-9-proyek-digital",
    hint: "Mulai dari kebutuhan pengguna, buat purwarupa, uji, catat keputusan, dan perbaiki berdasarkan bukti.",
    rows: [
      ["Peta digital sekolah mudah dipakai pembuatnya tetapi membingungkan siswa baru. Langkah berikutnya adalah ...", "amati siswa baru mencoba lalu perbaiki bagian yang menghambat", "Pengujian pada pengguna sasaran mengungkap kebutuhan yang mungkin luput dari pembuat."],
      ["Tim belum sepakat masalah apa yang ingin diselesaikan. Sebelum memilih teknologi, ...", "rumuskan kebutuhan pengguna dan batas masalah", "Solusi dipilih setelah kebutuhan jelas agar fitur tidak menyelesaikan persoalan yang keliru."],
      ["Dua anggota mengubah berkas utama secara bersamaan dan pekerjaan hilang. Praktik tim yang membantu adalah ...", "mencatat versi dan menyepakati cara menggabungkan perubahan", "Pengelolaan versi menjaga riwayat dan mengurangi kehilangan hasil kerja."],
      ["Purwarupa hanya diuji oleh orang yang membuatnya. Bukti yang masih kurang adalah ...", "umpan balik dari pengguna sasaran yang mencoba tugas nyata", "Pembuat sudah memahami rancangan; pengguna sasaran dapat menunjukkan hambatan yang tidak terlihat oleh tim."],
      ["Fitur tidak dipakai karena lambat di jaringan lemah. Pengujian yang seharusnya dilakukan ialah ...", "uji pada perangkat dan kondisi koneksi yang mewakili pengguna", "Kondisi nyata menentukan apakah solusi dapat diakses oleh kelompok yang dituju."],
      ["Proyek digital selesai tetapi tidak ada catatan keputusan. Dokumentasi yang berguna mencakup ...", "tujuan, cara kerja, batasan, sumber, dan cara mencoba", "Dokumentasi memungkinkan orang lain memahami, menggunakan, serta menilai batas solusi."],
      ["Pengguna meminta fitur yang mengumpulkan informasi pribadi tidak perlu. Tim sebaiknya ...", "mencari cara memenuhi kebutuhan dengan data seminimal mungkin", "Prinsip minimisasi data mengurangi risiko sambil tetap mengutamakan kebutuhan pengguna."],
    ],
  },
];

export const INFORMATIKA_FAMILIES: readonly QuestionFamily[] = definitions.map((item) =>
  keluargaDariDaftar({
    id: `${item.objective}-bank`,
    subjectId: "informatika",
    grade: item.grade,
    objectiveId: item.objective,
    count: item.rows.length,
    daftar: item.rows.map(([tanya, jawab, alasan]) => b(tanya, jawab, alasan)),
    prompt: (butir) => butir.tanya,
    pembuka: "Periksa tujuan dan alasan di balik tindakan yang dipilih.",
    hint: item.hint,
    difficultyMix: { 1: 18, 2: 30, 3: 30, 4: 16, 5: 6 },
  })
);
