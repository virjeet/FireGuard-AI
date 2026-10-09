import { Router } from "express";
import { fireController } from "../controllers/fireController.js";
import multer from "multer";
import FormData from "form-data";
import fetch from "node-fetch";
import { strictRateLimiter } from "../middleware/rateLimiter.js";

const router = Router();

// ---------------------------------------------------------------------------
// Multer Configuration: memory storage, 15 MB limit, strict MIME + ext check
// ---------------------------------------------------------------------------
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/tiff"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const rawName = (file.originalname || "").toLowerCase();
    const lastDot = rawName.lastIndexOf(".");
    const ext = lastDot !== -1 ? rawName.slice(lastDot) : "";

    const mimeValid = ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase());
    const extValid = ALLOWED_EXTENSIONS.includes(ext);

    if (mimeValid && extValid) {
      return cb(null, true);
    }

    const err = new Error(
      `Unsupported file type '${file.mimetype}'. Allowed formats: JPEG, PNG, WEBP, or TIFF.`
    );
    err.statusCode = 400;
    cb(err);
  },
});

// Middleware to capture Multer upload errors gracefully
function handleUpload(req, res, next) {
  upload.single("image")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "Uploaded image exceeds maximum allowable limit of 15MB.",
        });
      }
      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || "File upload error.",
      });
    }
    next();
  });
}

// ---------------------------------------------------------------------------
// POST /api/fires/detect  — proxy to FastAPI :8000/detect-fire
// ---------------------------------------------------------------------------
router.post("/detect", strictRateLimiter, handleUpload, async (req, res) => {
  if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
    return res.status(400).json({ success: false, message: "No image file provided or file is empty." });
  }

  const ML_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

  try {
    const form = new FormData();
    form.append("image", req.file.buffer, {
      filename: req.file.originalname || "upload.jpg",
      contentType: req.file.mimetype,
    });

    const mlResponse = await fetch(`${ML_URL}/detect-fire`, {
      method: "POST",
      body: form,
      headers: form.getHeaders(),
      // 30-second timeout
      signal: AbortSignal.timeout(30_000),
    });

    const json = await mlResponse.json();

    if (!mlResponse.ok) {
      return res.status(mlResponse.status).json({ success: false, message: json.detail || "ML service error" });
    }

    return res.json({ success: true, data: json });
  } catch (err) {
    console.error("[fireRoutes] /detect proxy error:", err.message);
    return res.status(503).json({
      success: false,
      message: "Fire detection service unavailable. Ensure ml-service is running on port 8000.",
    });
  }
});

// ---------------------------------------------------------------------------
// Standard CRUD routes
// ---------------------------------------------------------------------------
router.get("/", fireController.getFires);
router.get("/:id", fireController.getFireById);
router.post("/", fireController.createFire);

export default router;
