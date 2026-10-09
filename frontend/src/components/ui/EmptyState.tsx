import React from "react";
import { LucideIcon, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  badge?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = ShieldCheck,
  badge = "SECTOR SECURE",
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-slate-950/60 border border-slate-800/80 shadow-xl backdrop-blur-xl",
        className
      )}
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="h-14 w-14 rounded-full bg-slate-900 border border-slate-700/80 flex items-center justify-center text-slate-400 shadow-md">
          <Icon className="h-7 w-7 text-emerald-400" />
        </div>
      </div>
      {badge && (
        <span className="mb-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20">
          {badge}
        </span>
      )}
      <h4 className="text-base font-bold text-white tracking-wide mt-1">{title}</h4>
      <p className="mt-1 text-xs text-slate-400 max-w-sm leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
