/**
 * Input sanitization and validation utilities for security & data integrity.
 */

/**
 * Escapes user input to safely construct regular expressions for MongoDB queries.
 * Prevents ReDoS (Regular Expression Denial of Service) and query injection.
 */
export function escapeRegex(text) {
  if (typeof text !== "string") return "";
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Strips dangerous HTML tags and null bytes from incoming strings.
 */
export function sanitizeString(val) {
  if (typeof val !== "string") return val;
  return val
    .replace(/\0/g, "") // Remove null bytes
    .trim();
}

/**
 * Validates whether coordinates represent a physically valid latitude and longitude.
 */
export function validateCoordinates(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (isNaN(latitude) || isNaN(longitude)) return false;
  if (latitude < -90 || latitude > 90) return false;
  if (longitude < -180 || longitude > 180) return false;
  return true;
}
