"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { IncidentCard } from "@/components/ui/IncidentCard";
import { DEMO_INCIDENTS } from "@/lib/demo-data";
import { Incident, IncidentStatus } from "@/types";
import { api } from "@/lib/api";
import {
  Search,
  Download,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  ShieldCheck,
  Flame,
  MapPin,
  Loader2,
  ChevronDown,
  ShieldAlert,
} from "lucide-react";
import { ExposurePanel } from "@/components/ui/ExposurePanel";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";

// ---------------------------------------------------------------------------
// Status badge config
// ---------------------------------------------------------------------------
const STATUS_META: Record<string, { label: string; color: string; bg: string; border: string; Icon: React.FC<any> }> = {
  DETECTED: {
    label: "DETECTED",
    color: "text-purple-300",
    bg: "bg-purple-950/60",
    border: "border-purple-500/50",
    Icon: (p) => <Eye {...p} />,
  },
  "UNDER REVIEW": {
    label: "UNDER REVIEW",
    color: "text-amber-300",
    bg: "bg-amber-950/60",
    border: "border-amber-500/40",
    Icon: (p) => <Clock {...p} />,
  },
  ACTIVE: {
    label: "ACTIVE",
    color: "text-red-300",
    bg: "bg-red-950/60",
    border: "border-red-500/50",
    Icon: (p) => <Flame {...p} />,
  },
  MONITORED: {
    label: "MONITORED",
    color: "text-blue-300",
    bg: "bg-blue-950/60",
    border: "border-blue-500/40",
    Icon: (p) => <AlertTriangle {...p} />,
  },
  RESOLVED: {
    label: "RESOLVED",
    color: "text-emerald-300",
    bg: "bg-emerald-950/60",
    border: "border-emerald-500/40",
    Icon: (p) => <ShieldCheck {...p} />,
  },
  // Legacy
  Active: {
    label: "ACTIVE",
    color: "text-red-300",
    bg: "bg-red-950/60",
    border: "border-red-500/50",
    Icon: (p) => <Flame {...p} />,
  },
  Contained: {
    label: "CONTAINED",
    color: "text-emerald-300",
    bg: "bg-emerald-950/60",
    border: "border-emerald-500/40",
    Icon: (p) => <ShieldCheck {...p} />,
  },
  "Under Investigation": {
    label: "INVESTIGATING",
    color: "text-amber-300",
    bg: "bg-amber-950/60",
    border: "border-amber-500/40",
    Icon: (p) => <Clock {...p} />,
  },
  Extinguished: {
    label: "EXTINGUISHED",
    color: "text-slate-300",
    bg: "bg-slate-800/60",
    border: "border-slate-600/40",
    Icon: (p) => <CheckCircle2 {...p} />,
  },
};

const ALL_FILTER_TABS = ["All", "DETECTED", "UNDER REVIEW", "ACTIVE", "MONITORED", "RESOLVED"];

// Allowed status transitions
const NEXT_STATUSES: Record<string, string[]> = {
  DETECTED: ["UNDER REVIEW", "ACTIVE", "RESOLVED"],
  "UNDER REVIEW": ["ACTIVE", "MONITORED", "RESOLVED"],
  ACTIVE: ["MONITORED", "RESOLVED"],
  MONITORED: ["ACTIVE", "RESOLVED"],
  RESOLVED: [],
};

function getBadge(status: string) {
  return STATUS_META[status] ?? STATUS_META["DETECTED"];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<"dossier" | "exposure">("dossier");

  // Status transition state
  const [transitionStatus, setTransitionStatus] = useState("");
  const [transitionNotes, setTransitionNotes] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionMsg, setTransitionMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const loadIncidents = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getIncidents();
      if (Array.isArray(data) && data.length > 0) {
        setIncidents(data);
        setIsDemo(false);
        setSelectedIncident(data[0]);
      } else {
        throw new Error("Empty");
      }
    } catch {
      setIncidents(DEMO_INCIDENTS as any);
      setIsDemo(true);
      setSelectedIncident(DEMO_INCIDENTS[0] as any);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadIncidents(); }, [loadIncidents]);

  const filteredIncidents = incidents.filter((inc) => {
    const matchSearch =
      inc.name.toLowerCase().includes(search.toLowerCase()) ||
      (inc.location || "").toLowerCase().includes(search.toLowerCase()) ||
      inc.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || inc.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Counts per status tab
  function countFor(tab: string) {
    if (tab === "All") return incidents.length;
    return incidents.filter((i) => i.status === tab).length;
  }

  // Status transition
  async function handleTransition() {
    if (!selectedIncident || !transitionStatus) return;
    setIsTransitioning(true);
    setTransitionMsg(null);
    try {
      const updated = await api.updateIncidentStatus(
        selectedIncident.id,
        transitionStatus,
        transitionNotes || undefined
      );
      // Update local state
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === selectedIncident.id ? { ...inc, status: transitionStatus as IncidentStatus } : inc))
      );
      setSelectedIncident((prev) => prev ? { ...prev, status: transitionStatus as IncidentStatus } : prev);
      setTransitionMsg({ ok: true, text: `Status updated to ${transitionStatus}` });
      setTransitionNotes("");
    } catch (err: any) {
      setTransitionMsg({ ok: false, text: err.message || "Update failed" });
    } finally {
      setIsTransitioning(false);
    }
  }

  const nextOptions = selectedIncident
    ? NEXT_STATUSES[selectedIncident.status] ?? []
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fire Incidents & Containment Registry"
        description="Active incident tracking, perimeter containment metrics, CV-originated detections, and operator verification workflow."
        badge={`${incidents.length} Logged Incidents${isDemo ? " — DEMO DATA" : ""}`}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={loadIncidents}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800">
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>
            <button className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-red-950/50">
              <Plus className="h-3.5 w-3.5" />
              <span>Log Manual Anomaly</span>
            </button>
          </div>
        }
      />

      {isDemo && (
        <div className="rounded-lg bg-amber-950/40 border border-amber-500/30 px-4 py-2.5 flex items-center gap-2 text-xs text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            <strong>DEMO DATA</strong> — MongoDB backend not reachable. Displaying static fallback incidents. Status transitions are disabled in demo mode.
          </span>
        </div>
      )}

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, ID, or sector…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg bg-slate-950 pl-9 pr-4 py-2 text-xs text-slate-200 border border-slate-800 focus:outline-none focus:border-amber-500/60"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 flex-wrap">
          <span className="text-xs text-slate-400 shrink-0">Status:</span>
          {ALL_FILTER_TABS.map((st) => {
            const count = countFor(st);
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors shrink-0 flex items-center gap-1 ${
                  statusFilter === st
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {st}
                {count > 0 && (
                  <span className="ml-0.5 rounded-full bg-slate-800 px-1 text-[9px] font-mono text-slate-300">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left — Incident List */}
        <div className="lg:col-span-7 space-y-3">
          {isLoading ? (
            <LoadingState
              title="Loading Incidents Registry..."
              message="Fetching active containment perimeters and verification queues."
            />
          ) : filteredIncidents.length > 0 ? (
            filteredIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                className={selectedIncident?.id === incident.id ? "border-amber-500/60 shadow-lg" : ""}
                onClick={() => {
                  setSelectedIncident(incident);
                  setTransitionStatus("");
                  setTransitionMsg(null);
                }}
              />
            ))
          ) : (
            <EmptyState
              badge="INCIDENT QUEUE CLEAR"
              title="No Incidents Match Search"
              description="No active, detected, or monitored incidents match the selected filter or search query."
            />
          )}
        </div>

        {/* Right — Incident Detail + Status Transition */}
        <div className="lg:col-span-5 sticky top-20 space-y-4">
          {selectedIncident ? (
            <>
              {/* Tab Selector: Dossier vs Exposure */}
              <div className="flex items-center gap-2 rounded-xl bg-slate-900/80 p-1.5 border border-slate-800">
                <button
                  onClick={() => setActiveDetailTab("dossier")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    activeDetailTab === "dossier"
                      ? "bg-slate-800 text-white shadow-sm border border-slate-700"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Incident Dossier</span>
                </button>
                <button
                  onClick={() => setActiveDetailTab("exposure")}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    activeDetailTab === "exposure"
                      ? "bg-amber-500/20 text-amber-300 shadow-sm border border-amber-500/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                  <span>Exposure Analysis</span>
                </button>
              </div>

              {activeDetailTab === "exposure" ? (
                <ExposurePanel
                  targetId={selectedIncident.id}
                  targetName={selectedIncident.name}
                  location={selectedIncident.location}
                  severity={selectedIncident.severity}
                  fireArea={selectedIncident.estimatedAreaHectares}
                />
              ) : (
                /* Dossier */
                <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div>
                      <span className="font-mono text-xs text-slate-400">INCIDENT DOSSIER</span>
                      <h3 className="text-lg font-bold text-white leading-tight">{selectedIncident.name}</h3>
                    </div>
                    <span className="font-mono text-xs text-cyan-400 bg-cyan-950 px-2 py-1 rounded border border-cyan-800">
                      {selectedIncident.id}
                    </span>
                  </div>

                {/* Status badge */}
                {(() => {
                  const badge = getBadge(selectedIncident.status);
                  return (
                    <div className={`flex items-center gap-2 rounded-lg px-3 py-2 border ${badge.bg} ${badge.border}`}>
                      <badge.Icon className={`h-4 w-4 ${badge.color}`} />
                      <span className={`text-xs font-bold ${badge.color}`}>{badge.label}</span>
                      {selectedIncident.sourceType === "CV_DETECTION" && (
                        <span className="ml-auto text-[10px] text-purple-400 bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-500/30 font-mono">
                          CV Origin
                        </span>
                      )}
                    </div>
                  );
                })()}

                <div className="space-y-0 text-xs">
                  {[
                    ["Severity", selectedIncident.severity],
                    ["Burn Footprint", `${(selectedIncident.estimatedAreaHectares || 0).toLocaleString()} ha`],
                    ["Perimeter Containment", `${selectedIncident.containmentPercentage ?? 0}%`],
                    ["Detection Channel", selectedIncident.detectedBy],
                    ["Sensor Confidence", selectedIncident.confidenceScore != null ? `${selectedIncident.confidenceScore}%` : "—"],
                    ["Coordinates", `${selectedIncident.coordinates[0].toFixed(4)}° N, ${selectedIncident.coordinates[1].toFixed(4)}°`],
                    ["Evacuation", selectedIncident.evacuationStatus || "None"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between py-1.5 border-b border-slate-800/80 last:border-0">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-bold text-slate-200 font-mono text-right max-w-[60%] truncate">{value}</span>
                    </div>
                  ))}
                </div>

                {selectedIncident.verificationNotes && (
                  <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 text-xs text-slate-300">
                    <span className="block font-bold text-amber-400 mb-1">Verification Notes</span>
                    {selectedIncident.verificationNotes}
                  </div>
                )}
              </div>
            )}

              {/* Status Transition Panel — only for Phase 10 statuses & live DB */}
              {!isDemo && nextOptions.length > 0 && (
                <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                    <ChevronDown className="h-4 w-4 text-amber-400" />
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Update Status</h4>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {nextOptions.map((s) => {
                      const badge = getBadge(s);
                      return (
                        <button
                          key={s}
                          onClick={() => setTransitionStatus(s)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-all ${
                            transitionStatus === s
                              ? `${badge.bg} ${badge.border} ${badge.color}`
                              : "bg-slate-950 border-slate-700 text-slate-400 hover:text-white"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    value={transitionNotes}
                    onChange={(e) => setTransitionNotes(e.target.value)}
                    placeholder="Operator verification notes (optional)…"
                    rows={2}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60 resize-none"
                  />

                  <button
                    onClick={handleTransition}
                    disabled={isTransitioning || !transitionStatus}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white"
                  >
                    {isTransitioning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                    {isTransitioning ? "Updating…" : `Confirm → ${transitionStatus || "Select Status"}`}
                  </button>

                  {transitionMsg && (
                    <div className={`rounded-lg p-2.5 text-xs flex items-center gap-2 border ${
                      transitionMsg.ok
                        ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                        : "bg-red-950/50 border-red-500/40 text-red-300"
                    }`}>
                      {transitionMsg.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                      {transitionMsg.text}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
              Select an incident to review detailed containment intelligence.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
