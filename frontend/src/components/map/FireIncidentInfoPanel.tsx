"use client";

import React from "react";
import Link from "next/link";
import {
  Flame,
  MapPin,
  Clock,
  Radio,
  ShieldCheck,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  X,
  AlertOctagon,
  Percent,
  Compass,
} from "lucide-react";
import { GeospatialFireIncident } from "@/types/geospatial";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { cn } from "@/lib/utils";

export interface FireIncidentInfoPanelProps {
  incident: GeospatialFireIncident;
  onClose?: () => void;
}

export const FireIncidentInfoPanel: React.FC<FireIncidentInfoPanelProps> = ({
  incident,
  onClose,
}) => {
  const severityColors = {
    EXTREME: "text-red-400 bg-red-950/60 border-red-500/40",
    HIGH: "text-orange-400 bg-orange-950/60 border-orange-500/40",
    MODERATE: "text-amber-400 bg-amber-950/60 border-amber-500/40",
    LOW: "text-emerald-400 bg-emerald-950/60 border-emerald-500/40",
  };

  return (
    <div className="rounded-xl border border-red-500/30 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-xl space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800 font-bold">
              {incident.id}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-bold border",
                severityColors[incident.severity]
              )}
            >
              {incident.severity} SEVERITY
            </span>
          </div>
          <h3 className="text-base font-bold text-white flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-red-500" />
            {incident.name}
          </h3>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-850"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Primary Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-900/90 p-3 border border-slate-800">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
            Detection Confidence
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-extrabold font-mono text-cyan-400">
              {incident.detectionConfidence}%
            </span>
            <span className="text-[10px] text-slate-400">AI Verified</span>
          </div>
        </div>

        <div className="rounded-lg bg-slate-900/90 p-3 border border-slate-800">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
            Containment
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-extrabold font-mono text-amber-400">
              {incident.containmentPercentage}%
            </span>
            <span className="text-[10px] text-slate-400">perimeter</span>
          </div>
        </div>
      </div>

      {/* Incident Details */}
      <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800 space-y-2 text-xs">
        <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
          <span className="text-slate-400 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            Location:
          </span>
          <span className="font-semibold text-white truncate max-w-[200px]">
            {incident.location}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
          <span className="text-slate-400 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Detection Time:
          </span>
          <span className="font-mono text-slate-200">
            {incident.detectionTime}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
          <span className="text-slate-400 flex items-center gap-1">
            <Radio className="h-3.5 w-3.5 text-cyan-400" />
            Sensor Channel:
          </span>
          <span className="text-cyan-300 font-medium">
            {incident.detectedBy}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
          <span className="text-slate-400">Estimated Area:</span>
          <span className="font-mono font-bold text-white">
            {incident.estimatedAreaHectares.toLocaleString()} hectares
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-slate-400">Evacuation Status:</span>
          <span
            className={cn(
              "font-bold uppercase font-mono",
              incident.evacuationStatus === "Ordered"
                ? "text-red-400"
                : incident.evacuationStatus === "Warning"
                ? "text-amber-400"
                : "text-emerald-400"
            )}
          >
            {incident.evacuationStatus}
          </span>
        </div>
      </div>

      {/* Environmental Conditions at Fire Site */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          Fire-Site Atmospheric Conditions
        </span>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg bg-slate-900/80 p-2 border border-slate-800">
            <Thermometer className="h-3.5 w-3.5 text-red-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 block">Temp</span>
              <span className="font-bold font-mono text-white">
                {incident.environmentalConditions.temperature}°C
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-900/80 p-2 border border-slate-800">
            <Droplets className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 block">Humidity</span>
              <span className="font-bold font-mono text-white">
                {incident.environmentalConditions.humidity}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-900/80 p-2 border border-slate-800">
            <Wind className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 block">Wind</span>
              <span className="font-bold font-mono text-white">
                {incident.environmentalConditions.wind}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-900/80 p-2 border border-slate-800">
            <CloudRain className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[9px] text-slate-400 block">Precipitation</span>
              <span className="font-bold font-mono text-white">
                {incident.environmentalConditions.rainfall} mm
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Prototype Spread Simulation Link */}
      <Link
        href="/fire-spread"
        className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-600/30 to-red-600/30 border border-orange-500/40 p-2.5 text-xs font-semibold text-orange-200 hover:from-orange-600/40 hover:to-red-600/40 transition-all text-center"
      >
        <Flame className="h-4 w-4 text-orange-400" />
        <span>Open Potential Spread Simulation</span>
      </Link>
    </div>
  );
};
