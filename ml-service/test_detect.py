import os
import sys
import io
import cv2
import numpy as np

# Add ml-service to path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def create_synthetic_fire_image() -> bytes:
    """Creates a 640x480 test image with a flame-colored patch and smoke haze."""
    img = np.zeros((480, 640, 3), dtype=np.uint8)
    # Background: dark forest green
    img[:] = (35, 60, 30)

    # Add orange/yellow flame ellipse in center-right
    cv2.ellipse(img, (360, 260), (90, 60), 0, 0, 360, (0, 140, 255), -1)
    cv2.circle(img, (360, 250), 40, (0, 220, 255), -1)

    # Add smoke gray haze above flame
    cv2.ellipse(img, (350, 140), (120, 55), 0, 0, 360, (140, 140, 140), -1)

    _, encoded = cv2.imencode(".jpg", img)
    return encoded.tobytes()

def create_neutral_forest_image() -> bytes:
    """Creates a 640x480 test image without any flame or smoke."""
    img = np.zeros((480, 640, 3), dtype=np.uint8)
    # Background: green canopy
    img[:] = (30, 80, 25)
    _, encoded = cv2.imencode(".jpg", img)
    return encoded.tobytes()

def run_tests():
    print("=== Testing POST /detect-fire in ML Microservice ===\n")
    passed = 0
    failed = 0

    # 1. Fire + Smoke Image Test
    fire_bytes = create_synthetic_fire_image()
    files = {"file": ("test_fire.jpg", io.BytesIO(fire_bytes), "image/jpeg")}
    try:
        res = client.post("/detect-fire", files=files)
        assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
        data = res.json()
        assert data["detected"] is True, "Fire should be detected in synthetic fire image"
        assert data["confidence"] > 50.0, f"Confidence too low: {data['confidence']}"
        assert len(data["detections"]) > 0, "Expected detections array"
        assert len(data["boundingBoxes"]) > 0, "Expected boundingBoxes array"
        assert data["isDemo"] is True, "Should be labeled as demo mode"
        assert "Potential Fire" in data["statusMessage"], "Must use scientific framing 'Potential Fire Detected'"

        print(f"[PASS] Synthetic Fire Detection -> HTTP 200")
        print(f"       Detected: {data['detected']} | Confidence: {data['confidence']}% | Severity: {data['severityEstimate']}")
        print(f"       Model: {data['modelName']} | isDemo: {data['isDemo']}")
        print(f"       Targets: {[d['label'] + ' (' + str(d['confidence']) + '%)' for d in data['detections']]}")
        print(f"       Boxes count: {len(data['boundingBoxes'])}")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Synthetic Fire Detection -> {e}")
        failed += 1

    # 2. Clean Forest Baseline Image Test
    clean_bytes = create_neutral_forest_image()
    clean_files = {"file": ("clean_forest.jpg", io.BytesIO(clean_bytes), "image/jpeg")}
    try:
        res = client.post("/detect-fire", files=clean_files)
        assert res.status_code == 200
        data = res.json()
        assert data["detected"] is False, "Clean forest should not detect fire"
        assert data["severityEstimate"] is None
        print(f"\n[PASS] Clean Forest Baseline -> HTTP 200")
        print(f"       Detected: {data['detected']} | Severity: {data['severityEstimate']}")
        passed += 1
    except Exception as e:
        print(f"[FAIL] Clean Forest Baseline -> {e}")
        failed += 1

    # 3. Invalid File Type Validation Test
    bad_files = {"file": ("malicious.txt", io.BytesIO(b"Hello world this is not an image"), "text/plain")}
    try:
        res = client.post("/detect-fire", files=bad_files)
        assert res.status_code == 400, f"Expected 400 for bad file type, got {res.status_code}"
        print(f"\n[PASS] Invalid File Type Validation -> HTTP 400 (Rejected correctly)")
        passed += 1
    except Exception as e:
        print(f"[FAIL] File Type Validation -> {e}")
        failed += 1

    print("\n" + "="*50)
    print(f"Results: {passed} passed / {passed + failed} total")
    if failed == 0:
        print("ALL FIRE DETECTION TESTS PASSED [OK]")
    else:
        print("SOME TESTS FAILED")
        sys.exit(1)

if __name__ == "__main__":
    run_tests()
