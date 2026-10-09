"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Flame,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertTriangle,
  Camera,
  MapPin,
  Sparkles,
  Bell,
  Layers,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Activity,
  Compass,
  ArrowRight,
  ExternalLink,
  Shield,
  Eye,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExposurePanel } from "@/components/ui/ExposurePanel";
import { RiskMapLeaflet } from "@/components/map/RiskMapLeaflet";
import { Incident, HotspotZone } from "@/types";

// ─── Deterministic Demo Constants ─────────────────────────────────────────────

const DEMO_ENV_STEP1 = {
  temperature: 38.2,
  humidity: 8,
  windSpeed: 52,
  windDirection: "NE (045°)",
  rainfall: 0.0,
  soilMoisture: 6.4,
  droughtCode: 710,
  ndvi: 0.21,
  locationName: "Sierra Ridge Sector B",
};

const DEMO_INCIDENT_STEP7: Incident = {
  id: "INC-DEMO-8821",
  name: "Sierra Ridge Thermal Breakout",
  location: "Sierra National Forest — Sector B",
  status: "ACTIVE",
  severity: "EXTREME",
  containmentPercentage: 0,
  estimatedAreaHectares: 680,
  coordinates: [39.72, -120.88],
  detectedBy: "Satellite VIIRS Thermal Band 4 + Optical Vision CV",
  detectedAt: "2026-10-01T13:45:00Z",
  confidenceScore: 94.6,
  evacuationStatus: "Ordered",
  environmentalConditions: {
    temperature: 38.2,
    humidity: 8,
    windSpeed: 52,
    windDirection: "NE (045°)",
    rainfall: 0,
  },
};

const DEMO_HOTSPOTS_STEP8: HotspotZone[] = [
  {
    id: "ZONE-DEMO-1",
    name: "Sierra Ridge Core Zone",
    center: [39.72, -120.88],
    radiusKm: 4.5,
    riskScore: 89,
    riskLevel: "EXTREME",
    fuelType: "Dense Mixed Conifer & Dead Brush",
    populationExposed: 5420,
  },
];

// Timeline Stages
const TIMELINE_STAGES = [
  { id: "DATA", label: "DATA", icon: Activity, stepRange: [1, 1] },
  { id: "RISK", label: "RISK PREDICTION", icon: Sparkles, stepRange: [2, 3] },
  { id: "IMAGE", label: "IMAGE ANALYSIS", icon: Camera, stepRange: [4, 4] },
  { id: "VISION", label: "FIRE DETECTION", icon: Flame, stepRange: [5, 6] },
  { id: "INCIDENT", label: "INCIDENT", icon: AlertTriangle, stepRange: [7, 8] },
  { id: "EXPOSURE", label: "EXPOSURE", icon: ShieldAlert, stepRange: [9, 9] },
  { id: "ALERT", label: "ALERT", icon: Bell, stepRange: [10, 10] },
];

export default function DemoScenarioPage() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play progression
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= 10) {
            setIsPlaying(false);
            return 10;
          }
          return prev + 1;
        });
      }, 3000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 10));
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(1);
  };

  const handleStartAutoRun = () => {
    setCurrentStep(1);
    setIsPlaying(true);
  };

  // Determine active timeline stage
  const getStageStatus = (stageId: string, stepRange: number[]) => {
    if (currentStep < stepRange[0]) return "pending";
    if (currentStep >= stepRange[0] && currentStep <= stepRange[1]) return "active";
    return "completed";
  };

  return (
    <div className="space-y-6">
      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-amber-500/20 px-3 py-1 font-mono text-xs font-extrabold text-amber-400 border border-amber-500/40 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              DEMO MODE
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-slate-300 border border-slate-700">
              OFFLINE-RESILIENT PROTOCOL
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1.5 flex items-center gap-2">
            <span>Hackathon Deterministic Scenario Theater</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 max-w-3xl mt-1">
            Deterministic 10-step simulation running entirely in-memory. Designed to guarantee uninterrupted evaluation during hackathon judging even if third-party APIs or networks fail.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={isPlaying ? () => setIsPlaying(false) : handleStartAutoRun}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-950/50 hover:shadow-orange-900/80 transition-all border border-orange-400/40"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4 fill-white text-white" />
                <span>PAUSE DEMO</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-white text-white" />
                <span>RUN DEMO SCENARIO</span>
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <span>Overview</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* ── SCIENTIFIC & DEMO TRANSPARENCY BANNER ── */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 text-xs text-amber-200/90 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-amber-300 uppercase tracking-wider text-[11px] font-mono">
            CRITICAL HACKATHON SAFEGUARD: SYNTHETIC DEMONSTRATION DATA
          </p>
          <p className="leading-relaxed">
            All environmental readings, model outputs, fire detections, and affected infrastructure are strictly synthetic demo data generated for presentation stability. This system does not dispatch real-world 911/emergency dispatches.
          </p>
        </div>
      </div>

      {/* ── 7-STAGE PROGRESS / TIMELINE VISUALIZATION ── */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 shadow-xl backdrop-blur-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            Autonomous Wildfire Lifecycle Pipeline
          </span>
          <span className="text-amber-400 font-bold">
            Step {currentStep} of 10 ({Math.round((currentStep / 10) * 100)}% Complete)
          </span>
        </div>

        {/* Pipeline Flow Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {TIMELINE_STAGES.map((stage, idx) => {
            const status = getStageStatus(stage.id, stage.stepRange);
            const Icon = stage.icon;

            return (
              <div
                key={stage.id}
                className={`relative flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition-all ${
                  status === "active"
                    ? "bg-gradient-to-b from-orange-950/80 to-slate-900 border-orange-500/80 shadow-[0_0_15px_rgba(249,115,22,0.3)] scale-[1.02]"
                    : status === "completed"
                    ? "bg-slate-900/90 border-emerald-500/40 text-emerald-300"
                    : "bg-slate-950/60 border-slate-800/80 text-slate-500"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      status === "active"
                        ? "text-orange-400 animate-pulse"
                        : status === "completed"
                        ? "text-emerald-400"
                        : "text-slate-600"
                    }`}
                  />
                  <span className="text-[10px] font-mono font-bold tracking-tight">
                    {stage.label}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1">
                  {status === "completed" && (
                    <span className="text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="h-2.5 w-2.5" /> DONE
                    </span>
                  )}
                  {status === "active" && (
                    <span className="text-[9px] font-mono text-orange-400 font-bold animate-pulse">
                      ● IN PROGRESS
                    </span>
                  )}
                  {status === "pending" && (
                    <span className="text-[9px] font-mono text-slate-600">QUEUED</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Step Navigation Controls */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 border border-slate-800 disabled:opacity-40 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous Step</span>
          </button>

          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
              <button
                key={s}
                onClick={() => setCurrentStep(s)}
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  s === currentStep
                    ? "bg-orange-500 scale-125"
                    : s < currentStep
                    ? "bg-emerald-500"
                    : "bg-slate-700"
                }`}
                title={`Jump to Step ${s}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={currentStep === 10}
            className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 border border-slate-800 disabled:opacity-40 hover:text-white transition-colors"
          >
            <span>Next Step</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ── STEP CONTENT DISPLAY ── */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl space-y-6">
        {/* Step Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-orange-400">
              STEP {currentStep} OF 10
            </span>
            <h2 className="text-xl font-extrabold text-white mt-0.5">
              {currentStep === 1 && "Load Predefined Environmental Conditions"}
              {currentStep === 2 && "Run Wildfire Risk Prediction Model"}
              {currentStep === 3 && "Synthesize Risk Score, Category & Top Factors"}
              {currentStep === 4 && "Display Satellite Optical & Thermal Imagery"}
              {currentStep === 5 && "Execute Computer Vision Fire Detection"}
              {currentStep === 6 && "Display Detection Results & Verified Bounding Box"}
              {currentStep === 7 && "Create Incident Record & Activate Emergency Dossier"}
              {currentStep === 8 && "Place Incident on Interactive Risk Map"}
              {currentStep === 9 && "Conduct Critical Infrastructure Exposure Analysis"}
              {currentStep === 10 && "Generate Standardized Public Alert Broadcast"}
            </h2>
          </div>
          <span className="rounded bg-slate-800 px-2.5 py-1 text-xs font-mono text-slate-300 border border-slate-700 self-start sm:self-auto">
            Mode: Deterministic Pipeline
          </span>
        </div>

        {/* ── STEP 1: Environmental Telemetry ── */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              Ingesting calibrated atmospheric telemetry from weather station <strong className="text-white">SN-4 (Sierra Ridge Crest)</strong>. These extreme conditions serve as the benchmark baseline.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-950 p-4 border border-red-500/30">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                  <Thermometer className="h-4 w-4 text-red-400" />
                  <span>Ambient Temp</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold font-mono text-white">
                  {DEMO_ENV_STEP1.temperature}°C
                </div>
                <span className="text-[10px] text-red-400 font-mono">Heat Advisory</span>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-cyan-500/30">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                  <Droplets className="h-4 w-4 text-cyan-400" />
                  <span>Humidity</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold font-mono text-white">
                  {DEMO_ENV_STEP1.humidity}%
                </div>
                <span className="text-[10px] text-amber-400 font-mono">Critical Vapor Deficit</span>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-sky-500/30">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                  <Wind className="h-4 w-4 text-sky-400" />
                  <span>Surface Wind</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold font-mono text-white">
                  {DEMO_ENV_STEP1.windSpeed} <span className="text-xs text-slate-400">km/h</span>
                </div>
                <span className="text-[10px] text-sky-300 font-mono">{DEMO_ENV_STEP1.windDirection}</span>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-emerald-500/30">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                  <CloudRain className="h-4 w-4 text-emerald-400" />
                  <span>Rainfall (24h)</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold font-mono text-white">
                  {DEMO_ENV_STEP1.rainfall} mm
                </div>
                <span className="text-[10px] text-red-400 font-mono">35 Days Dry</span>
              </div>
            </div>

            <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Canadian FWI Drought Code: <strong className="text-red-400 font-mono">{DEMO_ENV_STEP1.droughtCode}/800</strong></span>
              <span>NDVI Canopy Curing: <strong className="text-red-400 font-mono">{DEMO_ENV_STEP1.ndvi} (Desiccated)</strong></span>
              <span>Soil Moisture: <strong className="text-amber-400 font-mono">{DEMO_ENV_STEP1.soilMoisture}%</strong></span>
            </div>
          </div>
        )}

        {/* ── STEP 2: Running Risk Prediction ── */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Executing multi-factor risk inference algorithm. Combining temperature, relative humidity, wind velocity vector, drought code, and vegetation dryness.
            </p>

            <div className="rounded-xl bg-slate-950 p-5 border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400 animate-spin" />
                  MODEL COMPUTATION IN PROGRESS...
                </span>
                <span className="text-xs font-mono text-slate-400">Weights: 100% Deterministic</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Vapor Pressure Deficit Matrix</span>
                  <span className="font-mono text-emerald-400 font-bold">COMPUTED (VPD = 5.2 kPa)</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full w-[85%] rounded-full animate-pulse" />
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">Fine Fuel Moisture Estimate</span>
                  <span className="font-mono text-emerald-400 font-bold">COMPUTED (FFMC = 93.8)</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-orange-500 h-full w-[92%] rounded-full animate-pulse" />
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">Topographic Slope Bias</span>
                  <span className="font-mono text-emerald-400 font-bold">COMPUTED (+14% South-Facing)</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full w-[78%] rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 3: Display Risk Score, Category & Top Factors ── */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Score Display */}
              <div className="md:col-span-5 rounded-xl border border-red-500/50 bg-gradient-to-br from-red-950/80 via-slate-950 to-slate-950 p-5 text-center">
                <span className="text-xs font-mono font-bold text-red-300 uppercase">
                  Composite Susceptibility Index
                </span>
                <div className="mt-2 text-5xl font-extrabold font-mono text-red-400 tracking-tight">
                  89 <span className="text-lg text-slate-500">/ 100</span>
                </div>
                <div className="mt-3">
                  <span className="rounded-full bg-red-500/20 px-3 py-1 font-mono text-xs font-bold text-red-300 border border-red-500/50 animate-pulse">
                    EXTREME RISK CATEGORY
                  </span>
                </div>
                <p className="mt-2 text-[10px] text-slate-400">
                  Calculated for Sierra Ridge Sector B
                </p>
              </div>

              {/* Top Factors */}
              <div className="md:col-span-7 rounded-xl bg-slate-950 p-5 border border-slate-800 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                  Top Risk Factors Driving Assessment:
                </span>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-300 font-medium">1. Severe Vapor Pressure Deficit</span>
                    <span className="font-mono text-red-400 font-bold">+34% Impact</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-300 font-medium">2. Desiccated Canopy Fuel (NDVI = 0.21)</span>
                    <span className="font-mono text-orange-400 font-bold">+28% Impact</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-300 font-medium">3. Gale-Force Wind Vector (52 km/h NE)</span>
                    <span className="font-mono text-amber-400 font-bold">+22% Impact</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-300 font-medium">4. Extended Drought Code (FWI = 710)</span>
                    <span className="font-mono text-yellow-400 font-bold">+16% Impact</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 4: Prepared Demo Satellite/Fire Image ── */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Acquiring raw multispectral satellite raster from <strong className="text-white">Sentinel-2 MSI &amp; VIIRS Thermal Radiometer</strong>.
            </p>

            <div className="relative rounded-xl border border-slate-700 overflow-hidden bg-slate-950 max-h-[380px] flex items-center justify-center">
              {/* Fallback stylized synthetic satellite thermal canvas */}
              <div className="relative w-full h-[320px] bg-gradient-to-br from-slate-950 via-stone-900 to-amber-950/80 overflow-hidden flex items-center justify-center">
                {/* Synthetic Ridge and Thermal Hotspot SVG */}
                <svg className="w-full h-full" viewBox="0 0 800 400" preserveAspectRatio="none">
                  <path d="M0,280 Q200,240 400,270 T800,230 L800,400 L0,400 Z" fill="#1e293b" opacity="0.6" />
                  <path d="M0,320 Q250,290 500,310 T800,300 L800,400 L0,400 Z" fill="#0f172a" />
                  {/* Fire Glow Base */}
                  <circle cx="560" cy="230" r="85" fill="#f97316" opacity="0.45" filter="blur(25px)" />
                  <circle cx="560" cy="230" r="45" fill="#ef4444" opacity="0.7" filter="blur(12px)" />
                  <circle cx="560" cy="230" r="18" fill="#fef08a" opacity="0.9" />
                  {/* Smoke Trail */}
                  <path d="M560,210 Q510,130 460,80 Q420,40 370,20" stroke="#94a3b8" strokeWidth="35" opacity="0.3" strokeLinecap="round" filter="blur(15px)" fill="none" />
                </svg>

                {/* Satellite Telemetry HUD Overlays */}
                <div className="absolute top-3 left-3 bg-slate-950/85 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 space-y-0.5">
                  <div>SENSOR: VIIRS Band I4 (375m)</div>
                  <div>ORBIT: Descending Pass #4829</div>
                  <div>COORDS: 39.72° N, 120.88° W</div>
                </div>

                <div className="absolute bottom-3 right-3 bg-slate-950/85 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-amber-400">
                  RAW MULTISPECTRAL RASTER • UNPROCESSED
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 5: Running Fire Detection ── */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Streaming image through the Computer Vision inference model (YOLOv8 Optical/Thermal Architecture).
            </p>

            <div className="rounded-xl bg-slate-950 p-6 border border-cyan-500/30 text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <span className="relative flex h-4 w-4">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-4 w-4 rounded-full bg-cyan-500" />
                </span>
                <span className="text-sm font-mono font-bold text-cyan-300">
                  CONVOLUTIONAL FEATURE EXTRACTION &amp; BOUNDING REGION REGRESSION
                </span>
              </div>

              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden max-w-md mx-auto">
                <div className="bg-cyan-500 h-full w-[88%] rounded-full animate-pulse" />
              </div>

              <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto text-xs font-mono text-slate-400">
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="block text-[10px] text-slate-500">THERMAL</span>
                  <span className="text-red-400 font-bold">ANOMALY HIGH</span>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="block text-[10px] text-slate-500">SMOKE</span>
                  <span className="text-orange-400 font-bold">PLUME CONFIRMED</span>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="block text-[10px] text-slate-500">LATENCY</span>
                  <span className="text-emerald-400 font-bold">38 ms</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 6: Display Detection, Confidence, Bounding Box, Severity ── */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-950 p-4 border border-red-500/40 text-center">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Potential Fire Detected</span>
                <span className="text-xl font-extrabold font-mono text-red-400">YES (VERIFIED)</span>
              </div>
              <div className="rounded-xl bg-slate-950 p-4 border border-cyan-500/40 text-center">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Detection Confidence</span>
                <span className="text-xl font-extrabold font-mono text-cyan-400">94.6%</span>
              </div>
              <div className="rounded-xl bg-slate-950 p-4 border border-amber-500/40 text-center">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Bounding Box</span>
                <span className="text-xl font-extrabold font-mono text-amber-400">[x:480, y:252]</span>
              </div>
              <div className="rounded-xl bg-slate-950 p-4 border border-red-500/40 text-center">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Severity</span>
                <span className="text-xl font-extrabold font-mono text-red-400">EXTREME</span>
              </div>
            </div>

            {/* Image with Rendered Bounding Box Overlay */}
            <div className="relative rounded-xl border border-red-500/40 overflow-hidden bg-slate-950 h-[300px]">
              <div className="relative w-full h-full bg-gradient-to-br from-slate-950 via-stone-900 to-amber-950/80 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 800 400" preserveAspectRatio="none">
                  <path d="M0,280 Q200,240 400,270 T800,230 L800,400 L0,400 Z" fill="#1e293b" opacity="0.6" />
                  <path d="M0,320 Q250,290 500,310 T800,300 L800,400 L0,400 Z" fill="#0f172a" />
                  <circle cx="560" cy="230" r="85" fill="#f97316" opacity="0.45" filter="blur(25px)" />
                  <circle cx="560" cy="230" r="45" fill="#ef4444" opacity="0.7" filter="blur(12px)" />
                  <circle cx="560" cy="230" r="18" fill="#fef08a" opacity="0.9" />
                </svg>

                {/* Bounding Box Overlay */}
                <div
                  className="absolute border-2 border-red-500 rounded bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all"
                  style={{ top: "35%", left: "55%", width: "28%", height: "45%" }}
                >
                  <div className="absolute -top-6 left-0 bg-red-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">
                    🔥 POTENTIAL FIRE FRONT • 94.6%
                  </div>
                </div>

                <div className="absolute top-3 left-3 bg-slate-950/90 px-3 py-1 rounded text-xs font-mono text-emerald-400 border border-emerald-500/30">
                  AI VISION INFERENCE APPLIED
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 7: Create a Demo Incident ── */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Verified vision detection automatically promoted to an authoritative Incident Dossier:
            </p>

            <div className="rounded-xl border border-red-500/40 bg-slate-950 p-5 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                    {DEMO_INCIDENT_STEP7.id}
                  </span>
                  <span className="rounded bg-red-950 px-2 py-0.5 text-xs font-bold text-red-400 border border-red-500/40">
                    {DEMO_INCIDENT_STEP7.status} • {DEMO_INCIDENT_STEP7.severity}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400">Created: Just now</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Incident Name:</span>
                  <p className="font-bold text-white text-sm">{DEMO_INCIDENT_STEP7.name}</p>
                </div>
                <div>
                  <span className="text-slate-400">Location:</span>
                  <p className="font-bold text-white text-sm">{DEMO_INCIDENT_STEP7.location}</p>
                </div>
                <div>
                  <span className="text-slate-400">Estimated Burn Perimeter:</span>
                  <p className="font-bold text-amber-400 font-mono text-sm">{DEMO_INCIDENT_STEP7.estimatedAreaHectares} hectares</p>
                </div>
                <div>
                  <span className="text-slate-400">Containment:</span>
                  <p className="font-bold text-red-400 font-mono text-sm">{DEMO_INCIDENT_STEP7.containmentPercentage}% (Uncontained)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 8: Place Incident on Map ── */}
        {currentStep === 8 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Placing incident coordinates <strong className="text-white font-mono">[39.72, -120.88]</strong> onto the live OpenStreetMap GIS layer with susceptibility radius:
            </p>

            <RiskMapLeaflet
              height="450px"
              center={[39.72, -120.88]}
              zoom={10}
              incidents={[DEMO_INCIDENT_STEP7]}
              hotspots={DEMO_HOTSPOTS_STEP8}
              selectedIncidentId={DEMO_INCIDENT_STEP7.id}
            />
          </div>
        )}

        {/* ── STEP 9: Display Exposure Information ── */}
        {currentStep === 9 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Running spatial buffer query against population centers, road networks, educational facilities, healthcare units, and critical utility corridors:
            </p>

            <ExposurePanel
              targetId={DEMO_INCIDENT_STEP7.id}
              targetName={DEMO_INCIDENT_STEP7.name}
              location={DEMO_INCIDENT_STEP7.location}
              severity="EXTREME"
              fireArea={DEMO_INCIDENT_STEP7.estimatedAreaHectares}
            />
          </div>
        )}

        {/* ── STEP 10: Generate Alert ── */}
        {currentStep === 10 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Dispatching standardized in-app emergency alert across all incident monitor channels:
            </p>

            <div className="rounded-xl border border-red-500 bg-red-950/40 p-6 shadow-2xl space-y-4 animate-pulse">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-mono font-bold text-red-400">
                  <Bell className="h-4 w-4 text-red-500" />
                  EMERGENCY SYSTEM BROADCAST DISPATCHED
                </span>
                <span className="rounded bg-red-500/20 text-red-300 font-mono text-xs px-2 py-0.5 border border-red-500 font-bold">
                  ACTIVE INCIDENT
                </span>
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-white">
                  CRITICAL WILDFIRE DETECTED — Sierra Ridge Breakout
                </h3>
                <p className="mt-1 text-xs text-red-200/90 leading-relaxed">
                  Active thermal breakout verified at 39.72° N, 120.88° W. Estimated burn footprint 680 hectares with 52 km/h NE wind vector driving propagation toward State Route 49. Immediate evacuation advisory enacted.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-950/80 border border-red-500/30">
                  <span className="text-[10px] text-slate-400 block">SEVERITY</span>
                  <span className="font-bold text-red-400">EXTREME RISK</span>
                </div>
                <div className="p-2 rounded bg-slate-950/80 border border-red-500/30">
                  <span className="text-[10px] text-slate-400 block">EXPOSED POP</span>
                  <span className="font-bold text-white">5,420</span>
                </div>
                <div className="p-2 rounded bg-slate-950/80 border border-red-500/30">
                  <span className="text-[10px] text-slate-400 block">STATUS</span>
                  <span className="font-bold text-amber-400">DISPATCHED</span>
                </div>
                <div className="p-2 rounded bg-slate-950/80 border border-red-500/30">
                  <span className="text-[10px] text-slate-400 block">CHANNEL</span>
                  <span className="font-bold text-cyan-400">IN-APP SIM</span>
                </div>
              </div>
            </div>

            {/* Wrap-up and Next Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>End-to-End Scenario Completed Deterministically</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleStartAutoRun}
                  className="rounded-lg bg-orange-600 hover:bg-orange-500 px-3 py-1.5 font-bold text-white transition-colors"
                >
                  Replay Scenario
                </button>
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 font-semibold text-white transition-colors"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
