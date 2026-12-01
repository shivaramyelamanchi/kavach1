const { resolvePestVisualAsset } = require("./pestVisualResolver");

function getReportData(report) {
  if (!report || typeof report !== "object") {
    throw new TypeError("An existing report object is required");
  }

  return typeof report.toObject === "function" ? report.toObject() : report;
}

function getFarmerData(farmer) {
  if (!farmer || typeof farmer !== "object") {
    return {};
  }

  return typeof farmer.toObject === "function" ? farmer.toObject() : farmer;
}

function valueOrNull(value) {
  return value === undefined || value === null || value === "" ? null : value;
}

function listOrEmpty(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item) => valueOrNull(item) !== null);
}

function buildReportViewModel(report, farmer) {
  const reportData = getReportData(report);
  const farmerData = getFarmerData(farmer);
  const advisory = reportData.advisory;

  if (!advisory || typeof advisory !== "object") {
    throw new TypeError("The report must contain an advisory object");
  }

  const showPestSection = advisory.showPestSection === true;
  const showDiseaseSection = advisory.showDiseaseSection === true;
  const showScoutSection = advisory.showScoutSection === true;

  return {
    report: {
      id: valueOrNull(reportData._id),
      farmerName: valueOrNull(reportData.farmerName),
      status: valueOrNull(reportData.status),
      createdAt: valueOrNull(reportData.createdAt),
    },
    farmer: {
      fieldCoordinates: Array.isArray(farmerData.fieldCoordinates)
        ? farmerData.fieldCoordinates
        : [],
    },
    advisory: {
      crop: valueOrNull(advisory.crop),
      das: valueOrNull(advisory.das),
      stage: valueOrNull(advisory.stage),
      season: valueOrNull(advisory.season),
      reportMode: valueOrNull(advisory.reportMode),
      weather: {
        temperature: valueOrNull(advisory.temperature),
        humidity: valueOrNull(advisory.humidity),
        rainfall: valueOrNull(advisory.rainfall),
      },
      risk: {
        level: valueOrNull(advisory.risk),
        score: valueOrNull(advisory.riskScore),
        reasons: listOrEmpty(advisory.reasons),
      },
      todayPriority: valueOrNull(advisory.todayPriority),
      todayAction: valueOrNull(advisory.todayAction),
      precaution: valueOrNull(advisory.precaution),
      recommendedActions: listOrEmpty(advisory.recommendedActions),
      pestSection: showPestSection
        ? {
            primaryConcern: valueOrNull(advisory.primaryConcern),
            secondaryConcern: valueOrNull(advisory.secondaryConcern),
            visualAsset: resolvePestVisualAsset(
              valueOrNull(advisory.pestVisualAsset),
              advisory.crop,
              advisory.primaryConcern
            ),
          }
        : null,
      diseaseSection: showDiseaseSection
        ? {
            majorDisease: valueOrNull(advisory.majorDisease),
          }
        : null,
      scoutSection: showScoutSection
        ? {
            windDirection: valueOrNull(advisory.windDirection),
            scoutStartSide: valueOrNull(advisory.scoutStartSide),
            scoutingFocus: valueOrNull(advisory.scoutingFocus),
          }
        : null,
    },
  };
}

module.exports = buildReportViewModel;
