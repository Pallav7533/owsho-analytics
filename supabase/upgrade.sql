-- Run once after setup.sql: adds customer and product-level data
create or replace function extras() returns jsonb language sql stable set search_path=public as $$
select jsonb_build_object(
 'customers', (select coalesce(jsonb_object_agg('ORD-'||id,'CUS-'||customer_id),'{}') from orders),
 'items', (select coalesce(jsonb_agg(jsonb_build_array('ORD-'||order_id,'SKU-'||product_id,qty,qty*unit_price)),'[]') from order_items))
$$;
revoke execute on function extras() from public, anon;
grant execute on function extras() to authenticated;
