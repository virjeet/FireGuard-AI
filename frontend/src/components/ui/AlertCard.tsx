import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  CloudRain,
  ShieldCheck,
  Radio,
} from "lucide-react";
import { Alert } from "@/types";
import { cn } from "@/lib/utils";

export interface AlertCardProps {
  alert: Alert;
  onResolve?: (id: string) => void;
  className?: string;
  compact?: boolean;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onResolve,
  className,
  compact = false,
}) => {
  const isResolved =
    alert.status?.toUpperCase() === "RESOLVED" ||
    alert.status?.toLowerCase() === "resolved";

  // Category styles
  const categoryConfig: Record<string, { badge: string; border: string; accent: string; icon: any; iconColor: string }> = {
    "EXTREME RISK": {
      badge: "bg-red-950/80 text-red-300 border-red-500/50",
      border: "border-red-900/50 hover:border-red-600/70",
      accent: "border-l-4 border-l-red-500",
      icon: AlertCircle,
      iconColor: "text-red-400",
    },
    "HIGH RISK": {
      badge: "bg-orange-950/80 text-orange-300 border-orange-500/50",
      border: "border-orange-900/50 hover:border-orange-600/70",
      accent: "border-l-4 border-l-orange-500",
      icon: AlertTriangle,
      iconColor: "text-orange-400",
    },
    "POTENTIAL FIRE DETECTED": {
      badge: "bg-purple-950/80 text-purple-300 border-purple-500/50",
      border: "border-purple-900/50 hover:border-purple-600/70",
      accent: "border-l-4 border-l-purple-500",
      icon: Radio,
      iconColor: "text-purple-400",
    },
    "ACTIVE INCIDENT": {
      badge: "bg-rose-950/80 text-rose-300 border-rose-500/50",
      border: "border-rose-900/50 hover:border-rose-600/70",
      accent: "border-l-4 border-l-rose-500",
      icon: AlertCircle,
      iconColor: "text-rose-400",
    },
    "SEVERITY INCREASE": {
      badge: "bg-amber-950/80 text-amber-300 border-amber-500/50",
      border: "border-amber-900/50 hover:border-amber-600/70",
      accent: "border-l-4 border-l-amber-500",
      icon: AlertTriangle,
      iconColor: "text-amber-400",
    },
    "ENVIRONMENTAL WARNING": {
      badge: "bg-cyan-950/80 text-cyan-300 border-cyan-500/50",
      border: "border-cyan-900/50 hover:border-cyan-600/70",
      accent: "border-l-4 border-l-cyan-500",
      icon: Bell,
      iconColor: "text-cyan-400",
    },
  };

  const cfg =
    categoryConfig[alert.category || "ENVIRONMENTAL WARNING"] ||
    categoryConfig["ENVIRONMENTAL WARNING"];
  const Icon = isResolved ? ShieldCheck : cfg.icon;

  const env = alert.environmentalFactors;

  return (
    <div
      className={cn(
        "rounded-xl bg-slate-900/90 p-4 border transition-all space-y-3",
        isResolved
          ? "border-slate-800 opacity-75 border-l-4 border-l-emerald-500"
          : cn(cfg.border, cfg.accent),
        className
      )}
    >
      {/* Header Line */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div
            className={cn(
              "mt-0.5 shrink-0",
              isResolved ? "text-emerald-400" : cfg.iconColor
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] text-slate-400">
                {alert.alertId || alert.id}
              </span>

              {/* Category Badge */}
              <span
                className={cn(
                  "rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border",
                  isResolved
                    ? "bg-slate-800 text-slate-400 border-slate-700"
                    : cfg.badge
                )}
              >
                {alert.category || "ENVIRONMENTAL WARNING"}
              </span>

              {/* Severity Badge */}
              <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 border border-slate-700">
                {alert.severity}
              </span>

              {/* Status Badge */}
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase border",
                  isResolved
                    ? "bg-emerald-950/60 text-emerald-400 border-emerald-500/40"
                    : "bg-red-950/60 text-red-400 border-red-500/40 animate-pulse"
                )}
              >
                {isResolved ? "RESOLVED" : "ACTIVE"}
              </span>
            </div>

            <h4 className="mt-1 text-sm font-semibold text-white">
              {alert.title}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-end sm:self-start">
          <div className="font-mono text-xs font-bold text-slate-300 text-right">
            Risk Score:{" "}
            <span
              className={
                alert.riskScore >= 80
                  ? "text-red-400"
                  : alert.riskScore >= 60
                  ? "text-orange-400"
                  : "text-amber-400"
              }
            >
              {alert.riskScore}/100
            </span>
          </div>

          {!isResolved && onResolve && (
            <button
              onClick={() => onResolve(alert.alertId || alert.id)}
              className="flex items-center gap-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 px-2.5 py-1 text-[11px] font-bold text-emerald-300 transition-all shadow-sm"
              title="Mark alert as resolved"
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Resolve</span>
            </button>
          )}
        </div>
      </div>

      {/* Message */}
      <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>

      {/* Location & Timestamp */}
      <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
        <div className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium text-slate-300">
            {alert.location || alert.region}
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
          <Clock className="h-3 w-3 text-slate-500" />
          <span>{alert.timestamp || alert.createdAt || "Recent"}</span>
        </div>

        {alert.resolvedAt && (
          <div className="flex items-center gap-1 font-mono text-[10px] text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            <span>Resolved: {new Date(alert.resolvedAt).toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      {/* Environmental Factors Chips */}
      {env && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
          <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">
            Telemetry:
          </span>

          {env.temperature !== undefined && (
            <span className="flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 text-slate-300 border border-slate-800">
              <Thermometer className="h-3 w-3 text-red-400" />
              <span>{env.temperature}°C</span>
            </span>
          )}

          {env.humidity !== undefined && (
            <span className="flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 text-slate-300 border border-slate-800">
              <Droplets className="h-3 w-3 text-cyan-400" />
              <span>{env.humidity}% RH</span>
            </span>
          )}

          {env.windSpeed !== undefined && (
            <span className="flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 text-slate-300 border border-slate-800">
              <Wind className="h-3 w-3 text-amber-400" />
              <span>
                {env.windSpeed} km/h {env.windDirection || ""}
              </span>
            </span>
          )}

          {env.rainfall !== undefined && (
            <span className="flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 text-slate-300 border border-slate-800">
              <CloudRain className="h-3 w-3 text-blue-400" />
              <span>{env.rainfall} mm</span>
            </span>
          )}

          {env.droughtIndex !== undefined && (
            <span className="rounded bg-slate-950 px-2 py-0.5 text-amber-300 border border-slate-800">
              DC: {env.droughtIndex}
            </span>
          )}
        </div>
      )}

      {/* Recommended Action */}
      {!compact && alert.recommendedAction && (
        <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80 text-xs">
          <span className="font-semibold text-amber-400">Response Directive: </span>
          <span className="text-slate-300">{alert.recommendedAction}</span>
        </div>
      )}
    </div>
  );
};
