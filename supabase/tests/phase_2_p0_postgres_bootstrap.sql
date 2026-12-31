-- Minimal Supabase-compatible base schema for isolated PostgreSQL 17 testing.
-- The P0 migrations under test are applied verbatim after this fixture.
create role anon;
create role authenticated;
create role service_role;

create schema auth;
create schema storage;
grant usage on schema public, auth, storage to anon, authenticated, service_role;

create function auth.uid()
returns uuid
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
grant execute on function auth.uid() to anon, authenticated, service_role;

create function storage.foldername(name text)
returns text[]
language sql immutable
as $$ select string_to_array(name, '/') $$;

create table storage.buckets (id text primary key, public boolean not null);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null references storage.buckets(id),
  name text not null
);
alter table storage.objects enable row level security;
insert into storage.buckets (id, public) values ('avatars', true);
create policy avatars_public_read on storage.objects
  for select to anon using (bucket_id = 'avatars');

create table public.subjects (id text primary key);
create table public.questions (
  id text primary key,
  subject_id text not null references public.subjects(id),
  grade_level smallint not null,
  difficulty smallint not null,
  question_type text not null,
  is_published boolean not null,
  context_ref text
);
create table public.question_keys (
  question_id text primary key references public.questions(id),
  correct_option_id text,
  accepted_answers text[] not null default '{}'
);
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  mode text not null,
  grade_level smallint not null,
  seed bigint not null,
  config jsonb not null default '{}',
  status text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);
create table public.attempts (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null,
  question_id text not null references public.questions(id),
  item_index smallint not null,
  response text not null,
  is_correct boolean not null default false,
  awarded_points integer not null default 0,
  elapsed_ms integer not null default 0,
  created_at timestamptz not null default now(),
  unique (session_id, question_id),
  unique (session_id, item_index)
);
create table public.expedition_stops (
  stop_id text primary key,
  sequence_number smallint not null unique
);
create table public.expedition_progress (
  user_id uuid not null,
  stop_id text not null references public.expedition_stops(stop_id),
  session_id uuid not null unique references public.game_sessions(id),
  completed_at timestamptz not null default now(),
  primary key (user_id, stop_id)
);
create table public.organization_memberships (
  organization_id uuid not null,
  user_id uuid not null,
  role text not null,
  status text not null,
  primary key (organization_id, user_id)
);
create table public.class_memberships (
  organization_id uuid not null,
  class_id uuid not null,
  user_id uuid not null,
  member_role text not null,
  primary key (organization_id, class_id, user_id)
);

alter table public.game_sessions enable row level security;
create policy sessions_select_own on public.game_sessions
  for select to authenticated using (user_id = (select auth.uid()));
alter table public.attempts enable row level security;
create policy attempts_select_own on public.attempts
  for select to authenticated using (user_id = (select auth.uid()));
alter table public.expedition_progress enable row level security;
create policy expedition_progress_select_own on public.expedition_progress
  for select to authenticated using (user_id = (select auth.uid()));
grant select on public.game_sessions, public.attempts, public.expedition_progress to authenticated;

create function public.create_game_session_with_manifest(
  uuid, text, smallint, bigint, jsonb, text[], text default null
) returns uuid language sql as $$ select null::uuid $$;
create function public.start_expedition_session(text, smallint, integer, jsonb)
returns uuid language sql as $$ select null::uuid $$;
