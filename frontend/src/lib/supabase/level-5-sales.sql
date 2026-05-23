-- =========================================================
-- TIJARI LEVEL 5: SALES ENGINE
-- =========================================================

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),

  business_id uuid not null references public.businesses(id) on delete cascade,

  sale_number text not null default ('TJ-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  payment_status text not null default 'paid',

  total_amount numeric(12, 2) not null default 0,
  total_profit numeric(12, 2) not null default 0,

  is_deleted boolean not null default false,
  deleted_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint sales_payment_status_valid check (payment_status in ('paid', 'pending')),
  constraint sales_total_amount_non_negative check (total_amount >= 0)
);

drop trigger if exists set_sales_updated_at on public.sales;

create trigger set_sales_updated_at
before update on public.sales
for each row
execute function public.set_updated_at();

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),

  sale_id uuid not null references public.sales(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid not null references public.products(id),

  product_name text not null,
  product_sku text,

  quantity integer not null,
  selling_price numeric(12, 2) not null,
  cost_price numeric(12, 2) not null,

  total_amount numeric(12, 2) generated always as (quantity * selling_price) stored,
  profit numeric(12, 2) generated always as ((selling_price - cost_price) * quantity) stored,

  is_deleted boolean not null default false,
  deleted_at timestamptz,

  created_at timestamptz not null default now(),

  constraint sale_items_quantity_positive check (quantity > 0),
  constraint sale_items_selling_price_non_negative check (selling_price >= 0),
  constraint sale_items_cost_price_non_negative check (cost_price >= 0)
);

create index if not exists idx_sales_business_id
on public.sales(business_id);

create index if not exists idx_sales_business_deleted
on public.sales(business_id, is_deleted);

create index if not exists idx_sale_items_business_id
on public.sale_items(business_id);

create index if not exists idx_sale_items_sale_id
on public.sale_items(sale_id);

create index if not exists idx_sale_items_product_id
on public.sale_items(product_id);

create unique index if not exists idx_sales_business_sale_number_unique
on public.sales(business_id, sale_number);

alter table public.sales enable row level security;
alter table public.sale_items enable row level security;

drop policy if exists "sales_select_own_business" on public.sales;
create policy "sales_select_own_business"
on public.sales
for select
to authenticated
using (business_id = public.current_business_id());

drop policy if exists "sale_items_select_own_business" on public.sale_items;
create policy "sale_items_select_own_business"
on public.sale_items
for select
to authenticated
using (business_id = public.current_business_id());

grant select on public.sales to authenticated;
grant select on public.sale_items to authenticated;

grant all privileges on public.sales to service_role;
grant all privileges on public.sale_items to service_role;

-- =========================================================
-- RECORD SALE FUNCTION
-- =========================================================

create or replace function public.record_sale(
  p_items jsonb,
  p_payment_status text default 'paid'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_sale_id uuid;
  v_item jsonb;
  v_product record;
  v_product_id uuid;
  v_quantity integer;
  v_selling_price numeric(12, 2);
  v_total_amount numeric(12, 2) := 0;
  v_total_profit numeric(12, 2) := 0;
begin
  v_business_id := public.current_business_id();

  if v_business_id is null then
    raise exception 'Business workspace not found.';
  end if;

  if p_payment_status not in ('paid', 'pending') then
    raise exception 'Invalid payment status.';
  end if;

  if p_items is null
    or jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must contain at least one item.';
  end if;

  insert into public.sales (
    business_id,
    payment_status,
    total_amount,
    total_profit
  )
  values (
    v_business_id,
    p_payment_status,
    0,
    0
  )
  returning id into v_sale_id;

  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item ->> 'product_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::integer;
    v_selling_price := (v_item ->> 'selling_price')::numeric;

    if v_quantity is null or v_quantity <= 0 then
      raise exception 'Quantity must be greater than zero.';
    end if;

    if v_selling_price is null or v_selling_price < 0 then
      raise exception 'Selling price cannot be negative.';
    end if;

    select
      id,
      business_id,
      name,
      sku,
      quantity,
      cost_price,
      selling_price
    into v_product
    from public.products
    where id = v_product_id
      and business_id = v_business_id
      and is_deleted = false
    for update;

    if not found then
      raise exception 'Product not found.';
    end if;

    if v_product.quantity < v_quantity then
      raise exception 'Insufficient stock for %.', v_product.name;
    end if;

    insert into public.sale_items (
      sale_id,
      business_id,
      product_id,
      product_name,
      product_sku,
      quantity,
      selling_price,
      cost_price
    )
    values (
      v_sale_id,
      v_business_id,
      v_product.id,
      v_product.name,
      v_product.sku,
      v_quantity,
      v_selling_price,
      v_product.cost_price
    );

    update public.products
    set quantity = quantity - v_quantity
    where id = v_product.id
      and business_id = v_business_id;

    v_total_amount := v_total_amount + (v_quantity * v_selling_price);
    v_total_profit := v_total_profit + ((v_selling_price - v_product.cost_price) * v_quantity);
  end loop;

  update public.sales
  set
    total_amount = v_total_amount,
    total_profit = v_total_profit
  where id = v_sale_id
    and business_id = v_business_id;

  return v_sale_id;
end;
$$;

grant execute on function public.record_sale(jsonb, text) to authenticated;

-- =========================================================
-- VOID SALE FUNCTION
-- =========================================================

create or replace function public.void_sale(
  p_sale_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_sale record;
  v_item record;
begin
  v_business_id := public.current_business_id();

  if v_business_id is null then
    raise exception 'Business workspace not found.';
  end if;

  select *
  into v_sale
  from public.sales
  where id = p_sale_id
    and business_id = v_business_id
    and is_deleted = false
  for update;

  if not found then
    raise exception 'Sale not found.';
  end if;

  for v_item in
    select *
    from public.sale_items
    where sale_id = p_sale_id
      and business_id = v_business_id
      and is_deleted = false
    for update
  loop
    update public.products
    set quantity = quantity + v_item.quantity
    where id = v_item.product_id
      and business_id = v_business_id;
  end loop;

  update public.sale_items
  set
    is_deleted = true,
    deleted_at = now()
  where sale_id = p_sale_id
    and business_id = v_business_id;

  update public.sales
  set
    is_deleted = true,
    deleted_at = now()
  where id = p_sale_id
    and business_id = v_business_id;
end;
$$;

grant execute on function public.void_sale(uuid) to authenticated;