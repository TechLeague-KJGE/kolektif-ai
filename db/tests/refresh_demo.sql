-- Disposable demo only
begin;
insert into prices(market_id,commodity_key,unit,price_date,unit_price_rp,source)
select id,k,u,(now() at time zone 'Asia/Jakarta')::date+j,r-j*400,'Simulasi lokal' from markets cross join generate_series(-6,0) j
cross join (values ('ayam','kg',38500),('cabai','kg',56000),('telur','butir',2000),('beras','kg',15000),('gula','kg',17000),('minyak','L',20000)) v(k,u,r) where name in ('Pasar Demo','Pasar Johar','Pasar Klari') on conflict do nothing;
insert into forecasts(market_id,commodity_key,unit,as_of,target_date,estimate_rp,model_version)
select market_id,commodity_key,unit,price_date,price_date+j,unit_price_rp+j*100,'demo' from prices cross join generate_series(1,7) j where price_date=(now() at time zone 'Asia/Jakarta')::date on conflict do nothing;
commit;
