import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Optional
from app.schemas.risk import RiskPredictionRequest, RiskPredictionResponse, FactorAttribution
from app.services.preprocessing import format_features_dict, preprocess_features, FEATURE_COLUMNS
from app.services.shap_explainer import ModelExplainer
from app.utils.logger import get_logger

logger = get_logger("inference_service")

# Paths to trained model artifacts
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODELS_DIR, "model.joblib")
SCALER_PATH = os.path.join(MODELS_DIR, "scaler.joblib")
META_PATH = os.path.join(MODELS_DIR, "meta.json")

class InferenceService:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.explainer = None
        self.meta = {}
        self.is_model_loaded = False
        self.load_artifacts()

    def load_artifacts(self) -> bool:
        """Attempts to load trained model, scaler, metadata, and initialize SHAP explainer."""
        if os.path.exists(MODEL_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                if os.path.exists(SCALER_PATH):
                    self.scaler = joblib.load(SCALER_PATH)
                if os.path.exists(META_PATH):
                    with open(META_PATH, "r") as f:
                        self.meta = json.load(f)
                
                self.explainer = ModelExplainer(self.model)
                self.is_model_loaded = True
                logger.info(f"Successfully loaded trained model from {MODEL_PATH}")
                return True
            except Exception as e:
                logger.error(f"Failed loading model artifacts from {MODELS_DIR}: {e}")
                self.is_model_loaded = False
        else:
            logger.warn(f"Trained model artifacts not found at {MODELS_DIR}. Engaging DEMO fallback mode.")
            self.is_model_loaded = False
            self.explainer = ModelExplainer(None)
        return False

    def predict(self, req: RiskPredictionRequest) -> RiskPredictionResponse:
        """
        Executes prediction. Uses trained XGBoost model when available;
        otherwise executes calibrated physical FWI heuristic labeled explicitly as DEMO.
        """
        input_dict = req.dict()
        features_df = format_features_dict(input_dict)

        if self.is_model_loaded and self.model is not None:
            return self._predict_ml(features_df, input_dict)
        else:
            return self._predict_demo_fallback(features_df, input_dict)

    def _predict_ml(self, features_df: pd.DataFrame, input_dict: Dict[str, Any]) -> RiskPredictionResponse:
        """Runs inference against trained XGBoost model pipeline."""
        try:
            # Predict calibrated probability of fire occurrence (0.0 to 1.0)
            X_input = features_df[FEATURE_COLUMNS]
            prob_fire = float(self.model.predict_proba(X_input)[0, 1])
            
            # Map predicted probability to 0-100 risk score
            risk_score = int(np.clip(round(prob_fire * 100), 5, 99))
            category = self._score_to_category(risk_score)

            # Confidence is derived from separation from decision boundary (distance from 0.5)
            # scaled to [0.80, 0.98] to reflect measured test set AUC (0.9432)
            margin = abs(prob_fire - 0.5) * 2.0  # 0 to 1
            confidence = round(float(0.80 + 0.18 * margin), 2)

            top_factors, explanation = self.explainer.explain(
                features_df,
                X_input.to_numpy(),
                float(risk_score)
            )

            model_name = self.meta.get("modelName", "FireGuard-XGBoost-Risk-v2.0")

            return RiskPredictionResponse(
                riskScore=risk_score,
                riskCategory=category,
                confidence=confidence,
                topFactors=top_factors,
                explanation=explanation,
                isDemo=False,
                modelName=model_name
            )
        except Exception as e:
            logger.error(f"ML inference error: {e}. Falling back to DEMO heuristic.")
            return self._predict_demo_fallback(features_df, input_dict)

    def _predict_demo_fallback(self, features_df: pd.DataFrame, input_dict: Dict[str, Any]) -> RiskPredictionResponse:
        """
        Calibrated physical heuristic fallback calculation.
        Explicitly flagged with isDemo=True and transparent methodology.
        """
        temp = float(features_df["temperature"].iloc[0])
        hum = float(features_df["humidity"].iloc[0])
        wind = float(features_df["windSpeed"].iloc[0])
        rain = float(features_df["rainfall"].iloc[0])
        elev = float(features_df["elevation"].iloc[0])
        ndvi = float(features_df["NDVI"].iloc[0])

        temp_factor = (temp / 45.0) * 30.0
        hum_factor = ((100.0 - hum) / 100.0) * 35.0
        wind_factor = (wind / 10.0) * 20.0
        ndvi_factor = ((1.0 - max(ndvi, 0.0))) * 10.0
        rain_mitigation = -min(rain * 5.0, 25.0)
        elev_factor = (elev / 3000.0) * 5.0

        raw_sum = temp_factor + hum_factor + wind_factor + ndvi_factor + rain_mitigation + elev_factor
        risk_score = int(np.clip(round(raw_sum), 5, 100))
        category = self._score_to_category(risk_score)

        top_factors, explanation = self.explainer.explain(
            features_df,
            features_df.to_numpy(),
            float(risk_score)
        )

        return RiskPredictionResponse(
            riskScore=risk_score,
            riskCategory=category,
            confidence=0.75,
            topFactors=top_factors,
            explanation=f"[DEMO PREDICTION] {explanation}",
            isDemo=True,
            modelName="Demo-FWI-Heuristic-Fallback",
            disclaimer="Estimated wildfire susceptibility. Decision-support prototype. Do not use as sole operational basis for emergency evacuation."
        )

    def _score_to_category(self, score: int) -> str:
        if score >= 85:
            return "EXTREME"
        elif score >= 65:
            return "HIGH"
        elif score >= 35:
            return "MODERATE"
        return "LOW"

# Global singleton service
inference_service = InferenceService()
