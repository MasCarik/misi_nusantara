-- Batch editorial corrections for the complete Sabang–Merauke expedition bank.
-- Keeps stable question IDs and option IDs so existing session manifests remain valid.
begin;

do $migration$
declare
  updated_count integer;
  corrected_pempek_options integer;
begin
  with grades (grade_level) as (
    values (4), (5), (6), (7), (8), (9)
  ), revised_specs (context_ref, item_index, prompt) as (
    values
      ('expedition-palembang', 5,
       'Pos Palembang: Pempek khas Palembang umumnya dibuat dari campuran ...'),
      ('expedition-yogyakarta', 5,
       'Pos Yogyakarta: Kompleks Candi Prambanan berada di perbatasan Daerah Istimewa Yogyakarta dan ...'),
      ('expedition-banjarmasin', 1,
       'Pos Banjarmasin: Banjarmasin berada di Provinsi ...'),
      ('expedition-mataram', 3,
       'Pos Mataram: Salah satu kelompok masyarakat dengan tradisi kuat di Pulau Lombok adalah masyarakat ...'),
      ('expedition-kupang', 3,
       'Pos Kupang: Pada teknik tenun ikat yang berkembang di berbagai wilayah Nusa Tenggara Timur, proses pembentukan motif dilakukan dengan ...')
  ), target_questions as (
    select
      'expedition-' || replace(revised.context_ref, 'expedition-', '')
        || '-g' || grades.grade_level || '-' || revised.item_index as question_id,
      revised.context_ref,
      revised.prompt
    from revised_specs as revised
    cross join grades
  ), updated as (
    update public.questions as question
    set prompt = target.prompt,
        options = case
          when target.context_ref = 'expedition-palembang' then (
            select jsonb_agg(
              jsonb_set(
                option.value,
                '{text}',
                to_jsonb(
                  case option.value ->> 'text'
                    when 'ikan dan sagu' then 'ikan dan tepung tapioka'
                    else option.value ->> 'text'
                  end
                )
              ) order by option.ordinality
            )
            from jsonb_array_elements(question.options)
              with ordinality as option(value, ordinality)
          )
          else question.options
        end,
        updated_at = now()
    from target_questions as target
    where question.id = target.question_id
      and question.context_ref = target.context_ref
      and question.is_published = true
    returning question.id, question.context_ref
  )
  select count(*) into updated_count from updated;

  if updated_count <> 30 then
    raise exception
      'Moderasi ekspedisi mengharapkan tepat 30 soal (5 butir × 6 kelas); terbarui: %',
      updated_count;
  end if;

  select count(*) into corrected_pempek_options
  from public.questions as question
  where question.context_ref = 'expedition-palembang'
    and question.id like 'expedition-palembang-g%-5'
    and question.options @> '[{"text":"ikan dan tepung tapioka"}]'::jsonb
    and not question.options @> '[{"text":"ikan dan sagu"}]'::jsonb;

  if corrected_pempek_options <> 6 then
    raise exception
      'Koreksi bahan pempek mengharapkan 6 opsi yang diperbarui; ditemukan: %',
      corrected_pempek_options;
  end if;
end;
$migration$;

commit;
