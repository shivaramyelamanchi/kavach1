const assert = require("node:assert/strict");

process.env.REPORT_LANGUAGE = "en";

require.cache[require.resolve("../weatherService")] = {
  exports: async () => ({
    temperature: 30,
    humidity: 60,
    rainfall: 0,
    windDirection: "N",
  }),
};

const generateAdvisory = require("../advisoryEngine");

(async () => {
  const report = await generateAdvisory({
    crop: "gRoUnd NuT.",
    sowingDate: new Date(),
    latitude: 0,
    longitude: 0,
    fieldCoordinates: [[0, 0], [0, 1], [1, 1], [1, 0]],
  });

  assert.equal(report.crop, "gRoUnd NuT.");
  assert.equal(report.das, 0);
  assert.equal(report.stage, "Germination");
  assert.notEqual(report.primaryConcern, "General Monitoring");

  console.log("advisory crop flow regression test passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
