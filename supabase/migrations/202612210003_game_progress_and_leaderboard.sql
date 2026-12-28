-- ============================================================
-- MISI NUSANTARA
-- GAME PROGRESS, ACHIEVEMENTS & LEADERBOARD CORE
-- Migration: 202612210003
-- PostgreSQL / Supabase
--
-- IMPORTANT:
-- - Review before applying to production.
-- - XP, Coins, and Levels are server/RPC-authoritative to prevent tampering.
-- ============================================================

begin;

-- ============================================================
-- 1. PLAYER STATS (XP, LEVEL, COINS, STREAK)
-- ============================================================

create table public.player_stats (
  user_id uuid primary key
    references public.profiles(id) on delete cascade,

  xp bigint not null default 0,
  level integer not null default 1,
  coins integer not null default 0,
  streak_days integer not null default 0,
  last_active_date date,

  updated_at timestamptz not null default now(),

  constraint player_stats_xp_non_negative check (xp >= 0),
  constraint player_stats_level_valid check (level >= 1),
  constraint player_stats_coins_non_negative check (coins >= 0),
  constraint player_stats_streak_non_negative check (streak_days >= 0)
);

create trigger player_stats_updated_at
before update on public.player_stats
for each row execute function public.set_updated_at();

create index idx_player_stats_xp_desc
  on public.player_stats(xp desc);


-- ============================================================
-- 2. MISSION ATTEMPTS (AUDIT TRAIL)
-- ============================================================

create table public.mission_attempts (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  organization_id uuid
    references public.organizations(id) on delete set null,

  mode text not null,
  subject_slug text not null,
  grade_level smallint not null,

  score integer not null,
  max_score integer not null,
  xp_earned integer not null default 0,
  coins_earned integer not null default 0,

  completed_at timestamptz not null default now(),

  constraint mission_attempts_mode_valid
    check (mode in ('quick_mission', 'random_practice', 'academy_exam', 'duel_arena')),
  constraint mission_attempts_grade_valid
    check (grade_level between 4 and 9),
  constraint mission_attempts_score_valid
    check (score >= 0 and max_score > 0 and score <= max_score),
  constraint mission_attempts_rewards_non_negative
    check (xp_earned >= 0 and coins_earned >= 0)
);

create index idx_mission_attempts_user_completed
  on public.mission_attempts(user_id, completed_at desc);

create index idx_mission_attempts_org_completed
  on public.mission_attempts(organization_id, completed_at desc)
  where organization_id is not null;


-- ============================================================
-- 3. ACHIEVEMENTS
-- ============================================================

create table public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  xp_reward integer not null default 0,
  coin_reward integer not null default 0,

  constraint achievements_rewards_non_negative
    check (xp_reward >= 0 and coin_reward >= 0)
);

create table public.user_achievements (
  user_id uuid not null
    references public.profiles(id) on delete cascade,

  achievement_id text not null
    references public.achievements(id) on delete cascade,

  unlocked_at timestamptz not null default now(),

  primary key (user_id, achievement_id)
);


-- ============================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================

alter table public.player_stats enable row level security;
alter table public.mission_attempts enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

-- Player stats: visible to self, org staff, or classmates.
-- No direct client INSERT/UPDATE/DELETE (managed via RPC/service_role).
create policy player_stats_select_authorized
on public.player_stats
for select
to authenticated
using (
  public.can_view_profile(user_id)
);

-- Mission attempts: visible to self or org staff (owner/admin/teacher).
create policy mission_attempts_select_authorized
on public.mission_attempts
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (
    organization_id is not null
    and public.has_org_role(
      organization_id,
      array['owner', 'admin', 'teacher']
    )
  )
);

-- Achievements catalog: readable by any authenticated user.
create policy achievements_select_authenticated
on public.achievements
for select
to authenticated
using (true);

-- User achievements: visible to self, org staff, or classmates.
create policy user_achievements_select_authorized
on public.user_achievements
for select
to authenticated
using (
  public.can_view_profile(user_id)
);


-- ============================================================
-- 5. ATOMIC REWARD & ATTEMPT RPC
-- ============================================================

create or replace function public.record_mission_attempt(
  p_mode text,
  p_subject_slug text,
  p_grade_level smallint,
  p_score integer,
  p_max_score integer,
  p_xp_earned integer,
  p_coins_earned integer,
  p_organization_id uuid default null
)
returns public.player_stats
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  today_date date;
  stats_row public.player_stats;
  new_xp bigint;
  new_level integer;
  new_streak integer;
begin
  actor_id := auth.uid();
  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  if p_organization_id is not null
     and not public.is_org_member(p_organization_id) then
    raise exception 'User is not an active member of this organization';
  end if;

  insert into public.mission_attempts (
    user_id,
    organization_id,
    mode,
    subject_slug,
    grade_level,
    score,
    max_score,
    xp_earned,
    coins_earned
  )
  values (
    actor_id,
    p_organization_id,
    p_mode,
    p_subject_slug,
    p_grade_level,
    p_score,
    p_max_score,
    greatest(0, p_xp_earned),
    greatest(0, p_coins_earned)
  );

  today_date := (now() at time zone 'Asia/Jakarta')::date;

  insert into public.player_stats (user_id)
  values (actor_id)
  on conflict (user_id) do nothing;

  select * into stats_row
  from public.player_stats
  where user_id = actor_id
  for update;

  new_xp := stats_row.xp + greatest(0, p_xp_earned);
  new_level := greatest(1, 1 + floor(new_xp / 250.0)::integer);

  if stats_row.last_active_date is null then
    new_streak := 1;
  elsif stats_row.last_active_date = today_date then
    new_streak := greatest(1, stats_row.streak_days);
  elsif stats_row.last_active_date = today_date - 1 then
    new_streak := stats_row.streak_days + 1;
  else
    new_streak := 1;
  end if;

  update public.player_stats
  set
    xp = new_xp,
    level = new_level,
    coins = stats_row.coins + greatest(0, p_coins_earned),
    streak_days = new_streak,
    last_active_date = today_date
  where user_id = actor_id
  returning * into stats_row;

  return stats_row;
end;
$$;

revoke all on function public.record_mission_attempt(
  text, text, smallint, integer, integer, integer, integer, uuid
) from public, anon;

grant execute on function public.record_mission_attempt(
  text, text, smallint, integer, integer, integer, integer, uuid
) to authenticated;

commit;
