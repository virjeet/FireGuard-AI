import { alertService } from "../services/alertService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const alertController = {
  // GET /api/alerts
  getAlerts: async (req, res, next) => {
    try {
      const filters = {
        category: req.query.category,
        severity: req.query.severity,
        status: req.query.status,
        isRead: req.query.isRead,
      };
      const data = await alertService.getAllAlerts(filters);
      return successResponse(res, data, `Retrieved ${data.length} emergency alerts`);
    } catch (err) {
      next(err);
    }
  },

  // POST /api/alerts
  createAlert: async (req, res, next) => {
    try {
      const { title, message } = req.body;
      if (!title || !message) {
        return errorResponse(res, "title and message are required fields", 400);
      }
      const newAlert = await alertService.createAlert(req.body);
      return successResponse(res, newAlert, "Emergency alert created and queued for dispatch", 201);
    } catch (err) {
      next(err);
    }
  },

  // PATCH /api/alerts/:id/resolve
  resolveAlert: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { notes } = req.body || {};
      const resolved = await alertService.resolveAlert(id, notes);
      return successResponse(res, resolved, `Alert ${id} has been marked as RESOLVED`);
    } catch (err) {
      if (err.message.includes("not found")) {
        return errorResponse(res, err.message, 404);
      }
      next(err);
    }
  },
};
