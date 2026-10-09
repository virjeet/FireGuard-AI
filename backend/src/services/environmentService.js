import { getEnvironmentalProvider } from "../providers/index.js";

/**
 * Environmental Service
 *
 * Dispatches requests to the active EnvironmentalDataProvider abstraction layer.
 */
export const environmentService = {
  /**
   * Get environmental telemetry for a location using the active provider.
   *
   * @param {string} location - Sector or location key
   * @param {Object} [options] - Additional provider options
   * @returns {Promise<Object>} Standardized environmental conditions object
   */
  getEnvironmentByLocation: async (location, options = {}) => {
    const provider = getEnvironmentalProvider();
    return await provider.getEnvironmentalData(location, options);
  },
};
