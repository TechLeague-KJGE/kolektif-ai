import os
from decimal import ROUND_CEILING, Decimal

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .accounts import router as accounts_router
from .market import router as market_router
from .workspace import onboarding, router as agent_router
from .routes import router

load_dotenv()
app = FastAPI(title="Kolektif AI", version="0.5.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "WEB_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
    ).split(","),
    allow_methods=["GET", "POST", "PATCH", "PUT"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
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
    return {
        "synthetic": True,
        "prices": [38500, 38000, 39200, 38700, 39800, 39400, 39000],
    }


@app.post("/v1/demo/estimate")
def estimate(p: Plan):
    extra = Decimal(p.portions * p.grams) / 1000
    kg = max(Decimal(0), p.daily * p.days + extra + p.reserve - p.stock - p.incoming)
    cost = int((kg * p.price).to_integral_value(rounding=ROUND_CEILING))
    total = cost + p.other + p.shipping
    return {
        "kg": float(kg),
        "cost": cost,
        "total": total,
        "balance": p.budget - total,
        "within_budget": total <= p.budget,
    }


if (
    not os.getenv("DATABASE_URL")
    and os.getenv("SUPABASE_URL")
    and os.getenv("SUPABASE_PUBLISHABLE_KEY")
):
    # Compatibility for existing PostgREST-only deployments.
    from .legacy import businesses

    app.get("/v1/businesses")(businesses)
    # Filter the application copy so reloading with a DSN restores the SQL route.
    app.include_router(router)
    app.router.routes[:] = [
        r for r in app.router.routes
        if not (r.path == "/v1/businesses" and "GET" in r.methods and r.endpoint is not businesses)
    ]
else:
    app.include_router(router)
app.include_router(agent_router)
app.include_router(onboarding)
app.include_router(market_router)
app.include_router(accounts_router)


@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    if request.url.path.startswith("/v1/auth/"):
        return JSONResponse({"detail": "Periksa input akun"}, status_code=422)
    return await request_validation_exception_handler(request, exc)
