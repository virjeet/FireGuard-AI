export type MapRiskLevel = "LOW" | "MODERATE" | "HIGH" | "EXTREME";

export interface GeospatialRiskZone {
  id: string;
  name: string;
  sector: string;
  center: [number, number];
  radiusKm: number;
  polygon?: [number, number][];
  riskScore: number; // 0 - 100
  riskCategory: MapRiskLevel;
  temperature: number; // °C
  humidity: number; // %
  wind: string; // e.g. "42 km/h NNE"
  rainfall: number; // mm (24h)
  vegetationCondition: string; // e.g. "Critically Desiccated Ponderosa Pine (NDVI 0.19)"
  fuelType: string;
  populationExposed: number;
  fuelMoistureCode: number;
  droughtCode: number;
}

export interface GeospatialFireIncident {
  id: string; // Incident ID e.g. INC-8821
  name: string;
  location: string;
  coordinates: [number, number];
  detectionConfidence: number; // % e.g. 95.8
  severity: MapRiskLevel;
  detectionTime: string; // e.g. "2h 15m ago"
  detectedBy: string; // e.g. "AI Vision Drone #DR-4"
  environmentalConditions: {
    temperature: number; // °C
    humidity: number; // %
    wind: string; // e.g. "38 km/h NE"
    rainfall: number; // mm
    fineFuelMoisture: number; // %
  };
  containmentPercentage: number;
  estimatedAreaHectares: number;
  evacuationStatus: "Ordered" | "Warning" | "None";
  status: "Active" | "Contained" | "Under Investigation";
  sector?: string;
}

export interface MapSectorPreset {
  id: string;
  name: string;
  region: string;
  center: [number, number];
  zoom: number;
  description: string;
}
