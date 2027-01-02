# Alur aktivasi paket manual

Alur ini memakai pesanan internal, transfer BRI, dan verifikasi manusia. Tidak ada gateway atau aktivasi otomatis dari bukti gambar.

## Tarif yang berlaku

- Keluarga Plus: Rp29.000 per bulan atau Rp249.000 per tahun.
- Sekolah Perintis: Rp39.000 per siswa per tahun, minimum 50 kursi (Rp1.950.000 per tahun).
- Nominal pesanan disimpan oleh database saat dibuat. Rincian pesanan adalah acuan jumlah transfer.

## Alur pelanggan

1. Orang tua/wali atau admin sekolah dewasa masuk ke akun, lalu buka **Paket & Harga → Pesan paket**.
2. Untuk paket sekolah, pemesan harus menjadi owner/admin organisasi yang sudah terhubung dan memilih jumlah kursi. Jumlah kursi minimum 50 dan total dihitung server sebagai Rp39.000 × kursi.
3. Pesanan tampil dengan ID, jumlah tagihan, dan nomor rekening hanya sesudah login. Pembeli menghubungi WhatsApp `+6285291440402` untuk mencocokkan nama penerima dan pesanan.
4. Pembeli transfer sendiri dan menyimpan bukti. Sistem belum menerima atau menyimpan foto bukti transfer.

## Verifikasi penjual

1. Buka `/admin/paket` dengan akun yang email terverifikasinya `jrjoehero@gmail.com`.
2. Cocokkan uang masuk langsung di rekening BRI, nama dan nominal dengan pesanan/komunikasi WhatsApp. Jangan mengaktifkan berdasarkan screenshot saja.
3. Tekan **Transfer cocok · aktifkan** hanya setelah dana benar-benar masuk. Pesanan ditolak bila pembayaran tidak cocok.
4. Aktivasi berlaku satu bulan untuk Keluarga Plus bulanan, atau satu tahun untuk Keluarga Plus tahunan dan Sekolah Perintis. Dasbor menunjukkan status paket.

## Batas paket saat ini

- Jelajah Gratis tetap dapat dimainkan tanpa akun dan tidak berubah.
- Keluarga Plus menempel pada satu akun dewasa dan memakai satu progres bersama untuk keluarga. Belum ada profil anak terpisah atau laporan orang tua.
- Sekolah Perintis menempel pada organisasi sekolah. Kursi aktif dihitung pada keanggotaan siswa organisasi dan pembatasnya ditegakkan saat siswa bergabung. Pembuatan organisasi/kelas tetap memerlukan admin/guru yang sudah disiapkan; laporan analitik guru belum tersedia.
- Paket belum punya perpanjangan otomatis, refund otomatis, atau gateway. Pemesanan ulang untuk organisasi/akun dengan paket aktif perlu dibahas dengan penjual.

