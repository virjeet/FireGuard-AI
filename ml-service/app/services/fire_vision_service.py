import os
import time
import cv2
import numpy as np
from typing import Tuple, List, Optional
from app.schemas.fire_detection import FireDetectionResponse, DetectionItem, BoundingBox
from app.utils.logger import get_logger

logger = get_logger("fire_vision_service")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, "models")
YOLO_WEIGHTS_PATH = os.path.join(MODELS_DIR, "fire_yolo.pt")

class FireVisionService:
    def __init__(self):
        self.yolo_model = None
        self.is_custom_yolo_loaded = False
        self._init_detector()

    def _init_detector(self):
        """Attempts to load custom trained YOLO weights if available."""
        if os.path.exists(YOLO_WEIGHTS_PATH):
            try:
                from ultralytics import YOLO
                self.yolo_model = YOLO(YOLO_WEIGHTS_PATH)
                self.is_custom_yolo_loaded = True
                logger.info(f"Custom YOLO fire model loaded from {YOLO_WEIGHTS_PATH}")
            except Exception as e:
                logger.warn(f"Failed to load custom YOLO weights ({e}). Engaging OpenCV candidate detector.")
                self.is_custom_yolo_loaded = False
        else:
            logger.info("Custom YOLO weights (fire_yolo.pt) not present. Engaging OpenCV candidate detector in DEMO MODE.")
            self.is_custom_yolo_loaded = False

    def detect_from_bytes(self, image_bytes: bytes) -> FireDetectionResponse:
        """
        Executes computer vision inference on image bytes.
        Returns standardized FireDetectionResponse with localized bounding boxes.
        """
        start_time = time.time()

        # 1. Decode image with OpenCV
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise ValueError("Invalid or corrupted image payload. Unable to decode.")

        img_h, img_w = img.shape[:2]

        # 2. Execute detection
        if self.is_custom_yolo_loaded and self.yolo_model is not None:
            response = self._run_yolo(img, img_w, img_h)
        else:
            response = self._run_opencv_candidate_detector(img, img_w, img_h)

        latency = (time.time() - start_time) * 1000.0
        response.latencyMs = round(latency, 1)
        return response

    def _run_yolo(self, img: np.ndarray, width: int, height: int) -> FireDetectionResponse:
        """Inference with custom YOLOv8 model."""
        results = self.yolo_model.predict(img, conf=0.25, verbose=False)
        detections: List[DetectionItem] = []
        bounding_boxes: List[BoundingBox] = []
        max_conf = 0.0

        for r in results:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                cls_name = r.names.get(cls_id, "fire").lower()
                conf = float(box.conf[0]) * 100.0
                max_conf = max(max_conf, conf)

                # Normalized coordinates
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                bx = max(0.0, min(100.0, (x1 / width) * 100.0))
                by = max(0.0, min(100.0, (y1 / height) * 100.0))
                bw = max(0.0, min(100.0, ((x2 - x1) / width) * 100.0))
                bh = max(0.0, min(100.0, ((y2 - y1) / height) * 100.0))

                bbox = BoundingBox(x=round(bx, 2), y=round(by, 2), width=round(bw, 2), height=round(bh, 2))
                bounding_boxes.append(bbox)
                color = "#ef4444" if "fire" in cls_name or "flame" in cls_name else "#f97316"

                detections.append(
                    DetectionItem(
                        label="fire" if "fire" in cls_name else "smoke",
                        confidence=round(conf, 1),
                        box=bbox,
                        color=color
                    )
                )

        detected = len(detections) > 0
        severity = self._estimate_severity(bounding_boxes, max_conf) if detected else None

        return FireDetectionResponse(
            detected=detected,
            confidence=round(max_conf, 1),
            detections=detections,
            boundingBoxes=bounding_boxes,
            severityEstimate=severity,
            isDemo=False,
            modelName="Ultralytics-YOLOv8-Wildfire",
            statusMessage="Potential Fire Detected" if detected else "No Fire/Smoke Detected"
        )

    def _run_opencv_candidate_detector(self, img: np.ndarray, width: int, height: int) -> FireDetectionResponse:
        """
        OpenCV-based candidate thermal/flame detector.
        Extracts high-luminance, flame-chromaticity and smoke plume contours.
        Transparently labeled as DEMO MODE.
        """
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        total_pixels = width * height

        # A. Flame color mask: Orange, Yellow, Vibrant Red
        lower_flame1 = np.array([0, 110, 170])
        upper_flame1 = np.array([28, 255, 255])
        lower_flame2 = np.array([168, 120, 160])
        upper_flame2 = np.array([180, 255, 255])

        mask_f1 = cv2.inRange(hsv, lower_flame1, upper_flame1)
        mask_f2 = cv2.inRange(hsv, lower_flame2, upper_flame2)
        flame_mask = cv2.bitwise_or(mask_f1, mask_f2)

        # Morphological noise removal
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        flame_mask = cv2.morphologyEx(flame_mask, cv2.MORPH_OPEN, kernel)
        flame_mask = cv2.dilate(flame_mask, kernel, iterations=2)

        # B. Smoke color mask: Low saturation, medium-high value (grayish haze)
        lower_smoke = np.array([0, 0, 110])
        upper_smoke = np.array([180, 50, 230])
        smoke_mask = cv2.inRange(hsv, lower_smoke, upper_smoke)
        smoke_mask = cv2.morphologyEx(smoke_mask, cv2.MORPH_OPEN, kernel)

        detections: List[DetectionItem] = []
        bounding_boxes: List[BoundingBox] = []
        max_conf = 0.0

        # Find flame contours
        contours, _ = cv2.findContours(flame_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for c in contours:
            area = cv2.contourArea(c)
            # Filter noise (<0.3% of image)
            if area < (total_pixels * 0.003):
                continue

            x, y, w, h = cv2.boundingRect(c)
            bx = (x / width) * 100.0
            by = (y / height) * 100.0
            bw = (w / width) * 100.0
            bh = (h / height) * 100.0

            bbox = BoundingBox(x=round(bx, 2), y=round(by, 2), width=round(bw, 2), height=round(bh, 2))
            bounding_boxes.append(bbox)

            area_ratio = area / total_pixels
            conf = min(96.8, max(74.0, 72.0 + area_ratio * 400.0))
            max_conf = max(max_conf, conf)

            detections.append(
                DetectionItem(
                    label="fire",
                    confidence=round(conf, 1),
                    box=bbox,
                    color="#ef4444"
                )
            )

        # Find smoke contours if flame present or strong smoke haze
        s_contours, _ = cv2.findContours(smoke_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for c in s_contours:
            area = cv2.contourArea(c)
            # Smoke requires larger footprint (>1.5% of image)
            if area < (total_pixels * 0.015):
                continue

            x, y, w, h = cv2.boundingRect(c)
            bx = (x / width) * 100.0
            by = (y / height) * 100.0
            bw = (w / width) * 100.0
            bh = (h / height) * 100.0

            bbox = BoundingBox(x=round(bx, 2), y=round(by, 2), width=round(bw, 2), height=round(bh, 2))
            bounding_boxes.append(bbox)

            s_conf = min(91.5, max(68.0, 65.0 + (area / total_pixels) * 200.0))
            max_conf = max(max_conf, s_conf)

            detections.append(
                DetectionItem(
                    label="smoke",
                    confidence=round(s_conf, 1),
                    box=bbox,
                    color="#f97316"
                )
            )

        # If zero candidate contours found via color masks:
        # Check if the image contains high luminance or red-dominant highlights
        detected = len(detections) > 0
        severity = self._estimate_severity(bounding_boxes, max_conf) if detected else None

        return FireDetectionResponse(
            detected=detected,
            confidence=round(max_conf, 1),
            detections=detections[:8], # Cap to top 8 targets
            boundingBoxes=bounding_boxes[:8],
            severityEstimate=severity,
            isDemo=True,
            modelName="OpenCV-CandidateDetector-Demo",
            statusMessage="Potential Fire Detected" if detected else "No Thermal/Smoke Anomalies Detected"
        )

    def _estimate_severity(self, boxes: List[BoundingBox], max_conf: float) -> str:
        """Estimates severity from detected flame/smoke spatial coverage."""
        total_box_area = sum((b.width * b.height) for b in boxes)
        if total_box_area > 12.0 or max_conf > 93.0:
            return "EXTREME"
        elif total_box_area > 5.0 or max_conf > 85.0:
            return "HIGH"
        elif total_box_area > 1.5:
            return "MODERATE"
        return "LOW"

fire_vision_service = FireVisionService()
