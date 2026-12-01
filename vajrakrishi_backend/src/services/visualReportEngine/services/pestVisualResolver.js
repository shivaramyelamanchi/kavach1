const fs = require("fs");
const path = require("path");

const PEST_ASSETS_DIR = path.resolve(__dirname, "../assets/pests");

/**
 * Normalizes input crop name to a lowercase canonical directory name.
 * e.g. "Redgram", "red gram" -> "redgram"
 */
function normalizeCrop(crop) {
  if (!crop || typeof crop !== "string") return "";
  const cleaned = crop
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?]+$/, "")
    .trim();

  if (cleaned.includes("redgram") || cleaned.includes("red gram") || cleaned.includes("pigeonpea")) return "redgram";
  if (cleaned.includes("cotton")) return "cotton";
  if (cleaned.includes("bengal gram") || cleaned.includes("bengalgram")) return "bengal_gram";
  if (cleaned.includes("chickpea")) return "chickpea";
  if (cleaned.includes("chilli") || cleaned.includes("chili")) return "chilli";
  if (cleaned.includes("paddy") || cleaned.includes("rice")) return "paddy";
  if (cleaned.includes("castor")) return "castor";
  if (cleaned.includes("maize") || cleaned.includes("corn")) return "maize";
  if (cleaned.includes("tomato")) return "tomato";
  if (cleaned.includes("groundnut") || cleaned.includes("ground nut") || cleaned.includes("peanut")) return "groundnut";
  if (cleaned.includes("cauliflower")) return "cauliflower";

  return cleaned.replace(/\s+/g, "_");
}

/**
 * Maps incoming pest name (English or Telugu string/object) to a canonical pest identity.
 */
function getCanonicalPestKey(pestInput) {
  if (!pestInput) return null;

  let text = "";
  if (typeof pestInput === "string") {
    text = pestInput;
  } else if (typeof pestInput === "object") {
    text = `${pestInput.en || ""} ${pestInput.te || ""}`;
  }
  const s = text.toLowerCase().trim();
  if (!s) return null;

  // 1. Spotted Pod Borer (Maruca) - check before generic pod borer
  if (
    s.includes("maruca") ||
    s.includes("మరుకా") ||
    s.includes("spotted pod borer") ||
    s.includes("మచ్చల కాయ తొలిచే")
  ) {
    return "maruca";
  }

  // 2. Red Pod Borer - check before generic pod borer
  if (s.includes("red pod borer") || s.includes("ఎర్ర కాయ తొలిచే")) {
    return "red_pod_borer";
  }

  // 3. Helicoverpa / Gram Pod Borer / American Bollworm
  if (
    s.includes("helicoverpa") ||
    s.includes("శనగ కాయ") ||
    s.includes("gram pod borer") ||
    s.includes("american bollworm") ||
    s.includes("అమెరికన్ కాయతొలుచు") ||
    s.includes("pod borer") ||
    s.includes("కాయతొలుచు పురుగు") ||
    s.includes("కాయ తొలిచే పురుగు")
  ) {
    return "helicoverpa";
  }

  // 4. Pink Bollworm
  if (s.includes("pink bollworm") || s.includes("గులాబీ రంగు")) {
    return "pink_bollworm";
  }

  // 5. Spotted Bollworm
  if (s.includes("spotted bollworm") || s.includes("మచ్చల కాయతొలుచు")) {
    return "spotted_bollworm";
  }

  // 6. Black Thrips
  if (s.includes("black thrips") || s.includes("నల్ల త్రిప్స్")) {
    return "black_thrips";
  }

  // 7. Thrips
  if (s.includes("thrips") || s.includes("త్రిప్స్")) {
    return "thrips";
  }

  // 8. Aphids
  if (s.includes("aphid") || s.includes("పేనుబంక")) {
    return "aphids";
  }

  // 9. Tobacco Caterpillar
  if (s.includes("tobacco caterpillar") || s.includes("పొగాకు లద్దె")) {
    return "tobacco_caterpillar";
  }

  // 10. Fall Armyworm
  if (s.includes("fall armyworm") || s.includes("ఫాల్ ఆర్మీవార్మ్")) {
    return "fall_armyworm";
  }

  // 11. Cutworm
  if (s.includes("cutworm") || s.includes("కట్‌వార్మ్") || s.includes("కట్ వార్మ్") || s.includes("కత్తిరించే పురుగు")) {
    return "cutworm";
  }

  // 12. Jassids / Leafhopper
  if (s.includes("jassid") || s.includes("జాసిడ్") || s.includes("ఆకుదూకే పురుగు") || s.includes("leafhopper") || s.includes("empoasca")) {
    return "jassid";
  }

  // 13. Whitefly
  if (s.includes("whitefly") || s.includes("తెల్లదోమ")) {
    return "whitefly";
  }

  // 14. Pod Fly
  if (s.includes("pod fly") || s.includes("కాయ ఈగ")) {
    return "pod_fly";
  }

  // 15. Brown Planthopper
  if (s.includes("brown planthopper") || s.includes("ప్లాంట్‌హాపర్") || s.includes("గోధుమ రంగు దోమ")) {
    return "brown_planthopper";
  }

  // 16. Leaf Folder
  if (s.includes("leaf folder") || s.includes("ఆకు చుట్టు")) {
    return "leaf_folder";
  }

  // 17. Stem Borer (Paddy)
  if (s.includes("early shoot borer") || s.includes("whitehead") || s.includes("వరి stem borer")) {
    return "paddy_stem_borer";
  }

  // 18. Leaf Miner
  if (s.includes("leaf miner") || s.includes("leafminer") || s.includes("ఆకు తొలిచే")) {
    return "leaf_miner";
  }

  // 19. Castor Semi-Looper
  if (s.includes("castor semi-looper") || s.includes("ఆముదం అర్ధ-లూపర్")) {
    return "castor_semilooper";
  }

  // 20. Capsule Borer
  if (s.includes("capsule borer") || s.includes("గింజకాయ తొలిచే")) {
    return "capsule_borer";
  }

  // 21. Diamondback Moth
  if (s.includes("diamondback moth") || s.includes("డైమండ్ బ్యాక్")) {
    return "diamondback_moth";
  }

  return s.replace(/[^a-z0-9_]+/g, "_");
}

/**
 * Maps a canonical pest key to the crop-specific asset file name.
 */
const CROP_PEST_FILE_MAP = {
  helicoverpa: {
    redgram: "gram_pod_borer",
    cotton: "gram_pod_borer",
    chickpea: "gram_pod_borer",
    bengal_gram: "gram_pod_borer",
    default: "gram_pod_borer",
  },
};

function getPestFileName(canonicalPestKey, normalizedCrop) {
  if (!canonicalPestKey) return null;
  const cropMapping = CROP_PEST_FILE_MAP[canonicalPestKey];
  if (cropMapping) {
    return cropMapping[normalizedCrop] || cropMapping.default || canonicalPestKey;
  }
  return canonicalPestKey;
}

/**
 * Main Crop-Specific Pest Visual Resolver.
 * Looks ONLY for: assets/pests/<crop>/<pest>.png
 * Returns base64 data URI if found, or null if no crop visual exists.
 * Does NOT fallback to common.png.
 */
function resolvePestVisualAsset(visualAssetOrOptions, cropParam, primaryConcernParam) {
  let visualAsset = null;
  let crop = null;
  let primaryConcern = null;

  if (
    visualAssetOrOptions &&
    typeof visualAssetOrOptions === "object" &&
    !Array.isArray(visualAssetOrOptions)
  ) {
    crop = visualAssetOrOptions.crop;
    primaryConcern = visualAssetOrOptions.primaryConcern || visualAssetOrOptions.pestIdentity;
    visualAsset = visualAssetOrOptions.visualAsset;
  } else {
    visualAsset = visualAssetOrOptions;
    crop = cropParam;
    primaryConcern = primaryConcernParam;
  }

  // 1. If visualAsset is already a data URI or external URL, return as-is
  if (typeof visualAsset === "string") {
    const trimmed = visualAsset.trim();
    if (
      trimmed.startsWith("data:") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://")
    ) {
      return trimmed;
    }
  }

  // 2. Normalize crop
  const normalizedCrop = normalizeCrop(crop);
  if (!normalizedCrop) {
    return null;
  }

  // 3. Normalize pest to canonical key
  const canonicalPestKey = getCanonicalPestKey(primaryConcern || visualAsset);
  if (!canonicalPestKey) {
    return null;
  }

  // 4. Resolve filename for this crop
  const fileName = getPestFileName(canonicalPestKey, normalizedCrop);
  if (!fileName) {
    return null;
  }

  // 5. Look ONLY for: assets/pests/<crop>/<pest>.png
  const candidateNames = [
    fileName.endsWith(".png") ? fileName : `${fileName}.png`,
  ];

  for (const name of candidateNames) {
    const filePath = path.join(PEST_ASSETS_DIR, normalizedCrop, name);
    if (fs.existsSync(filePath)) {
      try {
        const fileBuffer = fs.readFileSync(filePath);
        return `data:image/png;base64,${fileBuffer.toString("base64")}`;
      } catch (err) {
        console.error(`[pestVisualResolver] Error reading asset at ${filePath}:`, err);
        return null;
      }
    }
  }

  // 6. If no crop-specific visual exists, return null (text-only card)
  return null;
}

module.exports = {
  resolvePestVisualAsset,
  normalizeCrop,
  getCanonicalPestKey,
  getPestFileName,
  PEST_ASSETS_DIR,
};
