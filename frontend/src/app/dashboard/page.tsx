"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Flame,
  ShieldAlert,
  Gauge,
  Bell,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Radio,
  Play,
  Camera,
  Activity,
  Wind,
  Thermometer,
  Droplets,
  CloudRain,
  Compass,
  CheckCircle2,
  Clock,
  Waves,
  Leaf,
  SunMedium,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { RiskMapLeaflet } from "@/components/map/RiskMapLeaflet";
import { RiskTrendChart } from "@/components/dashboard/RiskTrendChart";
import { FireActivityChart } from "@/components/dashboard/FireActivityChart";
import { IncidentCard } from "@/components/ui/IncidentCard";
import { AlertCard } from "@/components/ui/AlertCard";
import { ExposurePanel } from "@/components/ui/ExposurePanel";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { api } from "@/lib/api";
import {
  DEMO_METRICS,
  DEMO_ENVIRONMENT,
  DEMO_INCIDENTS,
  DEMO_ALERTS,
  DEMO_RISK_TREND,
  DEMO_FIRE_ACTIVITY,
  DEMO_HOTSPOTS,
} from "@/lib/demo-data";
import { Incident, EnvironmentalConditions } from "@/types";

export default function DashboardPage() {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(DEMO_INCIDENTS[0]);
  const [environment, setEnvironment] = useState<EnvironmentalConditions>(DEMO_ENVIRONMENT);
  const [lastUpdated, setLastUpdated] = useState<string>("Just now");
  const [secondsAgo, setSecondsAgo] = useState<number>(14);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [showExtendedTelemetry, setShowExtendedTelemetry] = useState<boolean>(false);

  // Live timer simulation for "Last Updated"
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsAgo((prev) => {
        const next = prev + 1;
        if (next < 60) {
          setLastUpdated(`${next}s ago`);
        } else {
          setLastUpdated(`${Math.floor(next / 60)}m ago`);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch telemetry with fallback
  const fetchTelemetry = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const data = await api.getEnvironment("sierra-nevada");
      if (data) {
        setEnvironment(data);
      }
    } catch {
      // Use fallback
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        setSecondsAgo(0);
        setLastUpdated("Just now");
      }, 500);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
  }, [fetchTelemetry]);

  // Derived values for the 5 requested side-panel items
  const currentRiskScore = 78;
  const currentRiskCategory = "EXTREME";

  return (
    <div className="space-y-6">
      {/* ── HEADER: 🔥 FIREGUARD AI — Intelligent Wildfire Risk & Detection Platform ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="text-orange-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.6)]">🔥</span>
              <span>FIREGUARD</span>
              <span className="text-amber-500 font-mono">AI</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-950/80 px-3 py-1 text-xs font-mono font-bold text-red-400 border border-red-500/40">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
              LIVE OPERATIONAL COCKPIT
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-xs font-mono text-slate-300 border border-slate-700">
              SIMULATED DEMO MODE
            </span>
          </div>
          <p className="text-sm md:text-base text-slate-300 font-medium">
            Intelligent Wildfire Risk &amp; Detection Platform
          </p>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            End-to-end multi-modal wildfire intelligence: real-time GIS susceptibility modeling, satellite thermal vision, automated incident verification, and critical infrastructure exposure analysis.
          </p>
        </div>

        {/* Action Controls & Hackathon Demo Launcher */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 hover:from-red-500 hover:to-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-orange-950/50 hover:shadow-orange-900/80 transition-all border border-orange-400/40 transform hover:scale-[1.02]"
          >
            <Play className="h-4 w-4 fill-white text-white" />
            <span className="tracking-wide uppercase">RUN DEMO SCENARIO</span>
          </Link>

          <Link
            href="/risk-prediction"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Simulate AI Risk</span>
          </Link>

          <Link
            href="/fire-detection"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors"
          >
            <Camera className="h-3.5 w-3.5 text-cyan-400" />
            <span>Vision CV Upload</span>
          </Link>

          <Link
            href="/fire-spread"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors"
          >
            <Wind className="h-3.5 w-3.5 text-sky-400" />
            <span>Spread Prototype</span>
          </Link>
        </div>
      </div>

      {/* ── TOP STATISTICS: Active Fires, High Risk Zones, Average Risk, Alerts ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Active Fires */}
        <StatCard
          title="Active Fires"
          value={DEMO_METRICS.activeFires}
          delta={DEMO_METRICS.activeFiresDelta}
          deltaLabel="new detections (24h)"
          icon={Flame}
          variant="danger"
          subtitle="3 under active aerial suppression"
        />

        {/* 2. High Risk Zones */}
        <StatCard
          title="High Risk Zones"
          value={DEMO_METRICS.highRiskZones}
          delta={DEMO_METRICS.highRiskZonesDelta}
          deltaLabel="zones vs 12h ago"
          icon={ShieldAlert}
          variant="warning"
          subtitle="Extreme susceptibility sectors"
        />

        {/* 3. Average Risk */}
        <StatCard
          title="Average Risk"
          value={`${DEMO_METRICS.averageRiskScore} / 100`}
          delta={DEMO_METRICS.averageRiskDelta}
          deltaLabel="points index change"
          icon={Gauge}
          variant="danger"
          subtitle="Model Composite Index"
        />

        {/* 4. Alerts */}
        <StatCard
          title="Alerts"
          value={DEMO_METRICS.activeAlerts}
          icon={Bell}
          variant="warning"
          subtitle={`${DEMO_METRICS.criticalAlerts} Critical red-flag notices`}
          badgeText="3 CRITICAL"
        />
      </div>

      {/* ── LIVE INTELLIGENCE DOCK: Risk Prediction, Fire Detection, Environmental Conditions, Last Updated ── */}
      <div className="rounded-xl border border-cyan-500/30 bg-slate-950/90 p-4 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 animate-ping" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-500" />
            </span>
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-300 font-mono">
              LIVE INTELLIGENCE COMMAND STRIP
            </span>
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
              [Continuous Multi-Source Sensor Fusion]
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-slate-400">
              Station: <strong className="text-slate-200">SN-4 (Sierra Crest Ridge)</strong>
            </span>
            <button
              onClick={fetchTelemetry}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700/80 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
            >
              <RefreshCw className={`h-3 w-3 text-cyan-400 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* 4 Pillars of Live Intelligence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
          {/* Pillar 1: Risk Prediction */}
          <Link
            href="/risk-prediction"
            className="group rounded-lg bg-slate-900/80 p-3 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-amber-400" />
                Risk Prediction
              </span>
              <span className="rounded bg-amber-500/20 text-amber-300 font-mono text-[9px] px-1.5 py-0.5 border border-amber-500/30 font-bold">
                ACTIVE
              </span>
            </div>
            <div className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold font-mono text-amber-400">78 / 100</span>
                <span className="text-xs font-bold text-red-400">EXTREME</span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400 truncate">
                Key Driver: High Vapor Pressure Deficit
              </p>
            </div>
            <div className="mt-2 text-[10px] text-amber-400/80 group-hover:text-amber-300 flex items-center gap-1 font-semibold">
              <span>Inspect AI Model</span>
              <ChevronRight className="h-3 w-3" />
            </div>
          </Link>

          {/* Pillar 2: Fire Detection */}
          <Link
            href="/fire-detection"
            className="group rounded-lg bg-slate-900/80 p-3 border border-slate-800 hover:border-red-500/50 hover:bg-slate-900 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <Camera className="h-3 w-3 text-red-400" />
                Fire Detection
              </span>
              <span className="rounded bg-red-500/20 text-red-300 font-mono text-[9px] px-1.5 py-0.5 border border-red-500/30 font-bold">
                VISION CV
              </span>
            </div>
            <div className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold font-mono text-red-400">94.8%</span>
                <span className="text-xs text-slate-400">Detection Confidence</span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400 truncate">
                MODIS + VIIRS Satellite Optical/Thermal
              </p>
            </div>
            <div className="mt-2 text-[10px] text-red-400/80 group-hover:text-red-300 flex items-center gap-1 font-semibold">
              <span>View CV Pipeline</span>
              <ChevronRight className="h-3 w-3" />
            </div>
          </Link>

          {/* Pillar 3: Environmental Conditions */}
          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <Activity className="h-3 w-3 text-cyan-400" />
                Environmental Conditions
              </span>
              <span className="rounded bg-cyan-500/20 text-cyan-300 font-mono text-[9px] px-1.5 py-0.5 border border-cyan-500/30 font-bold">
                LIVE FEED
              </span>
            </div>
            <div className="mt-2">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold font-mono text-white">
                  {environment.temperature}°C
                </span>
                <span className="text-xs font-mono text-cyan-400">
                  {environment.humidity}% RH
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400 truncate">
                Wind: {environment.windSpeed} km/h • Precip: {environment.rainfall}mm
              </p>
            </div>
            <div className="mt-2 text-[10px] text-cyan-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              <span>Telemetry Normal (4 Sensors)</span>
            </div>
          </div>

          {/* Pillar 4: Last Updated */}
          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-emerald-400" />
                Last Updated
              </span>
              <span className="rounded bg-emerald-500/20 text-emerald-300 font-mono text-[9px] px-1.5 py-0.5 border border-emerald-500/30 font-bold">
                TICKING
              </span>
            </div>
            <div className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold font-mono text-emerald-400">
                  {lastUpdated}
                </span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400 truncate">
                Auto-sync interval: 30 seconds
              </p>
            </div>
            <div className="mt-2 text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>WebSocket Stream Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN SECTION: Large Interactive Risk Map + 5-Parameter Side Panel ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Large Wildfire Risk Map (takes 8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Large Interactive Risk Map
              </h2>
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                ({DEMO_INCIDENTS.length} Active Hotspots • {DEMO_HOTSPOTS.length} Susceptibility Zones)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/fire-spread"
                className="flex items-center gap-1 text-xs font-semibold text-orange-400 hover:text-orange-300 transition-colors border border-orange-500/30 bg-orange-950/30 rounded-lg px-2 py-1"
              >
                <Wind className="h-3 w-3" />
                <span>Simulate Spread</span>
              </Link>
              <Link
                href="/risk-map"
                className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors border border-amber-500/30 bg-amber-950/30 rounded-lg px-2 py-1"
              >
                <span>Full GIS View</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <RiskMapLeaflet
            height="600px"
            center={[39.65, -120.95]}
            zoom={9}
            incidents={DEMO_INCIDENTS}
            hotspots={DEMO_HOTSPOTS}
            selectedIncidentId={selectedIncident?.id}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
          />

          {/* Map quick status bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-900/90 px-4 py-2.5 text-xs border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Active Incident Focus:</span>
              <strong className="text-white flex items-center gap-1 font-mono">
                <span>🔥</span>
                <span>{selectedIncident ? selectedIncident.name : "All Sectors Monitored"}</span>
              </strong>
            </div>
            <span className="font-mono text-slate-400 text-[11px]">
              Projection: WGS84 • Sensor Layer: MODIS + VIIRS Active • Grid: Northern Sierra
            </span>
          </div>
        </div>

        {/* ── SIDE PANEL: Current Risk, Temperature, Humidity, Wind, Rainfall ── */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Sector Telemetry Panel
              </h2>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border text-amber-400 bg-amber-950/60 border-amber-500/40">
              DEMO DATA
            </span>
          </div>

          {/* 1. Current Risk */}
          <div className="rounded-xl border border-red-500/40 bg-gradient-to-br from-red-950/60 via-slate-950 to-slate-950 p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-300 font-mono flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-red-400" />
                Current Risk
              </span>
              <span className="rounded bg-red-500/20 text-red-300 font-mono text-[10px] px-2 py-0.5 border border-red-500/40 font-bold animate-pulse">
                {currentRiskCategory}
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold font-mono text-red-400 tracking-tight">
                {currentRiskScore}
              </span>
              <span className="text-base text-slate-400 font-mono">/ 100</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Sector: <strong className="text-white">Sierra Nevada Sector B</strong>
            </p>
            <div className="mt-3 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 h-full rounded-full"
                style={{ width: `${currentRiskScore}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] text-slate-400 font-mono">
              Model composite index based on live weather and desiccated fuel bed.
            </p>
          </div>

          {/* 2. Temperature */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-950/60 p-2.5 border border-red-500/30">
                <Thermometer className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Temperature</span>
                <span className="text-xl font-extrabold font-mono text-white">
                  {environment.temperature} <span className="text-sm font-normal text-slate-400">°C</span>
                </span>
                <span className="text-[10px] text-red-400 block font-mono">
                  {environment.temperature > 32 ? "⚠ HEAT ADVISORY ACTIVE" : "ELEVATED"}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-500">2m Surface Ref</span>
          </div>

          {/* 3. Humidity */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-cyan-950/60 p-2.5 border border-cyan-500/30">
                <Droplets className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Humidity</span>
                <span className="text-xl font-extrabold font-mono text-white">
                  {environment.humidity} <span className="text-sm font-normal text-slate-400">%</span>
                </span>
                <span className="text-[10px] text-amber-400 block font-mono">
                  {environment.humidity < 15 ? "CRITICAL VAPOR DEFICIT" : "LOW MOISTURE"}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Relative RH</span>
          </div>

          {/* 4. Wind */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-sky-950/60 p-2.5 border border-sky-500/30">
                <Wind className="h-5 w-5 text-sky-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Wind</span>
                <span className="text-xl font-extrabold font-mono text-white">
                  {environment.windSpeed} <span className="text-sm font-normal text-slate-400">km/h</span>
                </span>
                <span className="text-[10px] text-sky-300 block font-mono">
                  Bearing: {environment.windDirection} (Gusts to 62 km/h)
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Surface 10m</span>
          </div>

          {/* 5. Rainfall */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 flex items-center justify-between hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-950/60 p-2.5 border border-emerald-500/30">
                <CloudRain className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Rainfall (24h)</span>
                <span className="text-xl font-extrabold font-mono text-white">
                  {environment.rainfall} <span className="text-sm font-normal text-slate-400">mm</span>
                </span>
                <span className="text-[10px] text-amber-400 block font-mono">
                  {environment.rainfall === 0 ? "ZERO RAINFALL (32 CONSECUTIVE DAYS)" : "ACCUMULATED"}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-500">24-Hour Total</span>
          </div>

          {/* Optional Extended Fuel & Drought Telemetry Toggle */}
          <button
            onClick={() => setShowExtendedTelemetry(!showExtendedTelemetry)}
            className="w-full text-center text-xs text-slate-400 hover:text-slate-200 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-900 transition-colors"
          >
            {showExtendedTelemetry ? "▲ Hide Soil & Vegetation Indices" : "▼ Show Soil Moisture, NDVI & Drought Index"}
          </button>

          {showExtendedTelemetry && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg bg-slate-900/90 p-2 border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 block font-mono">SOIL MOISTURE</span>
                <span className="text-sm font-bold font-mono text-amber-300">
                  {environment.soilMoisture ?? 7.2}%
                </span>
              </div>
              <div className="rounded-lg bg-slate-900/90 p-2 border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 block font-mono">NDVI FUEL</span>
                <span className="text-sm font-bold font-mono text-red-300">
                  {environment.ndvi ?? 0.28}
                </span>
              </div>
              <div className="rounded-lg bg-slate-900/90 p-2 border border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 block font-mono">DROUGHT CODE</span>
                <span className="text-sm font-bold font-mono text-red-400">
                  {environment.droughtIndex ?? 520}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── BELOW SECTION: Risk Trend, Fire Activity, Recent Incidents, Recent Alerts ── */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Predictive Analytics &amp; Field Feeds
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            SYNCED: 4 ACTIVE TELEMETRY STREAMS
          </span>
        </div>

        {/* 2 Charts side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RiskTrendChart data={DEMO_RISK_TREND} />
          <FireActivityChart data={DEMO_FIRE_ACTIVITY} />
        </div>

        {/* 2 Feeds side by side: Recent Incidents & Recent Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Incidents */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-red-500" />
                <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
                  Recent Incidents
                </h3>
              </div>
              <Link
                href="/incidents"
                className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
              >
                <span>View All ({DEMO_INCIDENTS.length})</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {DEMO_INCIDENTS.slice(0, 3).map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  onClick={() => setSelectedIncident(incident)}
                />
              ))}
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
                  Recent Alerts
                </h3>
              </div>
              <Link
                href="/alerts"
                className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
              >
                <span>Alert Center ({DEMO_ALERTS.length})</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {DEMO_ALERTS.slice(0, 3).map((alert) => (
                <AlertCard key={alert.id} alert={alert} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── EXPOSURE ANALYSIS DOCK (Integrated from Phase 14) ── */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Active Exposure &amp; Critical Infrastructure Threat Assessment
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Target Focus: <strong className="text-white">{selectedIncident ? selectedIncident.name : DEMO_INCIDENTS[0].name}</strong>
          </span>
        </div>

        <ExposurePanel
          targetId={selectedIncident ? selectedIncident.id : DEMO_INCIDENTS[0].id}
          targetName={selectedIncident ? selectedIncident.name : DEMO_INCIDENTS[0].name}
          location={selectedIncident ? selectedIncident.location : DEMO_INCIDENTS[0].location}
          severity={selectedIncident ? selectedIncident.severity : DEMO_INCIDENTS[0].severity}
          fireArea={
            selectedIncident
              ? selectedIncident.estimatedAreaHectares
              : DEMO_INCIDENTS[0].estimatedAreaHectares
          }
        />
      </div>
    </div>
  );
}
