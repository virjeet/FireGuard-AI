from fastapi import APIRouter, File, UploadFile, HTTPException
from app.schemas.fire_detection import FireDetectionResponse
from app.services.fire_vision_service import fire_vision_service
from app.utils.logger import get_logger

logger = get_logger("routes.detect")
router = APIRouter(tags=["AI Fire Detection"])

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/tiff",
    "image/bmp",
    "application/octet-stream", # fallback for raw binary streams with image extension
}

MAX_FILE_SIZE = 15 * 1024 * 1024 # 15 MB

@router.post(
    "/detect-fire",
    response_model=FireDetectionResponse,
    summary="Detect Fire & Smoke in Satellite/Drone Imagery",
    description="Analyzes optical/infrared imagery to locate flame and smoke signatures. Returns normalized bounding boxes, confidence, and severity estimate."
)
async def detect_fire(file: UploadFile = File(...)) -> FireDetectionResponse:
    # 1. Content-Type Validation
    filename = (file.filename or "").lower()
    valid_ext = any(filename.endswith(ext) for ext in [".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".bmp"])
    
    if file.content_type not in ALLOWED_MIME_TYPES and not valid_ext:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{file.content_type}'. Please upload a valid JPG, PNG, WEBP, or TIFF image."
        )

    # 2. Read content & Size Validation
    try:
        content = await file.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read uploaded image stream: {str(e)}")

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"Uploaded image exceeds maximum allowable limit of 15MB (Received {len(content) / (1024*1024):.1f}MB)."
        )

    # 3. Execute CV inference
    try:
        response = fire_vision_service.detect_from_bytes(content)
        return response
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Detection pipeline failed: {e}")
        raise HTTPException(status_code=500, detail=f"Internal computer vision inference error: {str(e)}")
