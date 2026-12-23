import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
sample = dict(daily=3.5, days=3, portions=50, grams=70, stock=7, reserve=3.5,
              incoming=0, price=39000, other=288000, shipping=2500, budget=700000)


class Tests(unittest.TestCase):
    def post(self, **changes):
        return client.post("/v1/demo/estimate", json={**sample, **changes})

    def test_exact(self):
        self.assertEqual(self.post().json(), dict(kg=10.5, cost=409500,
                         total=700000, balance=0, within_budget=True))

    def test_over(self):
        self.assertFalse(self.post(shipping=2501).json()["within_budget"])

    def test_surplus(self):
        self.assertEqual(self.post(incoming=12).json()["kg"], 0)

    def test_invalid(self):
        self.assertEqual(self.post(stock=-1).status_code, 422)

    @patch.dict("os.environ", SUPABASE_URL="https://example.org", SUPABASE_PUBLISHABLE_KEY="test")
    def test_private(self):
        self.assertEqual(client.get("/v1/businesses").status_code, 401)
