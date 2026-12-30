import os
import httpx
from fastapi import Header, HTTPException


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
            res = await client.get(
                url.rstrip("/") + "/rest/v1/businesses?select=id,name", headers=headers
            )
            if res.status_code in (401, 403):
                raise HTTPException(res.status_code, "Periksa sesi dan izin")
            res.raise_for_status()
            return res.json()
        except (httpx.HTTPError, ValueError):
            raise HTTPException(502, "Gagal membaca data usaha")
