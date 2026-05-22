"""
predict.py  —  Load artifacts and run inference for a single car.
               Can be used standalone or imported by app.py.
"""

import os, json
import numpy as np
import pandas as pd
import joblib

BASE_DIR      = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR     = os.path.join(BASE_DIR, "model")
MODEL_PATH    = os.path.join(MODEL_DIR, "xgb_model.pkl")
SCALER_PATH   = os.path.join(MODEL_DIR, "scaler.pkl")
ENCODERS_PATH = os.path.join(MODEL_DIR, "encoders.pkl")
FEATURES_PATH = os.path.join(MODEL_DIR, "features.json")

CAT_COLS  = ["Fuel_Type", "Seller_Type", "Transmission"]
NUM_COLS  = ["kms_driven", "present_price", "car_age"]
CURR_YEAR = 2025

def load_artifacts():
    model    = joblib.load(MODEL_PATH)
    scaler   = joblib.load(SCALER_PATH)
    encoders = joblib.load(ENCODERS_PATH)
    with open(FEATURES_PATH) as f:
        features = json.load(f)
    return model, scaler, encoders, features

def predict_price(raw: dict) -> dict:
    model, scaler, encoders, feature_cols = load_artifacts()
    df = pd.DataFrame([raw])
    df["car_age"] = CURR_YEAR - df["year"].astype(int)
    df.drop(columns=["year", "car_name"], errors="ignore", inplace=True)
    for col, le in encoders.items():
        if col in df.columns:
            def _safe(val, le=le):
                try:    return int(le.transform([str(val)])[0])
                except: return -1
            df[col] = df[col].apply(_safe)
    df = df.reindex(columns=feature_cols, fill_value=0)
    scale_targets = [c for c in NUM_COLS if c in df.columns]
    df[scale_targets] = scaler.transform(df[scale_targets])
    price = round(float(max(0.0, model.predict(df.values)[0])), 2)
    return {
        "predicted_price": price,
        "price_range":     {"low": round(max(0, price - 0.31), 2), "high": round(price + 0.31, 2)},
        "segment":         "Budget" if price < 5 else "Mid-range" if price < 15 else "Premium",
    }

if __name__ == "__main__":
    sample = {
        "car_name": "Honda City", "year": 2019, "present_price": 8.5,
        "kms_driven": 45000, "Fuel_Type": "Petrol",
        "Seller_Type": "Individual", "Transmission": "Manual", "owner": 0,
    }
    print(predict_price(sample))
