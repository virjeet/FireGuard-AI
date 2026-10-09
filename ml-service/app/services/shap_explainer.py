import numpy as np
import pandas as pd
from typing import List, Dict, Any, Tuple
from app.schemas.risk import FactorAttribution
from app.services.preprocessing import FEATURE_COLUMNS, DEFAULT_FEATURE_MEDIANS
from app.utils.logger import get_logger

logger = get_logger("shap_explainer")

class ModelExplainer:
    def __init__(self, model=None):
        self.model = model
        self.explainer = None
        if model is not None:
            try:
                import shap
                self.explainer = shap.TreeExplainer(model)
                logger.info("SHAP TreeExplainer successfully initialized for trained XGBoost model.")
            except Exception as e:
                logger.warn(f"Could not initialize SHAP TreeExplainer ({e}). Falling back to feature perturbation attribution.")

    def explain(
        self,
        features_df: pd.DataFrame,
        scaled_features: np.ndarray,
        base_score: float
    ) -> Tuple[List[FactorAttribution], str]:
        """
        Calculates local feature contributions and constructs an interpretable explanation.
        """
        attributions: List[FactorAttribution] = []

        if self.explainer is not None:
            try:
                shap_values = self.explainer.shap_values(features_df[FEATURE_COLUMNS])
                if isinstance(shap_values, list):
                    shap_values = shap_values[1] if len(shap_values) > 1 else shap_values[0]
                
                raw_attributions = shap_values[0] if len(shap_values.shape) > 1 else shap_values

                for col, val in zip(FEATURE_COLUMNS, raw_attributions):
                    raw_val = float(features_df[col].iloc[0])
                    # SHAP log-odds conversion to readable point impact (scaled to ~100 pt score impact)
                    impact_pts = float(val) * 12.0
                    direction = "increases_risk" if impact_pts >= 0 else "decreases_risk"
                    sign = "+" if impact_pts >= 0 else ""
                    attributions.append(
                        FactorAttribution(
                            feature=col,
                            impact=f"{sign}{impact_pts:.1f} pts",
                            value=round(raw_val, 2),
                            direction=direction
                        )
                    )
            except Exception as e:
                logger.warn(f"SHAP attribution failed during inference ({e}). Using feature sensitivity attribution.")
                attributions = self._heuristic_attribution(features_df)
        else:
            attributions = self._heuristic_attribution(features_df)

        # Sort by absolute impact descending
        attributions.sort(
            key=lambda x: abs(float(x.impact.replace("pts", "").replace("+", "").strip())),
            reverse=True
        )

        top_factors = attributions[:4]
        explanation = self._synthesize_explanation(top_factors, base_score)
        return top_factors, explanation

    def _heuristic_attribution(self, features_df: pd.DataFrame) -> List[FactorAttribution]:
        """Physically-informed sensitivity attribution fallback."""
        temp = float(features_df["temperature"].iloc[0])
        hum = float(features_df["humidity"].iloc[0])
        wind = float(features_df["windSpeed"].iloc[0])
        rain = float(features_df["rainfall"].iloc[0])
        elev = float(features_df["elevation"].iloc[0])
        ndvi = float(features_df["NDVI"].iloc[0])

        hum_pts = (1.0 - hum / 100.0) * 35.0 - 15.0
        wind_pts = (wind / 6.0) * 20.0 - 5.0
        temp_pts = (temp / 40.0) * 25.0 - 10.0
        ndvi_pts = (1.0 - max(ndvi, 0.0)) * 15.0 - 5.0
        rain_pts = -min(rain * 10.0, 30.0)
        elev_pts = (elev / 2000.0) * 10.0 - 2.0

        weights = [
            ("humidity", hum_pts, hum),
            ("temperature", temp_pts, temp),
            ("windSpeed", wind_pts, wind),
            ("NDVI", ndvi_pts, ndvi),
            ("rainfall", rain_pts, rain),
            ("elevation", elev_pts, elev),
        ]

        attrs = []
        for feat, pts, val in weights:
            direction = "increases_risk" if pts >= 0 else "decreases_risk"
            sign = "+" if pts >= 0 else ""
            attrs.append(
                FactorAttribution(
                    feature=feat,
                    impact=f"{sign}{pts:.1f} pts",
                    value=round(val, 2),
                    direction=direction
                )
            )
        return attrs

    def _synthesize_explanation(self, top_factors: List[FactorAttribution], score: float) -> str:
        """Constructs human-interpretable plain language explanation of risk drivers."""
        primary = top_factors[0] if len(top_factors) > 0 else None
        secondary = top_factors[1] if len(top_factors) > 1 else None

        desc_map = {
            "humidity": "critical relative humidity deficit",
            "windSpeed": "elevated surface wind velocity",
            "temperature": "high ambient temperature",
            "NDVI": "vegetation canopy desiccation",
            "rainfall": "lack of precipitation",
            "elevation": "topographical altitude exposure",
        }

        p_name = desc_map.get(primary.feature, primary.feature) if primary else "environmental conditions"
        s_name = desc_map.get(secondary.feature, secondary.feature) if secondary else "fuel dryness"

        if score >= 85:
            severity_str = "EXTREME wildfire susceptibility condition"
        elif score >= 65:
            severity_str = "HIGH wildfire susceptibility alert"
        elif score >= 35:
            severity_str = "MODERATE wildfire susceptibility"
        else:
            severity_str = "LOW wildfire susceptibility baseline"

        return (
            f"{severity_str} driven primarily by {p_name} ({primary.impact if primary else ''}) "
            f"compounded by {s_name} ({secondary.impact if secondary else ''}). "
            f"Advisory decision support only."
        )
