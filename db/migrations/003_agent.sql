begin;
create table public.agent_workspaces(
 business_id uuid primary key references public.businesses(id) on delete cascade,
 state jsonb not null check(jsonb_typeof(state)='object'),
 updated_at timestamptz not null default now()
);
alter table public.agent_workspaces enable row level security;
revoke all on public.agent_workspaces from public,anon,authenticated;
grant select,insert,update on public.agent_workspaces to takita_api;
create policy owned_workspace on public.agent_workspaces for all to takita_api
using (exists(select 1 from public.businesses b where b.id=business_id and b.owner_id=auth.uid()))
with check (exists(select 1 from public.businesses b where b.id=business_id and b.owner_id=auth.uid()));
commit;
