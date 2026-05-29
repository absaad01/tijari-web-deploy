-- =========================================================
-- TIJARI LEVEL 10: ACTIVITY LOG / AUDIT TRAIL
-- =========================================================

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),

  business_id uuid not null references public.businesses(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text,

  action text not null,
  entity_type text not null,
  entity_id uuid,
  entity_label text,

  summary text not null,
  metadata jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_business_id
on public.activity_logs(business_id);

create index if not exists idx_activity_logs_business_created_at
on public.activity_logs(business_id, created_at desc);

create index if not exists idx_activity_logs_entity
on public.activity_logs(entity_type, entity_id);

alter table public.activity_logs enable row level security;

drop policy if exists "activity_logs_select_own_business" on public.activity_logs;

create policy "activity_logs_select_own_business"
on public.activity_logs
for select
to authenticated
using (business_id = public.current_business_id());

-- No insert/update/delete for normal authenticated users.
-- Logs should only be written from trusted server code.

grant select on public.activity_logs to authenticated;
grant all privileges on public.activity_logs to service_role;