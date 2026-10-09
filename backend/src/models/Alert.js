import mongoose from "mongoose";

const environmentalFactorsSchema = new mongoose.Schema(
  {
    temperature: { type: Number },
    humidity: { type: Number },
    windSpeed: { type: Number },
    windDirection: { type: String },
    rainfall: { type: Number, default: 0 },
    droughtIndex: { type: Number },
  },
  { _id: false }
);

// Standardized Phase 13 Alert Categories
const ALERT_CATEGORIES = [
  "HIGH RISK",
  "EXTREME RISK",
  "POTENTIAL FIRE DETECTED",
  "ACTIVE INCIDENT",
  "SEVERITY INCREASE",
  "ENVIRONMENTAL WARNING",
];

const alertSchema = new mongoose.Schema(
  {
    alertId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ALERT_CATEGORIES,
      default: "ENVIRONMENTAL WARNING",
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: [
        "LOW",
        "MODERATE",
        "HIGH",
        "EXTREME",
        "Critical",
        "Warning",
        "Advisory",
        "Informational",
        "CRITICAL",
      ],
      required: true,
      index: true,
    },
    region: {
      type: String,
      trim: true,
      default: "Sector Focus Zone",
    },
    location: {
      type: String,
      trim: true,
      default: "Sector Focus Zone",
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 75,
    },
    environmentalFactors: {
      type: environmentalFactorsSchema,
      default: () => ({}),
    },
    recommendedAction: {
      type: String,
      default: "Monitor local meteorological radar feeds and maintain communication channels.",
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "RESOLVED", "ACKNOWLEDGED", "active", "resolved", "acknowledged"],
      default: "ACTIVE",
      index: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolvedBy: {
      type: String,
      default: null,
    },
    relatedIncidentId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "alerts",
  }
);

// Compound index: fast retrieval by status & creation time
alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ category: 1, severity: 1 });

export const Alert = mongoose.model("Alert", alertSchema);
export { ALERT_CATEGORIES };
