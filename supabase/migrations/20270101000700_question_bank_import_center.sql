-- Secure question-bank import center and global editorial roles.
-- The initial Superadmin is the verified account jrjoehero@gmail.com.

begin;

create table public.question_feedback (
  question_id text primary key references public.questions(id) on delete cascade,
  explanation text not null check (char_length(trim(explanation)) between 20 and 3000),
  hint text not null check (char_length(trim(hint)) between 5 and 500),
  source_reference text check (source_reference is null or char_length(trim(source_reference)) <= 1000),
  updated_at timestamptz not null default now()
);

alter table public.question_feedback enable row level security;
revoke all on public.question_feedback from public, anon, authenticated;

create table public.question_bank_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'operator')),
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index question_bank_staff_active_role_idx
  on public.question_bank_staff (role, user_id)
  where is_active;

alter table public.question_bank_staff enable row level security;
revoke all on public.question_bank_staff from public, anon, authenticated;

create table public.question_bank_import_batches (
  request_id uuid primary key,
  imported_by uuid not null references auth.users(id) on delete restrict,
  file_name text not null check (char_length(file_name) between 1 and 200),
  payload_hash text not null check (payload_hash ~ '^[a-f0-9]{32}$'),
  question_count integer not null check (question_count between 1 and 500),
  question_ids text[] not null,
  created_at timestamptz not null default now()
);

alter table public.question_bank_import_batches enable row level security;
revoke all on public.question_bank_import_batches from public, anon, authenticated;

create or replace function public.is_question_bank_superadmin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users account
    where account.id = (select auth.uid())
      and lower(coalesce(account.email, '')) = 'jrjoehero@gmail.com'
      and account.email_confirmed_at is not null
  );
$$;

create or replace function public.get_question_bank_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select public.is_question_bank_superadmin()) then 'superadmin'
    else (
      select staff.role
      from public.question_bank_staff staff
      where staff.user_id = (select auth.uid())
        and staff.is_active
    )
  end;
$$;

create or replace function public.has_question_bank_role(accepted_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select public.get_question_bank_role()) = any(accepted_roles), false);
$$;

create or replace function public.get_question_bank_import_reference()
returns table (
  objective_id text,
  objective_code text,
  objective_description text,
  subject_id text,
  subject_name text,
  grade_level smallint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat bank soal ditolak.';
  end if;

  return query
  select objective.id, objective.code, objective.description,
    topic.subject_id, subject.name, topic.grade_level
  from public.learning_objectives objective
  join public.topics topic on topic.id = objective.topic_id
  join public.subjects subject on subject.id = topic.subject_id
  order by topic.grade_level, subject.name, objective.code;
end;
$$;

create or replace function public.get_question_bank_questions(
  p_page_size integer default 50,
  p_page_offset integer default 0
)
returns table (
  id text,
  objective_code text,
  subject_id text,
  subject_name text,
  grade_level smallint,
  difficulty smallint,
  question_type text,
  prompt text,
  options jsonb,
  correct_answer text,
  is_published boolean,
  explanation text,
  hint text,
  source_reference text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat bank soal ditolak.';
  end if;
  if p_page_size < 1 or p_page_size > 100 or p_page_offset < 0 or p_page_offset > 100000 then
    raise exception 'Rentang daftar soal tidak valid.';
  end if;

  return query
  select question.id, objective.code, question.subject_id, subject.name,
    question.grade_level, question.difficulty, question.question_type,
    question.prompt, question.options,
    coalesce(
      (select option_row ->> 'text'
       from jsonb_array_elements(question.options) option_row
       where option_row ->> 'id' = answer_key.correct_option_id
       limit 1),
      answer_key.accepted_answers[1]
    ),
    question.is_published,
    feedback.explanation, feedback.hint, feedback.source_reference,
    question.created_at
  from public.questions question
  join public.learning_objectives objective on objective.id = question.objective_id
  join public.topics topic on topic.id = objective.topic_id
  join public.subjects subject on subject.id = topic.subject_id
  join public.question_feedback feedback on feedback.question_id = question.id
  left join public.question_keys answer_key on answer_key.question_id = question.id
  order by question.created_at desc, question.id desc
  limit p_page_size offset p_page_offset;
end;
$$;

create or replace function public.get_question_bank_stats()
returns table (
  total_count bigint,
  published_count bigint,
  draft_count bigint,
  imported_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses pusat bank soal ditolak.';
  end if;
  return query
  select count(*), count(*) filter (where question.is_published),
    count(*) filter (where not question.is_published),
    count(*) filter (where exists (
      select 1 from public.question_feedback feedback
      where feedback.question_id = question.id
    ))
  from public.questions question;
end;
$$;

create or replace function public.get_question_bank_staff()
returns table (
  user_id uuid,
  email text,
  display_name text,
  role text,
  is_active boolean,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_question_bank_superadmin()) then
    raise exception 'Hanya Superadmin yang dapat mengelola petugas bank soal.';
  end if;

  return query
  select staff.user_id, account.email, profile.display_name,
    staff.role, staff.is_active, staff.created_at
  from public.question_bank_staff staff
  join auth.users account on account.id = staff.user_id
  left join public.profiles profile on profile.id = staff.user_id
  order by staff.is_active desc, staff.created_at desc;
end;
$$;

create or replace function public.set_question_bank_staff(
  p_target_email text,
  p_target_role text,
  p_should_be_active boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  target_user_id uuid;
begin
  if actor_id is null or not (select public.is_question_bank_superadmin()) then
    raise exception 'Hanya Superadmin yang dapat mengelola petugas bank soal.';
  end if;
  if p_target_role not in ('admin', 'operator') then
    raise exception 'Peran harus Admin atau Operator.';
  end if;
  if p_target_email is null or length(trim(p_target_email)) > 320
     or trim(p_target_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$' then
    raise exception 'Alamat email tidak valid.';
  end if;

  select account.id into target_user_id
  from auth.users account
  where lower(account.email) = lower(trim(p_target_email))
    and account.email_confirmed_at is not null;

  if target_user_id is null then
    raise exception 'Akun terverifikasi dengan email tersebut belum terdaftar.';
  end if;
  if target_user_id = actor_id then
    raise exception 'Peran Superadmin utama tidak dapat diubah dari panel ini.';
  end if;

  insert into public.question_bank_staff (user_id, role, is_active, created_by)
  values (target_user_id, p_target_role, coalesce(p_should_be_active, true), actor_id)
  on conflict (user_id) do update
  set role = excluded.role,
      is_active = excluded.is_active,
      updated_at = now();

  return true;
end;
$$;

create or replace function public.import_question_batch(
  p_request_id uuid,
  p_file_name text,
  p_rows jsonb
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  batch_hash text;
  existing_batch public.question_bank_import_batches;
  item jsonb;
  row_number integer := 0;
  question_id_value text;
  objective_id_value text;
  expected_subject_id text;
  expected_grade smallint;
  options_value jsonb;
  correct_option_value text;
  accepted_value text[];
  question_count_value integer;
  inserted_ids text[] := '{}';
begin
  if actor_id is null or not (select public.has_question_bank_role(array['superadmin', 'admin', 'operator'])) then
    raise exception 'Akses impor bank soal ditolak.';
  end if;
  if p_request_id is null then raise exception 'ID permintaan impor tidak valid.'; end if;
  if p_file_name is null or char_length(trim(p_file_name)) not between 1 and 200 then
    raise exception 'Nama berkas tidak valid.';
  end if;
  if jsonb_typeof(p_rows) <> 'array' then raise exception 'Isi impor harus berupa daftar baris.'; end if;

  question_count_value := jsonb_array_length(p_rows);
  if question_count_value < 1 or question_count_value > 500 then
    raise exception 'Impor harus berisi 1 sampai 500 soal.';
  end if;
  batch_hash := md5(p_rows::text);
  perform pg_advisory_xact_lock(hashtext(p_request_id::text));

  select * into existing_batch
  from public.question_bank_import_batches batch
  where batch.request_id = p_request_id;
  if found then
    if existing_batch.imported_by = actor_id and existing_batch.payload_hash = batch_hash then
      return existing_batch.question_count;
    end if;
    raise exception 'ID permintaan impor telah digunakan untuk isi yang berbeda.';
  end if;

  for item in select value from jsonb_array_elements(p_rows) loop
    row_number := row_number + 1;
    question_id_value := nullif(trim(item ->> 'id'), '');
    if question_id_value is null then
      question_id_value := 'import-' || replace(p_request_id::text, '-', '') || '-' || row_number::text;
    end if;
    if question_id_value !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'Baris %: ID soal harus memakai huruf kecil, angka, dan tanda hubung.', row_number;
    end if;
    if exists (
      select 1 from public.questions existing
      where existing.id = question_id_value
    ) then
      raise exception 'Baris %: ID soal % sudah digunakan.', row_number, question_id_value;
    end if;

    select objective.id, topic.subject_id, topic.grade_level
      into objective_id_value, expected_subject_id, expected_grade
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = trim(coalesce(item ->> 'objective_code', ''));
    if objective_id_value is null then
      raise exception 'Baris %: kode tujuan pembelajaran tidak ditemukan.', row_number;
    end if;
    if coalesce(item ->> 'grade_level', '') !~ '^[4-9]$'
       or expected_subject_id <> trim(coalesce(item ->> 'subject_id', ''))
       or expected_grade <> (item ->> 'grade_level')::smallint then
      raise exception 'Baris %: mapel atau kelas tidak cocok dengan tujuan pembelajaran.', row_number;
    end if;

    if coalesce(item ->> 'difficulty', '') !~ '^[1-5]$' then
      raise exception 'Baris %: tingkat kesulitan harus 1 sampai 5.', row_number;
    end if;
    if item ->> 'question_type' not in ('multiple_choice', 'true_false', 'short_answer') then
      raise exception 'Baris %: jenis soal tidak didukung.', row_number;
    end if;
    options_value := coalesce(item -> 'options', '[]'::jsonb);
    if jsonb_typeof(options_value) <> 'array' then
      raise exception 'Baris %: opsi harus berupa daftar JSON.', row_number;
    end if;
    if jsonb_typeof(coalesce(item -> 'accepted_answers', '[]'::jsonb)) <> 'array' then
      raise exception 'Baris %: jawaban yang diterima harus berupa daftar JSON.', row_number;
    end if;
    correct_option_value := nullif(trim(item ->> 'correct_option_id'), '');
    accepted_value := array(
      select trim(accepted.answer_text)
      from jsonb_array_elements_text(coalesce(item -> 'accepted_answers', '[]'::jsonb)) as accepted(answer_text)
      where char_length(trim(accepted.answer_text)) between 1 and 500
    );
    if item ->> 'question_type' in ('multiple_choice', 'true_false') then
      if jsonb_array_length(options_value) < 2 or jsonb_array_length(options_value) > 6 then
        raise exception 'Baris %: soal pilihan harus memiliki 2 sampai 6 opsi.', row_number;
      end if;
      if correct_option_value is null or not exists (
        select 1 from jsonb_array_elements(options_value) option_row
        where option_row ->> 'id' = correct_option_value
          and char_length(trim(coalesce(option_row ->> 'text', ''))) between 1 and 500
      ) then
        raise exception 'Baris %: kunci harus menunjuk ke ID opsi yang tersedia.', row_number;
      end if;
      if exists (
        select 1 from jsonb_array_elements(options_value) option_row
        where nullif(trim(option_row ->> 'id'), '') is null
          or nullif(trim(option_row ->> 'text'), '') is null
      ) then
        raise exception 'Baris %: setiap opsi harus memiliki ID dan teks.', row_number;
      end if;
      if exists (
        select option_row ->> 'id'
        from jsonb_array_elements(options_value) option_row
        group by option_row ->> 'id'
        having count(*) > 1
      ) or exists (
        select lower(trim(option_row ->> 'text'))
        from jsonb_array_elements(options_value) option_row
        group by lower(trim(option_row ->> 'text'))
        having count(*) > 1
      ) then
        raise exception 'Baris %: ID opsi dan isi pilihan tidak boleh berulang.', row_number;
      end if;
    elsif cardinality(accepted_value) = 0 then
      raise exception 'Baris %: jawaban isian harus memiliki minimal satu jawaban yang diterima.', row_number;
    end if;
    if char_length(trim(coalesce(item ->> 'prompt', ''))) not between 10 and 2000 then
      raise exception 'Baris %: pertanyaan harus berisi 10 sampai 2000 karakter.', row_number;
    end if;
    if char_length(trim(coalesce(item ->> 'explanation', ''))) not between 20 and 3000 then
      raise exception 'Baris %: pembahasan wajib berisi 20 sampai 3000 karakter.', row_number;
    end if;
    if char_length(trim(coalesce(item ->> 'hint', ''))) not between 5 and 500 then
      raise exception 'Baris %: petunjuk wajib berisi 5 sampai 500 karakter.', row_number;
    end if;

    insert into public.questions (
      id, objective_id, subject_id, grade_level, difficulty, question_type,
      prompt, options, context_ref, is_published, created_by
    ) values (
      question_id_value,
      objective_id_value,
      expected_subject_id,
      expected_grade,
      (item ->> 'difficulty')::smallint,
      item ->> 'question_type',
      trim(item ->> 'prompt'),
      options_value,
      nullif(trim(item ->> 'context_ref'), ''),
      false,
      actor_id
    );
    insert into public.question_keys (question_id, correct_option_id, accepted_answers)
    values (question_id_value, correct_option_value, accepted_value);
    insert into public.question_feedback (question_id, explanation, hint, source_reference)
    values (
      question_id_value,
      trim(item ->> 'explanation'),
      trim(item ->> 'hint'),
      nullif(trim(item ->> 'source_reference'), '')
    );
    inserted_ids := array_append(inserted_ids, question_id_value);
  end loop;

  insert into public.question_bank_import_batches (
    request_id, imported_by, file_name, payload_hash, question_count, question_ids
  ) values (
    p_request_id, actor_id, left(trim(p_file_name), 200), batch_hash, question_count_value, inserted_ids
  );
  return question_count_value;
end;
$$;

create or replace function public.set_question_publication(
  p_target_question_id text,
  p_should_publish boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not (select public.has_question_bank_role(array['superadmin', 'admin'])) then
    raise exception 'Hanya Admin yang dapat menerbitkan soal.';
  end if;
  if p_should_publish and not exists (
    select 1
    from public.questions question
    join public.question_keys answer_key on answer_key.question_id = question.id
    join public.question_feedback feedback on feedback.question_id = question.id
    where question.id = p_target_question_id
      and char_length(trim(feedback.explanation)) >= 20
      and char_length(trim(feedback.hint)) >= 5
      and (answer_key.correct_option_id is not null or cardinality(answer_key.accepted_answers) > 0)
  ) then
    raise exception 'Soal belum memiliki kunci, petunjuk, atau pembahasan yang layak.';
  end if;
  update public.questions
  set is_published = p_should_publish, updated_at = now()
  where id = p_target_question_id;
  return found;
end;
$$;

create or replace function public.get_session_question_feedback(p_target_session uuid)
returns table (
  question_id text,
  explanation text,
  hint text,
  correct_answer text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
begin
  if actor_id is null or not exists (
    select 1 from public.game_sessions session_row
    where session_row.id = p_target_session
      and session_row.user_id = actor_id
      and session_row.status in ('completed', 'abandoned')
  ) then
    raise exception 'Umpan balik hanya tersedia untuk sesi milikmu yang sudah ditutup.';
  end if;

  return query
  select question.id, feedback.explanation, feedback.hint,
    coalesce(
      (select option_row ->> 'text'
       from jsonb_array_elements(question.options) option_row
       where option_row ->> 'id' = answer_key.correct_option_id
       limit 1),
      answer_key.accepted_answers[1]
    )
  from public.attempts attempt
  join public.questions question on question.id = attempt.question_id
  join public.question_keys answer_key on answer_key.question_id = question.id
  join public.question_feedback feedback on feedback.question_id = question.id
  where attempt.session_id = p_target_session
    and attempt.user_id = actor_id;
end;
$$;

drop policy if exists questions_select_published_or_staff on public.questions;
create policy questions_select_published_or_staff
on public.questions for select to authenticated
using (
  is_published = true
  or public.has_org_role_staff()
  or public.has_question_bank_role(array['superadmin', 'admin', 'operator'])
);

revoke all on function public.is_question_bank_superadmin() from public, anon;
revoke all on function public.get_question_bank_role() from public, anon;
revoke all on function public.has_question_bank_role(text[]) from public, anon;
revoke all on function public.get_question_bank_import_reference() from public, anon;
revoke all on function public.get_question_bank_questions(integer, integer) from public, anon;
revoke all on function public.get_question_bank_stats() from public, anon;
revoke all on function public.get_question_bank_staff() from public, anon;
revoke all on function public.set_question_bank_staff(text, text, boolean) from public, anon;
revoke all on function public.import_question_batch(uuid, text, jsonb) from public, anon;
revoke all on function public.set_question_publication(text, boolean) from public, anon;
revoke all on function public.get_session_question_feedback(uuid) from public, anon;

grant execute on function public.get_question_bank_role() to authenticated;
grant execute on function public.has_question_bank_role(text[]) to authenticated;
grant execute on function public.get_question_bank_import_reference() to authenticated;
grant execute on function public.get_question_bank_questions(integer, integer) to authenticated;
grant execute on function public.get_question_bank_stats() to authenticated;
grant execute on function public.get_question_bank_staff() to authenticated;
grant execute on function public.set_question_bank_staff(text, text, boolean) to authenticated;
grant execute on function public.import_question_batch(uuid, text, jsonb) to authenticated;
grant execute on function public.set_question_publication(text, boolean) to authenticated;
grant execute on function public.get_session_question_feedback(uuid) to authenticated;

comment on table public.question_bank_staff is
  'Peran global pengelola bank soal. SELECT dan mutasi hanya melalui RPC yang memverifikasi Superadmin.';
comment on table public.question_bank_import_batches is
  'Jejak impor dan kunci idempotensi. Tidak dapat dibaca langsung oleh pengguna.';
comment on table public.question_feedback is
  'Pembahasan, petunjuk, dan rujukan tidak dapat dibaca langsung. Umpan balik hanya diberikan melalui RPC setelah sesi milik siswa selesai.';

commit;
