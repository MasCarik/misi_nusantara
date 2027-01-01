# Pusat Import Bank Soal

## Akses dan peran

- **Superadmin**: akun email terverifikasi `jrjoehero@gmail.com`; dapat menambah/mengubah/mencabut akses Admin dan Operator.
- **Admin bank soal**: dapat mengimpor, meninjau, menerbitkan, dan menarik soal ke draf.
- **Operator impor**: dapat mengimpor serta membaca antrean editorial; tidak dapat menerbitkan.
- Siswa dan akun lain tidak dapat membaca antrean draf, kunci, atau pembahasan melalui database.

Superadmin memberi akses kepada akun yang sudah terdaftar dan emailnya sudah terverifikasi. Pengiriman undangan email belum dilakukan oleh panel.

## Alur impor

1. Dari **Profil → Kelola bank soal dan impor berkas**, buka Import Center.
2. Unduh templat CSV atau gunakan XLSX/CSV/TSV dengan kolom yang ditentukan.
3. Pilih berkas. Baris diperiksa terhadap tujuan pembelajaran, kelas, mata pelajaran, opsi, kunci, petunjuk, dan pembahasan.
4. Perbaiki semua kesalahan yang ditampilkan lalu unggah ulang.
5. Tekan **Impor sebagai draf**. Seluruh batch disimpan dalam satu transaksi. Retry request dengan payload sama tidak membuat duplikasi.
6. Admin memeriksa isi, kunci, dan pembahasan di antrean, lalu menerbitkan butir yang layak.

Antrean menampilkan 50 soal per halaman agar tetap ringan saat bank tumbuh. Daftar tujuan pembelajaran di panel menampilkan kode, kelas, mata pelajaran, dan uraian TP yang tersedia.

Import Center membaca sheet pertama XLSX, maksimal 500 soal dan 8 MB per berkas. Data tidak disimpan di object storage; setelah validasi, konten ditulis ke tabel bank soal.

## Kolom

| Kolom | Wajib | Isi |
| --- | --- | --- |
| `id` | Tidak | ID unik huruf kecil/angka/tanda hubung. Jika kosong, database membuat ID dari request impor dan nomor baris. |
| `objective_code` | Ya | Kode TP yang tersedia di daftar Import Center. |
| `subject_id` | Ya | ID mapel sesuai daftar TP, misalnya `matematika`, `bahasa-indonesia`, atau `ipas`. |
| `grade_level` | Ya | Kelas 4–9. Harus sama dengan kelas TP. |
| `difficulty` | Ya | Tingkat kesulitan 1–5. |
| `question_type` | Ya | `multiple_choice`, `true_false`, atau `short_answer`. |
| `prompt` | Ya | Pertanyaan yang jelas dan sesuai tujuan pembelajaran. |
| `options_json` | Ya | Array JSON `[{"id":"a","text":"Pilihan"},...]`. Untuk isian gunakan `[]`. |
| `correct_option_id` | Ya untuk pilihan | ID opsi benar, misalnya `b`. Kosongkan untuk isian. |
| `accepted_answers_json` | Ya | Array JSON jawaban isian, misalnya `["26 m","26 meter"]`; gunakan `[]` untuk pilihan. |
| `explanation` | Ya | Penjelasan konsep dan alasan jawaban, minimal 20 karakter. |
| `hint` | Ya | Petunjuk singkat tanpa langsung membocorkan jawaban. |
| `source_reference` | Tidak | Judul/tautan sumber faktual atau edisi buku. |
| `context_ref` | Tidak | ID konteks yang formatnya huruf kecil dan tanda hubung. |

Kode TP, mapel, dan kelas divalidasi kembali oleh database. Kunci, pembahasan, petunjuk, dan rujukan disimpan terpisah dari tabel soal yang dibaca siswa. Umpan balik belajar baru diberikan sesudah sesi ditutup.
