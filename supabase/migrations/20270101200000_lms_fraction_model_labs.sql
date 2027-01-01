-- Add age-appropriate interactive fraction models to the published lessons that teach them.
begin;

alter function public.learning_lab_config_valid(jsonb)
  rename to learning_lab_config_valid_without_fraction_model;

create function public.learning_lab_config_valid(target_lab jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  numerator_a_value integer;
  denominator_a_value integer;
  numerator_b_value integer;
  denominator_b_value integer;
begin
  if pg_catalog.jsonb_typeof(target_lab) is distinct from 'object'
    or pg_catalog.jsonb_typeof(target_lab -> 'title') is distinct from 'string'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'title', ''))) not between 3 and 100 then
    return false;
  end if;

  if target_lab ->> 'type' is distinct from 'fraction_model' then
    return public.learning_lab_config_valid_without_fraction_model(target_lab);
  end if;

  if (target_lab - array[
      'type', 'title', 'focus', 'numerator_a', 'denominator_a',
      'numerator_b', 'denominator_b', 'sign_a', 'sign_b'
    ]::text[]) <> '{}'::jsonb
    or pg_catalog.jsonb_typeof(target_lab -> 'focus') is distinct from 'string'
    or target_lab ->> 'focus' not in ('parts', 'equivalence', 'comparison', 'operations', 'conversion', 'signed_operations')
    or pg_catalog.jsonb_typeof(target_lab -> 'numerator_a') is distinct from 'number'
    or pg_catalog.jsonb_typeof(target_lab -> 'denominator_a') is distinct from 'number'
    or pg_catalog.jsonb_typeof(target_lab -> 'numerator_b') is distinct from 'number'
    or pg_catalog.jsonb_typeof(target_lab -> 'denominator_b') is distinct from 'number'
    or coalesce(target_lab ->> 'numerator_a', '') !~ '^(?:0|[1-9][0-9]?|100)$'
    or coalesce(target_lab ->> 'denominator_a', '') !~ '^(?:[2-9]|[1-9][0-9]|100)$'
    or coalesce(target_lab ->> 'numerator_b', '') !~ '^(?:0|[1-9][0-9]?|100)$'
    or coalesce(target_lab ->> 'denominator_b', '') !~ '^(?:[2-9]|[1-9][0-9]|100)$'
    or coalesce(target_lab ->> 'sign_a', '') not in ('-1', '1')
    or coalesce(target_lab ->> 'sign_b', '') not in ('-1', '1') then
    return false;
  end if;

  numerator_a_value := (target_lab ->> 'numerator_a')::integer;
  denominator_a_value := (target_lab ->> 'denominator_a')::integer;
  numerator_b_value := (target_lab ->> 'numerator_b')::integer;
  denominator_b_value := (target_lab ->> 'denominator_b')::integer;
  return numerator_a_value <= denominator_a_value and numerator_b_value <= denominator_b_value;
end;
$$;

revoke all on function public.learning_lab_config_valid(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.learning_lab_config_valid_without_fraction_model(jsonb) from public, anon, authenticated, service_role;

do $apply_fraction_labs$
declare
  invalid_post_id text;
  published_fraction_posts integer;
begin
  with configs(post_id, lab) as (
    values
      ('lms-mtk-4-pecahan', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Meja pecahan senilai', 'focus', 'equivalence',
        'numerator_a', 2, 'denominator_a', 6, 'numerator_b', 1, 'denominator_b', 3,
        'sign_a', 1, 'sign_b', 1
      )),
      ('lms-mtk-4-pecahan-operasi', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Meja tambah dan kurang pecahan', 'focus', 'operations',
        'numerator_a', 2, 'denominator_a', 7, 'numerator_b', 3, 'denominator_b', 7,
        'sign_a', 1, 'sign_b', 1
      )),
      ('lmsm-mtk-5-fractions', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Bandingkan dua pecahan', 'focus', 'comparison',
        'numerator_a', 3, 'denominator_a', 5, 'numerator_b', 2, 'denominator_b', 3,
        'sign_a', 1, 'sign_b', 1
      )),
      ('lmsm-mtk-5-decimals', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Jembatan pecahan dan desimal', 'focus', 'conversion',
        'numerator_a', 7, 'denominator_a', 10, 'numerator_b', 1, 'denominator_b', 2,
        'sign_a', 1, 'sign_b', 1
      )),
      ('lms-mtk-5-pecahan-desimal', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Ubah pecahan menjadi desimal dan persen', 'focus', 'conversion',
        'numerator_a', 3, 'denominator_a', 4, 'numerator_b', 1, 'denominator_b', 2,
        'sign_a', 1, 'sign_b', 1
      )),
      ('lms-mtk-7-bilangan-bulat-negatif', pg_catalog.jsonb_build_object(
        'type', 'fraction_model', 'title', 'Jelajahi operasi pecahan bertanda', 'focus', 'signed_operations',
        'numerator_a', 3, 'denominator_a', 4, 'numerator_b', 1, 'denominator_b', 2,
        'sign_a', -1, 'sign_b', 1
      ))
  )
  update public.learning_posts post
  set stages = (
    select pg_catalog.jsonb_agg(
      case
        when stage.value ->> 'key' = 'jelajahi' and not (stage.value ? 'lab')
          then pg_catalog.jsonb_set(stage.value, '{lab}', configs.lab, true)
        else stage.value
      end
      order by stage.ordinality
    )
    from pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, ordinality)
  ),
  updated_at = pg_catalog.now()
  from configs
  where post.id = configs.post_id
    and post.is_published
    and exists (
      select 1
      from pg_catalog.jsonb_array_elements(post.stages) as stage(value)
      where stage.value ->> 'key' = 'jelajahi'
        and not (stage.value ? 'lab')
    );

  select pg_catalog.count(*) into published_fraction_posts
  from public.learning_posts post
  where post.id in (
    'lms-mtk-4-pecahan',
    'lms-mtk-4-pecahan-operasi',
    'lmsm-mtk-5-fractions',
    'lmsm-mtk-5-decimals',
    'lms-mtk-5-pecahan-desimal',
    'lms-mtk-7-bilangan-bulat-negatif'
  )
    and post.is_published;

  if published_fraction_posts <> 6 then
    raise exception 'Diharapkan enam pos pecahan terbit; ditemukan %.', published_fraction_posts;
  end if;

  select post.id into invalid_post_id
  from public.learning_posts post
  where post.id in (
    'lms-mtk-4-pecahan',
    'lms-mtk-4-pecahan-operasi',
    'lmsm-mtk-5-fractions',
    'lmsm-mtk-5-decimals',
    'lms-mtk-5-pecahan-desimal',
    'lms-mtk-7-bilangan-bulat-negatif'
  )
    and post.is_published
    and not public.learning_post_stages_valid(post.stages)
  limit 1;

  if invalid_post_id is not null then
    raise exception 'Lab pecahan tidak lolos validasi tahap untuk pos %.', invalid_post_id;
  end if;

  if exists (
    select 1
    from public.learning_posts post
    where post.id in (
      'lms-mtk-4-pecahan',
      'lms-mtk-4-pecahan-operasi',
      'lmsm-mtk-5-fractions',
      'lmsm-mtk-5-decimals',
      'lms-mtk-5-pecahan-desimal',
      'lms-mtk-7-bilangan-bulat-negatif'
    )
      and post.is_published
      and not exists (
        select 1
        from pg_catalog.jsonb_array_elements(post.stages) as stage(value)
        where stage.value ->> 'key' = 'jelajahi'
          and stage.value -> 'lab' ->> 'type' = 'fraction_model'
      )
  ) then
    raise exception 'Satu atau lebih pos pecahan terbit tidak menerima lab fraction_model.';
  end if;
end;
$apply_fraction_labs$;

commit;
