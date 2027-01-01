-- Add small, task-specific learning labs only to lessons where their model helps.
begin;

alter function public.learning_lab_config_valid(jsonb)
  rename to learning_lab_config_valid_without_reasoning_labs;

create function public.learning_lab_config_valid(target_lab jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  lab_type text;
  focus_value text;
  dataset_value text;
begin
  if pg_catalog.jsonb_typeof(target_lab) is distinct from 'object'
    or pg_catalog.jsonb_typeof(target_lab -> 'title') is distinct from 'string'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'title', ''))) not between 3 and 100 then
    return false;
  end if;

  lab_type := target_lab ->> 'type';
  if lab_type = 'kpk_fpb' then
    return (target_lab - array['type', 'title', 'period_a', 'period_b', 'group_a', 'group_b']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'period_a') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'period_b') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'group_a') = 'number'
      and pg_catalog.jsonb_typeof(target_lab -> 'group_b') = 'number'
      and coalesce(target_lab ->> 'period_a', '') ~ '^[2-8]$'
      and coalesce(target_lab ->> 'period_b', '') ~ '^[2-8]$'
      and coalesce(target_lab ->> 'group_a', '') ~ '^(?:1[2-9]|2[0-9]|3[0-6])$'
      and coalesce(target_lab ->> 'group_b', '') ~ '^(?:1[2-9]|2[0-9]|3[0-6])$';
  elsif lab_type = 'data_investigation' then
    if (target_lab - array['type', 'title', 'dataset', 'focus']::text[]) <> '{}'::jsonb
      or pg_catalog.jsonb_typeof(target_lab -> 'dataset') is distinct from 'string'
      or pg_catalog.jsonb_typeof(target_lab -> 'focus') is distinct from 'string' then
      return false;
    end if;
    dataset_value := target_lab ->> 'dataset';
    focus_value := target_lab ->> 'focus';
    return (focus_value = 'compare' and dataset_value = 'book_loans')
      or (focus_value = 'labels' and dataset_value = 'class_labels')
      or (focus_value = 'chart_choice' and dataset_value = 'temperature')
      or (focus_value = 'formula' and dataset_value = 'formula_values')
      or (focus_value = 'spread' and dataset_value = 'score_spread');
  elsif lab_type = 'ratio_double_line' then
    if (target_lab - array['type', 'title', 'focus', 'value_a', 'value_b', 'target_b']::text[]) <> '{}'::jsonb
      or pg_catalog.jsonb_typeof(target_lab -> 'focus') is distinct from 'string'
      or pg_catalog.jsonb_typeof(target_lab -> 'value_a') is distinct from 'number'
      or pg_catalog.jsonb_typeof(target_lab -> 'value_b') is distinct from 'number'
      or pg_catalog.jsonb_typeof(target_lab -> 'target_b') is distinct from 'number'
      or target_lab ->> 'focus' not in ('equivalent', 'unit_rate')
      or coalesce(target_lab ->> 'value_a', '') !~ '^[1-9][0-9]{0,2}$'
      or coalesce(target_lab ->> 'value_b', '') !~ '^[1-9][0-9]{0,2}$'
      or coalesce(target_lab ->> 'target_b', '') !~ '^[1-9][0-9]{0,2}$' then
      return false;
    end if;
    if target_lab ->> 'focus' = 'equivalent' then
      return (target_lab ->> 'target_b')::integer <= (target_lab ->> 'value_b')::integer * 4
        and (target_lab ->> 'target_b')::integer % (target_lab ->> 'value_b')::integer = 0;
    end if;
    return (target_lab ->> 'target_b')::integer between 1 and 8;
  elsif lab_type = 'food_web' then
    return (target_lab - array['type', 'title', 'complexity']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'complexity') is not distinct from 'string'
      and target_lab ->> 'complexity' in ('simple', 'extended');
  elsif lab_type = 'algorithm_tracer' then
    return (target_lab - array['type', 'title', 'focus']::text[]) = '{}'::jsonb
      and pg_catalog.jsonb_typeof(target_lab -> 'focus') is not distinct from 'string'
      and target_lab ->> 'focus' in ('sequence', 'repeat', 'debug', 'test_cases');
  end if;

  return public.learning_lab_config_valid_without_reasoning_labs(target_lab);
end;
$$;

revoke all on function public.learning_lab_config_valid(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.learning_lab_config_valid_without_reasoning_labs(jsonb) from public, anon, authenticated, service_role;

do $apply_reasoning_labs$
declare
  target_count integer;
  invalid_post_id text;
begin
  with configs(post_id, grade_level, subject_id, lab) as (
    values
      ('lms-mtk-4-kpk-fpb', 4::smallint, 'matematika', pg_catalog.jsonb_build_object(
        'type', 'kpk_fpb', 'title', 'Jadwal bertemu dan kelompok sama rata',
        'period_a', 4, 'period_b', 6, 'group_a', 12, 'group_b', 18
      )),
      ('lmsx-mtk-4-data', 4::smallint, 'matematika', pg_catalog.jsonb_build_object(
        'type', 'data_investigation', 'title', 'Studio membaca data peminjaman',
        'dataset', 'book_loans', 'focus', 'compare'
      )),
      ('lmsm-mtk-8-data', 8::smallint, 'matematika', pg_catalog.jsonb_build_object(
        'type', 'data_investigation', 'title', 'Pilih grafik sesuai pertanyaan',
        'dataset', 'temperature', 'focus', 'chart_choice'
      )),
      ('lms-inf-7-data', 7::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'data_investigation', 'title', 'Periksa kelengkapan konteks data',
        'dataset', 'class_labels', 'focus', 'labels'
      )),
      ('lms-inf-8-olah-data', 8::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'data_investigation', 'title', 'Uji rentang rumus rata-rata',
        'dataset', 'formula_values', 'focus', 'formula'
      )),
      ('lms-inf-9-analisis-data', 9::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'data_investigation', 'title', 'Bandingkan rata-rata dan sebaran',
        'dataset', 'score_spread', 'focus', 'spread'
      )),
      ('lmsm-mtk-6-ratio', 6::smallint, 'matematika', pg_catalog.jsonb_build_object(
        'type', 'ratio_double_line', 'title', 'Garis rasio yang tetap setara',
        'focus', 'equivalent', 'value_a', 4, 'value_b', 7, 'target_b', 14
      )),
      ('lmsm-mtk-7-rates', 7::smallint, 'matematika', pg_catalog.jsonb_build_object(
        'type', 'ratio_double_line', 'title', 'Temukan laju untuk satu jam',
        'focus', 'unit_rate', 'value_a', 90, 'value_b', 3, 'target_b', 1
      )),
      ('lmsx-ipas-5-foodweb', 5::smallint, 'ipas', pg_catalog.jsonb_build_object(
        'type', 'food_web', 'title', 'Telusuri dampak pada jaring makanan', 'complexity', 'simple'
      )),
      ('lmsx-ipa-8-ecosystem', 8::smallint, 'ipa', pg_catalog.jsonb_build_object(
        'type', 'food_web', 'title', 'Bandingkan dampak langsung dalam ekosistem', 'complexity', 'extended'
      )),
      ('lms-inf-7-algoritma', 7::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'algorithm_tracer', 'title', 'Susun instruksi menuju tujuan', 'focus', 'sequence'
      )),
      ('lms-inf-8-pola-algoritma', 8::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'algorithm_tracer', 'title', 'Ganti langkah berulang dengan pola', 'focus', 'repeat'
      )),
      ('lms-inf-8-program', 8::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'algorithm_tracer', 'title', 'Uji kondisi pada nilai batas', 'focus', 'test_cases'
      )),
      ('lms-inf-9-rancang-program', 9::smallint, 'informatika', pg_catalog.jsonb_build_object(
        'type', 'algorithm_tracer', 'title', 'Telusuri program saat data tidak ditemukan', 'focus', 'debug'
      ))
  ), preflight as (
    select config.post_id
    from configs config
    left join public.learning_posts post on post.id = config.post_id
    where post.id is null
      or not post.is_published
      or post.grade_level <> config.grade_level
      or post.subject_id <> config.subject_id
      or pg_catalog.jsonb_typeof(post.stages) is distinct from 'array'
      or (select pg_catalog.count(*) from pg_catalog.jsonb_array_elements(post.stages) stage(value)
          where stage.value ->> 'key' = 'jelajahi') <> 1
      or exists (select 1 from pg_catalog.jsonb_array_elements(post.stages) stage(value)
          where stage.value ->> 'key' = 'jelajahi' and stage.value ? 'lab')
      or not public.learning_lab_config_valid(config.lab)
  )
  select pg_catalog.count(*) into target_count from preflight;

  if target_count <> 0 then
    raise exception 'Reasoning lab preflight failed for % lesson(s); no lesson was changed.', target_count;
  end if;

  with configs(post_id, lab) as (
    values
      ('lms-mtk-4-kpk-fpb', pg_catalog.jsonb_build_object('type','kpk_fpb','title','Jadwal bertemu dan kelompok sama rata','period_a',4,'period_b',6,'group_a',12,'group_b',18)),
      ('lmsx-mtk-4-data', pg_catalog.jsonb_build_object('type','data_investigation','title','Studio membaca data peminjaman','dataset','book_loans','focus','compare')),
      ('lmsm-mtk-8-data', pg_catalog.jsonb_build_object('type','data_investigation','title','Pilih grafik sesuai pertanyaan','dataset','temperature','focus','chart_choice')),
      ('lms-inf-7-data', pg_catalog.jsonb_build_object('type','data_investigation','title','Periksa kelengkapan konteks data','dataset','class_labels','focus','labels')),
      ('lms-inf-8-olah-data', pg_catalog.jsonb_build_object('type','data_investigation','title','Uji rentang rumus rata-rata','dataset','formula_values','focus','formula')),
      ('lms-inf-9-analisis-data', pg_catalog.jsonb_build_object('type','data_investigation','title','Bandingkan rata-rata dan sebaran','dataset','score_spread','focus','spread')),
      ('lmsm-mtk-6-ratio', pg_catalog.jsonb_build_object('type','ratio_double_line','title','Garis rasio yang tetap setara','focus','equivalent','value_a',4,'value_b',7,'target_b',14)),
      ('lmsm-mtk-7-rates', pg_catalog.jsonb_build_object('type','ratio_double_line','title','Temukan laju untuk satu jam','focus','unit_rate','value_a',90,'value_b',3,'target_b',1)),
      ('lmsx-ipas-5-foodweb', pg_catalog.jsonb_build_object('type','food_web','title','Telusuri dampak pada jaring makanan','complexity','simple')),
      ('lmsx-ipa-8-ecosystem', pg_catalog.jsonb_build_object('type','food_web','title','Bandingkan dampak langsung dalam ekosistem','complexity','extended')),
      ('lms-inf-7-algoritma', pg_catalog.jsonb_build_object('type','algorithm_tracer','title','Susun instruksi menuju tujuan','focus','sequence')),
      ('lms-inf-8-pola-algoritma', pg_catalog.jsonb_build_object('type','algorithm_tracer','title','Ganti langkah berulang dengan pola','focus','repeat')),
      ('lms-inf-8-program', pg_catalog.jsonb_build_object('type','algorithm_tracer','title','Uji kondisi pada nilai batas','focus','test_cases')),
      ('lms-inf-9-rancang-program', pg_catalog.jsonb_build_object('type','algorithm_tracer','title','Telusuri program saat data tidak ditemukan','focus','debug'))
  )
  update public.learning_posts post
  set stages = (
    select pg_catalog.jsonb_agg(
      case when stage.value ->> 'key' = 'jelajahi'
        then pg_catalog.jsonb_set(stage.value, '{lab}', config.lab, true)
        else stage.value end
      order by stage.ordinality
    )
    from pg_catalog.jsonb_array_elements(post.stages) with ordinality stage(value, ordinality)
  ), updated_at = pg_catalog.now()
  from configs config
  where post.id = config.post_id;

  if (select pg_catalog.count(*) from public.learning_posts post where post.id in (
    'lms-mtk-4-kpk-fpb','lmsx-mtk-4-data','lmsm-mtk-8-data','lms-inf-7-data',
    'lms-inf-8-olah-data','lms-inf-9-analisis-data','lmsm-mtk-6-ratio','lmsm-mtk-7-rates',
    'lmsx-ipas-5-foodweb','lmsx-ipa-8-ecosystem','lms-inf-7-algoritma',
    'lms-inf-8-pola-algoritma','lms-inf-8-program','lms-inf-9-rancang-program'
  ) and post.is_published and public.learning_post_stages_valid(post.stages)) <> 14 then
    raise exception 'Reasoning lab post-validation failed; transaction rolled back.';
  end if;

  select post.id into invalid_post_id
  from public.learning_posts post
  where post.id in (
    'lms-mtk-4-kpk-fpb','lmsx-mtk-4-data','lmsm-mtk-8-data','lms-inf-7-data',
    'lms-inf-8-olah-data','lms-inf-9-analisis-data','lmsm-mtk-6-ratio','lmsm-mtk-7-rates',
    'lmsx-ipas-5-foodweb','lmsx-ipa-8-ecosystem','lms-inf-7-algoritma',
    'lms-inf-8-pola-algoritma','lms-inf-8-program','lms-inf-9-rancang-program'
  ) and not exists (
    select 1 from pg_catalog.jsonb_array_elements(post.stages) stage(value)
    where stage.value ->> 'key' = 'jelajahi'
      and stage.value -> 'lab' ->> 'type' in ('kpk_fpb','data_investigation','ratio_double_line','food_web','algorithm_tracer')
  ) limit 1;
  if invalid_post_id is not null then
    raise exception 'Expected a validated reasoning lab in lesson %; transaction rolled back.', invalid_post_id;
  end if;
end;
$apply_reasoning_labs$;

commit;
