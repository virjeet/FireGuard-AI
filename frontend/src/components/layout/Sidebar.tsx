"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  LayoutDashboard,
  Map,
  Sparkles,
  Camera,
  AlertOctagon,
  BarChart3,
  Bell,
  Settings,
  Info,
  Shield,
  Activity,
  Layers,
  Play,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

const NAV_ITEMS = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
  },
  {
    name: "Demo Scenario",
    href: "/demo",
    icon: Play,
    badge: "DEMO",
  },
  {
    name: "Risk Map",
    href: "/risk-map",
    icon: Map,
    badge: "Live",
  },
  {
    name: "Risk Prediction",
    href: "/risk-prediction",
    icon: Sparkles,
    badge: "AI",
  },
  {
    name: "Fire Detection",
    href: "/fire-detection",
    icon: Camera,
    badge: "Vision",
  },
  {
    name: "Incidents",
    href: "/incidents",
    icon: AlertOctagon,
    badge: "8",
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    badge: null,
  },
  {
    name: "Fire Spread",
    href: "/fire-spread",
    icon: Flame,
    badge: "Proto",
  },
  {
    name: "Alerts",
    href: "/alerts",
    icon: Bell,
    badge: "11",
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    badge: null,
  },
  {
    name: "About & Ethics",
    href: "/about",
    icon: Info,
    badge: null,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800/80 bg-slate-950/95 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800/80">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-red-600 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
              <Flame className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                FireGuard <span className="text-amber-500 font-mono">AI</span>
              </span>
              <p className="text-[10px] font-mono text-slate-400 leading-none">
                Wildfire Intelligence
              </p>
            </div>
          </Link>
        </div>

        {/* System Telemetry Indicator */}
        <div className="mx-3 my-3 rounded-lg bg-slate-900/90 p-2.5 border border-slate-800">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-400 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              SYSTEM STATUS
            </span>
            <span className="font-mono font-bold text-emerald-400 text-[10px]">
              ONLINE
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
            <span>MODE:</span>
            <span className="rounded bg-amber-500/10 text-amber-400 font-mono px-1 py-0.5 border border-amber-500/20">
              SIMULATED DEMO
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === "/dashboard" && pathname === "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold tracking-wide transition-all",
                  isActive
                    ? "bg-gradient-to-r from-red-600/20 to-amber-600/10 text-white border-l-4 border-l-red-500 border border-slate-700/40 shadow-sm"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      isActive
                        ? "text-red-400"
                        : "text-slate-400 group-hover:text-slate-300"
                    )}
                  />
                  <span>{item.name}</span>
                </div>

                {item.badge && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                      item.badge === "Live"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : item.badge === "AI" || item.badge === "Vision"
                        ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                        : "bg-red-500/20 text-red-400 border border-red-500/30"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer info & Disclaimer link */}
        <div className="border-t border-slate-800/80 p-3.5 text-center">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Shield className="h-3.5 w-3.5 text-amber-500" />
            <span>Climate AI Hackathon 2026</span>
          </div>
          <p className="mt-1 text-[9px] text-slate-400 leading-tight">
            Decision support prototype. Non-operational emergency advisory.
          </p>
        </div>
      </aside>
    </>
  );
};
