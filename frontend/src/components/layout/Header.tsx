"use client";

import React, { useState, useEffect } from "react";
import {
  Menu,
  Bell,
  Radio,
  Globe,
  RefreshCw,
  Flame,
  ShieldAlert,
  Sliders,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export interface HeaderProps {
  onMenuToggle: () => void;
  selectedSector?: string;
  onSectorChange?: (sector: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  selectedSector = "Dungarpur & Aravalli Sector (FSI)",
  onSectorChange,
}) => {
  const [time, setTime] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 md:px-6 backdrop-blur-xl">
      {/* Left items: Mobile toggle & Region selector */}
      <div className="flex items-center gap-3 md:gap-4">
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Sector / Region selector badge */}
        <div className="flex items-center gap-2 rounded-lg bg-slate-900/90 px-3 py-1.5 border border-slate-800">
          <Globe className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-xs font-semibold text-slate-200">
            {selectedSector}
          </span>
          <span className="rounded bg-amber-500/20 px-1.5 py-0.2 text-[9px] font-mono text-amber-400 border border-amber-500/30">
            SECTOR B
          </span>
        </div>

        {/* Tactical status pill (desktop) */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>SATELLITE DOWNLINK: FIRMS VIIRS/MODIS</span>
        </div>
      </div>

      {/* Right items: Threat Level, Clock, Actions, Alerts */}
      <div className="flex items-center gap-2.5 md:gap-4">
        {/* Threat Level Badge */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-lg bg-red-950/40 border border-red-500/30 px-2.5 py-1 text-xs">
          <Flame className="h-3.5 w-3.5 text-red-500 animate-bounce" />
          <span className="font-mono font-bold text-red-400">RED FLAG WARNING</span>
        </div>

        {/* Telemetry UTC Clock */}
        <div className="hidden md:flex items-center gap-1.5 rounded bg-slate-900 px-2 py-1 text-xs font-mono text-slate-400 border border-slate-800">
          <Radio className="h-3 w-3 text-cyan-400 animate-pulse" />
          <span>{time || "SYNCHRONIZING..."}</span>
        </div>

        {/* Refresh button */}
        <button
          onClick={handleRefresh}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-cyan-400 transition-colors border border-slate-800"
          title="Refresh Telemetry Feeds"
        >
          <RefreshCw
            className={cn("h-4 w-4", isRefreshing && "animate-spin text-cyan-400")}
          />
        </button>

        {/* Alert Bell */}
        <Link
          href="/alerts"
          className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition-colors border border-slate-800"
          title="Active Alerts"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-lg">
            3
          </span>
        </Link>

        {/* Hackathon Demo Tag */}
        <div className="rounded-lg bg-gradient-to-r from-amber-500/20 to-red-500/20 px-2.5 py-1 text-[11px] font-bold font-mono text-amber-400 border border-amber-500/40">
          DEMO ACTIVE
        </div>
      </div>
    </header>
  );
};
