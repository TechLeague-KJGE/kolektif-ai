from datetime import date
from typing import Annotated
from uuid import UUID
from pydantic import BeforeValidator

from fastapi import APIRouter, BackgroundTasks, Query

from . import models as m
from . import services as f
from .chat import reply
from .core import DB, Biz, Key, require

router = APIRouter(prefix="/v1")
b = APIRouter(prefix="/businesses/{business_id}")
Days = Annotated[int, Query(ge=1, le=365)]
OptionalDate = Annotated[date | None, BeforeValidator(lambda value: None if value == "" else value)]
Cursor = Annotated[int, Query(ge=0)]


@router.get("/me")
def me(s: DB):
    return dict(
        profile=s.profile,
        userId=s.uid,
        role="reviewer" if (s.user.get("app_metadata") or {}).get("role") == "reviewer" else "owner",
        email=s.user.get("email"),
        businesses=s.rows("select * from businesses order by created_at desc"),
    )


@router.get("/businesses")
def businesses(s: DB):
    return s.rows("select id,name from businesses order by created_at")


@router.post("/businesses", status_code=201)
def create_business(p: m.Business, s: DB, key: Key):
    def create():
        row = s.insert(
            "businesses", **p.model_dump(), **f.market(s, p.city), onboarding_step=2
        )
        s.b = row["id"]
        return row

    return s.once(p, create)


@b.patch("/profile")
def profile(p: m.Profile, s: Biz):
    if "nickname" in p.model_fields_set:
        s.profile = s.one(
            "update profiles set nickname=%s where id=%s returning *", p.nickname, s.uid
        )
    data = p.model_dump(exclude_none=True, exclude={"nickname"})
    if p.city:
        data.update(f.market(s, p.city))
    if (
        s.biz["onboarding_step"] == 1
        and (p.city or s.biz["city"]) != "Belum diisi"
        and (p.business_type or s.biz["business_type"]) != "Belum diisi"
    ):
        data["onboarding_step"] = 2
    if data:
        s.biz = s.one(
            "update businesses set "
            + ",".join(k + "=%s" for k in data)
            + " where id=%s returning *",
            *data.values(),
            s.b,
        )
    return dict(profile=s.profile, business=s.biz)


@router.get("/recipe-templates")
def templates(s: DB):
    return dict(items=s.rows("select * from recipe_templates order by name"))


@b.get("/recipes")
def recipes(s: Biz):
    return dict(
        items=s.rows(
            "select id,name,portions,version from recipes where business_id=%s order by name",
            s.b,
        )
    )


@b.post("/recipes", status_code=201)
def create_recipe(p: m.Recipe, s: Biz, key: Key):
    return s.once(p, lambda: f.save_recipe(s, p))


@b.get("/recipes/{id}")
def recipe(id: UUID, s: Biz):
    return f.recipe(s, id)


@b.put("/recipes/{id}")
def update_recipe(id: UUID, p: m.Edit, s: Biz, key: Key):
    return s.once(p, lambda: f.save_recipe(s, p, id), 200)


@b.get("/ingredients")
def ingredients(s: Biz, days: Days = 3, id: UUID | None = None):
    return f.stocks(s, days, id)


@b.post("/ingredients", status_code=201)
def create_ingredient(p: m.Ingredient, s: Biz, key: Key):
    def create():
        f.whole(p.unit, p.initial_qty)
        i = s.insert("ingredients", **p.model_dump(exclude={"initial_qty"}))["id"]
        if p.initial_qty:
            s.insert(
                "stock_movements", ingredient_id=i, delta=p.initial_qty, kind="initial"
            )
        return f.low(s, i)

    return s.once(p, create)


@b.put("/inventory/opening")
def opening(p: m.Inventory, s: Biz, key: Key):
    def apply():
        require(
            s.biz["onboarding_step"] == 4, "Langkah pembukaan stok tidak aktif", 409
        )
        ids = {v["id"] for v in f.stocks(s)["items"]}
        require(
            len(ids) == len(p.items) and {v.ingredient_id for v in p.items} == ids,
            "Isi seluruh bahan sekali",
        )
        for item in sorted(p.items, key=lambda v: v.ingredient_id):
            f.change(s, item.ingredient_id, item)
        s.step(5)
        return dict(**f.stocks(s), onboarding_step=5)

    return s.once(p, apply, 200)


@b.patch("/ingredients/{id}")
def update_stock(id: UUID, p: m.Change, s: Biz, key: Key):
    return s.once(p, lambda: f.change(s, id, p), 200)


@b.get("/budget")
def budget(s: Biz, at: date | None = None):
    return f.budget(s, at)


@b.put("/budget")
def set_budget(s: Biz, p: m.Budget):
    require(p.weekly_limit_rp is not None or p.reminder_pct is None, "Pengingat memerlukan anggaran")
    s.sql(
        """insert into budgets(business_id,effective_from,weekly_limit_rp,week_start,reminder_pct) values(%s,%s,%s,%s,%s)
 on conflict(business_id,effective_from) do update set weekly_limit_rp=excluded.weekly_limit_rp,week_start=excluded.week_start,reminder_pct=excluded.reminder_pct""",
        s.b,
        s.today(),
        p.weekly_limit_rp,
        p.week_start,
        p.reminder_pct,
    )
    if s.biz["onboarding_step"] == 5:
        s.step(6)
    return dict(
        **f.budget(s),
        onboarding_step=6
        if s.biz["onboarding_step"] == 5
        else s.biz["onboarding_step"],
    )


@b.get("/prices")
def prices(s: Biz, day: date | None = Query(None, alias="date")):
    return dict(items=f.prices(s, day))


@b.get("/prices/{ingredient_id}/trend")
def trend(s: Biz, ingredient_id: UUID, as_of: date | None = None):
    return f.trend(s, ingredient_id, as_of)


def unread(s):
    return s.one(
        "select count(*) n from notifications where business_id=%s and read_at is null",
        s.b,
    )["n"]


@b.get("/dashboard")
def dashboard(s: Biz, days: Days = 3):
    stock = f.stocks(s, days)
    return dict(
        greeting="Halo, " + (s.profile["nickname"] or s.profile["owner_name"]),
        budget=f.budget(s),
        estimate=f.preview(s, s.today(), days),
        low_count=stock["low_count"],
        stock=stock["items"],
        suggestion="Periksa stok menipis" if stock["low_count"] else "Stok mencukupi",
        unread_count=unread(s),
        chart=f.prices(s),
    )


@b.post("/plans/preview")
def preview(s: Biz, p: m.Preview):
    return f.preview(s, p.start_date, p.days)


@b.post("/plans", status_code=201)
def save(s: Biz, p: m.Save, key: Key):
    def apply():
        try:
            start, days, _ = p.preview_token.split(":")
            v = m.Preview(start_date=start, days=days)
        except ValueError:
            require(False, "Token tidak valid")
        data = f.preview(s, v.start_date, v.days)
        require(
            data["preview_token"] == p.preview_token,
            "Data berubah. Ulangi preview",
            409,
        )
        require(
            data["items"] and data["total_rp"] is not None,
            "Tidak ada kebutuhan atau harga belum tersedia",
        )
        r = s.insert(
            "plans",
            **v.model_dump(),
            estimated_rp=data["total_rp"],
            available_rp=max(0, data["available_rp"] or 0),
            market_id=s.biz["reference_market_id"],
        )
        for x in data["items"]:
            x.pop("subtotal_rp")
            s.insert("plan_items", plan_id=r["id"], **x)
        return dict(plan_id=r["id"], status="saved", version=1)

    return s.once(p, apply)


@b.get("/plans/{id}")
def plan(s: Biz, id: UUID):
    return f.plan(s, id)


@b.post("/plans/{id}/purchases", status_code=201)
def checkout(s: Biz, id: UUID, p: m.Receipt, key: Key):
    return s.once(p, lambda: f.purchase(s, id, p))


@b.get("/purchases/{id}")
def receipt(s: Biz, id: UUID):
    row = s.one("select * from purchases where business_id=%s and id=%s", s.b, id)
    row["items"] = s.rows(
        """select x.*,i.name,i.unit,i.ingredient_id,ceil(x.qty*x.unit_price_rp) subtotal_rp
 from purchase_items x join plan_items i on i.id=x.plan_item_id where x.business_id=%s and x.purchase_id=%s""",
        s.b,
        id,
    )
    return row


def page(rows, cursor):
    return dict(items=rows[:20], next_cursor=cursor + 20 if len(rows) > 20 else None)


@b.get("/history")
def history(
    s: Biz,
    cursor: Cursor = 0,
    start: date | None = Query(None, alias="from"),
    to: date | None = None,
):
    require(not start or not to or start <= to)
    q = """with events as (select p.id plan_id,r.id purchase_id,p.status,coalesce(r.total_rp,p.estimated_rp) amount_rp,
 coalesce(r.purchased_at,p.created_at) event_at from plans p left join purchases r on r.plan_id=p.id where p.business_id=%s),
 filtered as (select * from events where (event_at at time zone %s)::date between %s and %s) """
    args = (s.b, s.biz["timezone"], start or date.min, to or date.max)
    summary = s.one(
        q
        + """select coalesce(sum(amount_rp) filter(where status='completed'),0)::bigint spent_rp,count(purchase_id) completed_count,
 coalesce(sum(amount_rp) filter(where status='saved'),0)::bigint pending_rp,count(*) filter(where status='saved') pending_count from filtered""",
        *args,
    )
    last = s.sql(
        q
        + "select * from filtered where status='completed' order by event_at desc,plan_id limit 1",
        *args,
    ).fetchone()
    return dict(
        **summary,
        last_purchase=last,
        **page(
            s.rows(
                q
                + "select * from filtered order by event_at desc,plan_id limit 21 offset %s",
                *args,
                cursor,
            ),
            cursor,
        ),
    )


@b.get("/reports/spending")
def report(
    s: Biz,
    start: Annotated[OptionalDate, Query(alias="from")] = None,
    to: Annotated[OptionalDate, Query()] = None,
):
    start, to = start or date.min, to or date.max
    require(start <= to, "Tanggal awal melebihi tanggal akhir")
    q = "with r as (select * from purchases where business_id=%s and (purchased_at at time zone %s)::date between %s and %s) "
    args = (s.b, s.biz["timezone"], start, to)
    summary = s.one(
        q
        + "select coalesce(sum(total_rp),0)::bigint total_rp,count(*) count,coalesce(round(avg(total_rp)),0)::bigint average_rp from r",
        *args,
    )
    largest = s.sql(
        q
        + "select id,total_rp,purchased_at from r order by total_rp desc,purchased_at limit 1",
        *args,
    ).fetchone()
    cats = s.rows(
        q
        + "select category,sum(ceil(qty*unit_price_rp))::bigint total_rp from purchase_items join r on r.id=purchase_id group by category order by total_rp desc",
        *args,
    )
    for x in cats:
        x["percentage"] = (
            round(x["total_rp"] * 100 / summary["total_rp"], 2)
            if summary["total_rp"]
            else 0
        )
    return dict(
        **summary,
        largest=largest,
        categories=cats,
        suggestion="Tinjau biaya " + cats[0]["category"]
        if cats
        else "Belum ada pembelian",
    )


@b.get("/conversations")
def conversations(s: Biz, cursor: Cursor = 0):
    return page(
        s.rows(
            "select * from conversations where business_id=%s order by updated_at desc,id limit 21 offset %s",
            s.b,
            cursor,
        ),
        cursor,
    )


def send(s, p, tasks, id=None):
    ctx = p.context
    if ctx and ctx.ingredient_id:
        f.stocks(s, id=ctx.ingredient_id)
    if ctx and ctx.plan_id:
        f.plan(s, ctx.plan_id)
    if id:
        s.one(
            "update conversations set updated_at=now() where id=%s and business_id=%s returning id",
            id,
            s.b,
        )
    else:
        id = s.insert("conversations", user_id=s.uid, title=p.message[:80])["id"]
    msg = s.insert(
        "messages",
        conversation_id=id,
        role="user",
        content=p.message,
        status="completed",
    )
    pending = s.insert(
        "messages",
        conversation_id=id,
        role="assistant",
        content="Menyiapkan jawaban",
        status="pending",
        created_at=s.one("select clock_timestamp() t")["t"],
    )
    tasks.add_task(reply, s.user, s.b, pending["id"], p)
    return dict(
        conversation_id=id, message_id=pending["id"], message=msg, status="pending"
    )


@b.post("/conversations", status_code=201)
def conversation(s: Biz, p: m.Message, key: Key, tasks: BackgroundTasks):
    return s.once(p, lambda: send(s, p, tasks))


@b.get("/conversations/{id}/messages")
def messages(s: Biz, id: UUID, cursor: Cursor = 0):
    s.one("select id from conversations where business_id=%s and id=%s", s.b, id)
    return page(
        s.rows(
            "select * from messages where business_id=%s and conversation_id=%s order by created_at desc,id limit 21 offset %s",
            s.b,
            id,
            cursor,
        ),
        cursor,
    )


@b.post("/conversations/{id}/messages", status_code=202)
def message(s: Biz, id: UUID, p: m.Message, key: Key, tasks: BackgroundTasks):
    return s.once(p, lambda: send(s, p, tasks, id), 202)


@b.get("/notifications")
def notifications(s: Biz, cursor: Cursor = 0):
    return dict(
        **page(
            s.rows(
                "select * from notifications where business_id=%s order by created_at desc,id limit 21 offset %s",
                s.b,
                cursor,
            ),
            cursor,
        ),
        unread_count=unread(s),
    )


@b.patch("/notifications/{id}")
def mark(s: Biz, id: UUID, p: m.Read):
    row = s.one(
        "update notifications set read_at=coalesce(read_at,now()) where business_id=%s and id=%s returning read_at",
        s.b,
        id,
    )
    return dict(**row, unread_count=unread(s))


router.include_router(b)
