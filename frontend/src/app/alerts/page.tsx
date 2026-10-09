"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { AlertCard } from "@/components/ui/AlertCard";
import { DEMO_ALERTS } from "@/lib/demo-data";
import { Alert, AlertCategory, AlertSeverity } from "@/types";
import { api } from "@/lib/api";
import {
  Bell,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCheck,
  Send,
  Radio,
  Filter,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Plus,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Flame,
  X,
} from "lucide-react";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";

const CATEGORIES: AlertCategory[] = [
  "HIGH RISK",
  "EXTREME RISK",
  "POTENTIAL FIRE DETECTED",
  "ACTIVE INCIDENT",
  "SEVERITY INCREASE",
  "ENVIRONMENTAL WARNING",
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("All");

  // Notification simulation
  const [simulationActive, setSimulationActive] = useState(true);
  const [audioSimulation, setAudioSimulation] = useState(false);

  // Modal for creating/broadcasting alert
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form fields
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<AlertCategory>("HIGH RISK");
  const [newSeverity, setNewSeverity] = useState<AlertSeverity>("HIGH");
  const [newLocation, setNewLocation] = useState("Northern Sierra Nevada Sector B");
  const [newMessage, setNewMessage] = useState("");
  const [newRiskScore, setNewRiskScore] = useState(82);
  const [newAction, setNewAction] = useState("Issue local tactical evacuation alert and pre-position fire crews.");
  const [newTemp, setNewTemp] = useState(35.2);
  const [newHumidity, setNewHumidity] = useState(14);
  const [newWind, setNewWind] = useState(38);
  const [newRain, setNewRain] = useState(0);

  // Fetch alerts from MongoDB
  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAlerts({
        category: selectedCategory !== "All" ? selectedCategory : undefined,
        status: selectedStatus !== "All" ? selectedStatus : undefined,
        severity: selectedSeverity !== "All" ? selectedSeverity : undefined,
      });
      if (Array.isArray(data) && data.length > 0) {
        setAlerts(data);
        setIsDemo(false);
      } else {
        // If MongoDB returns empty array or fails, use DEMO_ALERTS
        setAlerts(DEMO_ALERTS);
        setIsDemo(true);
      }
    } catch {
      setAlerts(DEMO_ALERTS);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedStatus, selectedSeverity]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Resolve Alert handler
  const handleResolve = async (alertId: string) => {
    try {
      await api.resolveAlert(alertId, "Operator confirmed threat stabilized.");
      setAlerts((prev) =>
        prev.map((a) =>
          (a.alertId || a.id) === alertId
            ? { ...a, status: "RESOLVED", resolvedAt: new Date().toISOString() }
            : a
        )
      );
    } catch (err: any) {
      console.warn("Resolve alert fallback:", err.message);
      // Optimistic update
      setAlerts((prev) =>
        prev.map((a) =>
          (a.alertId || a.id) === alertId
            ? { ...a, status: "RESOLVED", resolvedAt: new Date().toISOString() }
            : a
        )
      );
    }
  };

  // Mark all as resolved
  const markAllResolved = async () => {
    const activeAlerts = alerts.filter(
      (a) => a.status?.toUpperCase() !== "RESOLVED"
    );
    for (const a of activeAlerts) {
      await handleResolve(a.alertId || a.id);
    }
  };

  // Submit new alert form
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newMessage) {
      setFormError("Title and message are required fields.");
      return;
    }
    setIsSubmitting(true);
    setFormError(null);

    const payload = {
      title: newTitle,
      category: newCategory,
      severity: newSeverity,
      location: newLocation,
      region: newLocation,
      message: newMessage,
      riskScore: Number(newRiskScore),
      recommendedAction: newAction,
      status: "ACTIVE",
      environmentalFactors: {
        temperature: Number(newTemp),
        humidity: Number(newHumidity),
        windSpeed: Number(newWind),
        windDirection: "NNE",
        rainfall: Number(newRain),
        droughtIndex: 540,
      },
    };

    try {
      const created = await api.createAlert(payload);
      setAlerts((prev) => [created, ...prev]);
      setShowCreateModal(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.message || "Failed to create alert.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setNewTitle("");
    setNewMessage("");
    setNewCategory("HIGH RISK");
    setNewSeverity("HIGH");
    setNewRiskScore(82);
    setFormError(null);
  };

  // Active Critical Alerts count
  const activeCriticalAlerts = alerts.filter(
    (a) =>
      a.status?.toUpperCase() !== "RESOLVED" &&
      (a.severity === "EXTREME" ||
        a.severity === "Critical" ||
        a.severity === "CRITICAL" ||
        a.category === "EXTREME RISK" ||
        a.category === "POTENTIAL FIRE DETECTED")
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency Wildfire Alert Center"
        description="Standardized multi-tier incident alerts and environmental warnings triggered by AI fire detection, dry lightning fronts, and critical drought thresholds."
        badge={`${alerts.length} Logged Alerts${isDemo ? " (DEMO DATA)" : ""}`}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchAlerts}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={markAllResolved}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Resolve All</span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-red-950/50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Broadcast Alert (Simulation)</span>
            </button>
          </div>
        }
      />

      {/* Official Emergency Systems Disclaimer */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 backdrop-blur-md flex items-start gap-3 text-xs text-amber-200">
        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px] text-slate-300">
          <strong>Scientific Prototype Disclaimer:</strong> FireGuard AI is an experimental decision-support prototype. It does <strong>not</strong> connect to official emergency broadcast networks (e.g. EAS, WEA, EU-Alert, or 911/112 CAD). Do not rely on this system for real-world civilian emergency notifications or life-safety directives.
        </p>
      </div>

      {/* In-App Notification Simulation Banner */}
      {simulationActive && activeCriticalAlerts.length > 0 && (
        <div className="rounded-xl border border-red-500/50 bg-red-950/40 p-4 shadow-xl shadow-red-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 rounded-full bg-red-500 animate-ping shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-red-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase tracking-wider">
                  SIMULATED EMERGENCY PUSH
                </span>
                <span className="text-xs font-bold text-white">
                  {activeCriticalAlerts[0].title}
                </span>
              </div>
              <p className="text-[11px] text-red-200 mt-0.5">
                {activeCriticalAlerts[0].location} • {activeCriticalAlerts[0].message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              onClick={() => setAudioSimulation(!audioSimulation)}
              className="flex items-center gap-1 rounded bg-slate-900/80 px-2 py-1 text-[11px] text-slate-300 border border-slate-700"
              title="Toggle audio chime simulation"
            >
              {audioSimulation ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>Chime</span>
            </button>
            <button
              onClick={() => setSimulationActive(false)}
              className="rounded bg-slate-900/80 px-2 py-1 text-[11px] text-slate-400 hover:text-white border border-slate-700"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        {/* Row 1: Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-amber-400" /> Category:
          </span>
          <button
            onClick={() => setSelectedCategory("All")}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all shrink-0 ${
              selectedCategory === "All"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
            }`}
          >
            All Categories ({alerts.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = alerts.filter((a) => a.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all shrink-0 ${
                  selectedCategory === cat
                    ? "bg-red-500/20 text-red-300 border border-red-500/40 shadow-sm"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {cat} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>

        {/* Row 2: Status & Severity Selectors */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Status:</span>
            {["All", "ACTIVE", "RESOLVED"].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  selectedStatus === st
                    ? "bg-slate-800 text-white border border-slate-600 font-bold"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Severity:</span>
            {["All", "EXTREME", "HIGH", "MODERATE", "LOW"].map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverity(sev)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  selectedSeverity === sev
                    ? "bg-slate-800 text-amber-300 border border-amber-500/40 font-bold"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        {loading ? (
          <LoadingState
            title="Loading Alert Broadcast Channels..."
            message="Connecting to incident event bus and environmental risk trigger queue."
          />
        ) : alerts.length > 0 ? (
          alerts.map((alert) => (
            <AlertCard
              key={alert.alertId || alert.id}
              alert={alert}
              onResolve={handleResolve}
            />
          ))
        ) : (
          <EmptyState
            badge="ALL BROADCASTS CLEAR"
            title="No Active Alerts in Filter"
            description="All environmental hazard notices and incident alerts for this criteria have been resolved or acknowledged."
          />
        )}
      </div>

      {/* Modal: Broadcast Alert (Simulation) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-red-500" />
                <h3 className="text-base font-bold text-white">
                  Broadcast Alert (Simulation)
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-3.5">
              {formError && (
                <div className="rounded-lg bg-red-950/60 border border-red-500/40 p-2.5 text-xs text-red-300 flex items-center gap-2">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Alert Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Critical Fuel Moisture Deficit — Sierra Sector Alpha"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Alert Category *
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as AlertCategory)}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Severity *
                  </label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as AlertSeverity)}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                  >
                    <option value="EXTREME">EXTREME</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Location / Sector *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Risk Score (0–100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newRiskScore}
                    onChange={(e) => setNewRiskScore(Number(e.target.value))}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Alert Message & Situational Assessment *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe the nature of the emergency threat, dry wind gust speeds, and ignition indices..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Recommended Response Action
                </label>
                <input
                  type="text"
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-red-500/60"
                />
              </div>

              {/* Environmental Telemetry Snapshot */}
              <div className="rounded-lg bg-slate-950/80 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">
                  Environmental Telemetry Snapshot
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400">Temp (°C)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newTemp}
                      onChange={(e) => setNewTemp(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 px-2 py-1 text-xs text-slate-200 border border-slate-700 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Humidity (%)</label>
                    <input
                      type="number"
                      value={newHumidity}
                      onChange={(e) => setNewHumidity(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 px-2 py-1 text-xs text-slate-200 border border-slate-700 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Wind (km/h)</label>
                    <input
                      type="number"
                      value={newWind}
                      onChange={(e) => setNewWind(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 px-2 py-1 text-xs text-slate-200 border border-slate-700 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400">Rainfall (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newRain}
                      onChange={(e) => setNewRain(Number(e.target.value))}
                      className="w-full rounded bg-slate-900 px-2 py-1 text-xs text-slate-200 border border-slate-700 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-red-950/50"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{isSubmitting ? "Broadcasting..." : "Broadcast Alert"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
