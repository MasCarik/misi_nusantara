# Audit Cakupan Pembelajaran Kelas 4–9

Tanggal audit: 1 Januari 2027  
Ruang lingkup: jalur LMS Misi Nusantara yang aktif di working tree dan katalog mata pelajaran aplikasi.

## Kesimpulan

Angka 105 adalah jumlah tujuan LMS non-ekspedisi yang sudah terdaftar dan masing-masing memiliki pos terbit. Angka itu **bukan** jumlah resmi tujuan belajar nasional dan **belum membuktikan seluruh materi kelas 4–9 sudah tercakup**. CP nasional ditetapkan per fase, sedangkan urutan dan pembagian per kelas harus disusun sebagai scope-and-sequence produk atau ATP satuan pendidikan.

Kurikulum LMS memakai Fase B untuk kelas 4, Fase C untuk kelas 5–6, dan Fase D untuk kelas 7–9. Karena satu fase mencakup beberapa kelas, kelengkapan harus diperiksa pada dua tingkat: seluruh elemen/ruang lingkup CP muncul di sepanjang fase, dan urutan per kelas memiliki prasyarat serta peningkatan tuntutan yang masuk akal.

## Cakupan LMS saat ini

Angka produksi yang sudah diterapkan berjumlah 123 pos: baseline 105 ditambah 18 pos Informatika kelas 7–9. Migration perluasan inti 51 pos masih berada di working tree dan belum diterapkan. Tabel menunjukkan cakupan setelah migration itu dijalankan, bukan angka produksi saat ini.

| Kelas | Matematika | B. Indonesia | B. Inggris | IPAS / IPA / IPS | Pancasila | Daerah | Seni | PJOK | Informatika | Jumlah pos |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 8 | 7 | 3 | IPAS 4 | 1 | 1 | 1 | 3 | – | 28 |
| 5 | 3 | 5 | 3 | IPAS 4 | 1 | 1 | 1 | 3 | – | 21 |
| 6 | 5 | 5 | 3 | IPAS 4 | 1 | 1 | 1 | 3 | – | 23 |
| 7 | 6 | 5 | 4 | IPA 4, IPS 4 | 1 | 1 | 1 | 3 | 6 | 35 |
| 8 | 5 | 5 | 3 | IPA 4, IPS 4 | 1 | 1 | 1 | 3 | 6 | 33 |
| 9 | 6 | 5 | 3 | IPA 4, IPS 4 | 1 | 1 | 1 | 3 | 6 | 34 |
| **Total** | **33** | **32** | **19** | **36** | **6** | **6** | **6** | **18** | **18** | **174** |

Migration `20270101183000_lms_core_path_expansion_1.sql` menambah 51 pos pada 21 jalur Matematika, Bahasa Inggris, IPAS, IPA, dan IPS. Rancangan katalog setelah gelombang ini berjumlah 174 pos pada 54 kombinasi kelas–mapel. Angka itu tetap **belum berarti materi kelas 4–9 lengkap**: enam jalur masih hanya memiliki satu pos, jalur lain masih tipis, dan cakupan tiap domain CP belum seluruhnya diturunkan menjadi urutan belajar yang memadai. Jumlah pos tidak dipakai sendirian sebagai ukuran kelengkapan.

## Pemeriksaan per mata pelajaran

| Mata pelajaran | Elemen/ruang lingkup yang harus ditampung jalur | Temuan awal |
|---|---|---|
| Matematika | Bilangan, aljabar, pengukuran, geometri, analisis data dan peluang, disertai penalaran/pemecahan masalah | Gelombang inti menambah dua pos tiap kelas, termasuk data, sudut, skala, aljabar, grafik, volume, kesebangunan, dan peluang. Total menjadi 3–8 per kelas; jalur belum mencakup seluruh elemen dan prasyarat secara konsisten. |
| Bahasa Indonesia | Menyimak; membaca dan memirsa; berbicara dan mempresentasikan; menulis; bahasa, sastra, dan bernalar | Kelas 4–9 punya 5–7 pos. Perlu audit isi agar kemampuan reseptif dan produktif benar-benar sama-sama mendapat jalur, bukan hanya soal membaca pilihan ganda. |
| Bahasa Inggris | Menyimak–berbicara; membaca–memirsa; menulis–mempresentasikan, berkembang dari konteks keseharian | Dua pos ditambahkan per kelas. Total menjadi 3–4; aktivitas membaca singkat belum mencakup cukup praktik menyimak, berbicara, dan menulis. |
| IPAS kelas 4–6 | Keterampilan inkuiri serta konsep alam dan sosial yang terintegrasi | Tiga pos ditambahkan tiap kelas sehingga total empat. Ini memperluas ekosistem, bahan, energi, Bumi, tubuh, listrik, lingkungan, dan Bulan; domain sosial dan keterampilan proses masih perlu diperluas. |
| IPA kelas 7–9 | Pemahaman sains dan keterampilan proses/inkuiri lintas fisika, kimia, biologi, serta bumi dan antariksa | Tiga pos ditambahkan tiap kelas sehingga total empat. Topik mencakup klasifikasi/materi/gaya; organ/energi/ekosistem; pewarisan/gelombang/bioteknologi. Praktik inkuiri dan beberapa domain masih kurang. |
| IPS kelas 7–9 | Keruangan/geografi, sejarah, kehidupan sosial, ekonomi, dan keterampilan membaca bukti | Tiga pos ditambahkan tiap kelas sehingga total empat. Peta/sumber/sebab-akibat/perdagangan/data penduduk ditambahkan; cakupan sejarah, sosial, ekonomi, dan geografi belum menjadi jalur penuh. |
| Pendidikan Pancasila | Pancasila, UUD NRI 1945, Bhinneka Tunggal Ika, dan NKRI | Hanya 1 pos per kelas; tema lintas elemen belum lengkap. |
| Bahasa Daerah | Kompetensi bahasa/sastra berdasarkan bahasa dan kebijakan daerah | Hanya 1 pos per kelas. Bank saat ini memuat contoh beberapa ragam bahasa, jadi tidak boleh mengklaim satu jalur universal untuk semua daerah. |
| Seni dan Budaya | Apresiasi, kreasi, refleksi, dan dampak pada cabang seni yang dipilih satuan pendidikan | Hanya 1 pos per kelas. Jalur perlu menjelaskan cakupan cabang seni dan tidak menyamakan semua cabang menjadi hafalan fakta. |
| PJOK | Gerak dan permainan, kebugaran, aktivitas ritmik/senam, kesehatan, keselamatan, dan keputusan aktivitas aman | Tiga pos per kelas adalah awal; perlu dipastikan semua elemen fase dan praktik aman terwakili. Materi aplikasi tetap konseptual, bukan pengganti instruksi praktik guru. |

## Kesenjangan katalog yang memengaruhi klaim “lengkap”

1. **Informatika kelas 7–9 baru mulai tercakup.** Migration `20270101181000_lms_informatika_fase_d.sql` menambah enam pos per kelas untuk berpikir komputasional, data, sistem, jaringan, keamanan/etika, dan proses rekayasa. Ini adalah urutan inti produk turunan CP Fase D, belum klaim seluruh kemungkinan ATP atau proyek Informatika.
   Jalur itu disertai 126 soal awal (42 per kelas) di migration `20270101182000_seed_informatika_question_bank.sql`; jumlah ini belum mencapai sasaran produk 400 soal per mapel per kelas.
2. **Pendidikan Agama dan Budi Pekerti belum ada.** CP memiliki jalur berbeda menurut agama/kepercayaan. Keputusan 020 Tahun 2026 hanya mengubah CP agama dan budi pekerti. Satu konten generik lintas agama tidak layak dibuat; setiap jalur harus menjaga ajaran, istilah, dan sumber tradisinya.
3. **Muatan lokal tidak seragam secara nasional.** Cakupan Bahasa Daerah perlu memiliki penanda bahasa/daerah yang jelas. Sampai pilihan wilayah tersedia, materi yang ada harus menyatakan ragam yang digunakan pada tiap pos.

## Definisi selesai untuk rilis jalur inti

Jalur inti tidak dinyatakan selesai hanya karena seluruh tujuan yang kebetulan ada di database sudah memiliki pos. Kriteria yang digunakan untuk pekerjaan lanjut:

- Setiap kelas 4–9 dan setiap mapel yang ditawarkan memiliki urutan pos terbit tanpa lubang.
- Setiap elemen atau domain CP mapel tercakup oleh setidaknya satu tujuan terukur yang ditautkan ke pos tertentu.
- Urutan kelas tidak mengulang satu topik dengan label berbeda; prasyarat dan peningkatan dari konkret ke abstrak terlihat.
- Setiap pos mengajarkan satu gagasan terfokus dengan penjelasan yang benar, contoh yang dikerjakan, tantangan yang menguji gagasan yang sama, pembahasan yang menunjukkan alasan, dan rujukan yang dapat ditelusuri.
- Keterampilan praktik yang tidak dapat dinilai dengan pilihan ganda diberi aktivitas/panduan yang sesuai, bukan dipaksa menjadi fakta hafalan.
- Mata pelajaran, bahasa daerah, atau varian agama yang belum dibangun disebut sebagai gap katalog dan tidak dihitung sebagai cakupan selesai.

## Sumber kurikulum

- Keputusan Kepala BSKAP Nomor 046/H/KR/2025, *Capaian Pembelajaran pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah*: https://bpmpbabel.kemendikdasmen.go.id/PPID/wp-content/uploads/2025/07/KepKaBSKAP-046_2025-ttg-CP.pdf
- BKPDM, 23 Juni 2026, *Capaian Pembelajaran Baru Telah Terbit, yang Berubah Hanya Mata Pelajaran Agama dan Budi Pekerti*: https://bkpdm.kemendikdasmen.go.id/publikasi/capaian-pembelajaran-baru-telah-terbit-yang-berubah-hanya-mata-pelajaran-agama-dan-budi-pekerti

## Catatan pemetaan

Pemetaan kelas per kelas di Misi Nusantara adalah rancangan urutan belajar produk yang diturunkan dari CP fase, bukan kutipan ATP resmi yang berlaku sama untuk semua sekolah. Sekolah dan pemerintah daerah dapat mengurutkan tujuan secara berbeda sesuai kondisi, bahasa daerah, dan kebutuhan murid.
