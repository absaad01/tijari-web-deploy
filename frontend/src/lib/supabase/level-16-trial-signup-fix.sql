-- =========================================================
-- TIJARI LEVEL 16: FIX SIGNUP TRIAL CREATION
-- =========================================================
--
-- Root cause of "new users show as active for 1 month instead of a
-- 14-day trial": there are two separate places that create a
-- business's first subscription —
--
--   1. handle_new_user() — a trigger that fires on EVERY new
--      auth.users row (both email/password signups AND Google
--      OAuth signups), inside the same transaction as account
--      creation. It always runs, and always runs first.
--   2. ensureBusinessOnboarding() in onboarding.service.ts — called
--      from the /onboard page after a first-time Google sign-in,
--      and it DOES set up a proper 14-day trial correctly.
--
-- Because the trigger always fires first and already creates a
-- subscription row, ensureBusinessOnboarding's "only insert if no
-- subscription exists yet" check always finds one already there
-- (the trigger's) and skips — so its correct trial logic never
-- actually gets to run, for either signup method. Every business,
-- email or Google, was getting whatever the trigger set: status
-- 'active' immediately, no trial dates, a 30-day period.
--
-- RUN THIS AFTER level-15 (needs the 'trialing' enum value to exist
-- first, in a separate transaction).
--
-- This makes the trigger match what ensureBusinessOnboarding already
-- does correctly, since the trigger is the one that actually wins.

alter table public.subscriptions
add column if not exists trial_started_at timestamptz,
add column if not exists trial_ends_at timestamptz;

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
  v_trial_started_at timestamptz := now();
  v_trial_ends_at timestamptz := now() + interval '14 days';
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
    storage_limit_mb,
    trial_started_at,
    trial_ends_at,
    current_period_start,
    current_period_end
  )
  values (
    new_business_id,
    'starter',
    'trialing',
    25,
    50,
    1,
    0,
    v_trial_started_at,
    v_trial_ends_at,
    v_trial_started_at,
    v_trial_ends_at
  );

  insert into public.dashboard_preferences (business_id)
  values (new_business_id);

  return new;
end;
$$;
