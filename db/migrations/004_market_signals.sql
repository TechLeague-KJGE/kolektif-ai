begin;
create table public.market_signals (
 id uuid primary key default gen_random_uuid(),
 version integer not null default 1 check(version > 0),
 title text not null, ingredient text not null, city text not null,
 category text not null, summary text not null, source text not null,
 evidence text not null default '',
 event_at date not null, published_at date not null, expires_at date not null,
 status text not null default 'pending' check(status in ('pending','verified','rejected')),
 reason text not null default '', reviewer uuid references auth.users(id),
 decided_at timestamptz, source_reviewed boolean not null default false,
 check(status <> 'verified' or (source_reviewed and btrim(evidence) <> '')),
 check((status='pending' and reviewer is null and decided_at is null)
    or (status<>'pending' and reviewer is not null and decided_at is not null and length(btrim(reason))>=3))
);
create index market_active on public.market_signals(ingredient,city,expires_at) where status='verified';
alter table public.market_signals enable row level security;
revoke all on public.market_signals from public,anon,authenticated,takita_api;
grant select,update(status,reason,reviewer,decided_at,version,source_reviewed)
 on public.market_signals to takita_api;
create policy signals_read on public.market_signals for select to takita_api
 using (current_setting('takita.reviewer',true)='yes' or
 (status='verified' and (now() at time zone 'Asia/Jakarta')::date between published_at and expires_at));
create policy signals_review on public.market_signals for update to takita_api
 using (current_setting('takita.reviewer',true)='yes' and status='pending')
 with check (reviewer=auth.uid() and status in ('verified','rejected'));
commit;
