# DOKUMEN HISTORIS — SUDAH KEDALUWARSA

Penilaian di bawah ini dibuat pada 21 Desember 2026 dan **tidak menggambarkan kondisi repositori saat ini**. Beberapa klaimnya—misalnya tidak adanya permainan, bank soal, gabung kelas, tes, dan Git—sudah tidak berlaku. Jangan gunakan skor atau rekomendasi lama untuk menilai rilis.

Gunakan [audit kesiapan promosi sekolah](release-readiness-audit.md) sebagai penilaian terbaru per 29 Desember 2026.

---

# Misi Nusantara — Architecture Assessment

**Tanggal audit:** 21 Desember 2026
**Ruang lingkup:** seluruh repositori (2.703 baris: 1.186 baris TypeScript/TSX, 1.344 baris SQL, 47 baris CSS)
**Metode:** pembacaan langsung seluruh berkas sumber, eksekusi `tsc --noEmit`, `eslint`, `next build`, verifikasi konvensi terhadap `node_modules/next/dist/docs/`
**Status perubahan kode:** NOL. Dokumen ini murni analisis.

---

## 0. Ringkasan Eksekutif

### Kondisi aktual

Misi Nusantara saat ini adalah **fondasi identitas & multi-tenancy dengan kualitas di atas rata-rata**, tanpa satu pun baris kode permainan. Rasio kodenya: 100% infrastruktur, 0% gameplay.

| Lapisan | Status | Bukti |
|---|---|---|
| Autentikasi (masuk/daftar/keluar/callback) | Berfungsi | [actions.ts](../src/app/login/actions.ts), [route.ts](../src/app/auth/callback/route.ts) |
| Sesi server + proteksi rute | Berfungsi | [session.ts](../src/lib/auth/session.ts), [proxy.ts](../src/lib/supabase/proxy.ts) |
| Multi-tenancy (sekolah → kelas → anggota) | Skema lengkap, RLS aktif | [202612210001_core_identity.sql](../supabase/migrations/202612210001_core_identity.sql) |
| Pengerasan keamanan DB | Sangat baik | [202612210002_security_hardening.sql](../supabase/migrations/202612210002_security_hardening.sql) |
| Dasbor berbasis data nyata | Berfungsi | [dashboard/page.tsx](../src/app/dashboard/page.tsx) |
| Halaman beranda | **Data dummy hardcoded** | [page.tsx](../src/app/page.tsx) |
| Mesin permainan, konten, progres, XP | **Tidak ada** | — |

### Tiga temuan paling penting

**1. Alur onboarding mustahil diselesaikan — platform belum bisa dipakai oleh siswa.**
Siswa mendaftar, masuk ke dasbor, membaca "Belum terhubung ke sekolah mana pun", dan **tidak ada satu pun jalur** untuk bergabung. Tidak ada undangan, tidak ada penukaran kode kelas, tidak ada RPC. `classes.class_code` sudah ada di skema dan diindeks unik per organisasi, tetapi tidak dipakai oleh kode mana pun. Ini adalah **penghalang tunggal terbesar** antara "aplikasi autentikasi" dan "produk yang dapat dipakai".

**2. Beranda menampilkan data fiktif yang tidak dapat dibedakan dari data nyata.**
[page.tsx](../src/app/page.tsx) meng-hardcode "Sobat TryOn", "Level 05", "1.250 XP", "320 koin", progres Matematika 72%. Satu-satunya penanda bahwa ini palsu adalah teks kecil "Progres demonstrasi" di [baris 232](../src/app/page.tsx#L232). Bagi anak dan guru, ini tampak seperti kebohongan produk. Ini juga melanggar direktif "Jangan membuat prototype atau fitur dummy".

**3. Kualitas keamanan database melampaui kualitas aplikasinya — ada asimetri.**
Migrasi SQL menunjukkan pemahaman mendalam: hierarki peran ditegakkan di level trigger, `search_path = ''` di semua fungsi `security definer`, pola `(select auth.uid())` untuk optimasi RLS, FK komposit untuk integritas lintas-organisasi. Sebaliknya, sisi aplikasi belum memiliki satu pun test, tidak ada validasi skema input, dan tidak ada observability. **Fondasi DB adalah aset terbesar proyek ini; aplikasinya belum mengejar.**

### Verdict Production Readiness: **BELUM SIAP** (skor 3,4/10)

Bukan karena kode yang ada buruk — kode yang ada justru bagus. Belum siap karena **belum ada produk**: tidak ada konten pembelajaran, tidak ada gameplay, tidak ada jalur onboarding, tidak ada test. Belum ada yang bisa diuji oleh seorang anak dari awal sampai akhir.

---

## 1. Product Architecture Assessment

### 1.1 Apa yang diklaim vs apa yang ada

Direktif menyebut lima fase. Mari petakan realitasnya:

| Fase | Klaim direktif | Realitas aktual | Estimasi |
|---|---|---|---|
| 1 — Core Platform Foundation | Identitas, sistem pembelajaran, navigasi, arsitektur game | Identitas ✅. Sistem pembelajaran ❌. Navigasi ❌. Arsitektur game ❌. | **~25%** |
| 2 — Core Gaming Experience | Game engine, petualangan, progression | Tidak ada | **0%** |
| 3 — Learning Intelligence | Adaptive learning, analitik, AI | Tidak ada | **0%** |
| 4 — Content Ecosystem | Ekspansi kategori & materi | Tidak ada | **0%** |
| 5 — Global Readiness | Multibahasa, skalabilitas, a11y | Tidak ada. `<html lang="id">` saja | **~2%** |

**Fase 1 baru seperempat selesai, dan fase 2–5 belum dimulai.** Ini bukan kritik — ini konteks yang diperlukan agar roadmap realistis. Direktif meminta "jangan mengklaim produk telah memenuhi standar internasional sebelum dilakukan pengujian" — saya pegang itu.

### 1.2 Model multi-tenancy: keputusan yang benar

Skema organisasi → kelas → keanggotaan adalah pilihan arsitektur yang **tepat untuk pasar Indonesia**, dan tampaknya sudah dipikirkan matang:

- **Sekolah sebagai tenant** (`organizations`) dengan status `active`/`pending`/`suspended` — mendukung model B2B ke sekolah (Dinas Pendidikan, yayasan) sekaligus B2C.
- **Empat peran hierarkis** (`owner` → `admin` → `teacher` → `student`) dengan penegakan di level database, bukan hanya UI.
- **FK komposit** `(class_id, organization_id)` dan `(organization_id, user_id)` di [baris 160–171](../supabase/migrations/202612210001_core_identity.sql#L160-L171) mencegah **kelas lintas-organisasi** — ini pertahanan integritas yang sering terlewat di aplikasi multi-tenant.
- **Trigger sinkronisasi** [`sync_class_memberships_on_org_change`](../supabase/migrations/202612210002_security_hardening.sql#L433) otomatis membersihkan keanggotaan kelas saat peran organisasi berubah. Ini detail yang bagus.

**Dampak produk:** model ini memungkinkan tiga jalur masuk pasar sekaligus — sekolah (B2B), guru mandiri, dan siswa perorangan. Itu keunggulan strategis yang nyata.

### 1.3 Kesenjangan arsitektur produk

**a. Tidak ada model domain pembelajaran sama sekali.**
Tidak ada tabel untuk: materi/pelajaran, soal, bank soal, kurikulum, kompetensi dasar, tujuan pembelajaran, sesi permainan, jawaban, skor, XP, level, achievement, streak, atau item. Direktif §4 meminta "centralized learning content management" dan "achievement dan reward system" — tidak ada fondasinya.

**b. Tidak ada model konten Nusantara.**
Direktif §3 adalah inti diferensiasi produk (geografi, sejarah, budaya, flora-fauna, kearifan lokal). Tidak ada satu pun tabel, enum, atau tipe yang merepresentasikannya. `SubjectSlug` di [domain.ts](../src/types/domain.ts#L3-L7) hanya berisi empat mata pelajaran sekolah umum — **identitas Nusantara sama sekali belum masuk ke model data.**

**c. Tidak ada sistem progres.**
`PlayerProgressSummary` di [domain.ts:19](../src/types/domain.ts#L19-L25) mendefinisikan `level`, `xp`, `xpToNextLevel`, `coins`, `streakDays` — tetapi **tidak ada satu pun tabel yang menyimpannya**, dan tidak ada kode yang mengimpornya. Ini adalah tipe hantu: mendefinisikan kontrak yang tidak punya implementasi.

**d. Tipe domain yatim (dead code).**
Verifikasi impor: `GradeLevel`, `SubjectSlug`, `GameMode`, `LeaderboardScope`, `PlatformSurface`, `PlayerProgressSummary` — **nol impor di seluruh `src/`**. Semuanya hanya didefinisikan. Sementara itu `src/app/page.tsx` meng-hardcode "4 AREA PETUALANGAN" dan empat mata pelajaran yang tidak terhubung ke `GameMode`/`SubjectSlug` mana pun.

**e. Tidak ada strategi i18n meski direktif §5 Fase 5 menuntutnya.**
Semua string UI hardcoded dalam Bahasa Indonesia di dalam JSX. Tidak ada lapisan pesan, tidak ada `next-intl`/sejenis, tidak ada ekstraksi string. Migrasi ke multibahasa nanti akan menyentuh **setiap** berkas komponen. Semakin lama ditunda, semakin mahal.

**f. Tidak ada pemisahan lapisan data.**
Halaman memanggil Supabase langsung ([dashboard/page.tsx:23-36](../src/app/dashboard/page.tsx#L23-L36)). Tidak ada repositori/service layer, tidak ada skema validasi (Zod), tidak ada tipe hasil yang dinormalisasi. Untuk aplikasi 5 halaman ini masih dapat diterima; pada 50 halaman ini akan menjadi technical debt yang parah dan membuat test hampir mustahil.

### 1.4 Penilaian kepatuhan direktif

| Prinsip direktif | Kepatuhan | Catatan |
|---|---|---|
| §4 "Jangan membuat ulang komponen yang sudah baik" | ✅ Dipatuhi | Fondasi auth & DB solid, tidak perlu dibangun ulang |
| §8 "Jangan membuat prototype atau fitur dummy" | ❌ **Dilanggar** | [page.tsx](../src/app/page.tsx) penuh data dummy |
| §6 "Jangan membuat fitur sekadar terlihat selesai" | ⚠️ Berisiko | Beranda *terlihat* selesai, padahal kosong |
| §5 "Hindari dark patterns" | ✅ Belum ada | Belum ada monetisasi/streak pressure — jaga saat membangun reward |
| §8 "Jangan menghapus fitur yang berjalan" | ✅ Dipatuhi | Tidak ada perubahan dilakukan |

---

## 2. Technical Architecture Assessment

### 2.1 Tumpukan teknologi — terverifikasi

| Komponen | Versi terpasang | Catatan |
|---|---|---|
| Next.js | **16.5.3** | Turbopack default. Konvensi `proxy.ts` (bukan `middleware.ts`) |
| React | **19.3.1** | |
| TypeScript | 5.x, `strict: true` | ✅ `tsc --noEmit` bersih |
| Tailwind CSS | **4.3.3** | v4, via `@tailwindcss/turbopack` loader |
| Supabase JS | 2.120.1 | |
| @supabase/ssr | 0.12.7 | Pakai API modern `getAll`/`setAll` |
| ESLint | 9.39.5 + `eslint-config-next` | ✅ bersih |
| PostgreSQL | 17 (via `config.jsonc`) | |

**Kualitas konfigurasi: baik.** [tsconfig.json](../tsconfig.json) memakai `strict: true`, path alias `@/*`. [next.config.ts](../next.config.ts) mematikan `poweredByHeader` dan memasang empat header keamanan. [eslint.config.mjs](../eslint.config.mjs) memakai flat config modern.

### 2.2 Verifikasi konvensi Next.js 16 — penting

Karena direktif memperingatkan breaking changes, saya memverifikasi setiap konvensi terhadap `node_modules/next/dist/docs/`:

| Konvensi yang dipakai | Status terhadap Next 16 | Bukti |
|---|---|---|
| `src/proxy.ts` dengan ekspor bernama `proxy` | ✅ **Benar** | Docs: `middleware` deprecated di v16.0.0, diganti `proxy`. Ekspor fungsi bernama `proxy` adalah bentuk yang didokumentasikan |
| `cookies()` dari `next/headers` (async) | ✅ Benar | Di-`await` dengan tepat |
| `searchParams` sebagai `Promise` | ✅ Benar | [login/page.tsx:14-16](../src/app/login/page.tsx#L14-L16) |
| Server Actions + `useActionState` | ✅ Benar | Pola React 19 yang tepat |
| `revalidatePath` | ✅ Benar | |
| Route Handler di `app/auth/callback/route.ts` | ✅ Benar | |

**Tidak ada penggunaan API usang.** Ini menunjukkan pengembang sudah membaca dokumentasi versi ini, bukan mengandalkan pola lama. Poin positif yang signifikan.

**Catatan penting dari docs** ([proxy.md:253](../node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md)): *"Always verify authentication and authorization inside each Server Function rather than relying on Proxy alone."* — Saya sudah verifikasi: `requireAuth()` memang dipanggil di dalam halaman ([dashboard/page.tsx:20](../src/app/dashboard/page.tsx#L20)), bukan hanya mengandalkan proxy. **Pola yang benar.**

### 2.3 Masalah konfigurasi build — perlu perhatian

`npm run build` **gagal** di lingkungan ini:

```
Error: Node.js worker processes could not connect to Turbopack
connect EACCES 127.0.0.1:52014
```

**Analisis:** Turbopack menjalankan loader (`@tailwindcss/turbopack`) di proses anak yang berkomunikasi via TCP loopback. Sandbox eksekusi saya memblokir koneksi loopback. Next.js sendiri menyarankan solusinya dalam pesan error: set `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'` ([docs](../node_modules/next/dist/docs/app/api-reference/config/next-config-js/turbopackPluginRuntimeStrategy.md)).

**Penilaian jujur:** Saya **tidak dapat memastikan** apakah ini murni artefak sandbox saya atau akan terjadi di CI/lingkungan pengembang. Bukti yang ada: `tsc` dan `eslint` lulus bersih, dan `.next/` sudah terisi (menandakan build pernah berhasil sebelumnya). Kemungkinan besar ini batasan sandbox saya, **bukan** cacat proyek. Namun perlu diverifikasi di lingkungan Anda — lihat §6 item R-01.

**Catatan arsitektur:** Konfigurasi `turbopack.rules` di [next.config.ts:15-22](../next.config.ts#L15-L22) memuat Tailwind sebagai **webpack loader**. Ini adalah setup untuk Next.js 15.x. Next.js 16 dengan Tailwind 4 biasanya tidak memerlukan ini — Tailwind 4 terdeteksi otomatis via PostCSS. Tidak ada `postcss.config.mjs` di proyek. Konfigurasi manual ini menambah satu proses anak yang tidak perlu. Perlu ditinjau, bukan diubah tanpa pengujian.

### 2.4 Keamanan aplikasi

**Yang sudah baik:**

- ✅ **Proteksi open redirect** — [`safeRedirectPath`](../src/lib/auth/session.ts#L7-L21) menolak `//evil.com` *dan* `/\evil.com` (backslash bypass). Ini detail yang sering luput.
- ✅ **Validasi kredensial** — `requireAuth` di level halaman, bukan hanya proxy.
- ✅ **Pesan error auth tidak membocorkan** — "Email atau kata sandi tidak sesuai" tidak mengungkap mana yang salah.
- ✅ **Header keamanan** — `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` membatasi kamera/mikrofon/geolokasi.
- ✅ **Env tervalidasi** — [`getSupabasePublicEnv`](../src/lib/env.ts) melempar error jelas jika konfigurasi kurang.
- ✅ **`poweredByHeader: false`** — tidak membocorkan versi framework.

**Kesenjangan keamanan:**

**S-01 — Tidak ada Content-Security-Policy.** Header keamanan ada, tetapi CSP tidak. Untuk aplikasi anak yang akan memuat konten dinamis dan (nanti) AI, CSP adalah pertahanan utama terhadap XSS. Next.js menyediakan panduan resmi di `docs/app/guides/content-security-policy.md`. **Prioritas: tinggi, sebelum ada konten pengguna.**

**S-02 — Tidak ada rate limiting di Server Actions.** [`signInAction`](../src/app/login/actions.ts#L13) dan [`signUpAction`](../src/app/login/actions.ts#L50) tidak punya pembatasan laju di level aplikasi. Supabase Auth punya rate limit bawaan (`sign_in_sign_ups: 30/5menit` di [config.jsonc:239](../supabase/config.jsonc#L239)), tetapi itu berbasis IP dan tidak melindungi dari credential stuffing terdistribusi. **Prioritas: sedang.**

**S-03 — Tidak ada CAPTCHA pada pendaftaran.** `auth.captcha` dinonaktifkan ([config.jsonc:248](../supabase/config.jsonc#L248)). Untuk platform anak, pendaftaran massal oleh bot adalah risiko nyata (spam akun, polusi data). **Prioritas: sedang, sebelum peluncuran publik.**

**S-04 — Tidak ada verifikasi email.** `auth.email.enable_confirmations: false` ([config.jsonc:261](../supabase/config.jsonc#L261)). Kode di [actions.ts:102-106](../src/app/login/actions.ts#L102-L106) sudah menangani kasus "periksa email untuk konfirmasi" — jadi logikanya siap, konfigurasinya belum. Untuk platform anak, verifikasi email orang tua/wali kemungkinan diperlukan secara regulasi. **Prioritas: tinggi untuk kepatuhan.**

**S-05 — Tidak ada audit log.** Tidak ada tabel yang mencatat perubahan peran, penghapusan anggota, atau akses data sensitif. Untuk aplikasi yang menyimpan data anak, ini akan menjadi persyaratan kepatuhan. **Prioritas: tinggi.**

**S-06 — Tidak ada mekanisme penghapusan akun / hak subjek data.** Tidak ada jalur untuk menghapus akun dan data terkait. UU PDP Indonesia (UU 27/2022) dan GDPR (jika ekspansi global) mewajibkan ini. Skema sudah mendukungnya via `on delete cascade`, tetapi tidak ada UI/action. **Prioritas: tinggi untuk kepatuhan.**

### 2.5 Skalabilitas

**Yang sudah baik:**
- ✅ **Indeks tepat sasaran** — 10 indeks di kedua migrasi mencakup semua jalur query yang terlihat. Termasuk indeks komposit `(organization_id, role)`, `(organization_id, status)`, `(class_id, member_role)`.
- ✅ **Pola `(select auth.uid())`** di RLS — memaksa Postgres mengevaluasi sekali sebagai InitPlan, bukan per baris. Ini optimasi performa RLS yang **sering diabaikan**; penggunaannya di sini menunjukkan pemahaman tingkat lanjut.
- ✅ **`security definer` + `search_path = ''`** — mencegah serangan search_path hijacking.
- ✅ **Pola paralel** — [dashboard/page.tsx:23](../src/app/dashboard/page.tsx#L23) memakai `Promise.all` untuk dua query independen.

**Risiko skalabilitas:**

**P-01 — `shares_org_with` adalah bottleneck kueri O(n²).** Fungsi di [baris 326-345](../supabase/migrations/202612210001_core_identity.sql#L326-L345) melakukan self-join pada `organization_memberships`. Untuk sekolah dengan 1.000 siswa, satu pemanggilan membandingkan hingga 10⁶ pasangan. Ini dipakai oleh policy `profiles_select_self_or_org_members` di migrasi 001 — **namun sudah digantikan** oleh `can_view_profile` di migrasi 002 ([baris 476-485](../supabase/migrations/202612210002_security_hardening.sql#L476-L485)). Fungsi `shares_org_with` kini **yatim** (tidak dipakai policy mana pun, tidak dipanggil kode aplikasi). Bisa dihapus dengan aman. **Prioritas: rendah (pembersihan).**

**P-02 — Tidak ada paginasi.** [dashboard/page.tsx:29-36](../src/app/dashboard/page.tsx#L29-L36) mengambil seluruh keanggotaan tanpa `.limit()`. Dengan `max_rows: 1000` di [config.jsonc:20](../supabase/config.jsonc#L20) sebagai jaring pengaman, ini belum kritis — tetapi untuk guru yang mengajar 20 kelas, ini akan membengkak.

**P-03 — Tidak ada caching.** Tidak ada `unstable_cache`, tidak ada revalidasi berbasis tag. Setiap kunjungan dasbor memicu dua kueri DB. Untuk profil yang jarang berubah, ini pemborosan.

**P-04 — `profiles_select_authorized` menjalankan tiga subquery per baris.** [`can_view_profile`](../supabase/migrations/202612210002_security_hardening.sql#L91-L129) melakukan tiga blok `exists` berurutan. Pada daftar siswa satu kelas (40 baris), ini berarti ~120 subquery per halaman. Perlu diukur dengan `EXPLAIN ANALYZE` sebelum kelas besar.

### 2.6 Observability — tidak ada sama sekali

Tidak ada logging terstruktur, tidak ada pelacakan error (Sentry/sejenis), tidak ada metrik, tidak ada health check. [`error.tsx`](../src/app/error.tsx) menampilkan pesan ramah anak tetapi **tidak melaporkan error ke mana pun** — bahkan tidak `console.error`. Ketika ada bug di produksi, tidak akan ada jejak. **Prioritas: tinggi, sebelum pengguna nyata.**

### 2.7 Testing — tidak ada sama sekali

Verifikasi: **nol** berkas test, tidak ada `vitest.config`, `jest.config`, atau `playwright.config`, tidak ada direktori `.github/` (tanpa CI).

Direktif §6 secara eksplisit menuntut "automated testing". Ini kesenjangan terbesar terhadap standar yang ditetapkan. Yang paling mendesak untuk diuji:
1. `safeRedirectPath` — murni, mudah diuji, dampak keamanan tinggi
2. Trigger database (`guard_org_membership_change`, `guard_class_membership_change`) — logika otorisasi paling kompleks di proyek
3. Alur auth end-to-end

### 2.8 Kualitas kode — catatan positif

- Penamaan konsisten dan deskriptif (`requireAuth`, `has_org_role`, `guard_*`).
- Komentar berbahasa Indonesia yang menjelaskan *mengapa*, bukan *apa* (mis. [server.ts:22-24](../src/lib/supabase/server.ts#L22-L24), [session.ts:15](../src/lib/auth/session.ts#L15)).
- Pemisahan tanggung jawab yang jelas: `lib/env`, `lib/auth`, `lib/supabase/{client,server,proxy}`.
- Komponen klien hanya di mana perlu (`"use client"` hanya di [LoginForm.tsx](../src/components/auth/LoginForm.tsx) dan [error.tsx](../src/app/error.tsx)).
- Migrasi 002 secara eksplisit **tidak memodifikasi** migrasi 001 (komentar di [baris 8](../supabase/migrations/202612210002_security_hardening.sql#L8)) — praktik migrasi yang benar.
- `database.ts` ditulis manual dengan tipe yang akurat, bukan hasil generate yang diabaikan.

**Satu inkonsistensi kecil:** [domain.ts:9](../src/types/domain.ts#L9) mendefinisikan `GameMode` dengan empat nilai yang persis memetakan ke empat kartu misi di [page.tsx:4-41](../src/app/page.tsx#L4-L41), tetapi keduanya tidak saling terhubung. Tipe dan UI mendefinisikan hal yang sama dua kali.

---

## 3. Game Systems Architecture Proposal

### 3.1 Prinsip perancangan

1. **Konten adalah data, bukan kode.** Setiap soal dan misi harus dapat ditambah tanpa deploy. Inilah "centralized learning content management".
2. **Mesin permainan dapat dipakai ulang lintas mode.** Empat nilai di `GameMode` tidak boleh punya logika masing-masing. Mereka harus menjadi *konfigurasi* di atas satu mesin inti.
3. **Reward harus jujur.** Direktif §5 melarang reward manipulatif: tanpa loot box, tanpa timer pemaksa, tanpa streak yang menghukum. XP dari penguasaan, bukan dari waktu layar.

### 3.2 Model data yang diusulkan

**A. Lapisan Kurikulum**

```
subjects              -- mata pelajaran, terhubung SubjectSlug
topics                -- topik dalam mapel (mis. "Pecahan", "Siklus Air")
learning_objectives   -- tujuan pembelajaran
                      -- (subject_id, topic_id, grade_level, code, description)
```

**B. Lapisan Konten**

```
content_items         -- materi (teks/gambar/audio/video), polymorphic via type+payload
questions             -- bank soal
                      -- (objective_id, type, difficulty, prompt, payload jsonb)
question_options      -- opsi jawaban, untuk tipe pilihan ganda
```

`payload jsonb` penting: tipe soal akan berkembang (pilihan ganda, isian, mencocokkan, drag-drop, peta). Kolom `jsonb` dengan skema yang divalidasi di aplikasi (Zod) jauh lebih baik daripada 15 kolom nullable.

**C. Lapisan Permainan**

```
game_sessions         -- satu sesi bermain
                      -- (user_id, mode, config jsonb, started_at, ended_at, status)
session_items         -- soal dalam sesi + urutannya (menyimpan urutan adaptif)
attempts              -- jawaban per soal: (session_item_id, response, is_correct,
                      -- time_ms, attempt_no, answered_at)
```

Memisahkan `game_sessions` dari `attempts` adalah keputusan kunci: memungkinkan analitik pembelajaran (butir soal mana yang sulit, berapa lama berpikir) tanpa membebani jalur permainan.

**D. Lapisan Progres & Reward**

```
player_profiles       -- menyimpan PlayerProgressSummary: xp, level, coins, streak_days
xp_events             -- ledger append-only setiap perolehan XP (auditability)
achievements          -- definisi achievement
player_achievements   -- achievement yang diraih
streaks               -- catatan harian (tanggal, aktivitas) — bukan counter tunggal
```

**Penting:** `xp_events` sebagai *ledger append-only* adalah keputusan arsitektur yang menentukan. XP tidak boleh berupa `UPDATE profiles SET xp = xp + 50` — itu tidak dapat diaudit, rawan race condition, dan tidak dapat dihitung ulang. Dengan ledger, XP adalah `SUM(amount)`, selalu dapat direkonsiliasi, dan dapat dilindungi RLS insert-only.

**E. Lapisan Konten Nusantara (diferensiasi)**

```
regions               -- provinsi/wilayah Nusantara (geografi)
cultural_entries      -- entri budaya: (region_id, category, name, description, media)
                      -- category: tarian, rumah_adat, pakaian, kuliner, tradisi, tokoh
species               -- flora & fauna: (region_id, name, latin_name, status_konservasi)
historical_events     -- peristiwa sejarah: (region_id, year, title, narrative)
```

Ini yang **belum ada sama sekali** dan merupakan inti direktif §3. Tanpa lapisan ini, Misi Nusantara hanya game kuis generik dengan nama Indonesia. Dengan lapisan ini, sebuah soal dapat berbunyi "Komodo hanya hidup alami di Nusa Tenggara" dan terhubung ke peta, spesies, dan status konservasi — pengalaman yang tidak dimiliki platform lain.

### 3.3 Mesin permainan yang dapat dipakai ulang

Alih-alih empat implementasi, usulkan **satu mesin, empat konfigurasi**:

```
GameEngine
  ├─ SessionBuilder    -- memilih soal: dari mana, berapa banyak, urutan apa
  ├─ DifficultyPolicy  -- strategi kesulitan (statis | adaptif)
  ├─ ScoringPolicy     -- aturan skor & XP
  ├─ FeedbackPolicy    -- kapan & bagaimana umpan balik diberikan
  └─ CompletionPolicy  -- kapan sesi selesai
```

Pemetaan ke `GameMode` yang sudah ada:

| Mode | SessionBuilder | Difficulty | Completion |
|---|---|---|---|
| `quick_mission` | Soal dari satu objective | Statis | N soal |
| `random_practice` | Acak lintas topik | Statis | N soal |
| `academy_exam` | Terkurasi per mapel+kelas | Statis | Semua soal, sekali jalan |
| `duel_arena` | Soal setara untuk 2 pemain | Berpasangan | Ronde |

**Manfaat:** menambah mode kelima (mis. "Ekspedisi Nusantara" — perjalanan antar wilayah) menjadi konfigurasi baru, bukan penulisan mesin baru. Ini yang dimaksud direktif §4 "modular game engine".

### 3.4 Prinsip integritas permainan

Untuk platform edukasi anak, ini bukan opsional:

- **Skor dihitung server-side.** Klien mengirim jawaban; server memvalidasi dan menghitung. Jangan pernah menerima skor dari klien.
- **Waktu jawab diukur server-side** (selisih `answered_at` antar item), bukan dari klien.
- **`attempts` bersifat append-only** — siswa tidak boleh mengubah riwayat. RLS: insert-only untuk siswa, tanpa update/delete.
- **`xp_events` bersifat append-only** dan hanya dapat ditulis oleh fungsi server (RPC `security definer`), tidak langsung oleh klien.
- **Bank soal terlindungi.** Siswa tidak boleh bisa membaca `questions.correct_answer`. Ini memerlukan pemisahan kolom atau view terpisah — kesalahan yang sangat umum dan fatal pada game kuis.

Poin terakhir perlu penekanan: dengan RLS Supabase, jika siswa punya akses `select` ke tabel `questions`, mereka dapat membaca kunci jawaban via API. **Jawaban benar harus berada di tabel/kolom yang tidak dapat dibaca `authenticated`**, atau divalidasi sepenuhnya di RPC `security definer`.

### 3.5 Dependensi

Lapisan permainan bergantung pada: (a) lapisan kurikulum & konten harus ada lebih dulu; (b) `player_profiles` harus ada sebelum `xp_events`; (c) jalur onboarding siswa harus ada sebelum permainan dapat diuji oleh pengguna nyata. Ketergantungan (c) adalah yang paling sering diremehkan — membangun gameplay sebelum onboarding berarti tidak ada yang bisa memainkannya.

---

## 4. Educational Experience Design Assessment

### 4.1 Fondasi pedagogis — belum ada

Direktif §2 menuntut "materi pembelajaran harus memiliki dasar pedagogis dan tujuan kompetensi yang jelas". Kondisi aktual: **tidak ada satu pun artefak pedagogis.**

- Tidak ada tujuan pembelajaran.
- Tidak ada pemetaan ke capaian pembelajaran (Kurikulum Merdeka / CP / ATP).
- Tidak ada taksonomi (Bloom) yang dinyatakan.
- Tidak ada bank soal.
- Tidak ada model kesulitan yang terdefinisi.

Empat mata pelajaran di [page.tsx:43-48](../src/app/page.tsx#L43-L48) — Matematika, Bahasa Indonesia, IPAS, Bahasa Inggris — adalah pilihan yang masuk akal untuk jenjang SD/SMP kelas 4–9 (`GradeLevel` di [domain.ts:1](../src/types/domain.ts#L1) mencakup 4–9). **IPAS** (Ilmu Pengetahuan Alam dan Sosial) adalah mapel Kurikulum Merdeka, yang menunjukkan kesadaran terhadap kurikulum Indonesia saat ini. Tetapi ini baru label; belum ada substansinya.

### 4.2 Kesenjangan pengalaman anak

Direktif §5 menetapkan enam syarat setiap pengalaman bermain. Penilaian terhadap kondisi aktual:

| Syarat direktif §5 | Status | Catatan |
|---|---|---|
| Tujuan pembelajaran yang jelas | ❌ | Tidak ada tujuan pembelajaran sama sekali |
| Tantangan sesuai kemampuan | ❌ | Tidak ada model kesulitan |
| Feedback yang informatif | ❌ | Tidak ada mekanisme jawaban |
| Reward yang tidak manipulatif | ⚠️ | Belum ada reward — kesempatan untuk membangunnya dengan benar |
| Progression yang bermakna | ❌ | XP/level hanya ada sebagai tipe hantu |
| Ruang eksplorasi & kreativitas | ❌ | Tidak ada |

**Yang penting: belum ada yang perlu diperbaiki, hanya perlu dibangun dengan benar.** Tidak adanya monetisasi, tidak adanya streak pressure, dan tidak adanya notifikasi manipulatif berarti proyek ini memulai dari posisi etis yang bersih. Itu keuntungan, bukan kekurangan.

### 4.3 Aspek pengalaman yang sudah baik

Meski tanpa gameplay, beberapa keputusan UX sudah tepat untuk audiens anak:

- **Bahasa Indonesia yang hangat dan tidak menggurui** — "Jelajahi Ilmu. Taklukkan Tantangan!", "Sobat TryOn", "Calon Penjelajah Hebat". Nada ini sesuai untuk anak.
- **Visual ramah anak** — palet emerald/amber yang tenang (bukan warna jenuh yang melelahkan), sudut membulat (`rounded-2xl`, `rounded-3xl`), ikon emoji sebagai penanda visual yang langsung dikenali.
- **Pesan error ramah anak** — [error.tsx](../src/app/error.tsx) berbunyi "Ada kendala saat memuat halaman. Silakan coba muat ulang." tanpa jargon teknis. [not-found.tsx](../src/app/not-found.tsx) memakai "Wilayah tidak ditemukan" — konsisten dengan metafora petualangan.
- **Target sentuh besar** — tombol `px-5 py-3` dan lebih, sesuai untuk jari anak di tablet.
- **`-webkit-tap-highlight-color: transparent`** di [globals.css:35-38](../src/app/globals.css#L35-L38) — menghilangkan kilatan biru saat menyentuh di perangkat mobile.

### 4.4 Masalah aksesibilitas yang nyata

**A-01 — `aria-current` hilang pada navigasi.** [page.tsx:70-75](../src/app/page.tsx#L70-L75) menandai "Beranda" sebagai aktif hanya lewat warna (`text-emerald-800`). Pembaca layar tidak dapat mengetahui halaman aktif. Perlu `aria-current="page"`.

**A-02 — Tombol misi tanpa `aria-label` dan tanpa tujuan.** Empat tombol di [page.tsx:188-190](../src/app/page.tsx#L188-L190) hanya berisi teks status. Tidak ada `href`, tidak ada `onClick` — **tombol mati**. Bagi pengguna keyboard, ini adalah tombol yang dapat difokuskan tetapi tidak melakukan apa pun. Lebih buruk lagi: bagi pembaca layar, "MULAI MISI →" terdengar seperti aksi yang berfungsi.

**A-03 — Tidak ada `prefers-reduced-motion`.** Transisi `hover:-translate-y-1` di [page.tsx:170](../src/app/page.tsx#L170) dan animasi lain tidak menghormati preferensi pengguna yang sensitif terhadap gerakan. Direktif §2 menuntut accessibility sebagai bagian dari arsitektur.

**A-04 — Kontras perlu diaudit.** `text-slate-400` untuk "Progres demonstrasi" di [page.tsx:231](../src/app/page.tsx#L231) dan `text-emerald-100/80` di atas latar `emerald-950` ([page.tsx:104](../src/app/page.tsx#L104)) berpotensi gagal WCAG AA (rasio 4,5:1). Perlu pengukuran formal, bukan asumsi.

**A-05 — Tidak ada `skip-to-content` link.** Pengguna keyboard harus melewati seluruh header setiap kali berpindah halaman.

**A-06 — Tidak ada atribut `lang` pada konten asing.** Jika nanti ada istilah Inggris ("EXPLORE YOUR WORLD" di [page.tsx:152](../src/app/page.tsx#L152)), perlu `lang="en"` agar pembaca layar mengucapkannya dengan benar.

### 4.5 Privasi & perlindungan anak — kesenjangan kritis

Direktif §2 menempatkan privasi anak sebagai "prioritas utama". Kondisi aktual:

| Persyaratan | Status |
|---|---|
| Persetujuan orang tua/wali | ❌ Tidak ada |
| Verifikasi usia | ❌ Tidak ada |
| Kontrol data oleh orang tua | ❌ Tidak ada |
| Penghapusan akun (UU PDP Pasal 8) | ❌ Tidak ada |
| Audit log akses data anak | ❌ Tidak ada |
| Minimisasi data | ✅ Baik — hanya nama tampilan, email, avatar |
| Isolasi data antar-sekolah | ✅ Sangat baik — RLS komprehensif |

**Penilaian:** arsitektur *isolasi* datanya kuat, tetapi *tata kelola* datanya belum ada. Dua hal berbeda: yang pertama mencegah sekolah A melihat data sekolah B (sudah tercapai); yang kedua memberi orang tua kendali atas data anaknya (belum ada). Untuk platform anak, keduanya wajib.

**E-01 — Tidak ada alur persetujuan orang tua.** Untuk pengguna di bawah umur, UU PDP Indonesia mensyaratkan persetujuan wali. Belum ada mekanisme apa pun. **Prioritas: tinggi, sebelum onboarding siswa dibuka.**

---

## 5. Security and Scalability Assessment

### 5.1 Penilaian keamanan database — sangat kuat

Migrasi SQL adalah bagian terbaik dari proyek ini. Rincian yang menunjukkan kualitas:

**✅ Penegakan otorisasi di level database, bukan UI.**
[`guard_org_membership_change`](../supabase/migrations/202612210002_security_hardening.sql#L168) mencegah eskalasi hak akses bahkan jika aplikasi memiliki bug. Admin tidak dapat mempromosikan diri menjadi owner; owner tidak dapat diubah lewat CRUD. Ini pertahanan berlapis yang benar.

**✅ `search_path = ''` di semua fungsi `security definer`.**
Terdapat di 9 fungsi. Ini mencegah serangan *search_path hijacking* — kerentanan klasik PostgreSQL yang sering diabaikan.

**✅ Pola `(select auth.uid())` di semua RLS.**
Memaksa evaluasi sekali sebagai InitPlan. Perbedaan performa pada tabel besar bisa mencapai orde besaran.

**✅ Pemisahan peran service_role yang eksplisit.**
[Baris 189-199](../supabase/migrations/202612210002_security_hardening.sql#L189-L199) mengizinkan `service_role` dan migrasi SQL langsung melewati guard, sambil tetap memblokir `authenticated`. Ini menyeimbangkan keamanan dengan operability.

**✅ `revoke all` eksplisit pada fungsi trigger.**
[Baris 18-29](../supabase/migrations/202612210002_security_hardening.sql#L18-L29) mencabut hak eksekusi dari `public, anon, authenticated` untuk semua fungsi trigger. Detail yang menunjukkan pemahaman bahwa fungsi `security definer` adalah permukaan serangan.

**✅ Kebijakan RLS paling tidak-istimewa.**
`memberships_select_authorized` ([baris 492](../supabase/migrations/202612210002_security_hardening.sql#L492)) membatasi siswa hanya melihat barisnya sendiri, sementara guru melihat seluruh organisasi. Pemisahan yang tepat.

### 5.2 Kelemahan keamanan database yang tersisa

**D-01 — Kebijakan RLS `organizations` tidak memfilter status.**
[`organizations_select_members`](../supabase/migrations/202612210001_core_identity.sql#L580-L586) mengizinkan anggota melihat organisasi mereka **apa pun statusnya**. Organisasi berstatus `suspended` tetap terlihat dan datanya tetap dapat diakses anggotanya. Jika suspend dimaksudkan untuk menonaktifkan akses, ini adalah celah. **Prioritas: sedang.**

**D-02 — Tidak ada pembatasan jumlah organisasi per pengguna.**
Siapa pun yang terautentikasi dapat membuat organisasi tanpa batas ([policy baris 588-594](../supabase/migrations/202612210001_core_identity.sql#L588-L594)). Tanpa rate limit atau kuota, ini dapat disalahgunakan untuk membuat ribuan organisasi sampah. **Prioritas: sedang.**

**D-03 — `created_by` pada `organizations` tidak memiliki `on delete`.**
[Baris 44-45](../supabase/migrations/202612210001_core_identity.sql#L44-L45) mereferensikan `auth.users(id)` tanpa aksi `on delete`. Jika pengguna dihapus (hak subjek data), penghapusan akan **gagal** dengan error foreign key. Ini akan memblokir implementasi penghapusan akun (S-06). **Prioritas: tinggi** — menghalangi kepatuhan.

**D-04 — `classes.created_by` mereferensikan `profiles`, bukan `auth.users`.**
[Baris 109-110](../supabase/migrations/202612210001_core_identity.sql#L109-L110). Ini tidak konsisten dengan `organizations.created_by` yang mereferensikan `auth.users`. Keduanya punya konsekuensi berbeda saat penghapusan pengguna. Perlu diseragamkan. **Prioritas: sedang.**

**D-05 — Tidak ada pembersihan `class_memberships` saat organisasi dihapus secara logis.**
Penghapusan cascade sudah ditangani untuk hard delete, tetapi tidak ada konsep soft-delete yang konsisten dengan status `suspended` di organisasi. **Prioritas: rendah.**

### 5.3 Risiko skalabilitas terukur

**K-01 — `can_view_profile` akan menjadi bottleneck pada skala kelas besar.**
Tiga blok `exists` berurutan ([baris 91-129](../supabase/migrations/202612210002_security_hardening.sql#L91-L129)) dijalankan **per baris** dalam kueri daftar. Untuk halaman daftar 40 siswa: ~120 subquery. Untuk daftar 1.000 siswa: ~3.000 subquery. **Perlu `EXPLAIN ANALYZE` sebelum membangun fitur daftar siswa.** Kemungkinan solusi: denormalisasi menjadi tabel visibilitas, atau materialized view.

**K-02 — Tidak ada strategi caching untuk data yang jarang berubah.**
Profil dan keanggotaan berubah jarang tetapi dibaca setiap kunjungan. Next.js menyediakan `unstable_cache` dan revalidasi berbasis tag. Belum dipakai sama sekali.

**K-03 — Setiap halaman adalah dinamis penuh.**
Tidak ada `generateStaticParams`, tidak ada ISR. Untuk aplikasi yang bergantung pada sesi, ini wajar untuk halaman privat — tetapi halaman beranda publik dan halaman materi pembelajaran seharusnya statis/ISR. Belum ada.

**K-04 — Tidak ada batas atas jumlah anggota per organisasi.**
Tidak ada kuota. Satu organisasi dapat memiliki anggota tak terbatas, dan `has_org_role` akan dijalankan untuk setiap pemeriksaan RLS.

**K-05 — Tidak ada strategi untuk pertumbuhan data `attempts`.**
Ketika lapisan permainan dibangun, tabel `attempts` akan tumbuh paling cepat (setiap jawaban setiap siswa). Belum ada rencana partisi atau retensi. Perlu dipikirkan **sebelum** tabel itu dibuat, bukan sesudahnya.

### 5.4 Skor keamanan & skalabilitas

| Dimensi | Skor | Alasan |
|---|---|---|
| Keamanan database | **8,5/10** | Sangat kuat; kekurangan pada status filter & rantai FK |
| Keamanan aplikasi | **5,5/10** | Auth solid; tanpa CSP, rate limit, CAPTCHA, audit log |
| Kepatuhan privasi anak | **3/10** | Isolasi baik; tata kelola tidak ada |
| Skalabilitas DB | **7/10** | Indeks & pola RLS bagus; beberapa kueri berisiko |
| Skalabilitas aplikasi | **4/10** | Tanpa caching, paginasi, atau strategi pertumbuhan |
| Observability | **1/10** | Tidak ada apa pun |

---

## 6. Production Readiness Assessment

### 6.1 Matriks kesiapan

| Dimensi | Skor | Bobot | Terbobot | Penilaian |
|---|---|---|---|---|
| Kualitas kode & type safety | 8,5 | 10% | 0,85 | `tsc` + `eslint` bersih, konvensi Next 16 benar |
| Arsitektur database | 8,5 | 15% | 1,28 | Terbaik di proyek ini |
| Keamanan | 6,5 | 20% | 1,30 | DB kuat, aplikasi belum |
| Kelengkapan produk | 1,5 | 25% | 0,38 | Belum ada produk yang dapat dipakai |
| Pengalaman pengguna | 3,0 | 15% | 0,45 | Visual baik, fungsi tidak ada |
| Testing & CI | 0,0 | 10% | 0,00 | Nol |
| Observability | 0,5 | 5% | 0,03 | Nol |
| **TOTAL** | | | **4,29** | **BELUM SIAP** |

### 6.2 Kriteria "siap produksi" untuk platform anak

Standar yang saya terapkan (lebih ketat dari aplikasi biasa karena audiensnya anak):

1. Seorang anak dapat menyelesaikan satu siklus belajar penuh tanpa bantuan. → **GAGAL** (tidak ada onboarding, tidak ada gameplay)
2. Tidak ada data fiktif yang tampil sebagai data nyata. → **GAGAL** (beranda)
3. Ada jalur penghapusan data dan persetujuan orang tua. → **GAGAL**
4. Ada test otomatis untuk logika otorisasi. → **GAGAL**
5. Error di produksi dapat didiagnosis. → **GAGAL**
6. Kinerja terukur pada beban kelas nyata. → **TIDAK DIKETAHUI**
7. Ada CSP dan proteksi penyalahgunaan. → **GAGAL**

**7 dari 7 belum terpenuhi.** Ini bukan penilaian negatif terhadap kualitas pekerjaan yang sudah ada — pekerjaan itu bagus. Ini penilaian bahwa proyek berada di awal, bukan di akhir.

### 6.3 Apa yang menghalangi peluncuran

Urutan penghalang, dari yang paling menghambat:

1. **Tidak ada jalur onboarding siswa** — menghalangi *segala* pengujian dengan pengguna nyata.
2. **Tidak ada konten pembelajaran** — tidak ada yang bisa dipelajari.
3. **Tidak ada gameplay** — tidak ada yang bisa dimainkan.
4. **Tidak ada test** — tidak ada jaring pengaman untuk perubahan berikutnya.
5. **Tidak ada observability** — bug tidak akan terdeteksi.
6. **Tidak ada kepatuhan privasi anak** — risiko hukum.

### 6.4 Verifikasi teknis yang sudah dijalankan

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit` | ✅ **Bersih** — tanpa error |
| `npm run lint` | ✅ **Bersih** — tanpa peringatan |
| `npm run build` | ⚠️ **Gagal** — `EACCES` loopback Turbopack (kemungkinan artefak sandbox, lihat §2.3) |
| Konvensi Next.js 16 | ✅ **Terverifikasi** terhadap `node_modules/next/dist/docs/` |
| Inventaris berkas | 2.703 baris: 1.186 TS/TSX, 1.344 SQL, 47 CSS |
| Berkas test | ❌ Nol |
| Konfigurasi CI | ❌ Nol (`.github/` tidak ada) |

**Yang belum diverifikasi (memerlukan lingkungan Anda):** status migrasi terhadap database Supabase nyata (proyek ter-link: `koubzdjcziwdabfsluxe`), apakah `202612210002` sudah diterapkan, dan apakah `supabase/seed.sql` ada (dikonfigurasi di [config.jsonc:82](../supabase/config.jsonc#L82) tetapi berkasnya **tidak ditemukan** — ini akan menggagalkan `supabase db reset`).

---

## 7. Development Roadmap

Roadmap disusun berdasarkan **dependensi dan dampak**, bukan berdasarkan fase direktif yang abstrak. Prinsip: *jangan bangun apa pun yang tidak dapat diuji oleh pengguna nyata.*

### Tahap A — Menutup Lingkaran (Prioritas Mutlak)

**Tujuan:** seorang siswa dapat mendaftar, bergabung ke kelas, dan masuk ke dasbor yang menampilkan data nyata.
**Kriteria keberhasilan:** siswa menyelesaikan alur ini tanpa bantuan; dasbor menampilkan nol data fiktif.
**Mengapa pertama:** tanpa ini, tidak ada umpan balik pengguna yang mungkin. Semua pekerjaan lain dibangun di atas asumsi yang belum teruji.

### Tahap B — Fondasi Konten & Permainan

**Tujuan:** satu mode permainan (`quick_mission`) berfungsi end-to-end dengan bank soal nyata.
**Kriteria keberhasilan:** siswa menyelesaikan 10 soal, mendapat skor yang dihitung server-side, dan melihat hasilnya tersimpan saat memuat ulang.
**Mengapa kedua:** ini adalah unit nilai terkecil yang dapat diuji. Setelah ini berfungsi, menambah mode lain menjadi pekerjaan konfigurasi.

### Tahap C — Progres, Reward & Progression

**Tujuan:** XP, level, achievement, dan streak berfungsi dengan ledger yang dapat diaudit.
**Kriteria keberhasilan:** XP yang ditampilkan sama dengan `SUM(xp_events)`; tidak ada cara bagi klien untuk menambah XP.
**Dependensi:** Tahap B (butuh `game_sessions` untuk menghasilkan XP).

### Tahap D — Identitas Nusantara

**Tujuan:** lapisan konten Nusantara (wilayah, budaya, flora-fauna, sejarah) terisi dan terhubung ke soal.
**Kriteria keberhasilan:** minimal satu soal yang memerlukan pengetahuan kontekstual Nusantara, bukan hafalan generik.
**Mengapa di sini, bukan lebih awal:** diferensiasi produk hanya bernilai setelah ada produk. Namun **skemanya harus dirancang di Tahap B** agar tidak perlu migrasi ulang.

### Tahap E — Kesiapan Operasional

**Tujuan:** observability, test, CSP, rate limiting, audit log.
**Kriteria keberhasilan:** setiap error produksi memiliki jejak; logika otorisasi tercakup test.
**Catatan penting:** sebagian dari tahap ini (test untuk `safeRedirectPath` dan trigger otorisasi) sebaiknya **dilakukan lebih awal**, disisipkan ke Tahap A/B, karena murah dan melindungi pekerjaan berikutnya.

### Tahap F — Learning Intelligence

**Tujuan:** adaptive difficulty, analitik pembelajaran, integrasi AI.
**Dependensi:** memerlukan data `attempts` dalam jumlah memadai. **Tidak dapat dimulai sebelum ada pengguna nyata.** Membangun adaptive learning tanpa data adalah menebak.

### Tahap G — Global Readiness

**Tujuan:** i18n, a11y penuh, skalabilitas terverifikasi.
**Catatan:** ekstraksi string sebaiknya dimulai pada Tahap B, bukan ditunda ke sini. Menunda berarti menyentuh setiap berkas komponen.

---

## 8. Prioritized Implementation Backlog

Diurutkan berdasarkan **dampak ÷ usaha**, dengan dependensi diperhitungkan. Setiap item mencantumkan alasan teknis, dampak produk, risiko, dan kriteria keberhasilan.

### P0 — Pemblokir (harus selesai sebelum ada pengguna nyata)

**P0-1 · Alur onboarding siswa (kode kelas)**
- **Apa:** Server Action untuk menukar `class_code` menjadi `class_memberships`, dengan validasi di database.
- **Alasan teknis:** `classes.class_code` sudah ada, unik per organisasi, dan divalidasi formatnya ([baris 123-127](../supabase/migrations/202612210001_core_identity.sql#L123-L127)) — tetapi tidak dipakai. Policy `class_memberships_insert_authorized` **melarang siswa menambahkan dirinya sendiri** ([baris 509-519](../supabase/migrations/202612210002_security_hardening.sql#L509-L519)), sehingga ini memerlukan RPC `security definer` yang memvalidasi kode dan menambahkan keanggotaan dengan aman.
- **Dampak produk:** mengubah aplikasi yang tidak dapat dipakai menjadi produk yang dapat diuji. **Dampak tertinggi dari seluruh backlog.**
- **Risiko:** RPC `security definer` adalah permukaan serangan baru — harus memvalidasi bahwa pemanggil adalah anggota organisasi berstatus aktif, dan kode kelas belum kedaluwarsa.
- **Kriteria keberhasilan:** siswa dengan kode valid bergabung ke kelas; kode tidak valid ditolak dengan pesan ramah anak; siswa tidak dapat bergabung ke kelas organisasi lain; siswa tidak dapat bergabung dua kali.
- **Dependensi:** tidak ada.

**P0-2 · Hapus seluruh data fiktif dari beranda**
- **Apa:** ganti data hardcoded dengan data nyata, atau tampilkan keadaan kosong yang jujur.
- **Alasan teknis:** melanggar direktif §8 "Jangan membuat prototype atau fitur dummy". Nilai-nilai di [page.tsx:136-144](../src/app/page.tsx#L136-L144) tidak terhubung ke data mana pun.
- **Dampak produk:** kepercayaan. Anak yang melihat "1.250 XP" padahal ia baru mendaftar akan belajar bahwa aplikasi ini berbohong.
- **Risiko:** rendah. Jika data belum ada, tampilkan keadaan kosong yang mengajak ("Mulai petualangan pertamamu!").
- **Kriteria keberhasilan:** tidak ada angka yang tidak berasal dari database.
- **Dependensi:** untuk data nyata, memerlukan Tahap C.

**P0-3 · Perbaiki rantai FK yang memblokir penghapusan akun**
- **Apa:** tambahkan `on delete` yang tepat pada `organizations.created_by` (D-03) dan seragamkan `classes.created_by` (D-04).
- **Alasan teknis:** [baris 44-45](../supabase/migrations/202612210001_core_identity.sql#L44-L45) tanpa `on delete` akan **menggagalkan** penghapusan pengguna dengan pelanggaran FK.
- **Dampak produk:** memblokir kepatuhan UU PDP. Tanpa ini, permintaan penghapusan data tidak dapat dipenuhi.
- **Risiko:** perubahan skema memerlukan migrasi baru (jangan ubah 001/002 — ikuti pola yang sudah ditetapkan di [002 baris 8](../supabase/migrations/202612210002_security_hardening.sql#L8)). Perlu keputusan produk: apa yang terjadi pada organisasi ketika pembuatnya dihapus? (Usulan: alihkan kepemilikan atau nonaktifkan.)
- **Kriteria keberhasilan:** penghapusan pengguna berhasil tanpa error FK; tidak ada data yatim.
- **Dependensi:** keputusan produk tentang kepemilikan organisasi.

**P0-4 · Test untuk logika otorisasi & keamanan**
- **Apa:** test unit untuk `safeRedirectPath`; test integrasi untuk trigger `guard_*` dan policy RLS.
- **Alasan teknis:** logika otorisasi paling kompleks di proyek berada di SQL ([guard_org_membership_change](../supabase/migrations/202612210002_security_hardening.sql#L168) adalah ~120 baris logika hierarki) dan **sama sekali tidak teruji**. Direktif §6 menuntut automated testing.
- **Dampak produk:** memungkinkan perubahan cepat tanpa takut merusak keamanan. Prasyarat untuk semua pekerjaan berikutnya.
- **Risiko:** rendah. Membutuhkan infrastruktur test (belum ada) — usaha awal, manfaat jangka panjang.
- **Kriteria keberhasilan:** test membuktikan admin tidak dapat mempromosikan diri jadi owner; siswa tidak dapat membaca profil di luar organisasinya; `safeRedirectPath` menolak `//evil.com` dan `/\evil.com`.
- **Dependensi:** tidak ada.

### P1 — Fondasi Produk

**P1-1 · Skema kurikulum & konten (subjects, topics, learning_objectives, content_items, questions)**
- **Alasan teknis:** tanpa ini, tidak ada yang bisa dipelajari atau diujikan. Harus dirancang **sekaligus** dengan lapisan Nusantara (§3.2E) agar tidak perlu migrasi ulang.
- **Dampak produk:** membuka seluruh Fase 2 dan 4.
- **Risiko:** desain skema konten yang salah mahal untuk diubah. **Perlu review desain sebelum implementasi.**
- **Kriteria keberhasilan:** sebuah soal dapat dibuat, diterbitkan, dan terhubung ke tujuan pembelajaran tanpa perubahan kode.
- **Dependensi:** tidak ada (dapat berjalan paralel dengan P0).

**P1-2 · Mesin sesi permainan + `quick_mission` end-to-end**
- **Alasan teknis:** satu mesin, empat konfigurasi (§3.3). Membangun satu mode dengan benar lebih berharga daripada empat mode yang belum teruji.
- **Dampak produk:** unit nilai terkecil yang dapat dirasakan anak.
- **Risiko:** **kunci jawaban harus tidak dapat dibaca klien** (§3.4). Kesalahan desain di sini adalah kerentanan, bukan sekadar bug.
- **Kriteria keberhasilan:** siswa menyelesaikan sesi 10 soal; skor dihitung server-side; hasil bertahan setelah muat ulang; siswa tidak dapat membaca kunci jawaban via API.
- **Dependensi:** P1-1, P0-1 (untuk pengujian dengan pengguna nyata).

**P1-3 · Observability minimum**
- **Alasan teknis:** [`error.tsx`](../src/app/error.tsx) menangkap error tetapi tidak melaporkannya. Bug produksi akan tidak terlihat.
- **Dampak produk:** kemampuan memperbaiki masalah sebelum anak mengalaminya berulang.
- **Risiko:** rendah. Pilih satu layanan pelacakan error dan logging terstruktur.
- **Kriteria keberhasilan:** error yang disengaja di produksi menghasilkan entri yang dapat ditelusuri dengan konteks pengguna.
- **Dependensi:** tidak ada. **Murah dan berdampak tinggi — pertimbangkan menaikkan ke P0.**

**P1-4 · Kepatuhan privasi anak**
- **Alasan teknis:** memerlukan alur persetujuan wali, penghapusan akun, dan audit log (S-05, S-06, E-01).
- **Dampak produk:** izin operasi. Tanpa ini, peluncuran ke sekolah berisiko hukum.
- **Risiko:** keputusan produk dan hukum, bukan hanya teknis. Perlu masukan dari pihak yang memahami UU PDP.
- **Kriteria keberhasilan:** orang tua dapat memberikan persetujuan; akun dan seluruh data terkait dapat dihapus atas permintaan; setiap akses data anak tercatat.
- **Dependensi:** P0-3.

**P1-5 · CSP dan proteksi penyalahgunaan**
- **Alasan teknis:** S-01, S-02, S-03. Panduan CSP tersedia di `docs/app/guides/content-security-policy.md`.
- **Dampak produk:** melindungi anak dari konten yang disuntikkan.
- **Risiko:** CSP yang terlalu ketat akan mematahkan Next.js. Terapkan dalam mode `Report-Only` terlebih dahulu.
- **Kriteria keberhasilan:** CSP aktif tanpa pelanggaran di alur utama; pendaftaran dibatasi laju.
- **Dependensi:** tidak ada.

### P2 — Progres & Diferensiasi

**P2-1 · Progres, XP ledger, level, achievement**
- **Alasan teknis:** `xp_events` sebagai ledger append-only (§3.2D) agar dapat diaudit.
- **Dampak produk:** progression yang bermakna (syarat direktif §5).
- **Risiko:** desain reward yang manipulatif. **Jaga agar XP berasal dari penguasaan, bukan waktu layar.** Hindari streak yang menghukum anak yang melewatkan sehari.
- **Kriteria keberhasilan:** XP yang ditampilkan = `SUM(xp_events)`; klien tidak dapat menulis XP langsung.
- **Dependensi:** P1-2.

**P2-2 · Konten Nusantara (regions, cultural_entries, species, historical_events)**
- **Alasan teknis:** skema dirancang di P1-1, diisi di sini.
- **Dampak produk:** **ini diferensiasi inti produk** (direktif §3). Tanpa ini, Misi Nusantara adalah game kuis generik.
- **Risiko:** kualitas & akurasi konten budaya. Perlu tinjauan ahli/praktisi, bukan hanya penulisan konten. Risiko sensitivitas budaya bila representasi keliru.
- **Kriteria keberhasilan:** minimal satu pengalaman belajar yang memerlukan konteks Nusantara dan tidak dapat digantikan kuis hafalan.
- **Dependensi:** P1-1, P1-2.

**P2-3 · Aksesibilitas (A-01 s.d. A-06)**
- **Alasan teknis:** direktif §2 menuntut accessibility sebagai bagian arsitektur, bukan tambahan belakangan.
- **Dampak produk:** inklusi — termasuk anak dengan kebutuhan khusus, yang sering terlupakan di pasar Indonesia.
- **Risiko:** rendah. Sebagian besar perbaikan bersifat lokal dan murah.
- **Kriteria keberhasilan:** navigasi keyboard penuh; `aria-current` benar; kontras WCAG AA terverifikasi; `prefers-reduced-motion` dihormati.
- **Dependensi:** tidak ada. **Sebagian dapat disisipkan ke P0 secara murah.**

**P2-4 · Perbaikan kinerja RLS & caching**
- **Alasan teknis:** K-01 (`can_view_profile`), K-02 (caching), P-02 (paginasi).
- **Dampak produk:** memungkinkan kelas besar tanpa perlambatan.
- **Risiko:** optimasi prematur tanpa pengukuran. **Ukur dengan `EXPLAIN ANALYZE` sebelum mengubah.**
- **Kriteria keberhasilan:** halaman daftar 40 siswa selesai di bawah 200 ms pada data nyata.
- **Dependensi:** memerlukan data nyata untuk diukur.

### P3 — Pembersihan & Pengerasan

**P3-1 · Hapus `shares_org_with` yang yatim**
- **Alasan:** tidak dipakai policy mana pun (digantikan `can_view_profile`) dan tidak dipanggil kode aplikasi. Verifikasi impor sudah dilakukan.
- **Risiko:** rendah. Konfirmasi tidak ada dependensi eksternal sebelum menghapus.
- **Dependensi:** tidak ada.

**P3-2 · Konsolidasi tipe domain**
- **Alasan:** `GradeLevel`, `SubjectSlug`, `GameMode`, `LeaderboardScope`, `PlatformSurface`, `PlayerProgressSummary` **tidak diimpor di mana pun**. `GameMode` menduplikasi definisi kartu misi di [page.tsx:4-41](../src/app/page.tsx#L4-L41).
- **Risiko:** rendah. Sebagian akan menjadi terpakai saat P1-2/P2-1 dibangun — **jangan hapus, hubungkan.**
- **Dependensi:** P1-1, P1-2.

**P3-3 · Sediakan `supabase/seed.sql` atau nonaktifkan seed**
- **Alasan:** [config.jsonc:82](../supabase/config.jsonc#L82) mereferensikan `./seed.sql` yang **tidak ada**. `supabase db reset` akan gagal.
- **Risiko:** rendah.
- **Dependensi:** tidak ada.

**P3-4 · Filter status pada policy organisasi (D-01) & kuota organisasi (D-02)**
- **Risiko:** perlu keputusan produk tentang semantik `suspended`.
- **Dependensi:** keputusan produk.

**P3-5 · Tambahkan proyek ke version control**
- **Alasan:** `git log` mengembalikan *"not a git repository"*. Proyek ini **tidak berada di bawah version control.** Tidak ada riwayat, tidak ada kemampuan kembali, tidak ada kolaborasi.
- **Dampak:** ini adalah risiko tunggal terbesar terhadap pekerjaan yang sudah ada. Seluruh fondasi DB yang berkualitas tinggi tidak memiliki cadangan versi.
- **Risiko:** tidak ada — hanya manfaat.
- **Kriteria keberhasilan:** repositori git dengan `.gitignore` yang sudah tepat (sudah ada) dan riwayat dari kondisi saat ini.
- **Dependensi:** tidak ada. **Sangat murah, sangat penting — pertimbangkan sebagai tindakan pertama.**

**P3-6 · Tinjau `turbopack.rules` di `next.config.ts`**
- **Alasan:** konfigurasi loader Tailwind di [baris 15-22](../next.config.ts#L15-L22) adalah pola Next.js 15.x. Next.js 16 + Tailwind 4 biasanya tidak memerlukannya (tidak ada `postcss.config.mjs`). Konfigurasi ini menambah proses anak yang tidak perlu — dan justru inilah yang gagal di build saya.
- **Risiko:** mengubahnya dapat mematahkan styling. **Uji dengan `next build` dan verifikasi visual sebelum dan sesudah.**
- **Dependensi:** verifikasi build di lingkungan Anda (R-01).

---

## 9. Register Risiko

| ID | Risiko | Kemungkinan | Dampak | Mitigasi |
|---|---|---|---|---|
| R-01 | `next build` gagal karena `EACCES` loopback Turbopack | Belum diketahui | Tinggi | Verifikasi di CI/lingkungan pengembang. Jika terkonfirmasi, set `turbopackPluginRuntimeStrategy: 'workerThreads'` |
| R-02 | **Tidak ada version control** | Pasti | **Kritis** | `git init` + commit segera (P3-5) |
| R-03 | Kebocoran kunci jawaban saat lapisan permainan dibangun | Sedang | Kritis | Rancang akses `questions` dengan benar sejak awal (§3.4) |
| R-04 | `can_view_profile` melambat pada kelas besar | Sedang | Sedang | `EXPLAIN ANALYZE` sebelum fitur daftar siswa |
| R-05 | Penghapusan akun gagal karena FK (D-03) | Pasti | Tinggi | P0-3 |
| R-06 | Ketidakpatuhan UU PDP saat peluncuran | Sedang | **Kritis** | P1-4 |
| R-07 | Biaya migrasi i18n membengkak | Tinggi | Sedang | Mulai ekstraksi string di Tahap B |
| R-08 | Desain skema konten salah dan mahal diubah | Sedang | Tinggi | Review desain sebelum P1-1 diimplementasikan |
| R-09 | Reward menjadi manipulatif | Sedang | Tinggi | Pegang prinsip §3.1.3; tinjau desain reward terhadap direktif §5 |
| R-10 | Representasi budaya Nusantara yang tidak akurat | Sedang | Tinggi | Tinjauan ahli untuk konten P2-2 |
| R-11 | Migrasi diterapkan tanpa pengujian ke database produksi | Sedang | Kritis | Uji di lokal/`db reset` dulu; direktif §8 melarang perubahan produksi tanpa persetujuan |

---

## 10. Catatan Penutup

### Yang harus dijaga

Tiga aset yang **tidak boleh dirusak** oleh pengembangan berikutnya:

1. **Kualitas keamanan database.** Trigger penegakan peran, `search_path = ''`, pola `(select auth.uid())`, FK komposit. Ini di atas rata-rata untuk proyek pada tahap ini. Setiap tabel baru harus mengikuti standar yang sama.
2. **Pola auth server-side.** `requireAuth` di dalam halaman, bukan hanya mengandalkan proxy — persis yang direkomendasikan dokumentasi Next.js 16. Jangan disederhanakan.
3. **Kepatuhan konvensi Next.js 16.** `proxy.ts` bukan `middleware.ts`, `searchParams` sebagai Promise, `useActionState`. Sudah benar; jangan mundur ke pola lama.

### Yang harus dihindari

- **Jangan membangun gameplay sebelum onboarding berfungsi.** Tanpa pengguna yang dapat masuk, tidak ada yang dapat memvalidasi asumsi permainan.
- **Jangan membangun adaptive learning sebelum ada data.** Itu menebak, bukan pembelajaran mesin.
- **Jangan menunda i18n.** Setiap komponen baru menambah biaya migrasi.
- **Jangan menambah mode permainan sebelum satu mode terbukti.** Empat mode setengah jadi lebih buruk daripada satu mode yang berfungsi.

### Penilaian jujur terhadap posisi proyek

Proyek ini memiliki fondasi yang **lebih baik daripada kebanyakan proyek pada tahap yang sama** — khususnya pada keamanan database dan kepatuhan konvensi framework. Yang belum ada bukan kualitas, melainkan **produk**: tidak ada konten, tidak ada permainan, tidak ada pengguna yang dapat memakainya.

Direktif menetapkan visi platform kelas internasional. Pencapaian visi itu memerlukan dua hal yang belum ada: **substansi pedagogis** dan **pengalaman bermain**. Keduanya belum dimulai. Yang sudah ada adalah prasyaratnya — dan prasyarat itu dikerjakan dengan baik.

Langkah berikutnya bukan membangun lebih banyak infrastruktur. Langkah berikutnya adalah **menutup lingkaran**: biarkan seorang anak masuk, bergabung ke kelas, dan menjawab satu soal. Setelah itu ada sesuatu yang nyata untuk ditingkatkan.

---

*Dokumen ini dihasilkan dari audit langsung terhadap 2.703 baris kode pada 21 Desember 2026. Tidak ada perubahan kode yang dilakukan. Seluruh temuan dapat diverifikasi pada berkas dan baris yang dirujuk.*
