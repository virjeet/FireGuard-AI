import {
  DEMO_METRICS,
  DEMO_ENVIRONMENT,
  DEMO_INCIDENTS,
  DEMO_ALERTS,
  DEMO_RISK_TREND,
  DEMO_FIRE_ACTIVITY,
} from "./demo-data";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(
      errorBody.message || `API request failed with status ${response.status}: ${response.statusText}`
    );
  }

  const json = await response.json();
  return json.data;
}

export const api = {
  // Health
  getHealth: async () => {
    try {
      return await fetchJson<{ status: string; service: string; uptimeSeconds: number }>("/health");
    } catch (e) {
      return { status: "offline (local demo fallback)", service: "Mock Client", uptimeSeconds: 0 };
    }
  },

  // Risk
  getRiskOverview: async () => {
    try {
      return await fetchJson<{
        averageRiskScore: number;
        averageRiskDelta: number;
        activeFires: number;
        highRiskZonesCount: number;
      }>("/risk");
    } catch {
      return {
        averageRiskScore: DEMO_METRICS.averageRiskScore,
        averageRiskDelta: DEMO_METRICS.averageRiskDelta,
        activeFires: DEMO_METRICS.activeFires,
        highRiskZonesCount: DEMO_METRICS.highRiskZones,
      };
    }
  },

  getRiskByLocation: async (locationId: string) => {
    try {
      return await fetchJson<any>(`/risk/${encodeURIComponent(locationId)}`);
    } catch {
      return { locationId, overallRiskScore: 78, riskCategory: "HIGH" };
    }
  },

  predictRisk: async (params: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    rainfall?: number;
    elevation?: number;
    soilMoisture?: number;
    ndvi?: number;
    droughtIndex?: number;
    droughtCode?: number;
    historicalFireCount?: number;
    slopeAngle?: number;
    vegetationMoisture?: number;
    location?: string;
  }) => {
    return await fetchJson<any>("/risk/predict", {
      method: "POST",
      body: JSON.stringify(params),
    });
  },

  getGlobalExplainability: async () => {
    try {
      return await fetchJson<any>("/risk/explainability/global");
    } catch {
      return {
        modelName: "FireGuard-XGBoost-Risk-v2.0",
        dataset: "FSI_WILDFIRE_MERGED_CANDIDATE.csv",
        trainingSamples: 96716,
        testSamples: 24178,
        globalShapImportance: {
          humidity: 1.6068,
          temperature: 0.6696,
          NDVI: 0.3851,
          windSpeed: 0.3035,
          elevation: 0.2268,
          rainfall: 0.2006,
        },
        featureBaselines: {
          temperature: 24.86,
          humidity: 49.835,
          windSpeed: 2.45,
          rainfall: 0.0,
          elevation: 487.0,
          NDVI: 0.5713,
        },
        metrics: {
          roc_auc: 0.9432,
          f1_score: 0.8756,
          precision: 0.8513,
          recall: 0.9013,
          brier_score: 0.0942,
        },
        methodology: "SHAP (SHapley Additive exPlanations) via TreeExplainer computes the marginal contribution of each environmental feature toward the predicted log-odds of wildfire susceptibility.",
        causalityCaveat: "IMPORTANT: SHAP values quantify empirical model feature attribution and sensitivity within the trained decision trees. They do NOT establish real-world physical causality or guaranteed counterfactual outcomes."
      };
    }
  },

  // Environment
  getEnvironment: async (location: string) => {
    try {
      return await fetchJson<any>(`/environment/${encodeURIComponent(location)}`);
    } catch {
      return DEMO_ENVIRONMENT;
    }
  },

  // Fires
  getFires: async (filters?: { status?: string; severity?: string }) => {
    try {
      const params = new URLSearchParams(filters as any).toString();
      return await fetchJson<any[]>(`/fires${params ? `?${params}` : ""}`);
    } catch {
      return DEMO_INCIDENTS;
    }
  },

  getFireById: async (id: string) => {
    try {
      return await fetchJson<any>(`/fires/${encodeURIComponent(id)}`);
    } catch {
      return DEMO_INCIDENTS.find((f) => f.id === id) || null;
    }
  },

  createFire: async (fireData: any) => {
    return await fetchJson<any>("/fires", {
      method: "POST",
      body: JSON.stringify(fireData),
    });
  },

  // Phase 10 — fire detection (multipart upload → FastAPI via Express proxy)
  detectFire: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("image", file);
    const url = `${API_BASE_URL}/fires/detect`;
    const response = await fetch(url, { method: "POST", body: formData });
    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.message || `Detection failed: ${response.status}`);
    }
    return json.data;
  },

  // Phase 10 — create incident from verified detection
  createIncident: async (data: any): Promise<any> => {
    return await fetchJson<any>("/incidents", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Phase 10 — operator status update
  updateIncidentStatus: async (id: string, status: string, verificationNotes?: string): Promise<any> => {
    return await fetchJson<any>(`/incidents/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, verificationNotes }),
    });
  },

  // Incidents
  getIncidents: async (filters?: { status?: string; severity?: string }) => {
    try {
      const params = new URLSearchParams(filters as any).toString();
      return await fetchJson<any[]>(`/incidents${params ? `?${params}` : ""}`);
    } catch {
      return DEMO_INCIDENTS;
    }
  },

  getIncidentById: async (id: string) => {
    try {
      return await fetchJson<any>(`/incidents/${encodeURIComponent(id)}`);
    } catch {
      return DEMO_INCIDENTS.find((i) => i.id === id) || null;
    }
  },

  // Alerts — Phase 13
  getAlerts: async (filters?: { category?: string; severity?: string; status?: string }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.category && filters.category !== "All") params.append("category", filters.category);
      if (filters?.severity && filters.severity !== "All") params.append("severity", filters.severity);
      if (filters?.status && filters.status !== "All") params.append("status", filters.status);
      const queryStr = params.toString() ? `?${params.toString()}` : "";
      return await fetchJson<any[]>(`/alerts${queryStr}`);
    } catch {
      return DEMO_ALERTS;
    }
  },

  createAlert: async (alertData: any) => {
    return await fetchJson<any>("/alerts", {
      method: "POST",
      body: JSON.stringify(alertData),
    });
  },

  resolveAlert: async (id: string, notes?: string) => {
    return await fetchJson<any>(`/alerts/${encodeURIComponent(id)}/resolve`, {
      method: "PATCH",
      body: JSON.stringify({ notes }),
    });
  },

  // Analytics
  getAnalyticsSummary: async () => {
    try {
      return await fetchJson<any>("/analytics/summary");
    } catch {
      return {
        kpis: {
          totalBurnFootprintHectares: 25600,
          meanDetectionLeadTimeMinutes: 42,
          activeHotspotsMonitored: DEMO_INCIDENTS.length,
          containmentEfficiencyPercentage: 84.2,
        },
        riskTrend24h: DEMO_RISK_TREND,
        fireActivityWeekly: DEMO_FIRE_ACTIVITY,
      };
    }
  },

  // Phase 11 — Analytics Dashboard with filters
  getAnalyticsDashboard: async (filters?: {
    dateRange?: string;
    region?: string;
    severity?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.dateRange && filters.dateRange !== "all") params.append("dateRange", filters.dateRange);
    if (filters?.region && filters.region !== "all") params.append("region", filters.region);
    if (filters?.severity && filters.severity !== "all") params.append("severity", filters.severity);

    const queryString = params.toString() ? `?${params.toString()}` : "";
    return await fetchJson<any>(`/analytics/dashboard${queryString}`);
  },

  // Phase 14 — Exposure Analysis
  getExposure: async (targetId: string) => {
    try {
      return await fetchJson<any>(`/exposure/${encodeURIComponent(targetId)}`);
    } catch {
      // Fallback handled in component via getFallbackExposure
      return null;
    }
  },
};


