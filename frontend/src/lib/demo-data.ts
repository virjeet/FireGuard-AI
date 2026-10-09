import {
  EnvironmentalConditions,
  Incident,
  Alert,
  OverviewMetrics,
  RiskTrendPoint,
  FireActivityPoint,
  HotspotZone,
} from "@/types";

export const IS_DEMO_MODE = true;
export const DEMO_DATASET_NAME = "Forest Survey of India (FSI) Surveillance Domain — Dungarpur & Aravalli Sector";

export const DEMO_METRICS: OverviewMetrics = {
  activeFires: 8,
  activeFiresDelta: 2,
  highRiskZones: 14,
  highRiskZonesDelta: -1,
  averageRiskScore: 78,
  averageRiskDelta: 5,
  activeAlerts: 11,
  criticalAlerts: 3,
};

export const DEMO_ENVIRONMENT: EnvironmentalConditions = {
  temperature: 41.2, // Celsius (Dry hot summer in southern Rajasthan)
  humidity: 14, // Very dry
  windSpeed: 28.5, // km/h
  windDirection: "WNW (290°)",
  rainfall: 0.0, // mm
  soilMoisture: 5.4, // % volumetric moisture
  ndvi: 0.18, // Dry teak and scrub
  droughtIndex: 640, // Severe drought code (0 - 800)
  droughtCode: 640,
  fineFuelMoistureCode: 95.0, // Extremely dry leaf litter
  ndviVegetationIndex: 0.18,
  vegetationCondition: "Desiccated dry teak leaf litter & thorny Aravalli scrub (FSI Domain)",
  isDemo: true,
  dataSource: "FSI Candidate Domain & Satellite Telemetry (Dungarpur Sector)",
  provider: "FSIEnvironmentalDataProvider",
  lastUpdated: "Just now (DEMO DATA)",
};

export const DEMO_INCIDENTS: Incident[] = [
  {
    id: "INC-FSI-0104",
    name: "Sagwara Teak Understory Fire Front",
    location: "Sagwara Reserve Forest, Dungarpur",
    coordinates: [23.68, 74.02],
    severity: "Critical",
    status: "Active",
    containmentPercentage: 15,
    estimatedAreaHectares: 420,
    detectedAt: "1h 15m ago",
    detectedBy: "AI Vision Drone Squad #1",
    confidenceScore: 95.4,
    evacuationStatus: "Ordered",
  },
  {
    id: "INC-FSI-0201",
    name: "Similipal South Core Sal Flare",
    location: "Karanjia Division, Similipal Biosphere",
    coordinates: [21.88, 86.32],
    severity: "Critical",
    status: "Active",
    containmentPercentage: 10,
    estimatedAreaHectares: 650,
    detectedAt: "2h 45m ago",
    detectedBy: "Satellite (FIRMS VIIRS)",
    confidenceScore: 96.2,
    evacuationStatus: "Ordered",
  },
  {
    id: "INC-FSI-0301",
    name: "Pauri Garhwal Chir Pine Burn",
    location: "Srinagar Garhwal Forest Division",
    coordinates: [30.15, 78.78],
    severity: "High",
    status: "Active",
    containmentPercentage: 20,
    estimatedAreaHectares: 520,
    detectedAt: "4h 20m ago",
    detectedBy: "Sentinel-2 MSI Radiometry",
    confidenceScore: 97.1,
    evacuationStatus: "Warning",
  },
  {
    id: "INC-FSI-0109",
    name: "Aravalli Ridge Thermal Hotspot",
    location: "Bichhiwara Forest Range, Dungarpur",
    coordinates: [23.82, 73.55],
    severity: "High",
    status: "Active",
    containmentPercentage: 40,
    estimatedAreaHectares: 180,
    detectedAt: "6h 10m ago",
    detectedBy: "MODIS Thermal Pass",
    confidenceScore: 89.6,
    evacuationStatus: "Warning",
  },
  {
    id: "INC-FSI-0401",
    name: "Gopalswamy Betta Dry Bamboo Flare",
    location: "Bandipur Tiger Reserve Core",
    coordinates: [11.66, 76.62],
    severity: "Moderate",
    status: "Under Investigation",
    containmentPercentage: 45,
    estimatedAreaHectares: 210,
    detectedAt: "8h 05m ago",
    detectedBy: "Forest Drone & Optical Cam",
    confidenceScore: 93.5,
    evacuationStatus: "None",
  },
];

export const DEMO_ALERTS: Alert[] = [
  {
    id: "ALT-FSI-101",
    title: "Extreme Pre-Monsoon Heat & Fire Weather Warning",
    severity: "Critical",
    region: "Dungarpur & Southern Aravalli Foothills",
    timestamp: "15m ago",
    message: "Critical moisture deficit (<15% RH) with 41°C ambient temperatures. FSI wildfire susceptibility model predicts EXTREME spread index.",
    riskScore: 91,
    recommendedAction: "Mobilize Forest Department rapid response fire tenders; alert Sagwara beat officers.",
    isRead: false,
  },
  {
    id: "ALT-FSI-102",
    title: "AI UAV Thermal Smoke Plume Verification",
    severity: "Critical",
    region: "Sagwara Teak Reserve, Dungarpur",
    timestamp: "32m ago",
    message: "Drone sensor #DR-01 detected dense smoke plume and undergrowth flames with 95.4% confidence.",
    riskScore: 95,
    recommendedAction: "Dispatch ground forest guards to GPS 23.68, 74.02 immediately.",
    isRead: false,
  },
  {
    id: "ALT-FSI-103",
    title: "Satellite Thermal Radiometry Anomaly Spike",
    region: "Similipal Biosphere Reserve, Odisha",
    severity: "Warning",
    timestamp: "1h 15m ago",
    message: "VIIRS I-band channel detected 49°C surface thermal anomaly differential over dry Sal canopy.",
    riskScore: 82,
    recommendedAction: "Cross-reference with FSI FAST 3.0 bulletin; deploy field watch tower patrol.",
    isRead: false,
  },
  {
    id: "ALT-FSI-104",
    title: "Mountain Wind Vector Shift Advisory",
    severity: "Advisory",
    region: "Garhwal Himalayan Foothills, Uttarakhand",
    timestamp: "2h 45m ago",
    message: "Diurnal mountain slope breeze reversal forecasted at 18:00 IST. Chir pine needle fire front expanding toward ridge trail.",
    riskScore: 68,
    recommendedAction: "Clear counter-fire safety lines along south-facing ridge.",
    isRead: true,
  },
];

export const DEMO_RISK_TREND: RiskTrendPoint[] = [
  { time: "00:00", estimatedRisk: 42, historicalBaseline: 38, temperature: 26, windSpeed: 10 },
  { time: "03:00", estimatedRisk: 39, historicalBaseline: 36, temperature: 24, windSpeed: 8 },
  { time: "06:00", estimatedRisk: 48, historicalBaseline: 40, temperature: 27, windSpeed: 12 },
  { time: "09:00", estimatedRisk: 68, historicalBaseline: 55, temperature: 34, windSpeed: 18 },
  { time: "12:00", estimatedRisk: 86, historicalBaseline: 68, temperature: 39, windSpeed: 24 },
  { time: "15:00", estimatedRisk: 92, historicalBaseline: 74, temperature: 41, windSpeed: 28 },
  { time: "18:00", estimatedRisk: 84, historicalBaseline: 69, temperature: 37, windSpeed: 22 },
  { time: "21:00", estimatedRisk: 72, historicalBaseline: 58, temperature: 31, windSpeed: 16 },
];

export const DEMO_FIRE_ACTIVITY: FireActivityPoint[] = [
  { day: "Mon", hotspotsDetected: 4, containedEvents: 3 },
  { day: "Tue", hotspotsDetected: 7, containedEvents: 5 },
  { day: "Wed", hotspotsDetected: 11, containedEvents: 8 },
  { day: "Thu", hotspotsDetected: 16, containedEvents: 10 },
  { day: "Fri", hotspotsDetected: 22, containedEvents: 14 },
  { day: "Sat", hotspotsDetected: 28, containedEvents: 18 },
  { day: "Sun", hotspotsDetected: 25, containedEvents: 20 },
];

export const DEMO_HOTSPOTS: HotspotZone[] = [
  {
    id: "ZONE-DUNGARPUR-1",
    name: "Sagwara Teak & Scrub Division",
    center: [23.68, 74.02],
    radiusKm: 14,
    riskScore: 88,
    riskLevel: "EXTREME",
    fuelType: "Dry Teak Leaf Litter & Bamboo Clumps",
    populationExposed: 14500,
  },
  {
    id: "ZONE-DUNGARPUR-2",
    name: "Aspur Aravalli Ridge Corridor",
    center: [23.95, 74.02],
    radiusKm: 12,
    riskScore: 76,
    riskLevel: "VERY HIGH",
    fuelType: "Anogeissus pendula (Dhok) & Dry Grass",
    populationExposed: 8200,
  },
  {
    id: "ZONE-SIMILIPAL-1",
    name: "Similipal South Core Biosphere",
    center: [21.88, 86.32],
    radiusKm: 18,
    riskScore: 92,
    riskLevel: "EXTREME",
    fuelType: "Dense Sal (Shorea robusta) Dry Litter",
    populationExposed: 3200,
  },
  {
    id: "ZONE-PAURI-1",
    name: "Pauri Garhwal Chir Pine Division",
    center: [30.15, 78.78],
    radiusKm: 15,
    riskScore: 94,
    riskLevel: "EXTREME",
    fuelType: "Chir Pine Needle Litter (Pirul)",
    populationExposed: 8900,
  },
];
