"use client";

import React, { useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FireSpreadMapInnerProps {
  /** Fire origin latitude */
  fireLat: number;
  /** Fire origin longitude */
  fireLng: number;
  /** Wind speed in km/h */
  windSpeed: number;
  /** Wind direction in degrees — 0=N, 90=E, 180=S, 270=W */
  windDirection: number;
  /** Optional terrain modifier: "flat" | "hilly" | "mountainous" */
  terrain?: "flat" | "hilly" | "mountainous";
  /** Map height */
  height?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Offset a [lat, lng] point by (dx_km, dy_km) using equirectangular
 * approximation — adequate for radii < 50 km.
 */
function offsetLatLng(
  lat: number,
  lng: number,
  dxKm: number, // east (+) / west (-)
  dyKm: number  // north (+) / south (-)
): [number, number] {
  const latOff = dyKm / 110.574;
  const lngOff = dxKm / (111.32 * Math.cos(lat * DEG2RAD));
  return [lat + latOff, lng + lngOff];
}

/**
 * Build an ellipse-like polygon approximating a directional fire spread zone.
 *
 * The ellipse is elongated downwind:
 *   semiMajor = downwind reach (km)
 *   semiMinor = cross-wind reach (km, narrower upwind half)
 *
 * Returns an array of [lat, lng] tuples.
 */
function buildSpreadPolygon(
  lat: number,
  lng: number,
  /** wind direction the fire spreads TO (downwind heading, degrees from N) */
  spreadHeadingDeg: number,
  /** downwind semi-axis (km) */
  semiMajorKm: number,
  /** cross-wind semi-axis (km) */
  semiMinorKm: number,
  /** upwind shrink factor (0-1) — makes the upwind half smaller */
  upwindShrink: number = 0.35,
  numPoints: number = 72
): [number, number][] {
  const points: [number, number][] = [];
  const headRad = spreadHeadingDeg * DEG2RAD;

  for (let i = 0; i <= numPoints; i++) {
    const theta = (i / numPoints) * 2 * Math.PI;

    // Parametric ellipse in local axes
    let rx = semiMinorKm * Math.cos(theta);   // cross-wind
    let ry = semiMajorKm * Math.sin(theta);   // along-wind

    // Upwind half: shrink radius
    if (ry < 0) {
      rx *= upwindShrink;
      ry *= upwindShrink;
    }

    // Rotate by wind heading to map coordinates
    // In map coords: x = east, y = north
    const mapX = rx * Math.cos(headRad) - ry * Math.sin(headRad);
    const mapY = rx * Math.sin(headRad) + ry * Math.cos(headRad);

    // Note: mapY→north = +dyKm, mapX→east = +dxKm
    points.push(offsetLatLng(lat, lng, mapX, mapY));
  }

  return points;
}

/**
 * Convert wind FROM direction (met convention) to spread heading.
 * Wind "from 270°" (west) means fire spreads eastward → heading 90°.
 */
function spreadHeading(windFromDeg: number): number {
  return (windFromDeg + 180) % 360;
}

/**
 * Calculate spread distances based on wind speed and terrain.
 * These are *illustrative* estimates. NOT a physical fire model.
 *
 * Returns { major30, minor30, major60, minor60, major120, minor120 } in km.
 */
function calcSpreadKm(
  windSpeedKmh: number,
  terrain: "flat" | "hilly" | "mountainous"
) {
  const terrainFactor =
    terrain === "mountainous" ? 1.4 : terrain === "hilly" ? 1.2 : 1.0;

  // Base spread: roughly 0.5–3 km/hr downwind depending on wind speed
  // Using a simplified empirical relation (illustrative only)
  const baseRateKmh = Math.min(0.3 + windSpeedKmh * 0.045, 4.5) * terrainFactor;
  const crossRate = baseRateKmh * 0.45;

  return {
    major30:  (baseRateKmh * 0.5).toFixed(2),  // 30 min = 0.5 hr
    minor30:  (crossRate * 0.5).toFixed(2),
    major60:  (baseRateKmh * 1.0).toFixed(2),
    minor60:  (crossRate * 1.0).toFixed(2),
    major120: (baseRateKmh * 2.0).toFixed(2),
    minor120: (crossRate * 2.0).toFixed(2),
    // raw floats
    m30: baseRateKmh * 0.5,
    n30: crossRate * 0.5,
    m60: baseRateKmh * 1.0,
    n60: crossRate * 1.0,
    m120: baseRateKmh * 2.0,
    n120: crossRate * 2.0,
  };
}

/**
 * Build an SVG wind arrow icon for L.divIcon.
 */
function windArrowHtml(headingDeg: number): string {
  return `
    <div style="transform:rotate(${headingDeg}deg); width:32px; height:32px; display:flex; align-items:center; justify-content:center;">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="14" cy="14" r="13" fill="#0f172a" fill-opacity="0.85" stroke="#38bdf8" stroke-width="1.5"/>
        <polygon points="14,3 18,18 14,15 10,18" fill="#38bdf8" opacity="0.9"/>
        <circle cx="14" cy="14" r="2" fill="#38bdf8"/>
      </svg>
    </div>
  `;
}

// ─── Component ───────────────────────────────────────────────────────────────

export const FireSpreadMapInner: React.FC<FireSpreadMapInnerProps> = ({
  fireLat,
  fireLng,
  windSpeed,
  windDirection,
  terrain = "flat",
  height = "540px",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup | null>(null);

  // ── Init map once ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [fireLat, fireLng],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    const layers = L.layerGroup().addTo(map);
    layersRef.current = layers;
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Redraw overlays when params change ────────────────────────────────────
  const redraw = useCallback(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    layers.clearLayers();

    const heading = spreadHeading(windDirection);
    const spread = calcSpreadKm(windSpeed, terrain);

    // ── 2-hour zone (largest, darkest red, drawn first so it's behind) ──
    const poly120 = buildSpreadPolygon(
      fireLat, fireLng, heading,
      spread.m120, spread.n120, 0.35
    );
    L.polygon(poly120, {
      color: "#dc2626",
      fillColor: "#dc2626",
      fillOpacity: 0.18,
      weight: 1.5,
      dashArray: "6, 8",
    })
      .bindTooltip(
        `<div style="font-size:11px; color:#fca5a5; font-weight:bold;">2-Hour Potential Zone<br/>
        <span style="color:#fcd34d; font-size:10px;">Downwind reach: ≈${spread.major120} km</span><br/>
        <span style="color:#94a3b8; font-size:9px;">⚠ Prototype estimate only</span></div>`,
        { sticky: true, className: "spread-tooltip" }
      )
      .addTo(layers);

    // ── 1-hour zone ──────────────────────────────────────────────────────
    const poly60 = buildSpreadPolygon(
      fireLat, fireLng, heading,
      spread.m60, spread.n60, 0.35
    );
    L.polygon(poly60, {
      color: "#ef4444",
      fillColor: "#ef4444",
      fillOpacity: 0.22,
      weight: 2,
      dashArray: "5, 6",
    })
      .bindTooltip(
        `<div style="font-size:11px; color:#fca5a5; font-weight:bold;">1-Hour Potential Zone<br/>
        <span style="color:#fcd34d; font-size:10px;">Downwind reach: ≈${spread.major60} km</span><br/>
        <span style="color:#94a3b8; font-size:9px;">⚠ Prototype estimate only</span></div>`,
        { sticky: true, className: "spread-tooltip" }
      )
      .addTo(layers);

    // ── 30-minute zone ───────────────────────────────────────────────────
    const poly30 = buildSpreadPolygon(
      fireLat, fireLng, heading,
      spread.m30, spread.n30, 0.38
    );
    L.polygon(poly30, {
      color: "#f97316",
      fillColor: "#f97316",
      fillOpacity: 0.30,
      weight: 2.5,
    })
      .bindTooltip(
        `<div style="font-size:11px; color:#fdba74; font-weight:bold;">30-Min Potential Zone<br/>
        <span style="color:#fcd34d; font-size:10px;">Downwind reach: ≈${spread.major30} km</span><br/>
        <span style="color:#94a3b8; font-size:9px;">⚠ Prototype estimate only</span></div>`,
        { sticky: true, className: "spread-tooltip" }
      )
      .addTo(layers);

    // ── Origin fire marker (pulsing) ──────────────────────────────────────
    const fireHtml = `
      <div style="position:relative; display:flex; align-items:center; justify-content:center;">
        <div style="position:absolute; width:32px; height:32px; background:#ef4444; border-radius:50%;
                    opacity:0.4; animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite;"></div>
        <div style="position:absolute; width:20px; height:20px; background:#dc2626; border-radius:50%;
                    opacity:0.6; animation:ping 1.2s 0.4s cubic-bezier(0,0,0.2,1) infinite;"></div>
        <div style="position:relative; width:14px; height:14px; background:#ef4444; border-radius:50%;
                    border:2px solid #fff; display:flex; align-items:center; justify-content:center;
                    font-size:8px; color:#fff; z-index:10;">🔥</div>
      </div>
    `;
    const fireIcon = L.divIcon({
      html: fireHtml,
      className: "fire-origin-marker",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    L.marker([fireLat, fireLng], { icon: fireIcon })
      .bindPopup(`
        <div style="font-size:12px; color:#fca5a5; font-weight:bold; line-height:1.6;">
          🔥 Fire Origin<br/>
          <span style="color:#94a3b8; font-size:10px;">${fireLat.toFixed(5)}, ${fireLng.toFixed(5)}</span><br/>
          <span style="color:#fcd34d; font-size:10px;">Wind: ${windSpeed} km/h from ${windDirection}°</span><br/>
          <span style="color:#6ee7b7; font-size:10px;">Terrain: ${terrain}</span>
        </div>
      `)
      .addTo(layers);

    // ── Wind direction arrow ──────────────────────────────────────────────
    const arrowIcon = L.divIcon({
      html: windArrowHtml(heading),
      className: "wind-arrow-icon",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    // Place arrow slightly offset from origin (upwind side)
    const arrowOffsetKm = Math.max(spread.m30 * 0.55, 0.6);
    const upwindDeg = windDirection * DEG2RAD; // from direction = upwind
    const arrowLat = fireLat + (arrowOffsetKm / 110.574) * Math.cos(upwindDeg);
    const arrowLng = fireLng + (arrowOffsetKm / (111.32 * Math.cos(fireLat * DEG2RAD))) * Math.sin(upwindDeg);

    L.marker([arrowLat, arrowLng], { icon: arrowIcon })
      .bindTooltip(
        `<div style="font-size:10px; color:#7dd3fc;">Wind: ${windSpeed} km/h<br/>From: ${windDirection}°</div>`,
        { direction: "top" }
      )
      .addTo(layers);

    // ── Fit map to 2hr zone ───────────────────────────────────────────────
    try {
      map.fitBounds(L.polygon(poly120).getBounds(), { padding: [40, 40] });
    } catch {
      map.setView([fireLat, fireLng], 11);
    }
  }, [fireLat, fireLng, windSpeed, windDirection, terrain]);

  useEffect(() => {
    // Small delay to allow map to initialise before first redraw
    const t = setTimeout(redraw, 80);
    return () => clearTimeout(t);
  }, [redraw]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      {/* Leaflet map container */}
      <div
        ref={containerRef}
        style={{ height, width: "100%" }}
        className="z-0"
      />

      {/* ── Top-left prototype disclaimer ─────────────────────────────── */}
      <div className="absolute top-3 left-3 z-10 rounded-lg border border-amber-500/40 bg-amber-950/80 px-3 py-1.5 backdrop-blur-sm">
        <p className="font-mono text-[10px] font-bold text-amber-300 uppercase tracking-wider">
          ⚠ Potential Spread Visualization
        </p>
        <p className="mt-0.5 text-[9px] text-amber-200/70">
          Prototype only — not a physically accurate wildfire prediction
        </p>
      </div>

      {/* ── Map legend ────────────────────────────────────────────────── */}
      <div className="absolute bottom-3 right-3 z-10 rounded-lg border border-slate-700 bg-slate-950/90 p-3 backdrop-blur-md shadow-xl space-y-2">
        <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">Spread Zones</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-6 rounded-sm" style={{ background: "#f97316", opacity: 0.85 }} />
            <span className="text-[11px] text-slate-300">30-min potential zone</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-6 rounded-sm" style={{ background: "#ef4444", opacity: 0.75 }} />
            <span className="text-[11px] text-slate-300">1-hour potential zone</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-6 rounded-sm" style={{ background: "#dc2626", opacity: 0.60 }} />
            <span className="text-[11px] text-slate-300">2-hour potential zone</span>
          </div>
          <div className="border-t border-slate-700 my-1" />
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[11px] text-slate-300">Fire origin</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span className="text-[11px] text-slate-300">Wind direction</span>
          </div>
        </div>
      </div>

      {/* ── Bottom-left OSM attribution ─────────────────────────────── */}
      <div className="absolute bottom-3 left-3 z-10 rounded bg-slate-950/75 px-2 py-0.5 text-[9px] font-mono text-slate-500 border border-slate-800">
        © OpenStreetMap contributors
      </div>

      {/* Keyframe animation style (Tailwind ping doesn't work in L.divIcon) */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        .spread-tooltip {
          background: #0f172a !important;
          border: 1px solid #334155 !important;
          color: #e2e8f0 !important;
        }
        .leaflet-tooltip-top.spread-tooltip::before {
          border-top-color: #334155 !important;
        }
      `}</style>
    </div>
  );
};
