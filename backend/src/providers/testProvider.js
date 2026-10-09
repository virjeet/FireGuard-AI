import { getEnvironmentalProvider, MockEnvironmentalDataProvider } from "./index.js";

async function runProviderTest() {
  console.log("=== Testing Environmental Data Provider Abstraction Layer ===");

  const provider = getEnvironmentalProvider();
  console.log(`Active Provider: ${provider.providerName}`);

  const testLocations = ["sierra-nevada", "socal-chaparral", "pnw-cascades", "unknown-zone"];

  let allPassed = true;

  for (const loc of testLocations) {
    const data = await provider.getEnvironmentalData(loc);
    console.log(`\nLocation query: [${loc}]`);
    console.log(`- Resolved Location Name: ${data.locationName}`);
    console.log(`- Temperature: ${data.temperature} °C`);
    console.log(`- Humidity: ${data.humidity} %`);
    console.log(`- Wind Speed: ${data.windSpeed} km/h (${data.windDirection})`);
    console.log(`- Rainfall: ${data.rainfall} mm`);
    console.log(`- Soil Moisture: ${data.soilMoisture} %`);
    console.log(`- NDVI: ${data.ndvi}`);
    console.log(`- Drought Index: ${data.droughtIndex}`);
    console.log(`- Is Demo: ${data.isDemo}`);
    console.log(`- Data Source: ${data.dataSource}`);
    console.log(`- Provider: ${data.provider}`);

    // Validate required fields
    const requiredFields = [
      "temperature",
      "humidity",
      "windSpeed",
      "windDirection",
      "rainfall",
      "soilMoisture",
      "ndvi",
      "droughtIndex",
      "isDemo",
      "dataSource",
    ];

    for (const field of requiredFields) {
      if (data[field] === undefined || data[field] === null) {
        console.error(`❌ Missing field: ${field}`);
        allPassed = false;
      }
    }

    if (data.isDemo !== true) {
      console.error(`❌ isDemo should be true for mock provider`);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log("\n✅ All provider tests passed successfully!");
  } else {
    console.error("\n❌ Some provider tests failed!");
    process.exit(1);
  }
}

runProviderTest().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
