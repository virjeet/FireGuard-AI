import { fireService } from "../services/fireService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const fireController = {
  getFires: async (req, res, next) => {
    try {
      const filters = {
        status: req.query.status,
        severity: req.query.severity,
      };
      const data = await fireService.getAllFires(filters);
      return successResponse(res, data, `Retrieved ${data.length} active fire records`);
    } catch (err) {
      next(err);
    }
  },

  getFireById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const fire = await fireService.getFireById(id);
      if (!fire) {
        return errorResponse(res, `Fire incident with ID ${id} not found`, 404);
      }
      return successResponse(res, fire, `Fire record ${id} retrieved`);
    } catch (err) {
      next(err);
    }
  },

  createFire: async (req, res, next) => {
    try {
      const { name, location } = req.body;
      if (!name || !location) {
        return errorResponse(res, "name and location are required fields", 400);
      }
      const newFire = await fireService.createFire(req.body);
      return successResponse(res, newFire, "Fire incident record successfully created", 201);
    } catch (err) {
      next(err);
    }
  },
};
