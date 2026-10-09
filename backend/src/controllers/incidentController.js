import { incidentService } from "../services/incidentService.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const incidentController = {
  // GET /api/incidents
  getIncidents: async (req, res, next) => {
    try {
      const filters = {
        status: req.query.status,
        severity: req.query.severity,
        sourceType: req.query.sourceType,
      };
      const data = await incidentService.getAllIncidents(filters);
      return successResponse(res, data, `Retrieved ${data.length} incidents`);
    } catch (err) {
      next(err);
    }
  },

  // GET /api/incidents/:id
  getIncidentById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const incident = await incidentService.getIncidentById(id);
      if (!incident) {
        return errorResponse(res, `Incident with ID ${id} not found`, 404);
      }
      return successResponse(res, incident, `Incident dossier ${id} retrieved`);
    } catch (err) {
      next(err);
    }
  },

  // POST /api/incidents — create incident from CV detection
  createIncident: async (req, res, next) => {
    try {
      const incident = await incidentService.createIncident(req.body);
      return successResponse(res, incident, "Incident created", 201);
    } catch (err) {
      if (err.message.includes("required") || err.message.includes("Invalid")) {
        return errorResponse(res, err.message, 400);
      }
      next(err);
    }
  },

  // PATCH /api/incidents/:id/status — operator updates status
  updateStatus: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status, verificationNotes } = req.body;

      if (!status) {
        return errorResponse(res, "status field is required in request body", 400);
      }

      const updated = await incidentService.updateIncidentStatus(id, status, verificationNotes || null);
      return successResponse(res, updated, `Incident ${id} status updated to ${status}`);
    } catch (err) {
      if (err.message.includes("not found")) return errorResponse(res, err.message, 404);
      if (err.message.includes("Invalid status")) return errorResponse(res, err.message, 400);
      next(err);
    }
  },
};
