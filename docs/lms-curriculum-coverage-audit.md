# Audit Cakupan Pembelajaran Kelas 4–9

Tanggal audit: 1 Januari 2027  
Ruang lingkup: jalur LMS untuk seluruh kelas dan mata pelajaran yang saat ini ditawarkan Misi Nusantara.

## Kesimpulan

Angka **105** yang sebelumnya terlihat adalah jumlah tujuan LMS non-ekspedisi yang telah didaftarkan pada katalog lama. Angka itu bukan jumlah resmi tujuan nasional dan bukan bukti seluruh CP kelas 4–9 selesai. CP nasional ditetapkan per fase; pembagian materi ke tiap kelas adalah scope-and-sequence produk atau ATP yang disusun satuan pendidikan.

Produksi sekarang berisi **433 pos pada 54 jalur kelas–mapel**. Tiap jalur yang ditawarkan memiliki sedikitnya delapan pos; jalur IPS kelas 9 memiliki sembilan. Hitungan ini menutup jalur awal yang kosong atau terlalu pendek, tetapi **tidak menyatakan semua elemen CP nasional, semua ATP sekolah, semua cabang seni, atau semua bahasa daerah telah tercakup**. Cakupan penuh Pendidikan Agama dan Budi Pekerti juga belum ada.

Production berisi 210 pos setelah perluasan inti sebelumnya. Migration `20270101185000` sampai `20270101191000` telah diterapkan dan menambahkan 223 pos; `20270101192000` telah memperbaiki alur nalar tanpa mengubah jumlah pos. Hasil dihitung kembali langsung dari database produksi setelah penerapan.

## Jumlah pos menurut kelas

| Kelas | Matematika | B. Indonesia | B. Inggris | IPAS / IPA / IPS | Pancasila | Daerah | Seni | PJOK | Informatika | Total |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 8 | 8 | 8 | IPAS 8 | 8 | 8 | 8 | 8 | – | **64** |
| 5 | 8 | 8 | 8 | IPAS 8 | 8 | 8 | 8 | 8 | – | **64** |
| 6 | 8 | 8 | 8 | IPAS 8 | 8 | 8 | 8 | 8 | – | **64** |
| 7 | 8 | 8 | 8 | IPA 8, IPS 8 | 8 | 8 | 8 | 8 | 8 | **80** |
| 8 | 8 | 8 | 8 | IPA 8, IPS 8 | 8 | 8 | 8 | 8 | 8 | **80** |
| 9 | 8 | 8 | 8 | IPA 8, IPS 9 | 8 | 8 | 8 | 8 | 8 | **81** |
| **Total** | **48** | **48** | **48** | **73** | **48** | **48** | **48** | **48** | **24** | **433** |

Jumlah mapel aktif berbeda menurut fase. IPAS dipakai pada kelas 4–6; IPA dan IPS menjadi jalur terpisah pada kelas 7–9. Informatika ditawarkan pada kelas 7–9.

## Penambahan pada working tree

| Migration | Isi | Pos baru |
|---|---|---:|
| `20270101185000_lms_culture_movement_expansion_1.sql` | Bahasa Daerah, Seni dan Budaya, PJOK | 42 |
| `20270101186000_lms_math_path_expansion_1.sql` | Matematika kelas 5–9 | 15 |
| `20270101187000_lms_science_social_path_expansion_1.sql` | IPAS, IPA, IPS | 37 |
| `20270101188000_lms_language_path_expansion_2.sql` | Bahasa Indonesia, Bahasa Inggris | 33 |
| `20270101189000_lms_civics_local_language_expansion_2.sql` | Pendidikan Pancasila, Bahasa Daerah | 48 |
| `20270101190000_lms_arts_movement_expansion_2.sql` | Seni dan Budaya, PJOK | 42 |
| `20270101191000_lms_informatika_path_expansion_2.sql` | Informatika kelas 7–9 | 6 |
| **Jumlah** |  | **223** |

`20270101192000_lms_reasoning_stage_repair.sql` memperbaiki tahap Nalar pada 105 pos perluasan inti, Pancasila/bahasa, dan Informatika yang telah ada. Petunjuk berpikir kini terpisah dari pembahasan jawaban yang muncul setelah siswa menjawab. Ini juga menghilangkan pengungkapan kunci sebelum tantangan pada materi yang sebelumnya mengulang pertanyaan yang sama.

## Cakupan dan batas tiap mapel

| Mapel | Arah materi yang sudah diperluas | Batas yang tetap perlu dijaga |
|---|---|---|
| Matematika | Bilangan, pecahan/desimal, pengukuran, rasio, data, geometri, persamaan, peluang, dan pemodelan. | Materi bertahap mengikuti cakupan fase, tetapi daftar delapan pos per kelas bukan seluruh latihan atau ATP matematika sekolah. Bank soal tetap terpisah dan lebih besar. |
| Bahasa Indonesia | Gagasan utama, ringkasan, sumber, paragraf, tokoh dan bukti cerita, sudut pandang, revisi, sintesis, dan argumen. | Keterampilan menyimak, berdiskusi, presentasi, sastra, dan menulis memerlukan tugas terbuka serta praktik, bukan hanya pilihan ganda. |
| Bahasa Inggris | Informasi teks pendek, urutan instruksi, rutinitas, perbandingan, arah, pengumuman, sebab-akibat, narasi, permintaan formal, dan pemeriksaan sumber. | Jalur ini adalah fondasi tertulis. Mendengarkan dan berbicara harus disertai audio, interaksi, serta umpan balik penggunaan bahasa yang belum disediakan pada seluruh pos. |
| IPAS / IPA / IPS | Inkuiri dasar, lingkungan, energi dan tubuh; sains lintas fisika/kimia/biologi; peta, sumber, ekonomi, penduduk, sejarah dan keberlanjutan. | Praktikum sains dan kerja lapangan IPS tidak dapat digantikan oleh bacaan atau soal pilihan ganda. Guru perlu menghubungkan pos dengan pengamatan nyata. |
| Pendidikan Pancasila | Aturan, hak dan tanggung jawab, musyawarah, keberagaman, konstitusi, layanan publik, partisipasi, dan penilaian kebijakan. | Pengetahuan kewargaan perlu dipadukan dengan dialog dan tindakan partisipatif di lingkungan siswa. |
| Bahasa Daerah | Menyimak, konteks, ungkapan, tulisan, variasi, tradisi lisan, sumber, dokumentasi, dan perubahan bahasa. | Contoh bahasa serta pedoman **wajib disesuaikan dengan bahasa/daerah sekolah**. Jalur generik tidak dapat mewakili semua bahasa daerah; kosakata atau aksara khusus memerlukan varian lokal. |
| Seni dan Budaya | Mengamati unsur karya, pola, bunyi, ruang, pertunjukan, komposisi, kritik berbukti, adaptasi dan atribusi. | Cabang seni yang dipilih sekolah berbeda. Pos teks tidak menggantikan penciptaan karya, latihan, apresiasi langsung, atau penilaian proses. |
| PJOK | Keseimbangan, gerak, permainan, pemanasan, hidrasi, strategi, pemulihan, keselamatan, bukti kesehatan, dan inklusi. | Aktivitas fisik perlu menyesuaikan kemampuan dan lingkungan. Pos ini tidak menggantikan praktik terawasi atau nasihat tenaga kesehatan. |
| Informatika | Pemikiran komputasional, pemodelan, algoritma, data, jaringan, debugging, keamanan, privasi, dan evaluasi solusi. | Jalur produk diturunkan dari CP Fase D. Proyek praktik masih perlu memberi ruang membuat, menguji, dan menjelaskan artefak siswa. |

## Pemeriksaan kualitas yang dijalankan

Pengujian PostgreSQL lokal memakai PGlite untuk migration dan validasi RLS yang ada. Gelombang ini memeriksa jumlah tiap batch, distribusi kelas–mapel, enam tahap setiap pos, empat opsi, kecocokan kunci dengan opsi, referensi CP, dan idempotensi migration. Pengujian tambahan memastikan petunjuk Nalar tidak sama dengan umpan balik jawaban sebelum siswa mengirim jawaban. Query produksi mengonfirmasi 433 pos, 54 rute, minimal delapan pos tiap rute, dan nol pembahasan yang bocor pada tahap Nalar yang diperbaiki.

Tes tersebut membuktikan konsistensi struktur data dan penerapan migration pada database uji. Tes **tidak** membuktikan sendiri bahwa setiap uraian faktual cocok dengan seluruh buku ajar daerah, mutu praktik terbuka, atau kesesuaian lokal semua sekolah. Karena itu, laporan ini membedakan “jalur produk terisi” dari “seluruh kurikulum nasional selesai”.

## Kriteria dan sumber

- Setiap jalur mapel yang ditawarkan pada kelasnya terisi dan urutannya tidak mempunyai lubang.
- Tiap pos memiliki gagasan fokus, contoh, tantangan, petunjuk, umpan balik, dan sumber kurikulum.
- Kesulitan dan konteks meningkat menurut fase; kegiatan yang memerlukan praktik diberi batas keselamatan dan tidak dipaksakan menjadi hafalan.
- Bahasa daerah dan praktik seni/PJOK disesuaikan dengan konteks sekolah.
- Mata pelajaran agama dan cakupan lokal yang belum disusun disebut sebagai pekerjaan tersisa, bukan dihitung sebagai lengkap.

Rujukan utama adalah [Keputusan Kepala BSKAP Nomor 046/H/KR/2025 tentang Capaian Pembelajaran](https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf). Dokumen tersebut menetapkan CP per fase, sehingga pemetaan kelas pada Misi Nusantara merupakan rancangan jalur produk, bukan ATP resmi tunggal untuk semua sekolah.
