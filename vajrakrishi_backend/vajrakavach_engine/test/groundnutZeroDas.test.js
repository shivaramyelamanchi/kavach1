const assert = require("node:assert/strict");

const getStage = require("../stageService");
const getCandidatePests = require("../candidatePestService");

const stage = getStage("gRoUnd NuT.", 0);
const pests = getCandidatePests("gRoUnd NuT.", stage);

assert.equal(stage.en, "Germination");
assert.equal(pests.primaryConcern, null);
assert.notEqual(pests.primaryConcern, "General Monitoring");

console.log("groundnut 0 DAS stage regression test passed");
