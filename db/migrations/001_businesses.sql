begin;
create table public.businesses (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id),
 name text not null check (length(trim(name)) between 1 and 100),
 created_at timestamptz not null default now()
);
create index businesses_owner on public.businesses(owner_id);
alter table public.businesses enable row level security;
revoke all on public.businesses from public, anon, authenticated;
grant select,insert,update on public.businesses to authenticated;
create policy owner_access on public.businesses for all to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
commit;
