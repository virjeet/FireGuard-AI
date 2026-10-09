"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEMO_INCIDENTS, DEMO_HOTSPOTS } from "@/lib/demo-data";
import { Incident, HotspotZone } from "@/types";
import { Flame, Layers, Maximize2, ShieldAlert, Wind } from "lucide-react";

interface WildfireLeafletInnerProps {
  center?: [number, number];
  zoom?: number;
  height?: string;
  incidents?: Incident[];
  hotspots?: HotspotZone[];
  selectedIncidentId?: string | null;
  onSelectIncident?: (incident: Incident) => void;
}

export const WildfireLeafletInner: React.FC<WildfireLeafletInnerProps> = ({
  center = [39.65, -120.95],
  zoom = 9,
  height = "520px",
  incidents = DEMO_INCIDENTS,
  hotspots = DEMO_HOTSPOTS,
  selectedIncidentId,
  onSelectIncident,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [showHotspots, setShowHotspots] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showPerimeters, setShowPerimeters] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: false,
      attributionControl: false,
    });

    // OpenStreetMap tile layer
    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }
    ).addTo(map);

    // Zoom control in top right
    L.control.zoom({ position: "topright" }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Render Incidents and Hotspots
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Render Hotspot Susceptibility Zones
    if (showHotspots) {
      hotspots.forEach((zone) => {
        const color =
          zone.riskLevel === "EXTREME"
            ? "#ef4444"
            : zone.riskLevel === "VERY HIGH"
            ? "#f97316"
            : zone.riskLevel === "HIGH"
            ? "#f59e0b"
            : "#10b981";

        const circle = L.circle(zone.center, {
          color: color,
          fillColor: color,
          fillOpacity: 0.18,
          weight: 1.5,
          dashArray: "4, 6",
          radius: zone.radiusKm * 1000,
        });

        circle.bindPopup(`
          <div class="p-1 space-y-1">
            <div class="text-[10px] font-mono text-amber-400 font-bold uppercase">Estimated Susceptibility Zone</div>
            <div class="text-sm font-bold text-white">${zone.name}</div>
            <div class="text-xs text-slate-300">Risk Score: <strong style="color:${color}">${zone.riskScore}/100 (${zone.riskLevel})</strong></div>
            <div class="text-xs text-slate-400">Fuel: ${zone.fuelType}</div>
            <div class="text-xs text-slate-400">Exposed Pop: ${zone.populationExposed.toLocaleString()}</div>
          </div>
        `);

        layerGroup.addLayer(circle);
      });
    }

    // 2. Render Incident Markers — color by Phase 10 status
    if (showIncidents) {
      incidents.forEach((inc) => {
        const statusColors: Record<string, string> = {
          DETECTED: "#a855f7",
          "UNDER REVIEW": "#f59e0b",
          ACTIVE: "#ef4444",
          MONITORED: "#3b82f6",
          RESOLVED: "#10b981",
          Active: "#ef4444",
          Contained: "#10b981",
          "Under Investigation": "#f59e0b",
          Extinguished: "#64748b",
        };
        const markerColor = statusColors[inc.status] ?? "#f97316";
        const shouldPulse = ["DETECTED", "ACTIVE", "Active"].includes(inc.status);
        const isResolved = ["RESOLVED", "Contained", "Extinguished"].includes(inc.status);

        const pulseHtml = `
          <div class="relative flex items-center justify-center">
            ${shouldPulse ? `<div style="background-color:${markerColor}" class="absolute h-8 w-8 rounded-full opacity-35 animate-ping"></div>` : ""}
            <div style="background-color:${markerColor}" class="relative flex h-6 w-6 items-center justify-center rounded-full text-white font-bold text-[10px] border border-white/60">
              ${isResolved ? "&#10003;" : "&#9733;"}
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: pulseHtml,
          className: "custom-fire-marker",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker(inc.coordinates, { icon: customIcon });

        marker.bindPopup(`
          <div class="p-1.5 space-y-1.5 max-w-[240px]">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[9px] font-mono text-slate-400">${inc.id}</span>
              <span class="text-[9px] font-bold px-1.5 py-0.5 rounded" style="background:${markerColor}25; color:${markerColor}; border:1px solid ${markerColor}55">${inc.status}</span>
            </div>
            <div class="text-sm font-bold text-white">${inc.name}</div>
            <div class="text-xs text-slate-300">Location: ${inc.location ?? "—"}</div>
            <div class="text-xs text-slate-300">Severity: <strong>${inc.severity}</strong></div>
            <div class="text-xs text-slate-300">Containment: <strong>${inc.containmentPercentage ?? 0}%</strong></div>
            <div class="text-xs text-slate-300">Est. Area: <strong>${(inc.estimatedAreaHectares ?? 0).toLocaleString()} ha</strong></div>
            <div class="text-[10px] text-cyan-400 font-mono">Source: ${inc.detectedBy ?? "Unknown"}</div>
          </div>
        `);

        if (onSelectIncident) {
          marker.on("click", () => onSelectIncident(inc));
        }

        layerGroup.addLayer(marker);
      });
    }
  }, [incidents, hotspots, showHotspots, showIncidents]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      {/* Map Element */}
      <div
        ref={mapContainerRef}
        style={{ height: height, width: "100%" }}
        className="z-0"
      />

      {/* Map Control HUD Overlay */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-2">
        <button
          onClick={() => setShowIncidents(!showIncidents)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors border ${
            showIncidents
              ? "bg-red-950/80 text-red-300 border-red-500/50"
              : "bg-slate-900/80 text-slate-400 border-slate-800"
          }`}
        >
          <Flame className="h-3.5 w-3.5 text-red-500" />
          <span>Active Fires ({incidents.length})</span>
        </button>

        <button
          onClick={() => setShowHotspots(!showHotspots)}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors border ${
            showHotspots
              ? "bg-amber-950/80 text-amber-300 border-amber-500/50"
              : "bg-slate-900/80 text-slate-400 border-slate-800"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
          <span>Risk Zones ({hotspots.length})</span>
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 right-3 z-10 rounded-lg bg-slate-950/85 p-2.5 text-[11px] backdrop-blur-md border border-slate-800 space-y-1.5 shadow-xl">
        <div className="font-mono font-bold text-slate-400 uppercase text-[10px]">Risk Zones</div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-slate-300">Extreme (85-100)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          <span className="text-slate-300">Very High (70-84)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <span className="text-slate-300">High (50-69)</span>
        </div>
        <div className="border-t border-slate-800 my-1" />
        <div className="font-mono font-bold text-slate-400 uppercase text-[10px]">Incident Status</div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-500 animate-pulse" />
          <span className="text-slate-300">DETECTED</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-300">UNDER REVIEW</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-slate-300">ACTIVE</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          <span className="text-slate-300">MONITORED</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-slate-300">RESOLVED</span>
        </div>
      </div>

      {/* Scientific Caveat Label */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:block rounded bg-slate-950/80 px-2 py-1 text-[10px] font-mono text-slate-400 border border-slate-800">
        AI Risk Overlay • Decision Support Prototype
      </div>
    </div>
  );
};
