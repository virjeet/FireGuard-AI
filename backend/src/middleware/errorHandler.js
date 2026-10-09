import { errorResponse } from "../utils/response.js";
import { logger } from "../utils/logger.js";

export function errorHandler(err, req, res, next) {
  logger.error(`${req.method} ${req.originalUrl} - Error: ${err.message}`, err.stack);
  const status = err.statusCode || err.status || 500;
  const message = err.message || "An unexpected error occurred on FireGuard API";
  return errorResponse(res, message, status, err.errors || null);
}

export function notFoundHandler(req, res, next) {
  return errorResponse(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
}
