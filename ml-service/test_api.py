import os
import sys

# Add ml-service to path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from fastapi.testclient import TestClient
from app.main import app
from app.services.inference_service import inference_service

client = TestClient(app)

def run_tests():
    print("=== FireGuard AI ML Microservice Test Suite ===\n")
    passed = 0
    failed = 0

    # 1. Health Endpoint Test
    try:
        res = client.get("/health")
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        data = res.json()
        assert data["status"] == "healthy"
        assert "modelLoaded" in data
        print(f"[PASS] GET /health -> HTTP 200 | modelLoaded: {data['modelLoaded']} | activeModel: {data['activeModel']}")
        passed += 1
    except Exception as e:
        print(f"[FAIL] GET /health -> {e}")
        failed += 1

    # 2. Risk Prediction Standard Test
    payload = {
        "temperature": 37.5,
        "humidity": 11.0,
        "windSpeed": 45.0,
        "rainfall": 0.0,
        "soilMoisture": 5.2,
        "ndvi": 0.18,
        "droughtIndex": 620.0,
        "historicalFireCount": 5
    }
    try:
        res = client.post("/predict-risk", json=payload)
        assert res.status_code == 200, f"Expected 200, got {res.status_code}"
        data = res.json()
        assert 0 <= data["riskScore"] <= 100, f"Invalid riskScore: {data['riskScore']}"
        assert data["riskCategory"] in ["LOW", "MODERATE", "HIGH", "EXTREME"], f"Invalid category: {data['riskCategory']}"
        assert len(data["topFactors"]) > 0, "topFactors should not be empty"
        assert "explanation" in data and len(data["explanation"]) > 10
        assert "confidence" in data
        assert "modelName" in data
        print(f"[PASS] POST /predict-risk (Extreme Condition) -> HTTP 200")
        print(f"       Risk Score: {data['riskScore']} / 100 ({data['riskCategory']})")
        print(f"       Model: {data['modelName']} | isDemo: {data['isDemo']}")
        print(f"       Confidence: {data['confidence']}")
        print(f"       Top Factors: {[(f['feature'], f['impact']) for f in data['topFactors'][:3]]}")
        print(f"       Explanation: {data['explanation']}")
        passed += 1
    except Exception as e:
        print(f"[FAIL] POST /predict-risk (Extreme) -> {e}")
        failed += 1

    # 3. Mild Condition Test
    mild_payload = {
        "temperature": 18.0,
        "humidity": 65.0,
        "windSpeed": 8.0,
        "rainfall": 12.0,
        "soilMoisture": 35.0,
        "ndvi": 0.65,
        "droughtIndex": 120.0,
        "historicalFireCount": 0
    }
    try:
        res = client.post("/predict-risk", json=mild_payload)
        assert res.status_code == 200
        data = res.json()
        assert data["riskCategory"] in ["LOW", "MODERATE"]
        print(f"\n[PASS] POST /predict-risk (Mild Condition) -> HTTP 200")
        print(f"       Risk Score: {data['riskScore']} / 100 ({data['riskCategory']})")
        passed += 1
    except Exception as e:
        print(f"[FAIL] POST /predict-risk (Mild) -> {e}")
        failed += 1

    # 4. Input Validation Boundary Test (Out of bounds humidity: 150%)
    bad_payload = {
        "temperature": 25.0,
        "humidity": 150.0,  # Invalid: > 100
        "windSpeed": 20.0
    }
    try:
        res = client.post("/predict-risk", json=bad_payload)
        assert res.status_code == 422, f"Expected 422 for invalid input, got {res.status_code}"
        print(f"\n[PASS] POST /predict-risk (Invalid Input 150% Humidity) -> HTTP 422 (Validation Rejected correctly)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Validation Test -> {e}")
        failed += 1

    # 5. Heuristic Fallback Verification
    try:
        # Temporarily toggle is_model_loaded to False
        prev_state = inference_service.is_model_loaded
        inference_service.is_model_loaded = False
        res = client.post("/predict-risk", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["isDemo"] is True, "Fallback must set isDemo=True"
        assert "Demo-FWI-Heuristic-Fallback" in data["modelName"]
        print(f"\n[PASS] Heuristic Fallback Mode -> HTTP 200")
        print(f"       isDemo: {data['isDemo']} | model: {data['modelName']}")
        print(f"       Risk Score: {data['riskScore']} ({data['riskCategory']})")
        inference_service.is_model_loaded = prev_state
        passed += 1
    except Exception as e:
        print(f"[FAIL] Fallback Mode Test -> {e}")
        failed += 1

    print("\n" + "="*50)
    print(f"Results: {passed} passed / {passed + failed} total")
    if failed == 0:
        print("ALL FASTAPI ML TESTS PASSED [OK]")
    else:
        print("SOME TESTS FAILED")
        sys.exit(1)

if __name__ == "__main__":
    run_tests()
