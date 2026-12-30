-- Add grade-specific Banda Aceh prompts and stronger regional distractors.
-- Correct answers and option IDs remain unchanged.
begin;

do $migration$
declare
  updated_count integer;
begin
  with revised_questions (id, prompt) as (
    values
      ($$expedition-banda-aceh-g4-1$$, $$Pos Banda Aceh: Banda Aceh adalah ibu kota provinsi ...$$),
      ($$expedition-banda-aceh-g4-2$$, $$Pos Banda Aceh: Masjid bersejarah yang menjadi salah satu ikon Banda Aceh adalah ...$$),
      ($$expedition-banda-aceh-g4-3$$, $$Pos Banda Aceh: Museum Tsunami Aceh mengajak pengunjung mengenang peristiwa ...$$),
      ($$expedition-banda-aceh-g4-4$$, $$Pos Banda Aceh: Sungai yang melintasi wilayah Banda Aceh dikenal sebagai ...$$),
      ($$expedition-banda-aceh-g4-5$$, $$Pos Banda Aceh: Tari Saman berkembang di masyarakat Gayo, yang berada di Provinsi ...$$),
      ($$expedition-banda-aceh-g5-1$$, $$Pos Banda Aceh: Jika sebuah peta menempatkan Banda Aceh sebagai ibu kota provinsi, nama provinsi yang harus dicantumkan adalah ...$$),
      ($$expedition-banda-aceh-g5-2$$, $$Pos Banda Aceh: Dalam rute wisata sejarah di pusat Banda Aceh, masjid bersejarah yang menjadi landmark kota adalah ...$$),
      ($$expedition-banda-aceh-g5-3$$, $$Pos Banda Aceh: Pengunjung Museum Tsunami Aceh belajar tentang bencana yang melanda Aceh pada tahun ...$$),
      ($$expedition-banda-aceh-g5-4$$, $$Pos Banda Aceh: Pada peta kota, aliran sungai yang dicatat melintasi wilayah Banda Aceh bernama ...$$),
      ($$expedition-banda-aceh-g5-5$$, $$Pos Banda Aceh: Tari Saman dikaitkan dengan masyarakat Gayo. Provinsi tempat masyarakat Gayo berasal adalah ...$$),
      ($$expedition-banda-aceh-g6-1$$, $$Pos Banda Aceh: Catatan geografi menyebut Banda Aceh sebagai ibu kota wilayah administratif. Wilayah yang dimaksud adalah Provinsi ...$$),
      ($$expedition-banda-aceh-g6-2$$, $$Pos Banda Aceh: Seorang siswa mencari landmark bersejarah di pusat Banda Aceh. Bangunan yang sesuai dengan keterangan itu adalah ...$$),
      ($$expedition-banda-aceh-g6-3$$, $$Pos Banda Aceh: Museum Tsunami Aceh menghubungkan ingatan terhadap bencana dengan pendidikan kesiapsiagaan. Bencana yang dipelajari adalah ...$$),
      ($$expedition-banda-aceh-g6-4$$, $$Pos Banda Aceh: Sungai yang berperan dalam sejarah dan aktivitas kawasan Banda Aceh adalah ...$$),
      ($$expedition-banda-aceh-g6-5$$, $$Pos Banda Aceh: Sumber UNESCO mengaitkan Tari Saman dengan masyarakat Gayo. Masyarakat Gayo berasal dari Provinsi ...$$),
      ($$expedition-banda-aceh-g7-1$$, $$Pos Banda Aceh: Untuk mengelompokkan Banda Aceh pada peta administrasi, provinsi yang menaungi kota tersebut adalah ...$$),
      ($$expedition-banda-aceh-g7-2$$, $$Pos Banda Aceh: Peta pusat Banda Aceh menandai sebuah masjid bersejarah yang menjadi landmark kota. Nama tempat itu adalah ...$$),
      ($$expedition-banda-aceh-g7-3$$, $$Pos Banda Aceh: Sebuah museum di Banda Aceh menggabungkan dokumentasi bencana dan edukasi mitigasi. Peristiwa utama yang didokumentasikan adalah ...$$),
      ($$expedition-banda-aceh-g7-4$$, $$Pos Banda Aceh: Dalam catatan transportasi dan sejarah Banda Aceh, nama sungai yang muncul adalah ...$$),
      ($$expedition-banda-aceh-g7-5$$, $$Pos Banda Aceh: Sebuah sumber budaya menyebut Tari Saman sebagai tradisi masyarakat Gayo. Atribusi wilayah yang tepat adalah Provinsi ...$$),
      ($$expedition-banda-aceh-g8-1$$, $$Pos Banda Aceh: Banda Aceh tercatat sebagai ibu kota provinsi. Jika tabel wilayah disusun menurut provinsi, kota itu masuk ke ...$$),
      ($$expedition-banda-aceh-g8-2$$, $$Pos Banda Aceh: Masjid Raya Baiturrahman berada di pusat Banda Aceh dan dikenal sebagai landmark bersejarah. Nama landmark yang sesuai dengan sumber adalah ...$$),
      ($$expedition-banda-aceh-g8-3$$, $$Pos Banda Aceh: Museum Tsunami Aceh tidak hanya mengenang korban, tetapi juga mengajarkan kesiapsiagaan. Museum itu berkaitan dengan tsunami tahun ...$$),
      ($$expedition-banda-aceh-g8-4$$, $$Pos Banda Aceh: Krueng Aceh disebut dalam sejarah kota dan aktivitas sungai. Nama sungai yang sesuai dengan sumber itu adalah ...$$),
      ($$expedition-banda-aceh-g8-5$$, $$Pos Banda Aceh: UNESCO mencatat Tari Saman sebagai seni tradisi masyarakat Gayo. Wilayah provinsi yang disebut dalam catatan tersebut adalah ...$$),
      ($$expedition-banda-aceh-g9-1$$, $$Pos Banda Aceh: Sebuah laporan menyebut Banda Aceh sebagai ibu kota provinsi. Nama provinsi yang benar untuk melengkapi laporan tersebut adalah ...$$),
      ($$expedition-banda-aceh-g9-2$$, $$Pos Banda Aceh: Rute sejarah Banda Aceh mencantumkan sebuah masjid bersejarah di pusat kota. Nama landmark yang sesuai dengan sumber adalah ...$$),
      ($$expedition-banda-aceh-g9-3$$, $$Pos Banda Aceh: Museum Tsunami Aceh memuat dokumentasi sejarah sekaligus pembelajaran mitigasi. Peristiwa yang menjadi konteks utamanya adalah ...$$),
      ($$expedition-banda-aceh-g9-4$$, $$Pos Banda Aceh: Sumber pemerintah menyebut Krueng Aceh berperan dalam sejarah dan aktivitas kawasan Banda Aceh. Nama sungai yang dimaksud adalah ...$$),
      ($$expedition-banda-aceh-g9-5$$, $$Pos Banda Aceh: Ketika menyebut Tari Saman, seorang penulis mengaitkannya dengan masyarakat Gayo. Provinsi yang didukung catatan UNESCO adalah ...$$)
  ), updated as (
    update public.questions as question
    set prompt = revised.prompt,
        options = (
          select jsonb_agg(
            jsonb_set(
              option.value,
              '{text}',
              to_jsonb(
                case option.value ->> 'text'
                  when 'Bali' then 'Sumatera Utara'
                  when 'Maluku' then 'Sumatera Barat'
                  when 'Sulawesi Utara' then 'Riau'
                  else option.value ->> 'text'
                end
              )
            ) order by option.ordinality
          )
          from jsonb_array_elements(question.options) with ordinality as option(value, ordinality)
        ),
        updated_at = now()
    from revised_questions as revised
    where question.id = revised.id
      and question.context_ref = 'expedition-banda-aceh'
    returning question.id
  )
  select count(*) into updated_count from updated;

  if updated_count <> 30 then
    raise exception 'Migration progresi Banda Aceh mengharapkan tepat 30 soal; terbarui: %', updated_count;
  end if;
end;
$migration$;

commit;
