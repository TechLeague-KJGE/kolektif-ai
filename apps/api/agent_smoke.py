"""Run only against the disposable Docker demo. Creates a new business."""

import httpx
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from uuid import uuid4

c = httpx.Client(base_url="http://127.0.0.1:8000", timeout=18, trust_env=False)


def call(path="", data=None, status=200, token="demo-a"):
    r = c.request(
        "GET" if data is None else "POST",
        path if path.startswith("/v1") else base + path,
        json=data,
        headers={"Authorization": "Bearer " + token, "Idempotency-Key": str(uuid4())},
    )
    assert r.status_code == status, (path, r.status_code, r.text[:300])
    return r.json()


biz = call(
    "/v1/businesses",
    dict(name="Dapur " + str(uuid4())[:8], city="Bandung", business_type="Kuliner"),
    201,
)
base = "/v1/businesses/" + biz["id"]


def cmd(op, code=200, **kw):
    return call("/workspace/commands", dict(type=op, **kw), code)


w = call("/workspace")
call("/workspace", token="demo-b", status=404)
cmd("profile", profile={**w["profile"], "budget": 700000})
cmd(
    "ingredient",
    ingredient=dict(
        id="a",
        name="Ayam",
        stock=1,
        daily=2,
        unit="kg",
        reserve=1,
        minimum=1,
        capacity=30,
        shelfDays=5,
        alerts=True,
    ),
    reason="awal",
)
cmd("alert-rule", ingredientId="a", minimum=2, enabled=True)
cmd("movement", ingredientId="a", quantity=0.5, kind="usage", reason="produksi")
cmd("movement", 422, ingredientId="a", quantity=1, kind="damage", reason="rusak")
cmd(
    "recipe",
    recipe=dict(id="r", name="Sate", lines=[dict(ingredientId="a", quantity=0.1)]),
)
now = datetime.now(ZoneInfo("Asia/Jakarta")).replace(tzinfo=None)
tomorrow = (now + timedelta(days=1)).replace(hour=6, minute=0, second=0, microsecond=0)
cmd(
    "order",
    order=dict(
        id="o",
        label="Pagi",
        recipeId="r",
        portions=10,
        readyAt=tomorrow.isoformat(),
        status="active",
    ),
)


def run(id, scenario="normal"):
    return cmd(
        "run",
        id=id,
        goal="Belanja hemat",
        days=3,
        orderIds=["o", "o"],
        scenario=scenario,
    )["runs"][0]


assert run("test", "failure")["status"] == "failed"
run("missing")
assert cmd("finish-run", id="missing")["runs"][0]["status"] == "failed"
cmd(
    "quote",
    quote=dict(
        id="q",
        supplier="Toko A",
        ingredientId="a",
        price=40000,
        shipping=1000,
        arrival=tomorrow.isoformat(),
        validUntil=tomorrow.isoformat(),
    ),
)
assert run("x", "clarification")["question"]
cmd("continue-run", id="x", orderIds=["o", "o"])
w = cmd("finish-run", id="x")
p = w["plans"][0]
assert p["total"] == 301000 and p["lines"][0]["quantity"] == 7.5
assert len(cmd("finish-run", id="x")["plans"]) == 1
assert call("/agent/runs/x")["planId"] == p["id"] and len(call("/agent/runs")) == 3
cmd("decision", 409, id=p["id"], version=4, decision="approve")
spec = dict(
    start=str(tomorrow.date()),
    days=3,
    supplier="Toko A",
    shipping=1000,
    arrival=tomorrow.isoformat(),
    lines=[dict(ingredientId="a", quantity=7.5, price=40000)],
)
cmd("plan", id=p["id"], version=1, input=spec)
cmd("decision", id=p["id"], version=2, decision="approve")
for rid, qty in [("r1", 2), ("r2", 5.5)]:
    receipt = dict(
        id=rid,
        planId=p["id"],
        time=now.isoformat(),
        shipping=1000 if rid == "r1" else 0,
        lines=[dict(ingredientId="a", quantity=qty, price=40000)],
    )
    w = cmd("receipt", **receipt)
    assert w == cmd("receipt", **receipt)
    assert w["plans"][0]["status"] == ("partial" if rid == "r1" else "completed")
assert (
    call("/budget")["spent_rp"] == 301000
    and call("/ingredients")["items"][0]["current_qty"] == 8
)
cmd("read-notifications", ids=["n1"])
for question, kind in [
    ("Harga ayam", "price"),
    ("Anggaran", "budget"),
    ("Stok", "stock"),
]:
    reply = call("/agent/chat", dict(question=question))
    assert reply["card"]["kind"] == kind and reply["text"] and reply["links"]
    print(kind, reply["provider"])
assert (
    len(call("/price-forecast?ingredient=chicken&market=Pasar%20Demo")["forecast"]) == 7
)
print("PASS agent HTTP", biz["id"])
menus = call("/v1/workspace/onboarding-menus")
assert menus
profile = call(
    "/v1/workspace/businesses",
    dict(
        profile=w["profile"],
        kitchen=dict(
            ingredients=[
                {k: v for k, v in menus[0]["ingredients"][0].items() if k != "quantity"}
            ],
            recipe=None,
        ),
    ),
    201,
)
assert profile in call("/v1/workspace/businesses")
print("PASS onboarding")
