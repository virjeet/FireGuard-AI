"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { ChartCard } from "@/components/ui/ChartCard";
import { RiskTrendPoint } from "@/types";

export interface RiskTrendChartProps {
  data: RiskTrendPoint[];
}

export const RiskTrendChart: React.FC<RiskTrendChartProps> = ({ data }) => {
  return (
    <ChartCard
      title="Wildfire Risk Index Trend (24h)"
      subtitle="Model-calculated susceptibility vs historical baseline"
      badge="SHAP WEIGHTED"
    >
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="time"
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
              domain={[0, 100]}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800 shadow-xl text-xs space-y-1">
                      <p className="font-mono text-slate-400">{label}</p>
                      <p className="font-semibold text-red-400">
                        Estimated Risk: {payload[0]?.value} / 100
                      </p>
                      <p className="text-amber-400">
                        Historical Baseline: {payload[1]?.value} / 100
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="estimatedRisk"
              name="Estimated Risk"
              stroke="#ef4444"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#riskGradient)"
            />
            <Area
              type="monotone"
              dataKey="historicalBaseline"
              name="Historical Baseline"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#baselineGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex items-center justify-center gap-6 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2 w-4 rounded bg-red-500" />
          <span>Estimated Susceptibility</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-amber-400 border-dashed" />
          <span>Historical Seasonal Baseline</span>
        </div>
      </div>
    </ChartCard>
  );
};
