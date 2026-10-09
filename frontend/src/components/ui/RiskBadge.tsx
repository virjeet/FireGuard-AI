import React from "react";
import { RiskCategory } from "@/types";
import { cn } from "@/lib/utils";

interface RiskBadgeProps {
  level?: RiskCategory;
  score?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showDot?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  score,
  size = "md",
  className,
  showDot = true,
}) => {
  let computedLevel: RiskCategory = level || "LOW";

  if (score !== undefined) {
    if (score >= 85) computedLevel = "EXTREME";
    else if (score >= 70) computedLevel = "VERY HIGH";
    else if (score >= 50) computedLevel = "HIGH";
    else if (score >= 30) computedLevel = "MODERATE";
    else computedLevel = "LOW";
  }

  const styles: Record<
    RiskCategory,
    { badge: string; dot: string; label: string }
  > = {
    EXTREME: {
      badge: "bg-red-950/70 text-red-400 border-red-500/40 shadow-red-950/50",
      dot: "bg-red-500",
      label: "Extreme Risk",
    },
    "VERY HIGH": {
      badge: "bg-orange-950/70 text-orange-400 border-orange-500/40 shadow-orange-950/50",
      dot: "bg-orange-500",
      label: "Very High",
    },
    HIGH: {
      badge: "bg-amber-950/70 text-amber-400 border-amber-500/40 shadow-amber-950/50",
      dot: "bg-amber-500",
      label: "High Risk",
    },
    MODERATE: {
      badge: "bg-yellow-950/70 text-yellow-300 border-yellow-500/30",
      dot: "bg-yellow-400",
      label: "Moderate",
    },
    LOW: {
      badge: "bg-emerald-950/70 text-emerald-400 border-emerald-500/40",
      dot: "bg-emerald-400",
      label: "Low Risk",
    },
  };

  const current = styles[computedLevel];

  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs font-medium gap-1.5",
    md: "px-2.5 py-1 text-xs font-semibold gap-2 tracking-wide",
    lg: "px-3.5 py-1.5 text-sm font-bold gap-2.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border shadow-sm transition-colors",
        current.badge,
        sizeClasses[size],
        className
      )}
    >
      {showDot && (
        <span className="relative flex h-2 w-2">
          {["EXTREME", "VERY HIGH"].includes(computedLevel) && (
            <span
              className={cn(
                "absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping",
                current.dot
              )}
            />
          )}
          <span
            className={cn(
              "relative inline-flex h-2 w-2 rounded-full",
              current.dot
            )}
          />
        </span>
      )}
      <span>{current.label}</span>
      {score !== undefined && (
        <span className="opacity-75 font-mono">({score})</span>
      )}
    </span>
  );
};
