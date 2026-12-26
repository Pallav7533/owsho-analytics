-- Owsho Analytics: run ONCE in a NEW Supabase project. All data is simulated.
create table profiles(id uuid primary key references auth.users on delete cascade, email text, role text not null default 'management_viewer'
  check (role in ('super_admin','admin','management_viewer','sales_analyst','operations_analyst','finance_viewer','seller_manager')), active boolean not null default false, created_at timestamptz not null default now());
create table sellers(id int primary key, city text not null, category text not null, joined date not null);
create table subscriptions(id serial primary key, seller_id int not null references sellers, price numeric(10,2) not null check (price in (999,1499,5199,21999)), start_date date not null);
create table customers(id int primary key, city text not null);
create table products(id int primary key, seller_id int not null references sellers, price numeric(10,2) not null, stock int not null check (stock>=0), reorder_level int not null);
create table orders(id bigserial primary key, seller_id int not null references sellers, customer_id int not null references customers, order_date date not null,
  status text not null check (status in ('Pending','Delivered','Cancelled')), type text not null check (type in ('Quick','E-commerce')), created_at timestamptz not null default now());
create table order_items(id bigserial primary key, order_id bigint not null references orders on delete cascade, product_id int not null references products, qty int not null check (qty>0), unit_price numeric(10,2) not null);
create table payments(order_id bigint primary key references orders on delete cascade, method text not null, status text not null, amount numeric(12,2) not null);
create table deliveries(order_id bigint primary key references orders on delete cascade, minutes int not null check (minutes>0));
create table service_bookings(id serial primary key, booked_on date not null, city text not null, service text not null, provider_id int not null, value numeric(10,2) not null, status text not null);
create table audit_logs(id bigserial primary key, user_id uuid, action text not null, created_at timestamptz not null default now());
create index on orders(order_date); create index on orders(seller_id); create index on orders(status); create index on order_items(order_id); create index on products(seller_id);

create function new_profile() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,email) values(new.id,new.email); return new; end $$;
create trigger on_user after insert on auth.users for each row execute function new_profile();
insert into profiles(id,email) select id,email from auth.users;
create function my_role() returns text language sql stable security definer set search_path=public as
$$ select role from profiles where id=auth.uid() and active $$;

create function make_orders(n int, today_only boolean) returns void language plpgsql set search_path=public as $$
declare s sellers; k int; o bigint; st text; ty text; m text; total numeric;
begin
  for i in 1..n loop
    k := 1+floor(random()*random()*100)::int;
    select * into s from sellers where id=k;
    st := case when today_only then 'Pending' when random()<0.86 then 'Delivered' when random()<0.6 then 'Cancelled' else 'Pending' end;
    ty := case when random()<0.6 then 'Quick' else 'E-commerce' end;
    m := (array['UPI','UPI','COD','COD','Card','Wallet'])[1+floor(random()*6)::int];
    insert into orders(seller_id,customer_id,order_date,status,type)
      values(s.id, 1+floor(random()*5000)::int, case when today_only then current_date else s.joined+floor(random()*(current_date-s.joined+1))::int end, st, ty) returning id into o;
    insert into order_items(order_id,product_id,qty,unit_price)
      select o,id,1+floor(random()*3)::int,price from products where seller_id=s.id order by random() limit 1+floor(random()*3)::int;
    select sum(qty*unit_price) into total from order_items where order_id=o;
    insert into payments values(o, m, case st when 'Delivered' then 'Success' when 'Pending' then 'Pending'
      else case when m='COD' then 'Not collected' when random()<0.5 then 'Failed' else 'Refunded' end end, total);
    if st='Delivered' then insert into deliveries values(o, case ty when 'Quick' then 12+floor(random()*37)::int else 1440+floor(random()*4320)::int end); end if;
  end loop;
end $$;

-- Live simulation: deliver some pending orders, then add new ones
create function add_demo_orders(n int default 10) returns void language plpgsql security definer set search_path=public as $$
begin
  if coalesce(my_role(),'') not in ('super_admin','admin') then raise exception 'Only an admin can add demo orders'; end if;
  if n is null or n<1 or n>100 then raise exception 'Choose 1 to 100'; end if;
  with d as (update orders set status='Delivered' where id in (select id from orders where status='Pending' order by random() limit n/2) returning id,type),
  p as (update payments set status='Success' where order_id in (select id from d))
  insert into deliveries select id, case type when 'Quick' then 12+floor(random()*37)::int else 1440+floor(random()*4320)::int end from d;
  perform make_orders(n,true);
  insert into audit_logs(user_id,action) values(auth.uid(), 'add_demo_orders '||n);
end $$;

select setseed(0.75);
insert into sellers select i, (array['Deesa','Palanpur','Malgadh','Patan'])[1+floor(random()*4)::int], (array['Grocery','Electronics','Fashion','Home','Tiffin'])[1+floor(random()*5)::int], current_date-floor(random()*360)::int from generate_series(1,100) i;
insert into subscriptions(seller_id,price,start_date) select id, (array[999,999,999,999,1499,1499,5199,5199,21999])[1+floor(random()*9)::int], joined from sellers;
insert into customers select i, (array['Deesa','Palanpur','Malgadh','Patan'])[1+floor(random()*4)::int] from generate_series(1,5000) i;
insert into products select i, 1+(i-1)/5, 40+floor(random()*700)::int, case when random()<0.06 then 0 else 1+floor(random()*120)::int end, 10+floor(random()*16)::int from generate_series(1,500) i;
select make_orders(12000,false);
insert into service_bookings(booked_on,city,service,provider_id,value,status)
  select current_date-floor(random()*360)::int, (array['Deesa','Palanpur','Malgadh','Patan'])[1+floor(random()*4)::int], (array['AC repair','Cleaning','Salon','Plumbing'])[1+floor(random()*4)::int],
  1+floor(random()*40)::int, 200+floor(random()*2300)::int, (array['Completed','Completed','Completed','Confirmed','Pending','Cancelled'])[1+floor(random()*6)::int] from generate_series(1,2000);

create view v_orders with (security_invoker=true) as
  select o.id, o.order_date, o.seller_id, s.city, s.category, o.status, o.type, p.method, p.status as payment, p.amount, d.minutes
  from orders o join sellers s on s.id=o.seller_id join payments p on p.order_id=o.id left join deliveries d on d.order_id=o.id;

create function dashboard_data() returns jsonb language sql stable set search_path=public as $$
select jsonb_build_object(
 'sellers', (select coalesce(jsonb_agg(jsonb_build_object('id','SLR-'||s.id,'city',s.city,'plan',u.price::int,'joined',u.start_date) order by s.id),'[]') from sellers s join subscriptions u on u.seller_id=s.id),
 'orders', (select coalesce(jsonb_agg(jsonb_build_object('id','ORD-'||id,'date',order_date,'sellerId','SLR-'||seller_id,'city',city,'category',category,'status',status,'type',type,'method',method,'payment',payment,'value',amount,'minutes',coalesce(minutes,0)) order by id desc),'[]') from v_orders),
 'products', (select coalesce(jsonb_agg(jsonb_build_object('id','SKU-'||p.id,'sellerId','SLR-'||s.id,'city',s.city,'category',s.category,'stock',p.stock,'reorder',p.reorder_level,'price',p.price) order by p.id),'[]') from products p join sellers s on s.id=p.seller_id),
 'bookings', (select coalesce(jsonb_agg(jsonb_build_object('id','BKG-'||id,'date',booked_on,'city',city,'service',service,'provider','PRV-'||provider_id,'value',value,'status',status) order by id),'[]') from service_bookings))
$$;

do $$ declare t text; begin
  foreach t in array array['sellers','subscriptions','customers','products','orders','order_items','payments','deliveries','service_bookings'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy read_active on %I for select to authenticated using ((select my_role()) is not null)', t);
  end loop;
end $$;
alter table profiles enable row level security;
create policy own_profile on profiles for select to authenticated using (id=auth.uid());
alter table audit_logs enable row level security;
create policy admin_logs on audit_logs for select to authenticated using ((select my_role()) in ('super_admin','admin'));
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;
revoke execute on function make_orders(int,boolean), new_profile() from public, anon, authenticated;
revoke execute on function add_demo_orders(int), dashboard_data() from public, anon;
grant execute on function add_demo_orders(int), dashboard_data(), my_role() to authenticated;
