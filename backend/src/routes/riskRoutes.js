import { Router } from "express";
import { riskController } from "../controllers/riskController.js";

const router = Router();

router.get("/", riskController.getRisk);
router.get("/explainability/global", riskController.getGlobalExplainability);
router.get("/:locationId", riskController.getRiskByLocation);
router.post("/predict", riskController.predictRisk);

export default router;
