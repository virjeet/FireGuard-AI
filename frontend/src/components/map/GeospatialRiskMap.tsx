"use client";

import React from "react";
import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/LoadingState";
import { ReactLeafletMapProps } from "./ReactLeafletMap";

const DynamicReactLeafletMap = dynamic(
  () => import("./ReactLeafletMap").then((mod) => mod.ReactLeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[640px] w-full items-center justify-center rounded-xl bg-slate-950 border border-slate-800">
        <LoadingState
          title="Loading OpenStreetMap GIS Raster Layers..."
          message="Synthesizing geospatial risk polygons, thermal fire markers, and live weather telemetry."
        />
      </div>
    ),
  }
);

export const GeospatialRiskMap: React.FC<ReactLeafletMapProps> = (props) => {
  return <DynamicReactLeafletMap {...props} />;
};
