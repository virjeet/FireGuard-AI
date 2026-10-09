import { riskService } from "./src/services/riskService.js";

async function testFullChain() {
  console.log("=== Testing Phase 8: Risk Prediction E2E Pipeline ===");

  const testPayload = {
    temperature: 37.0,
    humidity: 12.0,
    windSpeed: 4.5,
    rainfall: 0.0,
    elevation: 500.0,
    ndvi: 0.28,
    soilMoisture: 8.0,
  };

  console.log("Sending payload to riskService.predictRisk:", testPayload);
  const result = await riskService.predictRisk(testPayload);

  console.log("\n--- INFERENCE RESULT ---");
  console.log("Risk Score:", result.riskScore, "/ 100");
  console.log("Risk Category:", result.riskCategory);
  console.log("Model:", result.model);
  console.log("Is Demo:", result.isDemo);
  console.log("Confidence:", result.confidence);
  console.log("Explanation:", result.explanation);
  console.log("Top Factors (SHAP):", JSON.stringify(result.topFactors, null, 2));

  if (result.riskScore > 0 && result.topFactors && result.topFactors.length > 0) {
    console.log("\n[SUCCESS] E2E Risk Prediction Pipeline Verified!");
    process.exit(0);
  } else {
    console.error("\n[FAILURE] Missing expected fields in prediction response.");
    process.exit(1);
  }
}

testFullChain().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
