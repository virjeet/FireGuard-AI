import { Router } from "express";
import { alertController } from "../controllers/alertController.js";

const router = Router();

router.get("/", alertController.getAlerts);
router.post("/", alertController.createAlert);
router.patch("/:id/resolve", alertController.resolveAlert);
router.patch("/:id/status", alertController.resolveAlert);

export default router;
