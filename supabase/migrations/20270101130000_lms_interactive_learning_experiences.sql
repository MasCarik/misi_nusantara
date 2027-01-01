-- Add safe, server-graded learning interactions without changing the LMS route model.
begin;

alter table public.learning_post_activity_attempts
  add column response_payload jsonb not null default '{}'::jsonb;

create or replace function public.learning_post_stages_valid(target_stages jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  stage_count integer;
  stage jsonb;
  stage_key text;
  stage_rank integer;
  previous_rank integer := 0;
  has_understanding boolean := false;
  has_application boolean := false;
  activity_value jsonb;
  activity_type text;
  item_count integer;
  category_count integer;
  cards_value jsonb;
  card_value jsonb;
begin
  if pg_catalog.jsonb_typeof(target_stages) is distinct from 'array' then return false; end if;
  stage_count := pg_catalog.jsonb_array_length(target_stages);
  if stage_count < 4 or stage_count > 6 then return false; end if;

  for stage in
    select entry.value
    from pg_catalog.jsonb_array_elements(target_stages) with ordinality as entry(value, position)
    order by entry.position
  loop
    if pg_catalog.jsonb_typeof(stage) <> 'object' then return false; end if;
    stage_key := stage ->> 'key';
    stage_rank := pg_catalog.array_position(
      array['temukan', 'pahami', 'jelajahi', 'nalar', 'terapkan', 'refleksikan']::text[], stage_key
    );
    if stage_rank is null or stage_rank <= previous_rank then return false; end if;
    if pg_catalog.char_length(pg_catalog.btrim(coalesce(stage ->> 'title', ''))) not between 3 and 100
      or pg_catalog.char_length(pg_catalog.btrim(coalesce(stage ->> 'content', ''))) not between 40 and 2400 then
      return false;
    end if;
    has_understanding := has_understanding or stage_key = 'pahami';
    has_application := has_application or stage_key = 'terapkan';
    if stage_key <> 'terapkan' and stage ? 'activity' then return false; end if;

    if stage ? 'cards' then
      cards_value := stage -> 'cards';
      if pg_catalog.jsonb_typeof(cards_value) is distinct from 'array' then return false; end if;
      if pg_catalog.jsonb_array_length(cards_value) not between 1 and 4 then return false; end if;
      for card_value in select value from pg_catalog.jsonb_array_elements(cards_value) loop
        if pg_catalog.jsonb_typeof(card_value) is distinct from 'object'
          or pg_catalog.char_length(pg_catalog.btrim(coalesce(card_value ->> 'prompt', ''))) not between 3 and 120
          or pg_catalog.char_length(pg_catalog.btrim(coalesce(card_value ->> 'reveal', ''))) not between 10 and 700 then
          return false;
        end if;
      end loop;
    end if;

    if stage_key = 'terapkan' then
      activity_value := stage -> 'activity';
      if pg_catalog.jsonb_typeof(activity_value) is distinct from 'object'
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'question', ''))) not between 20 and 500
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'explanation', ''))) not between 40 and 1800
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'hint', ''))) not between 10 and 500 then
        return false;
      end if;
      activity_type := coalesce(activity_value ->> 'type', 'choice');

      if activity_type = 'choice' then
        if (activity_value - array['type', 'question', 'options', 'correct_option_id', 'explanation', 'hint']::text[]) <> '{}'::jsonb then
          return false;
        end if;
        if pg_catalog.jsonb_typeof(activity_value -> 'options') is distinct from 'array'
          or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'correct_option_id', ''))) not between 1 and 32 then
          return false;
        end if;
        item_count := pg_catalog.jsonb_array_length(activity_value -> 'options');
        if item_count < 2 or item_count > 4
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
            where pg_catalog.jsonb_typeof(option.value) is distinct from 'object'
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(option.value ->> 'id', ''))) not between 1 and 32
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(option.value ->> 'text', ''))) not between 1 and 300
          )
          or not exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
            where option.value ->> 'id' = activity_value ->> 'correct_option_id'
          )
          or (select pg_catalog.count(*) <> pg_catalog.count(distinct option.value ->> 'id')
              from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)) then
          return false;
        end if;
      elsif activity_type = 'sequence' then
        if (activity_value - array['type', 'question', 'items', 'correct_order', 'explanation', 'hint']::text[]) <> '{}'::jsonb then
          return false;
        end if;
        if pg_catalog.jsonb_typeof(activity_value -> 'items') is distinct from 'array'
          or pg_catalog.jsonb_typeof(activity_value -> 'correct_order') is distinct from 'array' then return false; end if;
        item_count := pg_catalog.jsonb_array_length(activity_value -> 'items');
        if item_count < 2 or item_count > 8
          or pg_catalog.jsonb_array_length(activity_value -> 'correct_order') <> item_count
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
            where pg_catalog.jsonb_typeof(item.value) is distinct from 'object'
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(item.value ->> 'id', ''))) not between 1 and 32
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(item.value ->> 'text', ''))) not between 1 and 300
          )
          or (select pg_catalog.count(*) <> pg_catalog.count(distinct item.value ->> 'id')
              from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value))
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'correct_order') answer(value)
            where pg_catalog.jsonb_typeof(answer.value) is distinct from 'string'
              or not exists (
                select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
                where item.value ->> 'id' = answer.value #>> '{}'
              )
          )
          or (select pg_catalog.count(*) <> pg_catalog.count(distinct answer.value #>> '{}')
              from pg_catalog.jsonb_array_elements(activity_value -> 'correct_order') answer(value))
          or (select pg_catalog.jsonb_agg(item.value ->> 'id' order by item.position)
              from pg_catalog.jsonb_array_elements(activity_value -> 'items') with ordinality item(value, position))
             = (activity_value -> 'correct_order') then
          return false;
        end if;
      elsif activity_type = 'categorize' then
        if (activity_value - array['type', 'question', 'items', 'categories', 'correct_assignments', 'explanation', 'hint']::text[]) <> '{}'::jsonb then
          return false;
        end if;
        if pg_catalog.jsonb_typeof(activity_value -> 'items') is distinct from 'array'
          or pg_catalog.jsonb_typeof(activity_value -> 'categories') is distinct from 'array'
          or pg_catalog.jsonb_typeof(activity_value -> 'correct_assignments') is distinct from 'object' then return false; end if;
        item_count := pg_catalog.jsonb_array_length(activity_value -> 'items');
        category_count := pg_catalog.jsonb_array_length(activity_value -> 'categories');
        if item_count < 2 or item_count > 8 or category_count < 2 or category_count > 4
          or pg_catalog.jsonb_object_length(activity_value -> 'correct_assignments') <> item_count
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
            where pg_catalog.jsonb_typeof(item.value) is distinct from 'object'
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(item.value ->> 'id', ''))) not between 1 and 32
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(item.value ->> 'text', ''))) not between 1 and 300
          )
          or (select pg_catalog.count(*) <> pg_catalog.count(distinct item.value ->> 'id')
              from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value))
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'categories') category(value)
            where pg_catalog.jsonb_typeof(category.value) is distinct from 'object'
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(category.value ->> 'id', ''))) not between 1 and 32
              or pg_catalog.char_length(pg_catalog.btrim(coalesce(category.value ->> 'label', ''))) not between 1 and 100
          )
          or (select pg_catalog.count(*) <> pg_catalog.count(distinct category.value ->> 'id')
              from pg_catalog.jsonb_array_elements(activity_value -> 'categories') category(value))
          or exists (
            select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
            where not (activity_value -> 'correct_assignments' ? (item.value ->> 'id'))
              or not exists (
                select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'categories') category(value)
                where category.value ->> 'id' = activity_value -> 'correct_assignments' ->> (item.value ->> 'id')
              )
          ) then
          return false;
        end if;
      else
        return false;
      end if;
    end if;
    previous_rank := stage_rank;
  end loop;
  return has_understanding and has_application;
end;
$$;
revoke all on function public.learning_post_stages_valid(jsonb) from public, anon, authenticated, service_role;

create or replace function public.get_learning_post(target_post_id text)
returns table (
  post_id text, grade_level smallint, subject_id text, post_order smallint,
  objective_code text, title text, summary text, duration_minutes smallint,
  stages jsonb, current_stage smallint, is_completed boolean, source_reference text
)
language plpgsql stable security definer set search_path = ''
as $$
declare actor_id uuid := (select auth.uid());
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  return query
  select post.id, post.grade_level, post.subject_id, post.post_order,
    objective.code, post.title, post.summary, post.duration_minutes,
    (select pg_catalog.jsonb_agg(
       case when pg_catalog.jsonb_typeof(stage.value -> 'activity') = 'object'
         then pg_catalog.jsonb_set(stage.value, '{activity}',
           (stage.value -> 'activity') - array[
             'correct_option_id', 'correct_order', 'correct_assignments', 'explanation', 'hint'
           ]::text[])
         else stage.value end
       order by stage.ordinality)
     from pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, ordinality)),
    coalesce(progress.current_stage, 0)::smallint, progress.completed_at is not null,
    post.source_reference
  from public.learning_posts post
  join public.learning_objectives objective on objective.id = post.objective_id
  left join public.learning_post_progress progress
    on progress.post_id = post.id and progress.user_id = actor_id
  where post.id = target_post_id and post.is_published
    and not exists (
      select 1 from public.learning_posts previous
      where previous.is_published and previous.grade_level = post.grade_level
        and previous.subject_id = post.subject_id and previous.post_order < post.post_order
        and not exists (
          select 1 from public.learning_post_progress previous_progress
          where previous_progress.user_id = actor_id
            and previous_progress.post_id = previous.id
            and previous_progress.completed_at is not null
        )
    );
end;
$$;

create or replace function public.check_learning_post_activity(target_post_id text, submitted_option_id text)
returns table (is_correct boolean, feedback text, correct_option_text text, attempt_count integer)
language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  post_grade smallint;
  post_subject text;
  post_order_value smallint;
  activity_position integer;
  activity_value jsonb;
  activity_type text;
  submitted_payload jsonb;
  response_payload_value jsonb;
  response_id text;
  correct_id text;
  correct_text text;
  hint_text text;
  explanation_text text;
  result_correct boolean;
  attempts integer;
  item_count integer;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(submitted_option_id, ''))) not between 1 and 4096 then
    raise exception 'Jawaban belum valid';
  end if;
  select post.grade_level, post.subject_id, post.post_order, stage.value -> 'activity', stage.position::integer
    into post_grade, post_subject, post_order_value, activity_value, activity_position
  from public.learning_posts post
  cross join lateral pg_catalog.jsonb_array_elements(post.stages) with ordinality as stage(value, position)
  where post.id = target_post_id and post.is_published and stage.value ->> 'key' = 'terapkan';
  if activity_value is null then raise exception 'Cek penerapan tidak ditemukan'; end if;
  if not exists (
    select 1 from public.learning_post_progress progress
    where progress.user_id = actor_id and progress.post_id = target_post_id
      and progress.current_stage >= activity_position - 1
  ) then raise exception 'Pelajari tahap sebelum cek penerapan terlebih dahulu'; end if;
  if exists (
    select 1 from public.learning_posts previous
    where previous.is_published and previous.grade_level = post_grade
      and previous.subject_id = post_subject and previous.post_order < post_order_value
      and not exists (
        select 1 from public.learning_post_progress previous_progress
        where previous_progress.user_id = actor_id and previous_progress.post_id = previous.id
          and previous_progress.completed_at is not null
      )
  ) then raise exception 'Selesaikan pos sebelumnya terlebih dahulu'; end if;

  activity_type := coalesce(activity_value ->> 'type', 'choice');
  hint_text := activity_value ->> 'hint';
  explanation_text := activity_value ->> 'explanation';
  result_correct := false;
  if activity_type = 'choice' then
    correct_id := activity_value ->> 'correct_option_id';
    if pg_catalog.char_length(pg_catalog.btrim(submitted_option_id)) > 32 then
      raise exception 'Pilihan jawaban tidak valid';
    end if;
    if not exists (
      select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
      where option.value ->> 'id' = pg_catalog.btrim(submitted_option_id)
    ) then raise exception 'Pilihan tidak tersedia pada aktivitas ini'; end if;
    select option.value ->> 'text' into correct_text
    from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
    where option.value ->> 'id' = correct_id;
    result_correct := pg_catalog.btrim(submitted_option_id) = correct_id;
    response_id := pg_catalog.btrim(submitted_option_id);
    response_payload_value := pg_catalog.jsonb_build_object('type', 'choice', 'option_id', response_id);
  else
    begin
      submitted_payload := submitted_option_id::jsonb;
    exception when others then
      raise exception 'Jawaban interaktif tidak terbaca';
    end;
    if pg_catalog.jsonb_typeof(submitted_payload) is distinct from 'object'
      or submitted_payload ->> 'type' is distinct from activity_type then
      raise exception 'Jenis jawaban tidak cocok dengan aktivitas';
    end if;
    response_id := 'interactive';
    response_payload_value := submitted_payload;

    if activity_type = 'sequence' then
      if pg_catalog.jsonb_typeof(submitted_payload -> 'order') is distinct from 'array' then
        raise exception 'Urutan jawaban belum lengkap';
      end if;
      item_count := pg_catalog.jsonb_array_length(activity_value -> 'items');
      if pg_catalog.jsonb_array_length(submitted_payload -> 'order') <> item_count
        or exists (
          select 1 from pg_catalog.jsonb_array_elements(submitted_payload -> 'order') answer(value)
          where pg_catalog.jsonb_typeof(answer.value) is distinct from 'string'
            or not exists (
              select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
              where item.value ->> 'id' = answer.value #>> '{}'
            )
        )
        or (select pg_catalog.count(*) <> pg_catalog.count(distinct answer.value #>> '{}')
            from pg_catalog.jsonb_array_elements(submitted_payload -> 'order') answer(value)) then
        raise exception 'Urutan jawaban belum lengkap';
      end if;
      result_correct := submitted_payload -> 'order' = activity_value -> 'correct_order';
    elsif activity_type = 'categorize' then
      if pg_catalog.jsonb_typeof(submitted_payload -> 'assignments') is distinct from 'object' then
        raise exception 'Pengelompokan jawaban belum lengkap';
      end if;
      item_count := pg_catalog.jsonb_array_length(activity_value -> 'items');
      if pg_catalog.jsonb_object_length(submitted_payload -> 'assignments') <> item_count
        or exists (
          select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'items') item(value)
          where not (submitted_payload -> 'assignments' ? (item.value ->> 'id'))
            or not exists (
              select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'categories') category(value)
              where category.value ->> 'id' = submitted_payload -> 'assignments' ->> (item.value ->> 'id')
            )
        ) then raise exception 'Pengelompokan jawaban belum lengkap'; end if;
      result_correct := submitted_payload -> 'assignments' = activity_value -> 'correct_assignments';
    else
      raise exception 'Jenis aktivitas belum didukung';
    end if;
  end if;

  insert into public.learning_post_activity_attempts (
    user_id, post_id, response_option_id, response_payload, is_correct, attempt_count, updated_at
  ) values (actor_id, target_post_id, response_id, response_payload_value, result_correct, 1, pg_catalog.now())
  on conflict (user_id, post_id) do update
    set response_option_id = case when public.learning_post_activity_attempts.is_correct
          then public.learning_post_activity_attempts.response_option_id else excluded.response_option_id end,
        response_payload = case when public.learning_post_activity_attempts.is_correct
          then public.learning_post_activity_attempts.response_payload else excluded.response_payload end,
        is_correct = public.learning_post_activity_attempts.is_correct or excluded.is_correct,
        attempt_count = public.learning_post_activity_attempts.attempt_count + 1,
        updated_at = pg_catalog.now()
  returning public.learning_post_activity_attempts.attempt_count into attempts;
  return query select result_correct,
    case when result_correct then explanation_text else hint_text end,
    case when result_correct then correct_text else null end,
    attempts;
end;
$$;

revoke all on function public.get_learning_post(text) from public, anon, service_role;
revoke all on function public.check_learning_post_activity(text, text) from public, anon, service_role;
grant execute on function public.get_learning_post(text) to authenticated;
grant execute on function public.check_learning_post_activity(text, text) to authenticated;

comment on column public.learning_post_activity_attempts.response_payload is
  'Student submitted payload for server-graded formative activity; private to owner and staff-free.';

commit;
