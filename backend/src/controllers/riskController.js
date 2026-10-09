import { riskService } from "../services/riskService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const riskController = {
  getRisk: async (req, res, next) => {
    try {
      const data = await riskService.getRiskOverview();
      return successResponse(res, data, "Wildfire risk overview retrieved successfully");
    } catch (err) {
      next(err);
    }
  },

  getRiskByLocation: async (req, res, next) => {
    try {
      const { locationId } = req.params;
      if (!locationId) {
        return errorResponse(res, "locationId parameter is required", 400);
      }
      const data = await riskService.getRiskByLocation(locationId);
      return successResponse(res, data, `Risk data for ${locationId} retrieved`);
    } catch (err) {
      next(err);
    }
  },

  predictRisk: async (req, res, next) => {
    try {
      const { temperature, humidity, windSpeed } = req.body;
      if (temperature === undefined || humidity === undefined || windSpeed === undefined) {
        return errorResponse(
          res,
          "Missing essential parameters: temperature, humidity, and windSpeed are required",
          400
        );
      }

      const prediction = await riskService.predictRisk(req.body);
      return successResponse(res, prediction, "Wildfire susceptibility simulation completed", 200);
    } catch (err) {
      next(err);
    }
  },

  getGlobalExplainability: async (req, res, next) => {
    try {
      const data = await riskService.getGlobalExplainability();
      return successResponse(res, data, "Global model SHAP explainability retrieved", 200);
    } catch (err) {
      next(err);
    }
  },
};
