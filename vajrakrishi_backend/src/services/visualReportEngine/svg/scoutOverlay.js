/**
 * Scout Overlay Renderer for Visual Report Engine
 * Generates SVG markup for wind direction and integrated scout inspection walking paths.
 */

function closestPointOnSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    const distSq = (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
    return { x: a.x, y: a.y, distanceSquared: distSq };
  }

  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  const distanceSquared = (p.x - projX) ** 2 + (p.y - projY) ** 2;

  return { x: projX, y: projY, distanceSquared };
}

function distToSegmentSquared(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  }

  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  return (p.x - (a.x + t * dx)) ** 2 + (p.y - (a.y + t * dy)) ** 2;
}

function pointToPolygonSignedDist(p, poly) {
  let inside = false;
  let minDistSq = Infinity;

  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const a = poly[j];
    const b = poly[i];

    if ((b.y > p.y !== a.y > p.y) && p.x < ((a.x - b.x) * (p.y - b.y)) / (a.y - b.y) + b.x) {
      inside = !inside;
    }

    const dSq = distToSegmentSquared(p, a, b);
    if (dSq < minDistSq) {
      minDistSq = dSq;
    }
  }

  const dist = Math.sqrt(minDistSq);
  return inside ? dist : -dist;
}

function getStartPoint(points, startSide) {
  if (!Array.isArray(points) || points.length < 3 || !startSide) {
    return null;
  }

  const bounds = {
    minX: Math.min(...points.map((p) => p.x)),
    maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  };

  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;

  const normalizedSide = String(startSide)
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, "");

  const targets = {
    N: { x: midX, y: bounds.minY },
    NORTH: { x: midX, y: bounds.minY },

    NE: { x: bounds.maxX, y: bounds.minY },
    NORTHEAST: { x: bounds.maxX, y: bounds.minY },

    E: { x: bounds.maxX, y: midY },
    EAST: { x: bounds.maxX, y: midY },

    SE: { x: bounds.maxX, y: bounds.maxY },
    SOUTHEAST: { x: bounds.maxX, y: bounds.maxY },

    S: { x: midX, y: bounds.maxY },
    SOUTH: { x: midX, y: bounds.maxY },

    SW: { x: bounds.minX, y: bounds.maxY },
    SOUTHWEST: { x: bounds.minX, y: bounds.maxY },

    W: { x: bounds.minX, y: midY },
    WEST: { x: bounds.minX, y: midY },

    NW: { x: bounds.minX, y: bounds.minY },
    NORTHWEST: { x: bounds.minX, y: bounds.minY },
  };

  const target = targets[normalizedSide];

  if (!target) {
    return null;
  }

  // Find the point on the field boundary edges closest to the compass target
  let bestPoint = null;
  let minDistanceSquared = Infinity;

  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const candidate = closestPointOnSegment(target, a, b);

    if (candidate.distanceSquared < minDistanceSquared) {
      minDistanceSquared = candidate.distanceSquared;
      bestPoint = { x: candidate.x, y: candidate.y };
    }
  }

  return bestPoint;
}

function getWalkingTarget(points) {
  if (!Array.isArray(points) || points.length < 3) {
    return null;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const width = maxX - minX;
  const height = maxY - minY;
  const cellSize = Math.min(width, height);

  if (cellSize <= 0) {
    return { x: minX, y: minY };
  }

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  // 1. Try area centroid first (ideal for convex and well-balanced polygons)
  let area = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const a = points[j];
    const b = points[i];
    const f = a.x * b.y - b.x * a.y;
    area += f;
    cx += (a.x + b.x) * f;
    cy += (a.y + b.y) * f;
  }

  area *= 0.5;
  let bestPoint = null;
  let maxDist = -Infinity;

  const minClearance = Math.max(4, cellSize * 0.03);

  if (Math.abs(area) > 1e-6) {
    cx /= 6 * area;
    cy /= 6 * area;
    const centroidDist = pointToPolygonSignedDist({ x: cx, y: cy }, points);

    // If centroid is safely inside the polygon, use it
    if (centroidDist > minClearance) {
      return { x: cx, y: cy };
    }

    if (centroidDist > 0) {
      bestPoint = { x: cx, y: cy };
      maxDist = centroidDist;
    }
  }

  // 2. If centroid falls outside (concave or irregular polygon) or too close to boundary,
  // locate the visual interior center (pole of inaccessibility)
  const steps = 24;
  for (let i = 1; i < steps; i += 1) {
    for (let j = 1; j < steps; j += 1) {
      const p = {
        x: minX + (i / steps) * width,
        y: minY + (j / steps) * height,
      };
      const d = pointToPolygonSignedDist(p, points);
      if (d > maxDist) {
        maxDist = d;
        bestPoint = p;
      }
    }
  }

  // Refine locally around bestPoint
  if (bestPoint && maxDist > 0) {
    let delta = cellSize / steps;
    for (let iter = 0; iter < 3; iter += 1) {
      delta /= 2;
      const neighbors = [
        { x: bestPoint.x + delta, y: bestPoint.y },
        { x: bestPoint.x - delta, y: bestPoint.y },
        { x: bestPoint.x, y: bestPoint.y + delta },
        { x: bestPoint.x, y: bestPoint.y - delta },
      ];
      for (const np of neighbors) {
        const d = pointToPolygonSignedDist(np, points);
        if (d > maxDist) {
          maxDist = d;
          bestPoint = np;
        }
      }
    }
    return bestPoint;
  }

  // Fallback if all grid probes were outside (degenerate polygon)
  return bestPoint || { x: midX, y: midY };
}

function getPathMidpoint(startPoint, walkingTarget, points) {
  const defaultMid = {
    x: startPoint.x * 0.62 + walkingTarget.x * 0.38,
    y: startPoint.y * 0.62 + walkingTarget.y * 0.38,
  };

  if (pointToPolygonSignedDist(defaultMid, points) > 0) {
    return defaultMid;
  }

  // If defaultMid crosses an exterior notch in concave shapes, probe blend fractions
  const blendFractions = [0.25, 0.4, 0.5, 0.75];
  let bestCandidate = null;
  let bestDist = -Infinity;

  for (const frac of blendFractions) {
    const candidate = {
      x: startPoint.x * frac + walkingTarget.x * (1 - frac),
      y: startPoint.y * frac + walkingTarget.y * (1 - frac),
    };
    const dist = pointToPolygonSignedDist(candidate, points);
    if (dist > bestDist) {
      bestDist = dist;
      bestCandidate = candidate;
    }
  }

  if (bestCandidate && bestDist > 0) {
    return bestCandidate;
  }

  return defaultMid;
}

function getWindVector(windDirection) {
  if (!windDirection || typeof windDirection !== "string") {
    return null;
  }

  const normalized = windDirection.trim().toUpperCase().replace(/[\s_-]+/g, "");

  const vectors = {
    N: { x: 0, y: -1 },
    NORTH: { x: 0, y: -1 },

    NE: { x: 0.71, y: -0.71 },
    NORTHEAST: { x: 0.71, y: -0.71 },

    E: { x: 1, y: 0 },
    EAST: { x: 1, y: 0 },

    SE: { x: 0.71, y: 0.71 },
    SOUTHEAST: { x: 0.71, y: 0.71 },

    S: { x: 0, y: 1 },
    SOUTH: { x: 0, y: 1 },

    SW: { x: -0.71, y: 0.71 },
    SOUTHWEST: { x: -0.71, y: 0.71 },

    W: { x: -1, y: 0 },
    WEST: { x: -1, y: 0 },

    NW: { x: -0.71, y: -0.71 },
    NORTHWEST: { x: -0.71, y: -0.71 },
  };

  return vectors[normalized] || null;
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
  if (!Array.isArray(points) || points.length < 3 || !scoutSection) {
    return "";
  }

  const windArrow = renderWindArrow(scoutSection.windDirection);
  const startPoint = getStartPoint(points, scoutSection.scoutStartSide);

  if (!startPoint) {
    return windArrow;
  }

  const walkingTarget = getWalkingTarget(points);
  const pathMidpoint = getPathMidpoint(startPoint, walkingTarget, points);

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
      <polyline points="${startPoint.x.toFixed(2)},${startPoint.y.toFixed(2)} ${pathMidpoint.x.toFixed(2)},${pathMidpoint.y.toFixed(2)} ${walkingTarget.x.toFixed(2)},${walkingTarget.y.toFixed(2)}" fill="none" stroke="#8a5a00" stroke-dasharray="10 7" stroke-linecap="round" stroke-width="4" marker-end="url(#walk-arrowhead)" />
      <circle cx="${startPoint.x.toFixed(2)}" cy="${startPoint.y.toFixed(2)}" fill="#a32121" r="10" stroke="#ffffff" stroke-width="4" />
      <text x="${startPoint.x.toFixed(2)}" y="${(startPoint.y - 16).toFixed(2)}" fill="#17221a" font-family="Arial, sans-serif" font-size="15" font-weight="700" text-anchor="middle">ప్రారంభం</text>
    </g>`;
}

renderScoutOverlay.getStartPoint = getStartPoint;
renderScoutOverlay.getWalkingTarget = getWalkingTarget;
renderScoutOverlay.getPathMidpoint = getPathMidpoint;
renderScoutOverlay.pointToPolygonSignedDist = pointToPolygonSignedDist;
renderScoutOverlay.closestPointOnSegment = closestPointOnSegment;

module.exports = renderScoutOverlay;
