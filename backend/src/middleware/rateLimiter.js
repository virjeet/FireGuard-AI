/**
 * In-memory sliding-window rate limiter middleware for production security.
 * Protects against API flood, automated scraping, and denial of service.
 */

class MemoryRateLimiter {
  constructor(windowMs = 15 * 60 * 1000, maxRequests = 500) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.requests = new Map(); // ip -> Array of timestamps

    // Periodically clean up stale records every 5 minutes
    this.cleanupTimer = setInterval(() => {
      const now = Date.now();
      for (const [ip, timestamps] of this.requests.entries()) {
        const valid = timestamps.filter((t) => now - t < this.windowMs);
        if (valid.length === 0) {
          this.requests.delete(ip);
        } else {
          this.requests.set(ip, valid);
        }
      }
    }, 5 * 60 * 1000);

    // Ensure timer doesn't hold node process open during shutdown/tests
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  middleware(customMax = null) {
    return (req, res, next) => {
      // Allow bypass in test environment
      if (process.env.NODE_ENV === "test") {
        return next();
      }

      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
        req.socket.remoteAddress ||
        "127.0.0.1";

      const now = Date.now();
      const limit = customMax || this.maxRequests;

      let timestamps = this.requests.get(ip) || [];
      // Remove timestamps outside current sliding window
      timestamps = timestamps.filter((t) => now - t < this.windowMs);

      const remaining = Math.max(0, limit - timestamps.length);
      const resetTime = Math.ceil((now + this.windowMs) / 1000);

      res.setHeader("RateLimit-Limit", limit);
      res.setHeader("RateLimit-Remaining", remaining);
      res.setHeader("RateLimit-Reset", resetTime);

      if (timestamps.length >= limit) {
        res.setHeader("Retry-After", Math.ceil(this.windowMs / 1000));
        return res.status(429).json({
          success: false,
          message: "Too many requests from this IP. Please try again after 15 minutes.",
          timestamp: new Date().toISOString(),
        });
      }

      timestamps.push(now);
      this.requests.set(ip, timestamps);
      next();
    };
  }
}

// Global default limiter: 500 requests per 15 minutes
export const globalRateLimiter = new MemoryRateLimiter(15 * 60 * 1000, 500).middleware();

// Stricter limiter for image uploads & detection: 60 requests per 15 minutes
export const strictRateLimiter = new MemoryRateLimiter(15 * 60 * 1000, 60).middleware();
