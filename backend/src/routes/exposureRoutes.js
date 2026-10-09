import { Router } from "express";
import { exposureController } from "../controllers/exposureController.js";

const router = Router();

router.get("/:id", exposureController.getExposure);

export default router;
