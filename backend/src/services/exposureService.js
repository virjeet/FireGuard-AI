import { FireIncident } from "../models/FireIncident.js";
import { isDbConnected } from "../db/connection.js";

// Deterministic mock exposure generator based on coordinate/severity hash
function generateEstimatedExposure(targetId, name, location, severity, fireArea = 500) {
  // Simple deterministic seed from string
  const seed = (targetId + name).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);

  const isExtreme = (severity || "").toUpperCase() === "EXTREME";
  const isHigh = (severity || "").toUpperCase() === "HIGH";

  // Scale estimates by fireArea and severity
  const basePop = isExtreme ? 14500 : isHigh ? 8200 : 3400;
  const exposedPopulation = Math.round(basePop + (seed % 2500) + fireArea * 2.5);
  const vulnerablePopulation = Math.round(exposedPopulation * 0.18);
  const estimatedHouseholds = Math.round(exposedPopulation / 2.6);
  const bufferRadiusKm = isExtreme ? 25 : isHigh ? 15 : 8;

  const nearbyRoads = [
    {
      name: (seed % 2 === 0) ? "State Route 70 (Feather River Corridor)" : "Interstate 80 Mountain Pass",
      distanceKm: +(1.2 + (seed % 5) * 0.4).toFixed(1),
      status: isExtreme ? "EVACUATION CORRIDOR — ONE WAY FLOW" : isHigh ? "HEAVY SMOKE HAZARD" : "CLEAR",
      laneCapacity: "2 Lanes / 1,400 vehicles/hr",
      closureRisk: isExtreme ? "HIGH" : "MODERATE",
    },
    {
      name: "County Road 114 (East Ridge Arterial)",
      distanceKm: +(2.8 + (seed % 4) * 0.5).toFixed(1),
      status: isExtreme ? "CLOSURE RECOMMENDED" : "OPEN FOR EMERGENCY VEHICLES ONLY",
      laneCapacity: "2 Lanes / 800 vehicles/hr",
      closureRisk: isExtreme ? "IMMINENT" : "ELEVATED",
    },
    {
      name: "Timberline Perimeter Access Route",
      distanceKm: +(0.8 + (seed % 3) * 0.3).toFixed(1),
      status: "TACTICAL CREW INGRESS ONLY",
      laneCapacity: "1.5 Lanes / Unpaved Access",
      closureRisk: "DIRECT THREAT",
    },
  ];

  const nearbySchools = [
    {
      name: `${location.split(" ")[0] || "Pine"} Community Elementary School`,
      distanceKm: +(3.4 + (seed % 4) * 0.7).toFixed(1),
      studentCount: 380 + (seed % 150),
      status: isExtreme ? "EVACUATION IN PROGRESS" : isHigh ? "SHELTER IN PLACE ORDERED" : "MONITORING ADVISORY",
    },
    {
      name: "Highland Valley Regional High School",
      distanceKm: +(6.8 + (seed % 6) * 0.9).toFixed(1),
      studentCount: 920 + (seed % 200),
      status: isExtreme ? "CAMPUS REPURPOSED AS EVAC CENTER" : "ACTIVE ADVISORY",
    },
  ];

  const nearbyHospitals = [
    {
      name: "Northern Foothills Community Memorial Hospital",
      distanceKm: +(5.2 + (seed % 5) * 0.8).toFixed(1),
      bedCapacity: 124,
      icuBedsAvailable: 8,
      hasBurnUnit: isExtreme,
      status: isExtreme ? "STANDBY FOR CASUALTY INFLUX" : "NORMAL OPERATIONS",
    },
    {
      name: "Pine Creek Urgent Care & First Response Clinic",
      distanceKm: +(2.1 + (seed % 3) * 0.6).toFixed(1),
      bedCapacity: 24,
      icuBedsAvailable: 2,
      hasBurnUnit: false,
      status: isExtreme ? "PREPARING PRECAUTIONARY TRANSFER" : "ACTIVE TRIAGE READY",
    },
  ];

  const criticalInfrastructure = [
    {
      name: "Pacific Grid 230kV Transmission Substation",
      type: "Power Grid Substation",
      distanceKm: +(1.4 + (seed % 3) * 0.5).toFixed(1),
      threatLevel: isExtreme ? "DIRECT THREAT — FLAME DEFENSIVE WRAP" : "ELEVATED SMOKE RISK",
    },
    {
      name: "Municipal Water Intake & Filtration Station #3",
      type: "Water Supply Plant",
      distanceKm: +(2.6 + (seed % 4) * 0.4).toFixed(1),
      threatLevel: isExtreme ? "DEFENSIVE SPRINKLER ENGAGED" : "MONITORED",
    },
    {
      name: "Apex Ridge Microwave Telecom Tower",
      type: "Emergency Comms Relay",
      distanceKm: +(0.9 + (seed % 2) * 0.6).toFixed(1),
      threatLevel: isExtreme ? "DIRECT THREAT" : "OPERATIONAL",
    },
    {
      name: "Sierra Timber Natural Gas Pipeline Valve 14",
      type: "Fuel Infrastructure",
      distanceKm: +(3.8 + (seed % 5) * 0.7).toFixed(1),
      threatLevel: isExtreme ? "SHUTOFF VALVE ON STANDBY" : "MONITORED",
    },
  ];

  return {
    targetId,
    targetName: name,
    location,
    severity: (severity || "HIGH").toUpperCase(),
    bufferRadiusKm,
    exposedPopulation,
    vulnerablePopulation,
    estimatedHouseholds,
    nearbyRoads,
    nearbySchools,
    nearbyHospitals,
    criticalInfrastructure,
    isEstimated: true,
    disclaimer:
      "ESTIMATED / DEMO DATA — Spatial vulnerability model based on simulated buffers. Never fabricate official census, evacuation, or hospital statistics.",
    generatedAt: new Date().toISOString(),
  };
}

export const exposureService = {
  getExposureForTarget: async (targetId) => {
    let incident = null;

    if (isDbConnected()) {
      try {
        incident = await FireIncident.findOne({
          incidentId: { $regex: new RegExp(`^${targetId}$`, "i") },
        }).lean();
      } catch (_) {}
    }

    if (incident) {
      return generateEstimatedExposure(
        incident.incidentId,
        incident.name,
        incident.location || "Active Fire Sector",
        incident.severity,
        incident.fireArea || 500
      );
    }

    // Generic fallback for any target ID or zone ID
    return generateEstimatedExposure(
      targetId,
      `Target Zone ${targetId}`,
      "Regional Mountain Corridor",
      "HIGH",
      750
    );
  },
};
