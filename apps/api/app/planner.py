from datetime import datetime, date, timedelta
from decimal import Decimal
from math import ceil
from .core import require
from .gemini import generate


def get(rows, id):
    item = next((r for r in rows if r["id"] == id), None)
    require(item, "Data tidak ditemukan pada usaha ini", 404)
    return item


def unique(lines):
    require(len({l["ingredientId"] for l in lines}) == len(lines), "Bahan berulang")


def demand(w, i, start, days, ids):
    end = str(date.fromisoformat(start) + timedelta(days=days))
    extra = round(
        sum(
            o["portions"] * l["quantity"]
            for o in w["orders"]
            if o["id"] in ids
            and o["status"] == "active"
            and start <= o["readyAt"][:10] < end
            for l in o["lines"]
            if l["ingredientId"] == i["id"]
        ),
        3,
    )
    incoming = round(
        sum(
            l["quantity"] - l["received"]
            for p in w["plans"]
            if p["status"] in ("approved", "partial")
            and p["arrival"] <= start + "T08:00:00"
            for l in p["lines"]
            if l["ingredientId"] == i["id"]
        ),
        3,
    )
    routine = round(i["daily"] * days, 3)
    qty = max(0, round(routine + extra + i["reserve"] - i["stock"] - incoming, 3))
    return qty, routine, extra, incoming


def cost(lines, shipping):
    total = shipping + sum(
        ceil(Decimal(str(l["quantity"])) * l["price"]) for l in lines
    )
    require(total <= 10**12, "Total di luar batas")
    return total


def build(w, spec, id, ids, now, funds, source="manual", previous=None):
    unique(spec["lines"])
    issues = []
    if spec["start"] < now[:10]:
        issues.append("Tanggal produksi sudah lewat.")
    if spec["arrival"] > spec["start"] + "T08:00:00":
        issues.append("Kiriman setelah pukul 08.00. Revisi jadwal.")
    if spec["arrival"] < now:
        issues.append("Waktu kirim sudah lewat.")
    lines = []
    for l in spec["lines"]:
        i = get(w["ingredients"], l["ingredientId"])
        q, r, e, inc = demand(w, i, spec["start"], spec["days"], ids)
        if l["quantity"] < q:
            issues.append(i["name"] + ": jumlah kurang.")
        if i["stock"] + l["quantity"] + inc > i["capacity"]:
            issues.append(i["name"] + ": kapasitas terlampaui.")
        if spec["days"] > i["shelfDays"]:
            issues.append(i["name"] + ": daya simpan kurang.")
        require(max(e, r, l["quantity"]) <= 100000)
        lines.append(
            dict(
                **{k: l[k] for k in ("ingredientId", "quantity", "price")},
                name=i["name"],
                unit=i["unit"],
                received=0,
                stock=i["stock"],
                routine=r,
                extra=e,
                reserve=i["reserve"],
            )
        )
    total = cost(lines, spec["shipping"])
    if funds is not None and total > funds:
        issues.append(f"Dana kurang Rp{total-funds}.")
    old = previous or {}
    return dict(
        id=id,
        version=old.get("version", 0) + 1,
        revision=w["revision"],
        createdAt=now,
        status="draft",
        source=source,
        orderIds=ids,
        lines=lines,
        issues=issues,
        total=total,
        previousTotal=old.get("total"),
        decisions=old.get("decisions", []),
        **{k: spec[k] for k in ("days", "start", "arrival", "shipping", "supplier")},
    )


def finish(w, run, now, funds):
    start = str(date.fromisoformat(now[:10]) + timedelta(days=int(now[11:16] >= "08:00")))
    needs = {}
    for i in w["ingredients"]:
        q, *_ = demand(w, i, start, run["days"], run["orderIds"])
        if q:
            needs[i["id"]] = q
    if not needs:
        run.update(
            status="completed",
            step=(
                "Stok mencukupi."
                if w["ingredients"]
                else "Belum ada bahan. Lengkapi dapur."
            ),
        )
        return
    groups = {}
    for q in w["quotes"]:
        if (
            q["ingredientId"] in needs
            and q["shipping"] is not None
            and q["arrival"]
            and q["arrival"] >= now
            and q["validUntil"] >= now
        ):
            group = groups.setdefault(q["supplier"], {})
            key = q["ingredientId"]
            if key not in group or q["price"] < group[key]["price"]:
                group[key] = q
    candidates = []
    for supplier, group in groups.items():
        if group.keys() != needs.keys():
            continue
        spec = dict(
            start=start,
            days=run["days"],
            supplier=supplier,
            shipping=max(q["shipping"] for q in group.values()),
            arrival=max(q["arrival"] for q in group.values()),
            lines=[
                dict(ingredientId=k, quantity=v, price=group[k]["price"])
                for k, v in needs.items()
            ],
        )
        candidates.append(
            build(w, spec, "plan-" + run["id"], run["orderIds"], now, funds, "agent")
        )
    if not candidates:
        run.update(
            status="failed",
            step="Lengkapi harga, ongkir, masa berlaku dan kedatangan dari satu pemasok untuk semua kebutuhan.",
        )
        return
    plan = min(candidates, key=lambda p: (len(p["issues"]), p["total"]))
    require(not any(p["id"] == plan["id"] for p in w["plans"]), "ID sudah dipakai", 409)
    explanation, mode = generate(run["goal"], {"draf": plan, "tersedia": funds})
    run.update(
        status="completed",
        planId=plan["id"],
        provider=mode,
        step=f"Draf Rp{plan['total']}. "
        + " ".join(plan["issues"])
        + " "
        + (explanation or "Perhitungan lokal tanpa penjelasan Gemini."),
    )
    w["plans"].insert(0, plan)
