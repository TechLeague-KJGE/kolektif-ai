-- Only in disposable takita_test
begin;
create role takita_local login noinherit password 'takita_local_only';
grant takita_api to takita_local;
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into markets(name,city,timezone) values('Pasar Demo','Bandung','Asia/Jakarta');
insert into markets(name,city,timezone) values
 ('Pasar Johar','Karawang','Asia/Jakarta'),('Pasar Klari','Karawang','Asia/Jakarta');
insert into recipe_templates(name,portions,items)
select menu,20,jsonb_build_array(jsonb_build_object('key',k,'name',n,'commodity_key',k,'category',c,'qty_per_portion',q,'unit',u))
from (values ('Ayam Goreng','ayam','Ayam','Daging',100,'g'),('Sambal','cabai','Cabai','Sayur',20,'g'),('Telur Dadar','telur','Telur','Protein',1,'butir'),('Nasi','beras','Beras','Pokok',100,'g'),('Teh Manis','gula','Gula','Pokok',10,'g'),('Tahu Goreng','minyak','Minyak','Pokok',15,'ml')) v(menu,k,n,c,q,u);
insert into prices(market_id,commodity_key,unit,price_date,unit_price_rp,source)
select id,k,u,(now() at time zone 'Asia/Jakarta')::date+j,r-j*400,'Simulasi lokal' from markets cross join generate_series(-6,0) j
cross join (values ('ayam','kg',38500),('cabai','kg',56000),('telur','butir',2000),('beras','kg',15000),('gula','kg',17000),('minyak','L',20000)) v(k,u,r);
insert into forecasts(market_id,commodity_key,unit,as_of,target_date,estimate_rp,model_version)
select market_id,commodity_key,unit,price_date,price_date+j,unit_price_rp+j*100,'demo' from prices cross join generate_series(1,7) j where price_date=(now() at time zone 'Asia/Jakarta')::date;
commit;
