-- Rebalance the Indonesian grade 4 bank across Phase B skills. Rerunning is safe.

begin;

-- Keep an item readable when an unfinished session already contains it.

update public.questions question set is_published = false

where question.id like 'bi4-kosakata-antonim-%'

  and question.id !~ '^bi4-kosakata-antonim-d[1-5]-[1-8]$'

  and not exists (

    select 1 from public.session_question_manifest manifest

    join public.game_sessions session on session.id = manifest.session_id

    where manifest.question_id = question.id and session.status = 'in_progress'

  );

insert into public.learning_objectives (id, topic_id, code, description, pancasila_dimensions) values
  ('bi-4-teks-sastra', (select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4'), 'bi-4-teks-sastra', 'Peserta didik dapat menemukan tokoh, peristiwa, hubungan sebab, dan petunjuk sikap dalam teks sastra sederhana.', array['bernalar-kritis']::text[]),
  ('bi-4-teks-informasi', (select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4'), 'bi-4-teks-informasi', 'Peserta didik dapat memahami gagasan utama, rincian pendukung, dan simpulan dari teks informasi sederhana.', array['bernalar-kritis']::text[]),
  ('bi-4-teks-prosedur', (select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4'), 'bi-4-teks-prosedur', 'Peserta didik dapat memahami tujuan, perlengkapan, dan urutan langkah dalam teks prosedur sederhana.', array['bernalar-kritis']::text[]),
  ('bi-4-kaidah-bahasa', (select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4'), 'bi-4-kaidah-bahasa', 'Peserta didik dapat menggunakan struktur kalimat dasar, kosakata, huruf kapital, dan tanda baca dengan tepat.', array['bernalar-kritis']::text[]),
  ('bi-4-komunikasi-lisan', (select topic.id from public.topics topic where topic.subject_id = 'bahasa-indonesia' and topic.grade_level = 4 and topic.name = 'Bank utama Misi Nusantara - Kelas 4'), 'bi-4-komunikasi-lisan', 'Peserta didik dapat menanggapi, menyampaikan pendapat, dan menceritakan informasi secara santun dan jelas.', array['bernalar-kritis']::text[])
on conflict (id) do update set
  topic_id = excluded.topic_id,
  code = excluded.code,
  description = excluded.description,
  pancasila_dimensions = excluded.pancasila_dimensions;

insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values
  ('bi4-informasi-d1-1', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Jadwal piket membagi tugas menjaga kebersihan kelas"},{"id":"b","text":"Daun kering dapat diolah menjadi kompos untuk tanaman"},{"id":"c","text":"Murid kelas IV merawat dan mengamati kebun sekolah"},{"id":"d","text":"Perpustakaan keliling menyediakan layanan pinjam buku bagi warga"}]'::jsonb, null, true),
  ('bi4-informasi-d1-2', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Air hujan dapat ditampung dan digunakan untuk keperluan tertentu"},{"id":"b","text":"Jadwal piket membagi tugas menjaga kebersihan kelas"},{"id":"c","text":"Daun kering dapat diolah menjadi kompos untuk tanaman"},{"id":"d","text":"Perpustakaan keliling menyediakan layanan pinjam buku bagi warga"}]'::jsonb, null, true),
  ('bi4-informasi-d1-3', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Kelompok tari berlatih bersama agar siap tampil"},{"id":"b","text":"Perpustakaan keliling menyediakan layanan pinjam buku bagi warga"},{"id":"c","text":"Murid kelas IV merawat dan mengamati kebun sekolah"},{"id":"d","text":"Air hujan dapat ditampung dan digunakan untuk keperluan tertentu"}]'::jsonb, null, true),
  ('bi4-informasi-d1-4', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Murid kelas IV merawat dan mengamati kebun sekolah"},{"id":"b","text":"Jadwal piket membagi tugas menjaga kebersihan kelas"},{"id":"c","text":"Daun kering dapat diolah menjadi kompos untuk tanaman"},{"id":"d","text":"Perpustakaan keliling menyediakan layanan pinjam buku bagi warga"}]'::jsonb, null, true),
  ('bi4-informasi-d1-5', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Kelompok tari berlatih bersama agar siap tampil"},{"id":"b","text":"Perpustakaan keliling menyediakan layanan pinjam buku bagi warga"},{"id":"c","text":"Jadwal piket membagi tugas menjaga kebersihan kelas"},{"id":"d","text":"Daun kering dapat diolah menjadi kompos untuk tanaman"}]'::jsonb, null, true),
  ('bi4-informasi-d1-6', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.

Apa gagasan utama teks tersebut?', '[{"id":"a","text":"Jadwal piket membagi tugas menjaga kebersihan kelas"},{"id":"b","text":"Air hujan dapat ditampung dan digunakan untuk keperluan tertentu"},{"id":"c","text":"Daun kering dapat diolah menjadi kompos untuk tanaman"},{"id":"d","text":"Murid kelas IV merawat dan mengamati kebun sekolah"}]'::jsonb, null, true),
  ('bi4-informasi-d2-1', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"penari menjaga jarak saat bergerak"},{"id":"b","text":"daun dipotong kecil-kecil sebelum dicampur tanah"},{"id":"c","text":"tinggi tanaman dicatat setiap Jumat"},{"id":"d","text":"tugas dilakukan setelah pelajaran selesai"}]'::jsonb, null, true),
  ('bi4-informasi-d2-2', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"tugas dilakukan setelah pelajaran selesai"},{"id":"b","text":"air tampungan dipakai untuk menyiram tanaman"},{"id":"c","text":"tinggi tanaman dicatat setiap Jumat"},{"id":"d","text":"daun dipotong kecil-kecil sebelum dicampur tanah"}]'::jsonb, null, true),
  ('bi4-informasi-d2-3', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"tinggi tanaman dicatat setiap Jumat"},{"id":"b","text":"daun dipotong kecil-kecil sebelum dicampur tanah"},{"id":"c","text":"tugas dilakukan setelah pelajaran selesai"},{"id":"d","text":"penari menjaga jarak saat bergerak"}]'::jsonb, null, true),
  ('bi4-informasi-d2-4', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"daun dipotong kecil-kecil sebelum dicampur tanah"},{"id":"b","text":"air tampungan dipakai untuk menyiram tanaman"},{"id":"c","text":"penari menjaga jarak saat bergerak"},{"id":"d","text":"tinggi tanaman dicatat setiap Jumat"}]'::jsonb, null, true),
  ('bi4-informasi-d2-5', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"daun dipotong kecil-kecil sebelum dicampur tanah"},{"id":"b","text":"tugas dilakukan setelah pelajaran selesai"},{"id":"c","text":"air tampungan dipakai untuk menyiram tanaman"},{"id":"d","text":"kunjungan berlangsung setiap Rabu sore"}]'::jsonb, null, true),
  ('bi4-informasi-d2-6', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.

Rincian apa yang disebutkan secara langsung?', '[{"id":"a","text":"daun dipotong kecil-kecil sebelum dicampur tanah"},{"id":"b","text":"penari menjaga jarak saat bergerak"},{"id":"c","text":"tugas dilakukan setelah pelajaran selesai"},{"id":"d","text":"kunjungan berlangsung setiap Rabu sore"}]'::jsonb, null, true),
  ('bi4-informasi-d3-1', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"tumpukan kompos perlu diaduk agar bahan tercampur"},{"id":"b","text":"wadah ditutup agar air tidak kemasukan kotoran"},{"id":"c","text":"jarak dijaga supaya penari tidak bertabrakan"},{"id":"d","text":"petugas mencatat peminjam supaya buku tidak tertukar"}]'::jsonb, null, true),
  ('bi4-informasi-d3-2', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"petugas mencatat peminjam supaya buku tidak tertukar"},{"id":"b","text":"tumpukan kompos perlu diaduk agar bahan tercampur"},{"id":"c","text":"wadah ditutup agar air tidak kemasukan kotoran"},{"id":"d","text":"jarak dijaga supaya penari tidak bertabrakan"}]'::jsonb, null, true),
  ('bi4-informasi-d3-3', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"wadah ditutup agar air tidak kemasukan kotoran"},{"id":"b","text":"catatan membantu murid membandingkan pertumbuhan tanaman"},{"id":"c","text":"murid perlu memberi kabar jika tidak dapat hadir saat piket"},{"id":"d","text":"jarak dijaga supaya penari tidak bertabrakan"}]'::jsonb, null, true),
  ('bi4-informasi-d3-4', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"tumpukan kompos perlu diaduk agar bahan tercampur"},{"id":"b","text":"catatan membantu murid membandingkan pertumbuhan tanaman"},{"id":"c","text":"petugas mencatat peminjam supaya buku tidak tertukar"},{"id":"d","text":"jarak dijaga supaya penari tidak bertabrakan"}]'::jsonb, null, true),
  ('bi4-informasi-d3-5', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"wadah ditutup agar air tidak kemasukan kotoran"},{"id":"b","text":"murid perlu memberi kabar jika tidak dapat hadir saat piket"},{"id":"c","text":"jarak dijaga supaya penari tidak bertabrakan"},{"id":"d","text":"catatan membantu murid membandingkan pertumbuhan tanaman"}]'::jsonb, null, true),
  ('bi4-informasi-d3-6', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.

Hubungan sebab atau tujuan apa yang dijelaskan?', '[{"id":"a","text":"jarak dijaga supaya penari tidak bertabrakan"},{"id":"b","text":"wadah ditutup agar air tidak kemasukan kotoran"},{"id":"c","text":"murid perlu memberi kabar jika tidak dapat hadir saat piket"},{"id":"d","text":"petugas mencatat peminjam supaya buku tidak tertukar"}]'::jsonb, null, true),
  ('bi4-informasi-d4-1', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"mendengarkan aba-aba pemimpin kelompok"},{"id":"b","text":"menyiram tanaman sesuai jadwal"},{"id":"c","text":"memeriksa wadah secara berkala"},{"id":"d","text":"menyapu lantai dan merapikan meja"}]'::jsonb, null, true),
  ('bi4-informasi-d4-2', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"menyapu lantai dan merapikan meja"},{"id":"b","text":"membasahi campuran secukupnya"},{"id":"c","text":"menyiram tanaman sesuai jadwal"},{"id":"d","text":"memeriksa wadah secara berkala"}]'::jsonb, null, true),
  ('bi4-informasi-d4-3', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"memeriksa wadah secara berkala"},{"id":"b","text":"menyapu lantai dan merapikan meja"},{"id":"c","text":"membasahi campuran secukupnya"},{"id":"d","text":"mengembalikan buku pada kunjungan berikutnya"}]'::jsonb, null, true),
  ('bi4-informasi-d4-4', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"mengembalikan buku pada kunjungan berikutnya"},{"id":"b","text":"memeriksa wadah secara berkala"},{"id":"c","text":"mendengarkan aba-aba pemimpin kelompok"},{"id":"d","text":"menyiram tanaman sesuai jadwal"}]'::jsonb, null, true),
  ('bi4-informasi-d4-5', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"membasahi campuran secukupnya"},{"id":"b","text":"mengembalikan buku pada kunjungan berikutnya"},{"id":"c","text":"memeriksa wadah secara berkala"},{"id":"d","text":"mendengarkan aba-aba pemimpin kelompok"}]'::jsonb, null, true),
  ('bi4-informasi-d4-6', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.

Tindakan apa yang dilakukan dalam teks?', '[{"id":"a","text":"mengembalikan buku pada kunjungan berikutnya"},{"id":"b","text":"mendengarkan aba-aba pemimpin kelompok"},{"id":"c","text":"memeriksa wadah secara berkala"},{"id":"d","text":"membasahi campuran secukupnya"}]'::jsonb, null, true),
  ('bi4-informasi-d5-1', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Saat hujan, air dari atap rumah dapat ditampung dalam wadah bersih. Wadah harus ditutup agar tidak kemasukan kotoran. Air tampungan digunakan untuk menyiram tanaman, bukan untuk diminum. Keluarga tetap memeriksa wadah supaya air tidak menggenang terlalu lama.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"sampah daun dapat dimanfaatkan kembali"},{"id":"b","text":"air tampungan perlu digunakan dan dirawat dengan tepat"},{"id":"c","text":"pembagian tugas membuat tanggung jawab lebih jelas"},{"id":"d","text":"latihan bersama membutuhkan perhatian dan kerja sama"}]'::jsonb, null, true),
  ('bi4-informasi-d5-2', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Papan informasi sekolah memuat jadwal piket kelas. Nama kelompok ditulis pada hari tugasnya. Anggota kelompok menyapu lantai, merapikan meja, dan menghapus papan tulis setelah pelajaran selesai. Jika berhalangan, seorang murid perlu memberi tahu teman satu kelompok.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"pembagian tugas membuat tanggung jawab lebih jelas"},{"id":"b","text":"latihan bersama membutuhkan perhatian dan kerja sama"},{"id":"c","text":"air tampungan perlu digunakan dan dirawat dengan tepat"},{"id":"d","text":"sampah daun dapat dimanfaatkan kembali"}]'::jsonb, null, true),
  ('bi4-informasi-d5-3', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Kelas IV membuat kebun kecil di halaman sekolah. Mereka menanam bayam pada petak yang mendapat cukup cahaya. Setiap kelompok menyiram tanaman sesuai jadwal dan mencatat perubahan tinggi tanaman setiap Jumat. Catatan itu membantu murid membandingkan pertumbuhan tanaman.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"latihan bersama membutuhkan perhatian dan kerja sama"},{"id":"b","text":"pencatatan membantu layanan peminjaman berjalan tertib"},{"id":"c","text":"pengamatan teratur membantu melihat perubahan tanaman"},{"id":"d","text":"air tampungan perlu digunakan dan dirawat dengan tepat"}]'::jsonb, null, true),
  ('bi4-informasi-d5-4', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Perpustakaan keliling datang ke balai warga setiap Rabu sore. Anak-anak boleh meminjam satu buku dan mengembalikannya pada kunjungan berikutnya. Petugas mencatat nama peminjam agar buku tidak tertukar. Buku yang sudah dibaca dapat diceritakan kembali kepada teman.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"pembagian tugas membuat tanggung jawab lebih jelas"},{"id":"b","text":"air tampungan perlu digunakan dan dirawat dengan tepat"},{"id":"c","text":"pencatatan membantu layanan peminjaman berjalan tertib"},{"id":"d","text":"pengamatan teratur membantu melihat perubahan tanaman"}]'::jsonb, null, true),
  ('bi4-informasi-d5-5', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Kelompok tari sekolah berlatih sebelum pentas budaya. Mereka mendengarkan aba-aba pemimpin kelompok untuk mulai dan berhenti. Penari menjaga jarak agar tidak saling bertabrakan. Setelah latihan, mereka berdiskusi tentang bagian gerak yang perlu diperbaiki.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"pembagian tugas membuat tanggung jawab lebih jelas"},{"id":"b","text":"latihan bersama membutuhkan perhatian dan kerja sama"},{"id":"c","text":"pencatatan membantu layanan peminjaman berjalan tertib"},{"id":"d","text":"pengamatan teratur membantu melihat perubahan tanaman"}]'::jsonb, null, true),
  ('bi4-informasi-d5-6', 'bi-4-teks-informasi', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Di lingkungan rumah, warga mengumpulkan daun kering untuk dijadikan kompos. Daun dipotong kecil-kecil, dicampur tanah, lalu dibasahi secukupnya. Tumpukan itu diaduk berkala. Setelah berubah menjadi kompos, bahan tersebut dapat digunakan untuk menyuburkan tanaman.

Simpulan mana yang paling sesuai dengan informasi teks?', '[{"id":"a","text":"pengamatan teratur membantu melihat perubahan tanaman"},{"id":"b","text":"sampah daun dapat dimanfaatkan kembali"},{"id":"c","text":"pencatatan membantu layanan peminjaman berjalan tertib"},{"id":"d","text":"latihan bersama membutuhkan perhatian dan kerja sama"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-1', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Tanda baca yang tepat untuk kalimat ''Tolong tutup pintu ...'' adalah ...', '[{"id":"a","text":"tanda petik ('' '')"},{"id":"b","text":"tanda tanya (?)"},{"id":"c","text":"tanda koma (,)"},{"id":"d","text":"tanda titik (.)"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-2', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Tanda baca yang tepat untuk mengakhiri pertanyaan adalah ...', '[{"id":"a","text":"tanda koma (,)"},{"id":"b","text":"tanda tanya (?)"},{"id":"c","text":"tanda seru (!)"},{"id":"d","text":"tanda titik (.)"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-3', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat ''Nenek menanam bunga'' termasuk kalimat ...', '[{"id":"a","text":"transitif"},{"id":"b","text":"seru"},{"id":"c","text":"tanya"},{"id":"d","text":"intransitif"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-4', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang menulis nama orang dengan huruf kapital tepat?', '[{"id":"a","text":"Beni membaca bersama wawan."},{"id":"b","text":"siti menggambar bersama Wawan."},{"id":"c","text":"nana membaca bersama Riko."},{"id":"d","text":"Siti membaca bersama Wawan."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-5', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Objek dalam kalimat ''Tono menyusun balok'' adalah ...', '[{"id":"a","text":"di rumah"},{"id":"b","text":"balok"},{"id":"c","text":"menyusun"},{"id":"d","text":"Tono"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-6', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang memakai huruf kapital dengan benar?', '[{"id":"a","text":"Pada hari Senin, kami berlatih menari."},{"id":"b","text":"pada Senin, kami berlatih menari."},{"id":"c","text":"pada hari rabu, kami berlatih lagu."},{"id":"d","text":"Pada hari senin, kami berlatih bermain."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-7', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang tidak memerlukan objek?', '[{"id":"a","text":"Kakak menutup pintu."},{"id":"b","text":"Ibu mencuci piring."},{"id":"c","text":"Doni membaca buku."},{"id":"d","text":"Bayi itu tertawa."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-8', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang menggunakan koma untuk memisahkan sapaan?', '[{"id":"a","text":"Terima, kasih Bu Guru."},{"id":"b","text":"Terima kasih Bu, Guru."},{"id":"c","text":"Terima kasih Bu Guru,"},{"id":"d","text":"Terima kasih, Bu Guru."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-9', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang menulis nama tempat dengan huruf kapital tepat?', '[{"id":"a","text":"kami tinggal di Banda Aceh."},{"id":"b","text":"saya tinggal di Medan."},{"id":"c","text":"Kami tinggal di Padang."},{"id":"d","text":"Kami tinggal di bukittinggi."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-10', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang menggunakan tanda tanya dengan tepat?', '[{"id":"a","text":"Di mana kamu menyimpan pensil."},{"id":"b","text":"Di mana kamu menyimpan pensil?"},{"id":"c","text":"Di mana kamu menyimpan pensil!"},{"id":"d","text":"Di mana, kamu menyimpan pensil."}]'::jsonb, null, true),
  ('bi4-kaidah-d1-11', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat ''Anak-anak berlari di halaman'' termasuk kalimat ...', '[{"id":"a","text":"transitif"},{"id":"b","text":"kalimat tanpa predikat"},{"id":"c","text":"intransitif"},{"id":"d","text":"perintah dengan objek"}]'::jsonb, null, true),
  ('bi4-kaidah-d1-12', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kalimat mana yang memiliki objek setelah kata kerja?', '[{"id":"a","text":"Burung itu terbang."},{"id":"b","text":"Rina membawa bekal."},{"id":"c","text":"Rina tersenyum."},{"id":"d","text":"Adik tertidur."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-1', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang penulisan nama bulannya tepat?', '[{"id":"a","text":"ujian dimulai pada April."},{"id":"b","text":"Ujian dimulai pada bulan april dan segera selesai."},{"id":"c","text":"Ujian dimulai pada tanggal april."},{"id":"d","text":"Ujian dimulai pada bulan April."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-2', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang menyampaikan ajakan?', '[{"id":"a","text":"Buku itu ada di perpustakaan."},{"id":"b","text":"Aku sudah membaca buku."},{"id":"c","text":"Mari kita membaca di perpustakaan."},{"id":"d","text":"Kapan kita membaca di perpustakaan?"}]'::jsonb, null, true),
  ('bi4-kaidah-d3-3', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang memiliki subjek dan predikat dengan jelas?', '[{"id":"a","text":"Kucing itu tidur."},{"id":"b","text":"Di bawah pohon besar."},{"id":"c","text":"Buku cerita yang tebal."},{"id":"d","text":"Karena hujan deras."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-4', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang memakai kata penghubung urutan dengan tepat?', '[{"id":"a","text":"Meskipun itu, aduk adonan perlahan."},{"id":"b","text":"Setelah itu, aduk adonan perlahan."},{"id":"c","text":"Karena itu, aduk adonan perlahan."},{"id":"d","text":"Tetapi itu, aduk adonan perlahan."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-5', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang memakai kata ''karena'' untuk menyatakan sebab?', '[{"id":"a","text":"Jalan licin atau hujan turun."},{"id":"b","text":"Jalan licin lalu hujan turun."},{"id":"c","text":"Jalan licin tetapi hujan turun."},{"id":"d","text":"Jalan licin karena hujan turun."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-6', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang memakai tanda titik dengan tepat?', '[{"id":"a","text":"Kami membawa bekal dari rumah?"},{"id":"b","text":"Kami membawa bekal dari rumah."},{"id":"c","text":"Kami membawa bekal dari rumah!"},{"id":"d","text":"Kami membawa bekal dari rumah,"}]'::jsonb, null, true),
  ('bi4-kaidah-d3-7', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang menempatkan tanda koma setelah kata penghubung di awal?', '[{"id":"a","text":"Namun hujan, segera reda."},{"id":"b","text":"Namun; hujan segera reda."},{"id":"c","text":"Namun, hujan segera reda."},{"id":"d","text":"Namun hujan segera, reda."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-8', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata kerja berawalan ''ber-'' terdapat dalam kalimat ...', '[{"id":"a","text":"Paman berkebun pada hari Minggu."},{"id":"b","text":"Paman membaca koran."},{"id":"c","text":"Paman menanam cabai."},{"id":"d","text":"Paman menyapu halaman."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-9', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang tidak memiliki objek?', '[{"id":"a","text":"Ayah membawa tas."},{"id":"b","text":"Ayah mencuci sepeda."},{"id":"c","text":"Ayah membaca koran."},{"id":"d","text":"Ayah duduk di teras."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-10', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat perintah yang ditulis dengan tepat adalah ...', '[{"id":"a","text":"Apakah sepatu di rak?"},{"id":"b","text":"Sepatu di rak sekali."},{"id":"c","text":"Siapa yang menyimpan sepatu."},{"id":"d","text":"Simpanlah sepatu di rak."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-11', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang menggunakan tanda seru dengan tepat?', '[{"id":"a","text":"Wah, pemandangannya indah sekali!"},{"id":"b","text":"Wah, pemandangannya indah sekali."},{"id":"c","text":"Wah, pemandangannya indah sekali?"},{"id":"d","text":"Wah pemandangannya, indah sekali."}]'::jsonb, null, true),
  ('bi4-kaidah-d3-12', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat mana yang objeknya adalah ''surat''?', '[{"id":"a","text":"Mira tersenyum."},{"id":"b","text":"Surat itu panjang."},{"id":"c","text":"Mira di kelas."},{"id":"d","text":"Mira menulis surat."}]'::jsonb, null, true),
  ('bi4-kaidah-d5-1', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat mana yang urutan katanya paling jelas?', '[{"id":"a","text":"Tanaman setiap Dina pagi menyiram."},{"id":"b","text":"Setiap tanaman Dina pagi menyiram."},{"id":"c","text":"Menyiram Dina pagi tanaman setiap."},{"id":"d","text":"Dina menyiram tanaman setiap pagi."}]'::jsonb, null, true),
  ('bi4-kaidah-d5-2', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat mana yang memakai huruf kapital setelah tanda titik?', '[{"id":"a","text":"lani menutup cerita. Ia lalu merapikan meja."},{"id":"b","text":"Lani menutup buku, ia lalu merapikan meja."},{"id":"c","text":"Lani menutup buku. ia segera merapikan meja."},{"id":"d","text":"Lani menutup buku. Ia lalu merapikan meja."}]'::jsonb, null, true),
  ('bi4-kaidah-d5-3', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat mana yang menggunakan kata ''dan'' untuk menggabungkan dua kegiatan?', '[{"id":"a","text":"Raka membaca agar mencatat informasi."},{"id":"b","text":"Raka membaca karena mencatat informasi."},{"id":"c","text":"Raka membaca dan mencatat informasi."},{"id":"d","text":"Raka membaca tetapi mencatat informasi."}]'::jsonb, null, true),
  ('bi4-kaidah-d5-4', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat mana yang memiliki tanda baca dan huruf kapital yang tepat?', '[{"id":"a","text":"Di mana letak ruang UKS!"},{"id":"b","text":"Di mana letak ruang UKS?"},{"id":"c","text":"di mana letak ruang UKS."},{"id":"d","text":"Di mana, letak ruang UKS?"}]'::jsonb, null, true),
  ('bi4-kaidah-d5-5', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat ''Kakek memperbaiki kursi'' memiliki predikat ...', '[{"id":"a","text":"Kakek"},{"id":"b","text":"memperbaiki"},{"id":"c","text":"di rumah"},{"id":"d","text":"kursi"}]'::jsonb, null, true),
  ('bi4-kaidah-d5-6', 'bi-4-kaidah-bahasa', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kalimat mana yang paling tepat untuk petunjuk pada poster kebersihan?', '[{"id":"a","text":"Buanglah sampah pada tempatnya."},{"id":"b","text":"Apakah sampah ada di tempatnya?"},{"id":"c","text":"Tempatnya membuang sampah kemarin."},{"id":"d","text":"Sampah itu mungkin tempatnya."}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-1', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Teman bertanya tentang buku yang kamu baca. Jawaban yang membantu adalah ...', '[{"id":"a","text":"menyebutkan judul dan menceritakan sedikit isi buku"},{"id":"b","text":"menertawakan pertanyaannya"},{"id":"c","text":"menjawab dengan suara yang tidak terdengar"},{"id":"d","text":"mengganti topik"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-2', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Temanmu sedang menjelaskan pendapat. Sikap yang tepat adalah ...', '[{"id":"a","text":"berbicara lebih keras"},{"id":"b","text":"memotong pembicaraan"},{"id":"c","text":"mendengarkan sampai selesai sebelum menanggapi"},{"id":"d","text":"meninggalkan kelompok tanpa izin"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-3', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Saat membaca puisi di depan kelas, intonasi sebaiknya ...', '[{"id":"a","text":"selalu berteriak"},{"id":"b","text":"selalu datar tanpa jeda"},{"id":"c","text":"berubah sesuai tanda baca dan makna kalimat"},{"id":"d","text":"sangat cepat hingga kata tidak jelas"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-4', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Ketika menyampaikan pendapat, sikap tubuh yang tepat adalah ...', '[{"id":"a","text":"membelakangi pendengar"},{"id":"b","text":"menutup telinga"},{"id":"c","text":"menghadap pendengar dengan sikap tenang"},{"id":"d","text":"berjalan keluar saat berbicara"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-5', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kamu diminta menyampaikan kembali isi cerita. Cara yang tepat adalah ...', '[{"id":"a","text":"hanya menyebut warna sampul"},{"id":"b","text":"menyebut tokoh dan peristiwa penting dengan bahasamu sendiri"},{"id":"c","text":"mengarang peristiwa baru"},{"id":"d","text":"mengulang satu kata berkali-kali"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-6', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Saat menceritakan hasil pengamatan di depan kelas, volume suara sebaiknya ...', '[{"id":"a","text":"berbisik sambil membelakangi teman"},{"id":"b","text":"berteriak sekeras mungkin"},{"id":"c","text":"cukup terdengar oleh seluruh teman"},{"id":"d","text":"sangat pelan hingga tidak terdengar"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-7', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kamu tidak setuju dengan usul teman. Kalimat yang santun adalah ...', '[{"id":"a","text":"Usulmu pasti buruk."},{"id":"b","text":"Diam saja, pendapatku yang benar."},{"id":"c","text":"Aku tidak mau mendengar siapa pun."},{"id":"d","text":"Aku punya pendapat berbeda. Boleh kujelaskan alasannya?"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-8', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Temanmu lupa membawa pensil dan meminta pinjam. Jawaban santun adalah ...', '[{"id":"a","text":"Ambil saja tanpa izin."},{"id":"b","text":"Silakan pinjam pensilku, nanti kembalikan setelah dipakai."},{"id":"c","text":"Kamu selalu merepotkan."},{"id":"d","text":"Tidak usah belajar."}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-9', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Saat giliran berbicara belum tiba, kamu sebaiknya ...', '[{"id":"a","text":"berbicara bersamaan dengan pembicara"},{"id":"b","text":"mengajak teman mengobrol keras"},{"id":"c","text":"menunggu dan menyimak pembicara"},{"id":"d","text":"menyela setiap kalimat"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-10', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kamu belum memahami instruksi kelompok. Tindakan yang tepat adalah ...', '[{"id":"a","text":"menebak lalu langsung mengerjakan"},{"id":"b","text":"meminta teman mengulangi instruksi dengan sopan"},{"id":"c","text":"menyalahkan teman"},{"id":"d","text":"diam dan mengganggu kelompok lain"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-11', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Agar cerita lisan mudah diikuti, peristiwa sebaiknya disampaikan ...', '[{"id":"a","text":"hanya bagian akhir"},{"id":"b","text":"dengan mengganti tokoh setiap kalimat"},{"id":"c","text":"secara berurutan"},{"id":"d","text":"acak tanpa penjelasan"}]'::jsonb, null, true),
  ('bi4-komunikasi-d1-12', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Kamu ingin memberi tanggapan setelah teman bercerita. Awali dengan ...', '[{"id":"a","text":"Aku mendengar ceritamu tentang ..."},{"id":"b","text":"Cerita itu tidak penting."},{"id":"c","text":"Aku tidak peduli dengan ceritamu."},{"id":"d","text":"Kamu selalu salah."}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-1', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kalimat yang paling tepat untuk menutup cerita lisan adalah ...', '[{"id":"a","text":"Entah apa yang terjadi selanjutnya."},{"id":"b","text":"Di tengah cerita ada banyak kata."},{"id":"c","text":"Sebelumnya kami belum berangkat."},{"id":"d","text":"Akhirnya, kami pulang setelah semua barang dirapikan."}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-2', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kamu mendengar dua petunjuk yang berbeda. Langkah terbaik adalah ...', '[{"id":"a","text":"menyalahkan pemberi instruksi"},{"id":"b","text":"memilih salah satu secara acak"},{"id":"c","text":"bertanya kembali agar instruksinya jelas"},{"id":"d","text":"mengabaikan keduanya"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-3', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Saat menceritakan pengalaman, keterangan waktu membantu pendengar mengetahui ...', '[{"id":"a","text":"berapa harga sepatu"},{"id":"b","text":"kapan peristiwa terjadi"},{"id":"c","text":"warna suara pembicara"},{"id":"d","text":"siapa yang mencetak buku"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-4', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Teman menyampaikan kabar yang membuatnya sedih. Tanggapan yang empatik adalah ...', '[{"id":"a","text":"Itu bukan urusanku."},{"id":"b","text":"Kamu pasti penyebabnya."},{"id":"c","text":"Aku turut prihatin. Mau bercerita lebih lanjut?"},{"id":"d","text":"Jangan pernah merasa sedih."}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-5', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Saat pendapat teman berbeda dengan pendapatmu, kamu sebaiknya ...', '[{"id":"a","text":"langsung menyebut teman salah"},{"id":"b","text":"berhenti mendengarkan"},{"id":"c","text":"menanyakan alasan teman dengan nada tenang"},{"id":"d","text":"menertawakan teman"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-6', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kamu akan bercerita kepada teman yang duduk jauh. Hal yang perlu kamu lakukan adalah ...', '[{"id":"a","text":"berbisik sangat pelan"},{"id":"b","text":"membelakangi teman"},{"id":"c","text":"berbicara cukup jelas dan menghadap teman"},{"id":"d","text":"berbicara sambil menutup mulut"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-7', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Tanggapan yang sesuai setelah teman menyampaikan ide menjaga kelas adalah ...', '[{"id":"a","text":"Kita dapat membuat jadwal piket agar tugasnya terbagi."},{"id":"b","text":"Semua orang harus diam saja."},{"id":"c","text":"Idemu tidak perlu didengar."},{"id":"d","text":"Aku ingin membicarakan permainan."}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-8', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kamu ingin meminta izin berbicara dalam diskusi. Ucapan yang tepat adalah ...', '[{"id":"a","text":"Pendapatku paling penting."},{"id":"b","text":"Tidak perlu ada giliran."},{"id":"c","text":"Maaf, bolehkah saya menyampaikan pendapat?"},{"id":"d","text":"Aku bicara sekarang, semua diam."}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-9', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Saat menjelaskan cara membuat prakarya, gunakan kata seperti ...', '[{"id":"a","text":"mungkin, entah, dan terserah"},{"id":"b","text":"pertama, kemudian, dan terakhir"},{"id":"c","text":"tetapi, padahal, dan walaupun"},{"id":"d","text":"kemarin, besok, dan kapan-kapan"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-10', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Dalam presentasi, gambar sebaiknya digunakan untuk ...', '[{"id":"a","text":"mengalihkan perhatian dari topik"},{"id":"b","text":"menutupi semua tulisan"},{"id":"c","text":"menggantikan semua penjelasan lisan"},{"id":"d","text":"membantu menjelaskan informasi yang sedang dibicarakan"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-11', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Jika tidak tahu jawaban pertanyaan teman, jawaban yang jujur adalah ...', '[{"id":"a","text":"mengejek pertanyaannya"},{"id":"b","text":"Aku belum tahu. Mari kita cari informasinya bersama."},{"id":"c","text":"mengarang fakta agar terlihat tahu"},{"id":"d","text":"mengubah jawaban teman tanpa alasan"}]'::jsonb, null, true),
  ('bi4-komunikasi-d3-12', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Saat presentasi, jeda singkat setelah satu gagasan berguna untuk ...', '[{"id":"a","text":"memberi waktu kepada pendengar memahami isi"},{"id":"b","text":"membuat presentasi tidak selesai"},{"id":"c","text":"mengganti topik tanpa alasan"},{"id":"d","text":"menghilangkan semua tanda baca"}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-1', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bahasa yang tepat saat berbicara dengan guru adalah ...', '[{"id":"a","text":"bisikan yang tidak terdengar"},{"id":"b","text":"kata-kata yang sengaja membingungkan"},{"id":"c","text":"teriakan dan ejekan"},{"id":"d","text":"kata-kata yang santun dan jelas"}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-2', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Agar pendengar mengetahui kata yang penting, pembicara dapat ...', '[{"id":"a","text":"memberi tekanan suara pada kata kunci"},{"id":"b","text":"mengubah semua kata menjadi bisikan"},{"id":"c","text":"menutup suara dengan batuk"},{"id":"d","text":"mengucapkan semua kata tanpa jeda"}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-3', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kamu diminta menceritakan isi pengumuman. Informasi yang sebaiknya disebut adalah ...', '[{"id":"a","text":"kegiatan, waktu, dan tempat yang tercantum"},{"id":"b","text":"dugaan tentang hal yang tidak tertulis"},{"id":"c","text":"warna pakaian pembaca"},{"id":"d","text":"cerita lain yang tidak terkait"}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-4', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Teman meminta pendapat tentang gambar buatannya. Tanggapan yang jelas adalah ...', '[{"id":"a","text":"Kamu harus membuat gambar yang sama denganku."},{"id":"b","text":"Warna langitnya mudah terlihat; mungkin bentuk rumah bisa dibuat lebih jelas."},{"id":"c","text":"Jelek sekali."},{"id":"d","text":"Aku tidak melihat gambarnya."}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-5', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Saat membacakan dialog dua tokoh, pembaca dapat ...', '[{"id":"a","text":"membaca semua bagian tanpa jeda"},{"id":"b","text":"membedakan intonasi sesuai tokoh dan tanda baca"},{"id":"c","text":"membaca sambil berbicara dengan orang lain"},{"id":"d","text":"menghilangkan nama tokoh"}]'::jsonb, null, true),
  ('bi4-komunikasi-d5-6', 'bi-4-komunikasi-lisan', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Dalam diskusi, mencatat kata kunci membantu kamu ...', '[{"id":"a","text":"mengingat gagasan penting yang akan ditanggapi"},{"id":"b","text":"berbicara sebelum memahami topik"},{"id":"c","text":"mengabaikan pembicara"},{"id":"d","text":"mengganti isi pendapat teman"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-1', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Antonim kata "ramai" adalah?', '[{"id":"a","text":"jauh"},{"id":"b","text":"malas"},{"id":"c","text":"sepi"},{"id":"d","text":"murah"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-2', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Apa lawan kata "tipis"?', '[{"id":"a","text":"baru"},{"id":"b","text":"tebal"},{"id":"c","text":"berat"},{"id":"d","text":"besar"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-3', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Antonim kata "dekat" adalah?', '[{"id":"a","text":"malas"},{"id":"b","text":"gelap"},{"id":"c","text":"jauh"},{"id":"d","text":"sepi"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-4', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Apa lawan kata "kasar"?', '[{"id":"a","text":"tinggi"},{"id":"b","text":"dekat"},{"id":"c","text":"halus"},{"id":"d","text":"ramai"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-5', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Antonim kata "cepat" adalah?', '[{"id":"a","text":"lambat"},{"id":"b","text":"murah"},{"id":"c","text":"gelap"},{"id":"d","text":"rendah"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-6', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Apa lawan kata "kaya"?', '[{"id":"a","text":"panas"},{"id":"b","text":"basah"},{"id":"c","text":"luas"},{"id":"d","text":"miskin"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-7', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Apa lawan kata "kotor"?', '[{"id":"a","text":"ramai"},{"id":"b","text":"panas"},{"id":"c","text":"bersih"},{"id":"d","text":"tinggi"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d1-8', 'bi-4-kosakata', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Antonim kata "tebal" adalah?', '[{"id":"a","text":"murah"},{"id":"b","text":"tipis"},{"id":"c","text":"lambat"},{"id":"d","text":"lama"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-1', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Antonim kata "hidup" adalah?', '[{"id":"a","text":"berantakan"},{"id":"b","text":"tumpul"},{"id":"c","text":"kosong"},{"id":"d","text":"mati"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-2', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Antonim kata "tajam" adalah?', '[{"id":"a","text":"tumpul"},{"id":"b","text":"kalah"},{"id":"c","text":"salah"},{"id":"d","text":"ricuh"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-3', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Apa lawan kata "ricuh"?', '[{"id":"a","text":"penuh"},{"id":"b","text":"hemat"},{"id":"c","text":"damai"},{"id":"d","text":"terbuka"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-4', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Antonim kata "menang" adalah?', '[{"id":"a","text":"kalah"},{"id":"b","text":"mundur"},{"id":"c","text":"takut"},{"id":"d","text":"kosong"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-5', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Antonim kata "subur" adalah?', '[{"id":"a","text":"mundur"},{"id":"b","text":"muda"},{"id":"c","text":"absen"},{"id":"d","text":"gersang"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-6', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Apa lawan kata "pahit"?', '[{"id":"a","text":"subur"},{"id":"b","text":"menang"},{"id":"c","text":"tenang"},{"id":"d","text":"manis"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-7', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Antonim kata "rapi" adalah?', '[{"id":"a","text":"berantakan"},{"id":"b","text":"mati"},{"id":"c","text":"salah"},{"id":"d","text":"takut"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d2-8', 'bi-4-kosakata', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Apa lawan kata "kalah"?', '[{"id":"a","text":"terbuka"},{"id":"b","text":"menang"},{"id":"c","text":"sehat"},{"id":"d","text":"maju"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-1', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "tersendat" adalah?', '[{"id":"a","text":"muncul"},{"id":"b","text":"lancar"},{"id":"c","text":"nyaring"},{"id":"d","text":"pelit"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-2', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "dalam" adalah?', '[{"id":"a","text":"semrawut"},{"id":"b","text":"dangkal"},{"id":"c","text":"luang"},{"id":"d","text":"tegang"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-3', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "kuno" adalah?', '[{"id":"a","text":"dalam"},{"id":"b","text":"modern"},{"id":"c","text":"tertib"},{"id":"d","text":"sibuk"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-4', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "menyala" adalah?', '[{"id":"a","text":"padam"},{"id":"b","text":"lunak"},{"id":"c","text":"tersendat"},{"id":"d","text":"kuno"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-5', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "ceroboh" adalah?', '[{"id":"a","text":"modern"},{"id":"b","text":"muncul"},{"id":"c","text":"kendur"},{"id":"d","text":"cermat"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-6', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "merdu" adalah?', '[{"id":"a","text":"sumbang"},{"id":"b","text":"lunak"},{"id":"c","text":"padam"},{"id":"d","text":"dermawan"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-7', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "rusak" adalah?', '[{"id":"a","text":"datar"},{"id":"b","text":"merdu"},{"id":"c","text":"gagal"},{"id":"d","text":"utuh"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d3-8', 'bi-4-kosakata', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Kata yang berlawanan makna dengan "muncul" adalah?', '[{"id":"a","text":"berbahaya"},{"id":"b","text":"hilang"},{"id":"c","text":"ringkih"},{"id":"d","text":"pasif"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-1', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "tekun" adalah?', '[{"id":"a","text":"riuh"},{"id":"b","text":"mustahil"},{"id":"c","text":"bengkok"},{"id":"d","text":"abai"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-2', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "bengkok" adalah?', '[{"id":"a","text":"lincah"},{"id":"b","text":"lurus"},{"id":"c","text":"runtut"},{"id":"d","text":"tenteram"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-3', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "sunyi" adalah?', '[{"id":"a","text":"riuh"},{"id":"b","text":"gaduh"},{"id":"c","text":"langka"},{"id":"d","text":"jelas"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-4', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "lincah" adalah?', '[{"id":"a","text":"kaku"},{"id":"b","text":"bengkok"},{"id":"c","text":"landai"},{"id":"d","text":"batal"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-5', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "konsisten" adalah?', '[{"id":"a","text":"batal"},{"id":"b","text":"landai"},{"id":"c","text":"berubah-ubah"},{"id":"d","text":"bengkok"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-6', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "mustahil" adalah?', '[{"id":"a","text":"curam"},{"id":"b","text":"mungkin"},{"id":"c","text":"sunyi"},{"id":"d","text":"konsisten"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-7', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "runtut" adalah?', '[{"id":"a","text":"gaduh"},{"id":"b","text":"riuh"},{"id":"c","text":"acak"},{"id":"d","text":"batal"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d4-8', 'bi-4-kosakata', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Kata yang berlawanan makna dengan "sah" adalah?', '[{"id":"a","text":"riuh"},{"id":"b","text":"landai"},{"id":"c","text":"acak"},{"id":"d","text":"batal"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-1', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "merobohkan" adalah?', '[{"id":"a","text":"membangun"},{"id":"b","text":"mengikat"},{"id":"c","text":"menanjak"},{"id":"d","text":"datang"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-2', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "menyusut" adalah?', '[{"id":"a","text":"mengembang"},{"id":"b","text":"selatan"},{"id":"c","text":"melepas"},{"id":"d","text":"merobohkan"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-3', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "menurun" adalah?', '[{"id":"a","text":"menyusut"},{"id":"b","text":"timur"},{"id":"c","text":"utara"},{"id":"d","text":"menanjak"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-4', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "menanjak" adalah?', '[{"id":"a","text":"mengembang"},{"id":"b","text":"merobohkan"},{"id":"c","text":"menurun"},{"id":"d","text":"barat"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-5', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "hulu" adalah?', '[{"id":"a","text":"hilir"},{"id":"b","text":"menurun"},{"id":"c","text":"mengosongkan"},{"id":"d","text":"merobohkan"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-6', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "mengosongkan" adalah?', '[{"id":"a","text":"menanjak"},{"id":"b","text":"hulu"},{"id":"c","text":"mengisi"},{"id":"d","text":"utara"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-7', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "melepas" adalah?', '[{"id":"a","text":"mengisi"},{"id":"b","text":"datang"},{"id":"c","text":"mengikat"},{"id":"d","text":"timur"}]'::jsonb, null, true),
  ('bi4-kosakata-antonim-d5-8', 'bi-4-kosakata', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Kata yang berlawanan makna dengan "mengurangi" adalah?', '[{"id":"a","text":"timur"},{"id":"b","text":"membangun"},{"id":"c","text":"menambah"},{"id":"d","text":"memulai"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-1', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"membuat daftar barang yang perlu dibeli"},{"id":"b","text":"menanam biji kacang hijau"},{"id":"c","text":"membuat pembatas buku dari karton"},{"id":"d","text":"menyiram tanaman pot secukupnya"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-2', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"menyiram tanaman pot secukupnya"},{"id":"b","text":"menanam biji kacang hijau"},{"id":"c","text":"membuat daftar barang yang perlu dibeli"},{"id":"d","text":"membersihkan tangan"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-3', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"membuat pembatas buku dari karton"},{"id":"b","text":"membersihkan tangan"},{"id":"c","text":"menyiram tanaman pot secukupnya"},{"id":"d","text":"menanam biji kacang hijau"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-4', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"menyiram tanaman pot secukupnya"},{"id":"b","text":"menyiapkan tas sekolah agar barang yang diperlukan tertata"},{"id":"c","text":"membuat daftar barang yang perlu dibeli"},{"id":"d","text":"menanam biji kacang hijau"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-5', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"membuat daftar barang yang perlu dibeli"},{"id":"b","text":"membersihkan tangan"},{"id":"c","text":"membuat pembatas buku dari karton"},{"id":"d","text":"menyiapkan tas sekolah agar barang yang diperlukan tertata"}]'::jsonb, null, true),
  ('bi4-prosedur-d1-6', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.

Apa tujuan langkah-langkah tersebut?', '[{"id":"a","text":"membersihkan tangan"},{"id":"b","text":"membuat pembatas buku dari karton"},{"id":"c","text":"menyiapkan tas sekolah agar barang yang diperlukan tertata"},{"id":"d","text":"membuat daftar barang yang perlu dibeli"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-1', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"wadah berlubang, tanah, dan biji kacang hijau"},{"id":"b","text":"gembor berisi air"},{"id":"c","text":"tas sekolah, buku, dan alat tulis"},{"id":"d","text":"air bersih, sabun, dan handuk bersih"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-2', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"karton, pensil, gunting, dan pita"},{"id":"b","text":"kertas dan alat tulis"},{"id":"c","text":"air bersih, sabun, dan handuk bersih"},{"id":"d","text":"tas sekolah, buku, dan alat tulis"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-3', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"karton, pensil, gunting, dan pita"},{"id":"b","text":"wadah berlubang, tanah, dan biji kacang hijau"},{"id":"c","text":"air bersih, sabun, dan handuk bersih"},{"id":"d","text":"tas sekolah, buku, dan alat tulis"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-4', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"tas sekolah, buku, dan alat tulis"},{"id":"b","text":"gembor berisi air"},{"id":"c","text":"air bersih, sabun, dan handuk bersih"},{"id":"d","text":"kertas dan alat tulis"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-5', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"gembor berisi air"},{"id":"b","text":"karton, pensil, gunting, dan pita"},{"id":"c","text":"air bersih, sabun, dan handuk bersih"},{"id":"d","text":"wadah berlubang, tanah, dan biji kacang hijau"}]'::jsonb, null, true),
  ('bi4-prosedur-d2-6', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.

Alat atau bahan apa yang perlu disiapkan?', '[{"id":"a","text":"karton, pensil, gunting, dan pita"},{"id":"b","text":"air bersih, sabun, dan handuk bersih"},{"id":"c","text":"kertas dan alat tulis"},{"id":"d","text":"wadah berlubang, tanah, dan biji kacang hijau"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-1', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"mengeluarkan barang dari tas"},{"id":"b","text":"mengukur karton"},{"id":"c","text":"memeriksa keadaan tanah"},{"id":"d","text":"menyiapkan wadah berlubang dan tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-2', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"memeriksa keadaan tanah"},{"id":"b","text":"mengeluarkan barang dari tas"},{"id":"c","text":"membasahi tangan dengan air bersih"},{"id":"d","text":"menyiapkan wadah berlubang dan tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-3', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"mengeluarkan barang dari tas"},{"id":"b","text":"memeriksa keadaan tanah"},{"id":"c","text":"menulis barang yang dibutuhkan"},{"id":"d","text":"menyiapkan wadah berlubang dan tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-4', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"menulis barang yang dibutuhkan"},{"id":"b","text":"membasahi tangan dengan air bersih"},{"id":"c","text":"mengeluarkan barang dari tas"},{"id":"d","text":"menyiapkan wadah berlubang dan tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-5', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"mengukur karton"},{"id":"b","text":"memeriksa keadaan tanah"},{"id":"c","text":"menulis barang yang dibutuhkan"},{"id":"d","text":"menyiapkan wadah berlubang dan tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d3-6', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.

Apa langkah yang dilakukan terlebih dahulu?', '[{"id":"a","text":"mengukur karton"},{"id":"b","text":"membasahi tangan dengan air bersih"},{"id":"c","text":"menulis barang yang dibutuhkan"},{"id":"d","text":"mengeluarkan barang dari tas"}]'::jsonb, null, true),
  ('bi4-prosedur-d4-1', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"menyimpan alat tulis di tempatnya"},{"id":"b","text":"menutup biji tipis dengan tanah"},{"id":"c","text":"menggosok sela jari dan kuku"},{"id":"d","text":"menuangkan air perlahan di sekitar tanah"}]'::jsonb, null, true),
  ('bi4-prosedur-d4-2', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"menyimpan alat tulis di tempatnya"},{"id":"b","text":"menghias permukaan karton"},{"id":"c","text":"menutup biji tipis dengan tanah"},{"id":"d","text":"memeriksa persediaan di rumah"}]'::jsonb, null, true)
on conflict (id) do update set
  objective_id = excluded.objective_id,
  subject_id = excluded.subject_id,
  grade_level = excluded.grade_level,
  difficulty = excluded.difficulty,
  question_type = excluded.question_type,
  prompt = excluded.prompt,
  options = excluded.options,
  context_ref = excluded.context_ref,
  is_published = excluded.is_published;

insert into public.questions (id, objective_id, subject_id, grade_level, difficulty, question_type, prompt, options, context_ref, is_published) values
  ('bi4-prosedur-d4-3', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"memeriksa persediaan di rumah"},{"id":"b","text":"menghias permukaan karton"},{"id":"c","text":"menuangkan air perlahan di sekitar tanah"},{"id":"d","text":"menggosok sela jari dan kuku"}]'::jsonb, null, true),
  ('bi4-prosedur-d4-4', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"menggosok sela jari dan kuku"},{"id":"b","text":"menuangkan air perlahan di sekitar tanah"},{"id":"c","text":"menyimpan alat tulis di tempatnya"},{"id":"d","text":"memeriksa persediaan di rumah"}]'::jsonb, null, true),
  ('bi4-prosedur-d4-5', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"menutup biji tipis dengan tanah"},{"id":"b","text":"menghias permukaan karton"},{"id":"c","text":"menyimpan alat tulis di tempatnya"},{"id":"d","text":"memeriksa persediaan di rumah"}]'::jsonb, null, true),
  ('bi4-prosedur-d4-6', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.

Langkah mana yang dilakukan sebelum kegiatan selesai?', '[{"id":"a","text":"menyimpan alat tulis di tempatnya"},{"id":"b","text":"menggosok sela jari dan kuku"},{"id":"c","text":"menghias permukaan karton"},{"id":"d","text":"memeriksa persediaan di rumah"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-1', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Menanam kacang hijau: siapkan wadah berlubang dan tanah; masukkan tanah; tanam beberapa biji; tutup tipis dengan tanah; siram secukupnya; letakkan wadah di tempat yang mendapat cahaya.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"mengembalikan gembor ke tempatnya"},{"id":"b","text":"memasang pita pada lubang kecil"},{"id":"c","text":"mengeringkan tangan dengan handuk bersih"},{"id":"d","text":"meletakkan wadah di tempat yang mendapat cahaya"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-2', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Menyiram tanaman pot: periksa tanah terlebih dahulu; isi gembor dengan air; tuangkan air perlahan di sekitar tanah; berhenti saat air mulai keluar dari lubang pot; kembalikan gembor ke tempatnya.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"membawa daftar saat berbelanja"},{"id":"b","text":"mengembalikan gembor ke tempatnya"},{"id":"c","text":"mengeringkan tangan dengan handuk bersih"},{"id":"d","text":"memasang pita pada lubang kecil"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-3', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Mencuci tangan: basahi tangan dengan air bersih; gunakan sabun; gosok telapak, punggung tangan, sela jari, dan kuku; bilas; lalu keringkan dengan handuk bersih.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"mengeringkan tangan dengan handuk bersih"},{"id":"b","text":"membawa daftar saat berbelanja"},{"id":"c","text":"memasang pita pada lubang kecil"},{"id":"d","text":"memeriksa isi tas sebelum ditutup"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-4', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Merapikan tas sekolah: keluarkan barang dari tas; pisahkan buku sesuai jadwal; masukkan buku yang diperlukan; simpan alat tulis di tempatnya; periksa kembali sebelum tas ditutup.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"meletakkan wadah di tempat yang mendapat cahaya"},{"id":"b","text":"memeriksa isi tas sebelum ditutup"},{"id":"c","text":"memasang pita pada lubang kecil"},{"id":"d","text":"mengembalikan gembor ke tempatnya"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-5', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Membuat pembatas buku: ukur karton; gambar bentuk persegi panjang; gunting mengikuti garis dengan hati-hati; hias permukaannya; buat lubang kecil; pasang pita pada lubang.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"mengeringkan tangan dengan handuk bersih"},{"id":"b","text":"memasang pita pada lubang kecil"},{"id":"c","text":"meletakkan wadah di tempat yang mendapat cahaya"},{"id":"d","text":"mengembalikan gembor ke tempatnya"}]'::jsonb, null, true),
  ('bi4-prosedur-d5-6', 'bi-4-teks-prosedur', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Membuat daftar belanja: tulis barang yang dibutuhkan; periksa persediaan di rumah; beri tanda pada barang yang benar-benar habis; kelompokkan barang sejenis; bawa daftar saat berbelanja.

Apa tindakan terakhir dalam prosedur?', '[{"id":"a","text":"membawa daftar saat berbelanja"},{"id":"b","text":"memasang pita pada lubang kecil"},{"id":"c","text":"meletakkan wadah di tempat yang mendapat cahaya"},{"id":"d","text":"mengeringkan tangan dengan handuk bersih"}]'::jsonb, null, true),
  ('bi4-sastra-d1-1', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Bima"},{"id":"b","text":"Sari"},{"id":"c","text":"Dito"},{"id":"d","text":"Fajar"}]'::jsonb, null, true),
  ('bi4-sastra-d1-2', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Rani"},{"id":"b","text":"Bima"},{"id":"c","text":"Dito"},{"id":"d","text":"Alya"}]'::jsonb, null, true),
  ('bi4-sastra-d1-3', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Alya"},{"id":"b","text":"Sari"},{"id":"c","text":"Rani"},{"id":"d","text":"Dito"}]'::jsonb, null, true),
  ('bi4-sastra-d1-4', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Dito"},{"id":"b","text":"Bima"},{"id":"c","text":"Sari"},{"id":"d","text":"Fajar"}]'::jsonb, null, true),
  ('bi4-sastra-d1-5', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Rani"},{"id":"b","text":"Sari"},{"id":"c","text":"Bima"},{"id":"d","text":"Dito"}]'::jsonb, null, true),
  ('bi4-sastra-d1-6', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 1, 'multiple_choice', 'Bacalah teks berikut.

Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.

Siapa tokoh yang melakukan tindakan utama?', '[{"id":"a","text":"Bima"},{"id":"b","text":"Alya"},{"id":"c","text":"Sari"},{"id":"d","text":"Rani"}]'::jsonb, null, true),
  ('bi4-sastra-d2-1', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"pantai kecil"},{"id":"b","text":"perpustakaan sekolah"},{"id":"c","text":"lapangan desa"},{"id":"d","text":"halte dekat rumah"}]'::jsonb, null, true),
  ('bi4-sastra-d2-2', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"kebun nenek"},{"id":"b","text":"halte dekat rumah"},{"id":"c","text":"perpustakaan sekolah"},{"id":"d","text":"pantai kecil"}]'::jsonb, null, true),
  ('bi4-sastra-d2-3', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"halte dekat rumah"},{"id":"b","text":"pantai kecil"},{"id":"c","text":"lapangan desa"},{"id":"d","text":"perpustakaan sekolah"}]'::jsonb, null, true),
  ('bi4-sastra-d2-4', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"taman kampung"},{"id":"b","text":"halte dekat rumah"},{"id":"c","text":"lapangan desa"},{"id":"d","text":"kebun nenek"}]'::jsonb, null, true),
  ('bi4-sastra-d2-5', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"taman kampung"},{"id":"b","text":"perpustakaan sekolah"},{"id":"c","text":"kebun nenek"},{"id":"d","text":"pantai kecil"}]'::jsonb, null, true),
  ('bi4-sastra-d2-6', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 2, 'multiple_choice', 'Bacalah teks berikut.

Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.

Di mana peristiwa utama berlangsung?', '[{"id":"a","text":"halte dekat rumah"},{"id":"b","text":"taman kampung"},{"id":"c","text":"kebun nenek"},{"id":"d","text":"pantai kecil"}]'::jsonb, null, true),
  ('bi4-sastra-d3-1', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Bima membantu membawa kantong belanja"},{"id":"b","text":"Sari mengulang gerakan tari yang belum tepat"},{"id":"c","text":"Fajar memungut bungkus makanan yang tertiup angin"},{"id":"d","text":"Rani menanam bibit cabai bersama ibunya"}]'::jsonb, null, true),
  ('bi4-sastra-d3-2', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Rani menanam bibit cabai bersama ibunya"},{"id":"b","text":"Alya menemukan buku yang tertinggal"},{"id":"c","text":"Bima membantu membawa kantong belanja"},{"id":"d","text":"Sari mengulang gerakan tari yang belum tepat"}]'::jsonb, null, true),
  ('bi4-sastra-d3-3', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Alya menemukan buku yang tertinggal"},{"id":"b","text":"Dito membantu memindahkan buku dari rak yang miring"},{"id":"c","text":"Sari mengulang gerakan tari yang belum tepat"},{"id":"d","text":"Bima membantu membawa kantong belanja"}]'::jsonb, null, true),
  ('bi4-sastra-d3-4', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Alya menemukan buku yang tertinggal"},{"id":"b","text":"Bima membantu membawa kantong belanja"},{"id":"c","text":"Sari mengulang gerakan tari yang belum tepat"},{"id":"d","text":"Dito membantu memindahkan buku dari rak yang miring"}]'::jsonb, null, true),
  ('bi4-sastra-d3-5', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Alya menemukan buku yang tertinggal"},{"id":"b","text":"Sari mengulang gerakan tari yang belum tepat"},{"id":"c","text":"Rani menanam bibit cabai bersama ibunya"},{"id":"d","text":"Dito membantu memindahkan buku dari rak yang miring"}]'::jsonb, null, true),
  ('bi4-sastra-d3-6', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 3, 'multiple_choice', 'Bacalah teks berikut.

Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.

Peristiwa apa yang dilakukan tokoh?', '[{"id":"a","text":"Fajar memungut bungkus makanan yang tertiup angin"},{"id":"b","text":"Sari mengulang gerakan tari yang belum tepat"},{"id":"c","text":"Rani menanam bibit cabai bersama ibunya"},{"id":"d","text":"Bima membantu membawa kantong belanja"}]'::jsonb, null, true),
  ('bi4-sastra-d4-1', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"nenek itu kesulitan membawa dua kantong"},{"id":"b","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"},{"id":"c","text":"ia ingin gerakannya tepat saat tampil"},{"id":"d","text":"ia tidak ingin sampah masuk ke air"}]'::jsonb, null, true),
  ('bi4-sastra-d4-2', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"ia tidak ingin sampah masuk ke air"},{"id":"b","text":"ia ingin gerakannya tepat saat tampil"},{"id":"c","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"},{"id":"d","text":"nenek itu kesulitan membawa dua kantong"}]'::jsonb, null, true),
  ('bi4-sastra-d4-3', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"},{"id":"b","text":"rak yang miring dapat membuat buku jatuh"},{"id":"c","text":"ia tidak ingin sampah masuk ke air"},{"id":"d","text":"di halaman pertama tertulis nama pemilik buku"}]'::jsonb, null, true),
  ('bi4-sastra-d4-4', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"di halaman pertama tertulis nama pemilik buku"},{"id":"b","text":"nenek itu kesulitan membawa dua kantong"},{"id":"c","text":"ia tidak ingin sampah masuk ke air"},{"id":"d","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"}]'::jsonb, null, true),
  ('bi4-sastra-d4-5', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"nenek itu kesulitan membawa dua kantong"},{"id":"b","text":"rak yang miring dapat membuat buku jatuh"},{"id":"c","text":"di halaman pertama tertulis nama pemilik buku"},{"id":"d","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"}]'::jsonb, null, true),
  ('bi4-sastra-d4-6', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 4, 'multiple_choice', 'Bacalah teks berikut.

Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.

Mengapa tindakan itu dilakukan?', '[{"id":"a","text":"di halaman pertama tertulis nama pemilik buku"},{"id":"b","text":"rak yang miring dapat membuat buku jatuh"},{"id":"c","text":"bibit perlu ditanam dengan hati-hati agar akarnya tidak rusak"},{"id":"d","text":"ia ingin gerakannya tepat saat tampil"}]'::jsonb, null, true),
  ('bi4-sastra-d5-1', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Fajar bermain di pantai kecil bersama sepupunya. Ia melihat bungkus makanan terbawa angin menuju air. Fajar mengambil bungkus itu dan membuangnya ke tempat sampah. Sepupunya lalu ikut memungut sampah di sekitar tikar mereka.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"teliti dan bertanggung jawab"},{"id":"b","text":"peduli menjaga kebersihan lingkungan"},{"id":"c","text":"tekun dan mau menerima bantuan"},{"id":"d","text":"jujur dan suka menolong"}]'::jsonb, null, true),
  ('bi4-sastra-d5-2', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Dito berkunjung ke perpustakaan sekolah untuk mengembalikan buku cerita. Ketika melihat rak yang miring, ia memanggil petugas, lalu membantu memindahkan buku ke meja. Petugas memperbaiki rak sebelum buku disusun kembali. Dito kemudian memilih buku baru untuk dibaca.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"tekun dan mau menerima bantuan"},{"id":"b","text":"peduli menjaga kebersihan lingkungan"},{"id":"c","text":"teliti dan bertanggung jawab"},{"id":"d","text":"peduli terhadap keselamatan dan barang bersama"}]'::jsonb, null, true),
  ('bi4-sastra-d5-3', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Di halte dekat rumah, Bima melihat seorang nenek kesulitan membawa dua kantong belanja. Bima menawarkan diri membawakan satu kantong sampai rumah nenek itu. Nenek menerima tawaran tersebut dan menunjukkan jalan. Bima tetap berjalan di sisi yang aman.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"perhatian dan santun kepada orang lain"},{"id":"b","text":"peduli terhadap keselamatan dan barang bersama"},{"id":"c","text":"jujur dan suka menolong"},{"id":"d","text":"teliti dan bertanggung jawab"}]'::jsonb, null, true),
  ('bi4-sastra-d5-4', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Sepulang sekolah, Alya melihat sebuah buku tertinggal di bangku taman kampung. Ia membuka halaman pertama dan menemukan nama pemiliknya, Raka. Alya membawa buku itu ke pos ronda agar Raka dapat mengambilnya. Sore harinya, Raka datang dan berterima kasih.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"jujur dan suka menolong"},{"id":"b","text":"teliti dan bertanggung jawab"},{"id":"c","text":"tekun dan mau menerima bantuan"},{"id":"d","text":"perhatian dan santun kepada orang lain"}]'::jsonb, null, true),
  ('bi4-sastra-d5-5', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Sari berlatih menari di lapangan desa untuk acara perpisahan kelas. Saat musik berhenti, ia mengulang bagian gerakan yang belum tepat. Temannya menawarkan bantuan menghitung ketukan. Setelah beberapa kali mencoba, gerakan Sari menjadi lebih teratur.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"peduli menjaga kebersihan lingkungan"},{"id":"b","text":"peduli terhadap keselamatan dan barang bersama"},{"id":"c","text":"jujur dan suka menolong"},{"id":"d","text":"tekun dan mau menerima bantuan"}]'::jsonb, null, true),
  ('bi4-sastra-d5-6', 'bi-4-teks-sastra', 'bahasa-indonesia', 4, 5, 'multiple_choice', 'Bacalah teks berikut.

Rani dan ibunya menanam bibit cabai di kebun nenek. Rani membuat lubang kecil, lalu menaruh bibit tanpa menarik batangnya. Ibu menutup akar dengan tanah dan menyiramnya. Rani memasang tanda agar bibit itu tidak terinjak.

Sikap apa yang paling didukung oleh tindakan tokoh?', '[{"id":"a","text":"jujur dan suka menolong"},{"id":"b","text":"peduli terhadap keselamatan dan barang bersama"},{"id":"c","text":"teliti dan bertanggung jawab"},{"id":"d","text":"tekun dan mau menerima bantuan"}]'::jsonb, null, true)
on conflict (id) do update set
  objective_id = excluded.objective_id,
  subject_id = excluded.subject_id,
  grade_level = excluded.grade_level,
  difficulty = excluded.difficulty,
  question_type = excluded.question_type,
  prompt = excluded.prompt,
  options = excluded.options,
  context_ref = excluded.context_ref,
  is_published = excluded.is_published;

insert into public.question_keys (question_id, correct_option_id, accepted_answers) values
  ('bi4-informasi-d1-1', 'b', '{}'),
  ('bi4-informasi-d1-2', 'd', '{}'),
  ('bi4-informasi-d1-3', 'd', '{}'),
  ('bi4-informasi-d1-4', 'a', '{}'),
  ('bi4-informasi-d1-5', 'a', '{}'),
  ('bi4-informasi-d1-6', 'a', '{}'),
  ('bi4-informasi-d2-1', 'c', '{}'),
  ('bi4-informasi-d2-2', 'd', '{}'),
  ('bi4-informasi-d2-3', 'd', '{}'),
  ('bi4-informasi-d2-4', 'b', '{}'),
  ('bi4-informasi-d2-5', 'd', '{}'),
  ('bi4-informasi-d2-6', 'c', '{}'),
  ('bi4-informasi-d3-1', 'd', '{}'),
  ('bi4-informasi-d3-2', 'b', '{}'),
  ('bi4-informasi-d3-3', 'c', '{}'),
  ('bi4-informasi-d3-4', 'b', '{}'),
  ('bi4-informasi-d3-5', 'c', '{}'),
  ('bi4-informasi-d3-6', 'b', '{}'),
  ('bi4-informasi-d4-1', 'b', '{}'),
  ('bi4-informasi-d4-2', 'd', '{}'),
  ('bi4-informasi-d4-3', 'b', '{}'),
  ('bi4-informasi-d4-4', 'a', '{}'),
  ('bi4-informasi-d4-5', 'a', '{}'),
  ('bi4-informasi-d4-6', 'b', '{}'),
  ('bi4-informasi-d5-1', 'b', '{}'),
  ('bi4-informasi-d5-2', 'a', '{}'),
  ('bi4-informasi-d5-3', 'c', '{}'),
  ('bi4-informasi-d5-4', 'c', '{}'),
  ('bi4-informasi-d5-5', 'b', '{}'),
  ('bi4-informasi-d5-6', 'b', '{}'),
  ('bi4-kaidah-d1-1', 'd', '{}'),
  ('bi4-kaidah-d1-2', 'b', '{}'),
  ('bi4-kaidah-d1-3', 'a', '{}'),
  ('bi4-kaidah-d1-4', 'd', '{}'),
  ('bi4-kaidah-d1-5', 'b', '{}'),
  ('bi4-kaidah-d1-6', 'a', '{}'),
  ('bi4-kaidah-d1-7', 'd', '{}'),
  ('bi4-kaidah-d1-8', 'd', '{}'),
  ('bi4-kaidah-d1-9', 'c', '{}'),
  ('bi4-kaidah-d1-10', 'b', '{}'),
  ('bi4-kaidah-d1-11', 'c', '{}'),
  ('bi4-kaidah-d1-12', 'b', '{}'),
  ('bi4-kaidah-d3-1', 'd', '{}'),
  ('bi4-kaidah-d3-2', 'c', '{}'),
  ('bi4-kaidah-d3-3', 'a', '{}'),
  ('bi4-kaidah-d3-4', 'b', '{}'),
  ('bi4-kaidah-d3-5', 'd', '{}'),
  ('bi4-kaidah-d3-6', 'b', '{}'),
  ('bi4-kaidah-d3-7', 'c', '{}'),
  ('bi4-kaidah-d3-8', 'a', '{}'),
  ('bi4-kaidah-d3-9', 'd', '{}'),
  ('bi4-kaidah-d3-10', 'd', '{}'),
  ('bi4-kaidah-d3-11', 'a', '{}'),
  ('bi4-kaidah-d3-12', 'd', '{}'),
  ('bi4-kaidah-d5-1', 'd', '{}'),
  ('bi4-kaidah-d5-2', 'd', '{}'),
  ('bi4-kaidah-d5-3', 'c', '{}'),
  ('bi4-kaidah-d5-4', 'b', '{}'),
  ('bi4-kaidah-d5-5', 'b', '{}'),
  ('bi4-kaidah-d5-6', 'a', '{}'),
  ('bi4-komunikasi-d1-1', 'a', '{}'),
  ('bi4-komunikasi-d1-2', 'c', '{}'),
  ('bi4-komunikasi-d1-3', 'c', '{}'),
  ('bi4-komunikasi-d1-4', 'c', '{}'),
  ('bi4-komunikasi-d1-5', 'b', '{}'),
  ('bi4-komunikasi-d1-6', 'c', '{}'),
  ('bi4-komunikasi-d1-7', 'd', '{}'),
  ('bi4-komunikasi-d1-8', 'b', '{}'),
  ('bi4-komunikasi-d1-9', 'c', '{}'),
  ('bi4-komunikasi-d1-10', 'b', '{}'),
  ('bi4-komunikasi-d1-11', 'c', '{}'),
  ('bi4-komunikasi-d1-12', 'a', '{}'),
  ('bi4-komunikasi-d3-1', 'd', '{}'),
  ('bi4-komunikasi-d3-2', 'c', '{}'),
  ('bi4-komunikasi-d3-3', 'b', '{}'),
  ('bi4-komunikasi-d3-4', 'c', '{}'),
  ('bi4-komunikasi-d3-5', 'c', '{}'),
  ('bi4-komunikasi-d3-6', 'c', '{}'),
  ('bi4-komunikasi-d3-7', 'a', '{}'),
  ('bi4-komunikasi-d3-8', 'c', '{}'),
  ('bi4-komunikasi-d3-9', 'b', '{}'),
  ('bi4-komunikasi-d3-10', 'd', '{}'),
  ('bi4-komunikasi-d3-11', 'b', '{}'),
  ('bi4-komunikasi-d3-12', 'a', '{}'),
  ('bi4-komunikasi-d5-1', 'd', '{}'),
  ('bi4-komunikasi-d5-2', 'a', '{}'),
  ('bi4-komunikasi-d5-3', 'a', '{}'),
  ('bi4-komunikasi-d5-4', 'b', '{}'),
  ('bi4-komunikasi-d5-5', 'b', '{}'),
  ('bi4-komunikasi-d5-6', 'a', '{}'),
  ('bi4-kosakata-antonim-d1-1', 'c', '{}'),
  ('bi4-kosakata-antonim-d1-2', 'b', '{}'),
  ('bi4-kosakata-antonim-d1-3', 'c', '{}'),
  ('bi4-kosakata-antonim-d1-4', 'c', '{}'),
  ('bi4-kosakata-antonim-d1-5', 'a', '{}'),
  ('bi4-kosakata-antonim-d1-6', 'd', '{}'),
  ('bi4-kosakata-antonim-d1-7', 'c', '{}'),
  ('bi4-kosakata-antonim-d1-8', 'b', '{}'),
  ('bi4-kosakata-antonim-d2-1', 'd', '{}'),
  ('bi4-kosakata-antonim-d2-2', 'a', '{}'),
  ('bi4-kosakata-antonim-d2-3', 'c', '{}'),
  ('bi4-kosakata-antonim-d2-4', 'a', '{}'),
  ('bi4-kosakata-antonim-d2-5', 'd', '{}'),
  ('bi4-kosakata-antonim-d2-6', 'd', '{}'),
  ('bi4-kosakata-antonim-d2-7', 'a', '{}'),
  ('bi4-kosakata-antonim-d2-8', 'b', '{}'),
  ('bi4-kosakata-antonim-d3-1', 'b', '{}'),
  ('bi4-kosakata-antonim-d3-2', 'b', '{}'),
  ('bi4-kosakata-antonim-d3-3', 'b', '{}'),
  ('bi4-kosakata-antonim-d3-4', 'a', '{}'),
  ('bi4-kosakata-antonim-d3-5', 'd', '{}'),
  ('bi4-kosakata-antonim-d3-6', 'a', '{}'),
  ('bi4-kosakata-antonim-d3-7', 'd', '{}'),
  ('bi4-kosakata-antonim-d3-8', 'b', '{}'),
  ('bi4-kosakata-antonim-d4-1', 'd', '{}'),
  ('bi4-kosakata-antonim-d4-2', 'b', '{}'),
  ('bi4-kosakata-antonim-d4-3', 'a', '{}'),
  ('bi4-kosakata-antonim-d4-4', 'a', '{}'),
  ('bi4-kosakata-antonim-d4-5', 'c', '{}'),
  ('bi4-kosakata-antonim-d4-6', 'b', '{}'),
  ('bi4-kosakata-antonim-d4-7', 'c', '{}'),
  ('bi4-kosakata-antonim-d4-8', 'd', '{}'),
  ('bi4-kosakata-antonim-d5-1', 'a', '{}'),
  ('bi4-kosakata-antonim-d5-2', 'a', '{}'),
  ('bi4-kosakata-antonim-d5-3', 'd', '{}'),
  ('bi4-kosakata-antonim-d5-4', 'c', '{}'),
  ('bi4-kosakata-antonim-d5-5', 'a', '{}'),
  ('bi4-kosakata-antonim-d5-6', 'c', '{}'),
  ('bi4-kosakata-antonim-d5-7', 'c', '{}'),
  ('bi4-kosakata-antonim-d5-8', 'c', '{}'),
  ('bi4-prosedur-d1-1', 'd', '{}'),
  ('bi4-prosedur-d1-2', 'c', '{}'),
  ('bi4-prosedur-d1-3', 'b', '{}'),
  ('bi4-prosedur-d1-4', 'd', '{}'),
  ('bi4-prosedur-d1-5', 'd', '{}'),
  ('bi4-prosedur-d1-6', 'b', '{}'),
  ('bi4-prosedur-d2-1', 'c', '{}'),
  ('bi4-prosedur-d2-2', 'b', '{}'),
  ('bi4-prosedur-d2-3', 'a', '{}'),
  ('bi4-prosedur-d2-4', 'b', '{}'),
  ('bi4-prosedur-d2-5', 'c', '{}'),
  ('bi4-prosedur-d2-6', 'd', '{}'),
  ('bi4-prosedur-d3-1', 'd', '{}'),
  ('bi4-prosedur-d3-2', 'a', '{}'),
  ('bi4-prosedur-d3-3', 'a', '{}'),
  ('bi4-prosedur-d3-4', 'b', '{}'),
  ('bi4-prosedur-d3-5', 'c', '{}'),
  ('bi4-prosedur-d3-6', 'a', '{}'),
  ('bi4-prosedur-d4-1', 'd', '{}'),
  ('bi4-prosedur-d4-2', 'c', '{}')
on conflict (question_id) do update set
  correct_option_id = excluded.correct_option_id,
  accepted_answers = excluded.accepted_answers;

insert into public.question_keys (question_id, correct_option_id, accepted_answers) values
  ('bi4-prosedur-d4-3', 'd', '{}'),
  ('bi4-prosedur-d4-4', 'd', '{}'),
  ('bi4-prosedur-d4-5', 'c', '{}'),
  ('bi4-prosedur-d4-6', 'c', '{}'),
  ('bi4-prosedur-d5-1', 'd', '{}'),
  ('bi4-prosedur-d5-2', 'b', '{}'),
  ('bi4-prosedur-d5-3', 'a', '{}'),
  ('bi4-prosedur-d5-4', 'b', '{}'),
  ('bi4-prosedur-d5-5', 'b', '{}'),
  ('bi4-prosedur-d5-6', 'a', '{}'),
  ('bi4-sastra-d1-1', 'c', '{}'),
  ('bi4-sastra-d1-2', 'b', '{}'),
  ('bi4-sastra-d1-3', 'a', '{}'),
  ('bi4-sastra-d1-4', 'd', '{}'),
  ('bi4-sastra-d1-5', 'a', '{}'),
  ('bi4-sastra-d1-6', 'c', '{}'),
  ('bi4-sastra-d2-1', 'b', '{}'),
  ('bi4-sastra-d2-2', 'd', '{}'),
  ('bi4-sastra-d2-3', 'c', '{}'),
  ('bi4-sastra-d2-4', 'a', '{}'),
  ('bi4-sastra-d2-5', 'c', '{}'),
  ('bi4-sastra-d2-6', 'a', '{}'),
  ('bi4-sastra-d3-1', 'a', '{}'),
  ('bi4-sastra-d3-2', 'a', '{}'),
  ('bi4-sastra-d3-3', 'c', '{}'),
  ('bi4-sastra-d3-4', 'a', '{}'),
  ('bi4-sastra-d3-5', 'd', '{}'),
  ('bi4-sastra-d3-6', 'a', '{}'),
  ('bi4-sastra-d4-1', 'd', '{}'),
  ('bi4-sastra-d4-2', 'b', '{}'),
  ('bi4-sastra-d4-3', 'd', '{}'),
  ('bi4-sastra-d4-4', 'd', '{}'),
  ('bi4-sastra-d4-5', 'a', '{}'),
  ('bi4-sastra-d4-6', 'b', '{}'),
  ('bi4-sastra-d5-1', 'b', '{}'),
  ('bi4-sastra-d5-2', 'd', '{}'),
  ('bi4-sastra-d5-3', 'a', '{}'),
  ('bi4-sastra-d5-4', 'a', '{}'),
  ('bi4-sastra-d5-5', 'd', '{}'),
  ('bi4-sastra-d5-6', 'c', '{}')
on conflict (question_id) do update set
  correct_option_id = excluded.correct_option_id,
  accepted_answers = excluded.accepted_answers;

commit;
