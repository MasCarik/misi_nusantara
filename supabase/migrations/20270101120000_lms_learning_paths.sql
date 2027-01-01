-- Ordered LMS learning paths: each grade/subject is a route and each lesson is a post.
-- Lesson progress is private and does not write XP or competency evidence.

begin;

create table public.learning_posts (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  subject_id text not null references public.subjects(id) on delete restrict,
  grade_level smallint not null check (grade_level between 4 and 9),
  post_order smallint not null check (post_order between 1 and 200),
  objective_id text not null references public.learning_objectives(id) on delete restrict,
  title text not null check (char_length(trim(title)) between 3 and 120),
  summary text not null check (char_length(trim(summary)) between 10 and 320),
  duration_minutes smallint not null default 8 check (duration_minutes between 3 and 60),
  stages jsonb not null,
  source_reference text,
  is_published boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (grade_level, subject_id, post_order),
  check (not is_published or (
    published_by is not null and published_at is not null
    and source_reference is not null
    and char_length(trim(source_reference)) between 10 and 1000
  ))
);

create index learning_posts_published_path_idx
  on public.learning_posts (grade_level, subject_id, post_order)
  where is_published;

create table public.learning_post_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id text not null references public.learning_posts(id) on delete cascade,
  current_stage smallint not null default 0 check (current_stage between 0 and 5),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.learning_post_activity_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id text not null references public.learning_posts(id) on delete cascade,
  response_option_id text not null check (char_length(response_option_id) between 1 and 32),
  is_correct boolean not null,
  attempt_count integer not null default 1 check (attempt_count > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index learning_post_progress_completed_idx
  on public.learning_post_progress (post_id, user_id)
  where completed_at is not null;

create table public.learning_post_import_batches (
  request_id uuid primary key,
  imported_by uuid not null references auth.users(id) on delete restrict,
  file_name text not null check (char_length(file_name) between 1 and 200),
  payload_hash text not null check (payload_hash ~ '^[a-f0-9]{32}$'),
  post_count integer not null check (post_count between 1 and 100),
  post_ids text[] not null,
  created_at timestamptz not null default now()
);

alter table public.learning_posts enable row level security;
alter table public.learning_post_progress enable row level security;
alter table public.learning_post_activity_attempts enable row level security;
alter table public.learning_post_import_batches enable row level security;
revoke all on public.learning_posts from public, anon, authenticated, service_role;
revoke all on public.learning_post_progress from public, anon, authenticated, service_role;
revoke all on public.learning_post_activity_attempts from public, anon, authenticated, service_role;
revoke all on public.learning_post_import_batches from public, anon, authenticated, service_role;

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
  option_count integer;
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
      array['temukan', 'pahami', 'jelajahi', 'nalar', 'terapkan', 'refleksikan']::text[],
      stage_key
    );
    if stage_rank is null or stage_rank <= previous_rank then return false; end if;
    if pg_catalog.char_length(pg_catalog.btrim(coalesce(stage ->> 'title', ''))) not between 3 and 100 then
      return false;
    end if;
    if pg_catalog.char_length(pg_catalog.btrim(coalesce(stage ->> 'content', ''))) not between 40 and 2400 then
      return false;
    end if;
    has_understanding := has_understanding or stage_key = 'pahami';
    has_application := has_application or stage_key = 'terapkan';
    if stage_key = 'terapkan' then
      activity_value := stage -> 'activity';
      if pg_catalog.jsonb_typeof(activity_value) is distinct from 'object'
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'question', ''))) not between 20 and 500
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'correct_option_id', ''))) not between 1 and 32
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'explanation', ''))) not between 40 and 1800
        or pg_catalog.char_length(pg_catalog.btrim(coalesce(activity_value ->> 'hint', ''))) not between 10 and 500
        or pg_catalog.jsonb_typeof(activity_value -> 'options') is distinct from 'array' then
        return false;
      end if;
      option_count := pg_catalog.jsonb_array_length(activity_value -> 'options');
      if option_count < 2 or option_count > 4
        or not exists (
          select 1 from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
          where option.value ->> 'id' = activity_value ->> 'correct_option_id'
            and pg_catalog.char_length(pg_catalog.btrim(coalesce(option.value ->> 'text', ''))) between 1 and 300
        )
        or (select pg_catalog.count(*) <> pg_catalog.count(distinct option.value ->> 'id')
            from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)) then
        return false;
      end if;
    end if;
    previous_rank := stage_rank;
  end loop;
  return has_understanding and has_application;
end;
$$;
revoke all on function public.learning_post_stages_valid(jsonb) from public, anon, authenticated, service_role;

create or replace function public.get_learning_catalog()
returns table (
  grade_level smallint, subject_id text, subject_name text,
  post_count integer, completed_count integer, next_post_id text, next_post_title text
)
language plpgsql stable security definer set search_path = ''
as $$
declare actor_id uuid := (select auth.uid());
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  return query
  select post.grade_level, post.subject_id, subject.name,
    pg_catalog.count(*)::integer,
    pg_catalog.count(*) filter (where progress.completed_at is not null)::integer,
    (select candidate.id
     from public.learning_posts candidate
     left join public.learning_post_progress candidate_progress
       on candidate_progress.post_id = candidate.id and candidate_progress.user_id = actor_id
     where candidate.is_published and candidate.grade_level = post.grade_level
       and candidate.subject_id = post.subject_id and candidate_progress.completed_at is null
     order by candidate.post_order limit 1),
    (select candidate.title
     from public.learning_posts candidate
     left join public.learning_post_progress candidate_progress
       on candidate_progress.post_id = candidate.id and candidate_progress.user_id = actor_id
     where candidate.is_published and candidate.grade_level = post.grade_level
       and candidate.subject_id = post.subject_id and candidate_progress.completed_at is null
     order by candidate.post_order limit 1)
  from public.learning_posts post
  join public.subjects subject on subject.id = post.subject_id
  left join public.learning_post_progress progress
    on progress.post_id = post.id and progress.user_id = actor_id
  where post.is_published
  group by post.grade_level, post.subject_id, subject.name
  order by post.grade_level, subject.name;
end;
$$;

create or replace function public.get_learning_path(target_grade_level smallint, target_subject_id text)
returns table (
  post_id text, post_order smallint, objective_code text, title text, summary text,
  duration_minutes smallint, stage_count smallint, is_unlocked boolean,
  is_completed boolean, current_stage smallint
)
language plpgsql stable security definer set search_path = ''
as $$
declare actor_id uuid := (select auth.uid());
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  if target_grade_level not between 4 and 9 then raise exception 'Jenjang tidak valid'; end if;
  if not exists (select 1 from public.subjects subject where subject.id = target_subject_id) then
    raise exception 'Mata pelajaran tidak dikenal';
  end if;
  return query
  select post.id, post.post_order, objective.code, post.title, post.summary,
    post.duration_minutes, pg_catalog.jsonb_array_length(post.stages)::smallint,
    not exists (
      select 1 from public.learning_posts previous
      where previous.is_published and previous.grade_level = post.grade_level
        and previous.subject_id = post.subject_id and previous.post_order < post.post_order
        and not exists (
          select 1 from public.learning_post_progress previous_progress
          where previous_progress.user_id = actor_id
            and previous_progress.post_id = previous.id
            and previous_progress.completed_at is not null
        )
    ),
    progress.completed_at is not null, coalesce(progress.current_stage, 0)::smallint
  from public.learning_posts post
  join public.learning_objectives objective on objective.id = post.objective_id
  left join public.learning_post_progress progress
    on progress.post_id = post.id and progress.user_id = actor_id
  where post.is_published and post.grade_level = target_grade_level
    and post.subject_id = target_subject_id
  order by post.post_order;
end;
$$;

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
       case when stage.value ->> 'key' = 'terapkan'
         then pg_catalog.jsonb_set(stage.value, '{activity}',
           (stage.value -> 'activity') - array['correct_option_id', 'explanation', 'hint']::text[])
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

create or replace function public.save_learning_post_progress(
  target_post_id text, target_stage smallint, mark_completed boolean default false
)
returns table (current_stage smallint, completed_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  target_order smallint;
  target_grade smallint;
  target_subject text;
  stage_total smallint;
  saved_stage smallint;
  saved_completion timestamptz;
  has_saved_progress boolean := false;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  select post.post_order, post.grade_level, post.subject_id,
    pg_catalog.jsonb_array_length(post.stages)::smallint
    into target_order, target_grade, target_subject, stage_total
  from public.learning_posts post where post.id = target_post_id and post.is_published;
  if target_order is null then raise exception 'Pos materi tidak ditemukan'; end if;
  if target_stage < 0 or target_stage >= stage_total then raise exception 'Tahap materi tidak valid'; end if;
  if mark_completed and target_stage <> stage_total - 1 then
    raise exception 'Pos hanya dapat dituntaskan pada tahap terakhir';
  end if;
  if mark_completed and not exists (
    select 1 from public.learning_post_activity_attempts attempt
    where attempt.user_id = actor_id and attempt.post_id = target_post_id and attempt.is_correct
  ) then raise exception 'Selesaikan cek penerapan materi terlebih dahulu'; end if;
  if exists (
    select 1 from public.learning_posts previous
    where previous.is_published and previous.grade_level = target_grade
      and previous.subject_id = target_subject and previous.post_order < target_order
      and not exists (
        select 1 from public.learning_post_progress previous_progress
        where previous_progress.user_id = actor_id
          and previous_progress.post_id = previous.id
          and previous_progress.completed_at is not null
      )
  ) then raise exception 'Selesaikan pos sebelumnya terlebih dahulu'; end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(actor_id::text || ':' || target_post_id, 0)
  );
  select progress.current_stage, progress.completed_at
    into saved_stage, saved_completion
  from public.learning_post_progress progress
  where progress.user_id = actor_id and progress.post_id = target_post_id
  for update;
  has_saved_progress := found;
  if not has_saved_progress and target_stage > 1 then
    raise exception 'Mulai pos dari tahap pertama';
  end if;
  saved_stage := coalesce(saved_stage, 0);
  if target_stage > saved_stage + 1 then raise exception 'Urutan tahap materi tidak valid'; end if;

  insert into public.learning_post_progress (user_id, post_id, current_stage, completed_at, updated_at)
  values (actor_id, target_post_id, target_stage,
    case when mark_completed then pg_catalog.now() else null end, pg_catalog.now())
  on conflict (user_id, post_id) do update
    set current_stage = greatest(public.learning_post_progress.current_stage, excluded.current_stage),
        completed_at = case
          when mark_completed then coalesce(public.learning_post_progress.completed_at, excluded.completed_at)
          else public.learning_post_progress.completed_at
        end,
        updated_at = pg_catalog.now()
  returning public.learning_post_progress.current_stage, public.learning_post_progress.completed_at
    into saved_stage, saved_completion;
  return query select saved_stage, saved_completion;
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
  correct_id text;
  correct_text text;
  hint_text text;
  explanation_text text;
  result_correct boolean;
  attempts integer;
begin
  if actor_id is null then raise exception 'Authenticated user required'; end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(submitted_option_id, ''))) not between 1 and 32 then
    raise exception 'Pilihan jawaban tidak valid';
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

  correct_id := activity_value ->> 'correct_option_id';
  select option.value ->> 'text' into correct_text
  from pg_catalog.jsonb_array_elements(activity_value -> 'options') option(value)
  where option.value ->> 'id' = correct_id;
  result_correct := pg_catalog.btrim(submitted_option_id) = correct_id;
  hint_text := activity_value ->> 'hint';
  explanation_text := activity_value ->> 'explanation';
  insert into public.learning_post_activity_attempts (
    user_id, post_id, response_option_id, is_correct, attempt_count, updated_at
  ) values (actor_id, target_post_id, pg_catalog.btrim(submitted_option_id), result_correct, 1, pg_catalog.now())
  on conflict (user_id, post_id) do update
    set response_option_id = excluded.response_option_id,
        is_correct = excluded.is_correct,
        attempt_count = public.learning_post_activity_attempts.attempt_count + 1,
        updated_at = pg_catalog.now()
  returning public.learning_post_activity_attempts.attempt_count into attempts;
  return query select result_correct,
    case when result_correct then explanation_text else hint_text end,
    case when result_correct then correct_text else null end,
    attempts;
end;
$$;

create or replace function public.get_learning_post_import_reference()
returns table (
  objective_code text, objective_description text, subject_id text, subject_name text, grade_level smallint
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null
    or not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat materi ditolak';
  end if;
  return query
  select objective.code, objective.description, topic.subject_id, subject.name, topic.grade_level
  from public.learning_objectives objective
  join public.topics topic on topic.id = objective.topic_id
  join public.subjects subject on subject.id = topic.subject_id
  where topic.grade_level between 4 and 9
  order by topic.grade_level, subject.name, objective.code;
end;
$$;

create or replace function public.get_learning_posts_admin(p_page_size integer default 100, p_page_offset integer default 0)
returns table (
  post_id text, grade_level smallint, subject_id text, subject_name text, post_order smallint,
  objective_code text, title text, summary text, duration_minutes smallint, stages jsonb,
  source_reference text, is_published boolean, updated_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null
    or not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat materi ditolak';
  end if;
  if p_page_size < 1 or p_page_size > 100 or p_page_offset < 0 or p_page_offset > 100000 then
    raise exception 'Rentang daftar materi tidak valid';
  end if;
  return query
  select post.id, post.grade_level, post.subject_id, subject.name, post.post_order,
    objective.code, post.title, post.summary, post.duration_minutes, post.stages,
    post.source_reference, post.is_published, post.updated_at
  from public.learning_posts post
  join public.subjects subject on subject.id = post.subject_id
  join public.learning_objectives objective on objective.id = post.objective_id
  order by post.grade_level, subject.name, post.post_order
  limit p_page_size offset p_page_offset;
end;
$$;

create or replace function public.import_learning_post_batch(p_request_id uuid, p_file_name text, p_posts jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  existing_batch public.learning_post_import_batches%rowtype;
  payload_hash text;
  item jsonb;
  row_number integer := 0;
  inserted_count integer := 0;
  post_id_value text;
  objective_id_value text;
  subject_value text;
  grade_value smallint;
  post_order_value smallint;
  title_value text;
  summary_value text;
  duration_value smallint;
  source_value text;
  stage_value jsonb;
  inserted_ids text[] := array[]::text[];
begin
  if actor_id is null
    or not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat materi ditolak';
  end if;
  if p_request_id is null then raise exception 'ID impor wajib diisi'; end if;
  if pg_catalog.jsonb_typeof(p_posts) is distinct from 'array' then
    raise exception 'Impor harus berisi 1 sampai 100 pos materi';
  end if;
  if pg_catalog.jsonb_array_length(p_posts) < 1
    or pg_catalog.jsonb_array_length(p_posts) > 100 then
    raise exception 'Impor harus berisi 1 sampai 100 pos materi';
  end if;
  if p_file_name is null or pg_catalog.char_length(pg_catalog.btrim(p_file_name)) not between 1 and 200 then
    raise exception 'Nama berkas tidak valid';
  end if;
  if (select pg_catalog.count(*) <> pg_catalog.count(distinct entry.value ->> 'id')
      from pg_catalog.jsonb_array_elements(p_posts) entry(value)) then
    raise exception 'ID pos tidak boleh berulang dalam satu berkas';
  end if;

  payload_hash := pg_catalog.md5(p_posts::text);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_request_id::text, 0));
  select batch.* into existing_batch
  from public.learning_post_import_batches batch where batch.request_id = p_request_id;
  if found then
    if existing_batch.imported_by = actor_id and existing_batch.payload_hash = payload_hash then
      return existing_batch.post_count;
    end if;
    raise exception 'ID permintaan impor telah digunakan dengan isi berbeda';
  end if;

  for item in select entry.value from pg_catalog.jsonb_array_elements(p_posts) entry(value)
  loop
    row_number := row_number + 1;
    post_id_value := pg_catalog.lower(pg_catalog.btrim(coalesce(item ->> 'id', '')));
    if post_id_value !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'Baris %: ID pos harus memakai huruf kecil, angka, dan tanda hubung', row_number;
    end if;
    if coalesce(item ->> 'grade_level', '') !~ '^[4-9]$'
      or coalesce(item ->> 'post_order', '') !~ '^[1-9][0-9]{0,2}$'
      or coalesce(item ->> 'duration_minutes', '8') !~ '^[0-9]{1,2}$' then
      raise exception 'Baris %: jenjang, urutan, atau durasi tidak valid', row_number;
    end if;
    post_order_value := (item ->> 'post_order')::smallint;
    duration_value := coalesce((item ->> 'duration_minutes')::smallint, 8);
    if post_order_value not between 1 and 200 or duration_value not between 3 and 60 then
      raise exception 'Baris %: urutan harus 1–200 dan durasi 3–60 menit', row_number;
    end if;

    select objective.id, topic.subject_id, topic.grade_level
      into objective_id_value, subject_value, grade_value
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = pg_catalog.btrim(coalesce(item ->> 'objective_code', ''));
    if objective_id_value is null
      or subject_value <> pg_catalog.btrim(coalesce(item ->> 'subject_id', ''))
      or grade_value <> (item ->> 'grade_level')::smallint then
      raise exception 'Baris %: tujuan belajar, mapel, atau kelas tidak cocok', row_number;
    end if;

    title_value := pg_catalog.btrim(coalesce(item ->> 'title', ''));
    summary_value := pg_catalog.btrim(coalesce(item ->> 'summary', ''));
    source_value := pg_catalog.btrim(coalesce(item ->> 'source_reference', ''));
    stage_value := item -> 'stages';
    if pg_catalog.char_length(title_value) not between 3 and 120
      or pg_catalog.char_length(summary_value) not between 10 and 320 then
      raise exception 'Baris %: judul atau ringkasan pos tidak memenuhi panjang yang diwajibkan', row_number;
    end if;
    if not public.learning_post_stages_valid(stage_value) then
      raise exception 'Baris %: tahap harus berurutan, memuat Pahami dan Terapkan, serta berisi penjelasan yang cukup', row_number;
    end if;
    if pg_catalog.char_length(source_value) > 1000 then
      raise exception 'Baris %: rujukan sumber maksimal 1000 karakter', row_number;
    end if;

    insert into public.learning_posts (
      id, subject_id, grade_level, post_order, objective_id, title, summary,
      duration_minutes, stages, source_reference, created_by, updated_at
    ) values (
      post_id_value, subject_value, grade_value, post_order_value, objective_id_value,
      title_value, summary_value, duration_value, stage_value,
      nullif(source_value, ''), actor_id, pg_catalog.now()
    )
    on conflict (id) do update set
      subject_id = excluded.subject_id,
      grade_level = excluded.grade_level,
      post_order = excluded.post_order,
      objective_id = excluded.objective_id,
      title = excluded.title,
      summary = excluded.summary,
      duration_minutes = excluded.duration_minutes,
      stages = excluded.stages,
      source_reference = excluded.source_reference,
      updated_at = pg_catalog.now()
    where not public.learning_posts.is_published;
    if not found then raise exception 'Baris %: pos terbit harus ditarik sebelum diubah', row_number; end if;
    inserted_count := inserted_count + 1;
    inserted_ids := pg_catalog.array_append(inserted_ids, post_id_value);
  end loop;

  insert into public.learning_post_import_batches (
    request_id, imported_by, file_name, payload_hash, post_count, post_ids
  ) values (
    p_request_id, actor_id, pg_catalog.left(pg_catalog.btrim(p_file_name), 200),
    payload_hash, inserted_count, inserted_ids
  );
  return inserted_count;
end;
$$;

create or replace function public.set_learning_post_publication(target_post_id text, should_publish boolean)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  target_post public.learning_posts%rowtype;
begin
  if actor_id is null
    or not (select public.has_question_bank_role(array['superadmin', 'admin'])) then
    raise exception 'Hanya Admin yang dapat menerbitkan materi';
  end if;
  select post.* into target_post
  from public.learning_posts post where post.id = target_post_id for update;
  if not found then return false; end if;

  if should_publish then
    if target_post.source_reference is null
      or pg_catalog.char_length(pg_catalog.btrim(target_post.source_reference)) < 10
      or not public.learning_post_stages_valid(target_post.stages) then
      raise exception 'Materi harus memiliki rujukan dan tahap belajar yang lengkap';
    end if;
    if target_post.post_order > 1 and not exists (
      select 1 from public.learning_posts previous
      where previous.grade_level = target_post.grade_level
        and previous.subject_id = target_post.subject_id
        and previous.post_order = target_post.post_order - 1
        and previous.is_published
    ) then raise exception 'Terbitkan pos sebelumnya terlebih dahulu'; end if;
  elsif exists (
    select 1 from public.learning_posts later
    where later.grade_level = target_post.grade_level
      and later.subject_id = target_post.subject_id
      and later.post_order > target_post.post_order and later.is_published
  ) then raise exception 'Tarik pos berikutnya terlebih dahulu agar urutan jalur tetap utuh';
  end if;

  update public.learning_posts post
  set is_published = should_publish,
      published_by = case when should_publish then actor_id else post.published_by end,
      published_at = case when should_publish then pg_catalog.now() else post.published_at end,
      updated_at = pg_catalog.now()
  where post.id = target_post_id;
  return true;
end;
$$;

revoke all on function public.get_learning_catalog() from public, anon, service_role;
revoke all on function public.get_learning_path(smallint, text) from public, anon, service_role;
revoke all on function public.get_learning_post(text) from public, anon, service_role;
revoke all on function public.check_learning_post_activity(text, text) from public, anon, service_role;
revoke all on function public.save_learning_post_progress(text, smallint, boolean) from public, anon, service_role;
revoke all on function public.get_learning_post_import_reference() from public, anon, service_role;
revoke all on function public.get_learning_posts_admin(integer, integer) from public, anon, service_role;
revoke all on function public.import_learning_post_batch(uuid, text, jsonb) from public, anon, service_role;
revoke all on function public.set_learning_post_publication(text, boolean) from public, anon, service_role;

grant execute on function public.get_learning_catalog() to authenticated;
grant execute on function public.get_learning_path(smallint, text) to authenticated;
grant execute on function public.get_learning_post(text) to authenticated;
grant execute on function public.check_learning_post_activity(text, text) to authenticated;
grant execute on function public.save_learning_post_progress(text, smallint, boolean) to authenticated;
grant execute on function public.get_learning_post_import_reference() to authenticated;
grant execute on function public.get_learning_posts_admin(integer, integer) to authenticated;
grant execute on function public.import_learning_post_batch(uuid, text, jsonb) to authenticated;
grant execute on function public.set_learning_post_publication(text, boolean) to authenticated;

commit;

