"""Run against disposable takita_test only, after migrations 001-005 and seed_api."""
from uuid import uuid4
from fastapi.testclient import TestClient
from local import app

client = TestClient(app, headers={"Authorization": "Bearer demo-a"})
base = "/v1/workspace/businesses"


def call(path, body=None, status=200, key=None):
    result = client.request(
        "GET" if body is None else "POST", path, json=body,
        headers={"Idempotency-Key": key or str(uuid4())},
    )
    assert result.status_code == status, (path, result.status_code, result.text[:500])
    return result.json()


ingredient = dict(id="egg", name="Telur", stock=0.5, daily=0, reserve=0,
                  minimum=0, capacity=10, shelfDays=5, alerts=True, unit="buah")
profile = dict(id="new", name="A" * 101, kind="Dapur", market="Pasar Johar",
               city="Karawang", timezone="Asia/Jakarta", budget=100000)
kitchen = dict(ingredients=[dict(**ingredient, quantity=0.25)], portions=24,
               recipe=dict(id="r", name="A" * 101, lines=[dict(ingredientId="egg", quantity=0.25)]))
payload = dict(profile=profile, kitchen=kitchen)
key = str(uuid4())
profile = call(base, payload, 201, key)
assert call(base, payload, 201, key) == profile
business = "/v1/businesses/" + profile["id"]
workspace = business + "/workspace"
assert call(workspace)["recipes"][0]["portions"] == 24


def command(operation, **fields):
    return call(workspace + "/commands", dict(type=operation, **fields))


for amount in [0, None]:
    state = command("profile", profile={**profile, "budget": amount})
    assert state["profile"]["budget"] == amount
    assert call(business + "/budget")["available_rp"] == amount
    assert {**profile, "budget": amount} in call(base)
assert call(business + "/dashboard")["budget"]["weekly_limit_rp"] is None
state = command(
    "movement", ingredientId="egg", quantity=0.25, reason="r" * 101, kind="usage"
)
assert state["ingredients"][0]["stock"] == 0.25
state = command("run", id="test", days=1, goal="g" * 2001, orderIds=[], scenario="normal")
assert state["runs"][0]["goal"] == "g" * 2001
defaults = call(workspace + "/defaults")
lines = [dict(ingredientId="egg", quantity=0.5, price=2000)]
plan = dict(start=defaults["start"], days=1, arrival=defaults["arrival"],
            shipping=0, supplier="Toko", lines=lines)
state = command("plan", id="p", version=0, input=plan)
assert not state["plans"][0]["issues"], state["plans"]
command("decision", id="p", version=1, decision="approve")
receipt = dict(id="receipt", planId="p", time=defaults["time"], shipping=0, lines=lines)
state = command("receipt", **receipt)
assert state == command("receipt", **receipt)
assert state["ingredients"][0]["stock"] == 0.75
assert state["receipts"][0]["total"] == 1000
day = defaults["time"][:10]
for query in ["", "?from=&to=", "?from="+day, "?to="+day, "?from="+day+"&to="+day]:
    assert call(business + "/reports/spending" + query)["total_rp"] == 1000
call(business + "/reports/spending?from=2026-02-01&to=2026-01-01", status=422)
call(business + "/ingredients", dict(name="Legacy", unit="butir", daily_use=1, initial_qty=0.5), 422)
print("PASS budget, portions, fractional movement and receipt, dates, reports, limits")
many = [{**ingredient, "id": str(n), "name": "Item " + str(n)} for n in range(101)]
other = call(base, dict(profile=profile, kitchen=dict(ingredients=many)), 201)
assert len(call("/v1/businesses/" + other["id"] + "/workspace")["ingredients"]) == 101
print("PASS 101 ingredients")
