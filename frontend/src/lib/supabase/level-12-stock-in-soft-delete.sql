-- =========================================================
-- TIJARI LEVEL 12: STOCK-IN SOFT DELETE (BUG FIX)
-- =========================================================
--
-- purchases/actions.ts (softDeleteStockInAction) and the deleted
-- stock-in page both already assume purchase_items has is_deleted /
-- deleted_at columns and that a "soft_delete_stock_in" RPC exists.
-- Neither existed in any level-*.sql file — this was flagged in the
-- level-11 migration and is fixed here rather than papered over.
--
-- Deleting a stock-in record reverses its effect: it subtracts the
-- quantity back off the product, and if the stock-in was for a
-- serialized (IMEI) unit that hasn't been sold yet, it removes that
-- unit registration too so the IMEI can be re-entered. If the unit
-- has already been sold, deletion is blocked — you can't undo a
-- stock-in for a phone that already left the shop.

alter table public.purchase_items
add column if not exists is_deleted boolean not null default false,
add column if not exists deleted_at timestamptz;

alter table public.purchase_items
add column if not exists product_unit_id uuid references public.product_units(id) on delete set null;

create index if not exists idx_purchase_items_business_deleted
on public.purchase_items(business_id, is_deleted);

-- Link stock-in-by-IMEI (record_unit_stock_in) to the purchase_item it
-- creates, so soft-delete can find and reverse the matching unit.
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
  v_purchase_item_id uuid;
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

  insert into public.product_units (
    business_id, product_id, imei1, imei2, status
  )
  values (
    v_business_id, p_product_id, v_imei1, v_imei2, 'in_stock'
  )
  returning id into v_unit_id;

  insert into public.purchase_items (
    purchase_id, business_id, product_id, product_name, product_sku,
    quantity, cost_price, product_unit_id
  )
  values (
    v_purchase_id, v_business_id, v_product.id, v_product.name, v_product.sku,
    1, v_cost_price, v_unit_id
  )
  returning id into v_purchase_item_id;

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
-- SOFT DELETE A STOCK-IN RECORD
-- =========================================================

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
  v_unit record;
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

  -- If this stock-in was for a serialized (IMEI) unit, make sure it
  -- hasn't been sold before allowing the reversal.
  if v_item.product_unit_id is not null then
    select id, status
    into v_unit
    from public.product_units
    where id = v_item.product_unit_id
      and business_id = v_business_id
    for update;

    if found and v_unit.status = 'sold' then
      raise exception 'Cannot delete this stock-in — the device has already been sold.';
    end if;
  end if;

  if v_product.quantity < v_item.quantity then
    raise exception 'Cannot delete this stock-in — remaining stock (%) is less than the quantity being reversed (%). Some of it may already be sold.',
      v_product.quantity, v_item.quantity;
  end if;

  update public.products
  set quantity = quantity - v_item.quantity
  where id = v_item.product_id
    and business_id = v_business_id;

  if v_item.product_unit_id is not null then
    delete from public.product_units
    where id = v_item.product_unit_id
      and business_id = v_business_id;
  end if;

  update public.purchase_items
  set
    is_deleted = true,
    deleted_at = now()
  where id = p_purchase_item_id
    and business_id = v_business_id;
end;
$$;

grant execute on function public.soft_delete_stock_in(uuid) to authenticated;
