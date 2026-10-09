/**
 * FireGuard AI — MongoDB Seed Script
 * Run: node src/db/seed.js
 *
 * Seeds all 4 collections with realistic demo data.
 * Safe to re-run: clears existing data before inserting.
 */

import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { FireIncident } from "../models/FireIncident.js";
import { RiskAssessment } from "../models/RiskAssessment.js";
import { EnvironmentalObservation } from "../models/EnvironmentalObservation.js";
import { Alert } from "../models/Alert.js";

const MONGO_URI = process.env.MONGODB_URI;

if (!MONGO_URI) {
  console.error("❌ MONGODB_URI not set in environment. Aborting seed.");
  process.exit(1);
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const fireIncidents = [
  {
    incidentId: "INC-FSI-0104",
    name: "Sagwara Teak Understory Fire Front",
    latitude: 23.68,
    longitude: 74.02,
    location: "Sagwara Reserve Forest, Dungarpur, Rajasthan",
    detectedAt: new Date(Date.now() - 1.25 * 60 * 60 * 1000),
    detectionConfidence: 95.4,
    severity: "EXTREME",
    fireArea: 420,
    status: "Active",
    containmentPercentage: 15,
    detectedBy: "FSI Satellite VIIRS & Forest Drone Squad #1",
    evacuationStatus: "Ordered",
    environmentalConditions: {
      temperature: 41.8,
      humidity: 12,
      windSpeed: 32,
      windDirection: "W",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-FSI-0201",
    name: "Similipal South Core Sal Flare",
    latitude: 21.88,
    longitude: 86.32,
    location: "Karanjia Division, Similipal Biosphere, Odisha",
    detectedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
    detectionConfidence: 96.2,
    severity: "EXTREME",
    fireArea: 650,
    status: "Active",
    containmentPercentage: 10,
    detectedBy: "FSI Forest Fire Alert System (FAST 3.0)",
    evacuationStatus: "Ordered",
    environmentalConditions: {
      temperature: 39.1,
      humidity: 17,
      windSpeed: 28,
      windDirection: "SE",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-FSI-0301",
    name: "Pauri Garhwal Chir Pine Ridge Fire",
    latitude: 30.15,
    longitude: 78.78,
    location: "Srinagar Garhwal Forest Division, Uttarakhand",
    detectedAt: new Date(Date.now() - 3.8 * 60 * 60 * 1000),
    detectionConfidence: 97.1,
    severity: "EXTREME",
    fireArea: 520,
    status: "Active",
    containmentPercentage: 20,
    detectedBy: "Sentinel-2 MSI Radiometry Patrol",
    evacuationStatus: "Warning",
    environmentalConditions: {
      temperature: 35.0,
      humidity: 12,
      windSpeed: 38,
      windDirection: "NW",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-FSI-0109",
    name: "Aravalli Ridge Thermal Hotspot",
    latitude: 23.82,
    longitude: 73.55,
    location: "Bichhiwara Forest Range, Dungarpur, Rajasthan",
    detectedAt: new Date(Date.now() - 5.5 * 60 * 60 * 1000),
    detectionConfidence: 89.6,
    severity: "HIGH",
    fireArea: 180,
    status: "Active",
    containmentPercentage: 40,
    detectedBy: "MODIS Thermal Pass",
    evacuationStatus: "Warning",
    environmentalConditions: {
      temperature: 39.4,
      humidity: 16,
      windSpeed: 24,
      windDirection: "W",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-8821",
    name: "Canyon Ridge Complex (Benchmark)",
    latitude: 39.95,
    longitude: -121.15,
    location: "Plumas National Forest Sector B",
    detectedAt: new Date(Date.now() - 1.75 * 60 * 60 * 1000),
    detectionConfidence: 96.8,
    severity: "EXTREME",
    fireArea: 2450,
    status: "Active",
    containmentPercentage: 15,
    detectedBy: "AI Vision Drone Squad #4",
    evacuationStatus: "Ordered",
    environmentalConditions: {
      temperature: 37.4,
      humidity: 10,
      windSpeed: 46,
      windDirection: "NNE",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-8819",
    name: "Pine Creek Valley Flare",
    latitude: 39.75,
    longitude: -120.95,
    location: "Sierra Foothills Corridor",
    detectedAt: new Date(Date.now() - 4.17 * 60 * 60 * 1000),
    detectionConfidence: 91.2,
    severity: "HIGH",
    fireArea: 820,
    status: "Active",
    containmentPercentage: 42,
    detectedBy: "Satellite VIIRS Downlink",
    evacuationStatus: "Warning",
    environmentalConditions: {
      temperature: 33.8,
      humidity: 15,
      windSpeed: 32,
      windDirection: "NE",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-8812",
    name: "Dry Gulch Undergrowth Burn",
    latitude: 39.62,
    longitude: -121.60,
    location: "Butte Basin West",
    detectedAt: new Date(Date.now() - 8.5 * 60 * 60 * 1000),
    detectionConfidence: 94.5,
    severity: "EXTREME",
    fireArea: 1400,
    status: "Active",
    containmentPercentage: 28,
    detectedBy: "AI Vision Drone #DR-02",
    evacuationStatus: "Ordered",
    environmentalConditions: {
      temperature: 36.1,
      humidity: 12,
      windSpeed: 40,
      windDirection: "N",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-8804",
    name: "Timberline East Hotspot",
    latitude: 39.42,
    longitude: -120.25,
    location: "Tahoe Boundary Foothills",
    detectedAt: new Date(Date.now() - 12.25 * 60 * 60 * 1000),
    detectionConfidence: 84.0,
    severity: "MODERATE",
    fireArea: 120,
    status: "Under Investigation",
    containmentPercentage: 75,
    detectedBy: "Ground Sensor #09",
    evacuationStatus: "None",
    environmentalConditions: {
      temperature: 26.5,
      humidity: 28,
      windSpeed: 18,
      windDirection: "W",
      rainfall: 0.0,
    },
  },
  {
    incidentId: "INC-8790",
    name: "Cedar Bluffs Containment Line",
    latitude: 39.31,
    longitude: -121.20,
    location: "Yuba Watershed North",
    detectedAt: new Date(Date.now() - 26 * 60 * 60 * 1000),
    detectionConfidence: 89.0,
    severity: "LOW",
    fireArea: 410,
    status: "Contained",
    containmentPercentage: 94,
    detectedBy: "Satellite MODIS Pass",
    evacuationStatus: "None",
    environmentalConditions: {
      temperature: 24.0,
      humidity: 36,
      windSpeed: 14,
      windDirection: "SW",
      rainfall: 1.2,
    },
  },
];

const riskAssessments = [
  {
    location: "Northern Sierra Nevada Sector",
    locationId: "sierra-nevada",
    latitude: 39.75,
    longitude: -121.05,
    riskScore: 78,
    riskCategory: "HIGH",
    inputFeatures: {
      temperature: 34.2,
      humidity: 14,
      windSpeed: 38.5,
      droughtCode: 520,
      slopeAngle: 28,
      vegetationMoisture: 12,
    },
    topFactors: [
      { feature: "Relative Humidity Deficit (<15%)", impact: "+30 pts", weight: 0.35 },
      { feature: "Sustained NNE Wind Gusts (38 km/h)", impact: "+26 pts", weight: 0.30 },
      { feature: "Extreme Drought Code (520/800)", impact: "+16 pts", weight: 0.20 },
      { feature: "Steep Canyon Slopes (28°)", impact: "+6 pts", weight: 0.15 },
    ],
    model: "FireGuard-XGBoost-FWI-v1.0 (Prototype)",
  },
  {
    location: "Southern California Chaparral Belt",
    locationId: "socal-chaparral",
    latitude: 34.05,
    longitude: -118.25,
    riskScore: 91,
    riskCategory: "EXTREME",
    inputFeatures: {
      temperature: 38.0,
      humidity: 9,
      windSpeed: 52.0,
      droughtCode: 690,
      slopeAngle: 22,
      vegetationMoisture: 6,
    },
    topFactors: [
      { feature: "Santa Ana Wind Flow (52 km/h)", impact: "+35 pts", weight: 0.40 },
      { feature: "Critical Humidity Depletion (9%)", impact: "+32 pts", weight: 0.35 },
      { feature: "Dry Brush Fuel Bed Index", impact: "+18 pts", weight: 0.15 },
      { feature: "Urban Interface Density", impact: "+6 pts", weight: 0.10 },
    ],
    model: "FireGuard-XGBoost-FWI-v1.0 (Prototype)",
  },
  {
    location: "Pacific Northwest Cascades",
    locationId: "pnw-cascades",
    latitude: 47.60,
    longitude: -121.50,
    riskScore: 44,
    riskCategory: "MODERATE",
    inputFeatures: {
      temperature: 24.5,
      humidity: 38,
      windSpeed: 18.0,
      droughtCode: 290,
      slopeAngle: 18,
      vegetationMoisture: 35,
    },
    topFactors: [
      { feature: "Mid-Range Temperature (24.5°C)", impact: "+14 pts", weight: 0.30 },
      { feature: "Moderate Wind Velocity (18 km/h)", impact: "+8 pts", weight: 0.20 },
      { feature: "Drought Code (290/800)", impact: "+5 pts", weight: 0.15 },
    ],
    model: "FireGuard-XGBoost-FWI-v1.0 (Prototype)",
  },
  {
    location: "Iberian Mediterranean Arc",
    locationId: "mediterranean-arc",
    latitude: 38.72,
    longitude: -9.14,
    riskScore: 67,
    riskCategory: "HIGH",
    inputFeatures: {
      temperature: 36.8,
      humidity: 18,
      windSpeed: 34.0,
      droughtCode: 480,
      slopeAngle: 20,
      vegetationMoisture: 14,
    },
    topFactors: [
      { feature: "High Temperature (36.8°C)", impact: "+20 pts", weight: 0.30 },
      { feature: "Low Humidity (18%)", impact: "+24 pts", weight: 0.32 },
      { feature: "Easterly Wind Flow (34 km/h)", impact: "+16 pts", weight: 0.25 },
    ],
    model: "FireGuard-XGBoost-FWI-v1.0 (Prototype)",
  },
];

const environmentalObservations = [
  {
    location: "Northern Sierra Nevada Sector B",
    locationId: "sierra-nevada",
    temperature: 34.2,
    humidity: 14,
    windSpeed: 38.5,
    windDirection: "NNE (25°)",
    rainfall: 0.0,
    soilMoisture: 8,
    ndvi: 0.28,
    droughtCode: 520,
    fineFuelMoistureCode: 92.4,
    vegetationCondition: "Desiccated conifer undergrowth & beetle-kill timber",
  },
  {
    location: "Southern California Chaparral Belt",
    locationId: "socal-chaparral",
    temperature: 38.0,
    humidity: 9,
    windSpeed: 52.0,
    windDirection: "ENE (65°)",
    rainfall: 0.0,
    soilMoisture: 4,
    ndvi: 0.16,
    droughtCode: 690,
    fineFuelMoistureCode: 96.0,
    vegetationCondition: "Explosive mature chaparral & dry grass",
  },
  {
    location: "Pacific Northwest Cascades",
    locationId: "pnw-cascades",
    temperature: 24.5,
    humidity: 38,
    windSpeed: 18.0,
    windDirection: "W (270°)",
    rainfall: 1.4,
    soilMoisture: 32,
    ndvi: 0.62,
    droughtCode: 290,
    fineFuelMoistureCode: 62.0,
    vegetationCondition: "Dense Douglas fir with moderate ground moisture",
  },
  {
    location: "Iberian Mediterranean Arc",
    locationId: "mediterranean-arc",
    temperature: 36.8,
    humidity: 18,
    windSpeed: 34.0,
    windDirection: "E (90°)",
    rainfall: 0.0,
    soilMoisture: 10,
    ndvi: 0.31,
    droughtCode: 480,
    fineFuelMoistureCode: 84.0,
    vegetationCondition: "Dry maquis shrubland & Eucalyptus fuel beds",
  },
];

const alerts = [
  {
    alertId: "ALT-901",
    title: "Red Flag Susceptibility Warning",
    severity: "Critical",
    location: "Northern Sierra Escarpment",
    message: "Critical moisture deficit (<15% RH) combined with sustained 38 km/h gusts.",
    riskScore: 88,
    recommendedAction:
      "Pre-position aerial retardant strike teams; initiate Level 2 advisory for zone 4-East.",
    isRead: false,
    status: "active",
  },
  {
    alertId: "ALT-902",
    title: "AI Smoke Plume Detection",
    severity: "Critical",
    location: "Plumas National Forest Sector B",
    message:
      "Drone sensor #DR-04 detected dense pyro-cumulus plume signatures with 94.8% confidence.",
    riskScore: 92,
    recommendedAction: "Dispatch ground spotters to GPS 39.95, -121.15 immediately.",
    isRead: false,
    status: "active",
  },
  {
    alertId: "ALT-903",
    title: "Thermal Anomaly Spike Detected",
    severity: "Warning",
    location: "Pine Creek Valley",
    message:
      "Infrared satellite channel detected 48°C surface temperature differential over background forest canopy.",
    riskScore: 76,
    recommendedAction: "Monitor infrared satellite passes; alert regional fire marshal.",
    isRead: false,
    status: "active",
  },
  {
    alertId: "ALT-904",
    title: "Wind Direction Shift Advisory",
    severity: "Advisory",
    location: "Tahoe Basin Foothills",
    message: "Diurnal wind reversal from SW to NNE forecasted at 22:00 local time.",
    riskScore: 58,
    recommendedAction: "Adjust defensive firebreak line on eastern flank.",
    isRead: true,
    status: "acknowledged",
  },
];

// ─── Seed Runner ──────────────────────────────────────────────────────────────

async function seed() {
  console.log("\n🌱 FireGuard AI — MongoDB Seed Script");
  console.log("━".repeat(50));

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log("✅ Connected to MongoDB Atlas\n");

    // Fire Incidents
    await FireIncident.deleteMany({});
    const fires = await FireIncident.insertMany(fireIncidents);
    console.log(`🔥 FireIncident     — seeded ${fires.length} documents`);

    // Risk Assessments
    await RiskAssessment.deleteMany({});
    const risks = await RiskAssessment.insertMany(riskAssessments);
    console.log(`📊 RiskAssessment   — seeded ${risks.length} documents`);

    // Environmental Observations
    await EnvironmentalObservation.deleteMany({});
    const envs = await EnvironmentalObservation.insertMany(environmentalObservations);
    console.log(`🌡️  EnvObservation   — seeded ${envs.length} documents`);

    // Alerts
    await Alert.deleteMany({});
    const alertDocs = await Alert.insertMany(alerts);
    console.log(`🔔 Alert            — seeded ${alertDocs.length} documents`);

    console.log("\n━".repeat(50));
    console.log("✅ Seed complete! All collections populated.");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB.\n");
  }
}

seed();
