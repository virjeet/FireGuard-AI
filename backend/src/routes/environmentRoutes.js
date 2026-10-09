import { Router } from "express";
import { environmentController } from "../controllers/environmentController.js";

const router = Router();

router.get("/:location", environmentController.getEnvironment);

export default router;
