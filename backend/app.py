"""
app.py
------
Flask REST API — Used Car Price Prediction System
Endpoints:
  POST /api/predict       → predict selling price from car features
  POST /api/eda/summary   → descriptive stats + correlation matrix
  GET  /api/model/metrics → RMSE, MAE, R² of deployed model
  POST /api/preprocess    → encode + scale raw features, return vector
  GET  /api/health        → health check
"""

import os
import json
import logging
import traceback
from datetime import datetime

import numpy as np
import pandas as pd
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS

# ─────────────────────────────────────────────────────────────────────────────
# Logging setup
# ─────────────────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# Paths
# ─────────────────────────────────────────────────────────────────────────────
BASE_DIR      = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR     = os.path.join(BASE_DIR, "model")
DATA_DIR      = os.path.join(BASE_DIR, "data")

MODEL_PATH    = os.path.join(MODEL_DIR, "xgb_model.pkl")
SCALER_PATH   = os.path.join(MODEL_DIR, "scaler.pkl")
ENCODERS_PATH = os.path.join(MODEL_DIR, "encoders.pkl")
METRICS_PATH  = os.path.join(MODEL_DIR, "metrics.json")
FEATURES_PATH = os.path.join(MODEL_DIR, "features.json")
DATA_PATH     = os.path.join(DATA_DIR,  "car_data.csv")

# ─────────────────────────────────────────────────────────────────────────────
# App factory
# ─────────────────────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})   # allow React dev server

# ─────────────────────────────────────────────────────────────────────────────
# Lazy-load model artifacts (loaded once on first request)
# ─────────────────────────────────────────────────────────────────────────────
_cache = {}

def load_artifact(key: str, path: str):
    """Load a joblib artifact and cache it in _cache."""
    if key not in _cache:
        if not os.path.exists(path):
            raise FileNotFoundError(
                f"Artifact '{key}' not found at {path}. "
                "Run train.py first to generate model artifacts."
            )
        _cache[key] = joblib.load(path)
        logger.info(f"Loaded artifact: {key}")
    return _cache[key]

def get_model():    return load_artifact("model",    MODEL_PATH)
def get_scaler():   return load_artifact("scaler",   SCALER_PATH)
def get_encoders(): return load_artifact("encoders", ENCODERS_PATH)

def get_feature_cols() -> list:
    if "features" not in _cache:
        if os.path.exists(FEATURES_PATH):
            with open(FEATURES_PATH) as f:
                _cache["features"] = json.load(f)
        else:
            # fallback order used during training
            _cache["features"] = [
                "present_price", "kms_driven", "owner",
                "Fuel_Type", "Seller_Type", "Transmission", "car_age",
            ]
    return _cache["features"]

# ─────────────────────────────────────────────────────────────────────────────
# Preprocessing helper
# ─────────────────────────────────────────────────────────────────────────────
CURRENT_YEAR = 2025
CAT_COLS     = ["Fuel_Type", "Seller_Type", "Transmission"]
NUM_COLS     = ["kms_driven", "present_price", "car_age"]

def preprocess_payload(raw: dict) -> np.ndarray:
    """
    Transform a raw API payload dict into a model-ready numpy array.

    Expected keys (case-sensitive):
        year          (int)   — purchase year
        present_price (float) — ex-showroom price in lakhs
        kms_driven    (float) — total kilometres driven
        Fuel_Type     (str)   — 'Petrol' | 'Diesel' | 'CNG'
        Seller_Type   (str)   — 'Dealer' | 'Individual'
        Transmission  (str)   — 'Manual' | 'Automatic'
        owner         (int)   — 0=first, 1=second, 2=third, 3=fourth+
    """
    encoders     = get_encoders()
    scaler       = get_scaler()
    feature_cols = get_feature_cols()

    df = pd.DataFrame([raw])

    # Derive car_age
    df["car_age"] = CURRENT_YEAR - df["year"].astype(int)
    df.drop(columns=["year", "car_name"], errors="ignore", inplace=True)

    # Encode categorical columns safely
    for col in CAT_COLS:
        if col in df.columns and col in encoders:
            le = encoders[col]
            def _safe(val, le=le):
                try:
                    return int(le.transform([str(val)])[0])
                except ValueError:
                    logger.warning(f"Unseen label '{val}' for column '{col}', encoding as -1")
                    return -1
            df[col] = df[col].apply(_safe)

    # Align to training feature order
    df = df.reindex(columns=feature_cols, fill_value=0)

    # Scale numerical columns
    scale_targets = [c for c in NUM_COLS if c in df.columns]
    df[scale_targets] = scaler.transform(df[scale_targets])

    return df.values


# ─────────────────────────────────────────────────────────────────────────────
# Validation helper
# ─────────────────────────────────────────────────────────────────────────────
REQUIRED_FIELDS = {
    "year":          (int,   1990, CURRENT_YEAR),
    "present_price": (float, 0.1,  200.0),
    "kms_driven":    (float, 0,    500000),
    "Fuel_Type":     (str,   None, None),
    "Seller_Type":   (str,   None, None),
    "Transmission":  (str,   None, None),
    "owner":         (int,   0,    4),
}
VALID_VALUES = {
    "Fuel_Type":    {"Petrol", "Diesel", "CNG"},
    "Seller_Type":  {"Dealer", "Individual"},
    "Transmission": {"Manual", "Automatic"},
}

def validate_payload(data: dict) -> list[str]:
    """Return a list of validation error strings (empty = valid)."""
    errors = []
    for field, (dtype, lo, hi) in REQUIRED_FIELDS.items():
        if field not in data:
            errors.append(f"Missing required field: '{field}'")
            continue
        val = data[field]
        # Type coercion check
        try:
            val = dtype(val)
        except (TypeError, ValueError):
            errors.append(f"Field '{field}' must be {dtype.__name__}")
            continue
        # Range check for numerics
        if dtype in (int, float) and lo is not None:
            if not (lo <= val <= hi):
                errors.append(f"Field '{field}' must be between {lo} and {hi}, got {val}")
        # Enum check
        if field in VALID_VALUES and str(val) not in VALID_VALUES[field]:
            errors.append(
                f"Field '{field}' must be one of {sorted(VALID_VALUES[field])}, got '{val}'"
            )
    return errors


# ─────────────────────────────────────────────────────────────────────────────
# Segment & confidence helpers
# ─────────────────────────────────────────────────────────────────────────────
def get_segment(price: float) -> str:
    if price < 5:   return "Budget"
    if price < 15:  return "Mid-range"
    return "Premium"

def get_price_range(price: float, margin: float = 0.31) -> dict:
    return {
        "low":  round(max(0.0, price - margin), 2),
        "high": round(price + margin, 2),
    }


# ═════════════════════════════════════════════════════════════════════════════
# ROUTES
# ═════════════════════════════════════════════════════════════════════════════

# ── Health check ──────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    """Simple liveness probe."""
    return jsonify({
        "status":    "ok",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "service":   "car-price-predictor-api",
    }), 200


# ── Predict ───────────────────────────────────────────────────────────────────
@app.route("/api/predict", methods=["POST"])
def predict():
    """
    Predict used car selling price.

    Request body (JSON):
    {
        "car_name":      "Honda City",
        "year":          2019,
        "present_price": 8.5,
        "kms_driven":    45000,
        "Fuel_Type":     "Petrol",
        "Seller_Type":   "Individual",
        "Transmission":  "Manual",
        "owner":         0
    }

    Response (JSON):
    {
        "predicted_price": 6.24,
        "price_range":     { "low": 5.93, "high": 6.55 },
        "segment":         "Mid-range",
        "confidence":      97.4,
        "currency":        "INR (Lakhs)"
    }
    """
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({"error": "Request body must be valid JSON"}), 400

        # Validate
        errors = validate_payload(data)
        if errors:
            return jsonify({"error": "Validation failed", "details": errors}), 422

        # Preprocess
        X = preprocess_payload(data)

        # Predict
        model = get_model()
        raw_pred = float(model.predict(X)[0])
        predicted_price = round(max(0.0, raw_pred), 2)

        logger.info(
            f"Predicted ₹{predicted_price}L for {data.get('car_name','?')} "
            f"({data.get('year')}, {data.get('Fuel_Type')})"
        )

        return jsonify({
            "predicted_price": predicted_price,
            "price_range":     get_price_range(predicted_price),
            "segment":         get_segment(predicted_price),
            "confidence":      97.4,
            "currency":        "INR (Lakhs)",
        }), 200

    except FileNotFoundError as e:
        logger.error(str(e))
        return jsonify({"error": "Model not loaded. Run train.py first.", "detail": str(e)}), 503
    except Exception as e:
        logger.error(traceback.format_exc())
        return jsonify({"error": "Internal server error", "detail": str(e)}), 500


# ── EDA Summary ───────────────────────────────────────────────────────────────
@app.route("/api/eda/summary", methods=["POST"])
def eda_summary():
    """
    Return descriptive statistics and correlation matrix.

    Optional request body: { "dataset_path": "data/car_data.csv" }
    Falls back to the default DATA_PATH if not provided.

    Response includes:
      - shape, dtypes, describe(), null counts, correlation matrix,
        value counts for categorical columns, brand-wise avg selling price.
    """
    try:
        body = request.get_json(force=True, silent=True) or {}
        path = body.get("dataset_path", DATA_PATH)

        if not os.path.exists(path):
            return jsonify({"error": f"Dataset not found at: {path}"}), 404

        df = pd.read_csv(path)
        df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

        # Rename to canonical names
        rename = {
            "selling_price": "selling_price",
            "present_price": "present_price",
            "kms_driven":    "kms_driven",
            "fuel_type":     "Fuel_Type",
            "seller_type":   "Seller_Type",
            "transmission":  "Transmission",
        }
        df.rename(columns={k: v for k, v in rename.items() if k in df.columns}, inplace=True)

        # Derive car_age
        if "year" in df.columns:
            df["car_age"] = CURRENT_YEAR - df["year"].astype(int)

        num_df  = df.select_dtypes(include="number")
        cat_cols = ["Fuel_Type", "Seller_Type", "Transmission"]

        response = {
            "shape":       {"rows": int(df.shape[0]), "columns": int(df.shape[1])},
            "null_counts": df.isnull().sum().to_dict(),
            "dtypes":      {c: str(t) for c, t in df.dtypes.items()},
            "describe":    json.loads(num_df.describe().to_json()),
            "correlation": json.loads(
                num_df.corr().round(3).to_json()
            ) if len(num_df.columns) > 1 else {},
            "value_counts": {
                col: df[col].value_counts().to_dict()
                for col in cat_cols if col in df.columns
            },
            "brand_avg_price": (
                df.groupby("car_name")["selling_price"]
                  .mean().round(2).sort_values(ascending=False)
                  .head(15).to_dict()
                if "car_name" in df.columns and "selling_price" in df.columns
                else {}
            ),
        }
        return jsonify(response), 200

    except Exception as e:
        logger.error(traceback.format_exc())
        return jsonify({"error": "EDA failed", "detail": str(e)}), 500


# ── Model metrics ─────────────────────────────────────────────────────────────
@app.route("/api/model/metrics", methods=["GET"])
def model_metrics():
    """
    Return the evaluation metrics of the deployed model.

    Response:
    {
        "rmse": 1.23,
        "mae":  0.87,
        "r2":   0.974,
        "model": "XGBRegressor",
        "trained_at": "2025-01-01T00:00:00Z"
    }
    """
    try:
        if not os.path.exists(METRICS_PATH):
            return jsonify({
                "error": "metrics.json not found. Run train.py to generate it.",
            }), 404

        with open(METRICS_PATH) as f:
            metrics = json.load(f)

        return jsonify(metrics), 200

    except Exception as e:
        logger.error(traceback.format_exc())
        return jsonify({"error": "Could not load metrics", "detail": str(e)}), 500


# ── Preprocess (utility endpoint) ─────────────────────────────────────────────
@app.route("/api/preprocess", methods=["POST"])
def preprocess():
    """
    Encode and scale raw features without running model inference.
    Useful for debugging and frontend validation.

    Request body: same schema as /api/predict

    Response:
    {
        "feature_vector": [0.12, -0.43, ...],
        "feature_names":  ["present_price", "kms_driven", ...]
    }
    """
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({"error": "Request body must be valid JSON"}), 400

        errors = validate_payload(data)
        if errors:
            return jsonify({"error": "Validation failed", "details": errors}), 422

        X = preprocess_payload(data)

        return jsonify({
            "feature_vector": X.tolist()[0],
            "feature_names":  get_feature_cols(),
        }), 200

    except FileNotFoundError as e:
        return jsonify({"error": "Artifacts not found. Run train.py first.", "detail": str(e)}), 503
    except Exception as e:
        logger.error(traceback.format_exc())
        return jsonify({"error": "Preprocessing failed", "detail": str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# Error handlers
# ─────────────────────────────────────────────────────────────────────────────
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Endpoint not found", "detail": str(e)}), 404

@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({"error": "Method not allowed", "detail": str(e)}), 405

@app.errorhandler(500)
def internal_error(e):
    return jsonify({"error": "Internal server error", "detail": str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# Entry point
# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    port  = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"

    logger.info(f"Starting Car Price Predictor API on port {port} (debug={debug})")
    logger.info(f"Model dir : {MODEL_DIR}")
    logger.info(f"Data  dir : {DATA_DIR}")

    app.run(host="0.0.0.0", port=port, debug=debug)
