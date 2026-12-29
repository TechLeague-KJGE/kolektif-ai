-- Kolektif AI / Takita | 002 sesudah 001_businesses.sql | PostgreSQL 16 + Supabase
-- Jalankan sekali sebagai admin. Tidak memberi membership ke role API.
begin;
set local search_path = pg_catalog, public;
set local lock_timeout = '10s';
create role takita_api nologin noinherit nobypassrls;
grant usage on schema public, auth to takita_api;
grant execute on function auth.uid() to takita_api;

create table public.markets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  city text not null check (btrim(city) <> ''),
  timezone text not null check (btrim(timezone) <> ''),
  unique(city,name),
  unique(city,id)
);

create table public.recipe_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> '') unique,
  portions integer not null check(portions>0),
  items jsonb not null check(jsonb_typeof(items)='array')
);

create table public.prices (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets(id),
  commodity_key text not null check (btrim(commodity_key) <> ''),
  unit text not null check (unit in ('kg','L','butir')),
  price_date date not null,
  unit_price_rp bigint not null check (unit_price_rp >= 0) check(unit_price_rp>0),
  updated_at timestamptz not null default now(),
  source text not null check (btrim(source) <> ''),
  unique(market_id,commodity_key,unit,price_date)
);

create table public.forecasts (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets(id),
  commodity_key text not null check (btrim(commodity_key) <> ''),
  unit text not null check (unit in ('kg','L','butir')),
  as_of date not null,
  target_date date not null check(target_date>as_of),
  estimate_rp bigint not null check (estimate_rp >= 0),
  model_version text not null check (btrim(model_version) <> ''),
  unique(market_id,commodity_key,unit,as_of,target_date,model_version)
);

create table public.profiles (
  id uuid primary key references auth.users(id),
  owner_name text not null check (btrim(owner_name) <> ''),
  nickname text check (btrim(nickname) <> '')
);

-- Nilai sementara hanya untuk usaha lama. Lengkapi lewat onboarding.
alter table public.businesses
 add column business_type text,
 add column city text,
 add column timezone text,
 add column onboarding_step integer not null default 1 check(onboarding_step between 1 and 6),
 add column reference_market_id uuid,
 add constraint business_market_city foreign key(city,reference_market_id) references public.markets(city,id),
 add unique(id,owner_id);
update public.businesses set business_type='Belum diisi', city='Belum diisi', timezone='Asia/Jakarta';
alter table public.businesses
 alter business_type set not null, alter city set not null, alter timezone set not null,
 add check(btrim(city)<>'' and btrim(timezone)<>'' and btrim(business_type)<>''),
 add check(onboarding_step<6 or (business_type<>'Belum diisi' and city<>'Belum diisi'));
drop policy owner_access on public.businesses;

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  weekly_limit_rp bigint not null check (weekly_limit_rp >= 0),
  week_start integer not null check(week_start between 1 and 7),
  reminder_pct integer check(reminder_pct between 1 and 100),
  effective_from date not null,
  unique(business_id,effective_from)
);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  name text not null check (btrim(name) <> ''),
  unit text not null check (unit in ('kg','L','butir')),
  category text not null check (btrim(category) <> '') default 'Lainnya',
  commodity_key text check (btrim(commodity_key) <> ''),
  daily_use numeric(18,3) not null check (daily_use >= 0 and daily_use <> 'NaN'::numeric),
  minimum_qty numeric(18,3) not null check (minimum_qty >= 0 and minimum_qty <> 'NaN'::numeric) default 0,
  version integer not null default 1 check (version >= 1),
  unique(business_id,name,unit),
  unique(business_id,id,unit)
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  name text not null check (btrim(name) <> ''),
  portions integer not null check(portions>0),
  template_id uuid references public.recipe_templates(id),
  version integer not null default 1 check (version >= 1),
  unique(business_id,name)
);

create table public.recipe_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  foreign key (business_id,recipe_id) references public.recipes(business_id,id),
  recipe_id uuid not null,
  foreign key (business_id,ingredient_id) references public.ingredients(business_id,id),
  ingredient_id uuid not null,
  qty_per_portion numeric(18,3) not null check (qty_per_portion >= 0 and qty_per_portion <> 'NaN'::numeric) check(qty_per_portion>0),
  unit text not null check (btrim(unit) <> '') check(unit in ('g','ml','butir')),
  unique(business_id,recipe_id,ingredient_id)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  start_date date not null,
  days integer not null check(days>0),
  status text not null check (btrim(status) <> '') default 'saved' check(status in ('saved','completed')),
  estimated_rp bigint not null check (estimated_rp >= 0),
  available_rp bigint not null check (available_rp >= 0),
  created_at timestamptz not null default now(),
  version integer not null default 1 check (version >= 1),
  market_id uuid references public.markets(id)
);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  foreign key (business_id,plan_id) references public.plans(business_id,id),
  plan_id uuid not null,
  ingredient_id uuid not null,
  name text not null check (btrim(name) <> ''),
  unit text not null check (unit in ('kg','L','butir')),
  stock_qty numeric(18,3) not null check (stock_qty >= 0 and stock_qty <> 'NaN'::numeric),
  daily_use numeric(18,3) not null check (daily_use >= 0 and daily_use <> 'NaN'::numeric),
  qty numeric(18,3) not null check (qty >= 0 and qty <> 'NaN'::numeric) check(qty>0),
  unit_price_rp bigint not null check (unit_price_rp >= 0) check(unit_price_rp>0),
  price_at timestamptz not null,
  foreign key(business_id,ingredient_id,unit) references public.ingredients(business_id,id,unit),
  unique(business_id,plan_id,ingredient_id),
  unique(business_id,id,plan_id)
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  foreign key (business_id,plan_id) references public.plans(business_id,id),
  plan_id uuid not null,
  total_rp bigint not null check (total_rp >= 0),
  purchased_at timestamptz not null default now(),
  market_name text check (btrim(market_name) <> ''),
  actor_id uuid not null default auth.uid() references auth.users(id),
  foreign key(business_id,actor_id) references public.businesses(id,owner_id),
  unique(business_id,plan_id),
  unique(business_id,id,plan_id)
);

-- plan_id tambahan mengikat kedua sisi struk ke satu rencana.
create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  plan_id uuid not null,
  purchase_id uuid not null,
  plan_item_id uuid not null,
  qty numeric(18,3) not null check (qty >= 0 and qty <> 'NaN'::numeric) check(qty>0),
  unit_price_rp bigint not null check (unit_price_rp >= 0),
  category text not null check (btrim(category) <> ''),
  stock_before numeric(18,3) not null check (stock_before >= 0 and stock_before <> 'NaN'::numeric),
  stock_after numeric(18,3) not null check (stock_after >= 0 and stock_after <> 'NaN'::numeric),
  check(stock_after=stock_before+qty),
  unique(business_id,plan_item_id),
  foreign key(business_id,purchase_id,plan_id) references public.purchases(business_id,id,plan_id),
  foreign key(business_id,plan_item_id,plan_id) references public.plan_items(business_id,id,plan_id)
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  foreign key (business_id,ingredient_id) references public.ingredients(business_id,id),
  ingredient_id uuid not null,
  delta numeric(18,3) not null check(delta<>0 and delta<>'NaN'::numeric),
  kind text not null check (btrim(kind) <> '') check(kind in ('initial','correction','purchase')),
  foreign key (business_id,purchase_item_id) references public.purchase_items(business_id,id),
  purchase_item_id uuid,
  at timestamptz not null default now(),
  actor_id uuid not null default auth.uid() references auth.users(id),
  foreign key(business_id,actor_id) references public.businesses(id,owner_id),
  unique(business_id,purchase_item_id),
  check((kind='purchase')=(purchase_item_id is not null)),
  check(kind='correction' or delta>0)
);

create table public.request_keys (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  actor_id uuid not null default auth.uid() references auth.users(id),
  foreign key(business_id,actor_id) references public.businesses(id,owner_id),
  operation text not null check (btrim(operation) <> ''),
  key text not null check (btrim(key) <> ''),
  body_hash text not null check (btrim(body_hash) <> ''),
  http_status integer not null check(http_status between 100 and 599),
  response jsonb not null,
  created_at timestamptz not null default now(),
  unique(business_id,actor_id,operation,key)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  user_id uuid not null default auth.uid() references auth.users(id),
  foreign key(business_id,user_id) references public.businesses(id,owner_id),
  title text not null check (btrim(title) <> ''),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  foreign key (business_id,conversation_id) references public.conversations(business_id,id),
  conversation_id uuid not null,
  role text not null check (btrim(role) <> '') check(role in ('user','assistant')),
  content text not null check (btrim(content) <> ''),
  card jsonb,
  status text not null check (btrim(status) <> ''),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  unique (business_id,id),
  user_id uuid not null default auth.uid() references auth.users(id),
  foreign key(business_id,user_id) references public.businesses(id,owner_id),
  kind text not null check (btrim(kind) <> ''),
  event_key text not null check (btrim(event_key) <> ''),
  title text not null check (btrim(title) <> ''),
  body text not null check (btrim(body) <> ''),
  target jsonb not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique(business_id,user_id,event_key)
);


create index business_market on public.businesses(city,reference_market_id);
create index recipes_template on public.recipes(template_id);
create index recipe_ingredient on public.recipe_items(business_id,ingredient_id);
create index plans_status on public.plans(business_id,status,start_date desc);
create index plans_market on public.plans(market_id);
create index plan_ingredient on public.plan_items(business_id,ingredient_id);
create index receipts_time on public.purchases(business_id,purchased_at desc);
create index receipt_lines on public.purchase_items(business_id,purchase_id);
create index movements_time on public.stock_movements(business_id,ingredient_id,at desc);
create unique index initial_once on public.stock_movements(business_id,ingredient_id) where kind='initial';
create index chat_recent on public.conversations(user_id,updated_at desc);
create index chat_thread on public.messages(business_id,conversation_id,created_at,id);
create index unread on public.notifications(user_id,created_at desc) where read_at is null;
create index notifications_recent on public.notifications(business_id,user_id,created_at desc);
create index keys_age on public.request_keys(created_at);

-- Validasi tambahan untuk mutasi. Penulis harus mengunci bahan sebelum menghitung saldo.
create function public.takita_check_movement() returns trigger
language plpgsql security invoker set search_path=pg_catalog as $$
declare u text;
begin
 select unit into strict u from public.ingredients
 where business_id=new.business_id and id=new.ingredient_id;
 if u='butir' and trunc(new.delta)<>new.delta then
   raise exception 'Stok butir harus bulat' using errcode='23514';
 end if;
 if new.kind='purchase' and not exists(
   select 1 from public.purchase_items x join public.plan_items p
   on p.business_id=x.business_id and p.id=x.plan_item_id
   where x.business_id=new.business_id and x.id=new.purchase_item_id
   and p.ingredient_id=new.ingredient_id and x.qty=new.delta
 ) then raise exception 'Mutasi tidak cocok dengan struk' using errcode='23514';
 end if;
 return new;
end $$;
revoke all on function public.takita_check_movement() from public,anon,authenticated;
create trigger check_movement before insert or update on public.stock_movements
for each row execute function public.takita_check_movement();

-- authenticated membaca lewat JWT. Penulisan melalui transaksi backend terverifikasi.
-- request_keys hanya untuk backend. Katalog diisi oleh admin.
grant usage on schema public to authenticated;

alter table public.markets enable row level security;
revoke all on public.markets from public, anon, authenticated, takita_api;
grant select on public.markets to authenticated, takita_api;
create policy catalog_read on public.markets for select to authenticated, takita_api using (true);

alter table public.recipe_templates enable row level security;
revoke all on public.recipe_templates from public, anon, authenticated, takita_api;
grant select on public.recipe_templates to authenticated, takita_api;
create policy catalog_read on public.recipe_templates for select to authenticated, takita_api using (true);

alter table public.prices enable row level security;
revoke all on public.prices from public, anon, authenticated, takita_api;
grant select on public.prices to authenticated, takita_api;
create policy catalog_read on public.prices for select to authenticated, takita_api using (true);

alter table public.forecasts enable row level security;
revoke all on public.forecasts from public, anon, authenticated, takita_api;
grant select on public.forecasts to authenticated, takita_api;
create policy catalog_read on public.forecasts for select to authenticated, takita_api using (true);

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated, takita_api;
grant select on public.profiles to authenticated, takita_api;
grant insert, update on public.profiles to takita_api;
create policy owner_read on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy api_owner on public.profiles for all to takita_api
 using (id = (select auth.uid()))
 with check (id = (select auth.uid()));

alter table public.businesses enable row level security;
revoke all on public.businesses from public, anon, authenticated, takita_api;
grant select on public.businesses to authenticated, takita_api;
grant insert, update(name,business_type,city,timezone,onboarding_step,reference_market_id) on public.businesses to takita_api;
create policy owner_read on public.businesses for select to authenticated using (owner_id = (select auth.uid()));
create policy api_owner on public.businesses for all to takita_api
 using (owner_id = (select auth.uid()))
 with check (owner_id = (select auth.uid()));

alter table public.budgets enable row level security;
revoke all on public.budgets from public, anon, authenticated, takita_api;
grant select on public.budgets to authenticated, takita_api;
grant insert, update on public.budgets to takita_api;
create policy owner_read on public.budgets for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.budgets for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.ingredients enable row level security;
revoke all on public.ingredients from public, anon, authenticated, takita_api;
grant select on public.ingredients to authenticated, takita_api;
grant insert, update(name,category,commodity_key,daily_use,minimum_qty,version) on public.ingredients to takita_api;
create policy owner_read on public.ingredients for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.ingredients for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.recipes enable row level security;
revoke all on public.recipes from public, anon, authenticated, takita_api;
grant select on public.recipes to authenticated, takita_api;
grant insert, update on public.recipes to takita_api;
create policy owner_read on public.recipes for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.recipes for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.recipe_items enable row level security;
revoke all on public.recipe_items from public, anon, authenticated, takita_api;
grant select on public.recipe_items to authenticated, takita_api;
grant insert, update, delete on public.recipe_items to takita_api;
create policy owner_read on public.recipe_items for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.recipe_items for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.plans enable row level security;
revoke all on public.plans from public, anon, authenticated, takita_api;
grant select on public.plans to authenticated, takita_api;
grant insert, update(status,version) on public.plans to takita_api;
create policy owner_read on public.plans for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.plans for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.plan_items enable row level security;
revoke all on public.plan_items from public, anon, authenticated, takita_api;
grant select on public.plan_items to authenticated, takita_api;
grant insert on public.plan_items to takita_api;
create policy owner_read on public.plan_items for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.plan_items for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.purchases enable row level security;
revoke all on public.purchases from public, anon, authenticated, takita_api;
grant select on public.purchases to authenticated, takita_api;
grant insert on public.purchases to takita_api;
create policy owner_read on public.purchases for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()));
create policy api_owner on public.purchases for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()));

alter table public.purchase_items enable row level security;
revoke all on public.purchase_items from public, anon, authenticated, takita_api;
grant select on public.purchase_items to authenticated, takita_api;
grant insert on public.purchase_items to takita_api;
create policy owner_read on public.purchase_items for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.purchase_items for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.stock_movements enable row level security;
revoke all on public.stock_movements from public, anon, authenticated, takita_api;
grant select on public.stock_movements to authenticated, takita_api;
grant insert on public.stock_movements to takita_api;
create policy owner_read on public.stock_movements for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()));
create policy api_owner on public.stock_movements for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()));

alter table public.request_keys enable row level security;
revoke all on public.request_keys from public, anon, authenticated, takita_api;
grant select on public.request_keys to takita_api;
grant insert on public.request_keys to takita_api;
create policy api_owner on public.request_keys for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and actor_id = (select auth.uid()));

alter table public.conversations enable row level security;
revoke all on public.conversations from public, anon, authenticated, takita_api;
grant select on public.conversations to authenticated, takita_api;
grant insert, update on public.conversations to takita_api;
create policy owner_read on public.conversations for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()));
create policy api_owner on public.conversations for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()));

alter table public.messages enable row level security;
revoke all on public.messages from public, anon, authenticated, takita_api;
grant select on public.messages to authenticated, takita_api;
grant insert, update on public.messages to takita_api;
create policy owner_read on public.messages for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));
create policy api_owner on public.messages for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())));

alter table public.notifications enable row level security;
revoke all on public.notifications from public, anon, authenticated, takita_api;
grant select on public.notifications to authenticated, takita_api;
grant insert, update(read_at) on public.notifications to takita_api;
create policy owner_read on public.notifications for select to authenticated using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()));
create policy api_owner on public.notifications for all to takita_api
 using (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()))
 with check (business_id in (select b.id from public.businesses b where b.owner_id = (select auth.uid())) and user_id = (select auth.uid()));

notify pgrst, 'reload schema';
commit;
