import mongoose from "mongoose";

const topFactorSchema = new mongoose.Schema(
  {
    feature: { type: String },
    impact: { type: String },
    weight: { type: Number },
  },
  { _id: false }
);

const inputFeaturesSchema = new mongoose.Schema(
  {
    temperature: { type: Number },
    humidity: { type: Number },
    windSpeed: { type: Number },
    droughtCode: { type: Number },
    slopeAngle: { type: Number },
    vegetationMoisture: { type: Number },
  },
  { _id: false }
);

const riskAssessmentSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locationId: {
      type: String,
      trim: true,
    },
    latitude: {
      type: Number,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskCategory: {
      type: String,
      enum: ["LOW", "MODERATE", "HIGH", "EXTREME"],
      required: true,
      index: true,
    },
    inputFeatures: {
      type: inputFeaturesSchema,
      default: () => ({}),
    },
    explanation: {
      type: String,
      default: "Estimated wildfire susceptibility. Decision-support prototype.",
    },
    topFactors: {
      type: [topFactorSchema],
      default: [],
    },
    model: {
      type: String,
      default: "FireGuard-XGBoost-FWI-v1.0 (Prototype)",
    },
    disclaimer: {
      type: String,
      default: "Estimated wildfire susceptibility. Decision-support prototype.",
    },
  },
  {
    timestamps: true,
    collection: "risk_assessments",
  }
);

// Most recent assessment per location
riskAssessmentSchema.index({ location: 1, timestamp: -1 });

export const RiskAssessment = mongoose.model("RiskAssessment", riskAssessmentSchema);
