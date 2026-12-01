const assert = require("node:assert/strict");

const { getCanonicalCrop } = require("../cropIdentity");
const getStage = require("../stageService");
const getCandidatePests = require("../candidatePestService");

const supportedGroundnutInputs = [
  "gRoUnd NuT.",
  "GROUNDNUT",
  "Ground nut",
  "  gRoUnD   NuT  "
];

for (const crop of supportedGroundnutInputs) {
  const canonicalCrop = getCanonicalCrop(crop);
  const stage = getStage(canonicalCrop, 11);
  const pests = getCandidatePests(canonicalCrop, stage);

  assert.equal(canonicalCrop, "Groundnut");
  assert.equal(stage.en, "Establishment");
  assert.notEqual(pests.primaryConcern, "General Monitoring");
}

assert.equal(getCanonicalCrop("  BENGAL   GRAM "), "Bengal Gram");
assert.equal(getCanonicalCrop("Unknown crop"), null);
assert.equal(getStage("Unknown crop", 11), "Unknown Stage");
assert.equal(
  getCandidatePests("Unknown crop", "Establishment").primaryConcern,
  "General Monitoring"
);

console.log("crop normalization regression tests passed");
