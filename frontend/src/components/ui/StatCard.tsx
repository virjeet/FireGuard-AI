import React from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  icon: LucideIcon;
  variant?: "danger" | "warning" | "success" | "neutral";
  subtitle?: string;
  badgeText?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  delta,
  deltaLabel = "vs yesterday",
  icon: Icon,
  variant = "neutral",
  subtitle,
  badgeText,
  className,
}) => {
  const variantStyles = {
    danger: {
      border: "border-red-500/30 hover:border-red-500/60",
      glow: "shadow-[0_0_20px_rgba(239,68,68,0.12)]",
      iconBg: "bg-red-500/15 text-red-400 border border-red-500/30",
      accentBar: "bg-red-500",
    },
    warning: {
      border: "border-amber-500/30 hover:border-amber-500/60",
      glow: "shadow-[0_0_20px_rgba(245,158,11,0.12)]",
      iconBg: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
      accentBar: "bg-amber-500",
    },
    success: {
      border: "border-emerald-500/30 hover:border-emerald-500/60",
      glow: "shadow-[0_0_20px_rgba(16,185,129,0.12)]",
      iconBg: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
      accentBar: "bg-emerald-500",
    },
    neutral: {
      border: "border-slate-800 hover:border-slate-700",
      glow: "shadow-none",
      iconBg: "bg-slate-800/80 text-slate-300 border border-slate-700/50",
      accentBar: "bg-slate-600",
    },
  };

  const v = variantStyles[variant];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-slate-900/80 p-5 backdrop-blur-md transition-all duration-200 border",
        v.border,
        v.glow,
        className
      )}
    >
      <div className={cn("absolute top-0 left-0 right-0 h-[2px]", v.accentBar)} />
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {title}
            </p>
            {badgeText && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                {badgeText}
              </span>
            )}
          </div>
          <h3 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-white font-mono">
            {value}
          </h3>
        </div>
        <div className={cn("rounded-lg p-2.5", v.iconBg)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {(delta !== undefined || subtitle) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold",
                delta > 0
                  ? variant === "success"
                    ? "text-emerald-400"
                    : "text-red-400"
                  : delta < 0
                  ? variant === "danger"
                    ? "text-emerald-400"
                    : "text-amber-400"
                  : "text-slate-400"
              )}
            >
              {delta > 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
          {subtitle ? (
            <span className="text-slate-400">{subtitle}</span>
          ) : (
            deltaLabel && <span className="text-slate-400">{deltaLabel}</span>
          )}
        </div>
      )}
    </div>
  );
};
