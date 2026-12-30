-- Paket berbayar manual: pesanan dibuat aplikasi, transfer BRI diverifikasi
-- operator, lalu akses paket aktif lewat RPC yang hanya boleh dipanggil admin.

create table public.package_orders (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  plan_code text not null check (plan_code in ('family_plus', 'school_perintis')),
  billing_period text not null check (billing_period in ('monthly', 'yearly')),
  organization_id uuid references public.organizations(id) on delete cascade,
  seat_count integer not null default 1 check (seat_count between 1 and 10000),
  amount_idr integer not null check (amount_idr > 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'active', 'rejected', 'expired')),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  verified_by uuid references public.profiles(id) on delete set null,
  expires_at timestamptz,
  constraint package_order_target_valid check (
    (plan_code = 'family_plus' and organization_id is null and seat_count = 1)
    or
    (plan_code = 'school_perintis' and organization_id is not null and seat_count >= 50)
  ),
  constraint package_order_period_valid check (
    plan_code <> 'school_perintis' or billing_period = 'yearly'
  )
);

create index package_orders_created_by_created_at_idx
  on public.package_orders (created_by, created_at desc);
create index package_orders_status_created_at_idx
  on public.package_orders (status, created_at desc);
create index package_orders_org_idx
  on public.package_orders (organization_id)
  where organization_id is not null;

create table public.package_subscriptions (
  id uuid primary key default gen_random_uuid(),
  package_order_id uuid not null unique references public.package_orders(id) on delete restrict,
  user_id uuid references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  plan_code text not null check (plan_code in ('family_plus', 'school_perintis')),
  seat_count integer not null check (seat_count between 1 and 10000),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint package_subscription_target_valid check (
    (plan_code = 'family_plus' and user_id is not null and organization_id is null and seat_count = 1)
    or
    (plan_code = 'school_perintis' and user_id is null and organization_id is not null and seat_count >= 50)
  )
);

create index package_subscriptions_user_active_idx
  on public.package_subscriptions (user_id, expires_at desc)
  where user_id is not null;
create index package_subscriptions_org_active_idx
  on public.package_subscriptions (organization_id, expires_at desc)
  where organization_id is not null;

create or replace function public.enforce_package_school_seat_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  seat_limit integer;
  active_students integer;
begin
  if new.role <> 'student' or new.status <> 'active' then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.organization_id::text, 0));

  select subscription.seat_count into seat_limit
  from public.package_subscriptions subscription
  where subscription.organization_id = new.organization_id
    and subscription.plan_code = 'school_perintis'
    and subscription.expires_at > now()
  order by subscription.expires_at desc
  limit 1;

  if seat_limit is null then
    return new;
  end if;

  select count(*)::integer into active_students
  from public.organization_memberships membership
  where membership.organization_id = new.organization_id
    and membership.role = 'student'
    and membership.status = 'active'
    and membership.user_id <> new.user_id;

  if active_students >= seat_limit then
    raise exception 'Kursi paket sekolah sudah penuh. Hubungi admin sekolah untuk menambah lisensi.';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_package_school_seat_limit() from public;

create trigger organization_memberships_package_seat_limit
before insert or update of role, status
on public.organization_memberships
for each row execute function public.enforce_package_school_seat_limit();

alter table public.package_orders enable row level security;
alter table public.package_subscriptions enable row level security;

create or replace function public.is_package_billing_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'email', '') = 'jrjoehero@gmail.com';
$$;

revoke all on function public.is_package_billing_admin() from public;
grant execute on function public.is_package_billing_admin() to authenticated;

create policy package_orders_select_owner_or_billing_admin
  on public.package_orders for select to authenticated
  using (created_by = (select auth.uid()) or (select public.is_package_billing_admin()));

create policy package_subscriptions_select_subject_or_org_admin
  on public.package_subscriptions for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.is_package_billing_admin())
    or exists (
      select 1
      from public.organization_memberships membership
      where membership.organization_id = package_subscriptions.organization_id
        and membership.user_id = (select auth.uid())
        and membership.status = 'active'
        and membership.role in ('owner', 'admin')
    )
  );

revoke all on public.package_orders from anon, authenticated;
grant select on public.package_orders to authenticated;
revoke all on public.package_subscriptions from anon, authenticated;
grant select on public.package_subscriptions to authenticated;

create or replace function public.create_package_order(
  package_code text,
  package_period text,
  target_organization uuid default null,
  requested_seats integer default 1
)
returns public.package_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  actor_birth_year integer;
  price integer;
  current_students integer;
  order_row public.package_orders;
begin
  if actor_id is null then
    raise exception 'Masuk sebagai orang tua/wali atau admin sekolah untuk membuat pesanan.';
  end if;

  update public.package_orders
  set status = 'expired'
  where created_by = actor_id
    and status = 'pending_payment'
    and created_at < now() - interval '7 days';

  select birth_year into actor_birth_year
  from public.profiles where id = actor_id;

  if actor_birth_year is null
     or extract(year from now())::integer - actor_birth_year < 19 then
    raise exception 'Pembelian paket harus dilakukan oleh orang dewasa, orang tua/wali, atau admin sekolah.';
  end if;

  if package_code = 'family_plus' then
    if package_period = 'monthly' then
      price := 29000;
    elsif package_period = 'yearly' then
      price := 249000;
    else
      raise exception 'Periode paket keluarga tidak valid.';
    end if;
    if target_organization is not null or requested_seats <> 1 then
      raise exception 'Paket keluarga tidak menerima organisasi atau jumlah kursi.';
    end if;
  elsif package_code = 'school_perintis' then
    if package_period <> 'yearly'
       or target_organization is null
       or requested_seats < 50
       or requested_seats > 10000 then
      raise exception 'Paket sekolah tahunan memerlukan minimal 50 dan maksimal 10.000 kursi.';
    end if;
    if not exists (
      select 1 from public.organization_memberships membership
      where membership.organization_id = target_organization
        and membership.user_id = actor_id
        and membership.status = 'active'
        and membership.role in ('owner', 'admin')
    ) then
      raise exception 'Hanya pemilik atau admin sekolah yang dapat memesan paket sekolah.';
    end if;
    select count(*)::integer into current_students
    from public.organization_memberships membership
    where membership.organization_id = target_organization
      and membership.role = 'student'
      and membership.status = 'active';
    if requested_seats < current_students then
      raise exception 'Jumlah kursi tidak boleh kurang dari jumlah siswa aktif saat ini.';
    end if;
    price := requested_seats * 39000;
  else
    raise exception 'Paket tidak tersedia.';
  end if;

  if exists (
    select 1 from public.package_subscriptions subscription
    where subscription.plan_code = package_code
      and subscription.expires_at > now()
      and (
        subscription.user_id = actor_id
        or subscription.organization_id = target_organization
      )
  ) then
    raise exception 'Paket ini masih aktif. Hubungi WhatsApp untuk perpanjangan.';
  end if;

  if exists (
    select 1 from public.package_orders existing_order
    where existing_order.created_by = actor_id
      and existing_order.plan_code = package_code
      and existing_order.status = 'pending_payment'
      and existing_order.created_at > now() - interval '24 hours'
      and existing_order.organization_id is not distinct from target_organization
  ) then
    raise exception 'Masih ada pesanan paket serupa yang menunggu pembayaran.';
  end if;

  insert into public.package_orders (
    created_by, plan_code, billing_period, organization_id, seat_count,
    amount_idr, status
  ) values (
    actor_id, package_code, package_period, target_organization,
    requested_seats, price, 'pending_payment'
  ) returning * into order_row;

  return order_row;
end;
$$;

create or replace function public.verify_package_order(order_id uuid)
returns public.package_subscriptions
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  order_row public.package_orders;
  subscription_row public.package_subscriptions;
  duration interval;
  current_students integer;
  has_active_package boolean;
begin
  if not (select public.is_package_billing_admin()) then
    raise exception 'Hanya admin penjualan yang dapat mengonfirmasi pembayaran.';
  end if;

  select * into order_row
  from public.package_orders
  where id = order_id and status = 'pending_payment'
  for update;

  if not found then
    raise exception 'Pesanan tidak ada atau sudah diproses.';
  end if;

  duration := case
    when order_row.billing_period = 'monthly' then interval '1 month'
    else interval '1 year'
  end;

  if order_row.plan_code = 'school_perintis' then
    perform pg_advisory_xact_lock(hashtextextended(order_row.organization_id::text, 0));
    select exists (
      select 1 from public.package_subscriptions subscription
      where subscription.organization_id = order_row.organization_id
        and subscription.plan_code = order_row.plan_code
        and subscription.expires_at > now()
    ) into has_active_package;
    if has_active_package then
      raise exception 'Lisensi sekolah masih aktif. Hubungi WhatsApp untuk membahas perpanjangan.';
    end if;
    select count(*)::integer into current_students
    from public.organization_memberships membership
    where membership.organization_id = order_row.organization_id
      and membership.role = 'student'
      and membership.status = 'active';
    if current_students > order_row.seat_count then
      raise exception 'Jumlah siswa aktif melebihi kursi pesanan. Hubungi pemesan untuk menambah lisensi.';
    end if;
  else
    select exists (
      select 1 from public.package_subscriptions subscription
      where subscription.user_id = order_row.created_by
        and subscription.plan_code = order_row.plan_code
        and subscription.expires_at > now()
    ) into has_active_package;
    if has_active_package then
      raise exception 'Paket keluarga masih aktif. Hubungi WhatsApp untuk membahas perpanjangan.';
    end if;
  end if;

  insert into public.package_subscriptions (
    package_order_id, user_id, organization_id, plan_code, seat_count,
    starts_at, expires_at
  ) values (
    order_row.id,
    case when order_row.plan_code = 'family_plus' then order_row.created_by else null end,
    order_row.organization_id,
    order_row.plan_code,
    order_row.seat_count,
    now(),
    now() + duration
  ) returning * into subscription_row;

  update public.package_orders
  set status = 'active', verified_at = now(), verified_by = actor_id,
      expires_at = subscription_row.expires_at
  where id = order_row.id;

  return subscription_row;
end;
$$;

create or replace function public.reject_package_order(order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_package_billing_admin()) then
    raise exception 'Hanya admin penjualan yang dapat menolak pesanan.';
  end if;

  update public.package_orders
  set status = 'rejected', verified_by = (select auth.uid())
  where id = order_id and status = 'pending_payment';

  return found;
end;
$$;

revoke all on function public.create_package_order(text, text, uuid, integer) from public;
revoke all on function public.verify_package_order(uuid) from public;
revoke all on function public.reject_package_order(uuid) from public;
grant execute on function public.create_package_order(text, text, uuid, integer) to authenticated;
grant execute on function public.verify_package_order(uuid) to authenticated;
grant execute on function public.reject_package_order(uuid) to authenticated;

create or replace function public.get_pending_package_orders()
returns table (
  id uuid,
  buyer_user_id uuid,
  buyer_name text,
  buyer_email text,
  plan_code text,
  billing_period text,
  organization_id uuid,
  organization_name text,
  seat_count integer,
  amount_idr integer,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_package_billing_admin()) then
    raise exception 'Akses ditolak.';
  end if;

  return query
    select o.id, o.created_by, p.display_name, u.email,
      o.plan_code, o.billing_period, o.organization_id, org.name,
      o.seat_count, o.amount_idr, o.created_at
    from public.package_orders o
    join public.profiles p on p.id = o.created_by
    join auth.users u on u.id = o.created_by
    left join public.organizations org on org.id = o.organization_id
    where o.status = 'pending_payment'
    order by o.created_at asc;
end;
$$;

create or replace function public.get_package_order(order_id uuid)
returns table (
  id uuid,
  plan_code text,
  billing_period text,
  organization_id uuid,
  seat_count integer,
  amount_idr integer,
  status text,
  created_at timestamptz,
  expires_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return query
    select o.id, o.plan_code, o.billing_period, o.organization_id,
      o.seat_count, o.amount_idr, o.status, o.created_at, o.expires_at
    from public.package_orders o
    where o.id = order_id
      and (o.created_by = (select auth.uid()) or (select public.is_package_billing_admin()));
end;
$$;

create or replace function public.get_my_package_orders()
returns table (
  id uuid,
  plan_code text,
  billing_period text,
  organization_id uuid,
  seat_count integer,
  amount_idr integer,
  status text,
  created_at timestamptz,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.id, o.plan_code, o.billing_period, o.organization_id,
    o.seat_count, o.amount_idr, o.status, o.created_at, o.expires_at
  from public.package_orders o
  where o.created_by = (select auth.uid())
  order by o.created_at desc;
$$;

create or replace function public.has_package_access(
  requested_plan text,
  requested_organization uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.package_subscriptions s
    where s.plan_code = requested_plan
      and s.expires_at > now()
      and (
        s.user_id = (select auth.uid())
        or (
          requested_organization is not null
          and s.organization_id = requested_organization
          and exists (
            select 1 from public.organization_memberships membership
            where membership.organization_id = requested_organization
              and membership.user_id = (select auth.uid())
              and membership.status = 'active'
          )
        )
      )
  );
$$;

revoke all on function public.get_pending_package_orders() from public;
grant execute on function public.get_pending_package_orders() to authenticated;
revoke all on function public.get_package_order(uuid) from public;
grant execute on function public.get_package_order(uuid) to authenticated;
revoke all on function public.get_my_package_orders() from public;
grant execute on function public.get_my_package_orders() to authenticated;
revoke all on function public.has_package_access(text, uuid) from public;
grant execute on function public.has_package_access(text, uuid) to authenticated;
