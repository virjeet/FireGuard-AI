import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import riskRoutes from "./riskRoutes.js";
import environmentRoutes from "./environmentRoutes.js";
import fireRoutes from "./fireRoutes.js";
import incidentRoutes from "./incidentRoutes.js";
import alertRoutes from "./alertRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import exposureRoutes from "./exposureRoutes.js";

const apiRouter = Router();

apiRouter.use("/", healthRoutes);
apiRouter.use("/risk", riskRoutes);
apiRouter.use("/environment", environmentRoutes);
apiRouter.use("/fires", fireRoutes);
apiRouter.use("/incidents", incidentRoutes);
apiRouter.use("/alerts", alertRoutes);
apiRouter.use("/analytics", analyticsRoutes);
apiRouter.use("/exposure", exposureRoutes);

export default apiRouter;

