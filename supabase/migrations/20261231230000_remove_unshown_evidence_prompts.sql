-- Remove artificial source-audit framing from expedition questions.
-- A link in the interface is not evidence presented in the question itself.
begin;

do $migration$
declare
  updated_questions integer;
  updated_objectives integer;
begin
  with updated as (
    update public.questions as question
    set prompt = regexp_replace(
          question.prompt,
          '^(Pos [^:]+:) (Kartu fakta: |Lengkapi kartu perjalanan dengan fakta yang tepat: |Saat mengelompokkan data wilayah, informasi yang benar adalah: |Seorang siswa memeriksa peta dan catatan perjalanan\. Kesimpulan yang didukung adalah: |Gunakan sumber rujukan Pos [^.]+\. |Periksa informasi pada sumber rujukan Pos [^,]+, lalu jawab: )',
          '\1 '
        ),
        updated_at = now()
    where question.context_ref like 'expedition-%'
      and question.grade_level between 4 and 9
      and question.is_published = true
      and question.context_ref not in ('expedition-sabang', 'expedition-banda-aceh')
      and question.prompt ~ '^(Pos [^:]+:) (Kartu fakta: |Lengkapi kartu perjalanan dengan fakta yang tepat: |Saat mengelompokkan data wilayah, informasi yang benar adalah: |Seorang siswa memeriksa peta dan catatan perjalanan\. Kesimpulan yang didukung adalah: |Gunakan sumber rujukan Pos [^.]+\. |Periksa informasi pada sumber rujukan Pos [^,]+, lalu jawab: )'
    returning question.id
  )
  select count(*) into updated_questions from updated;

  with revised_objectives (id, description) as (
    values
      ('expedition-4-jelajah-wilayah', 'Peserta didik mengenali fakta dasar tentang tempat, lingkungan, sejarah, dan budaya Nusantara.'),
      ('expedition-5-jelajah-wilayah', 'Peserta didik menghubungkan nama tempat dengan fakta tentang lingkungan dan kehidupan masyarakat.'),
      ('expedition-6-jelajah-wilayah', 'Peserta didik menjelaskan hubungan sederhana antara tempat, lingkungan, sejarah, dan budaya Nusantara.'),
      ('expedition-7-jelajah-wilayah', 'Peserta didik memahami informasi wilayah dan kehidupan masyarakat melalui pertanyaan kontekstual.'),
      ('expedition-8-jelajah-wilayah', 'Peserta didik menggunakan pengetahuan tentang wilayah, sejarah, dan budaya untuk menjawab pertanyaan kontekstual.'),
      ('expedition-9-jelajah-wilayah', 'Peserta didik menerapkan pengetahuan tentang wilayah, sejarah, dan budaya untuk menjawab pertanyaan kontekstual.')
  ), updated as (
    update public.learning_objectives as objective
    set description = revised.description,
        updated_at = now()
    from revised_objectives as revised
    where objective.id = revised.id
    returning objective.id
  )
  select count(*) into updated_objectives from updated;

  if updated_questions <> 660 then
    raise exception
      'Koreksi framing soal ekspedisi mengharapkan 660 soal; terbarui: %',
      updated_questions;
  end if;
  if updated_objectives <> 6 then
    raise exception
      'Koreksi tujuan belajar ekspedisi mengharapkan 6 baris; terbarui: %',
      updated_objectives;
  end if;
end;
$migration$;

commit;
