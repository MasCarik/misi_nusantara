-- ============================================================
-- MISI NUSANTARA — SEED DATA
-- ============================================================
--
-- Mengisi kurikulum dasar, mata pelajaran, dan contoh soal sehingga
-- `supabase db reset` menghasilkan database yang langsung dapat dipakai.
--
-- Idempoten: seluruh pernyataan memakai ON CONFLICT, sehingga seed aman
-- dijalankan berulang kali.
--
-- PERINGATAN: berkas ini hanya untuk pengembangan dan pengujian lokal.
-- JANGAN memuat kredensial produksi. Seluruh data di sini sintetis.
-- ============================================================

begin;

-- ============================================================
-- 1. MATA PELAJARAN
-- ============================================================
--
-- Kolom phases menegakkan aturan kurikulum. Perhatikan:
--   - IPAS hanya {B,C} — mata pelajaran gabungan untuk SD kelas 3-6.
--   - IPA dan IPS hanya {D,E,F} — dipisah kembali mulai SMP.
-- Trigger guard_question_curriculum akan menolak soal yang melanggar ini.

insert into public.subjects (id, name, phases, is_integrated_sd) values
  ('matematika', 'Matematika', array['A','B','C','D','E','F'], false),
  ('bahasa-indonesia', 'Bahasa Indonesia', array['A','B','C','D','E','F'], false),
  ('bahasa-inggris', 'Bahasa Inggris', array['A','B','C','D','E','F'], false),
  ('ipas', 'Ilmu Pengetahuan Alam dan Sosial (IPAS)', array['B','C'], true),
  ('ipa', 'Ilmu Pengetahuan Alam (IPA)', array['D','E','F'], false),
  ('ips', 'Ilmu Pengetahuan Sosial (IPS)', array['D','E','F'], false),
  ('pendidikan-pancasila', 'Pendidikan Pancasila', array['A','B','C','D','E','F'], false),
  ('bahasa-daerah', 'Bahasa Daerah (muatan lokal)', array['A','B','C','D','E','F'], false),
  ('seni-budaya', 'Seni dan Budaya', array['A','B','C','D','E','F'], false),
  ('pjok', 'Pendidikan Jasmani, Olahraga, dan Kesehatan', array['A','B','C','D','E','F'], false)
on conflict (id) do update
  set name = excluded.name,
      phases = excluded.phases,
      is_integrated_sd = excluded.is_integrated_sd;

-- ============================================================
-- 2. TOPIK
-- ============================================================

insert into public.topics (id, subject_id, name, description, grade_level) values
  ('11111111-0000-0000-0000-000000000001', 'matematika', 'Pecahan Senilai', 'Membandingkan dan menyederhanakan pecahan.', 4),
  ('11111111-0000-0000-0000-000000000002', 'matematika', 'Bilangan Bulat dan Prima', 'Faktor, kelipatan, dan bilangan prima.', 7),
  ('11111111-0000-0000-0000-000000000003', 'bahasa-indonesia', 'Ide Pokok Paragraf', 'Menemukan gagasan utama dalam teks.', 4),
  ('11111111-0000-0000-0000-000000000004', 'bahasa-indonesia', 'Jenis Teks', 'Narasi, deskripsi, eksposisi, persuasi.', 7),
  ('11111111-0000-0000-0000-000000000005', 'bahasa-inggris', 'Greetings and Introductions', 'Sapaan dan perkenalan dasar.', 7),
  ('11111111-0000-0000-0000-000000000006', 'ipas', 'Siklus Air', 'Perubahan wujud air di alam.', 4),
  ('11111111-0000-0000-0000-000000000007', 'ipas', 'Flora dan Fauna Nusantara', 'Keanekaragaman hayati Indonesia.', 5),
  ('11111111-0000-0000-0000-000000000008', 'ipas', 'Budaya Nusantara', 'Kekayaan budaya Indonesia.', 6),
  ('11111111-0000-0000-0000-000000000009', 'ipa', 'Suhu dan Kalor', 'Pengukuran suhu dan perpindahan kalor.', 7),
  ('11111111-0000-0000-0000-00000000000a', 'ipa', 'Fotosintesis', 'Proses tumbuhan membuat makanan.', 8),
  ('11111111-0000-0000-0000-00000000000b', 'ipa', 'Listrik', 'Kuat arus, tegangan, dan hambatan.', 9),
  ('11111111-0000-0000-0000-00000000000c', 'ips', 'Kerja Sama ASEAN', 'Negara anggota dan bentuk kerja sama.', 7),
  ('11111111-0000-0000-0000-00000000000d', 'ips', 'Kerajaan Nusantara', 'Kerajaan maritim dan pengaruhnya.', 8),
  ('11111111-0000-0000-0000-00000000000e', 'ips', 'Globalisasi', 'Dampak globalisasi bagi masyarakat.', 9)
on conflict (subject_id, grade_level, name) do update
  set description = excluded.description;

-- ============================================================
-- 3. TUJUAN PEMBELAJARAN
-- ============================================================
--
-- Setiap tujuan memetakan ke dimensi Profil Pelajar Pancasila yang
-- ditumbuhkannya. Ini yang membuat klaim pendidikan dapat diaudit.

insert into public.learning_objectives
  (id, topic_id, code, description, pancasila_dimensions) values
  ('mtk-4-pecahan', '11111111-0000-0000-0000-000000000001', 'mtk-4-pecahan',
   'Peserta didik dapat membandingkan dan menyederhanakan pecahan senilai.',
   array['bernalar-kritis']),
  ('mtk-7-bilangan-bulat', '11111111-0000-0000-0000-000000000002', 'mtk-7-bilangan-bulat',
   'Peserta didik dapat mengidentifikasi bilangan prima dan faktorisasi.',
   array['bernalar-kritis']),
  ('bi-4-ide-pokok', '11111111-0000-0000-0000-000000000003', 'bi-4-ide-pokok',
   'Peserta didik dapat menemukan ide pokok dalam paragraf.',
   array['bernalar-kritis']),
  ('bi-7-jenis-teks', '11111111-0000-0000-0000-000000000004', 'bi-7-jenis-teks',
   'Peserta didik dapat membedakan jenis teks berdasarkan tujuannya.',
   array['bernalar-kritis']),
  ('eng-7-greetings', '11111111-0000-0000-0000-000000000005', 'eng-7-greetings',
   'Peserta didik dapat menggunakan ungkapan sapaan dan perkenalan.',
   array['berkebinekaan-global']),
  ('ipas-4-siklus-air', '11111111-0000-0000-0000-000000000006', 'ipas-4-siklus-air',
   'Peserta didik dapat menjelaskan tahapan siklus air.',
   array['bernalar-kritis']),
  ('ipas-5-flora-fauna-nusantara', '11111111-0000-0000-0000-000000000007', 'ipas-5-flora-fauna-nusantara',
   'Peserta didik dapat mengidentifikasi flora dan fauna endemik Indonesia serta status konservasinya.',
   array['berkebinekaan-global', 'beriman-bertakwa-berakhlak-mulia']),
  ('ipas-6-budaya-nusantara', '11111111-0000-0000-0000-000000000008', 'ipas-6-budaya-nusantara',
   'Peserta didik dapat menghargai keanekaragaman budaya Nusantara.',
   array['berkebinekaan-global']),
  ('ipa-7-suhu-kalor', '11111111-0000-0000-0000-000000000009', 'ipa-7-suhu-kalor',
   'Peserta didik dapat menjelaskan pengukuran suhu dan perpindahan kalor.',
   array['bernalar-kritis']),
  ('ipa-8-fotosintesis', '11111111-0000-0000-0000-00000000000a', 'ipa-8-fotosintesis',
   'Peserta didik dapat menjelaskan proses fotosintesis.',
   array['bernalar-kritis']),
  ('ipa-9-listrik', '11111111-0000-0000-0000-00000000000b', 'ipa-9-listrik',
   'Peserta didik dapat menjelaskan besaran pada rangkaian listrik.',
   array['bernalar-kritis']),
  ('ips-7-kerja-sama-asean', '11111111-0000-0000-0000-00000000000c', 'ips-7-kerja-sama-asean',
   'Peserta didik dapat menjelaskan bentuk kerja sama negara ASEAN.',
   array['berkebinekaan-global']),
  ('ips-8-kerajaan-nusantara', '11111111-0000-0000-0000-00000000000d', 'ips-8-kerajaan-nusantara',
   'Peserta didik dapat menjelaskan kejayaan kerajaan maritim Nusantara.',
   array['berkebinekaan-global']),
  ('ips-9-globalisasi', '11111111-0000-0000-0000-00000000000e', 'ips-9-globalisasi',
   'Peserta didik dapat menganalisis dampak globalisasi.',
   array['bernalar-kritis', 'berkebinekaan-global'])
on conflict (id) do update
  set description = excluded.description,
      pancasila_dimensions = excluded.pancasila_dimensions;

-- ============================================================
-- 4. SOAL
-- ============================================================
--
-- Setiap soal wajib memetakan ke tujuan pembelajaran dari mapel yang sama.
-- Trigger guard_question_curriculum akan menolak soal yang mapelnya tidak
-- sah untuk jenjangnya, dan guard_question_objective menolak tujuan yang
-- berasal dari mapel berbeda.

insert into public.questions
  (id, objective_id, subject_id, grade_level, difficulty, question_type,
   prompt, options, context_ref, is_published) values
  ('mtk-4-pecahan-1', 'mtk-4-pecahan', 'matematika', 4, 2, 'multiple_choice',
   'Pecahan mana yang senilai dengan 1/2?',
   '[{"id":"a","text":"2/4"},{"id":"b","text":"1/3"},{"id":"c","text":"2/3"},{"id":"d","text":"3/4"}]'::jsonb,
   null, true),

  ('mtk-4-pecahan-2', 'mtk-4-pecahan', 'matematika', 4, 3, 'short_answer',
   'Berapa hasil dari 1/4 + 2/4? Tulis dalam bentuk paling sederhana.',
   '[]'::jsonb, null, true),

  ('mtk-7-bilangan-1', 'mtk-7-bilangan-bulat', 'matematika', 7, 3, 'multiple_choice',
   'Manakah yang merupakan bilangan prima?',
   '[{"id":"a","text":"21"},{"id":"b","text":"29"},{"id":"c","text":"33"},{"id":"d","text":"39"}]'::jsonb,
   null, true),

  ('bi-4-idepokok-1', 'bi-4-ide-pokok', 'bahasa-indonesia', 4, 2, 'multiple_choice',
   'Dalam sebuah paragraf, kalimat yang memuat inti pembicaraan disebut...',
   '[{"id":"a","text":"kalimat utama"},{"id":"b","text":"kalimat penjelas"},{"id":"c","text":"kalimat perintah"},{"id":"d","text":"kalimat tanya"}]'::jsonb,
   null, true),

  ('bi-4-idepokok-2', 'bi-4-ide-pokok', 'bahasa-indonesia', 4, 1, 'true_false',
   'Kalimat penjelas berfungsi menguraikan kalimat utama.',
   '[{"id":"a","text":"Benar"},{"id":"b","text":"Salah"}]'::jsonb,
   null, true),

  ('bi-7-teks-1', 'bi-7-jenis-teks', 'bahasa-indonesia', 7, 3, 'multiple_choice',
   'Teks yang berisi ajakan kepada pembaca disebut teks...',
   '[{"id":"a","text":"persuasi"},{"id":"b","text":"narasi"},{"id":"c","text":"deskripsi"},{"id":"d","text":"eksposisi"}]'::jsonb,
   null, true),

  ('eng-7-greeting-1', 'eng-7-greetings', 'bahasa-inggris', 7, 1, 'multiple_choice',
   'Choose the correct response: "Good morning, how are you?"',
   '[{"id":"a","text":"I am fine, thank you."},{"id":"b","text":"I am a student."},{"id":"c","text":"My name is Budi."},{"id":"d","text":"I live in Jakarta."}]'::jsonb,
   null, true),

  ('eng-7-greeting-2', 'eng-7-greetings', 'bahasa-inggris', 7, 2, 'true_false',
   '"Nice to meet you" is used when meeting someone for the first time.',
   '[{"id":"a","text":"True"},{"id":"b","text":"False"}]'::jsonb,
   null, true),

  ('ipas-4-siklusair-1', 'ipas-4-siklus-air', 'ipas', 4, 2, 'multiple_choice',
   'Perubahan air menjadi uap air karena pemanasan matahari disebut...',
   '[{"id":"a","text":"penguapan"},{"id":"b","text":"pengembunan"},{"id":"c","text":"penyerapan"},{"id":"d","text":"pembekuan"}]'::jsonb,
   null, true),

  ('ipas-5-komodo-1', 'ipas-5-flora-fauna-nusantara', 'ipas', 5, 3, 'multiple_choice',
   'Hewan endemik Indonesia yang hanya hidup alami di Nusa Tenggara dan termasuk spesies dilindungi adalah...',
   '[{"id":"a","text":"Komodo"},{"id":"b","text":"Gajah Sumatera"},{"id":"c","text":"Orangutan"},{"id":"d","text":"Badak Jawa"}]'::jsonb,
   'species-komodo', true),

  ('ipas-6-batik-1', 'ipas-6-budaya-nusantara', 'ipas', 6, 3, 'multiple_choice',
   'Kain tradisional Indonesia yang diakui UNESCO sebagai Warisan Budaya Takbenda adalah...',
   '[{"id":"a","text":"Batik"},{"id":"b","text":"Ulos"},{"id":"c","text":"Songket"},{"id":"d","text":"Tenun Ikat"}]'::jsonb,
   'cultural-batik', true),

  ('ipa-7-suhu-1', 'ipa-7-suhu-kalor', 'ipa', 7, 3, 'multiple_choice',
   'Satuan Sistem Internasional (SI) untuk suhu adalah...',
   '[{"id":"a","text":"Kelvin"},{"id":"b","text":"Celsius"},{"id":"c","text":"Fahrenheit"},{"id":"d","text":"Reamur"}]'::jsonb,
   null, true),

  ('ipa-7-suhu-2', 'ipa-7-suhu-kalor', 'ipa', 7, 2, 'true_false',
   'Air murni mendidih pada suhu 100 derajat Celsius pada tekanan 1 atmosfer.',
   '[{"id":"a","text":"Benar"},{"id":"b","text":"Salah"}]'::jsonb,
   null, true),

  ('ipa-8-fotosintesis-1', 'ipa-8-fotosintesis', 'ipa', 8, 3, 'multiple_choice',
   'Organel tempat berlangsungnya fotosintesis pada sel tumbuhan adalah...',
   '[{"id":"a","text":"kloroplas"},{"id":"b","text":"mitokondria"},{"id":"c","text":"ribosom"},{"id":"d","text":"vakuola"}]'::jsonb,
   null, true),

  ('ipa-9-listrik-1', 'ipa-9-listrik', 'ipa', 9, 3, 'multiple_choice',
   'Satuan kuat arus listrik dalam Sistem Internasional adalah...',
   '[{"id":"a","text":"ampere"},{"id":"b","text":"volt"},{"id":"c","text":"watt"},{"id":"d","text":"ohm"}]'::jsonb,
   null, true),

  ('ips-7-asean-1', 'ips-7-kerja-sama-asean', 'ips', 7, 2, 'multiple_choice',
   'ASEAN didirikan pada tahun...',
   '[{"id":"a","text":"1967"},{"id":"b","text":"1945"},{"id":"c","text":"1976"},{"id":"d","text":"1984"}]'::jsonb,
   null, true),

  ('ips-7-asean-2', 'ips-7-kerja-sama-asean', 'ips', 7, 3, 'multiple_choice',
   'Negara anggota ASEAN yang tidak memiliki garis pantai adalah...',
   '[{"id":"a","text":"Laos"},{"id":"b","text":"Kamboja"},{"id":"c","text":"Myanmar"},{"id":"d","text":"Vietnam"}]'::jsonb,
   null, true),

  ('ips-8-kerajaan-1', 'ips-8-kerajaan-nusantara', 'ips', 8, 4, 'multiple_choice',
   'Kerajaan maritim Nusantara yang mencapai puncak kejayaan pada masa Hayam Wuruk adalah...',
   '[{"id":"a","text":"Majapahit"},{"id":"b","text":"Sriwijaya"},{"id":"c","text":"Mataram Kuno"},{"id":"d","text":"Demak"}]'::jsonb,
   'historical-majapahit', true),

  ('ips-9-globalisasi-1', 'ips-9-globalisasi', 'ips', 9, 4, 'multiple_choice',
   'Dampak positif globalisasi bagi pelaku usaha kecil di Indonesia adalah...',
   '[{"id":"a","text":"jangkauan pasar yang lebih luas"},{"id":"b","text":"hilangnya pasar tradisional"},{"id":"c","text":"melemahnya budaya lokal"},{"id":"d","text":"ketergantungan pada impor"}]'::jsonb,
   null, true)
on conflict (id) do update
  set prompt = excluded.prompt,
      options = excluded.options,
      is_published = excluded.is_published;

-- ============================================================
-- 5. KUNCI JAWABAN
-- ============================================================
--
-- Tidak ada kebijakan SELECT untuk authenticated pada tabel ini. Seed berjalan
-- sebagai superuser sehingga dapat menulisnya; siswa tidak dapat membacanya.

insert into public.question_keys
  (question_id, correct_option_id, accepted_answers) values
  ('mtk-4-pecahan-1', 'a', array[]::text[]),
  ('mtk-4-pecahan-2', null, array['3/4', 'tiga per empat']),
  ('mtk-7-bilangan-1', 'b', array[]::text[]),
  ('bi-4-idepokok-1', 'a', array[]::text[]),
  ('bi-4-idepokok-2', 'a', array[]::text[]),
  ('bi-7-teks-1', 'a', array[]::text[]),
  ('eng-7-greeting-1', 'a', array[]::text[]),
  ('eng-7-greeting-2', 'a', array[]::text[]),
  ('ipas-4-siklusair-1', 'a', array[]::text[]),
  ('ipas-5-komodo-1', 'a', array[]::text[]),
  ('ipas-6-batik-1', 'a', array[]::text[]),
  ('ipa-7-suhu-1', 'a', array[]::text[]),
  ('ipa-7-suhu-2', 'a', array[]::text[]),
  ('ipa-8-fotosintesis-1', 'a', array[]::text[]),
  ('ipa-9-listrik-1', 'a', array[]::text[]),
  ('ips-7-asean-1', 'a', array[]::text[]),
  ('ips-7-asean-2', 'a', array[]::text[]),
  ('ips-8-kerajaan-1', 'a', array[]::text[]),
  ('ips-9-globalisasi-1', 'a', array[]::text[])
on conflict (question_id) do update
  set correct_option_id = excluded.correct_option_id,
      accepted_answers = excluded.accepted_answers;

commit;
