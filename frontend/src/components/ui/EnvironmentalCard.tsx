import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EnvironmentalCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  statusText?: string;
  statusLevel?: "critical" | "warning" | "optimal" | "neutral";
  detail?: string;
  className?: string;
}

export const EnvironmentalCard: React.FC<EnvironmentalCardProps> = ({
  title,
  value,
  unit,
  icon: Icon,
  statusText,
  statusLevel = "neutral",
  detail,
  className,
}) => {
  const statusStyles = {
    critical: {
      badge: "bg-red-950/80 text-red-400 border-red-500/40",
      accent: "text-red-400",
      border: "border-red-900/30",
    },
    warning: {
      badge: "bg-amber-950/80 text-amber-400 border-amber-500/40",
      accent: "text-amber-400",
      border: "border-amber-900/30",
    },
    optimal: {
      badge: "bg-emerald-950/80 text-emerald-400 border-emerald-500/40",
      accent: "text-emerald-400",
      border: "border-emerald-900/30",
    },
    neutral: {
      badge: "bg-slate-800 text-slate-300 border-slate-700",
      accent: "text-cyan-400",
      border: "border-slate-800",
    },
  };

  const current = statusStyles[statusLevel];

  return (
    <div
      className={cn(
        "rounded-xl bg-slate-900/70 p-4 border backdrop-blur-sm transition-all hover:bg-slate-900/90",
        current.border,
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className={cn("p-1.5 rounded-md bg-slate-800/80", current.accent)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold font-mono tracking-tight text-white">
          {value}
        </span>
        <span className="text-xs font-semibold text-slate-400">{unit}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        {statusText && (
          <span
            className={cn(
              "inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold border",
              current.badge
            )}
          >
            {statusText}
          </span>
        )}
        {detail && <span className="text-[11px] text-slate-400 truncate">{detail}</span>}
      </div>
    </div>
  );
};
