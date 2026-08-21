-- =========================================================
-- TIJARI LEVEL 2: AUTH + BUSINESS ONBOARDING SCHEMA
-- =========================================================

create extension if not exists "pgcrypto";

-- =========================================================
-- TYPES
-- =========================================================

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('owner', 'staff');
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_plan') then
    create type public.subscription_plan as enum ('starter', 'pro', 'business');
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_status') then
    create type public.subscription_status as enum ('active', 'suspended', 'cancelled');
  end if;
end $$;

-- =========================================================
-- UPDATED_AT TRIGGER FUNCTION
-- =========================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- BUSINESSES
-- =========================================================

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  address text,
  plan public.subscription_plan not null default 'starter',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_businesses_updated_at on public.businesses;

create trigger set_businesses_updated_at
before update on public.businesses
for each row
execute function public.set_updated_at();

-- =========================================================
-- PROFILES
-- =========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'owner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_profiles_updated_at on public.profiles;

create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

-- =========================================================
-- SUBSCRIPTIONS
-- =========================================================

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses(id) on delete cascade,
  plan public.subscription_plan not null default 'starter',
  status public.subscription_status not null default 'active',

  product_limit int not null default 25,
  sales_limit_per_month int not null default 50,
  staff_limit int not null default 1,
  storage_limit_mb int not null default 0,

  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null default (now() + interval '30 days'),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;

create trigger set_subscriptions_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

-- =========================================================
-- DASHBOARD PREFERENCES
-- =========================================================

create table if not exists public.dashboard_preferences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses(id) on delete cascade,

  show_inventory_worth boolean not null default true,
  show_sales_summary boolean not null default true,
  show_purchase_summary boolean not null default true,
  show_profit_summary boolean not null default true,
  show_low_stock_alerts boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_dashboard_preferences_updated_at on public.dashboard_preferences;

create trigger set_dashboard_preferences_updated_at
before update on public.dashboard_preferences
for each row
execute function public.set_updated_at();

-- =========================================================
-- HELPER: CURRENT USER BUSINESS
-- =========================================================

create or replace function public.current_business_id()
returns uuid
language sql
security definer
set search_path = public
as $$
  select business_id
  from public.profiles
  where id = auth.uid()
  limit 1;
$$;

-- =========================================================
-- AUTO CREATE BUSINESS/PROFILE/SUBSCRIPTION/PREFS
-- =========================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_business_id uuid;
  new_business_name text;
  new_full_name text;
begin
  new_business_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'business_name', ''),
    'My Business'
  );

  new_full_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    'Tijari User'
  );

  insert into public.businesses (owner_id, name, plan)
  values (new.id, new_business_name, 'starter')
  returning id into new_business_id;

  insert into public.profiles (id, business_id, full_name, role)
  values (new.id, new_business_id, new_full_name, 'owner');

  insert into public.subscriptions (
    business_id,
    plan,
    status,
    product_limit,
    sales_limit_per_month,
    staff_limit,
    storage_limit_mb
  )
  values (
    new_business_id,
    'starter',
    'active',
    25,
    50,
    1,
    0
  );

  insert into public.dashboard_preferences (business_id)
  values (new_business_id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- =========================================================
-- ENABLE RLS
-- =========================================================

alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.dashboard_preferences enable row level security;

-- =========================================================
-- RLS POLICIES
-- =========================================================

drop policy if exists "businesses_select_own" on public.businesses;
create policy "businesses_select_own"
on public.businesses
for select
to authenticated
using (id = public.current_business_id());

drop policy if exists "businesses_update_owner" on public.businesses;
create policy "businesses_update_owner"
on public.businesses
for update
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "profiles_select_own_business" on public.profiles;
create policy "profiles_select_own_business"
on public.profiles
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "subscriptions_select_own_business" on public.subscriptions;
create policy "subscriptions_select_own_business"
on public.subscriptions
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "dashboard_preferences_select_own_business" on public.dashboard_preferences;
create policy "dashboard_preferences_select_own_business"
on public.dashboard_preferences
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "dashboard_preferences_update_own_business" on public.dashboard_preferences;
create policy "dashboard_preferences_update_own_business"
on public.dashboard_preferences
for update
to authenticated
using (business_id = public.current_business_id())
with check (business_id = public.current_business_id());

-- =========================================================
-- INDEXES
-- =========================================================

create index if not exists idx_profiles_business_id on public.profiles(business_id);
create index if not exists idx_businesses_owner_id on public.businesses(owner_id);
create index if not exists idx_subscriptions_business_id on public.subscriptions(business_id);
create index if not exists idx_dashboard_preferences_business_id on public.dashboard_preferences(business_id);