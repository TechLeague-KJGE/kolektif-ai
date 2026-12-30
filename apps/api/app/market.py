from datetime import datetime
from typing import Literal
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter
from pydantic import Field

from .core import DB, require
from .models import Model, Text

router = APIRouter(prefix="/v1/market-signals", tags=["Market review"])


class Review(Model):
    id: UUID
    version: int = Field(gt=0)
    decision: Literal["verified", "rejected"]
    reason: str = Field(min_length=3)
    sourceReviewed: bool


columns = """
 id,version,title,ingredient,city,category,summary,source,evidence,
 event_at as "eventAt",published_at as "publishedAt",expires_at as "expiresAt",
 case when status in ('pending','verified') and expires_at <
 (now() at time zone 'Asia/Jakarta')::date then 'expired' else status end as status,
 reason,reviewer,decided_at as "decidedAt"
"""


def reviewer(s):
    require((s.user.get("app_metadata") or {}).get("role") == "reviewer",
            "Akses khusus peninjau", 403)
    s.sql("set local takita.reviewer='yes'")


@router.get("")
def signals(s: DB):
    reviewer(s)
    return s.rows(f"select {columns} from market_signals order by published_at desc,id")


@router.get("/active")
def active(s: DB, ingredient: Text, city: Text):
    # The reviewing privilege is never enabled on this route.
    return s.rows(f"""select {columns} from market_signals
        where ingredient=%s and city=%s and status='verified'
        and (now() at time zone 'Asia/Jakarta')::date between published_at and expires_at
        order by published_at desc,id""", ingredient, city)


@router.post("/review")
def review(s: DB, p: Review):
    reviewer(s)
    row = s.one("select * from market_signals where id=%s", p.id)
    require(row["version"] == p.version and row["status"] == "pending",
            "Keputusan berubah. Muat ulang informasi.", 409)
    today = datetime.now(ZoneInfo("Asia/Jakarta")).date()
    require(row["expires_at"] >= today, "Informasi kedaluwarsa", 409)
    if p.decision == "verified":
        require(p.sourceReviewed and row["evidence"].strip() and row["source"].strip(),
                "Periksa dokumen sumber dahulu")
    result = s.sql(f"""update market_signals set status=%s, reason=%s,
        source_reviewed=%s, reviewer=auth.uid(), decided_at=now(), version=version+1
        where id=%s and version=%s and status='pending'
        and expires_at >= (now() at time zone 'Asia/Jakarta')::date
        returning {columns}""", p.decision, p.reason, p.sourceReviewed, p.id, p.version).fetchone()
    require(result, "Muat ulang informasi", 409)
    return result
