import { analyticsService } from "../services/analyticsService.js";
import { successResponse } from "../utils/response.js";

export const analyticsController = {
  getAnalytics: async (req, res, next) => {
    try {
      const data = await analyticsService.getAnalyticsSummary();
      return successResponse(res, data, "Analytics summary retrieved successfully");
    } catch (err) {
      next(err);
    }
  },

  getAnalyticsDashboard: async (req, res, next) => {
    try {
      const filters = {
        dateRange: req.query.dateRange || "all",
        region: req.query.region || "all",
        severity: req.query.severity || "all",
      };
      const data = await analyticsService.getAnalyticsDashboard(filters);
      return successResponse(res, data, "Analytics dashboard telemetry retrieved successfully");
    } catch (err) {
      next(err);
    }
  },
};
