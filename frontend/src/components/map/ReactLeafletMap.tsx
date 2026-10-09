"use client";

import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  GeospatialRiskZone,
  GeospatialFireIncident,
  MapRiskLevel,
  MapSectorPreset,
} from "@/types/geospatial";
import { MAP_SECTORS } from "@/lib/mock-geospatial-data";
import {
  Flame,
  ShieldAlert,
  Layers,
  Wind,
  Maximize2,
  Compass,
  Eye,
  Crosshair,
  MapPin,
  Clock,
  Radio,
  Thermometer,
  Droplets,
  CloudRain,
  Leaf,
} from "lucide-react";

// Subcomponent to smoothly animate map viewport
function MapViewController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

export interface ReactLeafletMapProps {
  height?: string;
  zones: GeospatialRiskZone[];
  incidents: GeospatialFireIncident[];
  selectedZone: GeospatialRiskZone | null;
  selectedIncident: GeospatialFireIncident | null;
  onSelectZone: (zone: GeospatialRiskZone) => void;
  onSelectIncident: (incident: GeospatialFireIncident) => void;
  activeSector: MapSectorPreset;
  onSectorChange: (sector: MapSectorPreset) => void;
}

export const ReactLeafletMap: React.FC<ReactLeafletMapProps> = ({
  height = "640px",
  zones,
  incidents,
  selectedZone,
  selectedIncident,
  onSelectZone,
  onSelectIncident,
  activeSector,
  onSectorChange,
}) => {
  const [showZones, setShowZones] = useState(true);
  const [showFires, setShowFires] = useState(true);
  const [tileMode, setTileMode] = useState<"osm" | "dark">("osm");

  // Create custom pulsing icon for fire incidents
  const createFireIcon = (incident: GeospatialFireIncident) => {
    const isExtreme = incident.severity === "EXTREME";
    const isHigh = incident.severity === "HIGH";
    const isLow = incident.severity === "LOW";

    const color = isLow
      ? "#10b981"
      : isExtreme
      ? "#ef4444"
      : isHigh
      ? "#f97316"
      : "#eab308";

    const html = `
      <div class="relative flex items-center justify-center cursor-pointer group">
        ${
          incident.status === "Active"
            ? `<div style="background-color: ${color};" class="absolute h-9 w-9 rounded-full opacity-40 animate-ping"></div>`
            : ""
        }
        <div style="background-color: ${color}; box-shadow: 0 0 14px ${color};" class="relative flex h-7 w-7 items-center justify-center rounded-full text-white text-xs border-2 border-white/90 font-bold transition-transform group-hover:scale-125">
          🔥
        </div>
      </div>
    `;

    return L.divIcon({
      html,
      className: "custom-leaflet-fire-marker",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    });
  };

  const getRiskColor = (level: MapRiskLevel): string => {
    switch (level) {
      case "EXTREME":
        return "#ef4444";
      case "HIGH":
        return "#f97316";
      case "MODERATE":
        return "#eab308";
      case "LOW":
        return "#10b981";
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Top Map Control HUD: Sector Selection & Layer Filters */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-wrap items-center gap-2 max-w-[90%]">
        {/* Sector dropdown / buttons */}
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-950/90 p-1.5 border border-slate-800 backdrop-blur-md">
          <Compass className="h-4 w-4 text-cyan-400 ml-1" />
          <span className="text-[11px] font-bold text-slate-300 mr-1">
            Sector:
          </span>
          <select
            value={activeSector.id}
            onChange={(e) => {
              const sec = MAP_SECTORS.find((s) => s.id === e.target.value);
              if (sec) onSectorChange(sec);
            }}
            aria-label="Surveillance Sector"
            className="rounded bg-slate-900 px-2 py-1 text-xs font-semibold text-amber-400 border border-slate-700 focus:outline-none cursor-pointer"
          >
            {MAP_SECTORS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.region})
              </option>
            ))}
          </select>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-950/90 p-1 border border-slate-800 backdrop-blur-md">
          <button
            onClick={() => setShowFires(!showFires)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold transition-all ${
              showFires
                ? "bg-red-600/30 text-red-300 border border-red-500/50"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Flame className="h-3.5 w-3.5 text-red-500" />
            <span>Fires ({incidents.length})</span>
          </button>

          <button
            onClick={() => setShowZones(!showZones)}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold transition-all ${
              showZones
                ? "bg-amber-600/30 text-amber-300 border border-amber-500/50"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            <span>Risk Zones ({zones.length})</span>
          </button>
        </div>

        {/* OpenStreetMap Tile Switcher */}
        <div className="flex items-center rounded-lg bg-slate-950/90 p-1 border border-slate-800 backdrop-blur-md">
          <button
            onClick={() => setTileMode("osm")}
            className={`rounded px-2 py-1 text-xs font-semibold transition-all ${
              tileMode === "osm"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            OSM Standard
          </button>
          <button
            onClick={() => setTileMode("dark")}
            className={`rounded px-2 py-1 text-xs font-semibold transition-all ${
              tileMode === "dark"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                : "text-slate-400 hover:text-white"
            }`}
          >
            OSM Tactical Dark
          </button>
        </div>
      </div>

      {/* React Leaflet Map Container */}
      <MapContainer
        center={activeSector.center}
        zoom={activeSector.zoom}
        style={{ height, width: "100%" }}
        className="z-0"
        zoomControl={false}
      >
        <MapViewController
          center={activeSector.center}
          zoom={activeSector.zoom}
        />

        {/* Base Map Tiles (OpenStreetMap) */}
        {tileMode === "osm" ? (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            maxZoom={19}
          />
        ) : (
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO'
            maxZoom={19}
          />
        )}

        {/* 1. Risk Zones Render */}
        {showZones &&
          zones.map((zone) => {
            const color = getRiskColor(zone.riskCategory);
            const isSelected = selectedZone?.id === zone.id;

            return (
              <Circle
                key={zone.id}
                center={zone.center}
                radius={zone.radiusKm * 1000}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: isSelected ? 0.35 : 0.2,
                  weight: isSelected ? 3 : 1.5,
                  dashArray: "6, 6",
                }}
                eventHandlers={{
                  click: () => onSelectZone(zone),
                }}
              >
                {/* Click popup showing required parameters */}
                <Popup className="custom-risk-popup">
                  <div className="p-2 space-y-2 min-w-[220px] text-slate-100">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-700">
                      <span className="font-mono text-[10px] text-amber-400 uppercase font-bold">
                        {zone.id}
                      </span>
                      <span
                        style={{ color }}
                        className="font-mono text-[10px] font-extrabold uppercase px-1 rounded bg-slate-900"
                      >
                        {zone.riskCategory} RISK
                      </span>
                    </div>

                    <div className="text-sm font-bold text-white">
                      {zone.name}
                    </div>

                    <div className="flex items-baseline gap-1 text-xs">
                      <span className="text-slate-400">Risk Score:</span>
                      <span
                        style={{ color }}
                        className="font-mono font-extrabold text-sm"
                      >
                        {zone.riskScore} / 100
                      </span>
                    </div>

                    <div className="space-y-1 text-xs pt-1 border-t border-slate-800">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Temperature:</span>
                        <strong className="text-slate-200 font-mono">
                          {zone.temperature}°C
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Humidity:</span>
                        <strong className="text-slate-200 font-mono">
                          {zone.humidity}%
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Surface Wind:</span>
                        <strong className="text-slate-200 font-mono">
                          {zone.wind}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Rainfall (24h):</span>
                        <strong className="text-slate-200 font-mono">
                          {zone.rainfall} mm
                        </strong>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] text-amber-300 border-t border-slate-800">
                      <span className="text-slate-400 block text-[9px] uppercase">
                        Vegetation Condition:
                      </span>
                      {zone.vegetationCondition}
                    </div>
                  </div>
                </Popup>
              </Circle>
            );
          })}

        {/* 2. Fire Markers Render */}
        {showFires &&
          incidents.map((inc) => {
            return (
              <Marker
                key={inc.id}
                position={inc.coordinates}
                icon={createFireIcon(inc)}
                eventHandlers={{
                  click: () => onSelectIncident(inc),
                }}
              >
                {/* Click popup showing required parameters */}
                <Popup className="custom-fire-popup">
                  <div className="p-2 space-y-2 min-w-[240px] text-slate-100">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-700">
                      <span className="font-mono text-[10px] text-red-400 font-bold">
                        {inc.id}
                      </span>
                      <span className="font-mono text-[10px] text-cyan-400 bg-slate-900 px-1 rounded">
                        {inc.detectionConfidence}% CONFIDENCE
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-1">
                        <span>🔥</span>
                        <span>{inc.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {inc.location}
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs py-1 border-y border-slate-800">
                      <span className="text-slate-400">Severity:</span>
                      <span className="font-bold text-red-400 font-mono">
                        {inc.severity}
                      </span>
                    </div>

                    <div className="text-xs space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Detected:</span>
                        <span className="font-mono text-slate-200">
                          {inc.detectionTime}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Containment:</span>
                        <span className="font-mono font-bold text-amber-400">
                          {inc.containmentPercentage}%
                        </span>
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-slate-800 space-y-1">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">
                        Environmental Conditions:
                      </span>
                      <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-slate-300">
                        <span>Temp: {inc.environmentalConditions.temperature}°C</span>
                        <span>Humidity: {inc.environmentalConditions.humidity}%</span>
                        <span>Wind: {inc.environmentalConditions.wind}</span>
                        <span>Rain: {inc.environmentalConditions.rainfall}mm</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>

      {/* Bottom Right: Risk Legend */}
      <div className="absolute bottom-4 right-4 z-[1000] rounded-xl bg-slate-950/90 p-3.5 shadow-2xl backdrop-blur-xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">
            Risk Susceptibility Index
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.2 text-[9px] font-mono text-cyan-400">
            OpenStreetMap
          </span>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse" />
            <span className="font-semibold text-white">EXTREME</span>
            <span className="text-[10px] text-slate-400 font-mono ml-auto">
              85 - 100
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-orange-500 shadow-[0_0_6px_#f97316]" />
            <span className="font-semibold text-white">HIGH</span>
            <span className="text-[10px] text-slate-400 font-mono ml-auto">
              65 - 84
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="font-semibold text-white">MODERATE</span>
            <span className="text-[10px] text-slate-400 font-mono ml-auto">
              35 - 64
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            <span className="font-semibold text-white">LOW</span>
            <span className="text-[10px] text-slate-400 font-mono ml-auto">
              0 - 34
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 text-[9px] text-slate-400 font-mono">
          Click any zone or marker to inspect telemetry
        </div>
      </div>

      {/* Bottom Left: Prototype Attribution */}
      <div className="absolute bottom-4 left-4 z-[1000] hidden md:flex items-center gap-2 rounded-lg bg-slate-950/85 px-3 py-1.5 text-[10px] font-mono text-slate-400 border border-slate-800 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
        <span>OpenStreetMap Multi-Layer GIS • Decision Support Prototype</span>
      </div>
    </div>
  );
};
