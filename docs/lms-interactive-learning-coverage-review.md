# Audit Alat Interaktif LMS Misi Nusantara

Tanggal: 1 Januari 2027
Ruang lingkup: titik pemasangan alat pada Pos Materi, cakupan lab aktif di working tree, dan peluang peningkatan yang mendukung pemahaman.

## Temuan utama

Kerangka Pos sudah menyediakan tempat yang tepat untuk alat belajar: `jelajahi` untuk mengamati model, `nalar` untuk mengolah petunjuk, `terapkan` untuk mencoba konsep pada soal baru, dan `refleksikan` untuk menjelaskan strategi. Renderer `LearningPostReader` sudah mendukung `lab`, `cards`, dan `activity` per tahap.

Papan coret sebelumnya hanya berada di dalam aktivitas penerapan dan tertutup di bagian “Buka papan coret”. Petualang yang sedang menata alasan pada tahap Nalar belum memiliki akses yang jelas. Sekarang papan coret juga tersedia secara opsional pada tahap Nalar. Aktivitas penerapan tetap memiliki papan coret yang sama. Coretan bersifat sementara di perangkat, tidak diberi skor, dan tidak menjadi evidence mastery.

Dokumen cakupan LMS mencatat 433 Pos pada 54 jalur kelas–mapel. Sepuluh tipe lab sudah didukung aplikasi, tetapi migration yang mendefinisikan konfigurasi saat ini berisi 15 pemasangan lab: empat lab awal, satu lab geometri ruang, empat lab mapel, dan enam model pecahan. Itu sekitar 3,5% dari 433 Pos jika seluruh migration tersebut sudah diterapkan. Angka 15 berasal dari konfigurasi migration lokal; jumlah di produksi perlu dicocokkan dengan katalog Supabase setelah migration terakhir dipastikan terpasang.

## Peta kemampuan yang ada

| Tahap Pos | Kemampuan sekarang | Peran belajar yang paling sesuai |
| --- | --- | --- |
| Temukan | Konten pemantik | Mengangkat pertanyaan, dugaan, atau fenomena sebelum konsep dijelaskan. |
| Pahami | Teks penjelasan dan kartu belajar opsional | Mengenalkan istilah, contoh kerja, dan cek ingatan singkat. |
| Jelajahi | Lab interaktif dan kartu belajar | Mengubah satu-dua variabel lalu mengamati pola atau akibatnya. |
| Nalar | Konten penalaran; sekarang ada papan coret opsional | Membandingkan bukti, menggambar model, membuat tabel, atau menulis langkah. |
| Terapkan | Pilihan, pengurutan, atau pengelompokan yang diperiksa server | Menggunakan konsep dalam contoh baru dan membaca umpan balik. |
| Refleksikan | Jurnal lokal di perangkat | Menyebutkan apa yang dipahami, strategi yang membantu, dan bagian yang masih perlu dilatih. |

Tipe lab yang sudah memiliki renderer: nilai tempat, siklus air, neraca persamaan, pemeriksaan sumber, kubus/balok 3D, luas dan keliling, Pythagoras, grafik fungsi kuadrat, rangkaian listrik konseptual, dan model pecahan.

Konfigurasi pada migration lokal saat ini ditempatkan pada Pos berikut:

| Kelas dan mapel | Pos/topik | Interaksi |
| --- | --- | --- |
| 4 Matematika | Bilangan cacah | Blok nilai tempat |
| 4 Matematika | Bangun datar | Petak luas dan keliling |
| 4 Matematika | Pecahan; pecahan operasi | Pecahan senilai; tambah-kurang pecahan |
| 5 Matematika | Pecahan (2 Pos); desimal | Perbandingan pecahan; konversi pecahan-desimal; pecahan-desimal-persen |
| 6 Matematika | Bangun ruang | Kubus/balok 3D yang dapat diputar dan diubah ukurannya |
| 7 Matematika | Bilangan bulat negatif | Model operasi pecahan bertanda |
| 7 Matematika | Aljabar dasar | Neraca persamaan |
| 8 Matematika | Teorema Pythagoras | Segitiga siku-siku dan sisi miring |
| 9 Matematika | Fungsi kuadrat | Grafik parabola dan koefisien |
| 9 IPA | Listrik | Rangkaian seri ideal dan Hukum Ohm |
| 4 IPAS | Siklus air | Hubungan antartahap siklus |
| 9 Bahasa Indonesia | Literasi digital | Pemeriksaan jejak sumber dan klaim |

Jumlah per topik adalah 15 pemasangan lab (beberapa baris di atas memuat lebih dari satu Pos). Sebaran ini berat di Matematika dan belum seimbang untuk Bahasa, IPS, Pancasila, Seni, PJOK, maupun Informatika. Itu menunjukkan peluang kerja yang paling nyata: tambah interaksi pada tujuan yang memang terbantu oleh manipulasi, sumber, urutan, atau pembuatan artefak; jangan menambah animasi hanya untuk menghias Pos.

Admin materi dapat memasang `lab`, `cards`, dan aktivitas melalui format impor Pos. Bentuk konfigurasi serta validasinya berada di `src/lib/learning-path/types.ts`, validator migration LMS, dan `src/components/admin/LearningPostImportCenter.tsx`. Penambahan tipe lab baru memerlukan renderer, tipe data, validasi database, contoh materi, dan pemeriksaan aksesibilitas; menaruh konfigurasi JSON saja belum cukup.

## Titik pengembangan paling bernilai

| Prioritas | Materi yang cocok | Widget atau lab yang disarankan | Bukti pemahaman yang dituju |
| --- | --- | --- | --- |
| 1 | Pecahan, desimal, persen, rasio | Garis bilangan ganda dan model bagian-utuh yang bisa diubah; tantangan KPK/FPB dengan daftar kelipatan yang dapat dibandingkan | Petualang menjelaskan mengapa representasi atau penyebut tertentu membantu perbandingan. |
| 1 | Data dan statistika | Pembuat diagram dari tabel kecil dengan kontrol skala dan label | Petualang menemukan bagaimana pilihan skala mengubah pembacaan dan menulis kesimpulan sesuai data. |
| 1 | Sains | Model gaya-gerak, rantai makanan, energi, atau perubahan wujud dengan satu variabel per percobaan | Petualang membuat prediksi, mengubah variabel, lalu menjelaskan pengamatan. |
| 2 | IPS dan geografi | Peta berlapis dengan legenda, skala, jarak, dan urutan rute/waktu | Petualang memakai legenda atau sumber peta untuk mendukung lokasi dan hubungan wilayah. |
| 2 | Bahasa Indonesia, Inggris, dan bahasa daerah | Penyusun paragraf, penanda bukti dalam teks, dan pengurut gagasan dengan umpan balik alasan | Petualang menunjukkan kalimat atau petunjuk yang mendukung interpretasi, bukan menebak label. |
| 2 | Pendidikan Pancasila | Matriks pilihan–dampak–pihak terdampak untuk membandingkan keputusan kewargaan | Petualang menimbang alasan dan dampak; sistem tidak memberi skor moral atau karakter. |
| 3 | Seni dan budaya | Kanvas pola, irama, atau komposisi sederhana dengan tombol dengar/ulang bila audio tersedia | Petualang membuat variasi lalu menjelaskan unsur yang diubah. |
| 3 | PJOK | Pengurut pemanasan, keputusan keselamatan, dan pengukur intensitas ringan yang tidak mendorong aktivitas berisiko | Petualang memilih urutan aman dan menjelaskan alasan sesuai konteks. |

Prioritas ini adalah rancangan interaksi, bukan klaim bahwa seluruh ATP sekolah sudah dipetakan. Konteks bahasa, budaya, praktik sains, seni, dan kesehatan tetap perlu menyesuaikan sumber serta kondisi sekolah.

## Aturan desain agar alat mencerdaskan

1. Satu alat melayani satu tujuan belajar yang tertulis pada Pos dan memakai contoh sesuai jenjang.
2. Alur idealnya meminta dugaan, memberi kontrol yang bermakna, memperlihatkan perubahan, lalu meminta alasan. Animasi tanpa keputusan atau pengamatan tidak dihitung sebagai lab.
3. Papan coret dan refleksi tidak dinilai otomatis. Lab boleh memberi umpan balik konseptual, tetapi tidak menambah mastery hanya karena tombol ditekan.
4. Soal penerapan harus berbeda dari contoh yang baru dipelajari. Kunci dan penjelasan tetap hanya dibuka setelah jawaban dikirim.
5. Kontrol perlu bekerja dengan sentuhan dan keyboard, menjelaskan nilai/satuan, memiliki state kosong dan reset, serta tidak bergantung pada warna saja.
6. Data tulisan/coretan anak perlu dijelaskan dengan terus terang. Papan coret dan jurnal saat ini tetap lokal dan tidak dikirim ke server.

## Pekerjaan yang dilakukan pada audit ini

- Menambahkan papan coret opsional pada tahap Nalar agar bisa dipakai sebelum tantangan penerapan.
- Memperjelas bahwa coretan membantu memahami materi, tidak dinilai, dan tidak disimpan ke akun.
- Tidak mengubah schema, migration, evidence mastery, atau aturan penyelesaian Pos.

## Sumber kode

- `src/components/learning/LearningPostReader.tsx` — pemasangan alat per tahap.
- `src/components/learning/ExplorationLab.tsx` dan `src/components/learning/InteractiveSubjectLabs.tsx` — renderer lab.
- `src/components/learning/LearningActivityWidget.tsx` — cek penerapan dan papan coret yang tersedia di dalamnya.
- `src/components/learning/LearningWhiteboard.tsx` — coretan sentuh/mouse/stylus.
- `src/components/learning/StudyCards.tsx` dan `src/components/learning/ReflectionJournal.tsx` — retrieval practice dan refleksi.
- `src/lib/learning-path/types.ts` — bentuk data yang diterima renderer.
- `src/components/admin/LearningPostImportCenter.tsx` — jalur impor konten Pos.
- `docs/lms-curriculum-coverage-audit.md` — cakupan 433 Pos dan batas kurikulum.
