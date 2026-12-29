-- Workspace buah may be split. Legacy butir remains integral by default.
begin;
alter table public.businesses drop constraint if exists businesses_name_check;
alter table public.businesses add constraint businesses_name_check check (btrim(name) <> '');
alter table public.budgets alter column weekly_limit_rp drop not null;
alter table public.budgets add constraint budget_reminder_requires_limit
 check (weekly_limit_rp is not null or reminder_pct is null);
alter table public.ingredients add column fractional boolean not null default false;
grant update(fractional) on public.ingredients to takita_api;
update public.ingredients i set fractional=true
where i.unit='butir' and exists (
 select 1 from public.agent_workspaces w,
 lateral jsonb_array_elements(w.state->'ingredients') item
 where w.business_id=i.business_id and item->>'db'=i.id::text and item->>'unit'='buah'
);
create or replace function public.takita_check_movement() returns trigger
language plpgsql security invoker set search_path=pg_catalog as $$
declare integral boolean;
begin
 select unit='butir' and not fractional into strict integral from public.ingredients
 where business_id=new.business_id and id=new.ingredient_id;
 if integral and trunc(new.delta)<>new.delta then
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
commit;
