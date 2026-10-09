from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone

class BoundingBox(BaseModel):
    x: float = Field(..., description="Top-left horizontal coordinate as percentage (0-100%)")
    y: float = Field(..., description="Top-left vertical coordinate as percentage (0-100%)")
    width: float = Field(..., description="Box width as percentage (0-100%)")
    height: float = Field(..., description="Box height as percentage (0-100%)")

class DetectionItem(BaseModel):
    label: str = Field(..., description="Target class: 'fire' or 'smoke'")
    confidence: float = Field(..., ge=0.0, le=100.0, description="Detection confidence percentage (0-100%)")
    box: BoundingBox = Field(..., description="Normalized bounding box coordinates")
    color: str = Field(default="#ef4444", description="Hex color for visualization")

class FireDetectionResponse(BaseModel):
    detected: bool = Field(..., description="True if potential flame or smoke anomaly detected")
    confidence: float = Field(..., ge=0.0, le=100.0, description="Highest detection confidence percentage (0-100%)")
    detections: List[DetectionItem] = Field(default_factory=list, description="Array of detected fire and smoke targets")
    boundingBoxes: List[BoundingBox] = Field(default_factory=list, description="Simplified array of bounding box coordinates")
    severityEstimate: Optional[str] = Field(
        default=None,
        description="Estimated severity based on thermal cluster area: 'LOW', 'MODERATE', 'HIGH', 'EXTREME', or None"
    )
    isDemo: bool = Field(..., description="True if operating in candidate/demo fallback mode without custom YOLO weights")
    modelName: str = Field(..., description="Identifier of active computer-vision detector")
    statusMessage: str = Field(
        default="Potential Fire Detected",
        description="Scientific advisory label. Never auto-labels as confirmed wildfire without human verification."
    )
    latencyMs: float = Field(default=0.0, description="Inference latency in milliseconds")
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
