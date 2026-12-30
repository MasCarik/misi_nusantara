# Kerangka Pendidikan Misi Nusantara v2

## 1. Struktur belajar

### Domain dan kompetensi

Domain belajar produk:

- Literasi
- Numerasi
- Sains
- Sejarah dan budaya
- Geografi
- Logika dan penalaran
- Kreativitas dan pemecahan masalah

Setiap kompetensi memiliki id stabil, pernyataan kemampuan yang dapat diamati, rentang kelas, mapel, topik, prasyarat bila ada, dan indikator keberhasilan. `learning_objectives` yang ada menjadi fondasi awal. Pemetaan harus menghindari duplikasi hanya karena label UI mapel berbeda.

### Hasil belajar

Hasil ditulis memakai perilaku terukur, misalnya “membandingkan dua sumber dan menyebut bukti yang mendukung kesimpulan”, bukan “memahami sejarah”. Untuk setiap butir/misi, simpan relasi ke kompetensi dan jenis bukti yang diharapkan. Hasil belajar tidak dinilai dari poin permainan.

## 2. Siklus pengalaman

| Tahap | Pertanyaan desain | Contoh bukti belajar |
| --- | --- | --- |
| Temukan | Apa fenomena/masalah yang ingin dipahami? | Pertanyaan awal atau prediksi. |
| Pahami | Konsep apa yang diperlukan? | Penjelasan ringkas atau cek prasyarat. |
| Jelajahi | Informasi apa yang perlu diamati/dikumpulkan? | Catatan pengamatan, petunjuk, data, sumber. |
| Nalar | Bagaimana bukti menjelaskan pola/keputusan? | Alasan, klasifikasi, urutan, perbandingan. |
| Terapkan | Dapatkah konsep digunakan dalam situasi lain? | Solusi atau keputusan pada konteks baru. |
| Refleksikan | Apa yang berubah dalam pemahaman/strategi? | Refleksi singkat tanpa skor moral. |

Tahap adalah alat desain. Misi boleh memilih tahap yang relevan dan tidak wajib menampilkan enam layar berurutan.

## 3. Dua jalur usia

| Elemen | SD/MI kelas 4–6 | SMP/MTs kelas 7–9 |
| --- | --- | --- |
| Konteks | Dekat, konkret, terlihat, dan terkait pengalaman sekitar. | Lebih abstrak, lintas-konsep, dan memakai sumber/bukti. |
| Bimbingan | Contoh, petunjuk bertahap, visual, serta satu keputusan pada satu waktu. | Petunjuk lebih jarang, ruang memilih strategi, dan argumen mandiri. |
| Tantangan | Progresi kecil dari mengenali ke menjelaskan/menerapkan. | Analisis, evaluasi sumber, hubungan sebab-akibat, transfer konsep. |
| Bahasa | Instruksi langsung dengan istilah yang dikenalkan bertahap. | Istilah bidang dengan penjelasan dan tuntutan alasan yang lebih tinggi. |
| Asesmen | Tugas singkat, konkret, dan berulang dengan variasi representasi. | Beberapa langkah, multi-sumber, atau masalah terbuka dengan rubrik. |

## 4. Asesmen dan mastery

### Metode

Registry aktivitas harus menyatakan input dan outputnya sendiri. Metode yang direncanakan mencakup pilihan ganda, benar/salah, jawaban singkat, drag-and-drop, sequencing, pengenalan pola, simulasi interaktif, serta proyek/karya. Kunci jawaban tidak boleh dibundel ke klien. Metode terbuka membutuhkan rubrik dan review yang sesuai; jangan memaksanya menjadi kunci pilihan ganda.

### State

| State | Arti |
| --- | --- |
| `NOT_STARTED` | Belum ada bukti asesmen untuk kompetensi ini. |
| `LEARNING` | Bukti mulai ada tetapi belum mencapai jumlah/variasi minimum untuk interpretasi stabil. |
| `DEVELOPING` | Bukti minimum tersedia, tetapi kriteria `PROFICIENT` belum terpenuhi. |
| `PROFICIENT` | Bukti berulang lintas sesi/tingkat menunjukkan ketepatan dan variasi yang memenuhi kriteria. |
| `ADVANCED` | Bukti kuat, konsisten, lintas beberapa tingkat, dan menunjukkan penerapan lebih tinggi. |

**Kriteria operasional Phase 2 (pilot, bukan standar kurikulum yang telah divalidasi pakar):**

- Satu evidence adalah satu jawaban unik untuk satu soal dalam sesi yang selesai. Jawaban dari sesi terbuka tidak dihitung.
- `LEARNING`: 1–3 evidence valid.
- `DEVELOPING`: minimal 4 evidence dan belum memenuhi kriteria berikutnya.
- `PROFICIENT`: minimal 6 evidence, minimal 2 sesi selesai, minimal 2 tingkat kesulitan, dan akurasi minimal 75%.
- `ADVANCED`: minimal 10 evidence, minimal 3 sesi selesai, minimal 3 tingkat kesulitan, dan akurasi minimal 90%.

Kriteria harus divalidasi guru/pakar sebelum digunakan sebagai klaim rapor formal atau promosi sekolah. Ambang yang lebih tinggi diperiksa dulu. XP, koin, streak, dan jumlah misi tidak masuk perhitungan.

### Rekomendasi remedial

Rekomendasi hanya menyebut kompetensi yang memiliki bukti dan dapat diarahkan ke latihan dengan objektif yang sama serta tingkat yang sesuai. Jangan memberi label negatif kepada siswa. Bukti kosong/error ditampilkan sebagai “belum ada data”/“data belum tersedia”, bukan `NOT_STARTED`.

## 5. Konteks dan karakter

Konteks sejarah, budaya, lingkungan, kesehatan, dan kehidupan sosial perlu sumber rujukan dan reviewer sesuai bidang. Siswa dapat diajak mempertimbangkan dampak pada sesama/lingkungan, berbagi pengetahuan, serta refleksi diri. Sistem tidak memberi angka atau ranking untuk iman, moral, empati, atau “kebaikan”. Habit challenge opsional, tanpa hukuman, tekanan streak, atau surveillance berlebih.

## 6. Penjaminan mutu konten

Untuk setiap konten, simpan asal/sumber, tanggal review, reviewer, usia/kelas, objective, kunci/rubrik, pembahasan, serta catatan sensitivitas budaya jika relevan. Tes otomatis memeriksa struktur, cakupan, kunci, pilihan, dan konsistensi. Review manusia memeriksa fakta, penalaran, bahasa, kesesuaian usia, bias, dan keunikan pembahasan.

