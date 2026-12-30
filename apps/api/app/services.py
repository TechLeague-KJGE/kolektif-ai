from datetime import timedelta
from decimal import ROUND_CEILING, Decimal

from .core import digest, require


def market(s, city):
    m = s.sql(
        "select id,timezone from markets where city=%s order by name limit 1",
        city,
    ).fetchone()
    return dict(
        reference_market_id=m["id"] if m else None,
        timezone=m["timezone"] if m else "Asia/Jakarta",
    )


def version(row, n):
    require(row["version"] == n, "Versi telah berubah", 409)


def stocks(s, days=3, id=None):
    rows = s.rows(
        """select i.*,coalesce(sum(m.delta),0) current_qty from ingredients i left join stock_movements m
 on (i.business_id,i.id)=(m.business_id,m.ingredient_id) where i.business_id=%s and (%s::uuid is null or i.id=%s)
 group by i.id order by i.id""",
        s.b,
        id,
        id,
    )
    require(not id or rows, "Bahan tidak ditemukan", 404)
    for x in rows:
        q, d = x["current_qty"], x["daily_use"]
        shortage = max(0, d * days - q)
        x.update(
            days_left=q / d if d else None,
            shortage=shortage,
            status="low" if shortage or q < x["minimum_qty"] else "ok",
        )
    return dict(items=rows, low_count=sum(x["status"] == "low" for x in rows))


def lock(s, i):
    return s.one(
        "select * from ingredients where business_id=%s and id=%s for update", s.b, i
    )


def whole(unit, q):
    require(unit != "butir" or int(q) == q, "Jumlah butir harus bulat")


def change(s, i, p):
    a = lock(s, i)
    version(a, p.version)
    if not a["fractional"]:
        whole(a["unit"], p.current_qty)
    old = stocks(s, id=i)["items"][0]
    delta = p.current_qty - old["current_qty"]
    if delta:
        first = not s.sql(
            "select 1 from stock_movements where business_id=%s and ingredient_id=%s",
            s.b,
            i,
        ).fetchone()
        s.insert(
            "stock_movements",
            ingredient_id=i,
            delta=delta,
            kind="initial" if first else "correction",
        )
    s.sql(
        "update ingredients set daily_use=%s,minimum_qty=coalesce(%s,minimum_qty),version=version+1 where id=%s",
        p.daily_use,
        p.minimum_qty,
        i,
    )
    return low(s, i)


def low(s, i):
    x = stocks(s, id=i)["items"][0]
    if x["status"] == "low":
        s.event(
            "stock",
            f"stock:{i}:{x['version']}",
            "Stok menipis",
            x["name"],
            {"ingredient_id": i},
        )
    return x


def recipe(s, id):
    r = s.one("select * from recipes where business_id=%s and id=%s", s.b, id)
    r["items"] = s.rows(
        "select x.*,i.name,x.qty_per_portion*%s as total_qty from recipe_items x join ingredients i on i.id=x.ingredient_id where x.business_id=%s and x.recipe_id=%s order by i.name",
        r["portions"],
        s.b,
        id,
    )
    return r


def save_recipe(s, p, id=None):
    if id:
        old = recipe(s, id)
        version(old, p.version)
        tid = p.template_id or old["template_id"]
        s.sql(
            "update recipes set name=%s,portions=%s,template_id=%s,version=version+1 where id=%s",
            p.name,
            p.portions,
            tid,
            id,
        )
        s.sql("delete from recipe_items where recipe_id=%s", id)
    else:
        tid = p.template_id
        id = s.insert("recipes", name=p.name, portions=p.portions, template_id=tid)[
            "id"
        ]
    catalog = (
        s.one("select items from recipe_templates where id=%s", tid)["items"]
        if tid
        else []
    )
    created = []
    for item in p.items:
        unit = {"g": "kg", "ml": "L", "butir": "butir"}[item.unit]
        i = item.ingredient_id
        if i is None:
            t = next(
                (v for v in catalog if item.key and v.get("key") == item.key), None
            )
            require(
                t and t.get("unit") == item.unit, "Kunci templat atau unit tidak cocok"
            )
            found = s.sql(
                "select id from ingredients where business_id=%s and name=%s and unit=%s",
                s.b,
                t["name"],
                unit,
            ).fetchone()
            if found:
                i = found["id"]
            else:
                i = s.insert(
                    "ingredients",
                    name=t["name"],
                    unit=unit,
                    daily_use=0,
                    commodity_key=t.get("commodity_key"),
                    category=t.get("category", "Lainnya"),
                )["id"]
                created.append(i)
        require(lock(s, i)["unit"] == unit, "Satuan tidak sesuai")
        s.insert(
            "recipe_items",
            recipe_id=id,
            ingredient_id=i,
            qty_per_portion=item.qty_per_portion,
            unit=item.unit,
        )
    s.step(4)
    return dict(**recipe(s, id), created_ingredient_ids=created)


def budget(s, at=None):
    at = at or s.today()
    b = s.sql(
        "select * from budgets where business_id=%s and effective_from<=%s order by effective_from desc limit 1",
        s.b,
        at,
    ).fetchone()
    if not b:
        b = dict(
            weekly_limit_rp=None, week_start=1, reminder_pct=None, effective_from=None
        )
    start = at - timedelta(days=(at.isoweekday() - b["week_start"]) % 7)
    end = start + timedelta(days=6)
    spent = int(
        s.one(
            "select coalesce(sum(total_rp),0) n from purchases where business_id=%s and (purchased_at at time zone %s)::date between %s and %s",
            s.b,
            s.biz["timezone"],
            start,
            end,
        )["n"]
    )
    return dict(
        **b,
        spent_rp=spent,
        available_rp=b["weekly_limit_rp"] - spent if b["weekly_limit_rp"] is not None else None,
        period={"from": start, "to": end},
    )


def prices(s, day=None):
    day = day or s.today()
    return s.rows(
        """select i.id ingredient_id,i.name,i.unit,m.name market_name,p.price_date,p.unit_price_rp,p.source,p.updated_at,
 p.unit_price_rp-y.unit_price_rp delta_rp,round((p.unit_price_rp-y.unit_price_rp)*100.0/y.unit_price_rp,2) delta_pct,
 p.id is not null available from ingredients i
 left join markets m on m.id=%s
 left join prices p on (p.market_id,p.unit,p.commodity_key,p.price_date)=(m.id,i.unit,i.commodity_key,%s)
 left join prices y on (y.market_id,y.unit,y.commodity_key,y.price_date)=(m.id,i.unit,i.commodity_key,%s)
 where i.business_id=%s order by i.id""",
        s.biz["reference_market_id"],
        day,
        day - timedelta(days=1),
        s.b,
    )


def trend(s, i, day=None):
    day = day or s.today()
    x = s.one("select * from ingredients where business_id=%s and id=%s", s.b, i)
    args = (s.biz["reference_market_id"], x["commodity_key"], x["unit"], day)
    hist = s.rows(
        "select price_date,unit_price_rp,updated_at,source from prices where market_id=%s and commodity_key=%s and unit=%s and price_date<=%s order by price_date desc limit 30",
        *args,
    )
    points = s.rows(
        """with series as (select * from forecasts where market_id=%s and commodity_key=%s and unit=%s and as_of=%s and target_date between as_of+1 and as_of+7)
 select target_date,estimate_rp,model_version from series where model_version=(select model_version from series group by model_version order by count(*) desc,model_version desc limit 1) order by target_date""",
        *args,
    )
    return dict(
        ingredient_id=i,
        as_of=day,
        market_name=s.one(
            "select (select name from markets where id=%s) as name", args[0]
        )["name"],
        history=hist[::-1],
        forecasts=points,
        updated_at=hist[0]["updated_at"] if hist else None,
        available=bool(hist and hist[0]["price_date"] == day),
        forecast_available=len(points) == 7,
    )


def cost(q, r):
    return int((Decimal(q) * r).to_integral_value(rounding=ROUND_CEILING))


def preview(s, start, days):
    b = budget(s, start)
    a = b["available_rp"]
    rows = stocks(s, days)["items"]
    lookup = {v["ingredient_id"]: v for v in prices(s)}
    lines = []
    for x in rows:
        if not x["shortage"]:
            continue
        h = lookup[x["id"]]
        q = x["shortage"]
        if x["unit"] == "butir" and not x["fractional"]:
            q = q.to_integral_value(rounding=ROUND_CEILING)
        lines.append(
            dict(
                ingredient_id=x["id"],
                name=x["name"],
                unit=x["unit"],
                stock_qty=x["current_qty"],
                daily_use=x["daily_use"],
                qty=q,
                unit_price_rp=h["unit_price_rp"],
                price_at=h["updated_at"],
                subtotal_rp=cost(q, h["unit_price_rp"]) if h["available"] else None,
            )
        )
    total = (
        sum(v["subtotal_rp"] for v in lines)
        if all(v["subtotal_rp"] is not None for v in lines)
        else None
    )
    data = dict(
        start_date=start,
        days=days,
        items=lines,
        total_rp=total,
        available_rp=a,
        remaining_rp=a - total if a is not None and total is not None else None,
        percentage=round(total * 100 / a, 2) if a is not None and a > 0 and total is not None else None,
    )
    data["preview_token"] = f"{start}:{days}:" + digest(
        [s.b, s.biz["reference_market_id"], data, rows, b]
    )
    return data


def plan(s, id):
    p = s.one(
        "select p.*,r.id purchase_id,m.name market_name from plans p left join purchases r on r.plan_id=p.id left join markets m on p.market_id=m.id where p.business_id=%s and p.id=%s",
        s.b,
        id,
    )
    p["items"] = s.rows(
        "select *,ceil(qty*unit_price_rp) subtotal_rp from plan_items where business_id=%s and plan_id=%s order by ingredient_id",
        s.b,
        id,
    )
    return p


def purchase(s, id, p, shipping=0, received_at=None, supplier=None):
    row = s.one(
        "select * from plans where business_id=%s and id=%s for update", s.b, id
    )
    version(row, p.version)
    require(row["status"] == "saved", "Rencana sudah selesai", 409)
    data = plan(s, id)
    byid = {v.plan_item_id: v for v in p.items}
    require(
        len(byid) == len(p.items) and set(byid) == {x["id"] for x in data["items"]},
        "Sertakan tiap baris tepat sekali",
    )
    total = shipping + sum(cost(v.qty, v.unit_price_rp) for v in p.items)
    for x in data["items"]:
        lock(s, x["ingredient_id"])
    rid = s.insert(
        "purchases",
        plan_id=id,
        total_rp=total,
        market_name=supplier or data["market_name"],
        **({"purchased_at": received_at} if received_at else {}),
    )["id"]
    changes = []
    for x in data["items"]:
        v = byid[x["id"]]
        i = x["ingredient_id"]
        a = stocks(s, id=i)["items"][0]
        if not a["fractional"]:
            whole(x["unit"], v.qty)
        before = a["current_qty"]
        line = s.insert(
            "purchase_items",
            purchase_id=rid,
            plan_id=id,
            **v.model_dump(),
            category=a["category"],
            stock_before=before,
            stock_after=before + v.qty,
        )
        s.insert(
            "stock_movements",
            ingredient_id=i,
            delta=v.qty,
            kind="purchase",
            purchase_item_id=line["id"],
        )
        s.sql("update ingredients set version=version+1 where id=%s", i)
        changes.append(dict(ingredient_id=i, **line))
        low(s, i)
    s.sql("update plans set status='completed',version=version+1 where id=%s", id)
    s.event(
        "purchase", str(rid), "Belanja tercatat", f"Rp{total}", {"purchase_id": rid}
    )
    b = budget(s)
    if (
        b["reminder_pct"]
        and b["spent_rp"] * 100 >= b["weekly_limit_rp"] * b["reminder_pct"]
    ):
        s.event(
            "budget",
            "budget:" + str(b["period"]["from"]),
            "Ambang anggaran tercapai",
            f"Terpakai Rp{b['spent_rp']}",
            {"screen": "budget"},
        )
    return dict(purchase_id=rid, status="completed", total_rp=total, items=changes)
