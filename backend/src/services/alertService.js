import { Alert } from "../models/Alert.js";
import { mockStore } from "../models/mockStore.js";
import { isDbConnected } from "../db/connection.js";
import { nanoid } from "nanoid";
import { escapeRegex, sanitizeString } from "../utils/sanitize.js";

function buildAlertDto(a) {
  return {
    id: a.alertId || a.id,
    alertId: a.alertId || a.id,
    title: a.title,
    category: a.category || "ENVIRONMENTAL WARNING",
    severity: a.severity || "HIGH",
    location: a.location || a.region || "Sector Focus Zone",
    region: a.region || a.location || "Sector Focus Zone",
    message: a.message,
    riskScore: a.riskScore || 75,
    environmentalFactors: a.environmentalFactors || {
      temperature: 32,
      humidity: 18,
      windSpeed: 28,
      windDirection: "NE",
      rainfall: 0,
      droughtIndex: 480,
    },
    recommendedAction: a.recommendedAction || "Monitor local telemetry.",
    status: (a.status || "ACTIVE").toUpperCase(),
    isRead: Boolean(a.isRead),
    timestamp: a.createdAt ? new Date(a.createdAt).toISOString() : a.timestamp || new Date().toISOString(),
    createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : new Date().toISOString(),
    resolvedAt: a.resolvedAt ? new Date(a.resolvedAt).toISOString() : null,
    resolvedBy: a.resolvedBy || null,
    relatedIncidentId: a.relatedIncidentId || null,
  };
}

export const alertService = {
  // -------------------------------------------------------------------------
  // GET all alerts with multi-criteria filtering
  // -------------------------------------------------------------------------
  getAllAlerts: async (filters = {}) => {
    if (isDbConnected()) {
      const query = {};
      if (filters.category && filters.category !== "All") {
        query.category = { $regex: new RegExp(`^${escapeRegex(filters.category)}$`, "i") };
      }
      if (filters.severity && filters.severity !== "All") {
        query.severity = { $regex: new RegExp(`^${escapeRegex(filters.severity)}$`, "i") };
      }
      if (filters.status && filters.status !== "All") {
        query.status = { $regex: new RegExp(`^${escapeRegex(filters.status)}$`, "i") };
      }
      if (filters.isRead !== undefined) {
        query.isRead = filters.isRead === "true" || filters.isRead === true;
      }
      const docs = await Alert.find(query).sort({ createdAt: -1 }).lean();
      return docs.map(buildAlertDto);
    }

    // In-memory fallback
    let list = mockStore.alerts.map(buildAlertDto);
    if (filters.category && filters.category !== "All") {
      list = list.filter((a) => a.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.severity && filters.severity !== "All") {
      list = list.filter((a) => a.severity.toLowerCase() === filters.severity.toLowerCase());
    }
    if (filters.status && filters.status !== "All") {
      list = list.filter((a) => a.status.toLowerCase() === filters.status.toLowerCase());
    }
    return list;
  },

  // -------------------------------------------------------------------------
  // CREATE alert (in MongoDB)
  // -------------------------------------------------------------------------
  createAlert: async (data) => {
    const alertId = data.alertId || `ALT-${nanoid(6).toUpperCase()}`;

    const payload = {
      alertId,
      category: data.category || "ENVIRONMENTAL WARNING",
      title: data.title,
      message: data.message,
      severity: (data.severity || "HIGH").toUpperCase(),
      location: data.location || data.region || "Sector Focus Zone",
      region: data.region || data.location || "Sector Focus Zone",
      riskScore: Number(data.riskScore) || 75,
      environmentalFactors: data.environmentalFactors || {
        temperature: Number(data.temperature) || 33.5,
        humidity: Number(data.humidity) || 16.0,
        windSpeed: Number(data.windSpeed) || 32.0,
        windDirection: data.windDirection || "NNE",
        rainfall: Number(data.rainfall) || 0,
        droughtIndex: Number(data.droughtIndex) || 520,
      },
      recommendedAction:
        data.recommendedAction ||
        "Issue local perimeter surveillance and notify municipal dispatch centers.",
      status: (data.status || "ACTIVE").toUpperCase(),
      isRead: false,
      relatedIncidentId: data.relatedIncidentId || null,
    };

    if (isDbConnected()) {
      const doc = await Alert.create(payload);
      return buildAlertDto(doc.toObject());
    }

    // In-memory fallback
    const mockRecord = {
      ...payload,
      id: alertId,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    mockStore.alerts.unshift(mockRecord);
    return buildAlertDto(mockRecord);
  },

  // -------------------------------------------------------------------------
  // RESOLVE alert (Mark status = RESOLVED)
  // -------------------------------------------------------------------------
  resolveAlert: async (alertId, notes = "Operator confirmed threat stabilized") => {
    if (isDbConnected()) {
      const updated = await Alert.findOneAndUpdate(
        { alertId: { $regex: new RegExp(`^${alertId}$`, "i") } },
        {
          $set: {
            status: "RESOLVED",
            resolvedAt: new Date(),
            resolvedBy: notes,
          },
        },
        { returnDocument: "after", lean: true }
      );

      if (!updated) {
        throw new Error(`Alert with ID ${alertId} not found`);
      }

      return buildAlertDto(updated);
    }

    // Fallback
    const found = mockStore.alerts.find(
      (a) => (a.alertId || a.id || "").toLowerCase() === alertId.toLowerCase()
    );
    if (!found) throw new Error(`Alert with ID ${alertId} not found`);
    found.status = "RESOLVED";
    found.resolvedAt = new Date().toISOString();
    found.resolvedBy = notes;
    return buildAlertDto(found);
  },
};
