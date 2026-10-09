import { Router } from "express";
import { incidentController } from "../controllers/incidentController.js";

const router = Router();

router.get("/", incidentController.getIncidents);
router.get("/:id", incidentController.getIncidentById);
router.post("/", incidentController.createIncident);
router.patch("/:id/status", incidentController.updateStatus);

export default router;
