"use client";

import React from "react";
import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/LoadingState";
import { Incident, HotspotZone } from "@/types";

export interface RiskMapLeafletProps {
  center?: [number, number];
  zoom?: number;
  height?: string;
  incidents?: Incident[];
  hotspots?: HotspotZone[];
  selectedIncidentId?: string | null;
  onSelectIncident?: (incident: Incident) => void;
}

const DynamicLeaflet = dynamic(
  () =>
    import("./WildfireLeafletInner").then((mod) => mod.WildfireLeafletInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] w-full items-center justify-center rounded-xl bg-slate-950 border border-slate-800">
        <LoadingState
          title="Initializing Geospatial GIS Layers..."
          message="Loading dark satellite basemaps and active thermal anomalies."
        />
      </div>
    ),
  }
);

export const RiskMapLeaflet: React.FC<RiskMapLeafletProps> = (props) => {
  return <DynamicLeaflet {...props} />;
};
