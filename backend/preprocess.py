"""
preprocess.py  —  Data ingestion, cleaning, feature engineering,
                   encoding and scaling pipeline.
"""

import os
import pandas as pd
import numpy as np
import joblib
from sklearn.preprocessing import LabelEncoder, StandardScaler

BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
DATA_PATH  = os.path.join(BASE_DIR, "data", "car_data.csv")
ARTIFACTS  = os.path.join(BASE_DIR, "model")

CAT_COLS   = ["Fuel_Type", "Seller_Type", "Transmission"]
NUM_COLS   = ["kms_driven", "present_price", "car_age"]
TARGET_COL = "selling_price"
CURR_YEAR  = 2025

# ── Load & clean ──────────────────────────────────────────────────────────────
def load_and_clean(path: str = DATA_PATH) -> pd.DataFrame:
    df = pd.read_csv(path)
    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
    rename_map = {
        "selling_price": "selling_price", "present_price": "present_price",
        "kms_driven": "kms_driven", "fuel_type": "Fuel_Type",
        "seller_type": "Seller_Type", "transmission": "Transmission",
    }
    df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns}, inplace=True)
    df.drop_duplicates(inplace=True)
    df.dropna(subset=["selling_price", "present_price", "kms_driven", "year"], inplace=True)
    return df

# ── Feature engineering ───────────────────────────────────────────────────────
def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["car_age"] = CURR_YEAR - df["year"].astype(int)
    df.drop(columns=["year", "car_name"], errors="ignore", inplace=True)
    return df

# ── Encoders ──────────────────────────────────────────────────────────────────
def fit_encoders(df: pd.DataFrame) -> dict:
    encoders = {}
    for col in CAT_COLS:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str))
        encoders[col] = le
    return encoders

def apply_encoders(df: pd.DataFrame, encoders: dict) -> pd.DataFrame:
    df = df.copy()
    for col, le in encoders.items():
        def _safe(val, le=le):
            try:    return le.transform([str(val)])[0]
            except: return -1
        df[col] = df[col].apply(_safe)
    return df

# ── Full pipeline (called by train.py) ───────────────────────────────────────
def run_full_pipeline(path: str = DATA_PATH):
    os.makedirs(ARTIFACTS, exist_ok=True)
    df = load_and_clean(path)
    print(f"[preprocess] {len(df)} rows after cleaning.")
    df = engineer_features(df)
    encoders = fit_encoders(df)
    joblib.dump(encoders, os.path.join(ARTIFACTS, "encoders.pkl"))
    X = df.drop(columns=[TARGET_COL])
    y = df[TARGET_COL]
    scaler = StandardScaler()
    X[NUM_COLS] = scaler.fit_transform(X[NUM_COLS])
    joblib.dump(scaler, os.path.join(ARTIFACTS, "scaler.pkl"))
    # Save feature column order
    import json
    with open(os.path.join(ARTIFACTS, "features.json"), "w") as f:
        json.dump(list(X.columns), f)
    print(f"[preprocess] Features: {list(X.columns)}")
    return X, y, encoders, scaler

if __name__ == "__main__":
    X, y, _, _ = run_full_pipeline()
    print(X.head())
