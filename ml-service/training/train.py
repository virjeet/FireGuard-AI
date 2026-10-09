import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

def train_wildfire_model():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_path = os.path.join(base_dir, "data", "wildfire_training_data.csv")
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)

    # 1. Ensure dataset exists
    if not os.path.exists(data_path):
        import sys
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from generate_synthetic_data import generate_wildfire_dataset
        print("Dataset not found. Generating now...")
        df = generate_wildfire_dataset(3000)
        os.makedirs(os.path.dirname(data_path), exist_ok=True)
        df.to_csv(data_path, index=False)
    else:
        df = pd.read_csv(data_path)

    print(f"Loaded dataset: {len(df)} rows.")

    feature_cols = [
        "temperature",
        "humidity",
        "windSpeed",
        "rainfall",
        "soilMoisture",
        "ndvi",
        "droughtIndex",
        "historicalFireCount"
    ]
    target_col = "riskScore"

    X = df[feature_cols]
    y = df[target_col]

    # 2. Strict ML Featurization Ordering: Split BEFORE fitting scaler
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, shuffle=True
    )
    print(f"Train samples: {len(X_train)} | Test samples: {len(X_test)}")

    # 3. Fit scaler on train only
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 4. Train Model: Try XGBoost first, fallback to RandomForestRegressor
    model_name = "XGBoostRegressor"
    try:
        from xgboost import XGBRegressor
        model = XGBRegressor(
            n_estimators=150,
            learning_rate=0.08,
            max_depth=5,
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42
        )
        print("Training XGBoost Regressor...")
        model.fit(X_train_scaled, y_train)
    except Exception as e:
        print(f"XGBoost training unavailable ({e}). Training RandomForestRegressor...")
        from sklearn.ensemble import RandomForestRegressor
        model_name = "RandomForestRegressor"
        model = RandomForestRegressor(
            n_estimators=150,
            max_depth=12,
            random_state=42,
            n_jobs=-1
        )
        model.fit(X_train_scaled, y_train)

    # 5. Evaluate on held-out test set
    y_pred = model.predict(X_test_scaled)
    mae = float(mean_absolute_error(y_test, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
    r2 = float(r2_score(y_test, y_pred))

    print("\n" + "="*50)
    print("MODEL VALIDATION REPORT (HELD-OUT TEST SET):")
    print(f"Algorithm: {model_name}")
    print(f"Mean Absolute Error (MAE): {mae:.2f} risk points")
    print(f"Root Mean Squared Error (RMSE): {rmse:.2f} risk points")
    print(f"R-squared (R2 Score): {r2:.4f}")
    print("="*50 + "\n")

    # 6. Save artifacts
    model_path = os.path.join(models_dir, "model.joblib")
    scaler_path = os.path.join(models_dir, "scaler.joblib")
    meta_path = os.path.join(models_dir, "meta.json")

    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)

    from datetime import timezone
    meta = {
        "modelName": f"FireGuard-{model_name}-Risk-v1.0",
        "algorithm": model_name,
        "features": feature_cols,
        "metrics": {
            "mae": round(mae, 2),
            "rmse": round(rmse, 2),
            "r2": round(r2, 4),
            "testSamples": len(X_test)
        },
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "disclaimer": "Trained on synthetic physically-calibrated FWI observations. Decision-support prototype."
    }

    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)

    print(f"[OK] Saved model artifact: {model_path}")
    print(f"[OK] Saved scaler artifact: {scaler_path}")
    print(f"[OK] Saved metadata: {meta_path}")

if __name__ == "__main__":
    train_wildfire_model()
