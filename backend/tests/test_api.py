"""
tests/test_api.py  —  API endpoint tests using Flask test client.
Run with: pytest tests/test_api.py -v
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from app import app

VALID_PAYLOAD = {
    "car_name": "Honda City", "year": 2019, "present_price": 8.5,
    "kms_driven": 45000, "Fuel_Type": "Petrol",
    "Seller_Type": "Individual", "Transmission": "Manual", "owner": 0,
}

@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c

# ── Health ─────────────────────────────────────────────────────────────────────
def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json["status"] == "ok"

# ── Predict ────────────────────────────────────────────────────────────────────
def test_predict_valid(client):
    r = client.post("/api/predict", json=VALID_PAYLOAD)
    # 200 if model loaded, 503 if artifacts missing (CI without trained model)
    assert r.status_code in (200, 503)
    if r.status_code == 200:
        data = r.json
        assert "predicted_price" in data
        assert "price_range"     in data
        assert "segment"         in data
        assert data["predicted_price"] > 0

def test_predict_missing_field(client):
    bad = {k: v for k, v in VALID_PAYLOAD.items() if k != "year"}
    r   = client.post("/api/predict", json=bad)
    assert r.status_code == 422
    assert "details" in r.json

def test_predict_invalid_fuel(client):
    bad = {**VALID_PAYLOAD, "Fuel_Type": "Electric"}
    r   = client.post("/api/predict", json=bad)
    assert r.status_code == 422

def test_predict_bad_json(client):
    r = client.post("/api/predict", data="not-json",
                    content_type="text/plain")
    assert r.status_code == 400

def test_predict_year_out_of_range(client):
    bad = {**VALID_PAYLOAD, "year": 1800}
    r   = client.post("/api/predict", json=bad)
    assert r.status_code == 422

# ── Metrics ────────────────────────────────────────────────────────────────────
def test_metrics(client):
    r = client.get("/api/model/metrics")
    assert r.status_code in (200, 404)   # 404 if metrics.json not yet generated
    if r.status_code == 200:
        data = r.json
        assert "rmse" in data
        assert "r2"   in data

# ── 404 handler ────────────────────────────────────────────────────────────────
def test_404(client):
    r = client.get("/api/nonexistent")
    assert r.status_code == 404
    assert "error" in r.json

# ── Method not allowed ─────────────────────────────────────────────────────────
def test_405(client):
    r = client.get("/api/predict")   # GET on a POST-only route
    assert r.status_code == 405
