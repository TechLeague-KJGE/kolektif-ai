-- Hanya untuk database lokal dengan local_auth.sql
begin;
do $$
begin
 if (select count(*) from pg_tables where schemaname='public' and rowsecurity)<>20 then raise exception 'Jumlah tabel RLS salah'; end if;
 if exists(select from pg_tables where schemaname='public' and has_table_privilege('anon',format('%I.%I',schemaname,tablename),'SELECT')) then raise exception 'anon'; end if;
end $$;
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into markets(name,city,timezone) values('Pasar','Bandung','Asia/Jakarta');
set local role takita_api;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
insert into businesses(id,name,business_type,city,timezone) values('00000000-0000-4000-8000-000000000012','B','Kuliner','Bandung','Asia/Jakarta');
insert into budgets(business_id,weekly_limit_rp,week_start,effective_from) select id,500000,1,current_date from businesses;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$
declare
 b uuid; c uuid; i uuid; p uuid; q uuid; l uuid; r uuid; x uuid;
begin
 if exists(select from budgets) then raise exception 'budget bocor'; end if;
 begin
 insert into budgets(business_id,weekly_limit_rp,week_start,effective_from) values('00000000-0000-4000-8000-000000000012',1,1,current_date);
 raise exception 'RLS insert gagal';
 exception when insufficient_privilege then null; end;
 insert into businesses(name,business_type,city,timezone) values('A','Kuliner','Bandung','Asia/Jakarta') returning id into b;
 insert into businesses(name,business_type,city,timezone) values('C','Kuliner','Bandung','Asia/Jakarta') returning id into c;
 insert into ingredients(business_id,name,unit,daily_use) values(b,'Ayam','kg',1.5) returning id into i;
 begin
 insert into stock_movements(business_id,ingredient_id,delta,kind) values(c,i,2,'initial');
 raise exception 'FK usaha gagal';
 exception when foreign_key_violation or no_data_found then null; end;
 insert into stock_movements(business_id,ingredient_id,delta,kind) values(b,i,2,'initial');
 insert into plans(business_id,start_date,days,estimated_rp,available_rp) values(b,current_date,3,96250,700000) returning id into p;
 insert into plans(business_id,start_date,days,estimated_rp,available_rp) values(b,current_date,3,96250,700000) returning id into q;
 insert into plan_items(business_id,plan_id,ingredient_id,name,unit,stock_qty,daily_use,qty,unit_price_rp,price_at)
 values(b,p,i,'Ayam','kg',2,1.5,2.5,38500,now()) returning id into l;
 insert into purchases(business_id,plan_id,total_rp) values(b,p,96250) returning id into r;
 begin
 insert into purchase_items(business_id,plan_id,purchase_id,plan_item_id,qty,unit_price_rp,category,stock_before,stock_after)
 values(b,q,r,l,2.5,38500,'Daging',2,4.5);
 raise exception 'FK rencana gagal';
 exception when foreign_key_violation then null; end;
 insert into purchase_items(business_id,plan_id,purchase_id,plan_item_id,qty,unit_price_rp,category,stock_before,stock_after)
 values(b,p,r,l,2.5,38500,'Daging',2,4.5) returning id into x;
 insert into stock_movements(business_id,ingredient_id,delta,kind,purchase_item_id) values(b,i,2.5,'purchase',x);
 begin
 insert into stock_movements(business_id,ingredient_id,delta,kind,purchase_item_id) values(b,i,2.5,'purchase',x);
 raise exception 'Mutasi ganda';
 exception when unique_violation then null; end;
 update plans set status='completed',version=version+1 where id=p;
 if (select sum(delta) from stock_movements)<>4.5 then raise exception 'saldo'; end if;
end $$;
set local role authenticated;
do $$
begin
 if (select count(*) from businesses)<>2 or (select count(*) from markets)<>1 then raise exception 'RLS read gagal'; end if;
 begin
 insert into markets(name,city,timezone) values('Tes','Tes','UTC');
 raise exception 'Katalog dapat ditulis';
 exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$
begin
 if exists(select from stock_movements) or (select count(*) from businesses)<>1 then raise exception 'Data bocor'; end if;
end $$;
rollback;
select 'PASS' as hasil;
