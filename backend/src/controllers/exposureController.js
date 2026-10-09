import { exposureService } from "../services/exposureService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const exposureController = {
  getExposure: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!id) {
        return errorResponse(res, "Target ID is required for exposure analysis", 400);
      }
      const data = await exposureService.getExposureForTarget(id);
      return successResponse(res, data, `Exposure analysis calculated for ${id}`);
    } catch (err) {
      next(err);
    }
  },
};
