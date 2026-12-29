-- Run as trusted catalog administrator after loading the daily prices.
insert into public.notifications(business_id,user_id,kind,event_key,title,body,target)
select b.id,b.owner_id,'price','price:'||i.id||':'||p.price_date,'Perubahan harga',
 i.name||' Rp'||y.unit_price_rp||' menjadi Rp'||p.unit_price_rp,
 jsonb_build_object('screen','prices','ingredient_id',i.id)
from public.businesses b
join public.ingredients i on i.business_id=b.id
join public.prices p on p.market_id=b.reference_market_id and p.commodity_key=i.commodity_key
 and p.unit=i.unit and p.price_date=(now() at time zone b.timezone)::date
join public.prices y on y.market_id=p.market_id and y.commodity_key=p.commodity_key and y.unit=p.unit
 and y.price_date=p.price_date-1
where y.unit_price_rp<>p.unit_price_rp
on conflict(business_id,user_id,event_key) do nothing;
