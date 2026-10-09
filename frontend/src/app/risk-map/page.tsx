"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { GeospatialRiskMap } from "@/components/map/GeospatialRiskMap";
import { RiskZoneInfoPanel } from "@/components/map/RiskZoneInfoPanel";
import { FireIncidentInfoPanel } from "@/components/map/FireIncidentInfoPanel";
import {
  MAP_SECTORS,
  MOCK_GEOSPATIAL_ZONES,
  MOCK_GEOSPATIAL_INCIDENTS,
} from "@/lib/mock-geospatial-data";
import {
  GeospatialRiskZone,
  GeospatialFireIncident,
  MapSectorPreset,
} from "@/types/geospatial";
import {
  Flame,
  ShieldAlert,
  Compass,
  Layers,
  MapPin,
  Sparkles,
  Info,
  CheckCircle2,
} from "lucide-react";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { ExposurePanel } from "@/components/ui/ExposurePanel";

export default function RiskMapPage() {
  const [activeSector, setActiveSector] = useState<MapSectorPreset>(
    MAP_SECTORS[0]
  );
  const [selectedZone, setSelectedZone] = useState<GeospatialRiskZone | null>(
    MOCK_GEOSPATIAL_ZONES[0]
  );
  const [selectedIncident, setSelectedIncident] =
    useState<GeospatialFireIncident | null>(null);
  const [mapDetailTab, setMapDetailTab] = useState<"telemetry" | "exposure">("telemetry");

  // Filter zones and incidents by active sector
  const filteredZones = MOCK_GEOSPATIAL_ZONES.filter(
    (z) => z.sector === activeSector.id
  );
  const filteredIncidents = MOCK_GEOSPATIAL_INCIDENTS.filter(
    (inc) => !inc.sector || inc.sector === activeSector.id
  );

  const handleSelectZone = (zone: GeospatialRiskZone) => {
    setSelectedZone(zone);
    setSelectedIncident(null);
  };

  const handleSelectIncident = (incident: GeospatialFireIncident) => {
    setSelectedIncident(incident);
    setSelectedZone(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interactive Geospatial Risk & Fire Detection Map"
        description="Exploration of wildfire susceptibility zones, satellite thermal anomalies, and real-time environmental telemetry using OpenStreetMap."
        badge="OpenStreetMap Multi-Layer GIS"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {MAP_SECTORS.map((sector) => (
              <button
                key={sector.id}
                onClick={() => {
                  setActiveSector(sector);
                  // Default selection when sector changes
                  const match = MOCK_GEOSPATIAL_ZONES.find(
                    (z) => z.sector === sector.id
                  );
                  if (match) setSelectedZone(match);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeSector.id === sector.id
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {sector.name}
              </button>
            ))}
          </div>
        }
      />

      {/* Main Grid: Map on Left (8 cols) and Info Panel on Right (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Map Container */}
        <div className="xl:col-span-8 flex flex-col gap-4">
          <GeospatialRiskMap
            height="650px"
            zones={filteredZones}
            incidents={filteredIncidents}
            selectedZone={selectedZone}
            selectedIncident={selectedIncident}
            onSelectZone={handleSelectZone}
            onSelectIncident={handleSelectIncident}
            activeSector={activeSector}
            onSectorChange={setActiveSector}
          />

          {/* Quick-select cards below map for accessibility */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                Active Sector Entities (Click to Focus)
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {filteredZones.length} Zones • {filteredIncidents.length} Hotspots
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              {filteredZones.map((zone) => (
                <button
                  key={zone.id}
                  onClick={() => handleSelectZone(zone)}
                  className={`rounded-lg p-2.5 border text-left transition-all text-xs ${
                    selectedZone?.id === zone.id
                      ? "bg-slate-800 border-amber-500/60 shadow-md"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-slate-400 truncate">
                      {zone.id}
                    </span>
                    <RiskBadge level={zone.riskCategory} size="sm" />
                  </div>
                  <div className="mt-1 font-bold text-white truncate">
                    {zone.name}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {zone.temperature}°C • {zone.wind}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Details Panel: Shows RiskZoneInfoPanel or FireIncidentInfoPanel or ExposurePanel */}
        <div className="xl:col-span-4 space-y-4">
          {(selectedZone || selectedIncident) && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-900/80 p-1.5 border border-slate-800">
              <button
                onClick={() => setMapDetailTab("telemetry")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  mapDetailTab === "telemetry"
                    ? "bg-slate-800 text-white shadow-sm border border-slate-700"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Telemetry Details</span>
              </button>
              <button
                onClick={() => setMapDetailTab("exposure")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  mapDetailTab === "exposure"
                    ? "bg-amber-500/20 text-amber-300 shadow-sm border border-amber-500/40"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                <span>Exposure Analysis</span>
              </button>
            </div>
          )}

          {mapDetailTab === "exposure" && (selectedZone || selectedIncident) ? (
            <ExposurePanel
              targetId={selectedIncident?.id || selectedZone?.id || "ZONE-1"}
              targetName={selectedIncident?.name || selectedZone?.name || "Active Sector"}
              location={selectedIncident?.location || selectedZone?.name || "Mountain Sector"}
              severity={selectedIncident?.severity || selectedZone?.riskCategory || "HIGH"}
              fireArea={
                selectedIncident?.estimatedAreaHectares ||
                (selectedZone ? Math.round(selectedZone.populationExposed / 15) : 500)
              }
            />
          ) : (
            <>
              {selectedZone && (
                <RiskZoneInfoPanel
                  zone={selectedZone}
                  onClose={() => setSelectedZone(null)}
                />
              )}

              {selectedIncident && (
                <FireIncidentInfoPanel
                  incident={selectedIncident}
                  onClose={() => setSelectedIncident(null)}
                />
              )}
            </>
          )}

          {!selectedZone && !selectedIncident && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center space-y-3">
              <Compass className="h-10 w-10 text-slate-500 mx-auto" />
              <h4 className="text-sm font-semibold text-white">
                No Entity Selected
              </h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Click on any circular Risk Zone or pulsing Fire Marker on the map to inspect live environmental conditions and AI telemetry.
              </p>
            </div>
          )}

          {/* Quick List of Active Fires in Sector */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-red-500" />
              Detected Fires Feed ({filteredIncidents.length})
            </h4>
            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {filteredIncidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => handleSelectIncident(inc)}
                  className={`cursor-pointer rounded-lg p-2.5 border transition-all text-xs flex items-center justify-between ${
                    selectedIncident?.id === inc.id
                      ? "bg-slate-800 border-red-500/60 shadow"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="font-bold text-white truncate max-w-[170px] flex items-center gap-1">
                      <span>🔥</span>
                      <span>{inc.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {inc.location}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-cyan-400 font-bold">
                      {inc.detectionConfidence}%
                    </span>
                    <div className="text-[10px] text-slate-400">
                      {inc.detectionTime}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
