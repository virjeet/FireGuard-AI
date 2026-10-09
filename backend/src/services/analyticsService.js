import { FireIncident } from "../models/FireIncident.js";
import { RiskAssessment } from "../models/RiskAssessment.js";
import { isDbConnected } from "../db/connection.js";

// Multi-year baseline records for longitudinal climate analysis
const YEARLY_BASELINE = [
  { year: "2021", count: 412, burnedAreaHa: 142000, avgRiskScore: 61 },
  { year: "2022", count: 489, burnedAreaHa: 168000, avgRiskScore: 64 },
  { year: "2023", count: 435, burnedAreaHa: 139000, avgRiskScore: 59 },
  { year: "2024", count: 560, burnedAreaHa: 204000, avgRiskScore: 68 },
  { year: "2025", count: 610, burnedAreaHa: 231000, avgRiskScore: 72 },
  { year: "2026", count: 675, burnedAreaHa: 256000, avgRiskScore: 76 },
];

// Seasonal monthly surge baseline (Mediterranean / Western Wildfire season)
const MONTHLY_BASELINE = [
  { month: "Jan", count: 18, riskScore: 24, burnedAreaHa: 420 },
  { month: "Feb", count: 22, riskScore: 28, burnedAreaHa: 680 },
  { month: "Mar", count: 35, riskScore: 36, burnedAreaHa: 1250 },
  { month: "Apr", count: 58, riskScore: 49, burnedAreaHa: 3400 },
  { month: "May", count: 94, riskScore: 63, burnedAreaHa: 8900 },
  { month: "Jun", count: 168, riskScore: 79, burnedAreaHa: 28400 },
  { month: "Jul", count: 245, riskScore: 92, burnedAreaHa: 64200 },
  { month: "Aug", count: 228, riskScore: 89, burnedAreaHa: 58900 },
  { month: "Sep", count: 182, riskScore: 81, burnedAreaHa: 41200 },
  { month: "Oct", count: 96, riskScore: 65, burnedAreaHa: 14600 },
  { month: "Nov", count: 42, riskScore: 38, burnedAreaHa: 2100 },
  { month: "Dec", count: 20, riskScore: 26, burnedAreaHa: 510 },
];

// Regional baseline profiles
const REGIONS_BASELINE = [
  { region: "Northern Sierra Nevada", riskScore: 88, riskCategory: "EXTREME", activeIncidents: 4, historicalFires: 142 },
  { region: "Southern California Chaparral", riskScore: 82, riskCategory: "HIGH", activeIncidents: 3, historicalFires: 198 },
  { region: "Pacific Northwest Cascades", riskScore: 64, riskCategory: "MODERATE", activeIncidents: 1, historicalFires: 86 },
  { region: "Iberian Mediterranean Arc", riskScore: 76, riskCategory: "HIGH", activeIncidents: 2, historicalFires: 115 },
  { region: "Butte Basin Conifer Corridor", riskScore: 71, riskCategory: "HIGH", activeIncidents: 2, historicalFires: 94 },
];

// Environmental weather timelines (30-day chronological telemetry points)
const CLIMATE_TIMELINE = [
  { date: "Day 1", avgTemp: 27.2, maxTemp: 32.1, rainfallMm: 4.2, humidity: 48 },
  { date: "Day 4", avgTemp: 28.5, maxTemp: 33.4, rainfallMm: 1.0, humidity: 41 },
  { date: "Day 7", avgTemp: 30.1, maxTemp: 35.2, rainfallMm: 0.0, humidity: 34 },
  { date: "Day 10", avgTemp: 31.8, maxTemp: 37.0, rainfallMm: 0.0, humidity: 26 },
  { date: "Day 13", avgTemp: 33.5, maxTemp: 39.2, rainfallMm: 0.0, humidity: 19 },
  { date: "Day 16", avgTemp: 35.0, maxTemp: 41.5, rainfallMm: 0.0, humidity: 14 },
  { date: "Day 19", avgTemp: 34.2, maxTemp: 40.1, rainfallMm: 0.0, humidity: 16 },
  { date: "Day 22", avgTemp: 32.8, maxTemp: 38.6, rainfallMm: 0.0, humidity: 21 },
  { date: "Day 25", avgTemp: 31.0, maxTemp: 36.4, rainfallMm: 0.5, humidity: 29 },
  { date: "Day 28", avgTemp: 29.4, maxTemp: 34.8, rainfallMm: 2.1, humidity: 38 },
  { date: "Day 30", avgTemp: 28.1, maxTemp: 33.0, rainfallMm: 3.5, humidity: 44 },
];

export const analyticsService = {
  getAnalyticsSummary: async () => {
    let activeHotspotsMonitored = 5;
    if (isDbConnected()) {
      try {
        activeHotspotsMonitored = await FireIncident.countDocuments({});
      } catch (_) {}
    }
    return {
      kpis: {
        totalBurnFootprintHectares: 25600,
        meanDetectionLeadTimeMinutes: 42,
        activeHotspotsMonitored,
        containmentEfficiencyPercentage: 84.2,
      },
    };
  },

  // -------------------------------------------------------------------------
  // Phase 11 — Comprehensive Analytics Dashboard Aggregation
  // -------------------------------------------------------------------------
  getAnalyticsDashboard: async (filters = {}) => {
    const { dateRange = "all", region = "all", severity = "all" } = filters;
    let isLiveDb = isDbConnected();

    // Query filters for MongoDB
    const mongoQuery = {};
    if (severity && severity !== "all") {
      mongoQuery.severity = { $regex: new RegExp(`^${severity}$`, "i") };
    }
    if (region && region !== "all") {
      mongoQuery.location = { $regex: new RegExp(region.replace(/-/g, " "), "i") };
    }

    let liveIncidents = [];
    if (isLiveDb) {
      try {
        liveIncidents = await FireIncident.find(mongoQuery).lean();
      } catch (err) {
        console.warn("[analyticsService] Error fetching incidents from DB:", err.message);
        isLiveDb = false;
      }
    }

    // 1. Compute Active & Total Incidents
    const totalIncidentCount = liveIncidents.length > 0 ? liveIncidents.length : 14;
    const activeStatuses = ["ACTIVE", "Active", "DETECTED", "UNDER REVIEW", "MONITORED", "Under Investigation"];
    const activeIncidentCount = liveIncidents.length > 0
      ? liveIncidents.filter((inc) => activeStatuses.includes(inc.status)).length
      : 8;

    // 2. Compute Risk Distribution (LOW, MODERATE, HIGH, EXTREME)
    const severityCounts = { LOW: 0, MODERATE: 0, HIGH: 0, EXTREME: 0 };
    if (liveIncidents.length > 0) {
      liveIncidents.forEach((inc) => {
        const s = (inc.severity || "MODERATE").toUpperCase();
        if (s.includes("LOW")) severityCounts.LOW++;
        else if (s.includes("MODERATE") || s.includes("WARN")) severityCounts.MODERATE++;
        else if (s.includes("HIGH")) severityCounts.HIGH++;
        else if (s.includes("EXTREME") || s.includes("CRIT")) severityCounts.EXTREME++;
        else severityCounts.MODERATE++;
      });
    } else {
      // Baseline distribution
      severityCounts.LOW = 18;
      severityCounts.MODERATE = 34;
      severityCounts.HIGH = 46;
      severityCounts.EXTREME = 22;
    }

    const totalSev = Object.values(severityCounts).reduce((a, b) => a + b, 0) || 1;
    const riskDistribution = [
      { category: "LOW", count: severityCounts.LOW, percentage: Math.round((severityCounts.LOW / totalSev) * 100), color: "#10b981" },
      { category: "MODERATE", count: severityCounts.MODERATE, percentage: Math.round((severityCounts.MODERATE / totalSev) * 100), color: "#f59e0b" },
      { category: "HIGH", count: severityCounts.HIGH, percentage: Math.round((severityCounts.HIGH / totalSev) * 100), color: "#f97316" },
      { category: "EXTREME", count: severityCounts.EXTREME, percentage: Math.round((severityCounts.EXTREME / totalSev) * 100), color: "#ef4444" },
    ];

    // 3. Compute Active Incidents Breakdown by Status
    const statusCounts = {
      DETECTED: 0,
      "UNDER REVIEW": 0,
      ACTIVE: 0,
      MONITORED: 0,
      RESOLVED: 0,
    };
    if (liveIncidents.length > 0) {
      liveIncidents.forEach((inc) => {
        const st = inc.status || "DETECTED";
        if (st === "Active" || st === "ACTIVE") statusCounts.ACTIVE++;
        else if (st === "DETECTED") statusCounts.DETECTED++;
        else if (st === "UNDER REVIEW" || st === "Under Investigation") statusCounts["UNDER REVIEW"]++;
        else if (st === "MONITORED") statusCounts.MONITORED++;
        else if (st === "RESOLVED" || st === "Contained" || st === "Extinguished") statusCounts.RESOLVED++;
        else statusCounts.ACTIVE++;
      });
    } else {
      statusCounts.DETECTED = 3;
      statusCounts["UNDER REVIEW"] = 2;
      statusCounts.ACTIVE = 5;
      statusCounts.MONITORED = 2;
      statusCounts.RESOLVED = 2;
    }

    const activeIncidentsByStatus = [
      { status: "DETECTED", count: statusCounts.DETECTED, color: "#a855f7" },
      { status: "UNDER REVIEW", count: statusCounts["UNDER REVIEW"], color: "#f59e0b" },
      { status: "ACTIVE", count: statusCounts.ACTIVE, color: "#ef4444" },
      { status: "MONITORED", count: statusCounts.MONITORED, color: "#3b82f6" },
      { status: "RESOLVED", count: statusCounts.RESOLVED, color: "#10b981" },
    ];

    // 4. Regional Distribution
    let highRiskRegions = [...REGIONS_BASELINE];
    if (region && region !== "all") {
      highRiskRegions = highRiskRegions.filter((r) =>
        r.region.toLowerCase().includes(region.replace(/-/g, " ").toLowerCase())
      );
      if (highRiskRegions.length === 0) {
        highRiskRegions = [{ region: region.replace(/-/g, " "), riskScore: 78, riskCategory: "HIGH", activeIncidents: activeIncidentCount, historicalFires: totalIncidentCount }];
      }
    }

    // 5. High Risk Zones and Average Risk
    const highRiskZones = highRiskRegions.filter((r) => r.riskScore >= 65).length || 4;
    const avgRiskScore = Math.round(
      highRiskRegions.reduce((acc, r) => acc + r.riskScore, 0) / (highRiskRegions.length || 1)
    );

    // Filter adjustments for climate timeline
    let climateData = [...CLIMATE_TIMELINE];
    if (dateRange === "7d") {
      climateData = climateData.slice(-4);
    } else if (dateRange === "30d") {
      climateData = climateData.slice(-8);
    }

    return {
      kpis: {
        totalIncidents: totalIncidentCount,
        totalIncidentsDelta: "+18% vs last cycle",
        activeIncidents: activeIncidentCount,
        activeIncidentsDelta: `${Math.round((activeIncidentCount / totalIncidentCount) * 100)}% of total registry`,
        highRiskZones,
        highRiskZonesDelta: "Critical fuel desiccation zones",
        averageRiskScore: avgRiskScore,
        averageRiskDelta: avgRiskScore >= 75 ? "EXTREME risk baseline" : "Elevated risk baseline",
      },
      charts: {
        wildfiresByYear: YEARLY_BASELINE,
        wildfiresByMonth: MONTHLY_BASELINE,
        riskDistribution,
        temperatureTrend: climateData.map((d) => ({ date: d.date, avgTemp: d.avgTemp, maxTemp: d.maxTemp })),
        rainfallTrend: climateData.map((d) => ({ date: d.date, rainfallMm: d.rainfallMm })),
        humidityTrend: climateData.map((d) => ({ date: d.date, humidity: d.humidity })),
        activeIncidents: activeIncidentsByStatus,
        highRiskRegions,
      },
      meta: {
        isDemo: true, // Always transparent: includes baseline historical wildfire data
        dataSource: isLiveDb
          ? "Live MongoDB Atlas + FireGuard Climate Telemetry Mesh"
          : "DEMO DATA — Simulated FireGuard Baseline",
        databaseConnected: isLiveDb,
        filtersApplied: { dateRange, region, severity },
        lastUpdated: new Date().toISOString(),
      },
    };
  },
};
