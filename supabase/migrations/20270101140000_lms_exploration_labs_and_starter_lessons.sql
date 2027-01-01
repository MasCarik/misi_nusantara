-- Interactive conceptual laboratories plus a small, curated launch set of lessons.
begin;

alter function public.learning_post_stages_valid(jsonb)
  rename to learning_post_stages_valid_without_labs;

create function public.learning_lab_config_valid(target_lab jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  lab_type text;
  numeric_value integer;
begin
  if pg_catalog.jsonb_typeof(target_lab) is distinct from 'object'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'title', ''))) not between 3 and 100 then
    return false;
  end if;
  lab_type := target_lab ->> 'type';

  if lab_type = 'place_value' then
    if (target_lab - array['type', 'title', 'initial']::text[]) <> '{}'::jsonb
      or coalesce(target_lab ->> 'initial', '') !~ '^[0-9]{1,4}$' then return false; end if;
    numeric_value := (target_lab ->> 'initial')::integer;
    return numeric_value between 0 and 9999;
  elsif lab_type = 'water_cycle' then
    return (target_lab - array['type', 'title']::text[]) = '{}'::jsonb;
  elsif lab_type = 'balance_equation' then
    if (target_lab - array['type', 'title', 'coefficient', 'constant', 'result']::text[]) <> '{}'::jsonb
      or coalesce(target_lab ->> 'coefficient', '') !~ '^[1-9]$'
      or coalesce(target_lab ->> 'constant', '') !~ '^-?[0-9]{1,2}$'
      or coalesce(target_lab ->> 'result', '') !~ '^-?[0-9]{1,3}$' then return false; end if;
    return (target_lab ->> 'constant')::integer between -50 and 50
      and (target_lab ->> 'result')::integer between -100 and 100
      and (((target_lab ->> 'result')::integer - (target_lab ->> 'constant')::integer)
        % (target_lab ->> 'coefficient')::integer) = 0
      and (((target_lab ->> 'result')::integer - (target_lab ->> 'constant')::integer)
        / (target_lab ->> 'coefficient')::integer) between -10 and 10;
  elsif lab_type = 'source_check' then
    return (target_lab - array['type', 'title', 'claim']::text[]) = '{}'::jsonb
      and pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'claim', ''))) between 20 and 300;
  end if;
  return false;
end;
$$;
revoke all on function public.learning_lab_config_valid(jsonb) from public, anon, authenticated, service_role;

create function public.learning_post_stages_valid(target_stages jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  stage jsonb;
begin
  if not public.learning_post_stages_valid_without_labs(target_stages) then return false; end if;
  for stage in select value from pg_catalog.jsonb_array_elements(target_stages) loop
    if stage ? 'lab' and not public.learning_lab_config_valid(stage -> 'lab') then return false; end if;
  end loop;
  return true;
end;
$$;
revoke all on function public.learning_post_stages_valid(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.learning_post_stages_valid_without_labs(jsonb) from public, anon, authenticated, service_role;

do $seed$
declare
  editor_id uuid;
  lesson record;
  objective_id_value text;
begin
  select account.id into editor_id
  from auth.users account
  where pg_catalog.lower(account.email) = 'jrjoehero@gmail.com'
    and account.email_confirmed_at is not null
  limit 1;

  if editor_id is null then
    raise notice 'Starter LMS lessons skipped: verified content editor is not present in this environment.';
    return;
  end if;

  for lesson in
    select * from (values
      (
        'k4-mtk-pos-01', 4::smallint, 'matematika', 'mtk-4-bilangan-cacah',
        'Membaca nilai tempat sampai 10.000',
        'Bangun bilangan dengan blok nilai tempat, lalu gunakan susunan digit untuk membandingkan dua bilangan.',
        10::smallint,
        'Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Capaian Pembelajaran Matematika Fase B; tujuan membaca dan membandingkan bilangan cacah.',
        $$[
          {"key":"temukan","title":"Amati susunan angka","content":"Sebuah perpustakaan menata 4.206 buku untuk dibagikan. Angka 4, 2, 0, dan 6 menunjukkan banyak yang berbeda karena posisinya berbeda. Perkirakan dulu: angka mana yang menunjukkan ribuan?"},
          {"key":"pahami","title":"Posisi memberi nilai","content":"Dari kanan, posisi bilangan adalah satuan, puluhan, ratusan, lalu ribuan. Pada 4.206, angka 4 bernilai 4.000, angka 2 bernilai 200, angka 0 bernilai 0 puluhan, dan angka 6 bernilai 6 satuan. Jadi 4.206 = 4.000 + 200 + 6.","cards":[{"prompt":"Mengapa angka 0 pada 4.206 tetap penting?","reveal":"Nol menjaga posisi digit lain. Tanpanya, 4.206 berubah menjadi 426 dan nilainya jauh berbeda."}]},
          {"key":"jelajahi","title":"Bangun bilangan dengan blok","content":"Pakai laboratorium untuk menambah atau mengurangi ribuan, ratusan, puluhan, dan satuan. Amati saat angka melewati 9: perubahan satu tempat dapat membuat digit di sebelah kiri ikut berubah.","lab":{"type":"place_value","title":"Meja blok nilai tempat","initial":4206}},
          {"key":"nalar","title":"Bandingkan dari kiri","content":"Bandingkan 4.206 dengan 4.260. Ribuan dan ratusannya sama. Pada puluhan, digit 0 lebih kecil daripada digit 6, sehingga bilangan kedua lebih besar. Jangan mulai dari satuan ketika tempat yang lebih besar sudah berbeda."},
          {"key":"terapkan","title":"Gunakan strategi pada bilangan baru","content":"Baca pertanyaan sampai selesai. Bandingkan kedua bilangan dari nilai tempat terbesar; saat menemukan digit pertama yang berbeda, gunakan digit itu untuk menentukan mana yang lebih besar.","activity":{"type":"choice","question":"Pada tempat pertama yang berbeda, bilangan mana yang lebih besar: 5.018 atau 5.081?","options":[{"id":"a","text":"5.018, karena digit satuannya 8"},{"id":"b","text":"5.081, karena digit puluhannya 8 lebih besar daripada 1"},{"id":"c","text":"Keduanya sama, karena memiliki 5 ribuan"}],"correct_option_id":"b","hint":"Ribuan dan ratusan sama. Lanjutkan ke digit puluhan sebelum melihat satuan.","explanation":"Pada tempat puluhan, 5.018 memiliki 1 puluhan dan 5.081 memiliki 8 puluhan. Digit berbeda pertama ada di puluhan, jadi 5.081 lebih besar."}},
          {"key":"refleksikan","title":"Ceritakan cara berpikirmu","content":"Bagian mana yang paling membantu: melihat posisi digit atau mencoba blok nilai tempat? Jelaskan mengapa angka 0 tetap perlu ditulis pada bilangan 5.018."}
        ]$$::jsonb,
        'Kelas 4 Matematika: nilai tempat dan perbandingan bilangan cacah hingga 10.000.'
      ),
      (
        'k4-ipas-pos-01', 4::smallint, 'ipas', 'ipas-4-siklus-air',
        'Mengikuti perjalanan setetes air',
        'Telusuri perubahan air dari permukaan, menjadi awan, turun sebagai hujan, lalu kembali terkumpul.',
        10::smallint,
        'Panduan Mata Pelajaran IPAS, Pusat Kurikulum dan Pembelajaran, 2025, Fase B; materi siklus air dan kaitannya dengan ketersediaan air.',
        $$[
          {"key":"temukan","title":"Ke mana perginya genangan?","content":"Setelah hujan, genangan di halaman dapat mengecil saat cuaca cerah. Airnya tidak lenyap begitu saja. Sebagian berubah menjadi uap, berpindah melalui udara, lalu kembali ke permukaan sebagai hujan."},
          {"key":"pahami","title":"Air bergerak dalam siklus","content":"Panas Matahari membantu air menguap. Uap yang mendingin mengembun menjadi butir air di awan. Ketika butir air bertambah besar, air turun sebagai hujan. Air lalu meresap ke tanah atau mengalir menuju sungai, danau, dan laut."},
          {"key":"jelajahi","title":"Amati hubungan setiap tahap","content":"Pilih titik pada diagram. Perhatikan bahwa setiap tahap tersambung: energi Matahari membantu penguapan, udara yang lebih dingin mendukung pengembunan, lalu air kembali ke permukaan.","lab":{"type":"water_cycle","title":"Ruang pengamatan siklus air"}},
          {"key":"nalar","title":"Jangan samakan uap dan awan","content":"Uap air berupa gas dan tidak tampak seperti awan. Awan tersusun dari butir air sangat kecil atau kristal es yang terbentuk setelah uap mendingin. Perubahan itu menjelaskan mengapa awan dapat berkembang sebelum hujan turun."},
          {"key":"terapkan","title":"Susun perjalanan air","content":"Urutkan perubahan yang dialami air ketika Matahari menghangatkan permukaan hingga air kembali terkumpul. Ingat bahwa hujan bukan tahap pertama dalam perjalanan ini.","activity":{"type":"sequence","question":"Susun tahap siklus air dari air permukaan hingga kembali terkumpul.","items":[{"id":"hujan","text":"Air turun dari awan sebagai hujan."},{"id":"uap","text":"Sebagian air menguap karena menerima panas."},{"id":"terkumpul","text":"Air meresap atau mengalir dan terkumpul kembali."},{"id":"awan","text":"Uap mendingin dan mengembun membentuk awan."}],"correct_order":["uap","awan","hujan","terkumpul"],"hint":"Mulai dari air permukaan yang menerima panas, lalu ikuti perubahannya di udara.","explanation":"Air menguap, uap mendingin dan mengembun membentuk awan, lalu turun sebagai hujan. Sesudah itu air meresap atau mengalir dan terkumpul kembali."}},
          {"key":"refleksikan","title":"Hubungkan dengan lingkungan","content":"Sebutkan satu tempat di sekitarmu yang menyimpan atau mengalirkan air hujan. Jelaskan bagaimana menjaga tempat itu dapat membantu air tetap tersedia dan lingkungan tetap aman."}
        ]$$::jsonb,
        'Kelas 4 IPAS: tahapan siklus air, sesuai Panduan Mata Pelajaran IPAS 2025 Fase B.'
      ),
      (
        'k7-mtk-pos-01', 7::smallint, 'matematika', 'mtk-7-aljabar-dasar',
        'Menjaga persamaan tetap seimbang',
        'Gunakan model neraca untuk melihat mengapa operasi yang sama perlu dilakukan pada kedua ruas persamaan.',
        12::smallint,
        'Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Capaian Pembelajaran Matematika Fase D; bentuk aljabar dan persamaan linear.',
        $$[
          {"key":"temukan","title":"Dua sisi satu kesetaraan","content":"Bayangkan neraca dengan beberapa kantong benda yang sama dan beberapa benda tunggal. Tanda sama dengan menyatakan kedua sisi memiliki nilai setara, bukan sekadar tempat menaruh jawaban."},
          {"key":"pahami","title":"Lakukan operasi yang setara","content":"Untuk menyelesaikan 3x + 4 = 19, hilangkan 4 dengan mengurangkan 4 dari kedua ruas. Hasilnya 3x = 15. Setelah itu bagi kedua ruas dengan 3, sehingga x = 5. Persamaan tetap setara karena operasi diterapkan pada kedua sisi."},
          {"key":"jelajahi","title":"Uji nilai pada neraca","content":"Geser nilai x pada model. Bandingkan hasil ruas kiri dengan ruas kanan. Ketika keduanya sama, nilai x memenuhi persamaan; ketika berbeda, persamaan belum seimbang.","lab":{"type":"balance_equation","title":"Neraca persamaan 3x + 4 = 19","coefficient":3,"constant":4,"result":19}},
          {"key":"nalar","title":"Periksa dengan substitusi","content":"Setelah memperoleh x = 5, masukkan kembali nilainya ke bentuk awal: 3 × 5 + 4 = 15 + 4 = 19. Substitusi memeriksa apakah langkah penyelesaian benar-benar mempertahankan kesetaraan."},
          {"key":"terapkan","title":"Selesaikan persamaan serupa","content":"Pilih operasi yang mengisolasi variabel. Kerjakan operasi yang sama di kedua ruas, kemudian substitusikan hasilmu ke persamaan awal untuk memeriksa kesetaraan.","activity":{"type":"choice","question":"Jika 2x + 3 = 13, nilai x yang membuat kedua ruas sama adalah …","options":[{"id":"a","text":"5"},{"id":"b","text":"8"},{"id":"c","text":"10"}],"correct_option_id":"a","hint":"Kurangi 3 pada kedua ruas, lalu bagi kedua ruas dengan 2.","explanation":"Dari 2x + 3 = 13, kurangi 3 pada kedua ruas sehingga 2x = 10. Bagi kedua ruas dengan 2 dan diperoleh x = 5. Substitusi memberi 2(5) + 3 = 13."}},
          {"key":"refleksikan","title":"Cek kesetaraan","content":"Mengapa operasi pada satu ruas saja dapat merusak kesetaraan? Sebutkan cara lain yang dapat kamu gunakan untuk memeriksa nilai variabel yang diperoleh."}
        ]$$::jsonb,
        'Kelas 7 Matematika: bentuk aljabar dan persamaan linear, Capaian Pembelajaran Fase D.'
      ),
      (
        'k9-bi-pos-01', 9::smallint, 'bahasa-indonesia', 'bi-9-literasi-digital',
        'Menguji klaim sebelum membagikan',
        'Telusuri sumber, waktu, cakupan, dan bukti sebelum memutuskan apakah informasi digital layak dipercaya.',
        12::smallint,
        'Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Capaian Pembelajaran Bahasa Indonesia Fase D; sumber, konteks, waktu, dan bukti informasi digital.',
        $$[
          {"key":"temukan","title":"Sebuah klaim beredar","content":"Di grup sekolah muncul unggahan fiktif: “Jumlah pohon di kota kita naik dua kali lipat tahun ini.” Unggahan itu ramai dibagikan, tetapi tidak mencantumkan data. Banyaknya pembagian belum membuktikan isi klaim."},
          {"key":"pahami","title":"Cari jejak bukti","content":"Periksa siapa yang membuat informasi, kapan diterbitkan, lokasi dan waktu yang dibahas, serta sumber data asalnya. Klaim perubahan jumlah pohon perlu menjelaskan cara menghitung, wilayah, dan periode pembandingnya."},
          {"key":"jelajahi","title":"Buka setiap jejak sumber","content":"Bandingkan jejak sumber pada simulasi. Cari penerbit yang dapat ditelusuri, tanggal yang sesuai, dan akses ke dokumen atau data asal. Bedakan ringkasan dari bukti yang benar-benar mendukung klaim.","lab":{"type":"source_check","title":"Meja pemeriksaan sumber digital","claim":"Unggahan fiktif: jumlah pohon di kota kita naik dua kali lipat tahun ini."}},
          {"key":"nalar","title":"Uji apakah bukti sepadan","content":"Sumber yang dapat ditelusuri belum otomatis membuktikan semua klaim. Pastikan lokasi dan periode pada data cocok, lalu periksa apakah metode penghitungan memungkinkan perbandingan yang adil."},
          {"key":"terapkan","title":"Pilih langkah verifikasi","content":"Tentukan tindakan pertama yang paling membantu menguji klaim. Tahan keputusan untuk membagikan sampai sumber dan bukti yang relevan bisa diperiksa.","activity":{"type":"choice","question":"Apa langkah paling kuat sebelum membagikan klaim perubahan jumlah pohon di suatu kota?","options":[{"id":"a","text":"Mencari sumber data asal, waktu, cakupan wilayah, dan metode penghitungannya"},{"id":"b","text":"Menganggap klaim benar karena banyak akun telah membagikannya"},{"id":"c","text":"Memeriksa warna dan desain gambar unggahan"}],"correct_option_id":"a","hint":"Pikirkan bukti yang dapat diperiksa ulang dan apakah cakupannya cocok dengan klaim.","explanation":"Sumber data asal, waktu, cakupan, dan metode membantu memeriksa apakah perbandingan benar-benar mendukung klaim. Popularitas dan desain unggahan bukan bukti perubahan jumlah pohon."}},
          {"key":"refleksikan","title":"Tentukan alasanmu","content":"Sebutkan dua hal yang masih perlu diketahui sebelum klaim contoh dapat dinilai. Jelaskan mengapa sumber yang bisa dilacak tetap perlu dibandingkan dengan isi klaimnya."}
        ]$$::jsonb,
        'Kelas 9 Bahasa Indonesia: literasi digital, pemeriksaan sumber dan batas klaim; contoh klaim pada materi ini fiktif.'
      )
    ) as data(post_id, grade_level, subject_id, objective_code, title, summary, duration_minutes, source_reference, stages)
  loop
    select objective.id into objective_id_value
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = lesson.objective_code
      and topic.grade_level = lesson.grade_level
      and topic.subject_id = lesson.subject_id;
    if objective_id_value is null then
      raise exception 'Tujuan belajar starter LMS tidak cocok: %', lesson.objective_code;
    end if;
    if not public.learning_post_stages_valid(lesson.stages) then
      raise exception 'Isi starter LMS tidak lolos validasi tahap: %', lesson.post_id;
    end if;

    insert into public.learning_posts (
      id, subject_id, grade_level, post_order, objective_id, title, summary,
      duration_minutes, stages, source_reference, is_published,
      created_by, published_by, published_at, created_at, updated_at
    )
    select lesson.post_id, lesson.subject_id, lesson.grade_level, 1, objective_id_value,
      lesson.title, lesson.summary, lesson.duration_minutes, lesson.stages,
      lesson.source_reference, true, editor_id, editor_id, pg_catalog.now(), pg_catalog.now(), pg_catalog.now()
    where not exists (
      select 1 from public.learning_posts existing
      where existing.grade_level = lesson.grade_level
        and existing.subject_id = lesson.subject_id and existing.post_order = 1
    )
    on conflict do nothing;
  end loop;
end;
$seed$;

commit;
