const assert = require("assert");
const {
  resolvePestVisualAsset,
  normalizeCrop,
  getCanonicalPestKey,
  getPestFileName,
} = require("../services/pestVisualResolver");

console.log("Running Visual Report Engine pestVisualResolver tests...\n");

// 1. Crop Normalization
console.log("1. Testing crop normalization...");
assert.strictEqual(normalizeCrop("Redgram"), "redgram");
assert.strictEqual(normalizeCrop("red gram"), "redgram");
assert.strictEqual(normalizeCrop("Cotton"), "cotton");
assert.strictEqual(normalizeCrop("Bengal Gram"), "bengal_gram");
assert.strictEqual(normalizeCrop("Chickpea"), "chickpea");
assert.strictEqual(normalizeCrop("Chilli"), "chilli");
assert.strictEqual(normalizeCrop("Paddy"), "paddy");
assert.strictEqual(normalizeCrop(""), "");
assert.strictEqual(normalizeCrop(null), "");
console.log("   ✓ Crop normalization passed.");

// 2. Pest Key Normalization
console.log("2. Testing pest key normalization...");
assert.strictEqual(getCanonicalPestKey("Gram Pod Borer (Helicoverpa)"), "helicoverpa");
assert.strictEqual(getCanonicalPestKey("శనగ కాయ తొలిచే పురుగు (హెలికోవెర్పా)"), "helicoverpa");
assert.strictEqual(getCanonicalPestKey("Pod Borer (Helicoverpa)"), "helicoverpa");
assert.strictEqual(getCanonicalPestKey("American Bollworm"), "helicoverpa");
assert.strictEqual(getCanonicalPestKey("Spotted Pod Borer (Maruca)"), "maruca");
assert.strictEqual(getCanonicalPestKey("Pink Bollworm"), "pink_bollworm");
assert.strictEqual(getCanonicalPestKey("Tobacco Caterpillar"), "tobacco_caterpillar");
assert.strictEqual(getCanonicalPestKey("Fall Armyworm"), "fall_armyworm");
assert.strictEqual(getCanonicalPestKey("Cutworm"), "cutworm");
assert.strictEqual(getCanonicalPestKey("Aphids"), "aphids");
assert.strictEqual(getCanonicalPestKey("Black Thrips"), "black_thrips");
assert.strictEqual(getCanonicalPestKey("Thrips"), "thrips");
console.log("   ✓ Pest key normalization passed.");

// 3. Crop-Specific Asset Resolution (Redgram Helicoverpa)
console.log("3. Testing crop-specific visual resolution for Redgram...");
const redgramVisualTE = resolvePestVisualAsset(null, "Redgram", "శనగ కాయ తొలిచే పురుగు (హెలికోవెర్పా)");
assert.ok(redgramVisualTE && redgramVisualTE.startsWith("data:image/png;base64,"), "Should return base64 for Redgram TE");

const redgramVisualEN = resolvePestVisualAsset(null, "Redgram", "Gram Pod Borer (Helicoverpa)");
assert.ok(redgramVisualEN && redgramVisualEN.startsWith("data:image/png;base64,"), "Should return base64 for Redgram EN");
assert.strictEqual(redgramVisualTE, redgramVisualEN, "TE and EN should resolve to the exact same image asset");
console.log("   ✓ Redgram crop-specific visual resolved successfully.");

// 4. Missing Crop-Specific Visual Returns Null (No Common Fallback)
console.log("4. Testing missing crop visual returns null (NO common fallback)...");
const cottonHelicoverpa = resolvePestVisualAsset(null, "Cotton", "American Bollworm");
assert.strictEqual(cottonHelicoverpa, null, "Cotton Helicoverpa must return null until crop visual is created");

const chickpeaHelicoverpa = resolvePestVisualAsset(null, "Chickpea", "Pod Borer (Helicoverpa)");
assert.strictEqual(chickpeaHelicoverpa, null, "Chickpea Helicoverpa must return null until crop visual is created");

const redgramPlumeMoth = resolvePestVisualAsset(null, "Redgram", "ఈక పురుగు");
assert.strictEqual(redgramPlumeMoth, null, "Pests without visual must return null");

const maizeFAW = resolvePestVisualAsset(null, "Maize", "Fall Armyworm");
assert.strictEqual(maizeFAW, null, "Maize FAW must return null until crop visual is created");
console.log("   ✓ Missing crop visuals correctly return null without fallback.");

// 5. Direct data URI or URL passthrough
console.log("5. Testing direct data URI passthrough...");
const directUri = "data:image/png;base64,ALREADY_LOADED";
assert.strictEqual(resolvePestVisualAsset(directUri, "Redgram", "Helicoverpa"), directUri);
console.log("   ✓ Direct data URI passthrough passed.");

console.log("\nAll pestVisualResolver tests passed successfully!");
