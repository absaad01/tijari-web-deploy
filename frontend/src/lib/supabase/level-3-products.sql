-- =========================================================
-- TIJARI LEVEL 3: PRODUCTS / INVENTORY
-- =========================================================

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),

  business_id uuid not null references public.businesses(id) on delete cascade,

  name text not null,
  sku text,
  description text,

  quantity integer not null default 0,
  cost_price numeric(12, 2) not null default 0,
  selling_price numeric(12, 2) not null default 0,
  low_stock_threshold integer not null default 5,

  is_deleted boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint products_quantity_non_negative check (quantity >= 0),
  constraint products_cost_price_non_negative check (cost_price >= 0),
  constraint products_selling_price_non_negative check (selling_price >= 0),
  constraint products_low_stock_threshold_non_negative check (low_stock_threshold >= 0)
);

drop trigger if exists set_products_updated_at on public.products;

create trigger set_products_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

create index if not exists idx_products_business_id
on public.products(business_id);

create index if not exists idx_products_business_active
on public.products(business_id, is_deleted);

create unique index if not exists idx_products_business_sku_unique
on public.products(business_id, lower(sku))
where sku is not null and sku <> '' and is_deleted = false;

alter table public.products enable row level security;

drop policy if exists "products_select_own_business" on public.products;
create policy "products_select_own_business"
on public.products
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "products_insert_own_business" on public.products;
create policy "products_insert_own_business"
on public.products
for insert
to authenticated
with check (business_id = public.current_business_id());

drop policy if exists "products_update_own_business" on public.products;
create policy "products_update_own_business"
on public.products
for update
to authenticated
using (business_id = public.current_business_id())
with check (business_id = public.current_business_id());

-- No delete policy intentionally.
-- Products should be soft-deleted only.

grant select, insert, update on public.products to authenticated;
grant all privileges on public.products to service_role;