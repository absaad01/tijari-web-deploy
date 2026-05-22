-- =========================================================
-- TIJARI LEVEL 4: PURCHASES / STOCK-IN
-- =========================================================

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),

  business_id uuid not null references public.businesses(id) on delete cascade,

  total_cost numeric(12, 2) not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint purchases_total_cost_non_negative check (total_cost >= 0)
);

drop trigger if exists set_purchases_updated_at on public.purchases;

create trigger set_purchases_updated_at
before update on public.purchases
for each row
execute function public.set_updated_at();

create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),

  purchase_id uuid not null references public.purchases(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid not null references public.products(id),

  product_name text not null,
  product_sku text,

  quantity integer not null,
  cost_price numeric(12, 2) not null,
  total_cost numeric(12, 2) generated always as (quantity * cost_price) stored,

  created_at timestamptz not null default now(),

  constraint purchase_items_quantity_positive check (quantity > 0),
  constraint purchase_items_cost_price_non_negative check (cost_price >= 0)
);

create index if not exists idx_purchases_business_id
on public.purchases(business_id);

create index if not exists idx_purchase_items_business_id
on public.purchase_items(business_id);

create index if not exists idx_purchase_items_product_id
on public.purchase_items(product_id);

alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;

drop policy if exists "purchases_select_own_business" on public.purchases;
create policy "purchases_select_own_business"
on public.purchases
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "purchase_items_select_own_business" on public.purchase_items;
create policy "purchase_items_select_own_business"
on public.purchase_items
for select
to authenticated
using (business_id = public.current_business_id());

-- We intentionally do not allow direct insert/update/delete from the client.
-- Stock-in should happen through the secure RPC function below.

grant select on public.purchases to authenticated;
grant select on public.purchase_items to authenticated;

grant all privileges on public.purchases to service_role;
grant all privileges on public.purchase_items to service_role;

-- =========================================================
-- STOCK-IN FUNCTION
-- =========================================================

create or replace function public.record_stock_in(
  p_product_id uuid,
  p_quantity integer,
  p_cost_price numeric
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_product record;
  v_purchase_id uuid;
  v_total_cost numeric(12, 2);
begin
  v_business_id := public.current_business_id();

  if v_business_id is null then
    raise exception 'Business workspace not found.';
  end if;

  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Quantity must be greater than zero.';
  end if;

  if p_cost_price is null or p_cost_price < 0 then
    raise exception 'Cost price cannot be negative.';
  end if;

  select id, business_id, name, sku
  into v_product
  from public.products
  where id = p_product_id
    and business_id = v_business_id
    and is_deleted = false
  for update;

  if not found then
    raise exception 'Product not found.';
  end if;

  v_total_cost := p_quantity * p_cost_price;

  insert into public.purchases (
    business_id,
    total_cost
  )
  values (
    v_business_id,
    v_total_cost
  )
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id,
    business_id,
    product_id,
    product_name,
    product_sku,
    quantity,
    cost_price
  )
  values (
    v_purchase_id,
    v_business_id,
    p_product_id,
    v_product.name,
    v_product.sku,
    p_quantity,
    p_cost_price
  );

  update public.products
  set
    quantity = quantity + p_quantity,
    cost_price = p_cost_price
  where id = p_product_id
    and business_id = v_business_id;

  return v_purchase_id;
end;
$$;

grant execute on function public.record_stock_in(uuid, integer, numeric) to authenticated;