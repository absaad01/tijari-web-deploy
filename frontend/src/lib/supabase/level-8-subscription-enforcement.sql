-- =========================================================
-- TIJARI LEVEL 8: SUBSCRIPTION ENFORCEMENT
-- =========================================================
--
-- Rewritten: this originally referenced a 'free' plan that doesn't
-- exist in your subscription_plan enum (that type already existed in
-- your live database before this migration file existed, and it's
-- ('starter', 'pro', 'business') — matching the real pricing in
-- src/lib/subscription/plans.ts). The original also never defined
-- limits for 'pro' at all. Fixed to match plans.ts exactly:
--   starter: 25 products / 50 sales / 1 staff / 0MB storage
--   pro:     500 products / 2,000 sales / 1 staff / 200MB storage
--   business: 5,000 products / 15,000 sales / 5 staff / 1024MB storage

update public.subscriptions
set
  product_limit = case
    when plan = 'starter' then 25
    when plan = 'pro' then 500
    when plan = 'business' then 5000
    else product_limit
  end,
  sales_limit_per_month = case
    when plan = 'starter' then 50
    when plan = 'pro' then 2000
    when plan = 'business' then 15000
    else sales_limit_per_month
  end,
  staff_limit = case
    when plan = 'starter' then 1
    when plan = 'pro' then 1
    when plan = 'business' then 5
    else staff_limit
  end,
  storage_limit_mb = case
    when plan = 'starter' then 0
    when plan = 'pro' then 200
    when plan = 'business' then 1024
    else storage_limit_mb
  end;

-- =========================================================
-- PRODUCT LIMIT ENFORCEMENT
-- =========================================================

create or replace function public.enforce_product_subscription_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subscription record;
  v_product_count integer;
begin
  select *
  into v_subscription
  from public.subscriptions
  where business_id = new.business_id;

  if not found then
    raise exception 'Subscription not found.';
  end if;

  if v_subscription.status <> 'active' then
    raise exception 'Subscription is not active.';
  end if;

  select count(*)
  into v_product_count
  from public.products
  where business_id = new.business_id
    and is_deleted = false;

  if v_product_count >= v_subscription.product_limit then
    raise exception 'Product limit reached. Upgrade your plan to add more products.';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_product_subscription_limit_trigger on public.products;

create trigger enforce_product_subscription_limit_trigger
before insert on public.products
for each row
execute function public.enforce_product_subscription_limit();

-- =========================================================
-- SALES LIMIT ENFORCEMENT
-- =========================================================

create or replace function public.enforce_sales_subscription_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subscription record;
  v_sales_count integer;
begin
  select *
  into v_subscription
  from public.subscriptions
  where business_id = new.business_id;

  if not found then
    raise exception 'Subscription not found.';
  end if;

  if v_subscription.status <> 'active' then
    raise exception 'Subscription is not active.';
  end if;

  select count(*)
  into v_sales_count
  from public.sales
  where business_id = new.business_id
    and is_deleted = false
    and created_at >= date_trunc('month', now());

  if v_sales_count >= v_subscription.sales_limit_per_month then
    raise exception 'Monthly sales limit reached. Upgrade your plan to record more sales.';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_sales_subscription_limit_trigger on public.sales;

create trigger enforce_sales_subscription_limit_trigger
before insert on public.sales
for each row
execute function public.enforce_sales_subscription_limit();

-- =========================================================
-- MANUAL PLAN ACTIVATION FUNCTION FOR V1
-- =========================================================

create or replace function public.admin_set_subscription_plan(
  p_business_id uuid,
  p_plan public.subscription_plan
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_limit integer;
  v_sales_limit integer;
  v_staff_limit integer;
  v_storage_limit integer;
begin
  if p_plan = 'starter' then
    v_product_limit := 25;
    v_sales_limit := 50;
    v_staff_limit := 1;
    v_storage_limit := 0;
  elsif p_plan = 'pro' then
    v_product_limit := 500;
    v_sales_limit := 2000;
    v_staff_limit := 1;
    v_storage_limit := 200;
  elsif p_plan = 'business' then
    v_product_limit := 5000;
    v_sales_limit := 15000;
    v_staff_limit := 5;
    v_storage_limit := 1024;
  else
    raise exception 'Invalid plan.';
  end if;

  update public.businesses
  set plan = p_plan
  where id = p_business_id;

  update public.subscriptions
  set
    plan = p_plan,
    status = 'active',
    product_limit = v_product_limit,
    sales_limit_per_month = v_sales_limit,
    staff_limit = v_staff_limit,
    storage_limit_mb = v_storage_limit,
    current_period_start = now(),
    current_period_end = now() + interval '30 days'
  where business_id = p_business_id;
end;
$$;

grant execute on function public.admin_set_subscription_plan(uuid, public.subscription_plan) to service_role;