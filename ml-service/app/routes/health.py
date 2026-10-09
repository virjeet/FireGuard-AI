from fastapi import APIRouter
from app.services.inference_service import inference_service

router = APIRouter(tags=["Health"])

@router.get("/health")
def health_check():
    active_model = inference_service.meta.get("modelName", "FireGuard-XGBoost-Risk-v2.0") if inference_service.is_model_loaded else "Demo-FWI-Heuristic-Fallback"
    return {
        "status": "healthy",
        "service": "FireGuard AI ML Microservice",
        "version": "2.0.0",
        "modelLoaded": inference_service.is_model_loaded,
        "activeModel": active_model,
        "theme": "AI for Climate Change"
    }

