const assert = require("assert");
const renderScoutOverlay = require("../svg/scoutOverlay");

const {
  getStartPoint,
  getWalkingTarget,
  getPathMidpoint,
  pointToPolygonSignedDist,
} = renderScoutOverlay;

console.log("Running Visual Report Engine scoutOverlay geometry tests...\n");

// ============================================================================
// 1. RECTANGULAR POLYGON TESTS
// ============================================================================
console.log("1. Testing rectangular field geometry...");

const rectPoints = [
  { x: 100, y: 100 },
  { x: 500, y: 100 },
  { x: 500, y: 300 },
  { x: 100, y: 300 },
];

// Test North side selection: should locate the boundary side midpoint at (300, 100)
// and NOT snap to corner vertices (100, 100) or (500, 100)
const northStart = getStartPoint(rectPoints, "North");
assert(northStart, "North start point should be found");
assert.strictEqual(northStart.x, 300, "North start marker X must be at edge midpoint (300)");
assert.strictEqual(northStart.y, 100, "North start marker Y must be on North boundary edge (100)");

// Test South side selection
const southStart = getStartPoint(rectPoints, "South");
assert(southStart, "South start point should be found");
assert.strictEqual(southStart.x, 300, "South start marker X must be at edge midpoint (300)");
assert.strictEqual(southStart.y, 300, "South start marker Y must be on South boundary edge (300)");

// Test East side selection
const eastStart = getStartPoint(rectPoints, "East");
assert(eastStart, "East start point should be found");
assert.strictEqual(eastStart.x, 500, "East start marker X must be on East boundary edge (500)");
assert.strictEqual(eastStart.y, 200, "East start marker Y must be at edge midpoint (200)");

// Test West side selection
const westStart = getStartPoint(rectPoints, "West");
assert(westStart, "West start point should be found");
assert.strictEqual(westStart.x, 100, "West start marker X must be on West boundary edge (100)");
assert.strictEqual(westStart.y, 200, "West start marker Y must be at edge midpoint (200)");

// Test Corner direction (North-East)
const neStart = getStartPoint(rectPoints, "North-East");
assert(neStart, "NE start point should be found");
assert.strictEqual(neStart.x, 500, "NE start marker X must be at corner (500)");
assert.strictEqual(neStart.y, 100, "NE start marker Y must be at corner (100)");

// Test abbreviation ("NE")
const neAbbrevStart = getStartPoint(rectPoints, "NE");
assert.deepStrictEqual(neAbbrevStart, neStart, "NE abbreviation should match North-East");

// Test rectangular walking target: must be inside and centered
const rectWalkingTarget = getWalkingTarget(rectPoints);
assert(rectWalkingTarget, "Walking target must exist for rectangle");
assert.strictEqual(rectWalkingTarget.x, 300, "Rectangular walking target X should be centered at 300");
assert.strictEqual(rectWalkingTarget.y, 200, "Rectangular walking target Y should be centered at 200");
assert(
  pointToPolygonSignedDist(rectWalkingTarget, rectPoints) > 0,
  "Rectangular walking target must be strictly inside the polygon",
);

// Test SVG output for rectangle
const rectSvg = renderScoutOverlay(rectPoints, {
  scoutStartSide: "North",
  windDirection: "NE",
});
assert(rectSvg.includes("Suggested scouting path"), "SVG should include scouting path");
assert(rectSvg.includes("Wind direction NE"), "SVG should include wind direction");
assert(rectSvg.includes("300.00,100.00"), "SVG polyline should start at boundary midpoint (300, 100)");
assert(rectSvg.includes("300.00,200.00"), "SVG polyline should end at walking target (300, 200)");
assert(rectSvg.includes("ప్రారంభం"), "SVG should contain start label");

console.log("   ✓ Rectangular tests passed successfully.");

// ============================================================================
// 2. CONCAVE POLYGON TESTS (L-SHAPE AND U-SHAPE)
// ============================================================================
console.log("2. Testing irregular and concave field geometry...");

// L-shaped field with an exterior cutout:
// (100,100) -> (200,100) -> (200,300) -> (400,300) -> (400,400) -> (100,400)
// For X in (200, 400) and Y in (100, 300), points are OUTSIDE the field!
const lShapePoints = [
  { x: 100, y: 100 },
  { x: 200, y: 100 },
  { x: 200, y: 300 },
  { x: 400, y: 300 },
  { x: 400, y: 400 },
  { x: 100, y: 400 },
];

// Verify arithmetic mean of vertices is OUTSIDE the L-shape (demonstrating the original bug)
const lVertexMean = {
  x: lShapePoints.reduce((sum, p) => sum + p.x, 0) / lShapePoints.length,
  y: lShapePoints.reduce((sum, p) => sum + p.y, 0) / lShapePoints.length,
};
const lVertexMeanDist = pointToPolygonSignedDist(lVertexMean, lShapePoints);
assert(
  lVertexMeanDist < 0,
  `Unchecked vertex average (${lVertexMean.x.toFixed(1)}, ${lVertexMean.y.toFixed(1)}) must be outside L-shape (distance: ${lVertexMeanDist.toFixed(1)})`,
);

// Verify corrected getWalkingTarget produces an interior point
const lWalkingTarget = getWalkingTarget(lShapePoints);
assert(lWalkingTarget, "L-shape walking target must exist");
const lTargetDist = pointToPolygonSignedDist(lWalkingTarget, lShapePoints);
assert(
  lTargetDist > 0,
  `Corrected walking target (${lWalkingTarget.x.toFixed(1)}, ${lWalkingTarget.y.toFixed(1)}) must be strictly inside the L-shape (distance: ${lTargetDist.toFixed(1)})`,
);

// U-shaped / horseshoe field with a deep exterior slot in the center:
const uShapePoints = [
  { x: 100, y: 100 },
  { x: 200, y: 100 },
  { x: 200, y: 250 },
  { x: 400, y: 250 },
  { x: 400, y: 100 },
  { x: 500, y: 100 },
  { x: 500, y: 350 },
  { x: 100, y: 350 },
];

// Verify arithmetic mean of vertices is OUTSIDE the U-shape (in the central slot at 300, 200)
const uVertexMean = {
  x: uShapePoints.reduce((sum, p) => sum + p.x, 0) / uShapePoints.length,
  y: uShapePoints.reduce((sum, p) => sum + p.y, 0) / uShapePoints.length,
};
const uVertexMeanDist = pointToPolygonSignedDist(uVertexMean, uShapePoints);
assert(
  uVertexMeanDist < 0,
  `Unchecked vertex average (${uVertexMean.x}, ${uVertexMean.y}) must be outside U-shape (distance: ${uVertexMeanDist})`,
);

// Verify corrected getWalkingTarget produces an interior point
const uWalkingTarget = getWalkingTarget(uShapePoints);
assert(uWalkingTarget, "U-shape walking target must exist");
const uTargetDist = pointToPolygonSignedDist(uWalkingTarget, uShapePoints);
assert(
  uTargetDist > 0,
  `Corrected walking target (${uWalkingTarget.x.toFixed(1)}, ${uWalkingTarget.y.toFixed(1)}) must be strictly inside the U-shape (distance: ${uTargetDist.toFixed(1)})`,
);

// Test start side on concave field: North on U-shape
const uNorthStart = getStartPoint(uShapePoints, "North");
assert(uNorthStart, "North start point on U-shape must exist");
assert.strictEqual(uNorthStart.y, 100, "North start marker Y must be on the top boundary edge (100)");

// Test path midpoint stays inside polygon
const uMidpoint = getPathMidpoint(uNorthStart, uWalkingTarget, uShapePoints);
const uMidpointDist = pointToPolygonSignedDist(uMidpoint, uShapePoints);
assert(
  uMidpointDist > 0,
  `Path midpoint (${uMidpoint.x.toFixed(1)}, ${uMidpoint.y.toFixed(1)}) must stay inside the U-shape (distance: ${uMidpointDist.toFixed(1)})`,
);

// Render full overlay on U-shape and verify markup
const uSvg = renderScoutOverlay(uShapePoints, {
  scoutStartSide: "South",
  windDirection: "S",
});
assert(uSvg.includes("Suggested scouting path"), "U-shape SVG must contain scouting path");
assert(uSvg.includes("Wind direction S"), "U-shape SVG must contain wind arrow");

console.log("   ✓ Concave tests passed successfully.");

// ============================================================================
// 3. INVALID / DEGENERATE COORDINATES & INPUT HANDLING
// ============================================================================
console.log("3. Testing invalid/degenerate coordinates and safety fallbacks...");

// Null, empty, and insufficient coordinates (< 3 points)
assert.strictEqual(getStartPoint([], "North"), null, "Empty points should return null");
assert.strictEqual(getStartPoint(null, "North"), null, "Null points should return null");
assert.strictEqual(getStartPoint([{ x: 10, y: 10 }], "North"), null, "Single point should return null");
assert.strictEqual(
  getStartPoint([{ x: 10, y: 10 }, { x: 20, y: 20 }], "North"),
  null,
  "Two points should return null",
);

assert.strictEqual(getWalkingTarget([]), null, "Empty points should return null walking target");
assert.strictEqual(getWalkingTarget(null), null, "Null points should return null walking target");
assert.strictEqual(getWalkingTarget([{ x: 10, y: 10 }]), null, "Insufficient points should return null walking target");

// Missing or invalid scoutSection
assert.strictEqual(renderScoutOverlay([], { scoutStartSide: "North" }), "", "Empty points should render empty SVG");
assert.strictEqual(renderScoutOverlay(rectPoints, null), "", "Null scoutSection should render empty SVG");
assert.strictEqual(renderScoutOverlay(null, null), "", "Null points and null scoutSection should render empty SVG");

// Unknown startSide with valid wind direction should render only wind arrow without walking path
const unknownSideSvg = renderScoutOverlay(rectPoints, {
  scoutStartSide: "UnknownSide",
  windDirection: "W",
});
assert(unknownSideSvg.includes("Wind direction W"), "Should render wind arrow for valid wind direction");
assert(!unknownSideSvg.includes("Suggested scouting path"), "Should not render walking path for unknown side");

// Unknown wind direction with valid startSide should render walking path without wind arrow
const unknownWindSvg = renderScoutOverlay(rectPoints, {
  scoutStartSide: "North",
  windDirection: "InvalidWind",
});
assert(unknownWindSvg.includes("Suggested scouting path"), "Should render walking path for valid start side");
assert(!unknownWindSvg.includes("Wind direction"), "Should not render wind arrow for invalid wind direction");

console.log("   ✓ Safety and invalid input tests passed successfully.");

// ============================================================================
// 4. VERIFICATION OF INTEGRATION THROUGH renderFieldMap
// ============================================================================
console.log("4. Testing integration with renderFieldMap...");

const renderFieldMap = require("../svg");

const mockViewModel = {
  farmer: {
    fieldCoordinates: [
      [14.6819, 77.6006],
      [14.6850, 77.6006],
      [14.6850, 77.6040],
      [14.6819, 77.6040],
    ],
  },
  advisory: {
    scoutSection: {
      windDirection: "NE",
      scoutStartSide: "North",
      scoutingFocus: "Inspect vegetative edges",
    },
  },
};

const renderedSvg = renderFieldMap(mockViewModel);
assert(typeof renderedSvg === "string" && renderedSvg.length > 0, "renderFieldMap must produce an SVG string");
assert(renderedSvg.includes("<polygon"), "SVG must include the field boundary polygon");
assert(renderedSvg.includes("Suggested scouting path"), "SVG must include scout overlay");
assert(renderedSvg.includes("Wind direction NE"), "SVG must include wind direction NE");

console.log("   ✓ Integration test passed successfully.\n");

console.log("All scoutOverlay geometry tests passed successfully!");
