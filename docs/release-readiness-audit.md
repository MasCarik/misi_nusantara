# Audit kesiapan promosi sekolah

Tanggal audit: 29 Desember 2026  
Ruang lingkup: pemeriksaan kode, migrasi, tes otomatis, dan build lokal pada commit yang sedang diperiksa.

## Keputusan

**Belum siap dipromosikan secara luas ke sekolah.** Fondasi aplikasi sudah layak untuk pilot tertutup yang didampingi orang dewasa, dengan persetujuan sekolah dan wali ditangani di luar aplikasi. Dua penghalang utama untuk peluncuran sekolah adalah verifikasi persetujuan wali dan ketiadaan alat kerja guru/sekolah untuk membuat serta mengelola kelas.

Ini merupakan audit kesiapan produk dan teknik, bukan sertifikasi hukum, audit keamanan penetrasi, atau validasi kurikulum oleh ahli mata pelajaran.

## Yang diperiksa dan hasilnya

| Area | Bukti | Hasil |
| --- | --- | --- |
| Build dan kualitas kode | `npm run lint`, `npm test`, `npm run build` | Lulus; 34 berkas tes dan 437 tes lulus. Build memberi peringatan konfigurasi worker Turbopack/Node, tetapi selesai. |
| Dependensi produksi | `npm audit --omit=dev` | 0 kerentanan dilaporkan oleh audit npm pada waktu pemeriksaan. Ini tidak menggantikan pengujian keamanan aplikasi. |
| Bank soal | Tes mutu, kunci, pembahasan, cakupan jenjang, kategori, dan struktur sesi di `src/lib/game/bank` | Pemeriksaan otomatis tersedia dan lulus. Pemeriksaan tersebut tidak membuktikan akurasi pedagogis semua soal; tinjauan ahli dan sampling tiap mapel/jenjang masih diperlukan. |
| Akun dan privasi anak | `src/lib/privacy`, tindakan profil, migrasi consent dan ekspor/penghapusan | Mekanisme pencatatan persetujuan, pembatasan keputusan consent, ekspor, dan penghapusan tersedia. Persetujuan wali belum diverifikasi secara independen. |
| Penggunaan oleh sekolah | Dasbor, keanggotaan organisasi, formulir kode kelas, migrasi kode gabung | Siswa dapat bergabung menggunakan kode. Tidak ditemukan antarmuka guru untuk membuat kelas, menerbitkan kode, mengelola daftar siswa, atau melihat laporan kelas. |
| Aksesibilitas dan alur nyata | Unit/integration tests lokal | Tidak ditemukan suite E2E browser atau pemeriksaan otomatis aksesibilitas. Audit ini belum menguji seluruh alur dengan keyboard, pembaca layar, perangkat kecil, dan koneksi lambat. |
| Operasional rilis | GitHub Actions menjalankan lint, typecheck, tes dan build | CI tersedia. Pemantauan error, prosedur respons insiden, dan runbook dukungan sekolah belum diverifikasi. |

## Penghalang sebelum promosi luas

### P0 — Persetujuan dan perlindungan data anak

Tindakan `grantConsentAction` menerima email wali lalu memanggil RPC dari sesi pemilik akun anak. Komentarnya sendiri menyatakan bahwa tindakan tersebut **tidak membuktikan wali sungguh menyetujui** karena belum ada verifikasi email. Jadi status “granted” bukan bukti persetujuan wali yang terverifikasi.

UU PDP menyebut data anak sebagai Data Pribadi yang bersifat spesifik dan mensyaratkan persetujuan orang tua dan/atau wali untuk pemrosesannya. PP 17/2025 mengatur tata kelola sistem elektronik dalam pelindungan anak. Minta penasihat hukum/privacy officer menilai alur, dasar pemrosesan, pemberitahuan privasi anak dan wali, retensi, serta peran sekolah sebelum membuka pendaftaran luas. [UU 27/2022, Pasal 25](https://peraturan.bpk.go.id/Download/224884/UU_Nomor_27_Tahun_2022.pdf#page=13) · [PP 17/2025 di JDIH Komdigi](https://jdih.komdigi.go.id/produk_hukum/view/id/965/t/peraturan%2Bpemerintah%2Bnomor%2B17%2Btahun%2B2025)

**Syarat tutup:** persetujuan wali diverifikasi oleh pihak wali (misalnya tautan/verifikasi yang aman atau alur sekolah yang disetujui), pencabutan consent menghentikan pemrosesan sesuai kebijakan yang telah ditinjau, serta ada pemberitahuan privasi yang mudah dipahami anak dan wali. Jangan menyebut consent saat ini “terverifikasi”.

### P1 — Alat kerja guru dan sekolah

Dasbor siswa punya keanggotaan dan gabung kelas lewat kode, tetapi tidak ditemukan UI guru/sekolah untuk membuat organisasi/kelas, menerbitkan kode, mengelola siswa, atau melihat progres kelas. Ini membuat onboarding dan pengawasan pilot bergantung pada proses manual di luar produk.

**Syarat tutup:** sediakan alur admin sekolah/guru dengan otorisasi server-side, pengelolaan kode kelas yang dapat dicabut, daftar siswa minimum yang diperlukan, laporan yang sesuai peran, dan dokumentasi penghapusan/keluar kelas. Uji kebijakan RLS pada database remote sebelum memberi data siswa nyata.

### P1 — Kebijakan dan kesiapan operasional

Di repositori ditemukan ekspor dan penghapusan akun, tetapi audit belum menemukan halaman publik kebijakan privasi/syarat penggunaan, kontak dukungan sekolah, perjanjian pemrosesan data sekolah, jadwal retensi, atau runbook insiden yang telah disetujui. Hal ini perlu dipastikan sebelum sekolah menyerahkan data siswa.

**Syarat tutup:** terbitkan dokumen yang disetujui untuk wali dan sekolah; tunjukkan kontak dukungan; tetapkan retensi, prosedur hak subjek data, respons kebocoran, backup/pemulihan, dan tanggung jawab sekolah vs penyelenggara.

## Perbaikan lanjutan yang disarankan

1. Lakukan review ahli terhadap sampel representatif dan seluruh soal berisiko tinggi (perhitungan, fakta kesehatan/olahraga, budaya/sejarah), termasuk kunci dan pembahasan. Tes otomatis menangkap banyak kesalahan struktur, tetapi bukan pengganti validasi mata pelajaran.
2. Tambahkan E2E browser untuk daftar/masuk, pemulihan sesi, pemilihan kelas, mulai/selesai misi, penyimpanan progres, unggah avatar, ekspor, dan penghapusan akun.
3. Uji kontras, fokus keyboard, label pembaca layar, zoom 200%, ukuran layar ponsel, dan keadaan loading/error. Pastikan seluruh navigasi dan kuis dapat digunakan tanpa mouse.
4. Tinjau CSP yang masih memakai `unsafe-inline`, pembatasan percobaan login/kode kelas, pengamanan upload avatar, dan semua kebijakan RLS pada project Supabase produksi. `npm audit` tidak memeriksa hal-hal ini.
5. Hapus atau perbarui dokumen penilaian arsitektur lama yang masih menyatakan gameplay, bank soal, gabung kelas, tes, dan Git tidak tersedia.

## Kriteria go/no-go untuk sekolah

- **Pilot tertutup:** dapat dipertimbangkan setelah pihak sekolah dan wali menyetujui prosedur tertulis, akun siswa dibatasi, serta dukungan dan penghapusan data siap.
- **Promosi/peluncuran luas:** **NO-GO** sampai P0 persetujuan wali selesai ditinjau dan diverifikasi, P1 pengelolaan sekolah tersedia atau proses alternatif formal disetujui, dan dokumen privasi/operasional disahkan.

