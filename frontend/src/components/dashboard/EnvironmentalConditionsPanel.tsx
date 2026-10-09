"use client";

import React from "react";
import {
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  Waves,
  Leaf,
  SunMedium,
  Database,
  Info,
} from "lucide-react";
import { RiskCard } from "@/components/ui/RiskCard";
import { EnvironmentalCard } from "@/components/ui/EnvironmentalCard";
import { EnvironmentalConditions } from "@/types";

export interface EnvironmentalConditionsPanelProps {
  environment: EnvironmentalConditions;
  currentRiskScore: number;
}

export const EnvironmentalConditionsPanel: React.FC<
  EnvironmentalConditionsPanelProps
> = ({ environment, currentRiskScore }) => {
  const isDemo = environment.isDemo ?? true;
  const droughtVal = environment.droughtIndex ?? environment.droughtCode ?? 520;
  const ndviVal = environment.ndvi ?? environment.ndviVegetationIndex ?? 0.28;
  const soilMoistureVal = environment.soilMoisture ?? 7.2;

  // Drought status level
  const droughtStatus =
    droughtVal > 600
      ? { level: "critical" as const, text: "EXTREME DROUGHT" }
      : droughtVal > 400
      ? { level: "warning" as const, text: "SEVERE DEFICIT" }
      : { level: "optimal" as const, text: "MODERATE" };

  // Soil moisture status level
  const soilStatus =
    soilMoistureVal < 10
      ? { level: "critical" as const, text: "CRITICAL DRY" }
      : soilMoistureVal < 20
      ? { level: "warning" as const, text: "LOW MOISTURE" }
      : { level: "optimal" as const, text: "ADEQUATE" };

  // NDVI status level (vegetation health / dryness)
  const ndviStatus =
    ndviVal < 0.25
      ? { level: "critical" as const, text: "DESICCATED BRUSH" }
      : ndviVal < 0.4
      ? { level: "warning" as const, text: "SENESCENT FUEL" }
      : { level: "optimal" as const, text: "VIGOROUS GREEN" };

  return (
    <div className="flex flex-col gap-4">
      {/* Provider Status Banner: Clearly states DEMO DATA */}
      {isDemo && (
        <div className="flex items-center justify-between rounded-lg bg-amber-950/40 border border-amber-500/40 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-bold uppercase tracking-wider text-amber-300">
              DEMO DATA
            </span>
            <span className="hidden sm:inline text-slate-400 text-[11px]">
              • Provider: {environment.provider || "MockEnvironmentalDataProvider"}
            </span>
          </div>
          <span className="text-[10px] font-mono text-amber-400/90 bg-amber-900/50 px-2 py-0.5 rounded border border-amber-500/30">
            SIMULATED
          </span>
        </div>
      )}

      {/* Current Risk Card */}
      <RiskCard
        score={currentRiskScore}
        regionName={environment.locationName || "Sierra Nevada Sector B"}
        subTitle="Estimated Susceptibility Score"
        caveat="Prototype model: estimated risk based on weather & fuel telemetry"
      />

      {/* Environmental Parameters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        {/* 1. Ambient Temperature */}
        <EnvironmentalCard
          title="Ambient Temperature"
          value={environment.temperature}
          unit="°C"
          icon={Thermometer}
          statusLevel={environment.temperature > 32 ? "critical" : "warning"}
          statusText={environment.temperature > 32 ? "HEAT ADVISORY" : "ELEVATED"}
          detail="Surface air at 2m reference height"
        />

        {/* 2. Relative Humidity */}
        <EnvironmentalCard
          title="Relative Humidity"
          value={environment.humidity}
          unit="%"
          icon={Droplets}
          statusLevel={environment.humidity < 15 ? "critical" : "warning"}
          statusText={environment.humidity < 15 ? "CRITICAL DRY" : "LOW MOISTURE"}
          detail="Vapor pressure deficit trigger"
        />

        {/* 3. Surface Wind Speed */}
        <EnvironmentalCard
          title="Surface Wind Speed"
          value={environment.windSpeed}
          unit="km/h"
          icon={Wind}
          statusLevel={environment.windSpeed > 35 ? "critical" : "warning"}
          statusText={environment.windSpeed > 35 ? "GALE GUSTS" : "MODERATE"}
          detail={`Bearing: ${environment.windDirection}`}
        />

        {/* 4. Precipitation (24h) */}
        <EnvironmentalCard
          title="Precipitation (24h)"
          value={environment.rainfall}
          unit="mm"
          icon={CloudRain}
          statusLevel={environment.rainfall === 0 ? "critical" : "optimal"}
          statusText={environment.rainfall === 0 ? "ZERO RAINFALL" : "ACCUMULATED"}
          detail="Accumulated 24-hour precip"
        />

        {/* 5. Soil Moisture */}
        <EnvironmentalCard
          title="Soil Moisture"
          value={soilMoistureVal}
          unit="%"
          icon={Waves}
          statusLevel={soilStatus.level}
          statusText={soilStatus.text}
          detail="Top 10cm volumetric water content"
        />

        {/* 6. NDVI Vegetation Index */}
        <EnvironmentalCard
          title="NDVI Vegetation Index"
          value={ndviVal}
          unit="index"
          icon={Leaf}
          statusLevel={ndviStatus.level}
          statusText={ndviStatus.text}
          detail="Canopy moisture & fuel cure ratio"
        />

        {/* 7. Drought Index */}
        <EnvironmentalCard
          title="Drought Index"
          value={droughtVal}
          unit="/ 800"
          icon={SunMedium}
          statusLevel={droughtStatus.level}
          statusText={droughtStatus.text}
          detail="Canadian FWI Drought Code index"
        />
      </div>

      {/* Provider architecture footnote */}
      <div className="flex items-center gap-2 rounded-lg bg-slate-900/60 border border-slate-800 p-2.5 text-[11px] text-slate-400">
        <Info className="h-4 w-4 text-cyan-400 shrink-0" />
        <span>
          Pluggable abstraction layer: Active provider is{" "}
          <strong className="text-slate-300">
            {environment.provider || "MockEnvironmentalDataProvider"}
          </strong>
          . Swappable with live Weather API or NASA satellite feeds.
        </span>
      </div>
    </div>
  );
};
