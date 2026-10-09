import mongoose from "mongoose";

const environmentalObservationSchema = new mongoose.Schema(
  {
    location: {
      type: String,
      required: true,
      trim: true,
    },
    locationId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    temperature: {
      type: Number,
      comment: "Degrees Celsius",
    },
    humidity: {
      type: Number,
      min: 0,
      max: 100,
      comment: "Relative humidity percentage",
    },
    windSpeed: {
      type: Number,
      min: 0,
      comment: "km/h",
    },
    windDirection: {
      type: String,
      trim: true,
    },
    rainfall: {
      type: Number,
      min: 0,
      default: 0,
      comment: "24h accumulated rainfall in mm",
    },
    soilMoisture: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
      comment: "Volumetric soil moisture %",
    },
    ndvi: {
      type: Number,
      min: -1,
      max: 1,
      comment: "Normalized Difference Vegetation Index",
    },
    droughtCode: {
      type: Number,
      comment: "Canadian FWI Drought Code (0-800)",
    },
    fineFuelMoistureCode: {
      type: Number,
      comment: "Canadian FWI Fine Fuel Moisture Code",
    },
    vegetationCondition: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "environmental_observations",
  }
);

// Most recent observation per location
environmentalObservationSchema.index({ locationId: 1, timestamp: -1 });

export const EnvironmentalObservation = mongoose.model(
  "EnvironmentalObservation",
  environmentalObservationSchema
);
