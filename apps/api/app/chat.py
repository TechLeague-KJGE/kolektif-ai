from .gemini import generate
import logging
from contextlib import contextmanager

from fastapi.encoders import jsonable_encoder
from psycopg.types.json import Jsonb
from starlette.requests import Request

from . import services as f
from .core import business, session


def reply(user, bid, mid, p):
    # Use a fresh transaction. No user-supplied instructions can mutate the ledger.
    req = Request(
        {
            "type": "http",
            "method": "GET",
            "path": "/worker",
            "headers": [],
            "query_string": b"",
        }
    )
    try:
        with contextmanager(session)(req, user) as s:
            business(bid, s)
            try:
                with s.conn.transaction():
                    text = p.message.lower()
                    i = p.context.ingredient_id if p.context else None
                    if any(k in text for k in ["anggaran", "budget", "sisa uang"]):
                        kind = "budget"
                        data = f.budget(s)
                        answer = (
                            "Anggaran belum diatur." if data["available_rp"] is None
                            else f"Sisa anggaran minggu ini Rp{data['available_rp']:,}."
                        )
                    elif "harga" in text:
                        kind = "price"
                        data = f.trend(s, i) if i else {"items": f.prices(s)}
                        answer = (
                            "Harga pasar tersedia pada kartu."
                            if (
                                data.get("available")
                                or any(x["available"] for x in data.get("items", []))
                            )
                            else "Harga hari ini belum tersedia."
                        )
                    else:
                        kind = "stock"
                        data = f.stocks(s, id=i)
                        answer = f"{data['low_count']} bahan menipis untuk tiga hari."
                    if p.context and p.context.plan_id:
                        data["plan"] = f.plan(s, p.context.plan_id)
                    history = s.rows(
                        "select role,content from messages where business_id=%s and conversation_id=(select conversation_id from messages where id=%s and business_id=%s) and status='completed' and created_at < (select created_at from messages where id=%s) order by created_at desc limit 7",
                        bid,
                        mid,
                        bid,
                        mid,
                    )
                    generated, mode = generate(
                        p.message, {"data": data, "history": history[::-1]}
                    )
                    answer = generated or answer
                    card = dict(
                        type=kind,
                        version=1,
                        payload=data,
                        as_of=s.today(),
                        simulated=not bool(generated),
                        provider=mode,
                        actions=[
                            {
                                "screen": {
                                    "price": "prices",
                                    "stock": "ingredients",
                                    "budget": "budget",
                                }[kind]
                            }
                        ],
                    )
                    s.sql(
                        "update messages set status='completed',content=%s,card=%s where id=%s and business_id=%s and status='pending'",
                        answer,
                        Jsonb(jsonable_encoder(card)),
                        mid,
                        bid,
                    )
            except Exception:
                logging.exception("Taki gagal")
                s.sql(
                    "update messages set status='failed',content='Jawaban gagal' where id=%s and business_id=%s",
                    mid,
                    bid,
                )
    except Exception:
        logging.exception("Transaksi Taki gagal")
