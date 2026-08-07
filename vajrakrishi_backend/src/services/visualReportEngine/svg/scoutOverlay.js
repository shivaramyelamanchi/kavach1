function getCentroid(points) {
  return points.reduce(
    (centroid, point) => ({
      x: centroid.x + point.x / points.length,
      y: centroid.y + point.y / points.length,
    }),
    { x: 0, y: 0 },
  );
}

function getStartPoint(points, startSide) {
  const bounds = {
    minX: Math.min(...points.map((point) => point.x)),
    maxX: Math.max(...points.map((point) => point.x)),
    minY: Math.min(...points.map((point) => point.y)),
    maxY: Math.max(...points.map((point) => point.y)),
  };

//   const targets = {
//   N: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.minY },
//   NE: { x: bounds.maxX, y: bounds.minY },
//   E: { x: bounds.maxX, y: (bounds.minY + bounds.maxY) / 2 },
//   SE: { x: bounds.maxX, y: bounds.maxY },
//   S: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.maxY },
//   SW: { x: bounds.minX, y: bounds.maxY },
//   W: { x: bounds.minX, y: (bounds.minY + bounds.maxY) / 2 },
//   NW: { x: bounds.minX, y: bounds.minY },
// };
const targets = {
  N: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.minY },
  North: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.minY },

  NE: { x: bounds.maxX, y: bounds.minY },
  "North-East": { x: bounds.maxX, y: bounds.minY },

  E: { x: bounds.maxX, y: (bounds.minY + bounds.maxY) / 2 },
  East: { x: bounds.maxX, y: (bounds.minY + bounds.maxY) / 2 },

  SE: { x: bounds.maxX, y: bounds.maxY },
  "South-East": { x: bounds.maxX, y: bounds.maxY },

  S: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.maxY },
  South: { x: (bounds.minX + bounds.maxX) / 2, y: bounds.maxY },

  SW: { x: bounds.minX, y: bounds.maxY },
  "South-West": { x: bounds.minX, y: bounds.maxY },

  W: { x: bounds.minX, y: (bounds.minY + bounds.maxY) / 2 },
  West: { x: bounds.minX, y: (bounds.minY + bounds.maxY) / 2 },

  NW: { x: bounds.minX, y: bounds.minY },
  "North-West": { x: bounds.minX, y: bounds.minY },
};
  const target = targets[startSide];

  if (!target) {
    return null;
  }

  return points.reduce((closestPoint, point) => {
    const distance = (point.x - target.x) ** 2 + (point.y - target.y) ** 2;
    const closestDistance =
      (closestPoint.x - target.x) ** 2 + (closestPoint.y - target.y) ** 2;

    return distance < closestDistance ? point : closestPoint;
  });
}

function getWindVector(windDirection) {
  const vectors = {
    N: { x: 0, y: -1 },
    NE: { x: 0.71, y: -0.71 },
    E: { x: 1, y: 0 },
    SE: { x: 0.71, y: 0.71 },
    S: { x: 0, y: 1 },
    SW: { x: -0.71, y: 0.71 },
    W: { x: -1, y: 0 },
    NW: { x: -0.71, y: -0.71 },
  };

  return vectors[windDirection] || null;
}

function renderWindArrow(windDirection) {
  const vector = getWindVector(windDirection);

  if (!vector) {
    return "";
  }

  const start = { x: 570, y: 66 };
  const end = { x: start.x + vector.x * 38, y: start.y + vector.y * 38 };

  return `
    <g aria-label="Wind direction ${windDirection}">
      <text x="570" y="24" fill="#17221a" font-family="Arial, sans-serif" font-size="15" font-weight="700" text-anchor="middle">🧭 ${windDirection}</text>
      <line x1="${start.x}" y1="${start.y}" x2="${end.x.toFixed(2)}" y2="${end.y.toFixed(2)}" stroke="#215b32" stroke-linecap="round" stroke-width="5" marker-end="url(#wind-arrowhead)" />
    </g>`;
}



function renderScoutOverlay(points, scoutSection) {
  if (!points.length || !scoutSection) {
    return "";
  }

//   console.log("===== SCOUT OVERLAY =====");
// console.log(scoutSection);

//   const startPoint = getStartPoint(points, scoutSection.scoutStartSide);
//   const windArrow = renderWindArrow(scoutSection.windDirection);

  console.log("===== SCOUT OVERLAY =====");
console.log("Points:", points);
console.log("Scout Section:", scoutSection);

const startPoint = getStartPoint(points, scoutSection.scoutStartSide);

console.log("Start Point:", startPoint);

const windArrow = renderWindArrow(scoutSection.windDirection);

  if (!startPoint) {
    return windArrow;
  }

  const centroid = getCentroid(points);
  const pathMidpoint = {
    x: startPoint.x * 0.62 + centroid.x * 0.38,
    y: startPoint.y * 0.62 + centroid.y * 0.38,
  };

  return `
    <defs>
      <marker id="wind-arrowhead" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4">
        <path d="M 0 0 L 8 4 L 0 8 z" fill="#215b32" />
      </marker>
      <marker id="walk-arrowhead" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4">
        <path d="M 0 0 L 8 4 L 0 8 z" fill="#8a5a00" />
      </marker>
    </defs>
    ${windArrow}
    <g aria-label="Suggested scouting path">
      <polyline points="${startPoint.x.toFixed(2)},${startPoint.y.toFixed(2)} ${pathMidpoint.x.toFixed(2)},${pathMidpoint.y.toFixed(2)} ${centroid.x.toFixed(2)},${centroid.y.toFixed(2)}" fill="none" stroke="#8a5a00" stroke-dasharray="10 7" stroke-linecap="round" stroke-width="4" marker-end="url(#walk-arrowhead)" />
      <circle cx="${startPoint.x.toFixed(2)}" cy="${startPoint.y.toFixed(2)}" fill="#a32121" r="10" stroke="#ffffff" stroke-width="4" />
      <text x="${startPoint.x.toFixed(2)}" y="${(startPoint.y - 16).toFixed(2)}" fill="#17221a" font-family="Arial, sans-serif" font-size="15" font-weight="700" text-anchor="middle">ప్రారంభం</text>
    </g>`;
}

module.exports = renderScoutOverlay;
