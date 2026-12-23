-- ============================================================
-- MISI NUSANTARA
-- SECURITY HARDENING & INTEGRITY FIXES
-- Migration: 202612210002
-- PostgreSQL / Supabase
--
-- IMPORTANT:
-- - Does NOT modify 202612210001_core_identity.sql.
-- - Review carefully before applying to production.
-- ============================================================

begin;

-- ============================================================
-- 1. REVOKE DIRECT EXECUTE ON TRIGGER FUNCTIONS
-- ============================================================

revoke all on function public.set_updated_at()
  from public, anon, authenticated;

revoke all on function public.handle_new_user()
  from public, anon, authenticated;

revoke all on function public.handle_new_organization()
  from public, anon, authenticated;

revoke all on function public.guard_org_membership_change()
  from public, anon, authenticated;


-- ============================================================
-- 2. ADDITIONAL SECURITY HELPER FUNCTIONS
-- ============================================================

create or replace function public.is_class_member(
  target_class uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.class_memberships cm
    join public.organization_memberships om
      on om.organization_id = cm.organization_id
     and om.user_id = cm.user_id
    where cm.class_id = target_class
      and cm.user_id = (select auth.uid())
      and om.status = 'active'
  );
$$;

create or replace function public.is_class_teacher(
  target_class uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.classes c
    where c.id = target_class
      and (
        public.has_org_role(c.organization_id, array['owner', 'admin'])
        or (
          c.created_by = (select auth.uid())
          and public.has_org_role(c.organization_id, array['teacher'])
        )
        or exists (
          select 1
          from public.class_memberships cm
          join public.organization_memberships om
            on om.organization_id = cm.organization_id
           and om.user_id = cm.user_id
          where cm.class_id = c.id
            and cm.user_id = (select auth.uid())
            and cm.member_role = 'teacher'
            and om.status = 'active'
            and om.role in ('owner', 'admin', 'teacher')
        )
      )
  );
$$;

create or replace function public.can_view_profile(
  target_user uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    target_user = (select auth.uid())
    or exists (
      select 1
      from public.organization_memberships mine
      join public.organization_memberships theirs
        on theirs.organization_id = mine.organization_id
      where mine.user_id = (select auth.uid())
        and theirs.user_id = target_user
        and mine.status = 'active'
        and mine.role in ('owner', 'admin', 'teacher')
        and theirs.status = 'active'
    )
    or exists (
      select 1
      from public.class_memberships mine
      join public.class_memberships theirs
        on theirs.class_id = mine.class_id
      join public.organization_memberships my_org
        on my_org.organization_id = mine.organization_id
       and my_org.user_id = mine.user_id
      join public.organization_memberships their_org
        on their_org.organization_id = theirs.organization_id
       and their_org.user_id = theirs.user_id
      where mine.user_id = (select auth.uid())
        and theirs.user_id = target_user
        and my_org.status = 'active'
        and their_org.status = 'active'
    );
$$;

revoke all on function public.is_class_member(uuid)
  from public, anon;
revoke all on function public.is_class_teacher(uuid)
  from public, anon;
revoke all on function public.can_view_profile(uuid)
  from public, anon;

grant execute on function public.is_class_member(uuid)
  to authenticated;
grant execute on function public.is_class_teacher(uuid)
  to authenticated;
grant execute on function public.can_view_profile(uuid)
  to authenticated;


-- ============================================================
-- 3. PROFILE AVATAR URL CONSTRAINT
-- ============================================================

alter table public.profiles
  add constraint profiles_avatar_url_valid
  check (
    avatar_url is null
    or (
      char_length(avatar_url) <= 500
      and avatar_url ~ '^https://'
    )
  );


-- ============================================================
-- 4. HARDENED ORGANIZATION MEMBERSHIP TRIGGER
-- Fixes:
-- - Verifies new.user_id = organization_creator for initial owner
-- - Allows trusted service_role / direct SQL migrations
-- ============================================================

create or replace function public.guard_org_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid;
  jwt_claims_raw text;
  jwt_role text;
  is_trusted_admin boolean;
  organization_creator uuid;
  has_existing_members boolean;
begin
  actor_id := auth.uid();
  jwt_claims_raw := nullif(current_setting('request.jwt.claims', true), '');
  jwt_role := case
    when jwt_claims_raw is not null then jwt_claims_raw::jsonb ->> 'role'
    else null
  end;

  is_trusted_admin := (
    jwt_role = 'service_role'
    or (actor_id is null and jwt_claims_raw is null)
  );

  if is_trusted_admin then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  if actor_id is null then
    raise exception 'Authenticated user required';
  end if;

  -- INSERT
  if tg_op = 'INSERT' then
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
         and new.user_id = organization_creator
         and not has_existing_members then
        return new;
      end if;

      raise exception 'Owner assignment is restricted';
    end if;

    if public.has_org_role(new.organization_id, array['owner']) then
      if new.role not in ('admin', 'teacher', 'student') then
        raise exception 'Invalid membership role';
      end if;
      return new;
    elsif public.has_org_role(new.organization_id, array['admin']) then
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

    if public.has_org_role(old.organization_id, array['owner']) then
      return new;
    elsif public.has_org_role(old.organization_id, array['admin']) then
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

    if public.has_org_role(old.organization_id, array['owner']) then
      return old;
    elsif public.has_org_role(old.organization_id, array['admin']) then
      if old.role in ('teacher', 'student') then
        return old;
      end if;
    end if;

    raise exception 'Insufficient organization permissions';
  end if;

  raise exception 'Unsupported membership operation';
end;
$$;

revoke all on function public.guard_org_membership_change()
  from public, anon, authenticated;


-- ============================================================
-- 5. ORGANIZATION UPDATE GUARD
-- Prevents owners from changing created_by or self-unsuspending.
-- ============================================================

create or replace function public.guard_organization_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  jwt_claims_raw text;
  jwt_role text;
  is_trusted_admin boolean;
begin
  jwt_claims_raw := nullif(current_setting('request.jwt.claims', true), '');
  jwt_role := case
    when jwt_claims_raw is not null then jwt_claims_raw::jsonb ->> 'role'
    else null
  end;

  is_trusted_admin := (
    jwt_role = 'service_role'
    or (auth.uid() is null and jwt_claims_raw is null)
  );

  if is_trusted_admin then
    return new;
  end if;

  if new.created_by <> old.created_by then
    raise exception 'Organization creator cannot be changed';
  end if;

  if new.status <> old.status then
    raise exception 'Organization status can only be changed by platform admin';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_organization_update()
  from public, anon, authenticated;

create trigger guard_organizations_update
before update on public.organizations
for each row
execute function public.guard_organization_update();


-- ============================================================
-- 6. CLASS UPDATE GUARD
-- Prevents moving classes across organizations or spoofing creator.
-- ============================================================

create or replace function public.guard_class_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.organization_id <> old.organization_id then
    raise exception 'Class organization cannot be changed';
  end if;

  if new.created_by <> old.created_by then
    raise exception 'Class creator cannot be changed';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_class_update()
  from public, anon, authenticated;

create trigger guard_classes_update
before update on public.classes
for each row
execute function public.guard_class_update();


-- ============================================================
-- 7. CLASS MEMBERSHIP INTEGRITY GUARDS
-- Ensures org membership is active and role-compatible.
-- ============================================================

create or replace function public.guard_class_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  org_role text;
  org_status text;
begin
  if tg_op = 'UPDATE' then
    raise exception 'Class memberships are immutable; delete and recreate instead';
  end if;

  select om.role, om.status
  into org_role, org_status
  from public.organization_memberships om
  where om.organization_id = new.organization_id
    and om.user_id = new.user_id;

  if org_role is null then
    raise exception 'User is not a member of this organization';
  end if;

  if org_status <> 'active' then
    raise exception 'Only active organization members can join classes';
  end if;

  if new.member_role = 'student' and org_role <> 'student' then
    raise exception 'Only students can be assigned student class role';
  end if;

  if new.member_role = 'teacher'
     and org_role not in ('owner', 'admin', 'teacher') then
    raise exception 'User does not have teaching privileges in this organization';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_class_membership_change()
  from public, anon, authenticated;

create trigger guard_class_memberships
before insert or update on public.class_memberships
for each row
execute function public.guard_class_membership_change();


-- Sync class memberships when org membership status or role changes.
create or replace function public.sync_class_memberships_on_org_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status <> 'active' then
    delete from public.class_memberships cm
    where cm.organization_id = new.organization_id
      and cm.user_id = new.user_id;
  elsif old.role <> new.role then
    if new.role = 'student' then
      delete from public.class_memberships cm
      where cm.organization_id = new.organization_id
        and cm.user_id = new.user_id
        and cm.member_role = 'teacher';
    else
      delete from public.class_memberships cm
      where cm.organization_id = new.organization_id
        and cm.user_id = new.user_id
        and cm.member_role = 'student';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.sync_class_memberships_on_org_change()
  from public, anon, authenticated;

create trigger sync_org_membership_to_classes
after update of status, role on public.organization_memberships
for each row
execute function public.sync_class_memberships_on_org_change();


-- ============================================================
-- 8. TIGHTENED ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Profiles: least-privilege visibility (self, org staff, or classmates).
drop policy if exists profiles_select_self_or_org_members
  on public.profiles;

create policy profiles_select_authorized
on public.profiles
for select
to authenticated
using (
  public.can_view_profile(id)
);

-- Organization memberships: students see only their own row;
-- owners, admins, and teachers see members in their organization.
drop policy if exists memberships_select_org_members
  on public.organization_memberships;

create policy memberships_select_authorized
on public.organization_memberships
for select
to authenticated
using (
  user_id = (select auth.uid())
  or public.has_org_role(
    organization_id,
    array['owner', 'admin', 'teacher']
  )
);

-- Class memberships: teachers may only add/remove students
-- in classes they teach or created.
drop policy if exists class_memberships_insert_authorized
  on public.class_memberships;

create policy class_memberships_insert_authorized
on public.class_memberships
for insert
to authenticated
with check (
  public.has_org_role(organization_id, array['owner', 'admin'])
  or (
    member_role = 'student'
    and public.is_class_teacher(class_id)
  )
);

drop policy if exists class_memberships_delete_authorized
  on public.class_memberships;

create policy class_memberships_delete_authorized
on public.class_memberships
for delete
to authenticated
using (
  public.has_org_role(organization_id, array['owner', 'admin'])
  or (
    member_role = 'student'
    and public.is_class_teacher(class_id)
  )
);


-- ============================================================
-- 9. ADDITIONAL PERFORMANCE INDEXES
-- ============================================================

create index if not exists idx_org_memberships_org_status
  on public.organization_memberships(organization_id, status);

create index if not exists idx_class_memberships_class_role
  on public.class_memberships(class_id, member_role);

create index if not exists idx_classes_org_active
  on public.classes(organization_id, is_active);


-- ============================================================
-- END OF SECURITY HARDENING MIGRATION
-- ============================================================

commit;
