# Telaah Pedagogis Konten Pos Sabang

**Tanggal telaah:** 31 Desember 2026  
**Cakupan:** 5 butir Sabang yang dipakai ulang pada kelas 4â€“9 (30 entri bank).  
**Dasar:** Kerangka Pendidikan Misi Nusantara v2; pemeriksaan fakta terhadap rujukan yang ditautkan pada tiap butir.

## Putusan pembelajaran

Fakta inti soal Sabang didukung rujukan yang dicatat. Versi lokal sekarang memberi prompt berbeda tiap jenjang dan pengecoh yang lebih masuk akal untuk fungsi titik kilometer nol, jalur pelayaran, dan kegiatan snorkeling/menyelam. Kelas 4-6 mengenali serta menghubungkan informasi; kelas 7-9 membaca konteks lokasi dan menguji kesimpulan. ID jawaban benar dipertahankan.

## Telaah per butir

| Fokus | Ketepatan isi | Nilai belajar dan perbaikan yang diperlukan |
|---|---|---|
| Provinsi Sabang | Sabang berada di Provinsi Aceh; jawaban didukung halaman Pelabuhan Sabang di Indonesia Travel. | Prompt kini meningkat dari mengenali provinsi ke membedakan label administratif dari lokasi fisik pulau. Peta administrasi akan membuat tugas kelas awal lebih konkret. |
| Pulau tempat Sabang berada | Kota Sabang berada di Pulau Weh, didukung halaman yang sama. | Prompt kini bergerak dari menyebut nama pulau ke memperbaiki label peta. Distraktor lain adalah pulau-pulau Indonesia yang lebih masuk akal daripada pilihan ekstrem. |
| Tugu Kilometer Nol | Indonesia Travel menyebut monumen itu sebagai penanda titik paling barat wilayah nasional. | Pengecoh kini memakai empat arah ekstrem Indonesia. Prompt kelas 5?9 mengaitkan penanda Sabang dengan posisi Merauke dan pembacaan peta. |
| Posisi dekat Selat Malaka | Halaman Pulau Weh menyebut pulau berada dekat pintu masuk Selat Malaka. | Klaim lama tentang koneksi langsung ke Laut Cina Selatan telah dihapus. Prompt kini meminta siswa menghubungkan letak Pulau Weh dengan jalur perairan; opsi lain berupa selat dan perairan Indonesia yang lebih masuk akal. |
| Pulau Rubiah | Indonesia Travel mendukung kegiatan snorkeling/menyelam serta pengamatan terumbu karang dan ikan. | Prompt menyebut snorkeling/menyelam secara eksplisit, sehingga hanya daya tarik bawah laut yang menjawab konteks. Pengecoh berupa trekking, situs sejarah, dan pemandangan pantai/perbukitan. |

## Masalah lintas jenjang

1. **Progresi kelas sudah diterapkan pada prompt, tetapi belum sepenuhnya pada stimulus.** Prompt berbeda di kelas 4-9; belum ada peta visual atau data yang ditampilkan bersama soal.
2. **Angka difficulty belum tervalidasi.** Nilai difficulty 1-5 masih mengikuti urutan butir. Soal kelima tidak otomatis menjadi tantangan tingkat 5; labelnya perlu dikalibrasi setelah opsi dan hasil uji siswa dikaji.
3. **Distraktor Sabang sudah diperbaiki pada tiga fokus yang sebelumnya ekstrem.** Pilihan titik arah, jalur perairan, dan daya tarik wisata kini lebih dekat secara geografis/kontekstual. Butir provinsi dan pulau tetap memakai pilihan wilayah yang sudah masuk akal.
4. **Sebagian pembahasan masih ringkas.** Penjelasan kini menghubungkan lokasi dengan provinsi, arah, pelayaran, dan lingkungan; tugas membaca peta dengan stimulus visual masih belum tersedia.
5. **Objective per kelas belum diuji pada siswa.** Prompt sekarang lebih bervariasi, tetapi belum ada data performa untuk menilai apakah tuntutannya cukup mengukur objective tiap kelas.

## Perbaikan yang sudah diterapkan

- Bank lokal kini memakai prompt berbeda untuk lima butir di setiap kelas 4â€“9. Tuntutan bergerak dari identifikasi (kelas 4), menghubungkan informasi (kelas 5â€“6), membaca bukti lokasi (kelas 7â€“8), hingga mengevaluasi pernyataan/konteks (kelas 9).
- Pembahasan dan petunjuk Sabang menjelaskan relasi pulau/provinsi, titik barat, kedekatan Selat Malaka, dan daya tarik bawah laut. Pengecoh pada butir Kilometer Nol, Selat Malaka, dan Rubiah diperbarui; ID jawaban benar tetap.
- Klaim â€œSelat ini menghubungkan Samudra Hindia dan Laut Cina Selatanâ€ sudah dihapus. Pembahasan kini hanya menyatakan bahwa Pulau Weh dekat pintu masuk Selat Malaka dan bahwa kesimpulan harus tetap mengikuti informasi lokasi itu.
- Migration `20261231130000_sabang_grade_progression.sql` memperbarui 30 prompt. Migration `20261231140000_sabang_plausible_distractors.sql` memperbarui 18 set opsi dan enam prompt Rubiah; kunci tidak berubah. Tes kontrak membandingkan prompt, opsi, dan ID kunci terhadap sumber bank.

## Perbaikan lanjutan

- Tingkat difficulty 1-5 masih mengikuti urutan butir dan perlu dikalibrasi dengan uji siswa. Beberapa distraktor baru juga perlu diuji agar tidak menimbulkan lebih dari satu jawaban yang dianggap benar.
- Beberapa prompt kelas 4â€“6 belum memakai visual peta dalam stimulus. Soal tetap dapat dimainkan tanpa gambar, tetapi peta sederhana akan memperkuat literasi spasial.
- Kedua migration lokal belum dijalankan pada PostgreSQL karena runtime integrasi belum tersedia. Soal aktif Supabase belum berubah sampai migration diterapkan pada lingkungan yang sesuai.

## Sumber fakta yang diperiksa

- [Pelabuhan Sabang â€” Indonesia Travel](https://www.indonesia.travel/id/id/cruise/ports/sabang-aceh): Sabang, Aceh, Pulau Weh.
- [Monumen Kilometer Nol â€” Indonesia Travel](https://www.indonesia.travel/sg/en/cruise/ports/sabang-aceh): fungsi sebagai penanda titik paling barat wilayah nasional.
- [Pulau Weh â€” Indonesia Travel](https://www.indonesia.travel/sa/en/destination/sumatra/aceh/weh-island): letak di jalur masuk Selat Malaka dan lokasi menyelam sekitar Rubiah.
- [Pulau Rubiah â€” Indonesia Travel](https://www.indonesia.travel/gb/en/destination/sumatra/aceh/pulau-rubiah): snorkeling/menyelam, terumbu karang, dan biota bawah laut.

## Batas pemeriksaan

Telaah ini adalah evaluasi konten dan desain pembelajaran yang dilakukan dalam sesi ini. Pemeriksaan sumber membantu mengecek klaim fakta; tes lokal memastikan konsistensi prompt, opsi, dan ID kunci pada source/migration. Uji hasil belajar siswa dan eksekusi PostgreSQL tetap terpisah dari pemeriksaan tersebut.

