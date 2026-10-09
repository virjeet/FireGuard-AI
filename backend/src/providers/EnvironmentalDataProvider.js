/**
 * Base Abstract Interface for Environmental Data Providers
 *
 * All environmental data providers (Mock, WeatherAPI, NASA Satellite, Copernicus, etc.)
 * must inherit from this class and implement the `getEnvironmentalData` method.
 */
export class EnvironmentalDataProvider {
  /**
   * @param {string} providerName - Unique identifier for the provider instance
   */
  constructor(providerName = "BaseEnvironmentalDataProvider") {
    if (new.target === EnvironmentalDataProvider) {
      throw new TypeError("Cannot construct EnvironmentalDataProvider instances directly. Subclass must be used.");
    }
    this.providerName = providerName;
  }

  /**
   * Retrieve environmental telemetry for a designated sector or location.
   *
   * @param {string} location - Location slug or name (e.g. 'sierra-nevada', 'socal-chaparral')
   * @param {Object} [options] - Optional query parameters (e.g. coordinates, timeRange)
   * @returns {Promise<{
   *   location: string,
   *   locationName: string,
   *   temperature: number,
   *   humidity: number,
   *   windSpeed: number,
   *   windDirection: string,
   *   rainfall: number,
   *   soilMoisture: number,
   *   ndvi: number,
   *   droughtIndex: number,
   *   fineFuelMoistureCode?: number,
   *   vegetationCondition?: string,
   *   isDemo: boolean,
   *   dataSource: string,
   *   provider: string,
   *   lastUpdated: string
   * }>} Standardized environmental telemetry object
   */
  async getEnvironmentalData(location, options = {}) {
    throw new Error(`getEnvironmentalData() not implemented in ${this.constructor.name}`);
  }
}
