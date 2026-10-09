import { EnvironmentalDataProvider } from "./EnvironmentalDataProvider.js";
import { EnvironmentalObservation } from "../models/EnvironmentalObservation.js";
import { mockStore } from "../models/mockStore.js";
import { isDbConnected } from "../db/connection.js";

/**
 * Mock Environmental Data Provider
 *
 * Supplies synthetic environmental observations and simulated sensor mesh telemetry.
 * IMPORTANT: Explicitly marked as DEMO DATA to prevent misinterpretation as live operational feeds.
 */
export class MockEnvironmentalDataProvider extends EnvironmentalDataProvider {
  constructor() {
    super("MockEnvironmentalDataProvider");
  }

  /**
   * Fetch environmental data for a designated location.
   *
   * @param {string} location - Location identifier or sector key
   * @param {Object} [options]
   * @returns {Promise<Object>} Consistent environmental telemetry payload
   */
  async getEnvironmentalData(location, options = {}) {
    const key = (location || "").toLowerCase().trim();

    // 1. Attempt retrieval from MongoDB EnvironmentalObservation collection
    if (isDbConnected()) {
      try {
        const obs = await EnvironmentalObservation.findOne({ locationId: key })
          .sort({ timestamp: -1 })
          .lean();

        if (obs) {
          return {
            location: obs.locationId,
            locationName: obs.location,
            temperature: Number(obs.temperature ?? 30.0),
            humidity: Number(obs.humidity ?? 20.0),
            windSpeed: Number(obs.windSpeed ?? 25.0),
            windDirection: obs.windDirection || "NE (45°)",
            rainfall: Number(obs.rainfall ?? 0.0),
            soilMoisture: Number(obs.soilMoisture ?? 12.0),
            ndvi: Number(obs.ndvi ?? 0.32),
            droughtIndex: Number(obs.droughtCode ?? 480),
            fineFuelMoistureCode: Number(obs.fineFuelMoistureCode ?? 85.0),
            vegetationCondition: obs.vegetationCondition || "Dry brush & mixed timber",
            isDemo: true,
            dataSource: "DEMO DATA (Simulated Sensor Mesh)",
            provider: this.providerName,
            lastUpdated: obs.timestamp ? new Date(obs.timestamp).toISOString() : new Date().toISOString(),
          };
        }
      } catch (err) {
        // Continue to fallback on DB read issue
      }
    }

    // 2. Fallback to in-memory mockStore predefined environments
    const mockEnv = mockStore.environments[key];
    if (mockEnv) {
      return {
        location: mockEnv.locationId,
        locationName: mockEnv.locationName,
        temperature: Number(mockEnv.temperature ?? 32.0),
        humidity: Number(mockEnv.humidity ?? 15.0),
        windSpeed: Number(mockEnv.windSpeed ?? 35.0),
        windDirection: mockEnv.windDirection || "NNE (25°)",
        rainfall: Number(mockEnv.rainfall ?? 0.0),
        soilMoisture: Number(mockEnv.soilMoisture ?? 8.5),
        ndvi: Number(mockEnv.ndviVegetationIndex ?? 0.28),
        droughtIndex: Number(mockEnv.droughtCode ?? 520),
        fineFuelMoistureCode: Number(mockEnv.fineFuelMoistureCode ?? 92.4),
        vegetationCondition: mockEnv.vegetationCondition || "Desiccated conifer undergrowth",
        isDemo: true,
        dataSource: "DEMO DATA (In-Memory Simulation Store)",
        provider: this.providerName,
        lastUpdated: new Date().toISOString(),
      };
    }

    // 3. Dynamic default synthesis for arbitrary locations
    return {
      location: key || "unassigned-sector",
      locationName: `Sector: ${location || "Ad-Hoc Location"}`,
      temperature: 31.5,
      humidity: 22.0,
      windSpeed: 28.0,
      windDirection: "NE (45°)",
      rainfall: 0.0,
      soilMoisture: 14.0,
      ndvi: 0.35,
      droughtIndex: 450,
      fineFuelMoistureCode: 84.0,
      vegetationCondition: "Moderately dry undergrowth",
      isDemo: true,
      dataSource: "DEMO DATA (Synthesized Prototype)",
      provider: this.providerName,
      lastUpdated: new Date().toISOString(),
    };
  }
}
