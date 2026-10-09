import { successResponse } from "../utils/response.js";

export const healthController = {
  getHealth: async (req, res, next) => {
    try {
      const data = {
        status: "healthy",
        service: "FireGuard AI Node.js Express Backend",
        version: "1.0.0",
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development",
      };
      return successResponse(res, data, "FireGuard API is operational");
    } catch (err) {
      next(err);
    }
  },
};
