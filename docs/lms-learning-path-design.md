# Jalur Belajar Misi Nusantara

## Pengalaman siswa

Setiap pasangan **kelas × mata pelajaran** adalah jalur tersendiri. Materi diterbitkan sebagai Pos 1, Pos 2, dan seterusnya. Siswa dapat mengulang pos yang sudah selesai; pos berikutnya baru terbuka setelah pos sebelumnya dituntaskan. Pos terkunci tetap terlihat di peta jalur agar siswa tahu rute belajarnya.

Setiap pos memakai alur yang dekat dengan arah pendidikan Misi Nusantara:

1. **Temukan** petunjuk atau pertanyaan awal.
2. **Pahami** gagasan inti lewat penjelasan langsung.
3. **Jelajahi** contoh atau representasi lain.
4. **Nalar** dengan membandingkan alasan atau memeriksa klaim.
5. **Terapkan** gagasan pada situasi baru.
6. **Refleksikan** strategi dan pemahaman.

Materi boleh memakai 4–6 tahap, tetap berurutan, dan wajib memiliki tahap Pahami dan Terapkan. Tahap Terapkan memuat cek pilihan ganda formatif. Jawaban dan pembahasan disimpan di server; siswa menerima petunjuk saat keliru dan penjelasan setelah menjawab benar. Pos baru dapat dituntaskan setelah cek penerapan dijawab benar. Aktivitas ini tidak memberi XP, koin, nilai mastery, atau bukti kompetensi.

## Kurasi kurikulum

Setiap pos terikat ke kode tujuan belajar yang sudah ada di `learning_objectives`. Saat impor, kelas dan mata pelajaran harus cocok dengan tujuan itu. Editor harus memastikan isi sesuai materi kelasnya dan menulis rujukan editorial yang dapat diperiksa. Dokumen kurikulum nasional yang digunakan sebagai acuan terkini dalam jalur ini adalah Keputusan Kepala BSKAP Nomor 046/H/KR/2025; dokumen tersebut menggantikan keputusan 032/H/KR/2024. Untuk Matematika Fase B, contoh CSV awal memuat bilangan cacah sampai 10.000 dan nilai tempat. Perubahan keputusan tahun 2026 yang ditemukan hanya menyentuh Capaian Pembelajaran Pendidikan Agama dan Budi Pekerti, mata pelajaran yang saat ini belum ada di katalog Misi Nusantara.

## Alur kelola materi

- `/admin/materi` hanya dapat dibuka oleh Superadmin, Admin, atau Operator bank soal.
- Operator dapat mengimpor XLSX, CSV, atau TSV hingga 100 pos per batch. Impor divalidasi di server lalu disimpan sebagai draf. Tahap Terapkan harus memuat `activity` berisi pertanyaan, opsi, `correct_option_id`, penjelasan, dan petunjuk.
- Impor memakai `request_id` idempoten. Retry dengan ID dan isi identik mengembalikan hasil yang sama; ID dengan isi lain ditolak.
- Hanya Admin dan Superadmin yang dapat menerbitkan atau menarik pos.
- Pos hanya dapat diterbitkan bila pos sebelumnya pada kelas dan mapel yang sama telah terbit. Pos terbit berikutnya harus ditarik lebih dulu sebelum pos sebelumnya ditarik.
- `public/panduan-impor-materi.csv` berisi contoh Pos 1 Kelas 4 Matematika. Editor perlu memeriksa dan menyesuaikan materinya dengan rujukan editorial sebelum dipakai.

## Privasi dan akses

Tabel materi dan progres tidak memiliki hak akses langsung untuk `authenticated`. Siswa membaca isi materi melalui RPC yang memeriksa `auth.uid()` dan hanya mengembalikan isi pos yang sudah terbuka. Progres siswa disimpan dengan pemilik sesi dari `auth.uid()`. Kredensial service role tidak dipakai untuk membaca, memulai, atau menyimpan progres belajar.

## Skema dan RPC

- `learning_posts`: materi, tujuan belajar, urutan pos, tahapan, rujukan, dan status publikasi.
- `learning_post_progress`: tahap tersimpan dan waktu selesai per siswa per pos.
- `learning_post_import_batches`: kunci idempotensi impor.
- `get_learning_catalog`, `get_learning_path`, `get_learning_post`, `save_learning_post_progress`: jalur dan progres siswa.
- `get_learning_post_import_reference`, `get_learning_posts_admin`, `import_learning_post_batch`, `set_learning_post_publication`: pengelolaan editorial yang memeriksa role di database.

## Batas implementasi saat ini

Peta dapat menampilkan semua pilihan kelas dan mapel yang sah. Jalur yang belum memiliki materi terbit menampilkan status persiapan, bukan materi contoh otomatis atau jumlah pos fiktif. Cakupan materi setiap kelas dan mata pelajaran bertambah melalui kurasi dan impor editorial; satu contoh CSV tidak berarti seluruh katalog telah terisi. Latihan soal tetap menjadi pengalaman terpisah dan belum dibatasi otomatis ke tujuan belajar pos yang baru selesai.
