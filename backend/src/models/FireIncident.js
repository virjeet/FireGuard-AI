import mongoose from "mongoose";

const environmentalConditionsSchema = new mongoose.Schema(
  {
    temperature: { type: Number },
    humidity: { type: Number },
    windSpeed: { type: Number },
    windDirection: { type: String },
    rainfall: { type: Number, default: 0 },
    soilMoisture: { type: Number },
    ndvi: { type: Number },
    droughtIndex: { type: Number },
  },
  { _id: false }
);

// Phase 10: CV detection workflow statuses (uppercase) + legacy statuses (mixed case)
const INCIDENT_STATUSES = [
  "DETECTED",
  "UNDER REVIEW",
  "ACTIVE",
  "MONITORED",
  "RESOLVED",
  // Legacy — backward compat
  "Active",
  "Contained",
  "Under Investigation",
  "Extinguished",
];

const fireIncidentSchema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    detectedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    detectionConfidence: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    severity: {
      type: String,
      enum: ["LOW", "MODERATE", "HIGH", "EXTREME"],
      required: true,
      index: true,
    },
    fireArea: {
      type: Number,
      min: 0,
      default: 0,
      comment: "Estimated burn footprint in hectares",
    },
    imageUrl: {
      type: String,
      default: null,
    },
    // Phase 10: origin of this incident record
    sourceType: {
      type: String,
      enum: ["CV_DETECTION", "MANUAL", "SENSOR"],
      default: "CV_DETECTION",
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      default: "DETECTED",
      index: true,
    },
    environmentalConditions: {
      type: environmentalConditionsSchema,
      default: () => ({}),
    },
    containmentPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    detectedBy: {
      type: String,
      default: "AI Vision System",
    },
    evacuationStatus: {
      type: String,
      enum: ["None", "Warning", "Ordered", "Lifted"],
      default: "None",
    },
    location: {
      type: String,
      trim: true,
    },
    // Phase 10: human operator verification notes
    verificationNotes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "fire_incidents",
  }
);

fireIncidentSchema.index({ severity: 1, detectedAt: -1 });
fireIncidentSchema.index({ status: 1, severity: 1 });
fireIncidentSchema.index({ sourceType: 1 });

export const FireIncident = mongoose.model("FireIncident", fireIncidentSchema);
