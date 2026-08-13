-- =========================================================
-- TIJARI LEVEL 11: PRODUCT UNITS (IMEI / SERIAL TRACKING)
-- =========================================================
--
-- NOTE ON MIGRATION DRIFT: while building this, I found that
-- purchases/actions.ts calls an RPC named "soft_delete_stock_in"
-- that does not exist in any level-*.sql file in this export.
-- Either that migration wasn't included in what was zipped, or it
-- was applied by hand directly in the Supabase SQL editor and never
-- saved back to a file here. Worth tracking down before this file
-- is applied, so the two don't fall further out of sync.
--
-- This migration adds serialized-unit tracking (one row per physical
-- phone, keyed by IMEI) on top of the existing quantity-based
-- products table. It does not change how ordinary (non-serialized)
-- products work — accessories, cases, cables etc. keep using plain
-- quantity, untouched. A product only gets unit tracking once you
-- register at least one IMEI against it.

create table if not exists public.product_units (
  id uuid primary key default gen_random_uuid(),

  business_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,

  imei1 text not null,
  imei2 text,

  status text not null default 'in_stock',
  sale_item_id uuid references public.sale_items(id),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint product_units_status_valid check (status in ('in_stock', 'sold'))
);

drop trigger if exists set_product_units_updated_at on public.product_units;

create trigger set_product_units_updated_at
before update on public.product_units
for each row
execute function public.set_updated_at();

create index if not exists idx_product_units_business_id
on public.product_units(business_id);

create index if not exists idx_product_units_product_id
on public.product_units(product_id);

create index if not exists idx_product_units_status
on public.product_units(business_id, status);

-- IMEI must be unique within a business so a scan resolves to exactly
-- one unit. (Real-world IMEIs are globally unique, but scoping to the
-- business is enough for now and keeps this simple.)
create unique index if not exists idx_product_units_business_imei1_unique
on public.product_units(business_id, imei1);

alter table public.product_units enable row level security;

drop policy if exists "product_units_select_own_business" on public.product_units;
create policy "product_units_select_own_business"
on public.product_units
for select
to authenticated
using (business_id = public.current_business_id());

-- No direct insert/update/delete policy, same reasoning as purchases/sales:
-- writes must go through the RPC functions below so stock counts, purchase
-- records, and sale records stay in sync with unit status.

grant select on public.product_units to authenticated;
grant all privileges on public.product_units to service_role;

-- =========================================================
-- REGISTER UNIT (stock-in a single serialized device)
-- =========================================================

create or replace function public.record_unit_stock_in(
  p_product_id uuid,
  p_imei1 text,
  p_imei2 text default null,
  p_cost_price numeric default null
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
  v_unit_id uuid;
  v_cost_price numeric(12, 2);
  v_imei1 text;
  v_imei2 text;
begin
  v_business_id := public.current_business_id();

  if v_business_id is null then
    raise exception 'Business workspace not found.';
  end if;

  v_imei1 := nullif(trim(coalesce(p_imei1, '')), '');
  v_imei2 := nullif(trim(coalesce(p_imei2, '')), '');

  if v_imei1 is null then
    raise exception 'IMEI is required.';
  end if;

  select id, business_id, name, sku, cost_price
  into v_product
  from public.products
  where id = p_product_id
    and business_id = v_business_id
    and is_deleted = false
  for update;

  if not found then
    raise exception 'Product not found.';
  end if;

  v_cost_price := coalesce(p_cost_price, v_product.cost_price);

  if v_cost_price < 0 then
    raise exception 'Cost price cannot be negative.';
  end if;

  if exists (
    select 1 from public.product_units
    where business_id = v_business_id
      and imei1 = v_imei1
  ) then
    raise exception 'A unit with this IMEI is already registered.';
  end if;

  insert into public.purchases (business_id, total_cost)
  values (v_business_id, v_cost_price)
  returning id into v_purchase_id;

  insert into public.purchase_items (
    purchase_id, business_id, product_id, product_name, product_sku,
    quantity, cost_price
  )
  values (
    v_purchase_id, v_business_id, v_product.id, v_product.name, v_product.sku,
    1, v_cost_price
  );

  insert into public.product_units (
    business_id, product_id, imei1, imei2, status
  )
  values (
    v_business_id, p_product_id, v_imei1, v_imei2, 'in_stock'
  )
  returning id into v_unit_id;

  update public.products
  set
    quantity = quantity + 1,
    cost_price = v_cost_price
  where id = p_product_id
    and business_id = v_business_id;

  return v_unit_id;
end;
$$;

grant execute on function public.record_unit_stock_in(uuid, text, text, numeric)
to authenticated;

-- =========================================================
-- RECORD SALE — extended to accept an optional "unit_id" per item
-- =========================================================
-- Same as the level-6 version, with one addition: if an item in
-- p_items includes a "unit_id" field, that item must be exactly
-- quantity 1, the referenced unit must belong to this business and
-- this product and be "in_stock", and it gets locked + marked "sold"
-- and linked to the resulting sale_item. Everything else about this
-- function is unchanged from level-6 on purpose, to avoid touching
-- behavior that's already live and working.

drop function if exists public.record_sale(jsonb, text, text, text);

create or replace function public.record_sale(
  p_items jsonb,
  p_payment_status text default 'paid',
  p_customer_name text default null,
  p_customer_phone text default null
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
  v_unit record;
  v_product_id uuid;
  v_unit_id uuid;
  v_quantity integer;
  v_selling_price numeric(12, 2);
  v_sale_item_id uuid;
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
    customer_name,
    customer_phone,
    total_amount,
    total_profit
  )
  values (
    v_business_id,
    p_payment_status,
    nullif(trim(coalesce(p_customer_name, '')), ''),
    nullif(trim(coalesce(p_customer_phone, '')), ''),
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
    v_unit_id := nullif(v_item ->> 'unit_id', '')::uuid;

    if v_quantity is null or v_quantity <= 0 then
      raise exception 'Quantity must be greater than zero.';
    end if;

    if v_selling_price is null or v_selling_price < 0 then
      raise exception 'Selling price cannot be negative.';
    end if;

    if v_unit_id is not null and v_quantity <> 1 then
      raise exception 'A serialized unit must be sold one at a time.';
    end if;

    select
      id, business_id, name, sku, quantity, cost_price, selling_price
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

    if v_unit_id is not null then
      select id, product_id, status
      into v_unit
      from public.product_units
      where id = v_unit_id
        and business_id = v_business_id
      for update;

      if not found then
        raise exception 'Scanned unit not found.';
      end if;

      if v_unit.product_id <> v_product_id then
        raise exception 'Scanned unit does not match this product.';
      end if;

      if v_unit.status <> 'in_stock' then
        raise exception 'This unit has already been sold.';
      end if;
    end if;

    insert into public.sale_items (
      sale_id, business_id, product_id, product_name, product_sku,
      quantity, selling_price, cost_price
    )
    values (
      v_sale_id, v_business_id, v_product.id, v_product.name, v_product.sku,
      v_quantity, v_selling_price, v_product.cost_price
    )
    returning id into v_sale_item_id;

    if v_unit_id is not null then
      update public.product_units
      set status = 'sold', sale_item_id = v_sale_item_id
      where id = v_unit_id
        and business_id = v_business_id;
    end if;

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

grant execute on function public.record_sale(jsonb, text, text, text) to authenticated;

-- =========================================================
-- VOID SALE — extended to restore any serialized units
-- =========================================================
-- Same as the level-5 version, with one addition at the end: any
-- product_units linked to this sale's items go back to "in_stock".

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

    update public.product_units
    set status = 'in_stock', sale_item_id = null
    where sale_item_id = v_item.id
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
