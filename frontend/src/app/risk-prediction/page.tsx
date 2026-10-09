"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { api } from "@/lib/api";
import { RiskPredictionResponse, FactorAttribution } from "@/types";
import {
  Sparkles,
  Sliders,
  Thermometer,
  Droplets,
  Wind,
  Layers,
  Mountain,
  Leaf,
  CloudRain,
  Sprout,
  AlertTriangle,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Info,
  Server,
  Network,
  HelpCircle,
  BarChart3,
  BookOpen,
} from "lucide-react";

export default function RiskPredictionPage() {
  // Environmental Conditions Input Parameters
  const [temperature, setTemperature] = useState(36.5);
  const [humidity, setHumidity] = useState(14.0);
  const [windSpeed, setWindSpeed] = useState(4.2);
  const [rainfall, setRainfall] = useState(0.0);
  const [ndvi, setNdvi] = useState(0.32);
  const [soilMoisture, setSoilMoisture] = useState(12.0);
  const [elevation, setElevation] = useState(487.0);

  // Request & Execution State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RiskPredictionResponse | null>(null);
  const [globalShap, setGlobalShap] = useState<any>(null);

  // Load global explainability and trigger initial prediction
  useEffect(() => {
    executePrediction();
    api.getGlobalExplainability().then((data) => {
      setGlobalShap(data);
    }).catch((err) => {
      console.warn("Global explainability fetch error:", err);
    });
  }, []);

  const executePrediction = async (overrides?: Partial<{
    temperature: number;
    humidity: number;
    windSpeed: number;
    rainfall: number;
    ndvi: number;
    soilMoisture: number;
    elevation: number;
  }>) => {
    const t = overrides?.temperature ?? temperature;
    const h = overrides?.humidity ?? humidity;
    const w = overrides?.windSpeed ?? windSpeed;
    const r = overrides?.rainfall ?? rainfall;
    const n = overrides?.ndvi ?? ndvi;
    const s = overrides?.soilMoisture ?? soilMoisture;
    const e = overrides?.elevation ?? elevation;

    setIsLoading(true);
    setError(null);

    try {
      const data = await api.predictRisk({
        temperature: Number(t),
        humidity: Number(h),
        windSpeed: Number(w),
        rainfall: Number(r),
        ndvi: Number(n),
        soilMoisture: Number(s),
        elevation: Number(e),
      });
      setResult(data);
    } catch (err: any) {
      console.error("Risk prediction error:", err);
      setError(
        err.message || "Failed to communicate with prediction service. Please verify that the Express backend and FastAPI ML microservice are active."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const applyPreset = (preset: "extreme" | "moderate" | "safe") => {
    let presetValues: {
      temperature: number;
      humidity: number;
      windSpeed: number;
      rainfall: number;
      ndvi: number;
      soilMoisture: number;
      elevation: number;
    };

    if (preset === "extreme") {
      presetValues = {
        temperature: 38.5,
        humidity: 9.5,
        windSpeed: 5.4,
        rainfall: 0.0,
        ndvi: 0.22,
        soilMoisture: 6.0,
        elevation: 650.0,
      };
    } else if (preset === "moderate") {
      presetValues = {
        temperature: 26.0,
        humidity: 42.0,
        windSpeed: 2.8,
        rainfall: 0.2,
        ndvi: 0.52,
        soilMoisture: 18.0,
        elevation: 480.0,
      };
    } else {
      presetValues = {
        temperature: 17.5,
        humidity: 78.0,
        windSpeed: 1.4,
        rainfall: 8.5,
        ndvi: 0.76,
        soilMoisture: 35.0,
        elevation: 320.0,
      };
    }

    setTemperature(presetValues.temperature);
    setHumidity(presetValues.humidity);
    setWindSpeed(presetValues.windSpeed);
    setRainfall(presetValues.rainfall);
    setNdvi(presetValues.ndvi);
    setSoilMoisture(presetValues.soilMoisture);
    setElevation(presetValues.elevation);

    executePrediction(presetValues);
  };

  // Safe accessor for local factors
  const factors: FactorAttribution[] = result?.topFactors || result?.shapAttribution || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="AI Wildfire Susceptibility Simulator & Explainable AI (SHAP)"
        description="Transparent machine learning inference powered by the Forest Survey of India (FSI) XGBoost risk model. Combines local prediction attribution with global model feature importance."
        badge="Phase 12 Explainable AI"
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Presets:</span>
            <button
              onClick={() => applyPreset("extreme")}
              className="rounded bg-red-950/70 border border-red-500/40 px-2.5 py-1 text-xs font-bold text-red-400 hover:bg-red-900/60 transition-colors"
            >
              Diablo Winds (Extreme)
            </button>
            <button
              onClick={() => applyPreset("moderate")}
              className="rounded bg-amber-950/70 border border-amber-500/40 px-2.5 py-1 text-xs font-bold text-amber-400 hover:bg-amber-900/60 transition-colors"
            >
              Seasonal Average
            </button>
            <button
              onClick={() => applyPreset("safe")}
              className="rounded bg-emerald-950/70 border border-emerald-500/40 px-2.5 py-1 text-xs font-bold text-emerald-400 hover:bg-emerald-900/60 transition-colors"
            >
              Cool / Wet Monsoon
            </button>
          </div>
        }
      />

      {/* Main Grid: Input Sliders + Local Prediction Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Environmental Conditions Input Parameters */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Environmental Conditions
              </h3>
            </div>
            <button
              onClick={() => applyPreset("extreme")}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="space-y-5">
            {/* 1. Temperature Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Thermometer className="h-3.5 w-3.5 text-red-400" />
                  Temperature:
                </span>
                <span className="font-mono font-bold text-white">
                  {temperature.toFixed(1)}°C
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="45"
                step="0.5"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0°C (Cold)</span>
                <span>24.8°C (Dataset Median)</span>
                <span>45°C (Extreme Heat)</span>
              </div>
            </div>

            {/* 2. Humidity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Droplets className="h-3.5 w-3.5 text-cyan-400" />
                  Humidity:
                </span>
                <span className="font-mono font-bold text-white">
                  {humidity.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="95"
                step="1"
                value={humidity}
                onChange={(e) => setHumidity(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>5% (Arid Desiccation)</span>
                <span>49.8% (Dataset Median)</span>
                <span>95% (Saturated)</span>
              </div>
            </div>

            {/* 3. Wind Velocity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Wind className="h-3.5 w-3.5 text-amber-400" />
                  Wind Velocity:
                </span>
                <span className="font-mono font-bold text-white">
                  {windSpeed.toFixed(1)} m/s ({(windSpeed * 3.6).toFixed(1)} km/h)
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="9.0"
                step="0.1"
                value={windSpeed}
                onChange={(e) => setWindSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0.5 m/s (Light Breeze)</span>
                <span>2.45 m/s (Dataset Median)</span>
                <span>9.0 m/s (Gale-spread)</span>
              </div>
            </div>

            {/* 4. Rainfall Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <CloudRain className="h-3.5 w-3.5 text-blue-400" />
                  Rainfall:
                </span>
                <span className="font-mono font-bold text-white">
                  {rainfall.toFixed(1)} mm
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="0.5"
                value={rainfall}
                onChange={(e) => setRainfall(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0 mm (Prolonged Dry)</span>
                <span>15 mm (Light Showers)</span>
                <span>50 mm (Heavy Drench)</span>
              </div>
            </div>

            {/* 5. Vegetation (NDVI) Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Leaf className="h-3.5 w-3.5 text-emerald-400" />
                  Vegetation Condition (NDVI):
                </span>
                <span className="font-mono font-bold text-white">
                  {ndvi.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.02"
                value={ndvi}
                onChange={(e) => setNdvi(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0.10 (Cured / Dry Canopy)</span>
                <span>0.57 (Healthy Median)</span>
                <span>0.95 (Dense Forest)</span>
              </div>
            </div>

            {/* 6. Soil Moisture Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Sprout className="h-3.5 w-3.5 text-yellow-400" />
                  Soil Moisture:
                </span>
                <span className="font-mono font-bold text-white">
                  {soilMoisture.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="45"
                step="1"
                value={soilMoisture}
                onChange={(e) => setSoilMoisture(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>5% (Depleted Root-zone)</span>
                <span>20% (Typical)</span>
                <span>40% (Saturated)</span>
              </div>
            </div>

            {/* 7. Elevation Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Mountain className="h-3.5 w-3.5 text-indigo-400" />
                  Elevation:
                </span>
                <span className="font-mono font-bold text-white">
                  {elevation.toFixed(0)} m
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="2500"
                step="25"
                value={elevation}
                onChange={(e) => setElevation(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>50 m (Plains)</span>
                <span>487 m (Median Altitude)</span>
                <span>2500 m (High Mountain)</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => executePrediction()}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 hover:from-red-500 hover:to-amber-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition-all disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isLoading ? "Running End-to-End Prediction..." : "Analyze Wildfire Risk"}</span>
          </button>
        </div>

        {/* Right Column: Local Prediction & Local Explanation */}
        <div className="lg:col-span-5 space-y-6">
          {isLoading && !result && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-8">
              <LoadingState message="Dispatching inference to FastAPI XGBoost model via Node backend..." />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4">
              <ErrorState
                title="Inference Connection Error"
                message={error}
                onRetry={() => executePrediction()}
              />
            </div>
          )}

          {result && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-6 space-y-6">
              {/* Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    LOCAL PREDICTION EXPLANATION
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                    <Server className="h-3 w-3 text-cyan-400" />
                    <span>{result.model || result.modelName || "FireGuard-XGBoost-Risk-v2.0"}</span>
                    {result.isDemo && (
                      <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-400">
                        FALLBACK
                      </span>
                    )}
                  </div>
                </div>
                <RiskBadge score={result.riskScore} size="lg" />
              </div>

              {/* Score Display */}
              <div className="text-center py-2">
                <div className="inline-flex items-baseline gap-2">
                  <span className="text-6xl font-extrabold font-mono tracking-tight text-white">
                    {result.riskScore}
                  </span>
                  <span className="text-slate-400 font-semibold text-xl">/ 100</span>
                </div>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                    Risk Category:
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
                      result.riskCategory === "EXTREME"
                        ? "bg-red-500/20 text-red-400 border border-red-500/40"
                        : result.riskCategory === "HIGH"
                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/40"
                        : result.riskCategory === "MODERATE"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                        : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    }`}
                  >
                    {result.riskCategory}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    (Confidence: {((result.confidence || 0.85) * 100).toFixed(0)}%)
                  </span>
                </div>
              </div>

              {/* Natural Language Explanation */}
              <div className="rounded-lg bg-slate-950 p-4 border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Info className="h-3.5 w-3.5" />
                  <span>Simple Language Explanation</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {result.explanation}
                </p>
              </div>

              {/* Local SHAP Waterfall Attribution */}
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Top Factors Increasing & Mitigating Risk
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                    TreeExplainer Local
                  </span>
                </div>

                <div className="space-y-2.5">
                  {factors.map((factor, idx) => {
                    const isIncrease = factor.direction === "increases_risk" || factor.impact.startsWith("+");
                    const absVal = Math.min(
                      100,
                      Math.max(10, Math.round(parseFloat(factor.impact.replace(/[^0-9.-]/g, "")) || 20) * 2)
                    );

                    return (
                      <div key={idx} className="bg-slate-950/50 rounded-lg p-2.5 border border-slate-800/80">
                        <div className="flex justify-between items-center text-xs mb-1.5">
                          <span className="text-slate-300 font-medium flex items-center gap-1.5">
                            {isIncrease ? (
                              <TrendingUp className="h-3.5 w-3.5 text-red-400" />
                            ) : (
                              <TrendingDown className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            <span className="capitalize">{factor.feature}</span>
                            <span className="text-[11px] font-mono text-slate-500">
                              (observed: {factor.value})
                            </span>
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              isIncrease ? "text-red-400" : "text-emerald-400"
                            }`}
                          >
                            {factor.impact}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isIncrease
                                ? "bg-gradient-to-r from-orange-500 to-red-500"
                                : "bg-gradient-to-r from-teal-500 to-emerald-500"
                            }`}
                            style={{ width: `${Math.min(100, absVal)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mandatory Causality Caveat Notice */}
              <div className="rounded-lg bg-slate-950/80 p-3.5 border border-amber-900/40 flex items-start gap-2.5 text-xs text-slate-300">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-amber-300">Scientific Causality Disclaimer:</span>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    SHAP feature attribution measures the mathematical weight each variable contributed to the model's prediction score. <strong>SHAP does not prove real-world causality.</strong> Environmental conditions are correlated with wildfire occurrence based on 120,894 historical FSI records.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GLOBAL MODEL EXPLANATION SECTION */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <div>
              <h3 className="text-base font-bold uppercase tracking-wider text-white">
                GLOBAL MODEL EXPLANATION
              </h3>
              <p className="text-xs text-slate-400">
                How the XGBoost model evaluates features across the entire Forest Survey of India dataset (96,716 training records)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/60 px-3 py-1.5 rounded-lg border border-cyan-800/40">
            <span>ROC-AUC: 0.9432</span>
            <span>•</span>
            <span>F1: 0.8756</span>
          </div>
        </div>

        {/* Global SHAP Importance Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              feature: "Humidity (Relative)",
              key: "humidity",
              importance: 1.6068,
              percent: 100,
              desc: "Primary global driver. Atmospheric moisture deficit strongly accelerates fuel drying.",
              icon: Droplets,
              color: "cyan",
            },
            {
              feature: "Temperature (Ambient)",
              key: "temperature",
              importance: 0.6696,
              percent: 42,
              desc: "Secondary global driver. Elevated midday temperature preheats vegetative fuels.",
              icon: Thermometer,
              color: "red",
            },
            {
              feature: "NDVI (Canopy Health)",
              key: "NDVI",
              importance: 0.3851,
              percent: 24,
              desc: "Vegetation curing index. Lower NDVI indicates dried, desiccated brown foliage.",
              icon: Leaf,
              color: "emerald",
            },
            {
              feature: "Wind Speed (Surface)",
              key: "windSpeed",
              importance: 0.3035,
              percent: 19,
              desc: "Oxygen supply & flame tilt. Higher wind accelerates fire line spread rate.",
              icon: Wind,
              color: "amber",
            },
            {
              feature: "Terrain Elevation",
              key: "elevation",
              importance: 0.2268,
              percent: 14,
              desc: "Microclimate altitude. Mountainous terrain channels thermal winds and exposure.",
              icon: Mountain,
              color: "indigo",
            },
            {
              feature: "Rainfall (Precipitation)",
              key: "rainfall",
              importance: 0.2006,
              percent: 12,
              desc: "Immediate dampening factor. Recent rainfall temporarily suppresses ignition.",
              icon: CloudRain,
              color: "blue",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-lg bg-slate-950/60 p-4 border border-slate-800 space-y-2.5"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white font-bold flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-cyan-400" />
                    {item.feature}
                  </span>
                  <span className="font-mono text-cyan-300 font-bold">
                    {item.importance.toFixed(4)}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Global Interpretation Explanatory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-lg bg-slate-950/80 p-4 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <BookOpen className="h-4 w-4" />
              <span>How Global SHAP Works</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Global feature importance is calculated by averaging the absolute SHAP values (|SHAP|) across 24,178 held-out test records. It reflects the overall reliance of the tree ensemble on each environmental factor across diverse climates in India.
            </p>
          </div>

          <div className="rounded-lg bg-slate-950/80 p-4 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <HelpCircle className="h-4 w-4" />
              <span>Difference: Global vs Local Explanation</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Global explanation</strong> describes how the model behaves across thousands of fires in general. <strong>Local explanation</strong> isolates why the model predicted a specific score for your current slider inputs right now.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
