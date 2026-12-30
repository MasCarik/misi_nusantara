# Review Implementasi Phase 2 — Misi Nusantara

**Tanggal review:** 30 Desember 2026  
**Sumber kebenaran:** [`educational-framework-v2.md`](./educational-framework-v2.md)  
**Cakupan:** implementasi evaluator kompetensi, agregasi evidence, alur sesi/attempt, dashboard, keamanan, dan tes pada working tree saat review.

## Ringkasan keputusan

**Keputusan: NO-GO untuk menyatakan Phase 2 siap dipakai sebagai evaluasi kompetensi yang tervalidasi atau melanjutkan ke tahap rilis berikutnya.** Fondasi evaluator mengikuti sebagian besar ambang pilot dan memisahkan mastery dari XP. Namun ada risiko integritas evidence yang kritis: RPC yang dapat dipanggil pengguna tidak membuktikan bahwa soal yang direkam benar-benar disajikan pada sesi, dan sesi dapat ditutup tanpa memeriksa kelengkapan/daftar soal. Selain itu, query dasbor mengandalkan RLS yang memberi guru/admin akses ke attempt siswa, tanpa menyaring pemilik data; ini dapat mencampur progres siswa pada tampilan akun staf. `ADVANCED` hanya memakai akurasi serta jumlah sesi dan tingkat kesulitan, sehingga belum membuktikan penerapan pada konteks baru seperti yang diwajibkan definisi framework.

Quality gates saat review berhasil: **447 tes pada 35 berkas lulus, lint lulus, typecheck lulus, dan build lulus.** Hasil tersebut membuktikan pemeriksaan implementasi yang dicakup berjalan, bukan validitas pedagogis, keamanan RPC terhadap manipulasi, ataupun kecocokan dashboard untuk seluruh peran.

## Pemetaan persyaratan dan status

| Persyaratan | Status | File/fungsi aktual | Penilaian |
| --- | --- | --- | --- |
| Alur jawaban sampai evaluator dapat ditelusuri dan sumber penilaian server-side | PARTIAL | `src/components/game/GameClient.tsx`; `src/app/play/actions.ts` (`startSessionAction`, `checkAnswerAction`, `submitSessionAction`); `src/lib/game/repository.ts` (`gradeAnswer`, `recordAttempts`, `completeSession`); `src/lib/learning/progress.server.ts` | Jawaban klien dikirim ke server action, dinilai lewat RPC untuk sesi akun, disimpan, sesi ditandai selesai, lalu snapshot membaca attempt sesi selesai. Namun database tidak mengikat attempt pada manifest soal yang benar-benar diterbitkan kepada sesi. Jalur akun tamu/lokal juga tidak menjadi evidence dashboard tersimpan. |
| Definisi satu evidence unik | PARTIAL | `src/lib/learning/competency.ts` (`buildCompetencyProgress`); migration `202612230001_curriculum_gameplay.sql` (constraint attempts); migration `202612290001_progress_integrity.sql` (`record_session_attempts`) | Agregator menghapus duplikasi berdasarkan pasangan `(sessionId, questionId)`, sesuai definisi pilot. Tabel hanya memiliki keunikan `(session_id, item_index)`, sehingga soal sama bisa dimasukkan lagi dengan indeks berbeda. “Evidence unik” belum ditegakkan pada sumber data dan dedupe first-wins dapat menyembunyikan perbedaan jawaban duplikat yang dimanipulasi. |
| Hanya sesi selesai menghasilkan evidence | PARTIAL | `src/lib/learning/progress.server.ts` (`.eq("game_sessions.status", "completed")`); migration `202612290001_progress_integrity.sql` (`guard_attempt_integrity`, `complete_session`) | Query dasbor menyaring sesi `completed`; trigger menolak attempt setelah selesai dan hanya mengizinkan attempt saat sesi `in_progress`. Tetapi `complete_session` hanya mengubah status tanpa memverifikasi jumlah/identitas soal yang diwajibkan sesi. Karena RPC sesi dapat dipanggil langsung, “completed” belum cukup menjamin sesi mengikuti alur permainan yang sah. |
| Akurasi dan ambang semua state sesuai framework | PASS untuk rumus pilot; PARTIAL untuk validasi input dan data | `src/lib/learning/competency.ts` (`deriveMasteryState`, `buildCompetencyProgress`) | `NOT_STARTED` untuk total nol; 1–3 `LEARNING`; ≥4 `DEVELOPING` jika kriteria atas gagal; `PROFICIENT` ≥6 evidence, ≥2 sesi, ≥2 kesulitan, ≥75%; `ADVANCED` ≥10, ≥3 sesi, ≥3 kesulitan, ≥90%. Akurasi dihitung dari correctness attempt unik. `isCorrect` dan `subjectId` tidak divalidasi runtime; tipe TypeScript bukan validasi trust boundary. |
| Ambang lebih tinggi diperiksa lebih dahulu | PASS | `src/lib/learning/competency.ts` (`deriveMasteryState`) | `ADVANCED` diperiksa sebelum `PROFICIENT`, jadi bukti yang memenuhi keduanya mendapat state tertinggi. |
| XP, koin, streak, dan jumlah misi tidak memengaruhi mastery | PASS | `src/lib/learning/competency.ts`; `src/lib/learning/progress.server.ts`; `src/app/dashboard/page.tsx` | Input evaluator hanya evidence, sesi, kesulitan, dan akurasi. Nilai game tidak dipakai sebagai masukan mastery. Dashboard mengambil statistik game secara terpisah. |
| Data kosong, error, dan `NOT_STARTED` dibedakan | PARTIAL | `src/lib/learning/progress.server.ts` (`CompetencySnapshot`); `src/lib/learning/competency.ts`; `src/app/dashboard/page.tsx` | Snapshot memisahkan `available:false` dari hasil sukses kosong; evaluator mengembalikan daftar kosong untuk tanpa evidence. Tetapi daftar objektif tanpa evidence tidak dimuat, sehingga `NOT_STARTED` tidak dapat ditampilkan per kompetensi. Saat ini kosong ditampilkan sebagai belum ada bukti asesmen, bukan daftar status per kompetensi. |
| `ADVANCED` punya bukti penerapan lebih tinggi | FAIL | `src/lib/learning/competency.ts` (`CompetencyEvidence`, `deriveMasteryState`); `src/app/dashboard/page.tsx` (label “Mahir”) | Evidence hanya punya `isCorrect` dan `difficulty`; tidak ada metode asesmen, konteks transfer, indikator penerapan, rubrik, atau penilaian terbuka. Tiga level kesulitan tidak membuktikan penerapan pada konteks baru. Label “Mahir” berisiko mengklaim lebih dari bukti. Framework sendiri mewajibkan bukti penerapan lebih tinggi dan validasi pakar untuk klaim formal. |
| Keamanan query dan otorisasi akun siswa | FAIL | `src/lib/learning/progress.server.ts` (`fetchCompetencySnapshot`); migration `202612230001_curriculum_gameplay.sql` (`attempts_select_own`, `sessions_select_own`); `src/app/dashboard/page.tsx` | Query tidak memfilter `user_id`/pemilik sesi. Kebijakan SELECT mengizinkan `auth.uid()` **atau** `can_view_profile(user_id)`. Karena fungsi dasbor dipakai akun yang lolos `requireAuth` tanpa pembatasan role, staf yang dapat melihat profil siswa dapat memperoleh attempt siswa dan menggabungkannya menjadi satu agregat tanpa identitas siswa. RLS mencegah akses yang tidak diotorisasi oleh kebijakan, tetapi cakupan kebijakan terlalu luas untuk snapshot “akun yang sedang login”. |
| Integritas evidence terhadap soal yang benar-benar disajikan | FAIL — kritis | `src/app/play/actions.ts` (`startSessionAction`, `submitSessionAction`); migration `202612290001_progress_integrity.sql` (`grade_answer`, `record_session_attempts`, `complete_session`, `guard_attempt_integrity`) | Session config menyimpan mode/kelas/mapel/jumlah/waktu, bukan daftar soal immutable. RPC `grade_answer` menerima ID soal mana pun yang published dan cocok kelas/mapel sesi; ia tidak membuktikan ID itu bagian sesi. RPC `record_session_attempts` menerima soal/index buatan klien; trigger hanya memeriksa sesi pemilik, status, kelas/mapel, publish, lalu mengalkulasi ulang kunci. Penyerang dapat meminta penilaian untuk soal eligible yang tidak disajikan, merekam jawaban ke indeks lain, lalu menutup sesi. Penghitungan correctness dari database bagus, tetapi belum mencegah evidence sintetis. |
| Konsistensi snapshot/dashboard dengan rentang data | PARTIAL | `src/lib/learning/progress.server.ts`; `src/app/dashboard/page.tsx` | Snapshot mengambil maksimal 1.000 attempt terbaru tanpa cursor/indikator lengkap. Dashboard menyatakan jendela recent-1000, tetapi mastery dapat turun/berubah ketika evidence lama keluar dari jendela, dan potongan itu dapat memuat sebagian sesi. Belum ada tes konsistensi snapshot terhadap data lebih dari 1.000 atau perubahan pagination. |
| Tes batas dan manipulasi evidence | PARTIAL | `src/lib/learning/competency.test.ts`; `src/lib/game/repository.test.ts`; tes migration/RLS | Tes domain memeriksa beberapa ambang, dedupe, data invalid terbatas, pemisahan objektif, label. Belum ada integrasi query/RLS dan RPC yang memeriksa ancaman inti, batas akurasi tepat, semua cabang threshold, atau validitas `ADVANCED`. |

## Temuan kritis dan risiko

### P0 — Evidence bisa dibuat dari soal yang tidak disajikan

Sesi menyimpan konfigurasi, tidak menyimpan daftar soal aktual yang diterbitkan secara immutable. Validasi di server action `submitSessionAction` membangun ulang pool/urutan untuk permintaan aplikasi normal, tetapi batas keamanan tersebut tidak ada pada RPC yang diizinkan untuk role `authenticated`. `grade_answer` hanya membatasi soal ke soal published dengan kelas/mapel yang sesuai sesi. `record_session_attempts` dan trigger kemudian menerima ID soal tersebut, sedangkan `complete_session` tidak mengecek jumlah maupun daftar attempt yang diwajibkan. Akibatnya status `completed` dapat mencakup evidence yang direkayasa di luar alur UI. Ini merusak asumsi evaluator bahwa setiap row adalah jawaban siswa terhadap butir sesi yang sah.

### P0 — Dasbor staf dapat mengagregasi evidence banyak siswa

`fetchCompetencySnapshot` menyebut data sebagai progres akun login, tetapi tidak menerima ID akun dan tidak menerapkan filter pemilik. RLS attempt/session mengizinkan akses oleh `can_view_profile(user_id)`, yang berguna untuk fitur sekolah lain, namun query snapshot tidak mempertahankan pemisahan per siswa. Guru/admin dapat melihat agregat campuran siswa yang dapat mereka akses sebagai progres mereka sendiri. Selain salah secara pedagogis, ini menimbulkan risiko kebingungan dan paparan data belajar lintas akun pada UI.

### P1 — `ADVANCED` belum mengukur transfer/penerapan

Framework mendefinisikan `ADVANCED` dengan penerapan lebih tinggi. Implementasi hanya menaikkan jumlah evidence, jumlah sesi/tingkat kesulitan, dan akurasi. Belum ada kontrak indikator transfer, jenis tugas, rubric, atau review. Ambang tersebut dapat dipertahankan sebagai pilot kuantitatif terbatas, tetapi state sebaiknya tidak dipromosikan sebagai “Mahir” yang tervalidasi sebelum ada bukti aplikasi dan tinjauan pendidik.

### P1 — Deduplikasi hanya di agregator, bukan pada penyimpanan

Pasangan `(session_id, question_id)` tidak unik di database. Deduplikasi first-wins menjaga angka evaluator dari duplikasi identik, tetapi tidak menentukan attempt mana yang otoritatif bila ada beberapa response berbeda untuk soal yang sama. RPC append-only juga mengizinkan item index berbeda. Sumber data perlu memiliki aturan satu jawaban final per soal/sesi dan menguji konflik pengiriman ulang.

### P1 — Jendela 1.000 attempt dapat mengubah mastery historis

Query mengurutkan terbaru dan mengambil 1.000 baris. Ini membatasi beban, tetapi bukan snapshot historis lengkap. Setelah batas dilampaui, evidence tertua terpotong; state, jumlah sesi, kesulitan, dan akurasi dapat berubah tanpa koreksi jawaban. UI menyebut jendela data, tetapi belum membedakan status “berdasarkan sebagian data” dari evaluasi penuh.

### P2 — Status `NOT_STARTED` belum tersedia per kompetensi

Evaluator murni mengembalikan `NOT_STARTED` jika diberikan nilai total 0, namun query hanya mengambil objective dari soal yang sudah memiliki attempt. Tidak ada katalog kompetensi/tujuan yang digabungkan ke hasil kosong. Dengan demikian kontrak data membedakan “belum ada evidence sama sekali” dari error, tetapi dashboard belum dapat menyatakan “belum dimulai” untuk tujuan tertentu tanpa data objektif.

## Pengujian yang tersedia

`src/lib/learning/competency.test.ts` memiliki 10 tes:

1. Evidence kosong menghasilkan daftar kosong dan evaluator langsung menghasilkan `NOT_STARTED`.
2. Tiga evidence menghasilkan `LEARNING`.
3. Empat evidence tanpa mastery menghasilkan `DEVELOPING`.
4. Evidence lintas dua sesi/dua tingkat pada akurasi tepat 75% menghasilkan `PROFICIENT`.
5. Sepuluh evidence, tiga sesi/tingkat, akurasi 90% menghasilkan `ADVANCED`.
6. Akurasi tinggi tanpa variasi sesi/tingkat tidak cukup.
7. Duplikasi persis pasangan sesi/soal dihitung satu kali.
8. Grade dan kesulitan di luar rentang diabaikan.
9. Objektif dipisah saat agregasi.
10. Label state UI tersedia.

Tes lain yang relevan: `src/lib/game/repository.test.ts` menjaga pola akses repository dan aturan append-only/key leakage melalui pemeriksaan implementasi; tes `src/lib/auth/rls-grants-migration.test.ts` dan `join-class-migration.test.ts` memeriksa sebagian source migration. Tidak ditemukan tes integrasi yang menjalankan query snapshot, role RLS, atau RPC terhadap database lokal/terhubung.

## Kasus pengujian yang masih kurang

- Ambang tepat 6 evidence untuk `PROFICIENT`, tepat 10 untuk `ADVANCED`, dan nilai satu di bawah setiap ambang.
- Setiap kriteria mastery diuji terpisah: jumlah sesi kurang satu, variasi kesulitan kurang satu, serta akurasi tepat di bawah/tepat pada 75% dan 90%.
- Kasus `ADVANCED` yang memenuhi semua angka namun tidak memiliki bukti penerapan; tes harus menegaskan keterbatasan atau menolak state sampai evidence transfer ada.
- Validasi runtime untuk `isCorrect`, ID kosong/non-string, objective dengan grade/mapel tidak konsisten, dan input duplikat dengan response/kebenaran berbeda.
- Snapshot sukses kosong versus query error versus timeout; verifikasi UI tidak merender error sebagai `NOT_STARTED`.
- RLS role-based: siswa hanya melihat progresnya; guru/admin melihat siswa tertentu hanya di tampilan yang menyebut siswa tersebut dan tidak menggabungkan evidence lintas siswa menjadi akun sendiri.
- Query dengan lebih dari 1.000 attempt, pagination, sesi yang terpotong oleh limit, dan stabilitas hasil mastery.
- RPC negatif: soal published kelas/mapel sama tetapi tidak ada di sesi; ID soal berulang pada `item_index` berbeda; index negatif/duplikat; menyelesaikan sesi kosong atau parsial; mengubah mapel/grade/config; memanggil grading setelah sesi selesai.
- Konsistensi attempt tersimpan dengan daftar soal sesi dan jumlah soal yang dipilih server, termasuk retry request idempotent.
- Tes kontrak dari `GameClient` sampai DB: jawaban yang ditampilkan, dinilai, disimpan, dan dibaca dashboard adalah butir/response yang sama.

## Rekomendasi koreksi menurut prioritas

### P0 — wajib sebelum Phase 2 dianggap siap

1. Ikat setiap sesi pada manifest soal yang dibuat server dan tidak dapat diubah siswa; validasi soal manifest itu pada grading maupun insert attempts. Pastikan pengiriman ulang idempotent dan satu evidence final per `(session, question)`.
2. Buat penyelesaian sesi mensyaratkan daftar/jumlah jawaban yang konsisten dengan sesi dan menolak penyelesaian kosong/parsial sesuai kebijakan mode.
3. Pisahkan query progres siswa dari query pengawasan sekolah. Query akun pribadi harus memfilter owner secara eksplisit; tampilan guru harus memilih satu siswa dan membawa identitas/label siswa dengan otorisasi yang jelas. Jangan mengandalkan RLS yang memperluas akses lalu mengagregasikan semua row bersama.
4. Tambahkan tes integrasi negatif untuk manipulasi evidence dan role RLS sebelum mengubah atau mengandalkan perilaku production. Perubahan database/skema yang mungkin dibutuhkan berada di luar lingkup review ini dan perlu desain/migrasi terpisah.

### P1 — sebelum state dipakai sebagai klaim belajar

5. Tetapkan apakah Phase 2 hanya pilot berbasis soal tertutup. Jika demikian, batasi klaim state `ADVANCED`; bila ingin mempertahankannya, tambahkan bukti penerapan/transfer yang dapat diamati, metode asesmen dan rubrik, lalu validasi ambang bersama guru/pakar.
6. Perjelas konsistensi evidence dan cakupan riwayat: pagination/cursor atau strategi agregasi penuh yang dapat diaudit. Nyatakan dengan tegas bila angka hanya windowed dan jangan menyebutnya capaian kumulatif.
7. Gabungkan katalog objective yang relevan untuk membedakan `NOT_STARTED` per kompetensi dari tidak adanya baris, tanpa mengubah error menjadi status siswa.

### P2 — penguatan mutu

8. Lengkapi validasi runtime domain dan tes batas setiap kriteria; dokumentasikan bagaimana jawaban final dipilih bila terjadi pengiriman ulang.
9. Tambahkan observabilitas yang tidak membocorkan identitas/jawaban siswa untuk kegagalan query snapshot, serta metrik cakupan window.
10. Lakukan validasi konten dan kriteria mastery oleh guru/pakar sebelum menyebut hasil sebagai rapor atau bukti penguasaan formal.

## Quality gates

| Pemeriksaan | Hasil |
| --- | --- |
| `npm test` | PASS — 35 berkas, 447 tes lulus |
| `npm run lint` | PASS |
| `npx tsc --noEmit` | PASS |
| `npm run build` | PASS |

Tes dan build lulus tidak menutup temuan akses lintas akun, manipulasi melalui RPC, atau keterbatasan validitas pedagogis.

## Keputusan akhir

**Phase 2 belum layak dipromosikan atau dijadikan dasar klaim penguasaan yang tervalidasi.** Lanjutkan hanya ke pekerjaan remediasi Phase 2: tutup temuan P0, tambah tes integrasi yang membuktikannya, lalu review ulang. Setelah itu, keterbatasan `ADVANCED` dan validasi pakar tetap harus diselesaikan sebelum status tersebut dipakai dalam laporan formal atau promosi sekolah.
