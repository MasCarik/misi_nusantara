# Jalur Belajar Misi Nusantara

## Pengalaman siswa

Setiap pasangan **kelas Ã— mata pelajaran** adalah jalur tersendiri. Materi diterbitkan sebagai Pos 1, Pos 2, dan seterusnya. Siswa dapat mengulang pos yang sudah selesai; pos berikutnya baru terbuka setelah pos sebelumnya dituntaskan. Pos terkunci tetap terlihat di peta jalur agar siswa tahu rute belajarnya.

Setiap pos memakai alur yang dekat dengan arah pendidikan Misi Nusantara:

1. **Temukan** petunjuk atau pertanyaan awal.
2. **Pahami** gagasan inti lewat penjelasan langsung.
3. **Jelajahi** contoh atau representasi lain.
4. **Nalar** dengan membandingkan alasan atau memeriksa klaim.
5. **Terapkan** gagasan pada situasi baru.
6. **Refleksikan** strategi dan pemahaman.

Materi boleh memakai 4â€“6 tahap, tetap berurutan, dan wajib memiliki tahap Pahami dan Terapkan. Tahap dapat memuat kartu belajar berpasangan: siswa mencoba menjawab pertanyaan pemantik sebelum membuka inti gagasan. Laboratorium mini memberi kendali langsung pada model numerasi, sains, aljabar, pemeriksaan sumber, atau geometri 3D. Simulator volume menunjukkan hubungan ukuran alas, lapisan kubus satuan, dan isi bangun. Lab bersifat eksplorasi dan tidak menyamar sebagai pengukuran dunia nyata. Tahap Terapkan mendukung pilihan jawaban, menyusun urutan, dan mengelompokkan contoh. Jenis tugas dipilih sesuai tujuan; tidak semua materi perlu memakai permainan yang sama. Jawaban dan pembahasan disimpan di server; siswa mendapat petunjuk saat keliru dan penjelasan setelah benar. Pos baru dapat dituntaskan setelah cek penerapan dijawab benar. Aktivitas ini tidak memberi XP, koin, nilai mastery, atau bukti kompetensi.

Interaksi disesuaikan dengan jenjang. Untuk kelas 4â€“6, gunakan konteks konkret, instruksi singkat, dua sampai empat langkah, petunjuk kecil, dan satu keputusan pada satu waktu. Untuk kelas 7â€“9, gunakan hubungan antarkonsep, bukti, perbandingan alasan, atau pemeriksaan klaim; kurangi petunjuk dan minta siswa menjelaskan strategi. Jawaban terbuka dan proyek belum otomatis dinilai.

## Kurasi kurikulum

Setiap pos terikat ke kode tujuan belajar yang sudah ada di `learning_objectives`. Saat impor, kelas dan mata pelajaran harus cocok dengan tujuan itu. Editor harus memastikan isi sesuai materi kelasnya dan menulis rujukan editorial yang dapat diperiksa. Dokumen kurikulum nasional yang digunakan sebagai acuan terkini dalam jalur ini adalah Keputusan Kepala BSKAP Nomor 046/H/KR/2025; dokumen tersebut menggantikan keputusan 032/H/KR/2024. Untuk Matematika Fase B, contoh CSV awal memuat bilangan cacah sampai 10.000 dan nilai tempat. Perubahan keputusan tahun 2026 yang ditemukan hanya menyentuh Capaian Pembelajaran Pendidikan Agama dan Budi Pekerti, mata pelajaran yang saat ini belum ada di katalog Misi Nusantara.

## Alur kelola materi

- `/admin/materi` hanya dapat dibuka oleh Superadmin, Admin, atau Operator bank soal.
- Operator dapat mengimpor XLSX, CSV, atau TSV hingga 100 pos per batch. Impor divalidasi di server lalu disimpan sebagai draf. `activity` mendukung `choice` (opsi dan `correct_option_id`), `sequence` (item dan `correct_order`), atau `categorize` (item, kategori, dan `correct_assignments`). Setiap aktivitas memerlukan pertanyaan, penjelasan, dan petunjuk. `cards` berisi 1â€“4 pasangan `prompt`/`reveal` per tahap dan bukan asesmen. `lab` mendukung model nilai tempat, siklus air, neraca persamaan, pemeriksaan sumber digital, dan simulator volume kubus/balok 3D.
- Pada aktivitas `sequence`, susunan awal `items` harus berbeda dari `correct_order`; server menolak materi yang langsung menampilkan urutan benar. Siswa dapat menyusun ulang dengan tombol aksesibel. Aktivitas `categorize` meminta kelompok untuk setiap contoh. Contoh payload lengkap ada di `docs/lms-interactive-activity-examples.md`.
- Impor memakai `request_id` idempoten. Retry dengan ID dan isi identik mengembalikan hasil yang sama; ID dengan isi lain ditolak.
- Hanya Admin dan Superadmin yang dapat menerbitkan atau menarik pos.
- Pos hanya dapat diterbitkan bila pos sebelumnya pada kelas dan mapel yang sama telah terbit. Pos terbit berikutnya harus ditarik lebih dulu sebelum pos sebelumnya ditarik.
- `public/panduan-impor-materi.csv` berisi contoh format Pos 2 Matematika kelas 4, setelah Pos 1 pembuka. Salin lalu ubah ID dan urutannya ketika membuat pos baru.
- Migration `20270101140000_lms_exploration_labs_and_starter_lessons.sql` menerbitkan empat pos contoh lintas kelas 4, 7, dan 9 untuk memperlihatkan alur, simulator, dan tingkat penalaran yang berbeda. Pos tersebut hanya dibuat jika rute kelas/mapel terkait belum memiliki Pos 1 dan akun editor terverifikasi tersedia.
- Migration `20270101150000_lms_animated_solid_geometry_lab.sql` menambahkan simulator volume 3D dan Pos 1 Matematika kelas 6 yang terikat ke tujuan `mtk-6-bangun-ruang`.

## Privasi dan akses

Tabel materi dan progres tidak memiliki hak akses langsung untuk `authenticated`. Siswa membaca isi materi melalui RPC yang memeriksa `auth.uid()` dan hanya mengembalikan isi pos yang sudah terbuka. Progres siswa disimpan dengan pemilik sesi dari `auth.uid()`. Kredensial service role tidak dipakai untuk membaca, memulai, atau menyimpan progres belajar.

## Skema dan RPC

- `learning_posts`: materi, tujuan belajar, urutan pos, tahapan, rujukan, dan status publikasi.
- `learning_post_progress`: tahap tersimpan dan waktu selesai per siswa per pos.
- `learning_post_activity_attempts`: satu respons formatif terakhir per siswa per pos, termasuk payload aktivitas; tabel tetap tertutup dari akses langsung siswa.
- `learning_post_import_batches`: kunci idempotensi impor.
- `get_learning_catalog`, `get_learning_path`, `get_learning_post`, `save_learning_post_progress`: jalur dan progres siswa.
- `get_learning_post_import_reference`, `get_learning_posts_admin`, `import_learning_post_batch`, `set_learning_post_publication`: pengelolaan editorial yang memeriksa role di database.

## Batas implementasi saat ini

Peta dapat menampilkan semua pilihan kelas dan mapel yang sah. Jalur yang belum memiliki materi terbit menampilkan status persiapan, bukan materi contoh otomatis atau jumlah pos fiktif. Cakupan materi setiap kelas dan mata pelajaran bertambah melalui kurasi dan impor editorial; satu contoh CSV tidak berarti seluruh katalog telah terisi. Jawaban aktivitas interaktif dinilai benar/salah oleh server untuk keperluan melanjutkan pos, tetapi belum menghasilkan rekam penguasaan kompetensi. Latihan soal tetap menjadi pengalaman terpisah dan belum dibatasi otomatis ke tujuan belajar pos yang baru selesai.

## Laboratorium interaktif lintas materi

Migration `20270101160000_lms_interactive_subject_labs.sql` adds validated configurations and curriculum-linked lessons for grade 4 area/perimeter, grade 8 Pythagorean theorem, grade 9 quadratic functions, and grade 9 ideal series circuits. Each model exposes a small set of controls and updates its diagram and calculation together. The circuit is explicitly labeled as a conceptual ideal model, not an instruction for building a real circuit. These labs support exploration; the lesson explanation and application check remain the learning sequence.

## Pengisian jalur untuk seluruh tujuan aktif

Migration `20270101170000_lms_curriculum_objective_lessons.sql` mengisi seluruh 105 tujuan belajar non-ekspedisi yang aktif pada katalog LMS, tersebar pada 51 kombinasi kelas dan mata pelajaran. Sebanyak 103 pos menggunakan soal bank yang cocok dengan tujuan. Dua pos Matematika yang belum memiliki tujuan di databaseâ€”faktorisasi prima kelas 7 dan transformasi geometri kelas 9â€”mendaftarkan tujuannya ke topik kelas yang sudah ada, lalu menyajikan contoh hitung serta latihan pilihan ganda yang lengkap. Tujuan ekspedisi tetap berada di jalur ekspedisi, bukan digandakan sebagai pos LMS. Dengan demikian, â€œlengkapâ€ di sini berarti seluruh katalog tujuan LMS non-ekspedisi yang aktif pada proyek telah memiliki materi, bukan klaim bahwa satu susunan ini mencakup semua ATP lokal sekolah.

Generator `scripts/generate-lms-curriculum-completion-migration.ts` membuat setiap pos dari tujuan yang sama: dua contoh berurutan memakai prompt serta pembahasan masing-masing, dan cek penerapan memakai soal, pilihan, kunci, petunjuk, serta pembahasan yang dipasangkan dari satu entri bank. Contoh dipilih tanpa pengulangan ID; bahasa daerah memakai satu keluarga ragam bahasa per pos. Migration memvalidasi tujuan, kelas, mapel, dan tahapan sebelum menerbitkan materi, melewati tujuan yang sudah memiliki pos terbit, dan aman dijalankan ulang.

| Kelas | Kombinasi kelasâ€“mapel aktif | Pos tujuan yang tercakup |
| --- | ---: | ---: |
| 4 | 8 | 21 |
| 5 | 8 | 14 |
| 6 | 8 | 16 |
| 7 | 10 | 25 |
| 8 | 10 | 23 |
| 9 | 10 | 24 |

Jumlah mapel aktif berbeda per fase: IPAS untuk kelas 4â€“6 dan IPA/IPS untuk kelas 7â€“9. Informatika ditambahkan sebagai jalur Fase D pada kelas 7â€“9. Enam tujuan ekspedisi tidak dihitung sebagai pos LMS karena sudah memiliki jalur belajar tersendiri.

## Informatika Fase D

Migration `20270101181000_lms_informatika_fase_d.sql` menambahkan 18 pos Informatika: enam pos pada masing-masing kelas 7, 8, dan 9. Urutannya bergerak dari dekomposisi, algoritma, dan data menuju pemrograman, pengujian, pemodelan, keamanan, etika, serta proyek digital. Tuntutan per kelas adalah rancangan Misi Nusantara yang diturunkan dari CP Fase D, bukan ATP nasional yang ditetapkan untuk satu kelas tertentu. CP menyatakan fondasi Informatika Fase Aâ€“C terintegrasi dengan mata pelajaran lain dan menetapkan CP Informatika tersendiri mulai Fase D.

Migration `20270101182000_seed_informatika_question_bank.sql` menambah 126 soal Informatika (42 per kelas 7â€“9), masing-masing terhubung ke tujuan materi, berkunci, memiliki petunjuk dan pembahasan, serta tersebar pada lima label kesulitan. Ini membuat jalur materi dapat dilanjutkan ke latihan mapel yang sama. Stok tersebut adalah fondasi awal; belum memenuhi target bank soal 400 per mapel per kelas.

Perluasan inti dan seluruh jalur yang sedang dikerjakan menargetkan 433 pos pada 54 kombinasi kelas–mapel yang ditawarkan: setidaknya delapan pos per jalur, dengan sembilan pos IPS kelas 9. Tujuh migration baru `20270101185000` sampai `20270101191000` menambah total 223 pos di atas katalog produksi 210; `20270101192000` memisahkan petunjuk bernalar dari umpan balik jawaban pada 105 pos perluasan yang sudah ada. Angka 433 menggambarkan jalur produk yang terisi, bukan klaim bahwa semua CP, ATP sekolah, bahasa daerah, cabang seni, atau pembelajaran agama telah dituntaskan. Rincian dan batas cakupan ada di `docs/lms-curriculum-coverage-audit.md`.

Migration LMS awal dan perluasan sampai `20270101184000_lms_language_civics_expansion_1.sql` sudah diterapkan di Supabase produksi dan membentuk 210 pos. Migration `20270101185000_lms_culture_movement_expansion_1.sql`, `20270101186000_lms_math_path_expansion_1.sql`, `20270101187000_lms_science_social_path_expansion_1.sql`, `20270101188000_lms_language_path_expansion_2.sql`, `20270101189000_lms_civics_local_language_expansion_2.sql`, `20270101190000_lms_arts_movement_expansion_2.sql`, `20270101191000_lms_informatika_path_expansion_2.sql`, dan `20270101192000_lms_reasoning_stage_repair.sql` telah diuji di PGlite; penerapan production menunggu proses rilis. Audit cakupan membedakan tes struktur dan migration dari validitas kurikulum penuh.