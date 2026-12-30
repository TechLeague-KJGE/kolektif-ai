"""Hanya untuk database uji lokal. Tidak disalin ke image API produksi."""

import os

from fastapi import Depends
from fastapi.security import HTTPBearer
from psycopg.conninfo import conninfo_to_dict

from app.core import identity, require
from app.main import app


def local_identity(token=Depends(HTTPBearer(auto_error=False))):
    d = conninfo_to_dict(os.environ["DATABASE_URL"])
    require(
        d.get("host") in ("localhost", "127.0.0.1", "db")
        and d.get("dbname") == "takita_test"
        and d.get("user") == "takita_local",
        "Gunakan database uji",
        503,
    )
    require(
        token and token.credentials in ["demo-a", "demo-b"], "Token demo salah", 401
    )
    n = 1 if token.credentials == "demo-a" else 2
    return {
        "id": f"00000000-0000-4000-8000-00000000000{n}",
        "email": f"demo{n}@example.test",
        "user_metadata": {"owner_name": f"Demo {n}"},
    }


app.dependency_overrides[identity] = local_identity
