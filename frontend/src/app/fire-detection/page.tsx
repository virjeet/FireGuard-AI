"use client";

import React, { useState, useRef, useCallback } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { api } from "@/lib/api";
import { FireDetectionResponse } from "@/types";
import {
  Camera,
  UploadCloud,
  Flame,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  MapPin,
  Send,
  ExternalLink,
  Loader2,
  ImageIcon,
} from "lucide-react";
import Link from "next/link";

// ---------------------------------------------------------------------------
// Static demo preset samples (no real API call)
// ---------------------------------------------------------------------------
interface DemoSample {
  id: string;
  name: string;
  category: string;
  previewUrl: string;
  result: FireDetectionResponse;
}

const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "demo-1",
    name: "Aerial Forest Ridge Active Flame",
    category: "Drone Surveillance Feed",
    previewUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    result: {
      imageId: "demo-001",
      filename: "aerial_forest_fire.jpg",
      isDemo: true,
      fireDetected: true,
      detectionCount: 2,
      severity: "HIGH",
      processingTimeMs: 38,
      modelVersion: "DEMO-OpenCV-v1.0",
      disclaimer:
        "DEMO MODE — OpenCV heuristic detector. No custom fire-detection model has been loaded. All detections are labeled as potential and require human verification.",
      detections: [
        {
          label: "Potential Fire Front",
          confidence: 91.4,
          boundingBox: { x1: 480, y1: 252, x2: 780, y2: 468, width: 300, height: 216 },
          displayBox: { top: "35%", left: "40%", width: "25%", height: "30%" },
        },
        {
          label: "Dense Smoke Plume",
          confidence: 84.8,
          boundingBox: { x1: 360, y1: 108, x2: 900, y2: 360, width: 540, height: 252 },
          displayBox: { top: "15%", left: "30%", width: "45%", height: "35%" },
        },
      ],
    },
  },
  {
    id: "demo-2",
    name: "Valley Pyro-Cumulus Smoke Flare",
    category: "Watchtower Sensor",
    previewUrl:
      "https://images.unsplash.com/photo-1602984338060-bfddce132ebc?auto=format&fit=crop&w=1200&q=80",
    result: {
      imageId: "demo-002",
      filename: "smoke_flare.jpg",
      isDemo: true,
      fireDetected: true,
      detectionCount: 1,
      severity: "MODERATE",
      processingTimeMs: 34,
      modelVersion: "DEMO-OpenCV-v1.0",
      disclaimer:
        "DEMO MODE — OpenCV heuristic detector. No custom fire-detection model has been loaded.",
      detections: [
        {
          label: "Early Smoke Column",
          confidence: 78.6,
          boundingBox: { x1: 540, y1: 180, x2: 780, y2: 468, width: 240, height: 288 },
          displayBox: { top: "25%", left: "45%", width: "20%", height: "40%" },
        },
      ],
    },
  },
  {
    id: "demo-3",
    name: "Intact Boreal Canopy (Clean Baseline)",
    category: "Satellite Feed",
    previewUrl:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    result: {
      imageId: "demo-003",
      filename: "clean_forest.jpg",
      isDemo: true,
      fireDetected: false,
      detectionCount: 0,
      severity: "NONE",
      processingTimeMs: 29,
      modelVersion: "DEMO-OpenCV-v1.0",
      disclaimer:
        "DEMO MODE — OpenCV heuristic detector. No custom fire-detection model has been loaded.",
      detections: [],
    },
  },
];

// ---------------------------------------------------------------------------
// Severity color helper
// ---------------------------------------------------------------------------
function detectionColor(label: string, idx: number): string {
  const s = label.toLowerCase();
  if (s.includes("fire") || s.includes("flame")) return "#ef4444";
  if (s.includes("smoke") || s.includes("plume") || s.includes("column")) return "#f97316";
  return ["#f59e0b", "#a855f7", "#06b6d4"][idx % 3];
}

function severityBadgeClass(sev: string): string {
  switch (sev.toUpperCase()) {
    case "EXTREME":
      return "bg-red-950 text-red-300 border-red-500/50";
    case "HIGH":
      return "bg-orange-950 text-orange-300 border-orange-500/50";
    case "MODERATE":
      return "bg-amber-950 text-amber-300 border-amber-500/50";
    case "LOW":
      return "bg-yellow-950 text-yellow-300 border-yellow-500/40";
    default:
      return "bg-emerald-950 text-emerald-300 border-emerald-500/40";
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function FireDetectionPage() {
  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Detection result
  const [result, setResult] = useState<FireDetectionResponse | null>(null);
  const [showBoxes, setShowBoxes] = useState(true);
  const [activeImageUrl, setActiveImageUrl] = useState<string>(DEMO_SAMPLES[0].previewUrl);

  // Demo samples (no upload needed)
  const [selectedDemoId, setSelectedDemoId] = useState<string | null>("demo-1");

  // Incident form
  const [incidentName, setIncidentName] = useState("");
  const [incidentLat, setIncidentLat] = useState("");
  const [incidentLng, setIncidentLng] = useState("");
  const [incidentStatus, setIncidentStatus] = useState("DETECTED");
  const [incidentSeverity, setIncidentSeverity] = useState("");
  const [incidentArea, setIncidentArea] = useState("");
  const [incidentNotes, setIncidentNotes] = useState("");
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);
  const [dispatchError, setDispatchError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialise display with first demo sample
  React.useEffect(() => {
    setResult(DEMO_SAMPLES[0].result);
    setActiveImageUrl(DEMO_SAMPLES[0].previewUrl);
    prefillForm(DEMO_SAMPLES[0].result);
  }, []);

  function prefillForm(r: FireDetectionResponse) {
    if (r.fireDetected) {
      setIncidentSeverity(r.severity || "MODERATE");
      setIncidentArea(
        r.detections[0]
          ? String(Math.round(r.detections[0].confidence * 0.8))
          : "0"
      );
    }
  }

  // ------ file handling ------
  const handleFile = useCallback((file: File) => {
    setUploadedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setAnalyzeError(null);
    setSelectedDemoId(null);
    setDispatchSuccess(null);
    setDispatchError(null);
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  // ------ demo sample selection ------
  const handleDemoSelect = (sample: DemoSample) => {
    setSelectedDemoId(sample.id);
    setUploadedFile(null);
    setPreviewUrl(null);
    setAnalyzeError(null);
    setDispatchSuccess(null);
    setDispatchError(null);
    setResult(null);
    setIsAnalyzing(true);
    setTimeout(() => {
      setResult(sample.result);
      setActiveImageUrl(sample.previewUrl);
      setIsAnalyzing(false);
      prefillForm(sample.result);
      if (sample.result.fireDetected) {
        setIncidentName(sample.name);
      }
    }, 500);
  };

  // ------ real upload + detection ------
  const handleAnalyze = async () => {
    if (!uploadedFile) return;
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setResult(null);
    setDispatchSuccess(null);
    try {
      const data: FireDetectionResponse = await api.detectFire(uploadedFile);
      setResult(data);
      setActiveImageUrl(previewUrl!);
      prefillForm(data);
      if (data.fireDetected) {
        setIncidentName(uploadedFile.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
      }
    } catch (err: any) {
      setAnalyzeError(err.message || "Analysis failed. Is the ML service running?");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ------ dispatch incident ------
  const handleDispatch = async () => {
    if (!result) return;
    setIsDispatching(true);
    setDispatchError(null);
    setDispatchSuccess(null);
    try {
      const payload = {
        name: incidentName || "Unverified CV Detection",
        latitude: parseFloat(incidentLat) || 37.5,
        longitude: parseFloat(incidentLng) || -119.5,
        severity: (incidentSeverity || result.severity || "MODERATE").toUpperCase(),
        status: incidentStatus,
        detectionConfidence: result.detections[0]?.confidence ?? null,
        fireArea: parseFloat(incidentArea) || 0,
        sourceType: "CV_DETECTION",
        detectedBy: "AI Vision System (FireGuard Phase 9)",
        verificationNotes: incidentNotes || null,
        environmentalConditions: {},
      };
      const created = await api.createIncident(payload);
      setDispatchSuccess(created.id || "—");
    } catch (err: any) {
      setDispatchError(err.message || "Failed to dispatch incident.");
    } finally {
      setIsDispatching(false);
    }
  };

  const imageToShow = previewUrl || activeImageUrl;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Computer Vision Fire & Smoke Detection"
        description="Near real-time optical image analysis for early flame fronts and smoke plume signatures. All detections are labeled as potential and require human operator verification."
        badge="Vision Model — OpenCV + YOLO (DEMO MODE)"
        actions={
          <button
            onClick={() => setShowBoxes((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            {showBoxes ? <EyeOff className="h-3.5 w-3.5 text-cyan-400" /> : <Eye className="h-3.5 w-3.5 text-cyan-400" />}
            <span>{showBoxes ? "Hide Bounding Boxes" : "Show Bounding Boxes"}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ======================== LEFT — Image Canvas ======================== */}
        <div className="lg:col-span-8 space-y-4">
          {/* Image + overlay */}
          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950 min-h-[380px] flex items-center justify-center">
            {imageToShow ? (
              <img
                src={imageToShow}
                alt="Detection target"
                className="w-full h-auto max-h-[520px] object-cover rounded-xl"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-500 py-16">
                <ImageIcon className="h-12 w-12" />
                <span className="text-xs">Upload an image or select a demo feed</span>
              </div>
            )}

            {/* Bounding box overlays */}
            {showBoxes && !isAnalyzing && result?.detections.map((det, i) => {
              const box = det.displayBox;
              if (!box) return null;
              const color = detectionColor(det.label, i);
              return (
                <div
                  key={i}
                  style={{
                    top: box.top,
                    left: box.left,
                    width: box.width,
                    height: box.height,
                    borderColor: color,
                    boxShadow: `0 0 12px ${color}55`,
                  }}
                  className="absolute border-2 rounded animate-pulse"
                >
                  <span
                    style={{ backgroundColor: color }}
                    className="absolute -top-6 left-0 rounded px-1.5 py-0.5 text-[10px] font-mono font-bold text-white shadow flex items-center gap-1"
                  >
                    {det.label} — {det.confidence.toFixed(1)}%
                  </span>
                </div>
              );
            })}

            {/* Processing overlay */}
            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
                <span className="text-xs font-mono text-slate-300">Executing inference pipeline…</span>
              </div>
            )}

            {/* HUD badges */}
            {result?.isDemo && (
              <div className="absolute top-3 left-3 rounded-lg bg-amber-600/90 px-2.5 py-1 text-xs font-bold text-white border border-amber-400/50 backdrop-blur-md">
                DEMO DATA — OpenCV Heuristic
              </div>
            )}
            {result && !result.isDemo && (
              <div className="absolute top-3 left-3 rounded-lg bg-emerald-700/90 px-2.5 py-1 text-xs font-bold text-white border border-emerald-400/50 backdrop-blur-md">
                LIVE MODEL — Custom YOLO Weights
              </div>
            )}
            {result && (
              <div className="absolute top-3 right-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-mono text-cyan-400 border border-slate-800 backdrop-blur-md">
                {result.processingTimeMs}ms — {result.modelVersion}
              </div>
            )}
          </div>

          {/* Upload zone */}
          <div
            className={`rounded-xl border-2 border-dashed transition-all cursor-pointer p-6 text-center ${
              isDragging
                ? "border-amber-500 bg-amber-500/10"
                : "border-slate-700 hover:border-amber-500/50 bg-slate-950/40"
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/tiff"
              className="hidden"
              onChange={onInputChange}
            />
            <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            {uploadedFile ? (
              <div className="space-y-1">
                <div className="text-xs font-semibold text-emerald-400">{uploadedFile.name}</div>
                <div className="text-[10px] text-slate-400">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB — Click to change
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleAnalyze(); }}
                  disabled={isAnalyzing}
                  className="mt-3 flex items-center gap-2 mx-auto rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-1.5 text-xs font-bold text-white"
                >
                  {isAnalyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                  {isAnalyzing ? "Analyzing…" : "Run Detection"}
                </button>
              </div>
            ) : (
              <>
                <div className="text-xs font-semibold text-slate-200">Upload Aerial or Drone Imagery</div>
                <p className="text-[10px] text-slate-400 mt-1">Drag & drop or click — JPEG, PNG, WEBP, TIFF up to 15 MB</p>
              </>
            )}
          </div>

          {analyzeError && (
            <div className="rounded-lg bg-red-950/50 border border-red-500/40 p-3 flex items-start gap-2 text-xs text-red-300">
              <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{analyzeError}</span>
            </div>
          )}

          {/* Demo preset gallery */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Demo Feeds & Test Images</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEMO_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleDemoSelect(s)}
                  className={`text-left rounded-lg p-2.5 border transition-all ${
                    selectedDemoId === s.id
                      ? "bg-slate-800 border-red-500/60 shadow-lg"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="font-bold text-xs text-white truncate">{s.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{s.category}</div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono">
                    <span className={s.result.fireDetected ? "text-red-400" : "text-emerald-400"}>
                      {s.result.detectionCount} Target(s)
                    </span>
                    <span className="text-slate-400">{s.result.processingTimeMs}ms</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ======================== RIGHT — Detection + Incident Form ======================== */}
        <div className="lg:col-span-4 space-y-4">
          {/* Detection result panel */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Detection Breakdown</h3>
              {result && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${severityBadgeClass(result.severity)}`}>
                  {result.severity}
                </span>
              )}
            </div>

            {result ? (
              result.fireDetected ? (
                <div className="space-y-3">
                  <div className="rounded-lg bg-red-950/40 border border-red-500/30 p-3 flex items-center gap-2">
                    <Flame className="h-4 w-4 text-red-400 shrink-0" />
                    <span className="text-xs font-bold text-red-300">Potential Fire Detected</span>
                  </div>
                  {result.detections.map((det, i) => {
                    const color = detectionColor(det.label, i);
                    return (
                      <div key={i} className="rounded-lg bg-slate-950/80 p-3 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-white">{det.label}</span>
                          <span style={{ color }} className="font-mono font-bold text-xs">
                            Detection Confidence: {det.confidence.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div style={{ width: `${det.confidence}%`, backgroundColor: color }} className="h-full rounded-full" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg bg-emerald-950/40 p-4 border border-emerald-800/40 text-center space-y-2">
                  <ShieldCheck className="h-8 w-8 text-emerald-400 mx-auto" />
                  <div className="text-xs font-bold text-emerald-400">No Anomalies Detected</div>
                  <p className="text-[11px] text-slate-400">Canopy thermal gradient matches non-ignition forest baseline.</p>
                </div>
              )
            ) : (
              <div className="text-center text-xs text-slate-500 py-4">
                Upload an image or select a demo feed to run detection.
              </div>
            )}

            {/* Disclaimer */}
            <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 flex items-start gap-2 text-xs text-slate-400">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong>Scientific Disclaimer:</strong> Detections are labeled as{" "}
                <em>potential</em> and must be verified by a qualified operator before any emergency response is initiated.
              </span>
            </div>
          </div>

          {/* Phase 10 — Incident Verification Form */}
          {result?.fireDetected && (
            <div className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-5 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <CheckCircle2 className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">Verify & Dispatch Incident</h3>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                A computer-vision detection is <strong>not</strong> a confirmed wildfire.
                Complete this form to create an official incident record with status{" "}
                <code className="bg-slate-800 px-1 rounded text-amber-300">DETECTED</code> or higher.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Incident Name *</label>
                  <input
                    value={incidentName}
                    onChange={(e) => setIncidentName(e.target.value)}
                    placeholder="e.g. North Ridge CV Detection Alpha"
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Latitude *</label>
                    <input
                      value={incidentLat}
                      onChange={(e) => setIncidentLat(e.target.value)}
                      placeholder="e.g. 37.5"
                      className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Longitude *</label>
                    <input
                      value={incidentLng}
                      onChange={(e) => setIncidentLng(e.target.value)}
                      placeholder="e.g. -119.5"
                      className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Severity</label>
                    <select
                      value={incidentSeverity}
                      onChange={(e) => setIncidentSeverity(e.target.value)}
                      className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MODERATE">MODERATE</option>
                      <option value="HIGH">HIGH</option>
                      <option value="EXTREME">EXTREME</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Initial Status</label>
                    <select
                      value={incidentStatus}
                      onChange={(e) => setIncidentStatus(e.target.value)}
                      className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                    >
                      <option value="DETECTED">DETECTED</option>
                      <option value="UNDER REVIEW">UNDER REVIEW</option>
                      <option value="ACTIVE">ACTIVE</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Estimated Fire Area (ha)</label>
                  <input
                    value={incidentArea}
                    onChange={(e) => setIncidentArea(e.target.value)}
                    placeholder="0"
                    type="number"
                    min="0"
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Verification Notes</label>
                  <textarea
                    value={incidentNotes}
                    onChange={(e) => setIncidentNotes(e.target.value)}
                    placeholder="Operator observation notes…"
                    rows={3}
                    className="w-full rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-200 border border-slate-700 focus:outline-none focus:border-amber-500/60 resize-none"
                  />
                </div>

                <button
                  onClick={handleDispatch}
                  disabled={isDispatching || !incidentName}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-950/50"
                >
                  {isDispatching ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {isDispatching ? "Dispatching…" : "Verify & Dispatch Incident"}
                </button>
              </div>

              {/* Success banner */}
              {dispatchSuccess && (
                <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="h-4 w-4" />
                    Incident Dispatched — ID: {dispatchSuccess}
                  </div>
                  <div className="flex gap-3 text-[11px]">
                    <Link href="/incidents" className="flex items-center gap-1 text-cyan-400 hover:underline">
                      <ExternalLink className="h-3 w-3" /> View in Incidents
                    </Link>
                    <Link href="/risk-map" className="flex items-center gap-1 text-cyan-400 hover:underline">
                      <MapPin className="h-3 w-3" /> View on Risk Map
                    </Link>
                  </div>
                </div>
              )}

              {dispatchError && (
                <div className="rounded-lg bg-red-950/50 border border-red-500/40 p-3 text-xs text-red-300 flex items-start gap-2">
                  <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  {dispatchError}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
