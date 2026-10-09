import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { Alert } from "./src/models/Alert.js";
import { alertService } from "./src/services/alertService.js";

async function runTest() {
  console.log("=== Starting Phase 13 Alert System Integration Test ===");

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found");
    process.exit(1);
  }

  console.log("1. Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected successfully.");

  const testAlertId = `ALT-TEST-${Date.now().toString().slice(-4)}`;

  try {
    console.log(`\n2. Creating test alert (${testAlertId})...`);
    const created = await alertService.createAlert({
      alertId: testAlertId,
      category: "EXTREME RISK",
      title: "Critical Fuel Moisture Deficit — Sierra Sector Alpha",
      location: "Northern Sierra Foothills, Zone 4",
      severity: "EXTREME",
      riskScore: 92,
      environmentalFactors: {
        temperature: 38.5,
        humidity: 11.2,
        windSpeed: 44.0,
        windDirection: "NNE",
        rainfall: 0,
        droughtIndex: 610,
      },
      message: "Severe dry foehn wind event detected. Live fuel moisture has dropped below critical ignition thresholds.",
      recommendedAction: "Pre-position aerial scoopers and initiate red-flag watchtower surveillance.",
      status: "ACTIVE",
    });

    console.log("Created Alert DTO:", {
      id: created.id,
      category: created.category,
      severity: created.severity,
      location: created.location,
      status: created.status,
      env: created.environmentalFactors,
    });

    if (created.category !== "EXTREME RISK" || created.status !== "ACTIVE") {
      throw new Error("Created alert category or status does not match!");
    }

    console.log("\n3. Testing read & filter by category: EXTREME RISK...");
    const extremeAlerts = await alertService.getAllAlerts({ category: "EXTREME RISK" });
    const found = extremeAlerts.find((a) => a.id === testAlertId || a.alertId === testAlertId);
    if (!found) {
      throw new Error(`Alert ${testAlertId} not found in category filter!`);
    }
    console.log(`Found alert in EXTREME RISK category: ${found.title}`);

    console.log("\n4. Testing resolveAlert operation...");
    const resolved = await alertService.resolveAlert(testAlertId, "Wind event subsided; relative humidity recovered to 38%");
    console.log("Resolved Alert DTO:", {
      id: resolved.id,
      status: resolved.status,
      resolvedAt: resolved.resolvedAt,
      resolvedBy: resolved.resolvedBy,
    });

    if (resolved.status !== "RESOLVED") {
      throw new Error(`Expected status RESOLVED but got ${resolved.status}`);
    }

    console.log("\n5. Testing filter by status: RESOLVED...");
    const resolvedList = await alertService.getAllAlerts({ status: "RESOLVED" });
    const foundResolved = resolvedList.find((a) => a.id === testAlertId || a.alertId === testAlertId);
    if (!foundResolved) {
      throw new Error("Resolved alert not found in status: RESOLVED query!");
    }
    console.log("Found in resolved list successfully.");

    console.log("\n6. Cleaning up test alert...");
    await Alert.deleteOne({ alertId: testAlertId });
    console.log("Cleanup completed.");

    console.log("\n=== ALL PHASE 13 ALERT TESTS PASSED SUCCESSFULLY! ===");
  } finally {
    await mongoose.disconnect();
  }
}

runTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
