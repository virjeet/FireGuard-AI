from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone

class RiskPredictionRequest(BaseModel):
    temperature: float = Field(..., ge=-20.0, le=60.0, description="Ambient surface temperature in degrees Celsius")
    humidity: float = Field(..., ge=0.0, le=100.0, description="Relative humidity percentage (0-100%)")
    windSpeed: float = Field(..., ge=0.0, le=150.0, description="Sustained surface wind speed in km/h or m/s")
    rainfall: float = Field(default=0.0, ge=0.0, le=500.0, description="Precipitation accumulated in mm")
    elevation: Optional[float] = Field(default=487.0, ge=-500.0, le=9000.0, description="Terrain surface elevation in meters above sea level")
    ndvi: float = Field(default=0.57, ge=-1.0, le=1.0, description="Normalized Difference Vegetation Index (-1.0 to +1.0)")
    
    # Optional legacy fields for backward compatibility with older callers
    soilMoisture: Optional[float] = Field(default=15.0, ge=0.0, le=100.0, description="Volumetric soil moisture percentage (optional)")
    droughtIndex: Optional[float] = Field(default=400.0, ge=0.0, le=1000.0, description="Drought Code / KBDI (optional)")
    historicalFireCount: Optional[float] = Field(default=0.0, ge=0.0, le=50.0, description="Historical recorded wildfire incidents within radius (optional)")

    class Config:
        json_schema_extra = {
            "example": {
                "temperature": 34.5,
                "humidity": 18.0,
                "windSpeed": 3.8,
                "rainfall": 0.0,
                "elevation": 320.0,
                "ndvi": 0.32
            }
        }

class FactorAttribution(BaseModel):
    feature: str = Field(..., description="Feature identifier")
    impact: str = Field(..., description="Estimated point contribution (e.g. '+28.5 pts')")
    value: float = Field(..., description="Observed input value")
    direction: str = Field(..., description="'increases_risk' or 'decreases_risk'")

class RiskPredictionResponse(BaseModel):
    riskScore: int = Field(..., ge=0, le=100, description="Estimated wildfire susceptibility score (0-100)")
    riskCategory: str = Field(..., description="'LOW', 'MODERATE', 'HIGH', or 'EXTREME'")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Model prediction confidence (0.0 to 1.0)")
    topFactors: List[FactorAttribution] = Field(..., description="Rank-ordered influential factors from SHAP / attribution")
    explanation: str = Field(..., description="Human-interpretable decision-support summary")
    isDemo: bool = Field(..., description="True if heuristic/fallback mode was engaged, False if evaluated by trained model")
    modelName: str = Field(..., description="Model identifier and version string")
    disclaimer: str = Field(
        default="Estimated wildfire susceptibility. Decision-support prototype. Do not use as sole operational basis for emergency evacuation.",
        description="Mandatory advisory caveat"
    )
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
