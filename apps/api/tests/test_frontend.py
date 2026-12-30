import os
import unittest
from unittest.mock import Mock, patch
from uuid import uuid4

import httpx
from fastapi.testclient import TestClient

from app.core import session
from app.main import app


class FrontendTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.db = Mock()
        self.db.user = {"user_metadata": {"role": "reviewer"}}
        overrides = patch.dict(app.dependency_overrides, {session: lambda: self.db})
        overrides.start()
        self.addCleanup(overrides.stop)

    def test_frontend_commands(self):
        path = "/v1/businesses/{business_id}/workspace/commands"
        body = app.openapi()["paths"][path]["post"]["requestBody"]
        types = body["content"]["application/json"]["schema"]["discriminator"]["mapping"]
        self.assertEqual(set(types), set(
            "profile ingredient movement recipe order quote plan decision receipt run "
            "continue-run finish-run read-notifications alert-rule".split()
        ))

    def test_reviewer(self):
        path = "/v1/market-signals"
        self.assertEqual(self.client.get(path).status_code, 403)
        self.db.user["app_metadata"] = {"role": "reviewer"}
        self.db.rows.return_value = []
        self.assertEqual(self.client.get(path).json(), [])
        body = dict(id=str(uuid4()), version=1, decision="verified",
                    reason="Bukti sesuai", sourceReviewed=False)
        from datetime import date
        self.db.one.return_value = dict(version=1, status="pending", expires_at=date.max,
                                        evidence="dokumen", source="pasar")
        self.assertEqual(self.client.post(path+"/review", json=body).status_code, 422)
        self.db.one.return_value["version"] = 2
        self.assertEqual(self.client.post(path+"/review", json=body).status_code, 409)

    @patch.dict(os.environ, SUPABASE_URL="https://example.test", SUPABASE_PUBLISHABLE_KEY="key")
    @patch("app.accounts.httpx.request")
    def test_forms(self, request):
        request.return_value = httpx.Response(200, json={"access_token": "sample"},
                                             request=httpx.Request("POST", "https://example.test"))
        data = dict(name="Dina", email="dina@example.test", password="  secret  ",
                    confirmPassword="  secret  ", mode="register")
        post = self.client.post
        response = post("/v1/auth/register", json=data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(request.call_args.kwargs["json"], dict(
            email=data["email"], password=data["password"], data={"owner_name": "Dina"}))
        self.assertEqual(post("/v1/auth/login", json={**data, "mode":"login"}).status_code, 200)
        self.assertEqual(post("/v1/auth/recover", json={"email":data["email"]}).status_code, 200)
        verified = post("/v1/auth/verify-recovery", json={"token_hash": "sample"})
        self.assertEqual(verified.status_code, 200)
        self.assertTrue(request.call_args.args[1].endswith("/auth/v1/verify"))
        self.assertEqual(request.call_args.kwargs["json"], {"type": "recovery", "token_hash": "sample"})
        self.assertEqual(verified.headers["cache-control"], "no-store")
        reset = dict(password="secret", confirmation="secret")
        self.assertEqual(post("/v1/auth/reset", json=reset).status_code, 401)
        headers = {"Authorization": "Bearer token"}
        self.assertEqual(post("/v1/auth/reset", headers=headers, json=reset).status_code, 200)
        self.assertEqual(request.call_args.kwargs["headers"]["Authorization"], "Bearer token")
        self.assertEqual(post("/v1/auth/logout", headers=headers).status_code, 200)
        r = post("/v1/auth/register", json={**data, "confirmPassword":"wrong"})
        self.assertEqual(r.status_code, 422)
        self.assertNotIn("secret", r.text)
        r = post("/v1/auth/login", json={"password":{"bad":"secret"}})
        self.assertEqual(r.status_code, 422)
        self.assertNotIn("secret", r.text)

    def test_date_rollover(self):
        from datetime import datetime
        from app.workspace import form_defaults

        values = form_defaults(datetime.fromisoformat("2026-12-31T23:57:36+09:00"))
        self.assertEqual(values["start"], "2027-01-01")
        self.assertEqual(values["arrival"], "2027-01-01T07:00")
        self.assertEqual(values["time"], "2026-12-31T23:57")

    def test_recovery_rejects_expired_link(self):
        with patch.dict(os.environ, SUPABASE_URL="https://example.test", SUPABASE_PUBLISHABLE_KEY="key"):
            with patch("app.accounts.httpx.request", return_value=httpx.Response(403)):
                r = self.client.post("/v1/auth/verify-recovery", json={"token_hash": "expired-secret"})
                self.assertEqual(r.status_code, 400)
                self.assertNotIn("expired-secret", r.text)

    def test_cors(self):
        r = self.client.options("/v1/workspace/businesses", headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization,content-type,idempotency-key",
        })
        self.assertEqual(r.status_code, 200)
