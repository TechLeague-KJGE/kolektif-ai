"""E2E on temporary database, or through a running local HTTP server."""

import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from uuid import uuid4
from zoneinfo import ZoneInfo

import httpx

if "--http" in sys.argv:
    c = httpx.Client(base_url="http://127.0.0.1:8000", timeout=20, trust_env=False)
else:
    from fastapi.testclient import TestClient

    from local import app

    c = TestClient(app)
today = str(datetime.now(ZoneInfo("Asia/Jakarta")).date())
prefix = ""


def call(method, path, data=None, status=200, key=None, token="demo-a"):
    url = path if path.startswith(("/v1/", "/health")) else prefix + path
    headers = {"Idempotency-Key": key or str(uuid4())}
    if token:
        headers["Authorization"] = "Bearer " + token
    r = c.request(method, url, json=data, headers=headers)
    if r.status_code != status:
        raise RuntimeError((method, url, r.status_code, r.text[:500]))
    print(status, method, path)
    return r.json()


def get(path):
    return call("GET", path)


def post(path, data, key=None):
    return call("POST", path, data, 201, key)


get("/health")
get("/v1/demo/prices")
call(
    "POST",
    "/v1/demo/estimate",
    dict(
        stock=7,
        daily=3.5,
        days=3,
        reserve=3.5,
        portions=50,
        grams=70,
        incoming=0,
        price=39000,
        other=288000,
        shipping=2500,
        budget=700000,
    ),
)
call("GET", "/v1/me", status=401, token=None)
get("/v1/me")
key = str(uuid4())
biz = dict(name="Warung " + key[:6], city="Bandung", business_type="Kuliner")
bid = post("/v1/businesses", biz, key)["id"]
assert post("/v1/businesses", biz, key)["id"] == bid
prefix = "/v1/businesses/" + bid
get("/v1/businesses")
call("GET", "/dashboard", status=404, token="demo-b")
call("PATCH", "/profile", dict(nickname="Fattah"))
t = next(x for x in get("/v1/recipe-templates")["items"] if x["name"] == "Ayam Goreng")
p = dict(
    name="Ayam",
    portions=20,
    template_id=t["id"],
    items=[dict(key="ayam", qty_per_portion=100, unit="g")],
)
r = post("/recipes", p)
rid = "/recipes/" + r["id"]
get("/recipes")
get(rid)
call("PUT", rid, dict(**p, version=1))
a = r["created_ingredient_ids"][0]
i = post(
    "/ingredients",
    dict(
        name="Cabai",
        unit="kg",
        daily_use="0,4",
        initial_qty=0,
        commodity_key="cabai",
        category="Sayur",
    ),
)["id"]
call(
    "PUT",
    "/inventory/opening",
    dict(
        items=[
            dict(ingredient_id=a, current_qty=2, daily_use=1.5, version=1),
            dict(ingredient_id=i, current_qty=0.4, daily_use=0.4, version=1),
        ]
    ),
)
u = dict(version=2, current_qty=2, daily_use=1.5, minimum_qty=1)
call("PATCH", "/ingredients/" + a, u)
call("PATCH", "/ingredients/" + a, u, 409)
get("/ingredients")
call("PUT", "/budget", dict(weekly_limit_rp=700000, week_start=1, reminder_pct=20))
get("/budget")
get("/dashboard")
get("/prices")
assert len(get("/prices/" + a + "/trend")["forecasts"]) == 7
v = call("POST", "/plans/preview", dict(start_date=today, days=3))
assert v["total_rp"] == 141050, v
pid = post("/plans", dict(preview_token=v["preview_token"]))["plan_id"]
plan = get("/plans/" + pid)
assert get("/history")["pending_rp"] == 141050
lines = [
    dict(plan_item_id=x["id"], qty=x["qty"], unit_price_rp=x["unit_price_rp"])
    for x in plan["items"]
]
url = "/plans/" + pid + "/purchases"
call("POST", url, dict(version=1, items=lines[:1]), 422)
key = str(uuid4())
payload = dict(version=1, items=lines)
with ThreadPoolExecutor(max_workers=2) as pool:
    receipt, repeated = list(pool.map(lambda _: post(url, payload, key), range(2)))
assert repeated == receipt
assert post(url, payload, key) == receipt
call("POST", url, dict(version=2, items=lines), 409, key)
call("POST", url, payload, 409)
get("/purchases/" + receipt["purchase_id"])
assert get("/ingredients?id=" + a)["items"][0]["current_qty"] == 4.5
assert get("/history")["spent_rp"] == 141050
assert get("/reports/spending?from=" + today + "&to=" + today)["total_rp"] == 141050
assert get("/budget")["available_rp"] == 558950
cid = post("/conversations", dict(message="Stok ayam?", context=dict(ingredient_id=a)))[
    "conversation_id"
]
get("/conversations")
url = "/conversations/" + cid + "/messages"
call("POST", url, dict(message="Cek anggaran"), 202)

for _ in range(20):
    messages = get(url)["items"]
    if all(x["status"] == "completed" for x in messages):
        break
    time.sleep(0.15)
assert len(messages) == 4 and messages[0]["card"]["type"] == "budget"
n = get("/notifications")
assert (
    call("PATCH", "/notifications/" + n["items"][0]["id"], dict(read=True))[
        "unread_count"
    ]
    == n["unread_count"] - 1
)
print("PASS 34 operations", bid)
