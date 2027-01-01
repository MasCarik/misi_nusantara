-- Teach the distinction between KPK and FPB before the final application check.
begin;

update public.learning_posts post
set stages = (
  select pg_catalog.jsonb_agg(
    case stage.value->>'key'
      when 'pahami' then stage.value || pg_catalog.jsonb_build_object(
        'content', 'Kelipatan diperoleh dengan mengalikan bilangan dengan 1, 2, 3, dan seterusnya. Faktor adalah bilangan yang dapat membagi habis suatu bilangan. KPK adalah kelipatan persekutuan paling kecil yang lebih dari 0; FPB adalah faktor persekutuan paling besar. Untuk KPK 4 dan 6, kelipatan keduanya bertemu pertama kali di 12. Untuk FPB 8 dan 12, faktor bersama terbesarnya adalah 4.'
      )
      when 'jelajahi' then stage.value || pg_catalog.jsonb_build_object(
        'content', 'Bel A berbunyi setiap 4 menit dan Bel B setiap 6 menit. Jika keduanya berbunyi sekarang, berapa menit lagi keduanya berbunyi bersama? Tuliskan beberapa kelipatan dari 4 dan 6, lalu cari kelipatan sama yang paling kecil.'
      )
      when 'nalar' then stage.value || pg_catalog.jsonb_build_object(
        'content', 'Rani memiliki 12 pensil merah dan 18 pensil biru. Ia ingin membuat paket dengan isi yang sama tanpa sisa dan jumlah paket sebanyak mungkin. Pilih FPB, bukan KPK: FPB 12 dan 18 adalah 6, sehingga Rani dapat membuat 6 paket berisi 2 pensil merah dan 3 pensil biru.'
      )
      when 'terapkan' then stage.value || pg_catalog.jsonb_build_object(
        'content', 'Sekarang gunakan KPK pada tantangan ini. Tuliskan beberapa kelipatan 7 dan 2, lalu pilih kelipatan persekutuan paling kecil. Setelah menjawab, periksa pembahasannya untuk melihat alasan dan langkahnya.',
        'activity', (stage.value->'activity') || pg_catalog.jsonb_build_object(
          'question', 'KPK dari 7 dan 2 adalah?',
          'correct_option_id', 'a',
          'hint', 'Tulis kelipatan 7 dan kelipatan 2 sampai kamu menemukan bilangan sama yang paling kecil.',
          'explanation', 'KPK adalah kelipatan persekutuan paling kecil yang lebih dari 0. Kelipatan 7 dimulai dari 7, 14, 21; kelipatan 2 dimulai dari 2, 4, 6, 8, 10, 12, 14. Kelipatan pertama yang sama adalah 14, jadi KPK dari 7 dan 2 adalah 14.'
        )
      )
      when 'refleksikan' then stage.value || pg_catalog.jsonb_build_object(
        'content', 'Kapan kamu memakai KPK dan kapan kamu memakai FPB? Jelaskan dengan satu contoh: mencari waktu dua pola berulang bertemu atau membagi benda ke dalam paket yang sama banyak.'
      )
      else stage.value
    end
    order by stage.ordinality
  )
  from pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, ordinality)
)
where post.id = 'lms-mtk-4-kpk-fpb'
  and post.is_published
  and exists (
    select 1
    from pg_catalog.jsonb_array_elements(post.stages) as stage
    where stage->>'key' = 'terapkan'
      and stage->'activity'->>'question' = 'FPB dari 7 dan 2 adalah?'
  );

commit;
