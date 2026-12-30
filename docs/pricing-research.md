# Riset dan paket harga Misi Nusantara

Tanggal riset: 30 Desember 2026. Harga publik dapat berubah; cek ulang sebelum kontrak/penagihan.

## Pembanding pasar

| Produk | Harga publik yang ditemukan | Cakupan |
| --- | ---: | --- |
| SISAP | LMS Rp25.000/siswa/tahun; semua sistem Rp80.000/siswa/tahun | Paket lengkap mencakup banyak modul administrasi. [SISAP](https://sisap.id/harga) |
| Belajar Plus | Rp60.000/siswa/tahun | LMS, bank soal, analitik, rapor, dan administrasi sekolah. [Belajar Plus](https://belajarplus.id/harga-lms) |
| Faraku | Rp49.000/bulan atau Rp525.000/tahun | Latihan/TKA, analisis, rencana belajar, dan layanan tutor. [Faraku](https://faraku.com/) |
| Neuron Indonesia | Rp99.000–Rp249.000/bulan untuk paket SD | Video, AI tutor, laporan, dan dukungan lebih luas. [Neuron](https://neuronindonesia.com/bimbel-sd) |
| Zenius | Rp450.000/tahun pada artikel 16 Juli 2026 | Konten lintas jenjang dan persiapan ujian. [Zenius](https://www.zenius.net/blog/zenius-faq-cara-beli-harga/) |

## Harga paket yang dipakai

| Paket | Harga | Cakupan yang dapat dijanjikan saat ini |
| --- | ---: | --- |
| Jelajah Gratis | Rp0 | Game tetap terbuka tanpa akun; progres tamu tersimpan pada perangkat. |
| Keluarga Plus | Rp29.000/bulan atau Rp249.000/tahun | Satu akun dewasa untuk progres keluarga bersama lintas perangkat dan lencana Keluarga Plus. Belum ada profil anak terpisah atau laporan orang tua. |
| Sekolah Perintis | Rp39.000/siswa/tahun, minimum 50 siswa (Rp1.950.000/tahun) | Langganan organisasi sekolah, kuota kursi ditegakkan ketika siswa bergabung, dan lencana lisensi pada dasbor. Organisasi/kelas harus disiapkan terlebih dahulu. |

Harga keluarga berada di bawah layanan yang menyertakan tutor/video. Harga sekolah berada di antara pembanding LMS Rp25.000–Rp60.000/siswa/tahun. Validasi harga pada 5–10 keluarga dan 3–5 sekolah perintis; angka ini hipotesis awal, bukan bukti kesediaan pasar membayar.

## Pembayaran dan aktivasi

Pesanan dibuat oleh akun dewasa. Pembeli mentransfer secara manual ke rekening BRI dan admin mencocokkan dana masuk sebelum mengaktifkan langganan. Halaman instruksi transfer hanya dapat dibuka setelah login dan memiliki pesanan; nomor rekening tidak ditampilkan pada halaman publik. Admin paket dibatasi ke akun penjualan yang ditetapkan di migrasi.

Rincian langkah operasional ada di [manual-package-billing.md](manual-package-billing.md). Alur ini tidak menggunakan payment gateway; tidak ada perpanjangan otomatis atau refund otomatis. Paket sekolah memerlukan organisasi/kelas yang sudah dibuat, dan analitik guru belum tersedia—jangan menjanjikan keduanya.

## Status implementasi

Kode aplikasi dan migrasi `20261230100000_paid_packages.sql` sedang disiapkan. Supabase project belum tersambung melalui tool atau kredensial yang tersedia di workspace ini, sehingga migrasi belum dapat diterapkan ke database produksi. Order, verifikasi pembayaran, lencana aktif, dan batas kursi belum bisa dianggap aktif sampai migrasi berhasil dijalankan dan alur diuji di Supabase produksi.
