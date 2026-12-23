import os
from decimal import Decimal, ROUND_CEILING

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="Kolektif AI", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("WEB_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


class Plan(BaseModel):
    stock: Decimal = Field(ge=0, le=100000, decimal_places=3)
    daily: Decimal = Field(ge=0, le=100000, decimal_places=3)
    days: int = Field(ge=1, le=7)
    portions: int = Field(ge=0, le=100000)
    grams: int = Field(ge=0, le=10000)
    reserve: Decimal = Field(ge=0, le=100000, decimal_places=3)
    incoming: Decimal = Field(ge=0, le=100000, decimal_places=3)
    price: int = Field(gt=0, le=10**9)
    other: int = Field(ge=0, le=10**12)
    shipping: int = Field(ge=0, le=10**12)
    budget: int = Field(ge=0, le=10**12)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/v1/demo/prices")
def prices():
    return {"synthetic": True, "prices": [38500, 38000, 39200, 38700, 39800, 39400, 39000]}


@app.post("/v1/demo/estimate")
def estimate(p: Plan):
    extra = Decimal(p.portions * p.grams) / 1000
    kg = max(Decimal(0), p.daily * p.days + extra + p.reserve - p.stock - p.incoming)
    cost = int((kg * p.price).to_integral_value(rounding=ROUND_CEILING))
    total = cost + p.other + p.shipping
    return {"kg": float(kg), "cost": cost, "total": total,
            "balance": p.budget - total, "within_budget": total <= p.budget}


@app.get("/v1/businesses")
async def businesses(authorization: str = Header(default="")):
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY")
    if not url or not key:
        raise HTTPException(503, "Supabase belum diatur")
    if not authorization.startswith("Bearer ") or not authorization[7:].strip():
        raise HTTPException(401, "Login diperlukan")
    headers = {"apikey": key, "Authorization": authorization}
    async with httpx.AsyncClient(timeout=8) as client:
        try:
            res = await client.get(url.rstrip("/") + "/rest/v1/businesses?select=id,name", headers=headers)
            if res.status_code in (401, 403):
                raise HTTPException(res.status_code, "Periksa sesi dan izin")
            res.raise_for_status()
            return res.json()
        except (httpx.HTTPError, ValueError):
            raise HTTPException(502, "Gagal membaca data usaha")
