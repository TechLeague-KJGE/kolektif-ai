from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from uuid import uuid4
from typing import Literal
from fastapi import APIRouter, Body
from psycopg.types.json import Jsonb
from .core import DB, Key, Biz, require, digest
from . import contracts as c, services as f, models as m
from .planner import build, finish, get, unique, cost
from .gemini import generate

router = APIRouter(prefix="/v1/businesses/{business_id}", tags=["Taki"])
units = {"kg": "kg", "L": "liter", "butir": "buah"}
keys = {"chicken": "ayam", "rice": "beras", "chili": "cabai"}


def snapshot(s):
    row = s.sql(
        "select state from agent_workspaces where business_id=%s", s.b
    ).fetchone()
    w = (
        row["state"]
        if row
        else dict(
            revision=1,
            **{
                k: []
                for k in "ingredients recipes orders quotes plans receipts runs movements readNotifications".split()
            },
        )
    )
    b = f.budget(s)
    market = s.one(
        "select (select name from markets where id=%s) as name",
        s.biz["reference_market_id"],
    )["name"]
    w["profile"] = dict(
        id=str(s.b),
        name=s.biz["name"],
        kind=s.biz["business_type"],
        city=s.biz["city"],
        timezone=s.biz["timezone"],
        market=market or w.get("profile", {}).get("market") or "Belum tersedia",
        budget=b["weekly_limit_rp"] if b["effective_from"] else None,
    )
    w["spent"] = b["spent_rp"]
    for x in f.stocks(s)["items"]:
        id = str(x["id"])
        i = next((i for i in w["ingredients"] if i["db"] == id), None)
        if not i:
            i = dict(
                id=id, db=id, reserve=0, capacity=100000, shelfDays=365, alerts=True
            )
            w["ingredients"].append(i)
        i.update(
            stock=float(x["current_qty"]),
            daily=float(x["daily_use"]),
            name=x["name"],
            minimum=float(x["minimum_qty"]),
            unit=units[x["unit"]],
            commodity=x["commodity_key"],
        )
    aliases = {x.get("db", x["id"]): x["id"] for x in w["recipes"]}
    w["recipes"] = []
    for r in s.rows(
        "select id,name,version,portions from recipes where business_id=%s order by id", s.b
    ):
        id = str(r["id"])

        lines = [
            dict(
                ingredientId=next(
                    i["id"]
                    for i in w["ingredients"]
                    if i["db"] == str(l["ingredient_id"])
                ),
                quantity=float(l["qty_per_portion"])
                / (1 if l["unit"] == "butir" else 1000),
            )
            for l in s.rows(
                "select * from recipe_items where business_id=%s and recipe_id=%s",
                s.b,
                r["id"],
            )
        ]
        if lines:
            w["recipes"].append(
                dict(
                    id=aliases.get(id, id),
                    db=id,
                    version=r["version"],
                    portions=r["portions"],
                    name=r["name"],
                    lines=lines,
                )
            )
    return w


def funds(w):
    b = w["profile"]["budget"]
    if b is None:
        return None
    return (
        b
        - w["spent"]
        - sum(
            cost(
                [
                    dict(
                        quantity=round(l["quantity"] - l["received"], 3),
                        price=l["price"],
                    )
                    for l in p["lines"]
                ],
                p["shipping"] if p["status"] == "approved" else 0,
            )
            for p in w["plans"]
            if p["status"] in ("partial", "approved")
        )
    )


def move(w, i, delta, kind, reason, now, rid=None):
    before = i["stock"]
    after = round(before + delta, 3)
    require(0 <= after <= i["capacity"], "Stok di luar kapasitas")
    i["stock"] = after
    w["movements"].insert(
        0,
        dict(
            id=str(uuid4()),
            ingredientId=i["id"],
            name=i["name"],
            unit=i["unit"],
            kind=kind,
            quantity=delta,
            before=before,
            after=after,
            reason=reason,
            time=now,
            receiptId=rid,
        ),
    )


def put(rows, obj):
    rows[:] = [obj] + [x for x in rows if x["id"] != obj["id"]]


def receive(s, w, d, zone):
    p = get(w["plans"], d["planId"])
    require(
        p["status"] in ["approved", "partial"],
        "Rencana belum disetujui atau sudah selesai",
        409,
    )
    unique(d["lines"])
    lines = []
    stamp = datetime.fromisoformat(d["time"]).replace(tzinfo=zone)
    require(stamp <= datetime.now(zone), "Tanggal penerimaan di masa depan")
    for line in d["lines"]:
        l = next(
            (l for l in p["lines"] if l["ingredientId"] == line["ingredientId"]), None
        )
        require(
            l and round(l["received"] + line["quantity"], 3) <= l["quantity"],
            "Jumlah tidak sesuai",
        )
        if not line["quantity"]:
            continue
        i = get(w["ingredients"], line["ingredientId"])
        lines.append(dict(**line, name=i["name"], unit=i["unit"], marketPrice=None))
        l["received"] = round(l["received"] + line["quantity"], 3)
    require(lines, "Tidak ada penerimaan")
    total = cost(lines, d["shipping"])
    # Each partial delivery has its own immutable ledger plan and purchase.
    ledger = s.insert(
        "plans",
        start_date=p["start"],
        days=p["days"],
        estimated_rp=total,
        available_rp=max(0, funds(w) or 0),
        market_id=s.biz["reference_market_id"],
    )
    items = []
    for l in lines:
        i = get(w["ingredients"], l["ingredientId"])
        enable_fractional(s, i)
        item = s.insert(
            "plan_items",
            plan_id=ledger["id"],
            ingredient_id=i["db"],
            name=i["name"],
            unit={v: k for k, v in units.items()}[i["unit"]],
            stock_qty=i["stock"],
            daily_use=i["daily"],
            qty=l["quantity"],
            unit_price_rp=l["price"],
            price_at=stamp,
        )
        items.append(
            m.Line(plan_item_id=item["id"], qty=l["quantity"], unit_price_rp=l["price"])
        )
        move(w, i, l["quantity"], "receipt", p["supplier"], d["time"], d["id"])
    purchase = f.purchase(
        s,
        ledger["id"],
        m.Receipt(version=1, items=items),
        d["shipping"],
        stamp,
        p["supplier"],
    )
    w["receipts"].insert(
        0,
        dict(
            id=d["id"],
            planId=p["id"],
            time=d["time"],
            supplier=p["supplier"],
            shipping=d["shipping"],
            total=total,
            lines=lines,
            purchaseId=str(purchase["purchase_id"]),
            fingerprint=digest(d),
        ),
    )
    p["status"] = (
        "completed"
        if all(l["received"] == l["quantity"] for l in p["lines"])
        else "partial"
    )


@router.get("/workspace")
def workspace(s: Biz):
    return snapshot(s)


@router.get("/agent/runs")
def activity(s: Biz):
    return snapshot(s)["runs"]


@router.get("/agent/runs/{run_id}")
def activity_detail(s: Biz, run_id: str):
    return get(activity(s), run_id)


def enable_fractional(s, ingredient):
    if ingredient["unit"] == "buah":
        s.sql("update ingredients set fractional=true where business_id=%s and id=%s and not fractional",
              s.b, ingredient["db"])


def form_defaults(now):
    # Local wall times for HTML date and datetime-local inputs.
    tomorrow = now.date() + timedelta(days=1)
    return dict(
        start=tomorrow.isoformat(),
        arrival=f"{tomorrow}T07:00",
        readyAt=f"{tomorrow}T12:00",
        validUntil=f"{tomorrow}T23:59",
        time=now.replace(tzinfo=None).isoformat(timespec="minutes"),
    )


@router.get("/workspace/defaults")
def defaults(s: Biz):
    return form_defaults(datetime.now(ZoneInfo(s.biz["timezone"])))


@router.post("/workspace/commands")
def command(s: Biz, p: c.Command = Body(discriminator="type")):
    w = snapshot(s)
    apply_command(s, w, p)
    save_workspace(s, w)
    return snapshot(s)


def apply_command(s, w, p, *, portions=None):
    zone = ZoneInfo(w["profile"]["timezone"])
    now = datetime.now(zone).replace(tzinfo=None).isoformat(timespec="seconds")
    d = p.model_dump(mode="json")
    t = p.type
    id = d.get("id")
    for obj in [d, d.get("quote", {}), d.get("input", {}), d.get("order", {})]:
        for field in ["time", "arrival", "validUntil", "readyAt"]:
            if obj.get(field):
                dt = datetime.fromisoformat(obj[field])
                if dt.tzinfo:
                    dt = dt.astimezone(zone).replace(tzinfo=None)
                obj[field] = dt.isoformat(timespec="seconds")
    if t == "profile":
        a = d["profile"]
        require(a["id"] == str(s.b))
        # A free-text market can precede its first catalog entry.
        w["profile"]["market"] = a["market"]
        market = s.one(
            "select (select id from markets where city=%s and name=%s) as id",
            a["city"], a["market"],
        )["id"]
        s.biz = s.one(
            "update businesses set name=%s,business_type=%s,city=%s,timezone=%s,reference_market_id=%s where id=%s returning *",
            a["name"],
            a["kind"],
            a["city"],
            a["timezone"],
            market,
            s.b,
        )
        if a["budget"] != w["profile"]["budget"]:
            from .routes import set_budget

            current = f.budget(s)
            set_budget(s, m.Budget(
                weekly_limit_rp=a["budget"],
                week_start=current["week_start"],
                reminder_pct=current["reminder_pct"] if a["budget"] is not None else None,
            ))
    elif t in ("ingredient", "movement", "alert-rule"):
        if t == "ingredient":
            a = d["ingredient"]
            i = next((i for i in w["ingredients"] if i["id"] == a["id"]), None)
            if not i:
                commodity = next(
                    (v for v in keys.values() if v in a["name"].lower()), None
                )
                row = s.insert(
                    "ingredients",
                    name=a["name"],
                    unit={v: k for k, v in units.items()}[a["unit"]],
                    daily_use=a["daily"],
                    commodity_key=commodity,
                )
                i = dict(id=a["id"], stock=0, unit=a["unit"], db=str(row["id"]))
                w["ingredients"].append(i)
            require(i["unit"] == a["unit"], "Satuan tidak bisa diubah")
            qty = a.pop("stock")
            i.update(a)
            move(
                w,
                i,
                round(qty - i["stock"], 3),
                (
                    "correction"
                    if any(mv["ingredientId"] == i["id"] for mv in w["movements"])
                    else "initial"
                ),
                p.reason,
                now,
            )
        else:
            i = get(w["ingredients"], p.ingredientId)
            if t == "movement":
                move(w, i, -p.quantity, p.kind, p.reason, now)
            else:
                i.update(minimum=p.minimum, alerts=p.enabled)
        enable_fractional(s, i)
        a = f.lock(s, i["db"])
        s.sql(
            "update ingredients set name=%s where business_id=%s and id=%s",
            i["name"],
            s.b,
            i["db"],
        )
        f.change(
            s,
            i["db"],
            m.Change(
                version=a["version"],
                current_qty=i["stock"],
                daily_use=i["daily"],
                minimum_qty=i["minimum"],
            ),
        )
    elif t == "recipe":
        unique(d["recipe"]["lines"])
        parts = []
        for l in p.recipe.lines:
            i = get(w["ingredients"], l.ingredientId)
            unit = {"kg": "g", "liter": "ml", "buah": "butir"}[i["unit"]]
            parts.append(
                m.Part(
                    ingredient_id=i["db"],
                    unit=unit,
                    qty_per_portion=round(
                        l.quantity * (1 if unit == "butir" else 1000), 3
                    ),
                )
            )
        old = next((x for x in w["recipes"] if x["id"] == p.recipe.id), None)
        args = dict(name=p.recipe.name, portions=portions or (old["portions"] if old else 1), items=parts)
        result = (
            f.save_recipe(s, m.Edit(**args, version=old["version"]), old["db"])
            if old
            else f.save_recipe(s, m.Recipe(**args))
        )
        put(w["recipes"], dict(**d["recipe"], db=str(result["id"])))
    elif t == "order":
        put(
            w["orders"],
            dict(**d["order"], lines=get(w["recipes"], p.order.recipeId)["lines"]),
        )
    elif t == "quote":
        get(w["ingredients"], p.quote.ingredientId)
        put(w["quotes"], d["quote"])
    elif t == "plan":
        old = next((x for x in w["plans"] if x["id"] == id), None)
        require(
            not old or old["status"] == "draft" and old["version"] == p.version,
            "Versi berubah",
            409,
        )
        ids = (
            old["orderIds"]
            if old
            else [o["id"] for o in w["orders"] if o["status"] == "active"]
        )
        put(
            w["plans"],
            build(
                w,
                d["input"],
                id,
                ids,
                now,
                funds(w),
                old["source"] if old else "manual",
                old,
            ),
        )
    elif t == "decision":
        plan = get(w["plans"], id)
        require(
            plan["version"] == p.version and plan["status"] == "draft",
            "Versi berubah",
            409,
        )
        if p.decision == "approve":
            require(plan["revision"] == w["revision"], "Data berubah, revisi draf", 409)
            check = build(w, plan, id, plan["orderIds"], now, funds(w))
            require(not check["issues"], " ".join(check["issues"]))
            if plan["source"] == "agent" and plan["version"] == 1:
                require(
                    all(
                        any(
                            q["ingredientId"] == l["ingredientId"]
                            and q["supplier"] == plan["supplier"]
                            and q["price"] == l["price"]
                            and q["validUntil"] >= now
                            for q in w["quotes"]
                        )
                        for l in plan["lines"]
                    ),
                    "Penawaran kedaluwarsa",
                )
            plan["status"] = "approved"
            w["revision"] += 1
        else:
            plan["status"] = "rejected"
        plan["decisions"].append(
            dict(version=p.version, action=p.decision, time=now, total=plan["total"])
        )
    elif t == "receipt":
        old = next((r for r in w["receipts"] if r["id"] == id), None)
        if old:
            require(old["fingerprint"] == digest(d), "ID struk sudah dipakai", 409)
            return w
        receive(s, w, d, zone)
    elif t in ("run", "continue-run", "finish-run"):
        if t != "finish-run":
            ids = list(dict.fromkeys(p.orderIds))
            for oid in ids:
                require(get(w["orders"], oid)["status"] == "active")
        if t == "run":
            old = next((r for r in w["runs"] if r["id"] == id), None)
            if old:
                require(old["fingerprint"] == digest(d), "ID proses sudah dipakai", 409)
                return w
            status = {
                "failure": "failed",
                "normal": "running",
                "clarification": "clarification",
            }[p.scenario]
            w["runs"].insert(
                0,
                dict(
                    id=id,
                    goal=p.goal,
                    days=p.days,
                    orderIds=ids,
                    time=now,
                    status=status,
                    step=(
                        "Simulasi gangguan layanan"
                        if status == "failed"
                        else "Memeriksa kebutuhan"
                    ),
                    question=(
                        "Pesanan mana yang perlu dihitung?"
                        if status == "clarification"
                        else None
                    ),
                    planId=None,
                    fingerprint=digest(d),
                ),
            )
        else:
            r = get(w["runs"], id)
            if t == "continue-run":
                require(
                    r["status"] == "clarification", "Tidak menunggu klarifikasi", 409
                )
                r.update(status="running", question=None, orderIds=ids)
            elif r["status"] == "running":
                if any(
                    get(w["orders"], oid)["status"] != "active" for oid in r["orderIds"]
                ):
                    r.update(
                        status="clarification",
                        question="Status pesanan berubah. Pilih ulang.",
                    )
                else:
                    finish(w, r, now, funds(w))
    elif t == "read-notifications":
        w["readNotifications"] = sorted(set(w["readNotifications"] + p.ids))
    if t in [
        "profile",
        "ingredient",
        "movement",
        "alert-rule",
        "recipe",
        "order",
        "quote",
        "receipt",
    ]:
        w["revision"] += 1


def save_workspace(s, w):
    s.sql(
        "insert into agent_workspaces(business_id,state) values(%s,%s) on conflict(business_id) do update set state=excluded.state,updated_at=now()",
        s.b,
        Jsonb(w),
    )


@router.get("/price-forecast")
def forecast(s: Biz, ingredient: str, market: str, scenario: Literal["normal", "short", "stale", "failure"] = "normal"):
    require(scenario != "failure", "Simulasi gagal memuat harga", 503)
    commodity = keys.get(ingredient, ingredient)
    mkt = s.one(
        "select id from markets where city=%s and name=%s", s.biz["city"], market
    )
    args = (mkt["id"], commodity, s.today())
    hist = s.rows(
        "select * from prices where market_id=%s and commodity_key=%s and price_date<=%s order by price_date desc limit 30",
        *args,
    )
    require(hist, "Harga belum tersedia", 404)
    last = hist[0]
    hist = [x for x in hist if x["unit"] == last["unit"]]
    points = s.rows(
        "select * from forecasts where market_id=%s and commodity_key=%s and as_of=%s and unit=%s and target_date between as_of+1 and as_of+7 order by model_version desc,target_date",
        *args,
        last["unit"],
    )
    if points:
        points = [x for x in points if x["model_version"] == points[0]["model_version"]]
    quality = (
        "stale"
        if last["price_date"] != s.today()
        else (
            "ready"
            if len(points) == 7 and last["source"].strip() and len(hist) >= 7
            else "short"
        )
    )
    if scenario in ("short", "stale"):
        quality = scenario
    return dict(
        simulated=scenario != "normal",
        name=commodity,
        market=market,
        city=s.biz["city"],
        unit=units.get(last["unit"], last["unit"]),
        source=last["source"],
        updatedAt=last["updated_at"].isoformat(),
        model=points[0]["model_version"] if points else "-",
        quality=quality,
        reason={
            "ready": "Seri lengkap",
            "stale": "Harga tidak mutakhir",
            "short": "Riwayat atau prediksi belum lengkap",
        }[quality],
        confidence="Hanya estimasi titik. Interval tidak tersedia.",
        history=[
            dict(date=str(x["price_date"]), price=x["unit_price_rp"])
            for x in hist[::-1]
        ],
        forecast=(
            [
                dict(
                    date=str(x["target_date"]),
                    price=x["estimate_rp"],
                    low=x["estimate_rp"],
                    high=x["estimate_rp"],
                )
                for x in points
            ]
            if quality == "ready"
            else []
        ),
    )


@router.post("/agent/chat")
def ask(s: Biz, p: c.Ask):
    w = snapshot(s)
    q = p.question.lower()
    money = dict(
        kind="budget",
        budget=w["profile"]["budget"],
        spent=w["spent"],
        available=funds(w),
    )
    stock = dict(
        kind="stock",
        items=[
            dict(
                name=i["name"],
                unit=i["unit"],
                stock=i["stock"],
                daily=i["daily"],
                status=(
                    "Habis"
                    if not i["stock"]
                    else "Menipis" if i["stock"] <= i["minimum"] else "Cukup"
                ),
            )
            for i in w["ingredients"]
        ],
    )
    if any(t in q for t in ("anggaran", "dana", "biaya", "budget", "uang")):
        card = money
        fallback = (
            f"Sisa dana Rp{funds(w)}." if funds(w) != None else "Anggaran belum diatur."
        )
        links = [("/settings", "Atur anggaran"), ("/shopping", "Rencana")]
    elif p.context or any(t in q for t in ("harga", "naik", "turun", "prediksi")):
        from fastapi import HTTPException

        ingredient = (
            p.context.ingredient
            if p.context
            else next(
                (k for k, v in keys.items() if v in q),
                next(
                    (
                        i["commodity"]
                        for i in w["ingredients"]
                        if i["name"].lower() in q and i["commodity"]
                    ),
                    None,
                ),
            )
        )
        card = None
        if ingredient:
            try:
                card = dict(
                    kind="price",
                    series=forecast(
                        s,
                        ingredient,
                        p.context.market if p.context else w["profile"]["market"],
                    ),
                )
            except HTTPException as e:
                if e.status_code != 404:
                    raise
        fallback = (
            card["series"]["reason"]
            if card
            else "Sebutkan bahan dan pasar yang memiliki data harga."
        )
        links = [("/prices", "Tren harga")]
    else:
        card = stock
        fallback = (
            f"{sum(i['status']!='Cukup' for i in stock['items'])} dari {len(stock['items'])} bahan di batas minimum atau lebih rendah."
            if stock["items"]
            else "Dapur masih kosong."
        )
        links = [
            ("/ai-agent/recommendations", "Siapkan rekomendasi"),
            ("/kitchen", "Stok dapur"),
        ]
    text, mode = generate(
        p.question,
        dict(
            stok=stock,
            anggaran=money,
            harga=card if card and card["kind"] == "price" else None,
            aktivitas=[
                {k: r[k] for k in ("status", "days", "planId")} for r in w["runs"][:4]
            ],
            rencana=[
                {k: a[k] for k in ("total", "status", "issues")} for a in w["plans"][:4]
            ],
        ),
    )
    result = dict(
        text=text or fallback,
        links=[dict(to=u, label=l) for u, l in links],
        provider=mode,
    )
    if card:
        result["card"] = card
    return result


onboarding = APIRouter(prefix="/v1", tags=["Workspace"])


@onboarding.get("/workspace/businesses")
def profiles(s: DB):
    return s.rows(
        """select b.id,b.name,b.business_type as kind,b.city,b.timezone,
 coalesce(m.name,w.state #>> '{profile,market}','Belum tersedia') as market,(select weekly_limit_rp from budgets
 where business_id=b.id and effective_from<=(now() at time zone b.timezone)::date
 order by effective_from desc limit 1) as budget
 from businesses b left join markets m on b.reference_market_id=m.id
 left join agent_workspaces w on w.business_id=b.id where b.owner_id=%s order by b.id""",
        s.uid,
    )


@onboarding.get("/workspace/onboarding-menus")
def menus(s: DB):
    out = []
    for r in s.rows("select * from recipe_templates order by name"):
        items = []
        for x in r["items"]:
            if not all(k in x for k in ("key", "name", "unit", "qty_per_portion")) or x[
                "unit"
            ] not in ("g", "ml", "butir"):
                continue
            quantity = round(
                float(x["qty_per_portion"]) / (1 if x["unit"] == "butir" else 1000), 3
            )
            if quantity > 0:
                items.append(
                    dict(
                        id=x["key"],
                        name=x["name"],
                        unit={"g": "kg", "ml": "liter", "butir": "buah"}[x["unit"]],
                        stock=0,
                        daily=round(quantity * r["portions"], 3),
                        reserve=0,
                        minimum=0,
                        capacity=100000,
                        shelfDays=7,
                        alerts=True,
                        quantity=quantity,
                    )
                )
        if items:
            out.append(dict(id=r["id"], name=r["name"], ingredients=items))
    return out


@onboarding.post("/workspace/businesses", status_code=201)
def onboard(s: DB, p: c.Onboarding, key: Key):
    def create():
        a = p.profile
        row = s.insert(
            "businesses",
            name=a.name,
            city=a.city,
            business_type=a.kind,
            timezone=a.timezone,
            onboarding_step=2,
        )
        s.b = row["id"]
        s.biz = row
        w = command(
            s,
            c.ProfileEdit(
                type="profile", profile=a.model_copy(update={"id": str(s.b)})
            ),
        )
        if p.kitchen:
            require(
                len({i.id for i in p.kitchen.ingredients})
                == len(p.kitchen.ingredients),
                "Bahan berulang",
            )
            for i in p.kitchen.ingredients:
                ingredient = c.Ingredient.model_validate(i.model_dump(exclude={"quantity"}))
                apply_command(s, w, c.Add(type="ingredient", ingredient=ingredient, reason="Stok awal"))
            if p.kitchen.recipe:
                recipe = p.kitchen.recipe
                quantities = {line.ingredientId: line.quantity for line in recipe.lines}
                for item in p.kitchen.ingredients:
                    if item.quantity is not None:
                        require(quantities.get(item.id) == item.quantity, "Jumlah bahan dan resep berbeda")
                apply_command(s, w, c.RecipeEdit(type="recipe", recipe=recipe), portions=p.kitchen.portions)
            save_workspace(s, w)
        return snapshot(s)["profile"]

    return s.once(p, create)
