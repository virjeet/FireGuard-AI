import { Router } from "express";
import { analyticsController } from "../controllers/analyticsController.js";

const router = Router();

// GET /api/analytics/dashboard?dateRange=...&region=...&severity=...
router.get("/dashboard", analyticsController.getAnalyticsDashboard);
// GET /api/analytics (defaults to full dashboard)
router.get("/", analyticsController.getAnalyticsDashboard);
// GET /api/analytics/summary (legacy KPI endpoint)
router.get("/summary", analyticsController.getAnalytics);

export default router;
