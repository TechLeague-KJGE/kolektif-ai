import hashlib
import json
import os
from datetime import datetime
from decimal import Decimal
from typing import Annotated
from uuid import UUID
from zoneinfo import ZoneInfo

import httpx
import psycopg
from fastapi import Depends, Header, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.security import HTTPBearer
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb


def require(ok, msg="Input tidak valid", code=422):
    if not ok:
        raise HTTPException(code, msg)


def identity(token=Depends(HTTPBearer(auto_error=False))):
    require(token, "Login diperlukan", 401)
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY")
    require(url and key, "Atur Supabase", 503)
    try:
        r = httpx.get(
            url.rstrip("/") + "/auth/v1/user",
            headers={"apikey": key, "Authorization": "Bearer " + token.credentials},
            timeout=8,
        )
        if r.status_code in (401, 403, 429):
            raise HTTPException(r.status_code, "Periksa sesi")
        r.raise_for_status()
        user = r.json()
        UUID(user["id"])
        return user
    except (httpx.HTTPError, ValueError, KeyError):
        raise HTTPException(502, "Supabase tidak tersedia")


def digest(x):
    return hashlib.sha256(
        json.dumps(x, sort_keys=True, default=str).encode()
    ).hexdigest()


class Session:
    def __init__(self, conn, user):
        self.conn = conn
        self.user = user
        self.uid = UUID(user["id"])
        self.b = None

    def sql(self, q, *args):
        return self.conn.execute(q, args)

    def rows(self, q, *args):
        return self.sql(q, *args).fetchall()

    def one(self, q, *args):
        row = self.sql(q, *args).fetchone()
        require(row, "Data tidak ditemukan", 404)
        return row

    def insert(self, table, **data):
        # Nama tabel dan kolom hanya berasal dari kode atau model dengan extra=forbid.
        if self.b and table != "businesses":
            data["business_id"] = self.b
        return self.one(
            f"insert into {table} ({','.join(data)}) values ({','.join(['%s'] * len(data))}) returning *",
            *data.values(),
        )

    def today(self):
        return datetime.now(ZoneInfo(self.biz["timezone"])).date()

    def step(self, n):
        self.sql(
            "update businesses set onboarding_step=greatest(onboarding_step,%s) where id=%s",
            n,
            self.b,
        )

    def event(self, kind, key, title, body, target):
        self.sql(
            """insert into notifications(business_id,kind,event_key,title,body,target)
   values(%s,%s,%s,%s,%s,%s) on conflict do nothing""",
            self.b,
            kind,
            key,
            title,
            body,
            Jsonb(jsonable_encoder(target)),
        )

    def once(self, body, fn, status=201):
        h = digest(body.model_dump(mode="json"))
        row = self.sql(
            "select * from request_keys where actor_id=%s and operation=%s and key=%s",
            self.uid,
            self.op,
            self.key,
        ).fetchone()
        if row:
            require(
                row["body_hash"] == h,
                "Idempotency-Key sudah dipakai untuk input lain",
                409,
            )
            return row["response"]
        result = jsonable_encoder(fn(), custom_encoder={Decimal: float})
        self.insert(
            "request_keys",
            actor_id=self.uid,
            operation=self.op,
            key=self.key,
            body_hash=h,
            http_status=status,
            response=Jsonb(result),
        )
        self.conn.commit()  # Publish pending message before background task starts.
        return result


def session(request: Request, user=Depends(identity)):
    dsn = os.getenv("DATABASE_URL")
    require(dsn, "Atur DATABASE_URL", 503)
    try:
        with psycopg.connect(
            dsn, row_factory=dict_row, connect_timeout=6, prepare_threshold=None
        ) as conn:
            s = Session(conn, user)
            s.sql("set local role takita_api")
            s.sql("set local search_path=pg_catalog,public")
            s.sql("set local lock_timeout='5s'")
            s.sql(
                "select set_config('request.jwt.claim.sub',%s,true),set_config('request.jwt.claims',%s,true)",
                str(s.uid),
                json.dumps({"sub": str(s.uid), "role": "authenticated"}),
            )
            require(
                s.one("select auth.uid() as id")["id"] == s.uid,
                "Sesi database salah",
                403,
            )
            if request.method != "GET":
                s.sql(
                    "select pg_advisory_xact_lock(hashtextextended(%s,0))", str(s.uid)
                )
            meta = user.get("user_metadata") or {}
            owner = (
                str(
                    meta.get("owner_name")
                    or meta.get("full_name")
                    or user.get("email")
                    or "Pemilik"
                ).strip()
                or "Pemilik"
            )
            s.sql(
                "insert into profiles(id,owner_name) values(%s,%s) on conflict do nothing",
                s.uid,
                owner,
            )
            s.profile = s.one("select * from profiles where id=%s", s.uid)
            s.op = request.method + " " + request.url.path
            s.key = request.headers.get("Idempotency-Key")
            yield s
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, "Data sudah ada")
    except (psycopg.IntegrityError, psycopg.DataError):
        raise HTTPException(422, "Periksa nilai dan relasi data")
    except psycopg.errors.InsufficientPrivilege:
        raise HTTPException(403, "Akses ditolak")
    except psycopg.OperationalError:
        raise HTTPException(503, "Database sibuk atau tidak tersedia")


DB = Annotated[Session, Depends(session)]


def business(business_id: UUID, s: DB):
    s.b = business_id
    s.biz = s.one("select * from businesses where id=%s", s.b)
    return s


Biz = Annotated[Session, Depends(business)]
Key = Annotated[
    str, Header(alias="Idempotency-Key", min_length=1, max_length=160, pattern=r"\S")
]
