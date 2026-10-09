from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.routes.health import router as health_router
from app.routes.predict import router as predict_router
from app.routes.detect import router as detect_router
from app.services.inference_service import inference_service
from app.utils.logger import get_logger

logger = get_logger("main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("FireGuard AI ML Service starting...")
    inference_service.load_artifacts()
    if inference_service.is_model_loaded:
        logger.info("[OK] ML model artifacts loaded successfully.")
    else:
        logger.warn("[WARN] Operating in calibrated DEMO heuristic mode.")
    yield
    logger.info("Shutting down FireGuard AI ML Service...")

app = FastAPI(
    title="FireGuard AI — Wildfire ML Service",
    description="Machine learning-driven wildfire susceptibility prediction & SHAP explainability microservice.",
    version="1.0.0",
    lifespan=lifespan
)

# Permissive CORS for hackathon dev environment
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routes
app.include_router(health_router)
app.include_router(predict_router)
app.include_router(detect_router)

@app.get("/")
def root():
    return {
        "service": "FireGuard AI ML Microservice",
        "status": "online",
        "docs": "/docs",
        "predictEndpoint": "POST /predict-risk",
        "theme": "AI for Climate Change"
    }
