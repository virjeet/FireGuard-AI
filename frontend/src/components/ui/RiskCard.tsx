import React from "react";
import { AlertTriangle, Flame, ShieldAlert } from "lucide-react";
import { RiskBadge } from "./RiskBadge";
import { cn, getRiskLevel } from "@/lib/utils";

export interface RiskCardProps {
  score: number;
  regionName?: string;
  subTitle?: string;
  factors?: { name: string; impact: "High" | "Moderate" | "Low"; score: number }[];
  caveat?: string;
  className?: string;
}

export const RiskCard: React.FC<RiskCardProps> = ({
  score,
  regionName = "Regional Composite",
  subTitle = "Estimated Wildfire Susceptibility",
  factors = [
    { name: "Fuel Moisture Deficit", impact: "High", score: 92 },
    { name: "Wind Spread Velocity", impact: "High", score: 84 },
    { name: "Thermal Anomalies", impact: "Moderate", score: 68 },
    { name: "Topographical Slope Slope", impact: "Moderate", score: 55 },
  ],
  caveat = "AI Decision Support: Prototype Susceptibility Index",
  className,
}) => {
  const risk = getRiskLevel(score);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-slate-900/90 p-5 border backdrop-blur-md transition-all",
        score >= 70 ? "border-red-500/40 shadow-[0_0_25px_rgba(239,68,68,0.15)]" : "border-slate-800",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {regionName}
          </span>
        </div>
        <RiskBadge score={score} size="sm" />
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
          {score}
        </span>
        <span className="text-sm font-medium text-slate-400">/ 100 Index</span>
      </div>

      <p className="mt-1 text-xs text-slate-300 font-medium">{subTitle}</p>

      {/* Visual Risk Meter Bar */}
      <div className="mt-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700",
              score >= 85
                ? "bg-gradient-to-r from-orange-500 to-red-600"
                : score >= 70
                ? "bg-gradient-to-r from-amber-500 to-orange-500"
                : score >= 50
                ? "bg-amber-500"
                : "bg-emerald-500"
            )}
            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-slate-400 font-mono">
          <span>Low (0)</span>
          <span>Moderate (50)</span>
          <span>Extreme (100)</span>
        </div>
      </div>

      {/* Contributing Drivers */}
      {factors && factors.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Primary Risk Drivers (SHAP Attribution)
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {factors.map((factor, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs rounded bg-slate-950/50 px-2.5 py-1.5 border border-slate-800/50"
              >
                <span className="text-slate-300">{factor.name}</span>
                <span
                  className={cn(
                    "font-mono font-bold text-[11px]",
                    factor.impact === "High"
                      ? "text-red-400"
                      : factor.impact === "Moderate"
                      ? "text-amber-400"
                      : "text-emerald-400"
                  )}
                >
                  +{factor.score}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Caveat rule compliance */}
      <div className="mt-4 rounded bg-slate-950/80 p-2 text-[10px] text-slate-400 border border-slate-800/60 flex items-center gap-1.5">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <span>{caveat}</span>
      </div>
    </div>
  );
};
