import os
import json
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timezone

from sklearn.model_selection import GroupShuffleSplit
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    brier_score_loss,
    classification_report
)
from sklearn.calibration import calibration_curve
import shap

def run_phase7_training():
    print("=" * 70)
    print("PHASE 7: WILDFIRE RISK MODEL TRAINING & BENCHMARKING")
    print("Dataset: FSI_WILDFIRE_MERGED_CANDIDATE.csv")
    print("=" * 70)

    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_path = os.path.join(base_dir, "FSI_WILDFIRE_MERGED_CANDIDATE.csv")
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)

    # 1. Load Data
    print(f"\n[1/7] Loading dataset from {data_path}...")
    use_cols = [
        "record_id",
        "Source_Fire_Event_ID",
        "sample_type",
        "target",
        "temperature",
        "humidity",
        "windSpeed",
        "rainfall",
        "elevation",
        "NDVI"
    ]
    df = pd.read_csv(data_path, usecols=use_cols, low_memory=False)
    print(f"Loaded {len(df):,} total observations.")

    # 2. Form event groups for zero-data-leakage splitting
    print("\n[2/7] Constructing paired event groups to prevent spatial-temporal leakage...")
    df["event_group"] = df["Source_Fire_Event_ID"].combine_first(df["record_id"])
    print(f"Total unique fire event clusters: {df['event_group'].nunique():,}")

    feature_cols = ["temperature", "humidity", "windSpeed", "rainfall", "elevation", "NDVI"]
    target_col = "target"

    # Pre-split inspection
    print(f"\nTarget distribution across full dataset:")
    print(df[target_col].value_counts().to_dict())

    # 3. Train / Validation Split (GroupShuffleSplit on event_group)
    print("\n[3/7] Partitioning dataset into Train (80%) and Test (20%) via GroupShuffleSplit...")
    gss = GroupShuffleSplit(n_splits=1, test_size=0.20, random_state=42)
    train_idx, test_idx = next(gss.split(df[feature_cols], df[target_col], df["event_group"]))

    df_train = df.iloc[train_idx].copy()
    df_test = df.iloc[test_idx].copy()

    print(f"Train samples: {len(df_train):,} ({len(df_train)/len(df)*100:.1f}%) | Fire proportion: {df_train[target_col].mean():.4f}")
    print(f"Test samples:  {len(df_test):,} ({len(df_test)/len(df)*100:.1f}%) | Fire proportion: {df_test[target_col].mean():.4f}")

    # 4. Impute missing values strictly based on Train statistics
    print("\n[4/7] Imputing missing values using Train set medians...")
    medians = df_train[feature_cols].median().to_dict()
    print("Train set medians:", {k: round(v, 4) for k, v in medians.items()})

    for col in feature_cols:
        df_train[col] = df_train[col].fillna(medians[col])
        df_test[col] = df_test[col].fillna(medians[col])

    X_train = df_train[feature_cols]
    y_train = df_train[target_col].astype(int)
    X_test = df_test[feature_cols]
    y_test = df_test[target_col].astype(int)

    # Preprocessor: StandardScaler fit strictly on train
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 5. Train Models
    print("\n[5/7] Training 3 Candidate Models...")
    
    # Model 1: Baseline (Logistic Regression)
    print("\n--> Model 1: Baseline Logistic Regression (L2 regularized)...")
    model_baseline = LogisticRegression(max_iter=500, random_state=42)
    model_baseline.fit(X_train_scaled, y_train)

    # Model 2: Random Forest Classifier
    print("--> Model 2: Random Forest Classifier (150 trees, max_depth=12)...")
    model_rf = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=6,
        random_state=42,
        n_jobs=-1
    )
    model_rf.fit(X_train, y_train)

    # Model 3: XGBoost Classifier
    print("--> Model 3: Tuned XGBoost Classifier (250 estimators, max_depth=8, lr=0.08)...")
    model_xgb = XGBClassifier(
        n_estimators=250,
        max_depth=8,
        learning_rate=0.08,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        eval_metric="logloss",
        n_jobs=-1
    )
    model_xgb.fit(X_train, y_train)

    # 6. Comprehensive Evaluation on Held-Out Test Set
    print("\n[6/7] Evaluating all models on held-out test set (24,178 samples)...")

    def evaluate_model(name, model, X_eval, is_scaled=False):
        y_prob = model.predict_proba(X_eval)[:, 1]
        y_pred = (y_prob >= 0.5).astype(int)

        prec = float(precision_score(y_test, y_pred))
        rec = float(recall_score(y_test, y_pred))
        f1 = float(f1_score(y_test, y_pred))
        auc = float(roc_auc_score(y_test, y_prob))
        brier = float(brier_score_loss(y_test, y_prob))
        cm = confusion_matrix(y_test, y_pred).tolist()

        # Calibration curve (5 bins)
        prob_true, prob_pred = calibration_curve(y_test, y_prob, n_bins=5)
        calibration = {
            "mean_predicted_value": [float(p) for p in prob_pred],
            "fraction_of_positives": [float(p) for p in prob_true]
        }

        print(f"\n=== {name} ===")
        print(f"  Precision: {prec:.4f}")
        print(f"  Recall:    {rec:.4f}")
        print(f"  F1 Score:  {f1:.4f}")
        print(f"  ROC-AUC:   {auc:.4f}")
        print(f"  Brier Score: {brier:.4f}")
        print(f"  Confusion Matrix (TN, FP / FN, TP): {cm}")

        return {
            "model_name": name,
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1": round(f1, 4),
            "roc_auc": round(auc, 4),
            "brier_score": round(brier, 4),
            "confusion_matrix": cm,
            "calibration": calibration
        }

    eval_baseline = evaluate_model("Baseline Logistic Regression", model_baseline, X_test_scaled)
    eval_rf = evaluate_model("Random Forest Classifier", model_rf, X_test)
    eval_xgb = evaluate_model("XGBoost Classifier", model_xgb, X_test)

    # Choose Best Model (XGBoost)
    best_model = model_xgb
    best_eval = eval_xgb

    # 7. Generate SHAP Explanations on Test Set
    print("\n[7/7] Generating SHAP explanations via TreeExplainer...")
    explainer = shap.TreeExplainer(best_model)
    test_sample = X_test.iloc[:500]
    shap_values = explainer.shap_values(test_sample)

    # Calculate global mean |SHAP| feature importance
    mean_abs_shap = np.abs(shap_values).mean(axis=0)
    shap_importance = dict(zip(feature_cols, [round(float(v), 4) for v in mean_abs_shap]))
    sorted_importance = dict(sorted(shap_importance.items(), key=lambda x: x[1], reverse=True))
    print("Global Mean |SHAP| Feature Importance on Test Subset:")
    for feat, imp in sorted_importance.items():
        print(f"  {feat:15s}: {imp:.4f}")

    # Persistence
    print("\nSaving model artifacts to disk...")
    model_file = os.path.join(models_dir, "model.joblib")
    scaler_file = os.path.join(models_dir, "scaler.joblib")
    meta_file = os.path.join(models_dir, "meta.json")
    evaluation_file = os.path.join(models_dir, "evaluation_metrics.json")

    joblib.dump(best_model, model_file)
    joblib.dump(scaler, scaler_file)

    metadata = {
        "modelName": "FireGuard-XGBoost-Risk-v2.0",
        "algorithm": "XGBoostClassifier",
        "version": "2.0.0",
        "dataset": "FSI_WILDFIRE_MERGED_CANDIDATE.csv",
        "trainingSamples": int(len(X_train)),
        "testSamples": int(len(X_test)),
        "features": feature_cols,
        "featureMedians": {k: float(v) for k, v in medians.items()},
        "metrics": best_eval,
        "shapImportance": sorted_importance,
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "disclaimer": "Trained on real Forest Survey of India (FSI) wildfire candidate dataset. Decision-support prototype. Do not use as sole operational basis for emergency evacuation."
    }

    all_evaluations = {
        "dataset_summary": {
            "total_rows": len(df),
            "train_rows": len(df_train),
            "test_rows": len(df_test),
            "features_used": feature_cols,
            "target": target_col,
            "split_strategy": "GroupShuffleSplit (grouped by event_group / Source_Fire_Event_ID, test_size=0.20, seed=42)"
        },
        "models": {
            "baseline_logistic_regression": eval_baseline,
            "random_forest": eval_rf,
            "xgboost": eval_xgb
        },
        "selected_production_model": "xgboost",
        "shap_feature_importance": sorted_importance,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

    with open(meta_file, "w") as f:
        json.dump(metadata, f, indent=2)

    with open(evaluation_file, "w") as f:
        json.dump(all_evaluations, f, indent=2)

    print(f"[OK] Model saved to: {model_file}")
    print(f"[OK] Scaler saved to: {scaler_file}")
    print(f"[OK] Metadata saved to: {meta_file}")
    print(f"[OK] Evaluation metrics saved to: {evaluation_file}")
    print("\nPhase 7 training completed successfully!")

if __name__ == "__main__":
    run_phase7_training()
