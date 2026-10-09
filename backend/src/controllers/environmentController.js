import { environmentService } from "../services/environmentService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const environmentController = {
  getEnvironment: async (req, res, next) => {
    try {
      const location = req.params.location?.trim();
      if (!location) {
        return errorResponse(res, "location parameter is required", 400);
      }
      const data = await environmentService.getEnvironmentByLocation(location);
      return successResponse(
        res,
        data,
        `Environmental telemetry for ${location} retrieved from ${data.provider || "provider"}`
      );
    } catch (err) {
      next(err);
    }
  },
};
