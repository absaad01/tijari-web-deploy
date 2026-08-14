-- =========================================================
-- TIJARI LEVEL 13: PHONE ATTRIBUTES + POINT-OF-SALE IMEI
-- =========================================================
--
-- This replaces the level-11 "pre-register every IMEI at stock-in"
-- design based on real shop feedback: forcing IMEI entry before a
-- phone is even shelved doesn't match how these shops actually work
-- (and makes no sense at all for non-phone stock — watches, chargers,
-- Bluetooth gear). It also didn't work for used/boxless phones.
--
-- New design: stock-in for phones works exactly like any other
-- product (name, quantity, cost, selling price) — the only addition
-- is RAM/ROM, because those genuinely change the price. IMEI and
-- colour are captured once, at the moment of sale, and printed on
-- the receipt as evidence. No pre-registration, no "in_stock/sold"
-- unit state to manage.
--
-- This migration DROPS the product_units table and everything built
-- on it in level-11/level-12. If you already ran those against a real
-- database with real data in product_units, back it up first — this
-- is a destructive migration for that table specifically. Nothing
-- else (products, sales, purchases) loses data.

-- =========================================================
-- 1. PHONE ATTRIBUTES ON PRODUCTS
-- =========================================================

alter table public.products
add column if not exists category text not null default 'other',
add column if not exists phone_type text,
add column if not exists ram_gb integer,
add column if not exists rom_gb integer;

alter table public.products
drop constraint if exists products_category_valid;

alter table public.products
add constraint products_category_valid
check (category in ('phone', 'other'));

alter table public.products
drop constraint if exists products_phone_type_valid;

alter table public.products
add constraint products_phone_type_valid
check (phone_type is null or phone_type in ('feature', 'smartphone'));

-- A smartphone should carry RAM/ROM (that's what differentiates price
-- between variants of the same model); a feature phone or non-phone
-- product shouldn't need them. Not a hard DB constraint — enforced in
-- the app form — because retroactively enforcing this on existing rows
-- during a migration is riskier than it's worth.

-- =========================================================
-- 2. IMEI + COLOUR ON SALE ITEMS (captured at point of sale)
-- =========================================================

alter table public.sale_items
add column if not exists imei1 text,
add column if not exists imei2 text,
add column if not exists colour text;

-- =========================================================
-- 3. DROP THE OLD PRE-REGISTRATION DESIGN
-- =========================================================

drop function if exists public.record_unit_stock_in(uuid, text, text, numeric);

-- purchase_items.product_unit_id was only meaningful for the old
-- pre-registration flow. Drop it before dropping product_units so the
-- foreign key doesn't block the table drop.
alter table public.purchase_items
drop column if exists product_unit_id;

drop table if exists public.product_units cascade;

-- =========================================================
-- 4. RECORD_SALE — accepts optional imei1 / imei2 / colour per item
-- =========================================================
-- No more unit_id, no more product_units lookups. If an item includes
-- an imei1, it must be quantity 1 (one IMEI identifies one physical
-- phone) — otherwise behaves exactly like every other line item.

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
  v_product_id uuid;
  v_quantity integer;
  v_selling_price numeric(12, 2);
  v_imei1 text;
  v_imei2 text;
  v_colour text;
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
    v_imei1 := nullif(trim(coalesce(v_item ->> 'imei1', '')), '');
    v_imei2 := nullif(trim(coalesce(v_item ->> 'imei2', '')), '');
    v_colour := nullif(trim(coalesce(v_item ->> 'colour', '')), '');

    if v_quantity is null or v_quantity <= 0 then
      raise exception 'Quantity must be greater than zero.';
    end if;

    if v_selling_price is null or v_selling_price < 0 then
      raise exception 'Selling price cannot be negative.';
    end if;

    if v_imei1 is not null and v_quantity <> 1 then
      raise exception 'A device sold by IMEI must be sold one at a time.';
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

    insert into public.sale_items (
      sale_id, business_id, product_id, product_name, product_sku,
      quantity, selling_price, cost_price, imei1, imei2, colour
    )
    values (
      v_sale_id, v_business_id, v_product.id, v_product.name, v_product.sku,
      v_quantity, v_selling_price, v_product.cost_price, v_imei1, v_imei2, v_colour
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

grant execute on function public.record_sale(jsonb, text, text, text) to authenticated;

-- =========================================================
-- 5. VOID_SALE — back to plain quantity restore (no unit tracking left)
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

-- =========================================================
-- 6. SOFT_DELETE_STOCK_IN — drop the unit-specific branch
-- =========================================================
-- Same as level-12, minus the product_units check (that table no
-- longer exists). Plain quantity reversal with the same safety guard:
-- refuse to delete a stock-in if some of that stock is already sold.

create or replace function public.soft_delete_stock_in(
  p_purchase_item_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business_id uuid;
  v_item record;
  v_product record;
begin
  v_business_id := public.current_business_id();

  if v_business_id is null then
    raise exception 'Business workspace not found.';
  end if;

  select *
  into v_item
  from public.purchase_items
  where id = p_purchase_item_id
    and business_id = v_business_id
    and is_deleted = false
  for update;

  if not found then
    raise exception 'Stock-in record not found.';
  end if;

  select id, quantity
  into v_product
  from public.products
  where id = v_item.product_id
    and business_id = v_business_id
  for update;

  if not found then
    raise exception 'Product for this stock-in record was not found.';
  end if;

  if v_product.quantity < v_item.quantity then
    raise exception 'Cannot delete this stock-in — remaining stock (%) is less than the quantity being reversed (%). Some of it may already be sold.',
      v_product.quantity, v_item.quantity;
  end if;

  update public.products
  set quantity = quantity - v_item.quantity
  where id = v_item.product_id
    and business_id = v_business_id;

  update public.purchase_items
  set
    is_deleted = true,
    deleted_at = now()
  where id = p_purchase_item_id
    and business_id = v_business_id;
end;
$$;

grant execute on function public.soft_delete_stock_in(uuid) to authenticated;
