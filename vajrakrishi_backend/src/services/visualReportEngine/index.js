// Public entry point for the Visual Report Engine.
const buildReportViewModel = require("./services/reportViewModel");
const loadReportAndFarmer = require("./services/reportDataService");
const renderHtmlReport = require("./templates/htmlReportTemplate");
const renderImageTemplate = require("./templates/htmlImageTemplate");
const renderFieldMap = require("./svg");
const generatePdf = require("./renderers/pdfRenderer");

async function buildVisualReportData(reportId) {
  const { report, farmer } = await loadReportAndFarmer(reportId);
  const viewModel = buildReportViewModel(report, farmer);
  const fieldMapSvg = renderFieldMap(viewModel);
  const html = renderHtmlReport(viewModel, fieldMapSvg);

  return {
    viewModel,
    fieldMapSvg,
    html,
  };
}

async function buildVisualReportImageHtml(reportId) {

  const { report, farmer } = await loadReportAndFarmer(reportId);

  const viewModel = buildReportViewModel(report, farmer);

  const fieldMapSvg = renderFieldMap(viewModel);

  const html = renderImageTemplate(viewModel, fieldMapSvg);

  return {
    viewModel,
    fieldMapSvg,
    html,
  };
}

async function buildVisualReportPdf(reportId) {
  const { html } = await buildVisualReportData(reportId);

  return generatePdf(html);
}

module.exports = {
  buildVisualReportData,
  buildVisualReportImageHtml,
  buildVisualReportPdf,
  buildReportViewModel,
  renderHtmlReport,
};
