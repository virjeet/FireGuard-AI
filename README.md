<<<<<<< HEAD
# FireGuard AI — Intelligent Wildfire Risk & Detection Platform

> **AI for Climate Change Hackathon 2026**  
> An end-to-end wildfire decision support platform integrating Forest Survey of India (FSI) machine learning, SHAP explainable AI, computer vision fire detection, geospatial risk mapping, and incident management.

---

## 🏛️ System Architecture

```text
Next.js 16 (Turbopack) ────> Express.js Backend (:5000) ────> FastAPI ML Microservice (:8000)
    │                              │                                    │
    │                              ▼                                    ▼
Leaflet GIS Multi-Layer     MongoDB Atlas / Mongoose         XGBoost Risk Classifier + SHAP
Interactive Risk Map        (Incidents, Alerts, History)     (Trained on 120,894 FSI Records)
```

1. **Frontend (`/frontend`)**: Next.js 16 App Router with Tailwind CSS v4, Lucide React, and React-Leaflet GIS.
2. **Backend (`/backend`)**: Node.js & Express.js REST API with rate limiting, input validation, and MongoDB Atlas persistence.
3. **ML Service (`/ml-service`)**: Python FastAPI service running a trained XGBoost Classifier (ROC-AUC: 0.9432) with SHAP TreeExplainer feature attributions.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js 18+ & npm
- Python 3.10+
- Git

### 2. ML Service Setup (FastAPI)
```bash
cd ml-service
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*API docs available at: `http://localhost:8000/docs`*

### 3. Backend Setup (Express.js)
```bash
cd backend
npm install
cp .env.example .env   # configure MONGODB_URI
node src/db/seed.js    # seed initial FSI incident data
node src/server.js
```
*Server running on: `http://localhost:5000`*

### 4. Frontend Setup (Next.js)
```bash
cd frontend
npm install
npm run build          # or npm run dev
npm run start
```
*Open in browser: `http://localhost:3000`*

---

## 🌲 AI & Machine Learning Highlights

- **Dataset**: 120,894 records from the **Forest Survey of India (FSI)** wildfire candidate database.
- **Model**: Gradient Boosted Decision Trees (XGBoost) evaluated with spatial-temporal group splitting (`GroupShuffleSplit`).
  - **ROC-AUC**: `0.9432`
  - **F1 Score**: `0.8756`
  - **Precision**: `0.8513`
  - **Recall**: `0.9013`
- **Explainability**: SHAP TreeExplainer outputs directional waterfall feature attributions for individual predictions and global feature importance.

---

## 📍 Demonstration Sectors
- **Dungarpur & Southern Aravallis** (Rajasthan, India)
- **Similipal Tiger Reserve & Mayurbhanj** (Odisha, India)
- **Garhwal & Kumaon Himalayan Foothills** (Uttarakhand, India)
- **Bandipur & Nilgiri Biosphere** (Karnataka, India)
- **Northern Sierra Nevada** (California, USA - Comparative Benchmark)

---

## ⚖️ Scientific Disclaimer
FireGuard AI is an emergency decision-support prototype. SHAP values explain model feature contributions and do not establish scientific causality. Detections and projections require human verification by accredited forest division officers.
=======
# FireGuard-AI
remove 10 words FireGuard AI is an AI-powered platform combining wildfire risk prediction, fire detection, geospatial mapping, and environmental analytics. It provides explainable insights, incident management, spread simulations, and alerts for faster disaster response.
>>>>>>> 538d4153e3d4366211524ae2a9cfe63f28ec57d3
