"""
train.py  —  Train Linear, Ridge, Lasso, RandomForest, XGBoost models.
             Run GridSearchCV on XGBoost, save best model + metrics.
"""

import os, json, warnings
import numpy as np
import joblib
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model    import LinearRegression, Ridge, Lasso
from sklearn.ensemble        import RandomForestRegressor
from sklearn.metrics         import mean_squared_error, mean_absolute_error, r2_score
from xgboost                 import XGBRegressor
from datetime                import datetime

from preprocess import run_full_pipeline

warnings.filterwarnings("ignore")

BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR  = os.path.join(BASE_DIR, "model")
PLOTS_DIR  = os.path.join(BASE_DIR, "static", "plots")
os.makedirs(PLOTS_DIR, exist_ok=True)

# ── Evaluation ────────────────────────────────────────────────────────────────
def evaluate(name, model, X_test, y_test):
    preds = model.predict(X_test)
    rmse  = float(np.sqrt(mean_squared_error(y_test, preds)))
    mae   = float(mean_absolute_error(y_test, preds))
    r2    = float(r2_score(y_test, preds))
    print(f"  [{name:20s}]  RMSE={rmse:.4f}  MAE={mae:.4f}  R²={r2:.4f}")
    return {"model": name, "rmse": rmse, "mae": mae, "r2": r2}

# ── Plots ─────────────────────────────────────────────────────────────────────
def save_residual_plot(model, X_test, y_test, label):
    preds     = model.predict(X_test)
    residuals = y_test - preds
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    axes[0].scatter(preds, residuals, alpha=0.4, edgecolors="k", linewidths=0.3)
    axes[0].axhline(0, color="red", linestyle="--")
    axes[0].set(xlabel="Predicted", ylabel="Residual", title=f"{label} – Residuals")
    axes[1].hist(residuals, bins=40, edgecolor="black")
    axes[1].set(xlabel="Residual", title=f"{label} – Distribution")
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, f"residuals_{label.replace(' ','_')}.png"), dpi=100)
    plt.close()

def save_feature_importance(model, feature_names):
    fi  = dict(zip(feature_names, model.feature_importances_))
    fi  = dict(sorted(fi.items(), key=lambda x: x[1]))
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(list(fi.keys()), list(fi.values()), color="#2563EB")
    ax.set(title="XGBoost – Feature Importance", xlabel="Score")
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, "feature_importance_xgb.png"), dpi=100)
    plt.close()

def save_actual_vs_predicted(model, X_test, y_test, label):
    preds  = model.predict(X_test)
    mn, mx = min(y_test.min(), preds.min()), max(y_test.max(), preds.max())
    fig, ax = plt.subplots(figsize=(6, 6))
    ax.scatter(y_test, preds, alpha=0.4, edgecolors="k", linewidths=0.3)
    ax.plot([mn, mx], [mn, mx], "r--", label="Perfect fit")
    ax.set(xlabel="Actual", ylabel="Predicted", title=f"{label} – Actual vs Predicted")
    ax.legend()
    plt.tight_layout()
    plt.savefig(os.path.join(PLOTS_DIR, f"actual_vs_pred_{label.replace(' ','_')}.png"), dpi=100)
    plt.close()

# ── Main ──────────────────────────────────────────────────────────────────────
def train():
    print("\n=== Car Price Predictor — Training Pipeline ===\n")

    X, y, _, _ = run_full_pipeline()
    feature_names = list(X.columns)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42
    )
    print(f"Train: {len(X_train)}  |  Test: {len(X_test)}\n")

    # ── Baseline models ────────────────────────────────────────────────────────
    print("--- Baseline Models ---")
    results = []
    baselines = {
        "Linear Regression": LinearRegression(),
        "Ridge":             Ridge(alpha=1.0),
        "Lasso":             Lasso(alpha=0.01),
        "Random Forest":     RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1),
        "XGBoost (default)": XGBRegressor(random_state=42, verbosity=0),
    }
    for name, model in baselines.items():
        model.fit(X_train, y_train)
        results.append(evaluate(name, model, X_test, y_test))

    # ── GridSearchCV on XGBoost ────────────────────────────────────────────────
    print("\n--- GridSearchCV: XGBoost ---")
    param_grid = {
        "n_estimators":     [100, 200, 300],
        "max_depth":        [3, 5, 7],
        "learning_rate":    [0.05, 0.1, 0.2],
        "subsample":        [0.8, 1.0],
        "colsample_bytree": [0.8, 1.0],
    }
    xgb_cv = GridSearchCV(
        XGBRegressor(random_state=42, verbosity=0),
        param_grid, cv=5, scoring="neg_root_mean_squared_error",
        n_jobs=-1, verbose=1,
    )
    xgb_cv.fit(X_train, y_train)
    best_model = xgb_cv.best_estimator_
    print(f"  Best params: {xgb_cv.best_params_}")
    tuned_result = evaluate("XGBoost (tuned)", best_model, X_test, y_test)
    results.append(tuned_result)

    # ── Plots ──────────────────────────────────────────────────────────────────
    print("\n--- Saving plots ---")
    save_residual_plot(best_model, X_test, y_test, "XGBoost Tuned")
    save_actual_vs_predicted(best_model, X_test, y_test, "XGBoost Tuned")
    save_feature_importance(best_model, feature_names)
    print(f"  Plots saved to {PLOTS_DIR}")

    # ── Save best model ────────────────────────────────────────────────────────
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(best_model, os.path.join(MODEL_DIR, "xgb_model.pkl"))
    print(f"\n  Model saved → {MODEL_DIR}/xgb_model.pkl")

    # ── Save metrics ───────────────────────────────────────────────────────────
    metrics = {
        **tuned_result,
        "model":        "XGBRegressor",
        "best_params":  xgb_cv.best_params_,
        "train_size":   len(X_train),
        "test_size":    len(X_test),
        "features":     feature_names,
        "trained_at":   datetime.utcnow().isoformat() + "Z",
        "all_results":  results,
    }
    with open(os.path.join(MODEL_DIR, "metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"  Metrics saved → {MODEL_DIR}/metrics.json")

    print(f"\n✓ Best model — RMSE: {tuned_result['rmse']:.4f}  "
          f"MAE: {tuned_result['mae']:.4f}  R²: {tuned_result['r2']:.4f}")
    return best_model, metrics

if __name__ == "__main__":
    train()
