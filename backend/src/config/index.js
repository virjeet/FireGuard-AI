import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || "development",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  mlServiceUrl: process.env.ML_SERVICE_URL || "http://localhost:8000",
  enableDemoData: process.env.ENABLE_DEMO_DATA !== "false",
  mongoUri: process.env.MONGODB_URI || "",
};
