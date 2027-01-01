-- Keep the learner's reasoning prompt separate from answer feedback in generated lesson paths.
begin;

update public.learning_posts post
set stages = (
  select pg_catalog.jsonb_agg(
    case when stage.value->>'key' = 'nalar' then
      stage.value || pg_catalog.jsonb_build_object(
        'content',
        case post.subject_id
          when 'matematika' then 'Tandai informasi dan satuan yang diketahui, pilih hubungan atau aturan yang sesuai, lalu periksa apakah hasilmu menjawab pertanyaan.'
          when 'bahasa-indonesia' then 'Cari petunjuk yang mendukung gagasan, bedakan informasi dari pendapat, lalu periksa apakah simpulanmu tetap sesuai dengan teks.'
          when 'bahasa-inggris' then 'Cari kata atau kalimat yang menjadi petunjuk, tentukan makna dalam konteks, lalu periksa apakah jawabanmu didukung teks.'
          when 'bahasa-daerah' then 'Perhatikan ragam dan konteks tuturan, cari petunjuk dalam kalimat, lalu cocokkan tafsirmu dengan sumber atau penutur yang sesuai.'
          when 'pendidikan-pancasila' then 'Pertimbangkan aturan, hak, tanggung jawab, dan pihak yang terdampak. Jelaskan alasan dengan merujuk pada situasi yang diberikan.'
          when 'seni-budaya' then 'Sebutkan unsur yang dapat diamati, hubungkan dengan tujuan karya, dan bedakan pengamatan dari tafsir yang memerlukan sumber.'
          when 'pjok' then 'Tentukan tujuan aktivitas, perhatikan kondisi peserta dan lingkungan, lalu pilih tindakan yang sesuai aturan serta menjaga keselamatan.'
          when 'informatika' then 'Tentukan tujuan, masukan, proses, dan keluaran. Uji solusi pada keadaan yang diberikan serta periksa risiko atau data yang digunakan.'
          when 'ipa' then 'Pisahkan pengamatan dari dugaan, hubungkan bukti dengan konsep, lalu periksa apakah simpulanmu didukung hasil yang tersedia.'
          when 'ipas' then 'Pisahkan pengamatan dari dugaan, hubungkan bukti dengan konsep alam atau sosial, lalu periksa batas simpulanmu.'
          when 'ips' then 'Periksa lokasi, waktu, sumber, dan sudut pandang. Jelaskan bagaimana bukti mendukung simpulan tanpa memperluas klaim melebihi informasi.'
          else 'Tandai informasi penting, pilih konsep yang sesuai, dan periksa apakah alasanmu didukung situasi yang tersedia.'
        end
      )
    else stage.value end
    order by stage.ordinality
  )
  from pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, ordinality)
)
where post.is_published
  and (post.id like 'lmsx-%' or post.id like 'lmsy-%' or post.id like 'lms-inf-%')
  and exists (
    select 1 from pg_catalog.jsonb_array_elements(post.stages) stage
    where stage->>'key'='nalar'
  );

commit;
