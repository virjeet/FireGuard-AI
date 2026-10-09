"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChartCard } from "@/components/ui/ChartCard";
import { StatCard } from "@/components/ui/StatCard";
import { api } from "@/lib/api";
import { AnalyticsDashboardData } from "@/types";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  Flame,
  ShieldAlert,
  Thermometer,
  CloudRain,
  Droplets,
  Calendar,
  MapPin,
  Activity,
  AlertTriangle,
  RefreshCw,
  Filter,
  TrendingUp,
  Clock,
  Layers,
  CheckCircle2,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Static Baseline Fallback (Hackathon Offline Guarantee)
// ---------------------------------------------------------------------------
const FALLBACK_DASHBOARD: AnalyticsDashboardData = {
  kpis: {
    totalIncidents: 18,
    totalIncidentsDelta: "+15% vs previous cycle",
    activeIncidents: 8,
    activeIncidentsDelta: "44% currently active or under review",
    highRiskZones: 4,
    highRiskZonesDelta: "Critical dead fuel moisture deficit",
    averageRiskScore: 78,
    averageRiskDelta: "HIGH — Wildfire warning protocol active",
  },
  charts: {
    wildfiresByYear: [
      { year: "2021", count: 412, burnedAreaHa: 142000, avgRiskScore: 61 },
      { year: "2022", count: 489, burnedAreaHa: 168000, avgRiskScore: 64 },
      { year: "2023", count: 435, burnedAreaHa: 139000, avgRiskScore: 59 },
      { year: "2024", count: 560, burnedAreaHa: 204000, avgRiskScore: 68 },
      { year: "2025", count: 610, burnedAreaHa: 231000, avgRiskScore: 72 },
      { year: "2026", count: 675, burnedAreaHa: 256000, avgRiskScore: 76 },
    ],
    wildfiresByMonth: [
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
    ],
    riskDistribution: [
      { category: "LOW", count: 22, percentage: 18, color: "#10b981" },
      { category: "MODERATE", count: 34, percentage: 28, color: "#f59e0b" },
      { category: "HIGH", count: 42, percentage: 35, color: "#f97316" },
      { category: "EXTREME", count: 23, percentage: 19, color: "#ef4444" },
    ],
    temperatureTrend: [
      { date: "Day 1", avgTemp: 27.2, maxTemp: 32.1 },
      { date: "Day 4", avgTemp: 28.5, maxTemp: 33.4 },
      { date: "Day 7", avgTemp: 30.1, maxTemp: 35.2 },
      { date: "Day 10", avgTemp: 31.8, maxTemp: 37.0 },
      { date: "Day 13", avgTemp: 33.5, maxTemp: 39.2 },
      { date: "Day 16", avgTemp: 35.0, maxTemp: 41.5 },
      { date: "Day 19", avgTemp: 34.2, maxTemp: 40.1 },
      { date: "Day 22", avgTemp: 32.8, maxTemp: 38.6 },
      { date: "Day 25", avgTemp: 31.0, maxTemp: 36.4 },
      { date: "Day 28", avgTemp: 29.4, maxTemp: 34.8 },
      { date: "Day 30", avgTemp: 28.1, maxTemp: 33.0 },
    ],
    rainfallTrend: [
      { date: "Day 1", rainfallMm: 4.2 },
      { date: "Day 4", rainfallMm: 1.0 },
      { date: "Day 7", rainfallMm: 0.0 },
      { date: "Day 10", rainfallMm: 0.0 },
      { date: "Day 13", rainfallMm: 0.0 },
      { date: "Day 16", rainfallMm: 0.0 },
      { date: "Day 19", rainfallMm: 0.0 },
      { date: "Day 22", rainfallMm: 0.0 },
      { date: "Day 25", rainfallMm: 0.5 },
      { date: "Day 28", rainfallMm: 2.1 },
      { date: "Day 30", rainfallMm: 3.5 },
    ],
    humidityTrend: [
      { date: "Day 1", humidity: 48 },
      { date: "Day 4", humidity: 41 },
      { date: "Day 7", humidity: 34 },
      { date: "Day 10", humidity: 26 },
      { date: "Day 13", humidity: 19 },
      { date: "Day 16", humidity: 14 },
      { date: "Day 19", humidity: 16 },
      { date: "Day 22", humidity: 21 },
      { date: "Day 25", humidity: 29 },
      { date: "Day 28", humidity: 38 },
      { date: "Day 30", humidity: 44 },
    ],
    activeIncidents: [
      { status: "DETECTED", count: 3, color: "#a855f7" },
      { status: "UNDER REVIEW", count: 2, color: "#f59e0b" },
      { status: "ACTIVE", count: 5, color: "#ef4444" },
      { status: "MONITORED", count: 2, color: "#3b82f6" },
      { status: "RESOLVED", count: 6, color: "#10b981" },
    ],
    highRiskRegions: [
      { region: "Northern Sierra Nevada", riskScore: 88, riskCategory: "EXTREME", activeIncidents: 4, historicalFires: 142 },
      { region: "Southern California Chaparral", riskScore: 82, riskCategory: "HIGH", activeIncidents: 3, historicalFires: 198 },
      { region: "Pacific Northwest Cascades", riskScore: 64, riskCategory: "MODERATE", activeIncidents: 1, historicalFires: 86 },
      { region: "Iberian Mediterranean Arc", riskScore: 76, riskCategory: "HIGH", activeIncidents: 2, historicalFires: 115 },
      { region: "Butte Basin Corridor", riskScore: 71, riskCategory: "HIGH", activeIncidents: 2, historicalFires: 94 },
    ],
  },
  meta: {
    isDemo: true,
    dataSource: "DEMO DATA — Simulated FireGuard Baseline",
    databaseConnected: false,
    filtersApplied: { dateRange: "all", region: "all", severity: "all" },
    lastUpdated: new Date().toISOString(),
  },
};

// Custom dark theme tooltip for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg bg-slate-950/95 p-3 border border-slate-700 shadow-2xl text-xs space-y-1.5 backdrop-blur-md">
        <p className="font-mono font-bold text-slate-300 border-b border-slate-800 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill || "#38bdf8" }}
            />
            <span className="text-slate-400 capitalize">{entry.name}:</span>
            <span className="font-mono font-bold text-white">
              {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsDashboardData>(FALLBACK_DASHBOARD);
  const [loading, setLoading] = useState(true);

  // Filters
  const [dateRange, setDateRange] = useState("all");
  const [region, setRegion] = useState("all");
  const [severity, setSeverity] = useState("all");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.getAnalyticsDashboard({
        dateRange,
        region,
        severity,
      });
      if (response && response.kpis && response.charts) {
        setData(response);
      } else {
        setData(FALLBACK_DASHBOARD);
      }
    } catch (err) {
      console.warn("Analytics API fetch failed, using benchmark baseline:", err);
      setData(FALLBACK_DASHBOARD);
    } finally {
      setLoading(false);
    }
  }, [dateRange, region, severity]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const { kpis, charts, meta } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wildfire & Climate Analytics Dashboard"
        description="Comprehensive longitudinal analytics correlating climate indicators, seasonal precipitation deficits, and spatial incident propagation."
        badge="Phase 11 Analytics Engine"
        actions={
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Analytics</span>
          </button>
        }
      />

      {/* Prominent DEMO DATA Warning Banner */}
      {meta.isDemo && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 backdrop-blur-md flex items-start gap-3 text-xs text-amber-200 shadow-lg">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 font-bold font-mono text-[10px] text-amber-300 uppercase tracking-wider">
                DEMO DATA
              </span>
              <span className="font-semibold text-white">
                Multi-Year Baseline Simulation Active
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              {meta.dataSource}. Multi-temporal historical baselines (2021–2026) and annual seasonality metrics are benchmark-synthesized. Live records from MongoDB are dynamically blended where available.
            </p>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Filter className="h-4 w-4 text-amber-400" />
          <span>Analytics Filters:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-2xl">
          {/* Date Range Filter */}
          <div className="relative">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full appearance-none rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
            >
              <option value="all">Date: All Time (2021–2026)</option>
              <option value="1y">Date: Past 12 Months</option>
              <option value="30d">Date: Past 30 Days</option>
              <option value="7d">Date: Past 7 Days</option>
            </select>
          </div>

          {/* Region Filter */}
          <div className="relative">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full appearance-none rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
            >
              <option value="all">Region: All Geographic Sectors</option>
              <option value="Sierra Nevada">Northern Sierra Nevada</option>
              <option value="Chaparral">Southern California Chaparral</option>
              <option value="Cascades">Pacific Northwest Cascades</option>
              <option value="Mediterranean">Iberian Mediterranean Arc</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="relative">
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full appearance-none rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
            >
              <option value="all">Severity: All Levels</option>
              <option value="LOW">Severity: LOW</option>
              <option value="MODERATE">Severity: MODERATE</option>
              <option value="HIGH">Severity: HIGH</option>
              <option value="EXTREME">Severity: EXTREME</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 Primary Top KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Incidents"
          value={kpis.totalIncidents.toLocaleString()}
          delta={18}
          deltaLabel={kpis.totalIncidentsDelta}
          icon={Flame}
          variant="danger"
          subtitle="Cumulative registry count"
        />
        <StatCard
          title="Active Incidents"
          value={kpis.activeIncidents.toLocaleString()}
          delta={5}
          deltaLabel={kpis.activeIncidentsDelta}
          icon={Activity}
          variant="warning"
          subtitle="DETECTED, REVIEW, or ACTIVE"
        />
        <StatCard
          title="High Risk Zones"
          value={kpis.highRiskZones.toLocaleString()}
          delta={2}
          deltaLabel={kpis.highRiskZonesDelta}
          icon={ShieldAlert}
          variant="danger"
          subtitle="Sectors with risk score ≥ 65"
        />
        <StatCard
          title="Average Risk Score"
          value={`${kpis.averageRiskScore} / 100`}
          delta={kpis.averageRiskScore >= 70 ? 12 : -4}
          deltaLabel={kpis.averageRiskDelta}
          icon={TrendingUp}
          variant={kpis.averageRiskScore >= 75 ? "danger" : "warning"}
          subtitle="Weighted FWI index"
        />
      </div>

      {/* =========================================================================
          CHARTS SECTION (8 Total Recharts Visualizations)
         ========================================================================= */}

      {/* Row 1: Wildfires by Year & Wildfires by Month */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Wildfires by Year */}
        <ChartCard
          title="Wildfires by Year"
          subtitle="Annual incidence count and cumulative burn footprint (hectares)"
          badge="HISTORICAL TREND"
        >
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.wildfiresByYear}
                margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                <Bar dataKey="count" name="Incidents Count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgRiskScore" name="Avg Risk Score" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Chart 2: Wildfires by Month */}
        <ChartCard
          title="Wildfires by Month"
          subtitle="Seasonal escalation pattern highlighting summer and autumn wildfire peaks"
          badge="SEASONALITY"
        >
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={charts.wildfiresByMonth}
                margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="colorMonthFires" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Monthly Incidents"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorMonthFires)"
                />
                <Line
                  type="monotone"
                  dataKey="riskScore"
                  name="Wildfire Risk Index"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#ef4444" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Risk Distribution & Active Incidents by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Risk Distribution */}
        <ChartCard
          title="Risk Distribution"
          subtitle="Proportional breakdown across standardized risk categories (LOW to EXTREME)"
          badge="SEVERITY RATIO"
        >
          <div className="h-[300px] w-full min-w-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.riskDistribution}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={5}
                  label={(entry: any) => `${entry.category || entry.name} (${entry.percentage ?? entry.value}%)`}
                >
                  {charts.riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Chart 7: Active Incidents by Status */}
        <ChartCard
          title="Active Incidents by Lifecycle Status"
          subtitle="Current operational queue: DETECTED, UNDER REVIEW, ACTIVE, MONITORED, RESOLVED"
          badge="INCIDENT STATUS"
        >
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.activeIncidents}
                margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="status" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Incidents Count" radius={[4, 4, 0, 0]}>
                  {charts.activeIncidents.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: Environmental Climate Telemetry (Temperature, Rainfall, Humidity) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Chart 4: Temperature Trend */}
        <ChartCard
          title="Temperature Trend"
          subtitle="Average and maximum ambient surface temperatures (°C)"
          badge="THERMAL TELEMETRY"
        >
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={charts.temperatureTrend}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="°C" />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "4px" }} />
                <Line
                  type="monotone"
                  dataKey="avgTemp"
                  name="Avg Temp (°C)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="maxTemp"
                  name="Peak Temp (°C)"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={{ r: 2, fill: "#ef4444" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Chart 5: Rainfall Trend */}
        <ChartCard
          title="Rainfall Trend"
          subtitle="Precipitation accumulation (mm) tracking acute drought intervals"
          badge="PRECIPITATION"
        >
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.rainfallTrend}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="mm" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="rainfallMm" name="Rainfall (mm)" fill="#0284c7" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Chart 6: Humidity Trend */}
        <ChartCard
          title="Humidity Trend"
          subtitle="Relative humidity percentage vs critical fire danger threshold (<20%)"
          badge="MOISTURE INDEX"
        >
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={charts.humidityTrend}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorHumidity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="humidity"
                  name="Relative Humidity (%)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#colorHumidity)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 4: Chart 8: High-Risk Regions */}
      <ChartCard
        title="High-Risk Regions Comparison"
        subtitle="Geographic vulnerability ranking correlating active incidents and localized risk ratings"
        badge="REGIONAL RISK PROFILING"
      >
        <div className="h-[320px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={charts.highRiskRegions}
              layout="vertical"
              margin={{ top: 10, right: 30, left: 80, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#64748b" fontSize={11} domain={[0, 100]} />
              <YAxis
                dataKey="region"
                type="category"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                width={130}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Bar
                dataKey="riskScore"
                name="Risk Score (0–100)"
                fill="#f97316"
                radius={[0, 4, 4, 0]}
              />
              <Bar
                dataKey="activeIncidents"
                name="Active Incidents"
                fill="#ef4444"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}
