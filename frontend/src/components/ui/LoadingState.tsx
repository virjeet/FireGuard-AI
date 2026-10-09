import React from "react";
import { Loader2, Radio, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  title?: string;
  message?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = "Analyzing Telemetry & Satellite Feeds...",
  message = "Synthesizing atmospheric rasters, AI susceptibility models, and live sensors.",
  className,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-slate-950/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl",
        className
      )}
    >
      <div className="relative flex items-center justify-center mb-5">
        {/* Radar wave pulse rings */}
        <div className="h-16 w-16 rounded-full border border-orange-500/20 animate-ping absolute" />
        <div className="h-12 w-12 rounded-full border border-cyan-500/30 animate-pulse absolute" />
        <div className="h-10 w-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center relative shadow-lg">
          <Loader2 className="h-5 w-5 text-orange-400 animate-spin" />
        </div>
      </div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400">
          AI TELEMETRY IN PROGRESS
        </span>
      </div>
      <h4 className="text-base font-bold text-white tracking-wide">{title}</h4>
      <p className="mt-1 text-xs text-slate-400 max-w-sm leading-relaxed">{message}</p>
    </div>
  );
};
