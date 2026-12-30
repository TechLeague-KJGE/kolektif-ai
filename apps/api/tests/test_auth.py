import os
import unittest
from unittest.mock import patch
import httpx
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from app.core import identity


@patch.dict(
    os.environ, SUPABASE_URL="https://example.test", SUPABASE_PUBLISHABLE_KEY="public"
)
class AuthTests(unittest.TestCase):
    @patch("app.core.httpx.get")
    def test_auth(self, get):
        token = HTTPAuthorizationCredentials(scheme="Bearer", credentials="opaque")
        for code in (401, 403, 429):
            get.return_value = httpx.Response(code)
            with self.assertRaises(HTTPException) as err:
                identity(token)
            self.assertEqual(err.exception.status_code, code)
        get.return_value = httpx.Response(
            200,
            json={"id": "00000000-0000-4000-8000-000000000001"},
            request=httpx.Request("GET", "https://example.test"),
        )
        self.assertTrue(identity(token)["id"].endswith("1"))
        self.assertEqual(
            get.call_args.kwargs["headers"]["Authorization"], "Bearer opaque"
        )
