const renderFieldPolygon = require("./fieldPolygon");
const { createFieldGeometry } = require("./geometryUtils");
const renderScoutOverlay = require("./scoutOverlay");

function renderFieldMap(viewModel) {
  if (!viewModel || !viewModel.farmer) {
    throw new TypeError("A Visual Report Engine view model is required");
  }

  const normalizedCoordinates = createFieldGeometry(viewModel.farmer.fieldCoordinates);

  if (!normalizedCoordinates) {
    return renderFieldPolygon(null);
  }

  const scoutSection = viewModel.advisory && viewModel.advisory.scoutSection;
  const overlayMarkup = scoutSection
    ? renderScoutOverlay(normalizedCoordinates, scoutSection)
    : "";

  return renderFieldPolygon(normalizedCoordinates, overlayMarkup);
}

module.exports = renderFieldMap;
