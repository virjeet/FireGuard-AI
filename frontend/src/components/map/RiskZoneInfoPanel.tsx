"use client";

import React from "react";
import {
  ShieldAlert,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Leaf,
  Users,
  Layers,
  X,
  AlertTriangle,
} from "lucide-react";
import { GeospatialRiskZone } from "@/types/geospatial";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { cn } from "@/lib/utils";

export interface RiskZoneInfoPanelProps {
  zone: GeospatialRiskZone;
  onClose?: () => void;
}

export const RiskZoneInfoPanel: React.FC<RiskZoneInfoPanelProps> = ({
  zone,
  onClose,
}) => {
  const categoryColors = {
    EXTREME: "text-red-400 border-red-500/40 bg-red-950/40",
    HIGH: "text-orange-400 border-orange-500/40 bg-orange-950/40",
    MODERATE: "text-yellow-400 border-yellow-500/40 bg-yellow-950/40",
    LOW: "text-emerald-400 border-emerald-500/40 bg-emerald-950/40",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-xl space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <span className="font-mono text-[10px] text-slate-400">
              {zone.id} • RISK SUSCEPTIBILITY ZONE
            </span>
          </div>
          <h3 className="text-base font-bold text-white">{zone.name}</h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <RiskBadge level={zone.riskCategory} score={zone.riskScore} size="md" />
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-850"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Stats: Risk Score & Category */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-900/90 p-3 border border-slate-800/80">
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
            Risk Score
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-extrabold font-mono text-white">
              {zone.riskScore}
            </span>
            <span className="text-xs text-slate-400 font-mono">/ 100</span>
          </div>
        </div>

        <div className={cn("rounded-lg p-3 border", categoryColors[zone.riskCategory])}>
          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
            Risk Category
          </span>
          <span className="text-xl font-bold font-mono mt-1 block">
            {zone.riskCategory}
          </span>
        </div>
      </div>

      {/* Environmental Conditions Grid (Temperature, Humidity, Wind, Rainfall) */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          Environmental Conditions
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
            <Thermometer className="h-4 w-4 text-red-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 block">Temperature</span>
              <span className="text-xs font-bold font-mono text-white">
                {zone.temperature}°C
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
            <Droplets className="h-4 w-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 block">Relative Humidity</span>
              <span className="text-xs font-bold font-mono text-white">
                {zone.humidity}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
            <Wind className="h-4 w-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 block">Surface Wind</span>
              <span className="text-xs font-bold font-mono text-white">
                {zone.wind}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
            <CloudRain className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 block">Precipitation (24h)</span>
              <span className="text-xs font-bold font-mono text-white">
                {zone.rainfall} mm
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Vegetation Condition & Fuel Load */}
      <div className="rounded-lg bg-slate-900/90 p-3 border border-slate-800 space-y-2 text-xs">
        <div className="flex items-start gap-2">
          <Leaf className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Vegetation Condition
            </span>
            <span className="text-slate-200 font-medium">
              {zone.vegetationCondition}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
          <span className="text-slate-400">Fuel Bed Type:</span>
          <span className="text-slate-200 font-semibold">{zone.fuelType}</span>
        </div>

        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Estimated Population Exposed:</span>
          <span className="font-mono font-bold text-amber-400">
            {zone.populationExposed.toLocaleString()} residents
          </span>
        </div>
      </div>

      {/* Scientific caveat */}
      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800/80">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <span>Estimated susceptibility model based on weather & raster indices.</span>
      </div>
    </div>
  );
};
