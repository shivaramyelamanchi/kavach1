const Report = require("../../../models/Report");
const Farmer = require("../../../models/Farmer");

async function loadReportAndFarmer(reportId) {
  const report = await Report.findById(reportId).lean();

  if (!report) {
    throw new Error("Report not found");
  }

  if (!report.farmerId) {
    throw new Error("Report does not reference a farmer");
  }

  const farmer = await Farmer.findById(report.farmerId).lean();

  if (!farmer) {
    throw new Error("Associated farmer not found");
  }

  return {
    report,
    farmer,
  };
}

module.exports = loadReportAndFarmer;
