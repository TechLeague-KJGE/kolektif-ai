"""Form endpoints backed by Supabase Auth. Never persist passwords locally."""
import os
from typing import Annotated, Literal

import httpx
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer
from pydantic import BaseModel, ConfigDict, Field, SecretStr, StringConstraints

from .core import require

router = APIRouter(prefix="/v1/auth", tags=["Auth"])
Email = Annotated[str, StringConstraints(strip_whitespace=True, max_length=254,
                                       pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]


class Address(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: Email


class Login(Address):
    mode: Literal["login"] = "login"
    password: SecretStr = Field(min_length=1)
    name: str = ""
    confirmPassword: SecretStr = SecretStr("")


class Register(Address):
    mode: Literal["register"] = "register"
    name: str = Field(min_length=1)
    password: SecretStr = Field(min_length=1)
    confirmPassword: SecretStr


class RecoveryLink(BaseModel):
    token_hash: SecretStr = Field(min_length=1)


class Reset(BaseModel):
    model_config = ConfigDict(extra="forbid")
    password: SecretStr = Field(min_length=1)
    confirmation: SecretStr


def send(path, payload, token=None):
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY")
    require(url and key, "Atur Supabase", 503)
    headers = {"apikey": key}
    if token:
        headers["Authorization"] = "Bearer " + token
    try:
        r = httpx.request("PUT" if path == "user" else "POST",
                          url.rstrip("/") + "/auth/v1/" + path,
                          headers=headers, json=payload, timeout=8)
        if r.status_code == 429:
            raise HTTPException(429, "Terlalu banyak permintaan")
        if r.is_client_error:
            if path == "signup":
                try:
                    body = r.json()
                except ValueError:
                    body = {}
                code = body.get("code") if isinstance(body, dict) else None
                messages = {
                    "weak_password": "Kata sandi belum memenuhi kebijakan Supabase.",
                    "email_address_invalid": "Gunakan alamat email yang valid untuk pendaftaran.",
                    "signup_disabled": "Pendaftaran akun dinonaktifkan di Supabase.",
                    "email_provider_disabled": "Pendaftaran melalui email dinonaktifkan di Supabase.",
                }
                if isinstance(code, str) and code in messages:
                    raise HTTPException(400, messages[code])
            raise HTTPException(401 if token or path.startswith("token") else 400,
                                "Periksa data akun atau sesi")
        r.raise_for_status()
        return JSONResponse(r.json() if r.content else {}, headers={"Cache-Control": "no-store"})
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Supabase tidak tersedia")


@router.post("/login")
def login(p: Login):
    return send("token?grant_type=password", dict(email=p.email, password=p.password.get_secret_value()))


@router.post("/register")
def register(p: Register):
    require(p.name.strip() and p.password == p.confirmPassword, "Periksa nama dan konfirmasi sandi")
    return send("signup", dict(email=p.email, password=p.password.get_secret_value(),
                               data={"owner_name": p.name.strip()}))


@router.post("/recover")
def recover(p: Address):
    send("recover", dict(email=p.email))
    return {"ok": True}


@router.post("/verify-recovery")
def verify_recovery(p: RecoveryLink):
    return send("verify", {"type": "recovery", "token_hash": p.token_hash.get_secret_value()})


@router.post("/reset")
def reset(p: Reset, token=Depends(HTTPBearer(auto_error=False))):
    require(token, "Sesi pemulihan diperlukan", 401)
    require(p.password == p.confirmation, "Konfirmasi sandi tidak sama")
    send("user", dict(password=p.password.get_secret_value()), token.credentials)
    return {"ok": True}


@router.post("/logout")
def logout(token=Depends(HTTPBearer(auto_error=False))):
    require(token, "Sesi diperlukan", 401)
    send("logout?scope=local", {}, token.credentials)
    return {"ok": True}
