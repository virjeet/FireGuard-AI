import { MockEnvironmentalDataProvider } from "./MockEnvironmentalDataProvider.js";
import { logger } from "../utils/logger.js";

/**
 * Registry of instantiated or available environmental data providers.
 */
const providerRegistry = new Map();

// Register default mock provider
const defaultMockProvider = new MockEnvironmentalDataProvider();
providerRegistry.set("mock", defaultMockProvider);
providerRegistry.set("default", defaultMockProvider);

/**
 * Register a custom environmental data provider instance (e.g. WeatherAPI, NASA Satellite, Copernicus)
 *
 * @param {string} name - Identifier for the provider
 * @param {import("./EnvironmentalDataProvider.js").EnvironmentalDataProvider} providerInstance
 */
export function registerEnvironmentalProvider(name, providerInstance) {
  providerRegistry.set(name.toLowerCase(), providerInstance);
  logger.info(`Registered environmental data provider: [${name}]`);
}

/**
 * Retrieve the active environmental data provider.
 * Reads process.env.ENVIRONMENTAL_PROVIDER if no name is provided.
 *
 * @param {string} [name] - Provider name ('mock', 'weatherapi', 'nasa', etc.)
 * @returns {import("./EnvironmentalDataProvider.js").EnvironmentalDataProvider}
 */
export function getEnvironmentalProvider(name) {
  const selectedName = (name || process.env.ENVIRONMENTAL_PROVIDER || "mock").toLowerCase();
  const provider = providerRegistry.get(selectedName);

  if (!provider) {
    logger.warn(`Provider [${selectedName}] not found. Falling back to default MockEnvironmentalDataProvider.`);
    return defaultMockProvider;
  }

  return provider;
}

export { EnvironmentalDataProvider } from "./EnvironmentalDataProvider.js";
export { MockEnvironmentalDataProvider } from "./MockEnvironmentalDataProvider.js";
