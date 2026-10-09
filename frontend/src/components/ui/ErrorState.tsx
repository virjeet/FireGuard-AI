import React from "react";
import { AlertOctagon, RotateCw, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Telemetry Stream Disrupted",
  message,
  onRetry,
  className,
}) => {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center p-10 text-center rounded-2xl bg-red-950/20 border border-red-500/30 shadow-2xl backdrop-blur-xl",
        className
      )}
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="h-14 w-14 rounded-full bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
          <AlertOctagon className="h-7 w-7" />
        </div>
      </div>
      <div className="flex items-center gap-1.5 mb-1">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-400">
          OPERATIONAL STREAM ANOMALY
        </span>
      </div>
      <h4 className="text-base font-bold text-white tracking-wide">{title}</h4>
      <p className="mt-1 text-xs text-red-200/80 max-w-md leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-red-950/50 transition-all border border-red-400/30 active:scale-95"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>Retry Telemetry Connection</span>
        </button>
      )}
    </div>
  );
};
