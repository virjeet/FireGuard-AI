import { FireIncident } from "../models/FireIncident.js";
import { Alert } from "../models/Alert.js";
import { mockStore } from "../models/mockStore.js";
import { isDbConnected } from "../db/connection.js";
import { nanoid } from "nanoid";
import { escapeRegex, sanitizeString, validateCoordinates } from "../utils/sanitize.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildIncidentDto(f) {
  return {
    id: f.incidentId,
    name: f.name,
    location: f.location,
    coordinates: [f.latitude, f.longitude],
    severity: f.severity,
    status: f.status,
    sourceType: f.sourceType,
    containmentPercentage: f.containmentPercentage,
    estimatedAreaHectares: f.fireArea,
    detectedAt: f.detectedAt,
    detectedBy: f.detectedBy,
    confidenceScore: f.detectionConfidence,
    evacuationStatus: f.evacuationStatus,
    environmentalConditions: f.environmentalConditions,
    imageUrl: f.imageUrl,
    verificationNotes: f.verificationNotes,
  };
}

function generateIncidentId() {
  // Format: FG-YYYYMMDD-XXXX
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = nanoid(4).toUpperCase();
  return `FG-${datePart}-${suffix}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export const incidentService = {
  // -------------------------------------------------------------------------
  // GET all incidents (with optional filters)
  // -------------------------------------------------------------------------
  getAllIncidents: async (filters = {}) => {
    if (isDbConnected()) {
      const query = {};
      if (filters.status) query.status = { $regex: new RegExp(`^${escapeRegex(filters.status)}$`, "i") };
      if (filters.severity) query.severity = filters.severity.toUpperCase();
      if (filters.sourceType) query.sourceType = filters.sourceType.toUpperCase();

      const incidents = await FireIncident.find(query).sort({ detectedAt: -1 }).lean();
      return incidents.map(buildIncidentDto);
    }

    // Fallback to mock store
    let list = mockStore.fires.map((fire) => ({
      id: fire.id,
      name: fire.name,
      location: fire.location,
      coordinates: fire.coordinates,
      severity: fire.severity,
      status: fire.status,
      sourceType: "MANUAL",
      containmentPercentage: fire.containmentPercentage,
      estimatedAreaHectares: fire.estimatedAreaHectares,
      detectedAt: fire.detectionTime,
      detectedBy: fire.detectedBy,
      confidenceScore: fire.detectionConfidence,
      evacuationStatus: fire.evacuationStatus,
    }));

    if (filters.status) list = list.filter((inc) => inc.status.toLowerCase() === filters.status.toLowerCase());
    if (filters.severity) list = list.filter((inc) => inc.severity.toLowerCase() === filters.severity.toLowerCase());
    return list;
  },

  // -------------------------------------------------------------------------
  // GET single incident by ID
  // -------------------------------------------------------------------------
  getIncidentById: async (id) => {
    if (isDbConnected()) {
      const fire = await FireIncident.findOne({
        incidentId: { $regex: new RegExp(`^${escapeRegex(id)}$`, "i") },
      }).lean();

      if (!fire) return null;

      return {
        ...buildIncidentDto(fire),
        tacticalResponse: {
          assignedCrews: 8,
          airTankersDispatched: fire.severity === "EXTREME" ? 3 : 1,
          evacuationOrdersSent: fire.evacuationStatus === "Ordered",
          defensivePerimeterPlanned: true,
        },
      };
    }

    const fire = mockStore.fires.find((f) => f.id.toLowerCase() === id.toLowerCase());
    if (!fire) return null;

    return {
      ...fire,
      detectedAt: fire.detectionTime,
      confidenceScore: fire.detectionConfidence,
      tacticalResponse: {
        assignedCrews: 8,
        airTankersDispatched: fire.severity === "EXTREME" ? 3 : 1,
        evacuationOrdersSent: fire.evacuationStatus === "Ordered",
        defensivePerimeterPlanned: true,
      },
    };
  },

  // -------------------------------------------------------------------------
  // POST — create incident from CV detection result (Phase 10)
  // -------------------------------------------------------------------------
  createIncident: async (data) => {
    const {
      name,
      latitude,
      longitude,
      severity = "MODERATE",
      detectionConfidence = null,
      fireArea = 0,
      imageUrl = null,
      location = null,
      environmentalConditions = {},
      sourceType = "CV_DETECTION",
      status = "DETECTED",
      verificationNotes = null,
      detectedBy = "AI Vision System",
    } = data;

    if (latitude === undefined || longitude === undefined) throw new Error("latitude and longitude are required");
    if (!validateCoordinates(latitude, longitude)) {
      throw new Error(`Invalid coordinates: latitude (${latitude}) must be between -90 and 90, longitude (${longitude}) between -180 and 180`);
    }
    if (!name || !name.trim()) throw new Error("name is required");

    const sanitizedName = sanitizeString(name);
    const sanitizedLocation = location ? sanitizeString(location) : `${Number(latitude).toFixed(4)}° N, ${Number(longitude).toFixed(4)}° E`;
    const sanitizedNotes = verificationNotes ? sanitizeString(verificationNotes) : null;
    const incidentId = data.incidentId || generateIncidentId();

    if (isDbConnected()) {
      const doc = await FireIncident.create({
        incidentId,
        name: sanitizedName,
        latitude: Number(latitude),
        longitude: Number(longitude),
        severity: severity.toUpperCase(),
        detectionConfidence: detectionConfidence !== null ? Number(detectionConfidence) : null,
        fireArea: Number(fireArea) || 0,
        imageUrl,
        location: sanitizedLocation,
        environmentalConditions,
        sourceType,
        status,
        verificationNotes: sanitizedNotes,
        detectedBy: sanitizeString(detectedBy),
      });

      // Auto-alert on HIGH/EXTREME severity or ACTIVE status
      const shouldAlert =
        ["HIGH", "EXTREME"].includes(severity.toUpperCase()) || status === "ACTIVE";

      if (shouldAlert) {
        try {
          await Alert.create({
            alertId: `ALT-${nanoid(6).toUpperCase()}`,
            title: `Potential Fire Detected — ${severity.toUpperCase()} Severity`,
            message: `A potential fire has been detected at ${doc.location}. Incident ID: ${incidentId}. Awaiting operator verification.`,
            severity: severity.toUpperCase() === "EXTREME" ? "CRITICAL" : "HIGH",
            region: doc.location || "Unknown Region",
            riskScore: severity === "EXTREME" ? 92 : severity === "HIGH" ? 75 : 55,
            recommendedAction:
              "Dispatch ground team for verification. Do not treat as confirmed wildfire until human operator verifies.",
            relatedIncidentId: incidentId,
          });
        } catch (alertErr) {
          // Alert creation failure is non-fatal
          console.warn("[incidentService] Alert creation failed:", alertErr.message);
        }
      }

      return buildIncidentDto(doc.toObject());
    }

    // Offline fallback — push to mock store
    const mockRecord = {
      id: incidentId,
      name,
      location: location || `${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E`,
      coordinates: [latitude, longitude],
      severity: severity.toUpperCase(),
      status,
      sourceType,
      containmentPercentage: 0,
      estimatedAreaHectares: fireArea,
      detectionTime: new Date().toISOString(),
      detectedBy,
      detectionConfidence: detectionConfidence,
      evacuationStatus: "None",
      environmentalConditions,
    };
    mockStore.fires.unshift(mockRecord);
    return mockRecord;
  },

  // -------------------------------------------------------------------------
  // PATCH — update incident status (Phase 10)
  // -------------------------------------------------------------------------
  updateIncidentStatus: async (incidentId, newStatus, verificationNotes = null) => {
    const validStatuses = [
      "DETECTED",
      "UNDER REVIEW",
      "ACTIVE",
      "MONITORED",
      "RESOLVED",
      "Active",
      "Contained",
      "Under Investigation",
      "Extinguished",
    ];

    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}. Valid options: ${validStatuses.join(", ")}`);
    }

    if (isDbConnected()) {
      const updates = { status: newStatus };
      if (verificationNotes !== null) updates.verificationNotes = verificationNotes;

      const updated = await FireIncident.findOneAndUpdate(
        { incidentId: { $regex: new RegExp(`^${incidentId}$`, "i") } },
        { $set: updates },
        { returnDocument: "after", lean: true }
      );

      if (!updated) throw new Error(`Incident ${incidentId} not found`);

      // Auto-alert when operator escalates to ACTIVE
      if (newStatus === "ACTIVE") {
        try {
          await Alert.create({
            alertId: `ALT-${nanoid(6).toUpperCase()}`,
            title: `Incident Confirmed ACTIVE — ${updated.severity} Severity`,
            message: `Operator has verified and escalated incident ${incidentId} to ACTIVE status at ${updated.location}.`,
            severity: updated.severity === "EXTREME" ? "CRITICAL" : "HIGH",
            region: updated.location || "Unknown Region",
            riskScore: 80,
            recommendedAction: "Initiate full response protocol. Deploy aerial and ground resources.",
            relatedIncidentId: incidentId,
          });
        } catch (_) {
          // Non-fatal
        }
      }

      return buildIncidentDto(updated);
    }

    // Fallback: update mock store
    const fire = mockStore.fires.find((f) => f.id.toLowerCase() === incidentId.toLowerCase());
    if (!fire) throw new Error(`Incident ${incidentId} not found`);
    fire.status = newStatus;
    return fire;
  },
};
