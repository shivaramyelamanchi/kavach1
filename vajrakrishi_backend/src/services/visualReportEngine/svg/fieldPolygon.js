const {
  SVG_HEIGHT,
  SVG_WIDTH,
  toSvgPoints,
} = require("./geometryUtils");

function renderUnavailableFieldMap() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" role="img" aria-label="Field Map Unavailable">
  <title>Field Map Unavailable</title>
  <rect width="${SVG_WIDTH}" height="${SVG_HEIGHT}" fill="#f7f9f6" stroke="#8e9b90" stroke-dasharray="8 6" />
  <text x="${SVG_WIDTH / 2}" y="${SVG_HEIGHT / 2}" fill="#334838" font-family="Arial, sans-serif" font-size="24" font-weight="700" text-anchor="middle">Field Map Unavailable</text>
</svg>`;
}

function renderFieldPolygon(normalizedCoordinates, overlayMarkup = "") {
  if (!normalizedCoordinates) {
    return renderUnavailableFieldMap();
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" role="img" aria-label="Farmer field boundary">
  <title>Farmer Field Boundary</title>
  <rect width="${SVG_WIDTH}" height="${SVG_HEIGHT}" fill="#f7f9f6" />
  <polygon points="${toSvgPoints(normalizedCoordinates)}" fill="#dcebdc" stroke="#215b32" stroke-linejoin="round" stroke-width="4" />
  ${overlayMarkup}
</svg>`;
}

module.exports = renderFieldPolygon;
