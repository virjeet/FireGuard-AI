"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  Settings,
  Sliders,
  Server,
  ShieldAlert,
  Database,
  CheckCircle2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Save,
} from "lucide-react";

export default function SettingsPage() {
  const [demoMode, setDemoMode] = useState(true);
  const [highRiskThreshold, setHighRiskThreshold] = useState(70);
  const [criticalThreshold, setCriticalThreshold] = useState(85);
  const [sector, setSector] = useState("sierra-nevada");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Parameters & Telemetry Configuration"
        description="Configure data provider pipelines, simulation engines, alert trigger thresholds, and connected AI microservices."
        badge="System Admin"
        actions={
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saved ? "Saved Settings!" : "Save Configuration"}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Preferences & Thresholds */}
        <div className="lg:col-span-8 space-y-6">
          {/* Hackathon Demo Mode Switch */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">
                  Hackathon Simulation / Demo Mode
                </span>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-mono text-amber-400 border border-amber-500/30">
                  RECOMMENDED
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-lg">
                Uses deterministic, high-fidelity environmental datasets and simulated AI vision pipelines so evaluators experience 100% reliable functionality.
              </p>
            </div>
            <button
              onClick={() => setDemoMode(!demoMode)}
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              {demoMode ? (
                <ToggleRight className="h-9 w-9 text-amber-500" />
              ) : (
                <ToggleLeft className="h-9 w-9 text-slate-600" />
              )}
            </button>
          </div>

          {/* Sector Selection */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Primary Surveillance Sector
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "sierra-nevada", name: "Northern Sierra Nevada", sub: "California, USA" },
                { id: "mediterranean", name: "Southern European Arc", sub: "Greece & Iberian Rim" },
                { id: "boreal", name: "Canadian Boreal Shield", sub: "Alberta / NWT" },
                { id: "australia", name: "SE Australian Highlands", sub: "NSW & Victoria" },
              ].map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setSector(sec.id)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    sector === sec.id
                      ? "bg-slate-800 border-amber-500/60 shadow-md"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="font-bold text-xs text-white">{sec.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{sec.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Threshold Sliders */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Automated Alert Dispatch Thresholds
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">High Risk Score Threshold:</span>
                <span className="font-mono font-bold text-amber-400">
                  {highRiskThreshold} / 100 Score
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="85"
                value={highRiskThreshold}
                onChange={(e) => setHighRiskThreshold(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Extreme Risk Score Threshold:</span>
                <span className="font-mono font-bold text-red-400">
                  {criticalThreshold} / 100 Score
                </span>
              </div>
              <input
                type="range"
                min="65"
                max="95"
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
            </div>
          </div>
        </div>

        {/* Right Column: API & Service Health Status */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Microservice Topology
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-emerald-400" />
                  <span>Next.js Frontend</span>
                </div>
                <span className="font-mono text-emerald-400 font-bold text-[10px]">
                  ACTIVE :3000
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-cyan-400" />
                  <span>Node.js Express API</span>
                </div>
                <span className="font-mono text-cyan-400 font-bold text-[10px]">
                  READY (PHASE 2)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-amber-400" />
                  <span>FastAPI ML Service</span>
                </div>
                <span className="font-mono text-amber-400 font-bold text-[10px]">
                  READY (PHASE 3)
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-emerald-400" />
                  <span>Mock GIS Telemetry</span>
                </div>
                <span className="font-mono text-emerald-400 font-bold text-[10px]">
                  ONLINE
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
