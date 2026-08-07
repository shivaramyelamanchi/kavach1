const SVG_WIDTH = 640;
const SVG_HEIGHT = 400;
const SVG_PADDING = 32;

function isCoordinate(point) {
  const latitude = point && point[0];
  const longitude = point && point[1];

  return (
    Array.isArray(point) &&
    point.length >= 2 &&
    latitude !== "" &&
    latitude !== null &&
    longitude !== "" &&
    longitude !== null &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude))
  );
}

function getValidCoordinates(fieldCoordinates) {
  if (!Array.isArray(fieldCoordinates) || fieldCoordinates.length < 3) {
    return null;
  }

  if (!fieldCoordinates.every(isCoordinate)) {
    return null;
  }

  const coordinates = fieldCoordinates.map(([latitude, longitude]) => ({
    latitude: Number(latitude),
    longitude: Number(longitude),
  }));

  const uniquePoints = new Set(
    coordinates.map(({ latitude, longitude }) => `${latitude},${longitude}`),
  );

  return uniquePoints.size >= 3 ? coordinates : null;
}

function projectCoordinates(coordinates) {
  const meanLatitude =
    coordinates.reduce((total, point) => total + point.latitude, 0) /
    coordinates.length;
  const longitudeScale = Math.cos((meanLatitude * Math.PI) / 180);

  return coordinates.map(({ latitude, longitude }) => ({
    x: longitude * longitudeScale,
    y: latitude,
  }));
}

function normalizeCoordinates(coordinates) {
  const projectedCoordinates = projectCoordinates(coordinates);
  const xValues = projectedCoordinates.map((point) => point.x);
  const yValues = projectedCoordinates.map((point) => point.y);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);
  const fieldWidth = maxX - minX;
  const fieldHeight = maxY - minY;

  if (fieldWidth <= 0 || fieldHeight <= 0) {
    return null;
  }

  const availableWidth = SVG_WIDTH - SVG_PADDING * 2;
  const availableHeight = SVG_HEIGHT - SVG_PADDING * 2;
  const scale = Math.min(availableWidth / fieldWidth, availableHeight / fieldHeight);
  const horizontalOffset = (availableWidth - fieldWidth * scale) / 2;
  const verticalOffset = (availableHeight - fieldHeight * scale) / 2;

  return projectedCoordinates.map((point) => ({
    x: SVG_PADDING + horizontalOffset + (point.x - minX) * scale,
    y: SVG_PADDING + verticalOffset + (maxY - point.y) * scale,
  }));
}

function createFieldGeometry(fieldCoordinates) {
  const coordinates = getValidCoordinates(fieldCoordinates);

  return coordinates ? normalizeCoordinates(coordinates) : null;
}

function toSvgPoints(coordinates) {
  return coordinates
    .map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(" ");
}

module.exports = {
  SVG_HEIGHT,
  SVG_WIDTH,
  createFieldGeometry,
  getValidCoordinates,
  normalizeCoordinates,
  toSvgPoints,
};
