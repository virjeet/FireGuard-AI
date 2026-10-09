import express from "express";
import cors from "cors";
import morgan from "morgan";
import { config } from "./config/index.js";
import apiRouter from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { logger } from "./utils/logger.js";
import { connectDB, disconnectDB } from "./db/connection.js";

import { globalRateLimiter } from "./middleware/rateLimiter.js";

const app = express();

// CORS Configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (config.env === "development" || origin.includes("localhost")) {
      return callback(null, true);
    }
    if (origin === config.clientOrigin) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked access from origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request Logger
if (config.env !== "test") {
  app.use(morgan("dev"));
}

// Root landing endpoint
app.get("/", (req, res) => {
  res.json({
    name: "FireGuard AI REST API",
    status: "online",
    docs: "/api/health",
    version: "1.0.0",
    theme: "AI for Climate Change",
  });
});

// Mount Main REST API
app.use("/api", globalRateLimiter, apiRouter);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Bootstrap: connect DB then start HTTP server
async function bootstrap() {
  await connectDB();

  const server = app.listen(config.port, () => {
    logger.info(`🔥 FireGuard AI Backend Server running on port ${config.port}`);
    logger.info(`🌐 Environment: ${config.env}`);
    logger.info(`📡 Allowed Client Origin: ${config.clientOrigin}`);
  });

  // Process signal handlers
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Closing server...`);
    server.close(async () => {
      await disconnectDB();
      logger.info("Server closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

bootstrap();

export default app;
