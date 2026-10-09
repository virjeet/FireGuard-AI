/**
 * FireGuard AI — MongoDB CRUD Test Script
 * Run: node src/db/testDb.js
 *
 * Tests Create, Read, Update, Delete across all 4 collections.
 * Cleans up test documents after completion.
 */

import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { FireIncident } from "../models/FireIncident.js";
import { RiskAssessment } from "../models/RiskAssessment.js";
import { EnvironmentalObservation } from "../models/EnvironmentalObservation.js";
import { Alert } from "../models/Alert.js";

const MONGO_URI = process.env.MONGODB_URI;
let passed = 0;
let failed = 0;
const testIds = [];

function ok(label) {
  console.log(`  ✅ PASS  ${label}`);
  passed++;
}

function fail(label, err) {
  console.log(`  ❌ FAIL  ${label} — ${err?.message || err}`);
  failed++;
}

async function runTests() {
  console.log("\n🧪 FireGuard AI — MongoDB CRUD Test Suite");
  console.log("━".repeat(52));

  if (!MONGO_URI) {
    console.error("❌ MONGODB_URI not set. Aborting.");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log("✅ Connected to MongoDB Atlas\n");
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
    process.exit(1);
  }

  // ── 1. Read — Verify seeded data exists ─────────────────────────────────────
  console.log("📋 1. Read seeded collections");

  try {
    const fires = await FireIncident.find({});
    fires.length >= 5 ? ok(`FireIncident: ${fires.length} docs found`) : fail("FireIncident: expected ≥5 docs", { message: `got ${fires.length}` });
  } catch (e) { fail("FireIncident.find()", e); }

  try {
    const risks = await RiskAssessment.find({});
    risks.length >= 4 ? ok(`RiskAssessment: ${risks.length} docs found`) : fail("RiskAssessment: expected ≥4 docs", { message: `got ${risks.length}` });
  } catch (e) { fail("RiskAssessment.find()", e); }

  try {
    const envs = await EnvironmentalObservation.find({});
    envs.length >= 3 ? ok(`EnvironmentalObservation: ${envs.length} docs found`) : fail("EnvironmentalObservation: expected ≥3 docs", { message: `got ${envs.length}` });
  } catch (e) { fail("EnvironmentalObservation.find()", e); }

  try {
    const alerts = await Alert.find({});
    alerts.length >= 4 ? ok(`Alert: ${alerts.length} docs found`) : fail("Alert: expected ≥4 docs", { message: `got ${alerts.length}` });
  } catch (e) { fail("Alert.find()", e); }

  // ── 2. Create ────────────────────────────────────────────────────────────────
  console.log("\n📝 2. Create test documents");

  let testFireId, testAlertId;

  try {
    const fire = await FireIncident.create({
      incidentId: "INC-TEST-001",
      name: "CRUD Test Burn",
      latitude: 40.10,
      longitude: -121.80,
      location: "Test Sector Alpha",
      severity: "HIGH",
      status: "Active",
      detectionConfidence: 88.5,
      fireArea: 250,
      evacuationStatus: "Warning",
      environmentalConditions: { temperature: 35, humidity: 16, windSpeed: 30, windDirection: "NW", rainfall: 0 },
    });
    testFireId = fire._id;
    testIds.push({ model: FireIncident, id: fire._id });
    ok(`FireIncident created — incidentId: ${fire.incidentId}`);
  } catch (e) { fail("FireIncident.create()", e); }

  try {
    const alert = await Alert.create({
      alertId: "ALT-TEST-001",
      title: "CRUD Test Advisory",
      message: "Test alert for CRUD verification.",
      severity: "Advisory",
      location: "Test Sector Alpha",
      riskScore: 55,
    });
    testAlertId = alert._id;
    testIds.push({ model: Alert, id: alert._id });
    ok(`Alert created — alertId: ${alert.alertId}`);
  } catch (e) { fail("Alert.create()", e); }

  try {
    const risk = await RiskAssessment.create({
      location: "CRUD Test Location",
      locationId: "crud-test",
      riskScore: 72,
      riskCategory: "HIGH",
      inputFeatures: { temperature: 35, humidity: 16, windSpeed: 30, droughtCode: 500, slopeAngle: 20, vegetationMoisture: 15 },
    });
    testIds.push({ model: RiskAssessment, id: risk._id });
    ok(`RiskAssessment created — score: ${risk.riskScore}, category: ${risk.riskCategory}`);
  } catch (e) { fail("RiskAssessment.create()", e); }

  try {
    const env = await EnvironmentalObservation.create({
      location: "CRUD Test Station",
      locationId: "crud-test-env",
      temperature: 33.5,
      humidity: 20,
      windSpeed: 25,
      windDirection: "NE",
      rainfall: 0,
      ndvi: 0.30,
      droughtCode: 450,
    });
    testIds.push({ model: EnvironmentalObservation, id: env._id });
    ok(`EnvironmentalObservation created — temp: ${env.temperature}°C`);
  } catch (e) { fail("EnvironmentalObservation.create()", e); }

  // ── 3. Read-back by ID ───────────────────────────────────────────────────────
  console.log("\n🔍 3. Read-back by field");

  try {
    const fire = await FireIncident.findOne({ incidentId: "INC-TEST-001" });
    fire ? ok(`FireIncident found by incidentId: ${fire.name}`) : fail("FireIncident read-back", { message: "not found" });
  } catch (e) { fail("FireIncident.findOne(incidentId)", e); }

  try {
    const alert = await Alert.findOne({ alertId: "ALT-TEST-001" });
    alert ? ok(`Alert found by alertId: ${alert.title}`) : fail("Alert read-back", { message: "not found" });
  } catch (e) { fail("Alert.findOne(alertId)", e); }

  try {
    const env = await EnvironmentalObservation.findOne({ locationId: "crud-test-env" });
    env ? ok(`EnvironmentalObservation found — humidity: ${env.humidity}%`) : fail("Env read-back", { message: "not found" });
  } catch (e) { fail("EnvironmentalObservation.findOne()", e); }

  // ── 4. Filter queries ────────────────────────────────────────────────────────
  console.log("\n🔎 4. Filtered queries");

  try {
    const extremeFires = await FireIncident.find({ severity: "EXTREME" });
    extremeFires.length >= 2 ? ok(`EXTREME severity fires: ${extremeFires.length} found`) : fail("EXTREME fires filter", { message: `got ${extremeFires.length}` });
  } catch (e) { fail("FireIncident.find({severity:EXTREME})", e); }

  try {
    const criticalAlerts = await Alert.find({ severity: "Critical" });
    criticalAlerts.length >= 2 ? ok(`Critical alerts: ${criticalAlerts.length} found`) : fail("Critical alerts filter", { message: `got ${criticalAlerts.length}` });
  } catch (e) { fail("Alert.find({severity:Critical})", e); }

  try {
    const unreadAlerts = await Alert.find({ isRead: false });
    unreadAlerts.length >= 2 ? ok(`Unread alerts: ${unreadAlerts.length} found`) : fail("Unread alerts filter", { message: `got ${unreadAlerts.length}` });
  } catch (e) { fail("Alert.find({isRead:false})", e); }

  try {
    const sierraEnv = await EnvironmentalObservation.findOne({ locationId: "sierra-nevada" }).sort({ timestamp: -1 });
    sierraEnv ? ok(`Latest Sierra Nevada env — temp: ${sierraEnv.temperature}°C`) : fail("Sierra Nevada latest env", { message: "not found" });
  } catch (e) { fail("EnvironmentalObservation latest by locationId", e); }

  // ── 5. Update ────────────────────────────────────────────────────────────────
  console.log("\n✏️  5. Update operations");

  try {
    const result = await FireIncident.updateOne(
      { incidentId: "INC-TEST-001" },
      { $set: { containmentPercentage: 35, status: "Contained" } }
    );
    result.modifiedCount === 1 ? ok("FireIncident updated — containment 0→35%, status→Contained") : fail("FireIncident update", { message: "no doc modified" });
  } catch (e) { fail("FireIncident.updateOne()", e); }

  try {
    const result = await Alert.updateOne(
      { alertId: "ALT-TEST-001" },
      { $set: { isRead: true, status: "acknowledged" } }
    );
    result.modifiedCount === 1 ? ok("Alert updated — isRead→true, status→acknowledged") : fail("Alert update", { message: "no doc modified" });
  } catch (e) { fail("Alert.updateOne()", e); }

  // ── 6. Count / Aggregation ───────────────────────────────────────────────────
  console.log("\n📊 6. Count & aggregation");

  try {
    const count = await FireIncident.countDocuments({ status: "Active" });
    count >= 3 ? ok(`Active fire count: ${count}`) : fail("Active fire count", { message: `only ${count}` });
  } catch (e) { fail("FireIncident.countDocuments()", e); }

  try {
    const risk = await RiskAssessment.findOne({ locationId: "sierra-nevada" }).sort({ timestamp: -1 });
    risk ? ok(`Latest risk for sierra-nevada: score=${risk.riskScore} (${risk.riskCategory})`) : fail("RiskAssessment latest by locationId", { message: "not found" });
  } catch (e) { fail("RiskAssessment latest by locationId", e); }

  // ── 7. Delete test documents ─────────────────────────────────────────────────
  console.log("\n🗑️  7. Cleanup test documents");

  for (const { model, id } of testIds) {
    try {
      await model.findByIdAndDelete(id);
      ok(`Deleted test doc from ${model.modelName}`);
    } catch (e) {
      fail(`Delete from ${model.modelName}`, e);
    }
  }

  // ── Summary ──────────────────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(52));
  console.log(`Results: ${passed} passed / ${passed + failed} total`);
  if (failed > 0) console.log(`         ${failed} FAILED`);
  else console.log("All tests passed ✅");

  await mongoose.disconnect();
  console.log("🔌 Disconnected.\n");
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
