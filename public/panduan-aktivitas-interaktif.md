# Contoh aktivitas materi interaktif

Aktivitas adalah latihan formatif untuk menerapkan satu tujuan belajar. Kunci tidak dikirim ke siswa sebelum jawaban diperiksa. Penjelasan muncul sesudah benar; petunjuk muncul sesudah percobaan yang keliru.

## Susun urutan

Gunakan saat siswa perlu melakukan langkah, membandingkan nilai tempat, menyusun kronologi, atau menjelaskan proses. Daftar `items` harus disajikan dalam susunan awal yang berbeda dari jawaban benar.

```json
{
  "type": "sequence",
  "question": "Susun langkah membandingkan dua bilangan dari awal sampai dapat disimpulkan.",
  "items": [
    { "id": "temukan", "text": "Jika digitnya sama, lanjut ke posisi di sebelah kanan." },
    { "id": "putuskan", "text": "Bilangan dengan digit lebih besar pada posisi itu adalah bilangan yang lebih besar." },
    { "id": "mulai", "text": "Mulai membandingkan dari digit paling kiri." },
    { "id": "bandingkan", "text": "Bandingkan digit pada posisi yang sedang diperiksa." }
  ],
  "correct_order": ["mulai", "bandingkan", "temukan", "putuskan"],
  "hint": "Periksa nilai tempat terbesar lebih dahulu.",
  "explanation": "Mulai dari posisi paling kiri. Jika nilainya sama, pindah satu posisi ke kanan. Digit berbeda pertama menentukan bilangan yang lebih besar."
}
```

## Kelompokkan contoh

Gunakan saat siswa perlu mengelompokkan ciri, bukti, jenis sumber, atau contoh konsep. Setiap contoh harus punya satu kelompok yang jelas; jika kategori bertumpang tindih, ubah pertanyaannya atau pilih jenis aktivitas lain.

```json
{
  "type": "categorize",
  "question": "Kelompokkan nilai angka berdasarkan posisi angka pada 6.418.",
  "items": [
    { "id": "delapan", "text": "Angka 8 bernilai 8 satuan." },
    { "id": "enam", "text": "Angka 6 bernilai 6.000." },
    { "id": "empat", "text": "Angka 4 bernilai 400." },
    { "id": "satu", "text": "Angka 1 bernilai 10." }
  ],
  "categories": [
    { "id": "ribuan", "label": "Nilai ribuan" },
    { "id": "ratusan", "label": "Nilai ratusan" },
    { "id": "puluhan", "label": "Nilai puluhan" },
    { "id": "satuan", "label": "Nilai satuan" }
  ],
  "correct_assignments": {
    "enam": "ribuan",
    "empat": "ratusan",
    "satu": "puluhan",
    "delapan": "satuan"
  },
  "hint": "Lihat posisi setiap angka dari kanan: satuan, puluhan, ratusan, lalu ribuan.",
  "explanation": "Pada 6.418, angka 6 menempati ribuan, 4 ratusan, 1 puluhan, dan 8 satuan. Nilai tempat ditentukan oleh posisi, bukan besar digit saja."
}
```

Tambahkan `question`, `hint`, dan `explanation` sesuai kontrak aktivitas pada tahap `terapkan`. Semua isi tetap memerlukan pemeriksaan kurikulum dan fakta sebelum diterbitkan.

## Simulator bangun ruang 3D

Pasang lab pada tahap `jelajahi` untuk menghubungkan visualisasi dengan tujuan belajar. Nilai awal balok berikut menghasilkan 216 cm³; dimensi hanya menerima bilangan bulat 1–12 cm. Untuk kubus, ketiga dimensi awal harus sama.

```json
{
  "key": "jelajahi",
  "title": "Putar, ukur, lalu susun lapisan",
  "content": "Ubah ukuran balok dan amati banyak kubus satuan pada alas serta jumlah lapisannya.",
  "lab": {
    "type": "solid_geometry",
    "title": "Laboratorium balok dan kubus 3D",
    "initial_shape": "cuboid",
    "length_cm": 8,
    "width_cm": 9,
    "height_cm": 3
  }
}
```

Model dapat diputar manual atau otomatis, berpindah antara kubus dan balok, lalu mengubah dimensi. Kontrol lapisan menunjukkan bahwa volume merupakan banyak kubus satuan pada alas dikalikan jumlah lapisan. Lab adalah representasi untuk belajar, bukan pengukuran benda nyata dan bukan nilai kompetensi.
