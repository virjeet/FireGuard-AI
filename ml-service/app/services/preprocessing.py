import numpy as np
import pandas as pd
from typing import Dict, Any, List

FEATURE_COLUMNS = [
    "temperature",
    "humidity",
    "windSpeed",
    "rainfall",
    "elevation",
    "NDVI",
]

# Baseline medians derived from FSI training split
DEFAULT_FEATURE_MEDIANS = {
    "temperature": 24.86,
    "humidity": 49.835,
    "windSpeed": 2.45,
    "rainfall": 0.0,
    "elevation": 487.0,
    "NDVI": 0.5713,
}

def format_features_dict(data: Dict[str, Any]) -> pd.DataFrame:
    """
    Converts input dictionary into a single-row DataFrame with strict column ordering.
    Fills missing features using empirical training medians.
    """
    # Accept either 'ndvi' or 'NDVI'
    ndvi_val = data.get("ndvi", data.get("NDVI", DEFAULT_FEATURE_MEDIANS["NDVI"]))

    row = {
        "temperature": float(data.get("temperature", DEFAULT_FEATURE_MEDIANS["temperature"])),
        "humidity": float(data.get("humidity", DEFAULT_FEATURE_MEDIANS["humidity"])),
        "windSpeed": float(data.get("windSpeed", DEFAULT_FEATURE_MEDIANS["windSpeed"])),
        "rainfall": float(data.get("rainfall", DEFAULT_FEATURE_MEDIANS["rainfall"])),
        "elevation": float(data.get("elevation", DEFAULT_FEATURE_MEDIANS["elevation"])),
        "NDVI": float(ndvi_val if ndvi_val is not None else DEFAULT_FEATURE_MEDIANS["NDVI"]),
    }
    return pd.DataFrame([row], columns=FEATURE_COLUMNS)

def preprocess_features(df: pd.DataFrame, scaler=None) -> np.ndarray:
    """
    Returns array aligned with FEATURE_COLUMNS, optionally scaled.
    """
    for col in FEATURE_COLUMNS:
        if col not in df.columns:
            df[col] = DEFAULT_FEATURE_MEDIANS[col]
    
    ordered_df = df[FEATURE_COLUMNS]
    if scaler is not None:
        return scaler.transform(ordered_df)
    return ordered_df.to_numpy()
