
-- ============================================================
-- MISI NUSANTARA
-- CORE IDENTITY & ORGANIZATION
-- Migration: 202612210001
-- PostgreSQL / Supabase
-- ============================================================

begin;

-- ============================================================
-- 1. PROFILES
-- ============================================================

create table public.profiles (
  id uuid primary key
    references auth.users(id) on delete cascade,

  display_name text not null,
  avatar_url text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_display_name_valid
    check (
      char_length(trim(display_name)) between 2 and 100
    )
);


-- ============================================================
-- 2. ORGANIZATIONS / SCHOOLS
-- ============================================================

create table public.organizations (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  slug text not null unique,

  status text not null default 'active',

  created_by uuid not null
    references auth.users(id),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint organizations_name_valid
    check (char_length(trim(name)) between 2 and 150),

  constraint organizations_slug_valid
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  constraint organizations_status_valid
    check (status in ('active', 'pending', 'suspended'))
);


-- ============================================================
-- 3. ORGANIZATION MEMBERSHIPS
-- ============================================================

create table public.organization_memberships (
  id uuid primary key default gen_random_uuid(),

  organization_id uuid not null
    references public.organizations(id) on delete cascade,

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  role text not null,
  status text not null default 'active',

  joined_at timestamptz not null default now(),

  constraint organization_memberships_role_valid
    check (role in ('owner', 'admin', 'teacher', 'student')),

  constraint organization_memberships_status_valid
    check (status in ('active', 'invited', 'suspended')),

  constraint organization_memberships_unique
    unique (organization_id, user_id),

  constraint organization_memberships_id_org_unique
    unique (id, organization_id)
);


-- ============================================================
-- 4. CLASSES
-- ============================================================

create table public.classes (
  id uuid primary key default gen_random_uuid(),

  organization_id uuid not null
    references public.organizations(id) on delete cascade,

  name text not null,
  grade_level smallint not null,

  academic_year text not null,
  class_code text not null,

  created_by uuid not null
    references public.profiles(id),

  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint classes_grade_valid
    check (grade_level between 4 and 9),

  constraint classes_name_valid
    check (char_length(trim(name)) between 1 and 100),

  constraint classes_code_valid
    check (
      class_code = upper(class_code)
      and class_code ~ '^[A-Z0-9-]{4,20}$'
    ),

  constraint classes_academic_year_valid
    check (
      char_length(trim(academic_year)) between 4 and 20
    ),

  constraint classes_org_code_unique
    unique (organization_id, class_code),

  constraint classes_id_org_unique
    unique (id, organization_id)
);


-- ============================================================
-- 5. CLASS MEMBERSHIPS
-- ============================================================

create table public.class_memberships (
  id uuid primary key default gen_random_uuid(),

  organization_id uuid not null,
  class_id uuid not null,
  user_id uuid not null,

  member_role text not null,

  joined_at timestamptz not null default now(),

  constraint class_memberships_role_valid
    check (member_role in ('teacher', 'student')),

  constraint class_memberships_class_fk
    foreign key (class_id, organization_id)
    references public.classes(id, organization_id)
    on delete cascade,

  constraint class_memberships_org_user_fk
    foreign key (organization_id, user_id)
    references public.organization_memberships(
      organization_id,
      user_id
    )
    on delete cascade,

  constraint class_memberships_unique
    unique (class_id, user_id)
);


-- ============================================================
-- 6. UPDATED_AT FUNCTION
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger organizations_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create trigger classes_updated_at
before update on public.classes
for each row execute function public.set_updated_at();


-- ============================================================
-- 7. AUTOMATIC PROFILE CREATION
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_name text;
begin
  user_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Petualang'
  );

  if char_length(trim(user_name)) < 2 then
    user_name := 'Petualang';
  end if;

  insert into public.profiles (
    id,
    display_name
  )
  values (
    new.id,
    left(trim(user_name), 100)
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- ============================================================
-- 8. AUTOMATIC ORGANIZATION OWNER
-- ============================================================

create or replace function public.handle_new_organization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.organization_memberships (
    organization_id,
    user_id,
    role,
    status
  )
  values (
    new.id,
    new.created_by,
    'owner',
    'active'
  );

  return new;
end;
$$;

create trigger on_organization_created
after insert on public.organizations
for each row execute function public.handle_new_organization();


-- ============================================================
-- 9. SECURITY HELPER FUNCTIONS
-- ============================================================

create or replace function public.is_org_member(
  target_org uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;


create or replace function public.has_org_role(
  target_org uuid,
  allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = target_org
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role = any(allowed_roles)
  );
$$;


create or replace function public.shares_org_with(
  target_user uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_memberships mine
    join public.organization_memberships theirs
      on theirs.organization_id = mine.organization_id
    where mine.user_id = (select auth.uid())
      and theirs.user_id = target_user
      and mine.status = 'active'
      and theirs.status = 'active'
  );
$$;


revoke all on function public.is_org_member(uuid)
  from public, anon;

revoke all on function public.has_org_role(uuid, text[])
  from public, anon;

revoke all on function public.shares_org_with(uuid)
  from public, anon;

grant execute on function public.is_org_member(uuid)
  to authenticated;

grant execute on function public.has_org_role(uuid, text[])
  to authenticated;

grant execute on function public.shares_org_with(uuid)
  to authenticated;


-- ============================================================
-- 10. MEMBERSHIP HIERARCHY ENFORCEMENT
-- Database-level protection against privilege escalation.
-- ============================================================

create or replace function public.guard_org_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  organization_creator uuid;
  has_existing_members boolean;
begin
  actor_id := auth.uid();

  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  -- INSERT
  if tg_op = 'INSERT' then

    -- Initial owner can only be assigned automatically
    -- to the user who created the organization.
    if new.role = 'owner' then

      select o.created_by
      into organization_creator
      from public.organizations o
      where o.id = new.organization_id;

      select exists (
        select 1
        from public.organization_memberships m
        where m.organization_id = new.organization_id
      )
      into has_existing_members;

      if organization_creator = actor_id
         and not has_existing_members then
        return new;
      end if;

      raise exception 'Owner assignment is restricted';

    end if;

    if public.has_org_role(
      new.organization_id,
      array['owner']
    ) then

      if new.role not in ('admin', 'teacher', 'student') then
        raise exception 'Invalid membership role';
      end if;

      return new;

    elsif public.has_org_role(
      new.organization_id,
      array['admin']
    ) then

      if new.role not in ('teacher', 'student') then
        raise exception 'Admin cannot assign this role';
      end if;

      return new;

    end if;

    raise exception 'Insufficient organization permissions';
  end if;


  -- UPDATE
  if tg_op = 'UPDATE' then

    if old.organization_id <> new.organization_id
       or old.user_id <> new.user_id then
      raise exception 'Membership identity cannot be changed';
    end if;

    if old.role = 'owner' or new.role = 'owner' then
      raise exception 'Owner role cannot be changed through CRUD';
    end if;

    if public.has_org_role(
      old.organization_id,
      array['owner']
    ) then
      return new;

    elsif public.has_org_role(
      old.organization_id,
      array['admin']
    ) then

      if old.role in ('teacher', 'student')
         and new.role in ('teacher', 'student') then
        return new;
      end if;

    end if;

    raise exception 'Insufficient organization permissions';
  end if;


  -- DELETE
  if tg_op = 'DELETE' then

    if old.role = 'owner' then
      raise exception 'Owner cannot be deleted through CRUD';
    end if;

    if public.has_org_role(
      old.organization_id,
      array['owner']
    ) then
      return old;

    elsif public.has_org_role(
      old.organization_id,
      array['admin']
    ) then

      if old.role in ('teacher', 'student') then
        return old;
      end if;

    end if;

    raise exception 'Insufficient organization permissions';
  end if;

  raise exception 'Unsupported membership operation';
end;
$$;

create trigger guard_organization_memberships
before insert or update or delete
on public.organization_memberships
for each row
execute function public.guard_org_membership_change();


-- ============================================================
-- 11. INDEXES
-- ============================================================

create index idx_org_memberships_user
  on public.organization_memberships(user_id);

create index idx_org_memberships_org_role
  on public.organization_memberships(organization_id, role);

create index idx_classes_organization
  on public.classes(organization_id);

create index idx_classes_created_by
  on public.classes(created_by);

create index idx_class_memberships_user
  on public.class_memberships(user_id);

create index idx_class_memberships_org
  on public.class_memberships(organization_id);


-- ============================================================
-- 12. ENABLE ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.classes enable row level security;
alter table public.class_memberships enable row level security;


-- ============================================================
-- 13. PROFILES POLICIES
-- ============================================================

create policy profiles_select_self_or_org_members
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or public.shares_org_with(id)
);

create policy profiles_update_self
on public.profiles
for update
to authenticated
using (
  id = (select auth.uid())
)
with check (
  id = (select auth.uid())
);


-- ============================================================
-- 14. ORGANIZATIONS POLICIES
-- ============================================================

create policy organizations_select_members
on public.organizations
for select
to authenticated
using (
  public.is_org_member(id)
);

create policy organizations_insert_authenticated
on public.organizations
for insert
to authenticated
with check (
  created_by = (select auth.uid())
);

create policy organizations_update_owner
on public.organizations
for update
to authenticated
using (
  public.has_org_role(id, array['owner'])
)
with check (
  public.has_org_role(id, array['owner'])
);


-- ============================================================
-- 15. ORGANIZATION MEMBERSHIPS POLICIES
-- Trigger above enforces role hierarchy and identity.
-- ============================================================

create policy memberships_select_org_members
on public.organization_memberships
for select
to authenticated
using (
  public.is_org_member(organization_id)
);

create policy memberships_insert_admins
on public.organization_memberships
for insert
to authenticated
with check (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
);

create policy memberships_update_admins
on public.organization_memberships
for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
);

create policy memberships_delete_admins
on public.organization_memberships
for delete
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
);


-- ============================================================
-- 16. CLASSES POLICIES
-- ============================================================

create policy classes_select_org_members
on public.classes
for select
to authenticated
using (
  public.is_org_member(organization_id)
);

create policy classes_insert_admins_teachers
on public.classes
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and public.has_org_role(
    organization_id,
    array['owner', 'admin', 'teacher']
  )
);

create policy classes_update_authorized
on public.classes
for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
  or (
    created_by = (select auth.uid())
    and public.has_org_role(
      organization_id,
      array['teacher']
    )
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
  or (
    created_by = (select auth.uid())
    and public.has_org_role(
      organization_id,
      array['teacher']
    )
  )
);

create policy classes_delete_admins
on public.classes
for delete
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner', 'admin']
  )
);


-- ============================================================
-- 17. CLASS MEMBERSHIPS POLICIES
-- ============================================================

create policy class_memberships_select_org_members
on public.class_memberships
for select
to authenticated
using (
  public.is_org_member(organization_id)
);

create policy class_memberships_insert_authorized
on public.class_memberships
for insert
to authenticated
with check (
  (
    member_role = 'student'
    and public.has_org_role(
      organization_id,
      array['owner', 'admin', 'teacher']
    )
  )
  or
  (
    member_role = 'teacher'
    and public.has_org_role(
      organization_id,
      array['owner', 'admin']
    )
  )
);

create policy class_memberships_delete_authorized
on public.class_memberships
for delete
to authenticated
using (
  (
    member_role = 'student'
    and public.has_org_role(
      organization_id,
      array['owner', 'admin', 'teacher']
    )
  )
  or
  (
    member_role = 'teacher'
    and public.has_org_role(
      organization_id,
      array['owner', 'admin']
    )
  )
);


-- ============================================================
-- END OF CORE IDENTITY MIGRATION
-- ============================================================

commit;
