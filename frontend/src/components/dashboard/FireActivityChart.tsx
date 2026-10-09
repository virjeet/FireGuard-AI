"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { ChartCard } from "@/components/ui/ChartCard";
import { FireActivityPoint } from "@/types";

export interface FireActivityChartProps {
  data: FireActivityPoint[];
}

export const FireActivityChart: React.FC<FireActivityChartProps> = ({
  data,
}) => {
  return (
    <ChartCard
      title="Weekly Fire Activity & Containment"
      subtitle="Satellite-detected anomalies vs field-contained incidents"
      badge="VIIRS SATELLITE"
    >
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="day"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800 shadow-xl text-xs space-y-1">
                      <p className="font-mono text-slate-400">{label}</p>
                      <p className="font-semibold text-orange-400">
                        Hotspots Detected: {payload[0]?.value}
                      </p>
                      <p className="text-emerald-400">
                        Contained Incidents: {payload[1]?.value}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="hotspotsDetected"
              name="Detected Hotspots"
              fill="#f97316"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="containedEvents"
              name="Contained Incidents"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex items-center justify-center gap-6 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded bg-orange-500" />
          <span>New Detections</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded bg-emerald-500" />
          <span>Contained Events</span>
        </div>
      </div>
    </ChartCard>
  );
};
