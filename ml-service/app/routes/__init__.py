from .health import router as health_router
from .predict import router as predict_router
from .detect import router as detect_router

__all__ = ["health_router", "predict_router", "detect_router"]
