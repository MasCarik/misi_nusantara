-- Extend Informatics routes with data modelling, testing, and responsible digital practice.
begin;

do $wave$
declare
  editor_id uuid;
  lesson record;
  topic_id_value uuid;
  objective_id_value text;
  next_order smallint;
  stages_value jsonb;
begin
  select account.id into editor_id from auth.users account
  where pg_catalog.lower(account.email)='jrjoehero@gmail.com'
    and account.email_confirmed_at is not null limit 1;
  if editor_id is null then raise exception 'Verified Misi Nusantara content editor is required.'; end if;

  for lesson in select * from (values
    ('lmsi2-grade7-data-model',7::smallint,'Membuat model data sederhana','Model data memilih informasi penting dan hubungan antarbagian untuk menjawab pertanyaan. Model yang baik mengabaikan rincian yang tidak diperlukan tetapi menjaga data penting.','Untuk daftar buku pinjaman, judul, peminjam, dan tanggal kembali lebih berguna daripada warna tas peminjam.','Sekolah ingin mengetahui buku mana yang harus segera dikembalikan. Data yang paling perlu dicatat adalah ...','[{"id":"a","text":"Judul buku, nama peminjam, dan tanggal jatuh tempo"},{"id":"b","text":"Warna tas dan makanan favorit peminjam"},{"id":"c","text":"Nama teman yang tidak meminjam buku"},{"id":"d","text":"Gambar sampul tanpa tanggal pinjam"}]'::jsonb,'a','Pilih data yang membantu menjawab kapan buku harus kembali dan siapa peminjamnya.','Judul, peminjam, dan tanggal jatuh tempo langsung mendukung pencarian buku yang perlu dikembalikan.'),
    ('lmsi2-grade7-test-cases',7::smallint,'Menguji algoritma dengan beberapa masukan','Pengujian memakai masukan yang mewakili keadaan normal dan batas yang mungkin terjadi. Hasil yang diharapkan ditentukan sebelum membandingkannya dengan keluaran program.','Algoritma yang menghitung total perlu diuji pada satu barang, beberapa barang, dan daftar kosong jika daftar kosong diperbolehkan.','Program mencari nilai terbesar. Mengapa daftar berisi satu nilai perlu menjadi salah satu uji?','[{"id":"a","text":"Untuk memastikan kasus sederhana juga menghasilkan nilai terbesar yang benar"},{"id":"b","text":"Agar program dapat mengabaikan semua data"},{"id":"c","text":"Karena setiap program hanya boleh menerima satu data"},{"id":"d","text":"Untuk mengganti aturan program setelah melihat hasil"}]'::jsonb,'a','Uji masukan sederhana dapat menemukan asumsi yang belum diperiksa.','Satu nilai adalah masukan sah yang memastikan program tetap menangani kasus paling sederhana.'),
    ('lmsi2-grade8-abstraction',8::smallint,'Memilih abstraksi untuk menyelesaikan masalah','Abstraksi mempertahankan ciri yang dibutuhkan untuk tugas dan mengabaikan detail yang tidak memengaruhi solusi. Pilihan abstraksi bergantung pada pertanyaan.','Peta rute bus menampilkan jalan dan halte, tetapi tidak perlu menggambar setiap pohon di sepanjang jalan.','Untuk merancang rute evakuasi sekolah, informasi yang perlu dipertahankan adalah ...','[{"id":"a","text":"Ruang, jalur keluar, penghalang, dan titik kumpul"},{"id":"b","text":"Warna sepatu setiap siswa"},{"id":"c","text":"Merek semua tas di kelas"},{"id":"d","text":"Menu makan siang minggu depan"}]'::jsonb,'a','Pertahankan informasi yang berpengaruh pada keselamatan rute.','Ruang, jalur, penghalang, dan titik kumpul menentukan apakah rute evakuasi dapat digunakan.'),
    ('lmsi2-grade8-debug-systematic',8::smallint,'Menelusuri kesalahan program secara sistematis','Debugging dimulai dengan mengulang masalah, mencatat masukan dan keluaran, lalu memeriksa bagian kecil yang mungkin menyebabkan perbedaan.','Jika penghitung melompat dua angka, bandingkan nilai sebelum dan sesudah satu langkah untuk menemukan pembaruan yang berulang.','Program memberi hasil berbeda dari yang diharapkan. Langkah awal yang paling membantu adalah ...','[{"id":"a","text":"Mengulang dengan masukan yang dicatat lalu membandingkan keluaran dengan hasil harapan"},{"id":"b","text":"Menghapus seluruh program tanpa melihat gejalanya"},{"id":"c","text":"Mengubah banyak bagian sekaligus"},{"id":"d","text":"Menyatakan perangkat pasti rusak"}]'::jsonb,'a','Catat kasus yang gagal agar perubahan dapat diuji kembali.','Masukan dan keluaran yang tercatat membantu menemukan letak masalah serta memastikan perbaikan.'),
    ('lmsi2-grade9-security-threat-model',9::smallint,'Memetakan risiko dan perlindungan data','Perancangan digital yang aman mengenali data yang dikumpulkan, siapa yang membutuhkannya, risiko penyalahgunaan, dan cara membatasi akses.','Aplikasi klub cukup menyimpan nama anggota serta jadwal kegiatan; lokasi rumah lengkap tidak diperlukan untuk mengirim pengumuman.','Aplikasi klub meminta alamat rumah lengkap untuk mengirim jadwal latihan. Tinjauan privasi yang tepat adalah ...','[{"id":"a","text":"Menilai apakah data itu benar-benar diperlukan dan membatasi pengumpulan serta akses"},{"id":"b","text":"Mengumpulkan sebanyak mungkin data untuk berjaga-jaga"},{"id":"c","text":"Membagikan data semua anggota ke publik"},{"id":"d","text":"Mengabaikan alasan dan lama penyimpanan data"}]'::jsonb,'a','Mulai dari tujuan layanan dan data minimum yang dibutuhkan.','Mengumpulkan data seperlunya dan membatasi akses mengurangi paparan tanpa menghambat fungsi pengumuman.'),
    ('lmsi2-grade9-project-evaluation',9::smallint,'Mengevaluasi solusi digital dengan bukti pengguna','Evaluasi solusi membandingkan kebutuhan awal, hasil uji, masukan pengguna, aksesibilitas, dan keterbatasan. Perubahan berikutnya sebaiknya menjawab bukti yang ditemukan.','Setelah uji, beberapa pengguna tidak menemukan tombol simpan. Catatan itu dapat memandu perubahan posisi atau label tombol.','Prototipe jadwal berfungsi, tetapi banyak pengguna tidak menemukan tombol simpan. Tindak lanjut yang paling berguna adalah ...','[{"id":"a","text":"Mencatat pola kesulitan, memperbaiki label atau letak, lalu menguji ulang"},{"id":"b","text":"Mengabaikan pengguna karena prototipe sudah berjalan"},{"id":"c","text":"Menambah fitur yang tidak diminta"},{"id":"d","text":"Menghapus hasil uji yang tidak sesuai dugaan"}]'::jsonb,'a','Gunakan bukti uji untuk memilih perubahan lalu periksa dampaknya.','Perbaikan yang diuji ulang menunjukkan apakah perubahan membantu pengguna mencapai tujuan.')
  ) as data(post_id,grade_level,title,concept,worked_example,activity_question,options,correct_id,hint,explanation)
  loop
    insert into public.topics(subject_id,name,description,grade_level)
    values ('informatika','Jalur inti informatika kelas ' || lesson.grade_level::text,
      'Urutan belajar Misi Nusantara yang diturunkan dari CP Informatika Fase D.',lesson.grade_level)
    on conflict (subject_id,grade_level,name) do update set description=excluded.description,updated_at=pg_catalog.now()
    returning id into topic_id_value;

    insert into public.learning_objectives(id,topic_id,code,description,pancasila_dimensions)
    values (lesson.post_id,topic_id_value,lesson.post_id,
      'Peserta didik dapat ' || pg_catalog.lower(pg_catalog.left(lesson.title,1)) || pg_catalog.substr(lesson.title,2) || '.',
      array['bernalar-kritis','kreatif','mandiri']::text[])
    on conflict (code) do update set topic_id=excluded.topic_id,description=excluded.description,updated_at=pg_catalog.now()
    returning id into objective_id_value;

    stages_value := pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object('key','temukan','title','Mulai dari situasi','content',lesson.activity_question || ' Tentukan informasi yang dibutuhkan sebelum memilih.'),
      pg_catalog.jsonb_build_object('key','pahami','title','Pahami gagasannya','content',lesson.concept),
      pg_catalog.jsonb_build_object('key','jelajahi','title','Lihat contoh','content',lesson.worked_example),
      pg_catalog.jsonb_build_object('key','nalar','title','Periksa alasan','content','Jelaskan tujuan, informasi yang digunakan, dan kemungkinan keadaan tepi. Lalu periksa apakah solusi tetap bekerja dan tidak mengambil data atau risiko yang tidak diperlukan.'),
      pg_catalog.jsonb_build_object('key','terapkan','title','Terapkan pada tantangan','content','Pilih jawaban, lalu cocokkan alasanmu dengan petunjuk pada situasi.',
        'activity',pg_catalog.jsonb_build_object('type','choice','question',lesson.activity_question,'options',lesson.options,
          'correct_option_id',lesson.correct_id,'hint',lesson.hint,'explanation',lesson.explanation)),
      pg_catalog.jsonb_build_object('key','refleksikan','title','Bawa strateginya','content','Sebutkan hal yang kamu uji, bukti hasilnya, dan satu batasan yang masih perlu diperiksa.')
    );
    if not public.learning_post_stages_valid(stages_value) then raise exception 'Invalid stages for %',lesson.post_id; end if;

    if not exists(select 1 from public.learning_posts post where post.id=lesson.post_id) then
      select (coalesce(pg_catalog.max(post.post_order),0)+1)::smallint into next_order
      from public.learning_posts post where post.grade_level=lesson.grade_level and post.subject_id='informatika';
      insert into public.learning_posts(id,subject_id,grade_level,post_order,objective_id,title,summary,duration_minutes,
        stages,source_reference,is_published,created_by,published_by,published_at,created_at,updated_at)
      values(lesson.post_id,'informatika',lesson.grade_level,next_order,objective_id_value,lesson.title,
        lesson.concept,12,stages_value,
        'Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Capaian Pembelajaran Informatika Fase D. Jalur kelas merupakan rancangan Misi Nusantara yang diturunkan dari capaian fase, bukan ATP nasional tunggal. https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',
        true,editor_id,editor_id,pg_catalog.now(),pg_catalog.now(),pg_catalog.now());
    end if;
  end loop;
end;
$wave$;

commit;
