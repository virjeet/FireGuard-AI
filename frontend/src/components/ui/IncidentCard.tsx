import React from "react";
import { Flame, MapPin, Radio, Clock, ShieldCheck, AlertCircle } from "lucide-react";
import { Incident } from "@/types";
import { cn } from "@/lib/utils";

export interface IncidentCardProps {
  incident: Incident;
  onClick?: () => void;
  className?: string;
  compact?: boolean;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onClick,
  className,
  compact = false,
}) => {
  const severityColors: Record<string, string> = {
    // Backend uppercase values
    EXTREME: "text-red-400 bg-red-950/60 border-red-500/40",
    HIGH: "text-orange-400 bg-orange-950/60 border-orange-500/40",
    MODERATE: "text-amber-400 bg-amber-950/60 border-amber-500/40",
    LOW: "text-emerald-400 bg-emerald-950/60 border-emerald-500/40",
    // Legacy mixed-case
    Critical: "text-red-400 bg-red-950/60 border-red-500/40",
    High: "text-orange-400 bg-orange-950/60 border-orange-500/40",
    Moderate: "text-amber-400 bg-amber-950/60 border-amber-500/40",
    Low: "text-emerald-400 bg-emerald-950/60 border-emerald-500/40",
  };

  const statusColors: Record<string, string> = {
    // Phase 10
    DETECTED: "text-purple-400 bg-purple-500/10 border-purple-500/30",
    "UNDER REVIEW": "text-amber-400 bg-amber-500/10 border-amber-500/30",
    ACTIVE: "text-red-400 bg-red-500/10 border-red-500/30",
    MONITORED: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    RESOLVED: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    // Legacy
    Active: "text-red-400 bg-red-500/10 border-red-500/30",
    Contained: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    "Under Investigation": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
    Extinguished: "text-slate-400 bg-slate-800 border-slate-700",
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative rounded-xl border border-slate-800/80 bg-slate-900/80 p-4 transition-all hover:border-slate-700 hover:bg-slate-900",
        onClick && "cursor-pointer",
        incident.severity === "Critical" && "border-l-4 border-l-red-500",
        incident.severity === "High" && "border-l-4 border-l-orange-500",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-slate-400">{incident.id}</span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-semibold border",
                severityColors[incident.severity]
              )}
            >
              {incident.severity}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-medium border",
                statusColors[incident.status]
              )}
            >
              {incident.status}
            </span>
          </div>
          <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
            {incident.name}
          </h4>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono shrink-0">
          <Clock className="h-3 w-3" />
          <span>{incident.detectedAt}</span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span className="truncate max-w-[200px]">{incident.location}</span>
        </div>
        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
          <Radio className="h-3 w-3 text-cyan-400" />
          <span>{incident.detectedBy}</span>
        </div>
      </div>

      {!compact && (
        <div className="mt-3 border-t border-slate-800/80 pt-3">
          <div className="flex justify-between items-center text-xs mb-1.5">
            <span className="text-slate-400">Containment:</span>
            <span className="font-mono font-semibold text-slate-200">
              {incident.containmentPercentage}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                incident.containmentPercentage > 75
                  ? "bg-emerald-500"
                  : incident.containmentPercentage > 40
                  ? "bg-amber-500"
                  : "bg-red-500"
              )}
              style={{ width: `${incident.containmentPercentage}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              Est. Area:{" "}
              <strong className="text-slate-200 font-mono">
                {incident.estimatedAreaHectares.toLocaleString()} ha
              </strong>
            </span>
            <span>
              Confidence:{" "}
              <strong className="text-cyan-400 font-mono">
                {incident.confidenceScore}%
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
