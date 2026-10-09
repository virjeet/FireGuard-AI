"use client";

import React, { useState, useCallback } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { FireSpreadMap } from "@/components/map/FireSpreadMap";
import {
  Wind,
  MapPin,
  Sliders,
  FlameKindling,
  AlertTriangle,
  RotateCcw,
  Info,
} from "lucide-react";

// ─── Default fire locations (demo presets) ────────────────────────────────────

const PRESETS = [
  {
    label: "Sierra Nevada, CA",
    lat: 39.65,
    lng: -120.95,
    windSpeed: 45,
    windDir: 225,
    terrain: "mountainous" as const,
  },
  {
    label: "Oregon Coast Range",
    lat: 44.2,
    lng: -123.8,
    windSpeed: 30,
    windDir: 270,
    terrain: "hilly" as const,
  },
  {
    label: "Great Plains, KS",
    lat: 37.6,
    lng: -98.5,
    windSpeed: 60,
    windDir: 180,
    terrain: "flat" as const,
  },
  {
    label: "Cascade Range, WA",
    lat: 47.5,
    lng: -121.0,
    windSpeed: 25,
    windDir: 315,
    terrain: "mountainous" as const,
  },
];

// ─── Wind compass helper ─────────────────────────────────────────────────────

const COMPASS_LABELS: Record<number, string> = {
  0: "N", 45: "NE", 90: "E", 135: "SE",
  180: "S", 225: "SW", 270: "W", 315: "NW",
};

function dirLabel(deg: number): string {
  const snapped = Math.round(deg / 45) * 45 % 360;
  return COMPASS_LABELS[snapped] ?? `${deg}°`;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function FireSpreadPage() {
  const [fireLat, setFireLat] = useState(39.65);
  const [fireLng, setFireLng] = useState(-120.95);
  const [windSpeed, setWindSpeed] = useState(45);
  const [windDirection, setWindDirection] = useState(225);
  const [terrain, setTerrain] = useState<"flat" | "hilly" | "mountainous">("mountainous");
  const [latInput, setLatInput] = useState("39.65");
  const [lngInput, setLngInput] = useState("-120.95");
  const [latError, setLatError] = useState(false);
  const [lngError, setLngError] = useState(false);
  const [activePreset, setActivePreset] = useState<number | null>(0);

  // ── Coordinate apply ────────────────────────────────────────────────────
  const applyCoords = useCallback(() => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    const latOk = !isNaN(lat) && lat >= -90 && lat <= 90;
    const lngOk = !isNaN(lng) && lng >= -180 && lng <= 180;
    setLatError(!latOk);
    setLngError(!lngOk);
    if (latOk && lngOk) {
      setFireLat(lat);
      setFireLng(lng);
      setActivePreset(null);
    }
  }, [latInput, lngInput]);

  // ── Load preset ─────────────────────────────────────────────────────────
  const loadPreset = useCallback((idx: number) => {
    const p = PRESETS[idx];
    setFireLat(p.lat);
    setFireLng(p.lng);
    setWindSpeed(p.windSpeed);
    setWindDirection(p.windDir);
    setTerrain(p.terrain);
    setLatInput(p.lat.toString());
    setLngInput(p.lng.toString());
    setLatError(false);
    setLngError(false);
    setActivePreset(idx);
  }, []);

  // ── Reset to defaults ───────────────────────────────────────────────────
  const resetAll = useCallback(() => loadPreset(0), [loadPreset]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-screen-2xl px-4 py-6 space-y-6">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <PageHeader
          title="Fire Spread Visualization"
          description="Prototype directional spread zones based on wind & terrain inputs with directional uncertainty."
          badge="Prototype Simulation"
        />

        {/* ── Prototype disclaimer banner ──────────────────────────── */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 p-4">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-300">
              Potential Spread Visualization — Prototype Only
            </p>
            <p className="mt-1 text-xs text-amber-200/70 leading-relaxed">
              This visualization is a simplified directional estimate for illustrative purposes.{" "}
              <strong>It is NOT a physically accurate wildfire prediction model</strong> and must not
              be used for emergency planning, evacuation decisions, or operational firefighting.
              Spread zones use directional uncertainty areas and do not account for fuel moisture,
              topographic channeling, spotting, or atmospheric stability. For actual fire behavior
              modeling, consult certified fire behavior analysts using validated tools (e.g., FARSITE, FlamMap).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_1fr]">
          {/* ── Control Panel ─────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Location presets */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <MapPin className="h-4 w-4 text-sky-400" />
                Demo Locations
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => loadPreset(i)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      activePreset === i
                        ? "border-orange-500/50 bg-orange-950/40 text-orange-300"
                        : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700"
                    }`}
                  >
                    <p className="font-semibold leading-tight">{p.label}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {p.windSpeed} km/h · {p.terrain}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Manual coordinates */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <MapPin className="h-4 w-4 text-emerald-400" />
                Custom Coordinates
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] text-slate-400 font-mono">LATITUDE</label>
                  <input
                    type="text"
                    value={latInput}
                    onChange={(e) => { setLatInput(e.target.value); setActivePreset(null); }}
                    placeholder="-90 to 90"
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-xs bg-slate-800 text-slate-200 outline-none focus:ring-1 ${
                      latError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-700 focus:ring-sky-500"
                    }`}
                  />
                  {latError && <p className="mt-0.5 text-[10px] text-red-400">Invalid latitude</p>}
                </div>
                <div>
                  <label className="mb-1 block text-[10px] text-slate-400 font-mono">LONGITUDE</label>
                  <input
                    type="text"
                    value={lngInput}
                    onChange={(e) => { setLngInput(e.target.value); setActivePreset(null); }}
                    placeholder="-180 to 180"
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-xs bg-slate-800 text-slate-200 outline-none focus:ring-1 ${
                      lngError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-700 focus:ring-sky-500"
                    }`}
                  />
                  {lngError && <p className="mt-0.5 text-[10px] text-red-400">Invalid longitude</p>}
                </div>
              </div>
              <button
                onClick={applyCoords}
                className="w-full rounded-lg bg-sky-600 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors"
              >
                Apply Coordinates
              </button>
            </div>

            {/* Wind & terrain sliders */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <Wind className="h-4 w-4 text-sky-400" />
                Wind Parameters
              </h3>

              {/* Wind Speed */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-mono">Wind Speed</span>
                  <span className="text-sky-300 font-bold">{windSpeed} km/h</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={1}
                  value={windSpeed}
                  onChange={(e) => { setWindSpeed(Number(e.target.value)); setActivePreset(null); }}
                  className="w-full accent-sky-500"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>0 km/h (calm)</span>
                  <span>120 km/h (extreme)</span>
                </div>
              </div>

              {/* Wind Direction */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-mono">Wind From</span>
                  <span className="text-sky-300 font-bold">
                    {windDirection}° ({dirLabel(windDirection)})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  step={1}
                  value={windDirection}
                  onChange={(e) => { setWindDirection(Number(e.target.value)); setActivePreset(null); }}
                  className="w-full accent-sky-500"
                />
                {/* Compass rose shortcut buttons */}
                <div className="grid grid-cols-8 gap-0.5 pt-1">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
                    <button
                      key={d}
                      onClick={() => { setWindDirection(d); setActivePreset(null); }}
                      className={`rounded py-0.5 text-[9px] font-bold transition-colors ${
                        windDirection === d
                          ? "bg-sky-600 text-white"
                          : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                      }`}
                    >
                      {COMPASS_LABELS[d]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Terrain */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <Sliders className="h-4 w-4 text-emerald-400" />
                Terrain Modifier
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(["flat", "hilly", "mountainous"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => { setTerrain(t); setActivePreset(null); }}
                    className={`rounded-lg border py-2 text-xs font-semibold capitalize transition-colors ${
                      terrain === t
                        ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-300"
                        : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Mountainous terrain increases estimated spread rate by ×1.4; hilly by ×1.2.
                These are illustrative multipliers, not topographically derived values.
              </p>
            </div>

            {/* Reset */}
            <button
              onClick={resetAll}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 py-2 text-xs font-semibold text-slate-400 hover:border-slate-600 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Defaults
            </button>

            {/* Info note */}
            <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/50 p-3">
              <Info className="h-4 w-4 flex-shrink-0 text-slate-500 mt-0.5" />
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Spread zones widen on the downwind side and narrow on the upwind side to
                represent directional uncertainty. Zones are illustrative and do not account
                for fuel load, moisture, atmospheric instability, or spotting behavior.
              </p>
            </div>
          </div>

          {/* ── Map + stats column ────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Map */}
            <FireSpreadMap
              fireLat={fireLat}
              fireLng={fireLng}
              windSpeed={windSpeed}
              windDirection={windDirection}
              terrain={terrain}
              height="540px"
            />

            {/* Spread distance summary cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SpreadCard
                label="30-Min Zone"
                color="#f97316"
                windSpeed={windSpeed}
                terrain={terrain}
                minuteFraction={0.5}
              />
              <SpreadCard
                label="1-Hour Zone"
                color="#ef4444"
                windSpeed={windSpeed}
                terrain={terrain}
                minuteFraction={1.0}
              />
              <SpreadCard
                label="2-Hour Zone"
                color="#dc2626"
                windSpeed={windSpeed}
                terrain={terrain}
                minuteFraction={2.0}
              />
            </div>

            {/* Technical note */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <h4 className="mb-2 text-xs font-semibold text-slate-300 flex items-center gap-2">
                <Info className="h-3.5 w-3.5 text-slate-500" />
                Methodology Note
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Spread rate is estimated using a simplified empirical function:{" "}
                <code className="text-sky-300">baseRate = min(0.3 + windSpeed × 0.045, 4.5) × terrainFactor</code>.
                Cross-wind radius is 45% of the downwind radius. The upwind half is shrunk to 35%
                to reflect asymmetric spread. These values are <strong className="text-amber-300">illustrative only</strong>{" "}
                and are not calibrated against real fire behavior data.
                Directional uncertainty is depicted by the widened ellipse shape — actual spread
                boundaries are unknown without high-resolution fuel and meteorological data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Spread summary mini-card ─────────────────────────────────────────────────

interface SpreadCardProps {
  label: string;
  color: string;
  windSpeed: number;
  terrain: "flat" | "hilly" | "mountainous";
  minuteFraction: number;
}

function SpreadCard({ label, color, windSpeed, terrain, minuteFraction }: SpreadCardProps) {
  const terrainFactor =
    terrain === "mountainous" ? 1.4 : terrain === "hilly" ? 1.2 : 1.0;
  const baseRate = Math.min(0.3 + windSpeed * 0.045, 4.5) * terrainFactor;
  const downwindKm = (baseRate * minuteFraction).toFixed(2);
  const crossKm = (baseRate * minuteFraction * 0.45).toFixed(2);
  const areaKm2 = (
    Math.PI *
    baseRate * minuteFraction *
    baseRate * minuteFraction * 0.45 *
    0.675  // accounts for upwind shrink
  ).toFixed(2);

  return (
    <div
      className="rounded-xl border p-4 space-y-2.5"
      style={{ borderColor: `${color}33`, background: `${color}0d` }}
    >
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span className="text-xs font-bold" style={{ color }}>{label}</span>
      </div>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-400">Downwind reach</span>
          <span className="font-mono text-slate-200">≈{downwindKm} km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Cross-wind</span>
          <span className="font-mono text-slate-200">≈{crossKm} km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Est. zone area</span>
          <span className="font-mono text-slate-200">≈{areaKm2} km²</span>
        </div>
      </div>
      <p className="text-[9px] font-mono text-slate-500 italic">PROTOTYPE ESTIMATE</p>
    </div>
  );
}
