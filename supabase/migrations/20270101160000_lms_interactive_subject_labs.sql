-- Add manipulable models for geometry, algebra, and introductory circuit reasoning.
begin;

alter function public.learning_lab_config_valid(jsonb)
  rename to learning_lab_config_valid_without_subject_labs;

create function public.learning_lab_config_valid(target_lab jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  lab_type text;
  coefficient_a integer;
begin
  if pg_catalog.jsonb_typeof(target_lab) is distinct from 'object'
    or pg_catalog.jsonb_typeof(target_lab -> 'title') is distinct from 'string'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'title', ''))) not between 3 and 100 then
    return false;
  end if;

  lab_type := target_lab ->> 'type';
  if lab_type = 'area_grid' then
    return (target_lab - array['type', 'title', 'length_cm', 'width_cm']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'length_cm') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'width_cm') = 'number'
      and coalesce(target_lab ->> 'length_cm', '') ~ '^(?:[1-9]|1[0-2])$'
      and coalesce(target_lab ->> 'width_cm', '') ~ '^(?:[1-9]|1[0-2])$';
  elsif lab_type = 'pythagoras' then
    return (target_lab - array['type', 'title', 'leg_a', 'leg_b']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'leg_a') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'leg_b') = 'number'
      and coalesce(target_lab ->> 'leg_a', '') ~ '^(?:[3-9]|1[0-2])$'
      and coalesce(target_lab ->> 'leg_b', '') ~ '^(?:[3-9]|1[0-2])$';
  elsif lab_type = 'quadratic_graph' then
    if (target_lab - array['type', 'title', 'coefficient_a', 'coefficient_b', 'constant']::text[]) <> '{}'::jsonb
      or pg_catalog.jsonb_typeof(target_lab -> 'coefficient_a') is distinct from 'number'
      or pg_catalog.jsonb_typeof(target_lab -> 'coefficient_b') is distinct from 'number'
      or pg_catalog.jsonb_typeof(target_lab -> 'constant') is distinct from 'number'
      or coalesce(target_lab ->> 'coefficient_a', '') !~ '^-?[1-3]$'
      or coalesce(target_lab ->> 'coefficient_b', '') !~ '^-?(?:[0-9]|10)$'
      or coalesce(target_lab ->> 'constant', '') !~ '^-?(?:[0-9]|10)$' then return false; end if;
    coefficient_a := (target_lab ->> 'coefficient_a')::integer;
    return coefficient_a <> 0;
  elsif lab_type = 'electric_circuit' then
    return (target_lab - array['type', 'title', 'voltage_v', 'resistance_ohm']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'voltage_v') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'resistance_ohm') = 'number'
      and coalesce(target_lab ->> 'voltage_v', '') ~ '^(?:[1-9]|1[0-2])$'
      and coalesce(target_lab ->> 'resistance_ohm', '') ~ '^(?:[1-9]|1[0-9]|2[0-4])$';
  end if;

  return public.learning_lab_config_valid_without_subject_labs(target_lab);
end;
$$;
revoke all on function public.learning_lab_config_valid(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.learning_lab_config_valid_without_subject_labs(jsonb) from public, anon, authenticated, service_role;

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
    raise notice 'Interactive subject lessons skipped: verified content editor is not present in this environment.';
    return;
  end if;

  for lesson in
    select * from (values
      (
        'k4-mtk-pos-02', 4::smallint, 2::smallint, 'matematika', 'mtk-4-bangun-datar',
        'Mengukur bidang dan garis tepinya',
        'Bedakan luas yang menutup permukaan dengan keliling yang mengukur seluruh garis tepi.',
        12::smallint,
        'Capaian Pembelajaran Matematika Fase B, Keputusan Kepala BSKAP Nomor 046/H/KR/2025; tujuan mtk-4-bangun-datar. Model petak satuan untuk luas dan pengukuran panjang untuk keliling.',
        $lesson$[
          {"key":"temukan","title":"Pita pada kertas hias","content":"Petualang membuat kertas hias berbentuk persegi panjang dengan panjang 8 cm dan lebar 5 cm. Ia ingin memasang pita di seluruh tepi kertas. Apakah banyak petak yang menutup kertas dan panjang pita di tepinya menjawab pertanyaan yang sama?"},
          {"key":"pahami","title":"Bagian dalam dan garis tepi","content":"Luas menyatakan banyak satuan persegi yang menutupi bagian dalam bidang. Pada persegi panjang, luas = panjang × lebar. Keliling menyatakan panjang seluruh sisi tepi; rumusnya 2 × (panjang + lebar). Satuan luas memakai persegi, sedangkan keliling memakai satuan panjang."},
          {"key":"jelajahi","title":"Ubah ukuran bidang","content":"Geser panjang dan lebar pada petak. Setiap petak kecil mewakili satu satuan persegi. Amati luas dari jumlah petak di bagian dalam dan keliling dari jumlah panjang semua sisi luar.","lab":{"type":"area_grid","title":"Meja ukur luas dan keliling","length_cm":8,"width_cm":5}},
          {"key":"nalar","title":"Ukuran berbeda, hasil berbeda","content":"Dua bidang dapat mempunyai luas sama tetapi keliling berbeda. Misalnya bidang 2 × 6 dan 3 × 4 sama-sama memiliki luas 12 satuan persegi. Kelilingnya berturut-turut 16 dan 14 satuan panjang. Jadi luas saja tidak cukup untuk menentukan panjang pagar."},
          {"key":"terapkan","title":"Pilih ukuran yang tepat","content":"Gunakan rumus sesuai hal yang ditanyakan. Banyak petak di dalam bidang berarti luas; panjang pita atau pagar yang mengelilinginya berarti keliling. Periksa satuan sebelum memilih jawaban.","activity":{"type":"choice","question":"Sebuah papan berbentuk persegi panjang berukuran 7 cm × 4 cm. Berapa panjang pita untuk mengelilingi seluruh tepinya?","options":[{"id":"a","text":"11 cm, karena 7 + 4 = 11"},{"id":"b","text":"22 cm, karena 2 × (7 + 4) = 22"},{"id":"c","text":"28 cm², karena 7 × 4 = 28"}],"correct_option_id":"b","hint":"Pita melewati keempat sisi, jadi jumlahkan dua panjang dan dua lebar.","explanation":"Keliling persegi panjang adalah 2 × (panjang + lebar). Jadi 2 × (7 + 4) = 22 cm. Perkalian 7 × 4 menghitung luas bagian dalam, bukan pita di sekeliling tepi."}},
          {"key":"refleksikan","title":"Jelaskan dengan satuan","content":"Jelaskan bagaimana kamu tahu kapan memakai cm dan kapan memakai cm². Berikan contoh benda yang perlu dihitung luasnya dan contoh lain yang perlu diketahui kelilingnya."}
        ]$lesson$::jsonb,
        'Kelas 4 Matematika: luas dan keliling bangun datar melalui petak satuan dan pengukuran sisi.'
      ),
      (
        'k8-mtk-pos-01', 8::smallint, 1::smallint, 'matematika', 'mtk-8-teorema-pythagoras',
        'Menemukan panjang sisi miring',
        'Gunakan luas persegi pada segitiga siku-siku untuk menjelaskan hubungan Pythagoras.',
        14::smallint,
        'Capaian Pembelajaran Matematika Fase D, Keputusan Kepala BSKAP Nomor 046/H/KR/2025; tujuan mtk-8-teorema-pythagoras. Hubungan kuadrat sisi berlaku pada segitiga siku-siku.',
        $lesson$[
          {"key":"temukan","title":"Tali penyangga papan misi","content":"Sebuah papan misi berdiri tegak. Tali ditarik dari tanah ke puncak papan sehingga terbentuk segitiga siku-siku. Panjang alas dan tinggi dapat diukur, tetapi panjang tali miring belum diketahui. Bagaimana kedua ukuran itu membantu menemukannya?"},
          {"key":"pahami","title":"Hubungan luas persegi","content":"Pada segitiga siku-siku, sisi a dan b bertemu membentuk sudut 90°, sedangkan sisi c berada di hadapannya dan menjadi sisi terpanjang. Teorema Pythagoras menyatakan a² + b² = c². Jika a = 3 dan b = 4, maka c² = 9 + 16 = 25, sehingga c = 5."},
          {"key":"jelajahi","title":"Ubah dua sisi siku-siku","content":"Atur panjang a dan b. Model menghitung jumlah kuadrat kedua sisi lalu mengambil akar untuk memperoleh c. Periksa bahwa sisi miring selalu berhadapan dengan tanda sudut siku-siku.","lab":{"type":"pythagoras","title":"Laboratorium segitiga siku-siku","leg_a":3,"leg_b":4}},
          {"key":"nalar","title":"Jangan gunakan pada semua segitiga","content":"Hubungan a² + b² = c² khusus untuk segitiga siku-siku. Pada segitiga lain, rumus ini tidak langsung berlaku. Sebelum menghitung, pastikan ada sudut 90° dan kenali sisi miring sebagai sisi yang berhadapan dengan sudut tersebut."},
          {"key":"terapkan","title":"Uji tripel bilangan","content":"Untuk memeriksa panjang sisi, kuadratkan kedua sisi siku-siku, jumlahkan hasilnya, lalu cocokkan dengan kuadrat sisi miring. Periksa pilihan dengan persamaan, bukan hanya dengan melihat panjang sisi.","activity":{"type":"choice","question":"Sebuah segitiga siku-siku memiliki sisi siku-siku 5 cm dan 12 cm. Berapa sisi miringnya?","options":[{"id":"a","text":"13 cm"},{"id":"b","text":"17 cm"},{"id":"c","text":"60 cm"}],"correct_option_id":"a","hint":"Hitung 5² + 12², lalu cari bilangan positif yang kuadratnya sama dengan hasil itu.","explanation":"5² + 12² = 25 + 144 = 169. Karena 13² = 169, sisi miringnya 13 cm. Nilai 60 berasal dari mengalikan sisi, bukan menggunakan jumlah kuadrat."}},
          {"key":"refleksikan","title":"Periksa syarat dan alasan","content":"Apa yang harus kamu pastikan sebelum memakai Teorema Pythagoras? Jelaskan mengapa sisi miring tidak boleh dipilih sebagai salah satu sisi yang membentuk sudut siku-siku."}
        ]$lesson$::jsonb,
        'Kelas 8 Matematika: Teorema Pythagoras pada segitiga siku-siku, Capaian Pembelajaran Fase D.'
      ),
      (
        'k9-mtk-pos-01', 9::smallint, 1::smallint, 'matematika', 'mtk-9-fungsi-kuadrat',
        'Membaca bentuk parabola',
        'Ubah koefisien fungsi kuadrat dan hubungkan grafik dengan titik puncak serta akar.',
        15::smallint,
        'Capaian Pembelajaran Matematika Fase D, Keputusan Kepala BSKAP Nomor 046/H/KR/2025; tujuan mtk-9-fungsi-kuadrat. Grafik konseptual y = ax² + bx + c.',
        $lesson$[
          {"key":"temukan","title":"Lintasan bola pada peta","content":"Pada gambar lintasan, tinggi sebuah bola berubah saat jarak mendatar bertambah. Bentuk lengkungnya dapat didekati dengan fungsi kuadrat. Grafik membantu kita membaca arah lengkung, titik tertinggi atau terendah, dan posisi saat tinggi bernilai nol."},
          {"key":"pahami","title":"Koefisien membentuk grafik","content":"Pada y = ax² + bx + c, tanda a menentukan arah buka parabola: a positif membuka ke atas dan a negatif membuka ke bawah. Titik puncak berada pada x = −b/(2a). Akar adalah nilai x saat y = 0, jika grafik memotong atau menyinggung sumbu x."},
          {"key":"jelajahi","title":"Geser koefisien","content":"Ubah a, b, dan c satu per satu. Amati perubahan arah parabola, posisi titik puncak, serta perpotongan dengan sumbu x. Grafik dibatasi pada rentang tampilan; nilai hasil tetap dihitung dari persamaannya.","lab":{"type":"quadratic_graph","title":"Laboratorium grafik fungsi kuadrat","coefficient_a":1,"coefficient_b":-4,"constant":3}},
          {"key":"nalar","title":"Bedakan titik puncak dan akar","content":"Untuk y = x² − 4x + 3, sumbu simetrinya x = 2 dan titik puncaknya (2, −1). Akar-akarnya 1 dan 3 karena (x − 1)(x − 3) = 0. Titik puncak bukan akar: nilai y di titik puncak adalah −1, bukan 0."},
          {"key":"terapkan","title":"Cocokkan persamaan dengan cirinya","content":"Gunakan diskriminan b² − 4ac untuk mengetahui banyak akar real: positif berarti dua, nol berarti satu akar kembar, dan negatif berarti tidak memotong sumbu x. Tetap periksa bentuk grafik dan koordinatnya.","activity":{"type":"choice","question":"Untuk y = x² − 6x + 8, pasangan akar dan sumbu simetri yang tepat adalah …","options":[{"id":"a","text":"Akar 2 dan 4; sumbu simetri x = 3"},{"id":"b","text":"Akar 3 dan 8; sumbu simetri x = 2"},{"id":"c","text":"Akar 1 dan 8; sumbu simetri x = 6"}],"correct_option_id":"a","hint":"Faktorkan menjadi (x − 2)(x − 4), lalu ambil titik tengah kedua akar.","explanation":"x² − 6x + 8 = (x − 2)(x − 4), jadi akarnya 2 dan 4. Sumbu simetri berada di tengah akar, yaitu (2 + 4)/2 = 3."}},
          {"key":"refleksikan","title":"Jelaskan bukti dari grafik","content":"Saat koefisien berubah, ciri apa yang paling mudah kamu lacak: arah buka, titik puncak, atau akar? Jelaskan bagaimana persamaan dapat digunakan untuk memeriksa pembacaanmu dari grafik."}
        ]$lesson$::jsonb,
        'Kelas 9 Matematika: fungsi kuadrat, sumbu simetri, titik puncak, akar, dan representasi grafik Fase D.'
      ),
      (
        'k9-ipa-pos-01', 9::smallint, 1::smallint, 'ipa', 'ipa-9-listrik',
        'Membaca hubungan tegangan, hambatan, dan arus',
        'Amati bagaimana perubahan tegangan atau hambatan memengaruhi arus pada model rangkaian seri sederhana.',
        14::smallint,
        'Capaian Pembelajaran IPA Fase D, Keputusan Kepala BSKAP Nomor 046/H/KR/2025; tujuan ipa-9-listrik. Model konseptual Hukum Ohm pada rangkaian seri ideal.',
        $lesson$[
          {"key":"temukan","title":"Lampu yang redup","content":"Dalam model rangkaian sederhana, lampu dapat tampak lebih redup ketika arus yang melewatinya mengecil. Untuk memahami perubahan itu, kita perlu membedakan tegangan sumber, hambatan komponen, dan kuat arus yang mengalir."},
          {"key":"pahami","title":"Hubungan menurut Hukum Ohm","content":"Untuk rangkaian ohmik sederhana pada kondisi yang sesuai, Hukum Ohm menyatakan V = I × R. Karena itu arus I = V ÷ R. Jika tegangan tetap dan hambatan bertambah, arus mengecil. Jika hambatan tetap dan tegangan bertambah, arus membesar."},
          {"key":"jelajahi","title":"Ubah satu besaran","content":"Atur tegangan dan hambatan pada model seri ideal. Amati nilai arus yang dihitung dan perubahan terang lampu sebagai petunjuk visual. Ubah satu pengaturan dahulu agar hubungan sebab-akibat lebih mudah dibandingkan.","lab":{"type":"electric_circuit","title":"Laboratorium rangkaian seri ideal","voltage_v":12,"resistance_ohm":6}},
          {"key":"nalar","title":"Jaga satu variabel tetap","content":"Ketika membandingkan dua keadaan, tahan satu besaran tetap. Pada tegangan 12 V, hambatan 6 Ω menghasilkan arus 2 A. Jika hambatan menjadi 12 Ω, arus menjadi 1 A. Perbandingan ini menunjukkan arus berbanding terbalik dengan hambatan saat tegangan tetap."},
          {"key":"terapkan","title":"Hitung arus pada model","content":"Gunakan I = V ÷ R dan tulis satuan ampere. Pastikan nilai tegangan dan hambatan berasal dari keadaan rangkaian yang sama. Model ini menganggap sumber dan komponen ideal untuk membantu memahami hubungan dasar.","activity":{"type":"choice","question":"Pada model rangkaian ideal, tegangan 9 V diberikan pada hambatan 3 Ω. Berapa kuat arusnya?","options":[{"id":"a","text":"3 A"},{"id":"b","text":"6 A"},{"id":"c","text":"27 A"}],"correct_option_id":"a","hint":"Bagi tegangan dengan hambatan menggunakan I = V ÷ R.","explanation":"I = 9 V ÷ 3 Ω = 3 A. Nilai 27 berasal dari perkalian V × R, sedangkan hubungan untuk mencari arus adalah pembagian tegangan oleh hambatan."}},
          {"key":"refleksikan","title":"Simpulkan hubungan besaran","content":"Jelaskan apa yang terjadi pada arus saat hambatan dinaikkan sementara tegangan dijaga tetap. Sebutkan juga mengapa model ideal ini membantu belajar tetapi tidak menggantikan pengukuran rangkaian nyata."}
        ]$lesson$::jsonb,
        'Kelas 9 IPA: hubungan tegangan, kuat arus, dan hambatan pada rangkaian seri ideal, Capaian Pembelajaran Fase D.'
      )
    ) as data(post_id, grade_level, post_order, subject_id, objective_code, title, summary, duration_minutes, source_reference, stages)
  loop
    select objective.id into objective_id_value
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = lesson.objective_code
      and topic.grade_level = lesson.grade_level
      and topic.subject_id = lesson.subject_id;
    if objective_id_value is null then
      raise exception 'Tujuan belajar simulasi tidak cocok: %', lesson.objective_code;
    end if;
    if not public.learning_post_stages_valid(lesson.stages) then
      raise exception 'Isi pos simulasi tidak lolos validasi tahap: %', lesson.post_id;
    end if;

    insert into public.learning_posts (
      id, subject_id, grade_level, post_order, objective_id, title, summary,
      duration_minutes, stages, source_reference, is_published,
      created_by, published_by, published_at, created_at, updated_at
    )
    select lesson.post_id, lesson.subject_id, lesson.grade_level, lesson.post_order, objective_id_value,
      lesson.title, lesson.summary, lesson.duration_minutes, lesson.stages,
      lesson.source_reference, true, editor_id, editor_id, pg_catalog.now(), pg_catalog.now(), pg_catalog.now()
    where not exists (
      select 1 from public.learning_posts existing
      where existing.grade_level = lesson.grade_level
        and existing.subject_id = lesson.subject_id and existing.post_order = lesson.post_order
    )
      and (lesson.post_order = 1 or exists (
        select 1 from public.learning_posts previous
        where previous.grade_level = lesson.grade_level
          and previous.subject_id = lesson.subject_id
          and previous.post_order = lesson.post_order - 1
          and previous.is_published
      ))
    on conflict do nothing;
  end loop;
end;
$seed$;

commit;
