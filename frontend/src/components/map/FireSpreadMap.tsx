"use client";

import React from "react";
import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/LoadingState";
import type { FireSpreadMapInnerProps } from "./FireSpreadMapInner";

/**
 * SSR-safe wrapper around FireSpreadMapInner.
 * Leaflet requires a browser DOM, so we use next/dynamic with ssr: false.
 */
const DynamicFireSpreadMapInner = dynamic(
  () =>
    import("./FireSpreadMapInner").then((mod) => mod.FireSpreadMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] w-full items-center justify-center rounded-xl bg-slate-950 border border-slate-800">
        <LoadingState
          title="Loading Fire Spread Visualization..."
          message="Computing directional spread zones from wind and terrain parameters."
        />
      </div>
    ),
  }
);

export const FireSpreadMap: React.FC<FireSpreadMapInnerProps> = (props) => {
  return <DynamicFireSpreadMapInner {...props} />;
};
