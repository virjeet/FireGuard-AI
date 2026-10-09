import { FireIncident } from "../models/FireIncident.js";
import { mockStore } from "../models/mockStore.js";
import { isDbConnected } from "../db/connection.js";

export const fireService = {
  getAllFires: async (filters = {}) => {
    if (isDbConnected()) {
      const query = {};
      if (filters.status) query.status = { $regex: new RegExp(`^${filters.status}$`, "i") };
      if (filters.severity) query.severity = filters.severity.toUpperCase();
      return await FireIncident.find(query).sort({ detectedAt: -1 }).lean();
    }

    // Fallback: in-memory mock store
    let list = [...mockStore.fires];
    if (filters.status) list = list.filter((f) => f.status.toLowerCase() === filters.status.toLowerCase());
    if (filters.severity) list = list.filter((f) => f.severity.toLowerCase() === filters.severity.toLowerCase());
    return list;
  },

  getFireById: async (id) => {
    if (isDbConnected()) {
      return await FireIncident.findOne({
        incidentId: { $regex: new RegExp(`^${id}$`, "i") },
      }).lean();
    }
    return mockStore.fires.find((f) => f.id.toLowerCase() === id.toLowerCase()) || null;
  },

  createFire: async (data) => {
    const newId = `INC-${Math.floor(1000 + Math.random() * 9000)}`;

    if (isDbConnected()) {
      const doc = new FireIncident({
        incidentId: newId,
        name: data.name,
        location: data.location,
        latitude: data.latitude || data.coordinates?.[0] || 39.75,
        longitude: data.longitude || data.coordinates?.[1] || -121.05,
        severity: (data.severity || "HIGH").toUpperCase(),
        status: data.status || "Active",
        containmentPercentage: Number(data.containmentPercentage) || 0,
        fireArea: Number(data.estimatedAreaHectares) || 100,
        detectionConfidence: Number(data.detectionConfidence) || 90.0,
        detectedBy: data.detectedBy || "Ground Sensor Network",
        evacuationStatus: data.evacuationStatus || "Warning",
        environmentalConditions: data.environmentalConditions || {
          temperature: 32.0,
          humidity: 18,
          windSpeed: 30,
          windDirection: "NE",
          rainfall: 0.0,
        },
      });
      return await doc.save();
    }

    // Fallback
    const newFire = {
      id: newId,
      name: data.name,
      location: data.location,
      coordinates: data.coordinates || [39.75, -121.05],
      severity: data.severity || "HIGH",
      status: data.status || "Active",
      containmentPercentage: Number(data.containmentPercentage) || 0,
      estimatedAreaHectares: Number(data.estimatedAreaHectares) || 100,
      detectionConfidence: Number(data.detectionConfidence) || 90.0,
      detectionTime: "Just now",
      detectedBy: data.detectedBy || "Ground Sensor Network",
      evacuationStatus: data.evacuationStatus || "Warning",
      environmentalConditions: data.environmentalConditions || {
        temperature: 32.0, humidity: 18, wind: "30 km/h NE", rainfall: 0.0,
      },
    };
    mockStore.fires.unshift(newFire);
    return newFire;
  },
};
