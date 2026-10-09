import mongoose from "mongoose";
import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";

let isConnected = false;

export async function connectDB() {
  if (!config.mongoUri) {
    logger.warn("⚠️  MONGODB_URI not set — running with in-memory mock store only.");
    return false;
  }

  if (isConnected) {
    logger.info("MongoDB already connected.");
    return true;
  }

  try {
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;
    logger.info("✅ MongoDB connected — database: fireguard");

    mongoose.connection.on("disconnected", () => {
      isConnected = false;
      logger.warn("⚠️  MongoDB disconnected.");
    });

    mongoose.connection.on("reconnected", () => {
      isConnected = true;
      logger.info("🔄 MongoDB reconnected.");
    });

    return true;
  } catch (err) {
    logger.warn(`⚠️  MongoDB connection failed: ${err.message}`);
    logger.warn("   Continuing with in-memory mock store (fallback mode).");
    return false;
  }
}

export async function disconnectDB() {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info("MongoDB disconnected gracefully.");
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
