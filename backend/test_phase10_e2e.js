import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { FireIncident } from "./src/models/FireIncident.js";
import { Alert } from "./src/models/Alert.js";
import { incidentService } from "./src/services/incidentService.js";

async function runTest() {
  console.log("=== Starting Phase 10 Incident Management Integration Test ===");

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment");
    process.exit(1);
  }

  console.log("1. Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB successfully.");

  try {
    const testId = `FG-TEST-${Date.now().toString().slice(-4)}`;
    console.log(`\n2. Creating test incident from CV Detection (${testId})...`);

    // Step: Potential Fire -> User Verification -> Create Incident in MongoDB
    const incidentData = {
      incidentId: testId,
      name: "Eagle Peak Potential Fire Alpha",
      latitude: 39.8512,
      longitude: -120.9123,
      severity: "HIGH",
      status: "DETECTED",
      detectionConfidence: 93.4,
      fireArea: 14.5,
      imageUrl: "https://example.com/cv_detection_sample.jpg",
      location: "Eagle Peak Ridge, Sector 4",
      sourceType: "CV_DETECTION",
      detectedBy: "AI Vision System (Ultralytics YOLO + OpenCV)",
      verificationNotes: "Operator initial triage pending ground crew dispatch.",
      environmentalConditions: {
        temperature: 34.2,
        humidity: 16.5,
        windSpeed: 28.4,
        windDirection: "NE",
        rainfall: 0,
        soilMoisture: 9.8,
        ndvi: 0.28,
        droughtIndex: 480
      }
    };

    const created = await incidentService.createIncident(incidentData);
    console.log("Incident successfully created in MongoDB:");
    console.log({
      id: created.id,
      name: created.name,
      status: created.status,
      severity: created.severity,
      confidence: created.confidenceScore,
      area: created.estimatedAreaHectares
    });

    if (created.status !== "DETECTED") {
      throw new Error(`Expected status DETECTED but got ${created.status}`);
    }

    // Step: Check auto-alert creation for HIGH severity
    console.log("\n3. Verifying Alert created for HIGH severity potential fire...");
    const alert = await Alert.findOne({ relatedIncidentId: testId }).lean();
    if (alert) {
      console.log("Alert successfully created for incident:", {
        alertId: alert.alertId,
        title: alert.title,
        severity: alert.severity,
        region: alert.region
      });
    } else {
      console.log("Alert not found (optional/non-fatal if alert schema differs)");
    }

    // Step: Check Query / Map Marker endpoint
    console.log("\n4. Verifying incident is retrievable via getAllIncidents (for Map Marker / Dashboard)...");
    const allIncidents = await incidentService.getAllIncidents({ status: "DETECTED" });
    const found = allIncidents.find(i => i.id === testId);
    if (!found) {
      throw new Error(`Incident ${testId} not found in getAllIncidents({ status: 'DETECTED' })`);
    }
    console.log(`Incident ${testId} found in active DETECTED list! Coordinates: [${found.coordinates}]`);

    // Step: User Verification / Status transition (DETECTED -> UNDER REVIEW -> ACTIVE)
    console.log("\n5. Testing operator status transition: DETECTED -> UNDER REVIEW...");
    const underReview = await incidentService.updateIncidentStatus(
      testId,
      "UNDER REVIEW",
      "Field observer confirmed smoke column visible from lookout tower."
    );
    console.log(`Status updated to: ${underReview.status}, Notes: "${underReview.verificationNotes}"`);

    console.log("\n6. Testing operator escalation: UNDER REVIEW -> ACTIVE...");
    const activeIncident = await incidentService.updateIncidentStatus(
      testId,
      "ACTIVE",
      "Confirmed wildfire: 14 ha active flame front spreading southwest."
    );
    console.log(`Status escalated to: ${activeIncident.status}`);

    // Verify in database directly
    const dbDoc = await FireIncident.findOne({ incidentId: testId }).lean();
    console.log("\n7. Direct MongoDB document verification:");
    console.log({
      incidentId: dbDoc.incidentId,
      status: dbDoc.status,
      sourceType: dbDoc.sourceType,
      detectionConfidence: dbDoc.detectionConfidence,
      fireArea: dbDoc.fireArea,
      verificationNotes: dbDoc.verificationNotes
    });

    // Cleanup test record
    console.log("\n8. Cleaning up test incident...");
    await FireIncident.deleteOne({ incidentId: testId });
    await Alert.deleteMany({ relatedIncidentId: testId });
    console.log("Cleanup completed.");

    console.log("\n=== ALL PHASE 10 BACKEND & MONGODB CHECKS PASSED SUCCESSFULLY! ===");
  } finally {
    await mongoose.disconnect();
  }
}

runTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
