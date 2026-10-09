export type RiskCategory = "LOW" | "MODERATE" | "HIGH" | "VERY HIGH" | "EXTREME";

// Phase 10 — full workflow status set
export type IncidentStatus =
  | "DETECTED"
  | "UNDER REVIEW"
  | "ACTIVE"
  | "MONITORED"
  | "RESOLVED"
  // Legacy (backward compat)
  | "Active"
  | "Contained"
  | "Under Investigation"
  | "Extinguished";

export type AlertSeverity =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "EXTREME"
  | "Critical"
  | "Warning"
  | "Advisory"
  | "Informational"
  | "CRITICAL";

export type AlertCategory =
  | "HIGH RISK"
  | "EXTREME RISK"
  | "POTENTIAL FIRE DETECTED"
  | "ACTIVE INCIDENT"
  | "SEVERITY INCREASE"
  | "ENVIRONMENTAL WARNING";

export type AlertStatus = "ACTIVE" | "RESOLVED" | "ACKNOWLEDGED" | "active" | "resolved" | "acknowledged";

export interface AlertEnvironmentalFactors {
  temperature?: number;
  humidity?: number;
  windSpeed?: number;
  windDirection?: string;
  rainfall?: number;
  droughtIndex?: number;
}

export interface Alert {
  id: string;
  alertId?: string;
  title: string;
  category?: AlertCategory;
  severity: AlertSeverity;
  region: string;
  location?: string;
  timestamp: string;
  createdAt?: string;
  message: string;
  riskScore: number;
  environmentalFactors?: AlertEnvironmentalFactors;
  recommendedAction: string;
  status?: AlertStatus;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
  isRead?: boolean;
}

export interface EnvironmentalConditions {
  temperature: number; // °C
  humidity: number; // %
  windSpeed: number; // km/h
  windDirection: string; // e.g. "NE (45°)"
  rainfall: number; // mm (last 24h)
  soilMoisture?: number; // % (volumetric)
  ndvi?: number; // 0.0 - 1.0 (NDVI index)
  droughtIndex?: number; // 0 - 800 (FWI Drought Code / Drought Index)
  droughtCode?: number;
  fineFuelMoistureCode?: number;
  ndviVegetationIndex?: number;
  vegetationCondition?: string;
  location?: string;
  locationName?: string;
  isDemo?: boolean;
  dataSource?: string;
  provider?: string;
  lastUpdated: string;
}

export interface Incident {
  id: string;
  name: string;
  location: string;
  coordinates: [number, number]; // [lat, lng]
  severity: "LOW" | "MODERATE" | "HIGH" | "EXTREME" | "Critical" | "High" | "Moderate" | "Low";
  status: IncidentStatus;
  sourceType?: "CV_DETECTION" | "MANUAL" | "SENSOR";
  containmentPercentage: number;
  estimatedAreaHectares: number;
  detectedAt: string;
  detectedBy: string;
  confidenceScore: number; // 0 - 100
  evacuationStatus?: "Ordered" | "Warning" | "None" | "Lifted";
  imageUrl?: string | null;
  verificationNotes?: string | null;
  environmentalConditions?: Partial<EnvironmentalConditions>;
}

// Phase 10 — fire detection API response types
export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  height: number;
}

export interface DetectionItem {
  label: string;
  confidence: number; // 0 - 100
  boundingBox: BoundingBox;
  // Computed display coordinates as percent strings (populated by frontend)
  displayBox?: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
}

export interface FireDetectionResponse {
  imageId: string;
  filename: string;
  isDemo: boolean;
  fireDetected: boolean;
  detectionCount: number;
  severity: string;
  detections: DetectionItem[];
  processingTimeMs: number;
  modelVersion: string;
  disclaimer: string;
}


export interface OverviewMetrics {
  activeFires: number;
  activeFiresDelta: number;
  highRiskZones: number;
  highRiskZonesDelta: number;
  averageRiskScore: number; // 0 - 100
  averageRiskDelta: number;
  activeAlerts: number;
  criticalAlerts: number;
}

export interface RiskTrendPoint {
  time: string;
  estimatedRisk: number;
  historicalBaseline: number;
  temperature: number;
  windSpeed: number;
}

export interface FireActivityPoint {
  day: string;
  hotspotsDetected: number;
  containedEvents: number;
}

export interface HotspotZone {
  id: string;
  name: string;
  center: [number, number];
  radiusKm: number;
  riskScore: number;
  riskLevel: RiskCategory;
  fuelType: string;
  populationExposed: number;
}

// Phase 11 — Analytics Dashboard Types
export interface AnalyticsKPIs {
  totalIncidents: number;
  totalIncidentsDelta: string;
  activeIncidents: number;
  activeIncidentsDelta: string;
  highRiskZones: number;
  highRiskZonesDelta: string;
  averageRiskScore: number;
  averageRiskDelta: string;
}

export interface YearlyTrendPoint {
  year: string;
  count: number;
  burnedAreaHa: number;
  avgRiskScore?: number;
}

export interface MonthlyTrendPoint {
  month: string;
  count: number;
  riskScore: number;
  burnedAreaHa: number;
}

export interface RiskDistributionPoint {
  category: string;
  count: number;
  percentage: number;
  color: string;
}

export interface ClimateTempPoint {
  date: string;
  avgTemp: number;
  maxTemp: number;
}

export interface ClimateRainPoint {
  date: string;
  rainfallMm: number;
}

export interface ClimateHumidityPoint {
  date: string;
  humidity: number;
}

export interface ActiveIncidentStatusPoint {
  status: string;
  count: number;
  color: string;
}

export interface RegionalRiskPoint {
  region: string;
  riskScore: number;
  riskCategory: string;
  activeIncidents: number;
  historicalFires: number;
}

export interface AnalyticsDashboardData {
  kpis: AnalyticsKPIs;
  charts: {
    wildfiresByYear: YearlyTrendPoint[];
    wildfiresByMonth: MonthlyTrendPoint[];
    riskDistribution: RiskDistributionPoint[];
    temperatureTrend: ClimateTempPoint[];
    rainfallTrend: ClimateRainPoint[];
    humidityTrend: ClimateHumidityPoint[];
    activeIncidents: ActiveIncidentStatusPoint[];
    highRiskRegions: RegionalRiskPoint[];
  };
  meta: {
    isDemo: boolean;
    dataSource: string;
    databaseConnected: boolean;
    filtersApplied: {
      dateRange: string;
      region: string;
      severity: string;
    };
    lastUpdated: string;
  };
}

// Phase 14 — Exposure Analysis Types
export interface ExposedRoad {
  name: string;
  distanceKm: number;
  status: string;
  laneCapacity?: string;
  closureRisk?: string;
}

export interface ExposedSchool {
  name: string;
  distanceKm: number;
  studentCount: number;
  status: string;
}

export interface ExposedHospital {
  name: string;
  distanceKm: number;
  bedCapacity: number;
  icuBedsAvailable?: number;
  hasBurnUnit?: boolean;
  status: string;
}

export interface CriticalInfrastructureItem {
  name: string;
  type: string;
  distanceKm: number;
  threatLevel: string;
}

export interface ExposureData {
  targetId: string;
  targetName: string;
  location: string;
  severity: string;
  bufferRadiusKm: number;
  exposedPopulation: number;
  vulnerablePopulation: number;
  estimatedHouseholds: number;
  nearbyRoads: ExposedRoad[];
  nearbySchools: ExposedSchool[];
  nearbyHospitals: ExposedHospital[];
  criticalInfrastructure: CriticalInfrastructureItem[];
  isEstimated: boolean;
  disclaimer: string;
  generatedAt?: string;
}

export interface FactorAttribution {
  feature: string;
  impact: string;
  value: number;
  direction: "increases_risk" | "decreases_risk" | string;
  points?: string;
  contribution?: string;
}

export interface RiskPredictionResponse {
  riskScore: number;
  riskCategory: RiskCategory | string;
  confidence: number;
  topFactors: FactorAttribution[];
  shapAttribution?: FactorAttribution[];
  explanation: string;
  isDemo: boolean;
  model: string;
  modelName?: string;
  disclaimer: string;
  timestamp: string;
  inputFeatures?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    rainfall: number;
    elevation?: number;
    soilMoisture?: number;
    ndvi?: number;
    droughtIndex?: number;
    droughtCode?: number;
    historicalFireCount?: number;
  };
}


