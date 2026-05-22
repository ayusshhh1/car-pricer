"""
tests/test_model.py  —  Model validation: metrics thresholds + preprocessing.
Run with: pytest tests/test_model.py -v
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import json
import pytest
import numpy as np

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "model")

@pytest.mark.skipif(
    not os.path.exists(os.path.join(MODEL_DIR, "metrics.json")),
    reason="metrics.json not found — run train.py first"
)
def test_model_r2_above_threshold():
    with open(os.path.join(MODEL_DIR, "metrics.json")) as f:
        m = json.load(f)
    assert m["r2"] >= 0.90, f"R² {m['r2']} below threshold 0.90"

@pytest.mark.skipif(
    not os.path.exists(os.path.join(MODEL_DIR, "metrics.json")),
    reason="metrics.json not found"
)
def test_model_rmse_below_threshold():
    with open(os.path.join(MODEL_DIR, "metrics.json")) as f:
        m = json.load(f)
    assert m["rmse"] <= 3.0, f"RMSE {m['rmse']} above threshold 3.0"

@pytest.mark.skipif(
    not os.path.exists(os.path.join(MODEL_DIR, "xgb_model.pkl")),
    reason="xgb_model.pkl not found"
)
def test_model_output_is_positive():
    from predict import predict_price
    result = predict_price({
        "car_name": "Maruti Swift", "year": 2020, "present_price": 5.5,
        "kms_driven": 20000, "Fuel_Type": "Petrol",
        "Seller_Type": "Individual", "Transmission": "Manual", "owner": 0,
    })
    assert result["predicted_price"] > 0

@pytest.mark.skipif(
    not os.path.exists(os.path.join(MODEL_DIR, "xgb_model.pkl")),
    reason="xgb_model.pkl not found"
)
def test_higher_km_lowers_price():
    """More kms driven should generally result in a lower price."""
    from predict import predict_price
    base = {"car_name": "Honda City", "year": 2019, "present_price": 8.5,
            "Fuel_Type": "Petrol", "Seller_Type": "Individual",
            "Transmission": "Manual", "owner": 0}
    low_km  = predict_price({**base, "kms_driven": 10000})
    high_km = predict_price({**base, "kms_driven": 150000})
    assert low_km["predicted_price"] >= high_km["predicted_price"]
