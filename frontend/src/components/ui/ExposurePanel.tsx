"use client";

import React, { useState, useEffect } from "react";
import { ExposureData } from "@/types";
import { getFallbackExposure } from "@/lib/exposure-utils";
import { api } from "@/lib/api";
import {
  Users,
  Route,
  GraduationCap,
  Hospital,
  Zap,
  AlertTriangle,
  ShieldAlert,
  MapPin,
  Car,
  Home,
  HeartPulse,
  Activity,
  CheckCircle2,
  AlertCircle,
  Clock,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExposurePanelProps {
  targetId: string;
  targetName?: string;
  location?: string;
  severity?: string;
  fireArea?: number;
  initialData?: ExposureData;
  className?: string;
  compact?: boolean;
}

export const ExposurePanel: React.FC<ExposurePanelProps> = ({
  targetId,
  targetName = "Active Sector",
  location = "Sierra Foothills Corridor",
  severity = "HIGH",
  fireArea = 500,
  initialData,
  className,
  compact = false,
}) => {
  const [data, setData] = useState<ExposureData>(
    initialData ||
      getFallbackExposure(targetId, targetName, location, severity, fireArea)
  );
  const [activeTab, setActiveTab] = useState<
    "overview" | "roads" | "schools" | "hospitals" | "infrastructure"
  >("overview");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (!initialData && targetId) {
      setLoading(true);
      api
        .getExposure(targetId)
        .then((res) => {
          if (isMounted) {
            if (res) {
              setData(res);
            } else {
              setData(
                getFallbackExposure(
                  targetId,
                  targetName,
                  location,
                  severity,
                  fireArea
                )
              );
            }
          }
        })
        .catch(() => {
          if (isMounted) {
            setData(
              getFallbackExposure(
                targetId,
                targetName,
                location,
                severity,
                fireArea
              )
            );
          }
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, [targetId, targetName, location, severity, fireArea, initialData]);

  const isExtreme = (severity || "").toUpperCase() === "EXTREME";

  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl space-y-4",
        isExtreme && "border-red-500/40",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
              SPATIAL EXPOSURE & THREAT ANALYSIS
            </span>
          </div>
          <h3 className="text-sm font-bold text-white leading-tight">
            {data.targetName}
          </h3>
          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3 text-slate-500" />
            <span>{data.location}</span>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-cyan-400">
              {data.bufferRadiusKm} km radius buffer
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span
            className={cn(
              "rounded px-2 py-0.5 text-[10px] font-mono font-bold uppercase border",
              isExtreme
                ? "bg-red-950/80 text-red-300 border-red-500/50"
                : "bg-amber-950/80 text-amber-300 border-amber-500/50"
            )}
          >
            {data.severity} EXPOSURE
          </span>
        </div>
      </div>

      {/* Prominent DEMO / ESTIMATED DATA Warning Banner */}
      <div className="rounded-lg bg-amber-950/30 border border-amber-500/30 p-2.5 text-xs text-amber-200 flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-[10px] leading-relaxed text-slate-300">
          <strong className="text-amber-300 uppercase font-mono">
            ESTIMATED / DEMO DATA:
          </strong>{" "}
          Spatial threat vulnerability metrics are synthetic geographic estimates
          for emergency decision support simulation. Never fabricate or cite as
          official census or civil defense statistics.
        </div>
      </div>

      {/* Primary KPI Card: Potentially Exposed Population */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-cyan-400" />
            Potentially Exposed Population
          </span>
          <span className="font-mono text-[10px] text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800">
            Buffer: {data.bufferRadiusKm}km
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">
              Total Residents
            </span>
            <span className="text-base font-extrabold font-mono text-white">
              {data.exposedPopulation.toLocaleString()}
            </span>
          </div>

          <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">
              Est. Households
            </span>
            <span className="text-base font-extrabold font-mono text-slate-200">
              {data.estimatedHouseholds.toLocaleString()}
            </span>
          </div>

          <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
            <span className="text-[10px] text-amber-400 block font-sans font-semibold">
              Vulnerable Pop (18%)
            </span>
            <span className="text-base font-extrabold font-mono text-amber-300">
              {data.vulnerablePopulation.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800 text-xs">
        {[
          { id: "overview", label: "Overview", icon: Activity },
          {
            id: "roads",
            label: `Roads (${data.nearbyRoads.length})`,
            icon: Route,
          },
          {
            id: "schools",
            label: `Schools (${data.nearbySchools.length})`,
            icon: GraduationCap,
          },
          {
            id: "hospitals",
            label: `Hospitals (${data.nearbyHospitals.length})`,
            icon: Hospital,
          },
          {
            id: "infrastructure",
            label: `Critical Infra (${data.criticalInfrastructure.length})`,
            icon: Zap,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all shrink-0",
                activeTab === tab.id
                  ? "bg-slate-800 text-amber-300 border border-amber-500/40"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview Summary */}
      {activeTab === "overview" && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-lg bg-slate-900/60 p-3 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Route className="h-3.5 w-3.5 text-amber-400" />
                Primary Evacuation Arterial:
              </span>
              <span className="font-semibold text-white font-mono text-right truncate max-w-[50%]">
                {data.nearbyRoads[0]?.name || "Local Arterial"}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Hospital className="h-3.5 w-3.5 text-red-400" />
                Nearest Trauma / Hospital:
              </span>
              <span className="font-semibold text-white font-mono text-right truncate max-w-[50%]">
                {data.nearbyHospitals[0]?.name || "Community Hospital"} (
                {data.nearbyHospitals[0]?.distanceKm}km)
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Zap className="h-3.5 w-3.5 text-yellow-400" />
                Key Grid Asset at Risk:
              </span>
              <span className="font-semibold text-white font-mono text-right truncate max-w-[50%]">
                {data.criticalInfrastructure[0]?.name || "Power Substation"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Nearby Roads */}
      {activeTab === "roads" && (
        <div className="space-y-2">
          {data.nearbyRoads.map((road, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1">
                  <Car className="h-3.5 w-3.5 text-amber-400" />
                  {road.name}
                </span>
                <span className="font-mono text-xs font-bold text-cyan-400">
                  {road.distanceKm} km away
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="text-slate-300 font-medium">
                  {road.status}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {road.laneCapacity}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Nearby Schools */}
      {activeTab === "schools" && (
        <div className="space-y-2">
          {data.nearbySchools.map((school, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-cyan-400" />
                  {school.name}
                </span>
                <span className="font-mono text-xs font-bold text-cyan-400">
                  {school.distanceKm} km
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-amber-400 font-semibold">
                  {school.status}
                </span>
                <span className="font-mono text-slate-400">
                  {school.studentCount} enrolled
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Nearby Hospitals */}
      {activeTab === "hospitals" && (
        <div className="space-y-2">
          {data.nearbyHospitals.map((hosp, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1">
                  <Hospital className="h-3.5 w-3.5 text-red-400" />
                  {hosp.name}
                </span>
                <span className="font-mono text-xs font-bold text-cyan-400">
                  {hosp.distanceKm} km
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="text-slate-300 font-medium">
                  {hosp.status}
                </span>
                <span className="font-mono text-slate-300">
                  {hosp.bedCapacity} beds {hosp.hasBurnUnit && "• Burn Unit"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 5: Critical Infrastructure */}
      {activeTab === "infrastructure" && (
        <div className="space-y-2">
          {data.criticalInfrastructure.map((infra, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-yellow-400" />
                  {infra.name}
                </span>
                <span className="font-mono text-xs font-bold text-cyan-400">
                  {infra.distanceKm} km
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono">{infra.type}</span>
                <span
                  className={cn(
                    "font-mono font-bold text-[10px] px-1.5 py-0.2 rounded border",
                    infra.threatLevel.includes("DIRECT")
                      ? "bg-red-950 text-red-300 border-red-500/50"
                      : "bg-slate-800 text-amber-300 border-slate-700"
                  )}
                >
                  {infra.threatLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
