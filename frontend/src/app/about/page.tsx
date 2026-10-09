"use client";

import React from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Flame,
  ShieldAlert,
  Sparkles,
  AlertTriangle,
  Brain,
  Layers,
  Database,
  Cpu,
  Compass,
  ArrowRight,
  ShieldCheck,
  Radio,
  Clock,
  Eye,
  GitBranch,
  Workflow,
  Lock,
  Globe2,
} from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="space-y-8 max-w-6xl pb-12">
      {/* ── HEADER ── */}
      <PageHeader
        title="About FireGuard AI"
        description="Engineering an intelligent wildfire susceptibility modeling, computer vision detection, and disaster decision support platform for climate resilience."
        badge="AI for Climate Resilience"
      />

      {/* ── MISSION HERO CARD ── */}
      <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-950/60 via-slate-950 to-slate-950 p-6 md:p-8 shadow-2xl backdrop-blur-xl">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />
            <span className="font-mono text-xs font-extrabold uppercase tracking-widest text-red-400">
              CLIMATE INTELLIGENCE &amp; EMERGENCY DECISION SUPPORT
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Bridging Atmospheric Telemetry, Artificial Intelligence &amp; Wildfire Response
          </h2>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-4xl">
            FireGuard AI is designed as a specialized Decision Support System (DSS) engineered to empower forestry management personnel, disaster coordinators, and local authorities with early situational awareness. By fusing meteorological observations, fuel dryness indices, satellite thermal radiometry, and spatial exposure mapping, the platform provides rapid situational understanding before fires expand beyond containment.
          </p>
        </div>
        <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-orange-600/10 blur-3xl pointer-events-none" />
      </div>

      {/* ── 1. PROBLEM ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
            <Flame className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            1. The Problem
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-red-400 font-mono font-bold">01.</span>
              Compounding Megadroughts
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Global climate change has significantly lengthened the fire season, creating prolonged vapor pressure deficits that desiccate forest canopies and forest floor litter beds into explosive fuels.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-orange-400 font-mono font-bold">02.</span>
              The Detection &amp; Reporting Lag
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Conventional wildfire discovery often depends on 911 caller reports or intermittent aerial passes, introducing critical minutes or hours of delay between initial ignition and operational dispatch.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-amber-400 font-mono font-bold">03.</span>
              Data Fragmentation
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Incident commanders frequently struggle with fragmented data: weather forecasts in one portal, satellite heatmaps in another, and civil infrastructure records in siloed GIS databases.
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. SOLUTION ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            2. The Solution
          </h3>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          FireGuard AI synthesizes real-time sensor streams and computer vision into an integrated, end-to-end tactical cockpit:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-emerald-400 uppercase">Step A: Ingestion</div>
            <h4 className="text-sm font-bold text-white">Atmospheric Telemetry</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Continuous monitoring of temperature, relative humidity, wind velocity vectors, precipitation deficit, and drought indices.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-cyan-400 uppercase">Step B: Predictive AI</div>
            <h4 className="text-sm font-bold text-white">Susceptibility Risk Score</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated scoring of geographical sectors into standardized Risk Categories (LOW to EXTREME) with explainable feature contributions.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-400 uppercase">Step C: Vision CV</div>
            <h4 className="text-sm font-bold text-white">Potential Fire Detection</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Optical and thermal computer vision algorithms analyzing aerial and satellite imagery to flag heat signatures and smoke plumes.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-rose-400 uppercase">Step D: Tactical Action</div>
            <h4 className="text-sm font-bold text-white">Exposure &amp; Alerting</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Immediate spatial calculation of exposed populations, roads, schools, and hospitals, triggering standardized emergency alert channels.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. ARTIFICIAL INTELLIGENCE ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Brain className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            3. Artificial Intelligence Methodology
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-cyan-400 uppercase">MODEL 01</span>
              <span className="rounded bg-cyan-950 px-2 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-800 font-bold">
                GRADIENT BOOSTED SUSCEPTIBILITY
              </span>
            </div>
            <h4 className="text-base font-bold text-white">Multi-Factor Risk Prediction</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Calculates a deterministic <strong>Risk Score</strong> (0–100) and assigns an authoritative <strong>Risk Category</strong> (LOW, MODERATE, HIGH, VERY HIGH, EXTREME). Features include:
            </p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside font-mono">
              <li>Ambient Temperature &amp; Dew Point Depression</li>
              <li>Relative Humidity &amp; Vapor Pressure Deficit (VPD)</li>
              <li>10m Wind Speed &amp; Gust Multipliers</li>
              <li>Canadian FWI Drought Code (DC) &amp; Fine Fuel Moisture (FFMC)</li>
              <li>Normalized Difference Vegetation Index (NDVI) Canopy Curing</li>
              <li>Topographic Slope Angle &amp; Aspect Solar Radiation</li>
            </ul>
            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              <strong className="text-cyan-300">Explainability (XAI):</strong> Generates feature attribution weights (e.g., +34% VPD contribution) so analysts understand why a sector received an elevated rating.
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-red-400 uppercase">MODEL 02</span>
              <span className="rounded bg-red-950 px-2 py-0.5 font-mono text-[10px] text-red-300 border border-red-800 font-bold">
                YOLOv8 MULTISPECTRAL DETECTOR
              </span>
            </div>
            <h4 className="text-base font-bold text-white">Potential Fire Computer Vision</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Detects optical flame crowns and early pyro-cumulus smoke plumes across drone feeds and satellite rasters, outputting:
            </p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside font-mono">
              <li>Verified Bounding Box coordinates ([x1, y1, x2, y2])</li>
              <li>Detection Confidence rating (0.0% to 100.0%)</li>
              <li>Classification labels: Potential Fire Front, Dense Smoke Plume</li>
              <li>Severity level assessment based on heat intensity</li>
            </ul>
            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              <strong className="text-red-300">Human-In-The-Loop:</strong> All computer vision outputs are classified as "Potential Fire" until an operator verifies the incident dossier.
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. DATA ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Database className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            4. Data Pipeline &amp; Telemetry Sources
          </h3>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          FireGuard AI is architected around pluggable data providers. In production, the system is designed to consume from recognized scientific sources:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-sky-400 font-bold block uppercase">Atmospheric Feeds</span>
            <h4 className="text-sm font-bold text-white">Open-Meteo &amp; NOAA GFS</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hourly surface meteorological observations, high-resolution wind vectors at 10m height, and relative humidity.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-orange-400 font-bold block uppercase">Thermal Satellite</span>
            <h4 className="text-sm font-bold text-white">NASA FIRMS (MODIS / VIIRS)</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Active fire thermal anomaly data captured from Suomi-NPP, NOAA-20, and Terra/Aqua sun-synchronous satellite orbits.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-emerald-400 font-bold block uppercase">Canopy &amp; Fuel</span>
            <h4 className="text-sm font-bold text-white">Copernicus Sentinel-2 MSI</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Multispectral imagery utilized for calculating Normalized Difference Vegetation Index (NDVI) and fuel moisture dynamics.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-amber-400 font-bold block uppercase">GIS Geography</span>
            <h4 className="text-sm font-bold text-white">OpenStreetMap (OSM)</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Vector road networks, terrain contours, water barriers, and administrative boundaries for geospatial map layers.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-purple-400 font-bold block uppercase">Exposure Geodata</span>
            <h4 className="text-sm font-bold text-white">US Census &amp; Infrastructure</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Locational coordinates for public schools, medical hospitals, major transit corridors, and high-voltage transmission lines.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
            <span className="font-mono text-[10px] text-slate-400 font-bold block uppercase">Hackathon Environment</span>
            <h4 className="text-sm font-bold text-white">Deterministic In-Memory Store</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Guarantees deterministic, reproducible demonstration datasets for offline evaluation without dependency on external rate limits.
            </p>
          </div>
        </div>
      </section>

      {/* ── 5. ARCHITECTURE ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Cpu className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            5. System Architecture
          </h3>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <h4 className="text-sm font-bold text-white">Full-Stack Technology Topology</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-amber-400 font-bold">FRONTEND LAYER</div>
              <div className="text-white font-semibold">Next.js 16 (Turbopack)</div>
              <div className="text-slate-400 text-[11px]">
                React 19, TypeScript, Tailwind CSS v4, Lucide Icons
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-cyan-400 font-bold">GEOSPATIAL GIS</div>
              <div className="text-white font-semibold">Leaflet + react-leaflet</div>
              <div className="text-slate-400 text-[11px]">
                Multi-layer vector polygons, custom SVG markers, dynamic SSR bypass
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-emerald-400 font-bold">BACKEND API</div>
              <div className="text-white font-semibold">Express.js (ESM)</div>
              <div className="text-slate-400 text-[11px]">
                REST endpoints for risk scoring, incident workflow, alerts, exposure
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-purple-400 font-bold">DATA PERSISTENCE</div>
              <div className="text-white font-semibold">MongoDB Atlas + Mongoose</div>
              <div className="text-slate-400 text-[11px]">
                Collections for Incidents, Alerts, Risk Assessments, Telemetry
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed pt-2">
            The platform is engineered with clean separation of concerns. If the MongoDB connection is unavailable, services automatically fail over to an in-memory mock store to ensure 100% platform availability.
          </p>
        </div>
      </section>

      {/* ── 6. LIMITATIONS ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            6. Scientific &amp; Operational Limitations
          </h3>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-5 space-y-3">
          <p className="text-xs text-rose-200/90 leading-relaxed">
            In compliance with responsible AI principles, the boundaries and limitations of this demonstration platform are explicitly stated:
          </p>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside">
            <li>
              <strong className="text-white">Prototype Nature:</strong> FireGuard AI is an academic proof-of-concept for the hackathon. It is not an operational emergency management dispatch engine.
            </li>
            <li>
              <strong className="text-white">No Physical Fire Spread Simulation:</strong> The fire spread zones in Phase 15 represent directional uncertainty heuristics, not computationally intensive computational fluid dynamics (CFD) physics models.
            </li>
            <li>
              <strong className="text-white">Telemetry Resolution:</strong> Surface meteorological readings from coarse satellite or macro-station grids do not capture micro-canyon thermal inversions or turbulence.
            </li>
            <li>
              <strong className="text-white">Mandatory Human Verification:</strong> All computer vision detections require human review before tactical status changes or alert broadcast.
            </li>
            <li>
              <strong className="text-white">No Official EAS/WEA Connectivity:</strong> Alerts generated inside FireGuard AI are strictly in-app simulations and do not connect to official civil protection networks (e.g., FEMA WEA, Alert California).
            </li>
          </ul>
        </div>
      </section>

      {/* ── 7. FUTURE SCOPE ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Compass className="h-4 w-4" />
          </div>
          <h3 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
            7. Future Scope &amp; Development Roadmap
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-indigo-400 uppercase">Phase 19+ Roadmap</div>
            <h4 className="text-sm font-bold text-white">Autonomous Drone Swarm Integration</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dispatch autonomous edge AI drones equipped with dual LWIR thermal and RGB sensors to verify early smoke columns within 5 minutes of high-risk scoring.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-indigo-400 uppercase">Physics Modeling</div>
            <h4 className="text-sm font-bold text-white">Coupled WRF-SFIRE Integration</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Integrate coupled atmospheric fire-spread physics models that account for spot fire embers, convective column collapse, and local pyro-convective weather.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-indigo-400 uppercase">Interoperability</div>
            <h4 className="text-sm font-bold text-white">ICS-209 Command Ingestion</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Provide bidirectional standardized API synchronization with multi-agency incident reporting systems (NIFC IRWIN, ICS-209 incident dossiers).
            </p>
          </div>
        </div>
      </section>

      {/* ── FOOTER CALL TO ACTION ── */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-white">Experience the Platform in Action</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Launch the deterministic 10-step hackathon scenario or explore the live operational cockpit.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/demo"
            className="rounded-lg bg-orange-600 hover:bg-orange-500 px-4 py-2 text-xs font-bold text-white transition-colors flex items-center gap-2"
          >
            <span>Run Demo Scenario</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors"
          >
            Open Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
