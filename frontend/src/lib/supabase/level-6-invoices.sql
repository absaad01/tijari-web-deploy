-- =========================================================
-- TIJARI LEVEL 6: INVOICE / RECEIPT SYSTEM
-- =========================================================

alter table public.sales
add column if not exists customer_name text,
add column if not exists customer_phone text;

-- Replace record_sale function to support customer details.
drop function if exists public.record_sale(jsonb, text);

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

grant execute on function public.record_sale(jsonb, text, text, text) to authenticated;