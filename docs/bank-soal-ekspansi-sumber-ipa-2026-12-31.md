# Ekspansi Bank Soal IPA Berbasis Rujukan

## Sasaran

Setiap mata pelajaran aktif memiliki sekurangnya 120 soal secara total di bank Misi Nusantara. Pada pemeriksaan sebelum ekspansi, IPA menjadi satu-satunya mapel di bawah ambang itu: 60 soal. Karena itu ditambahkan 60 soal IPA, masing-masing 20 untuk kelas 7, 8, dan 9. Jumlah agregat IPA menjadi 120.

Angka agregat ini tidak berarti setiap kelas sudah memiliki 120 soal. Pos ekspedisi dihitung sesuai mapel dan jenjangnya; soal pos tidak dimasukkan ke pool umum kelas lain.

## Rujukan yang ditelusuri

- BSKAP, Capaian Pembelajaran IPA Fase D: <https://kurikulum.kemdikbud.go.id/file/cp/dasmen/14.%20CP%20IPA.pdf>
- OpenStax, perpindahan kalor: <https://openstax.org/books/physics/pages/11-2-heat-specific-heat-and-heat-transfer>
- OpenStax, fotosintesis: <https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis> dan <https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules>
- OpenStax, rangkaian listrik: <https://openstax.org/books/physics/pages/19-section-summary> dan <https://openstax.org/books/physics/pages/19-3-parallel-circuits>

Rujukan dipakai untuk memeriksa ruang lingkup kompetensi dan konsep. Soal, skenario, pilihan jawaban, serta pembahasan ditulis untuk Misi Nusantara dan tidak menyalin butir latihan dari situs.

## Cara menjaga mutu

- Setiap soal memiliki satu kunci, empat pilihan unik, petunjuk, dan pembahasan konseptual.
- Soal memakai situasi pengamatan dan keputusan sederhana selain mengingat istilah, termasuk variabel percobaan, interpretasi hasil, dan perhitungan langsung.
- Kelas 7 berfokus pada suhu dan kalor; kelas 8 pada fotosintesis; kelas 9 pada rangkaian listrik. Ketiganya mengikuti objective IPA yang tersedia pada bank.
- Seluruh 60 soal baru telah melalui pemeriksaan editorial di sesi ini dan berstatus `editor_checked`. Status tersebut mencatat pemeriksaan editor tanpa mengarang identitas atau pengesahan reviewer manusia.
- Migration lokal diuji dua kali pada PostgreSQL embedded PGlite untuk memastikan insert soal dan kunci idempoten serta 20 soal per kelas memiliki kunci.

## Stok setelah ekspansi

| Mapel | Soal tersedia |
|---|---:|
| Bahasa Daerah | 120 |
| Bahasa Indonesia | 126 |
| Bahasa Inggris | 130 |
| IPA | 120 |
| IPAS | 420 |
| IPS | 420 |
| Matematika | 2.400 |
| Pendidikan Pancasila | 124 |
| PJOK | 565 |
| Seni dan Budaya | 120 |

Total bank: 4.545 soal, termasuk soal ekspedisi yang dihitung pada mapel terkait. Ekspansi ini menambah 60 soal IPA; stok IPA sebelumnya 60.

Test bank sekarang menjaga agar tidak ada mapel aktif yang turun di bawah ambang agregat 120.

## Hasil penyuntingan lanjutan

- Soal perbandingan kalor jenis diperjelas agar membandingkan dua cairan berbeda; versi sebelumnya menyebut dua sampel air tetapi menarik kesimpulan bahwa kalor jenisnya berbeda.
- Desain percobaan fotosintesis diperjelas dengan faktor yang dikendalikan. Pengamatan gelembung tidak lagi menyebut gas sebagai oksigen sebelum identifikasi.
- Status `editor_checked` menandai soal yang sudah diperiksa untuk kejelasan konteks, satu jawaban terbaik, kesesuaian objective, dan alasan jawaban.

## Batas verifikasi

Pemeriksaan editor dan tes struktur/kunci lulus. Tes otomatis tidak menggantikan uji pemahaman siswa; status `editor_checked` juga tidak mengaku sebagai attestation reviewer manusia.
