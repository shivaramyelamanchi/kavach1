// function generateReport(data) {
//   console.log("===== REPORT DEBUG =====");
//   console.log(data.pests);

//   let todayAction = "";

//   if (data.pests.reportMode === "ESTABLISHMENT") {
//     todayAction = data.pests.todayPriority;
//   } else {
//     todayAction = `Inspect ${data.pests.primaryConcern} symptoms starting from the ${data.scout.startSide} side of the field.`;
//   }

//   return {
//     crop: data.crop,

//     das: data.das,

//     stage: data.stage,

//     season: data.season,

//     temperature: data.weather.temperature,

//     humidity: data.weather.humidity,

//     rainfall: data.weather.rainfall,

//     windDirection: data.pests.showScoutSection
//       ? data.weather.windDirection
//       : "",

//     risk: data.risk.risk,

//     riskScore: data.risk.score,

//     reasons: data.risk.reasons,

//     todayPriority: data.pests.todayPriority,

//     recommendedActions: data.pests.recommendedActions,

//     reportMode: data.pests.reportMode,

//     showPestSection: data.pests.showPestSection,

//     showDiseaseSection: data.pests.showDiseaseSection,

//     showScoutSection: data.pests.showScoutSection,

//     primaryConcern: data.pests.showPestSection
//       ? data.pests.primaryConcern
//       : "",

//     secondaryConcern: data.pests.showPestSection
//       ? data.pests.secondaryConcern
//       : "",

//     majorDisease: data.pests.showDiseaseSection
//       ? data.pests.majorDisease
//       : "",

//     scoutingFocus: data.pests.showScoutSection
//       ? data.pests.scoutingFocus
//       : "",

//     precaution: data.pests.precaution,

//     scoutStartSide: data.pests.showScoutSection
//       ? data.scout.startSide
//       : "",

//     scoutCoordinates: data.pests.showScoutSection
//       ? data.scout.primaryPoints
//       : [],

//     todayAction,
//   };
// }

// module.exports = generateReport;
const LANGUAGE = process.env.REPORT_LANGUAGE || "te";

function getText(value) {
  if (value == null) return "";

  if (typeof value === "object" && !Array.isArray(value)) {
    return value[LANGUAGE] || value.en || "";
  }

  return value;
}

function getTextArray(arr = []) {
  return arr.map((item) => getText(item));
}

const directionMap = {
  W: { en: "West", te: "పడమర" },
  E: { en: "East", te: "తూర్పు" },
  N: { en: "North", te: "ఉత్తరం" },
  S: { en: "South", te: "దక్షిణం" },
  NW: { en: "North West", te: "వాయువ్యం" },
  NE: { en: "North East", te: "ఈశాన్యం" },
  SW: { en: "South West", te: "నైరుతి" },
  SE: { en: "South East", te: "ఆగ్నేయం" },
};

const riskMap = {
  LOW: {
    en: "Low",
    te: "తక్కువ",
  },
  MEDIUM: {
    en: "Medium",
    te: "మధ్యస్థ",
  },
  HIGH: {
    en: "High",
    te: "అధిక",
  },
};

function getDirection(direction) {
  if (!direction) return "";

  const value = directionMap[direction];

  if (!value) return direction;

  return value[LANGUAGE] || value.en;
}

function getRisk(risk) {
  if (!risk) return "";

  const value = riskMap[risk];

  if (!value) return risk;

  return value[LANGUAGE] || value.en;
}

function generateReport(data) {
  console.log("===== REPORT DEBUG =====");
  console.log(data.pests);

  let todayAction = "";

  if (data.pests.reportMode === "ESTABLISHMENT") {
    todayAction = getText(data.pests.todayPriority);
  } else {
    if (LANGUAGE === "te") {
      todayAction = `పొలం ${getDirection(
        data.scout.startSide
      )} వైపు నుండి ${getText(
        data.pests.primaryConcern
      )} లక్షణాలను పరిశీలించండి.`;
    } else {
      todayAction = `Inspect ${getText(
        data.pests.primaryConcern
      )} symptoms starting from the ${getDirection(
        data.scout.startSide
      )} side of the field.`;
    }
  }

  return {
    crop: data.crop,

    das: data.das,

    stage: getText(data.stage),

    season: data.season,

    temperature: data.weather.temperature,

    humidity: data.weather.humidity,

    rainfall: data.weather.rainfall,

    windDirection: data.pests.showScoutSection
      ? data.weather.windDirection
      : "",

    risk: getRisk(data.risk.risk),

    riskScore: data.risk.score,

    reasons: data.risk.reasons,

    todayPriority: getText(data.pests.todayPriority),

    recommendedActions: getTextArray(
      data.pests.recommendedActions
    ),

    reportMode: data.pests.reportMode,

    showPestSection: data.pests.showPestSection,

    showDiseaseSection: data.pests.showDiseaseSection,

    showScoutSection: data.pests.showScoutSection,

    primaryConcern: data.pests.showPestSection
      ? getText(data.pests.primaryConcern)
      : "",

    secondaryConcern: data.pests.showPestSection
      ? getText(data.pests.secondaryConcern)
      : "",

    majorDisease: data.pests.showDiseaseSection
      ? getText(data.pests.majorDisease)
      : "",

    scoutingFocus: data.pests.showScoutSection
      ? getText(data.pests.scoutingFocus)
      : "",

    precaution: getText(data.pests.precaution),

    scoutStartSide: data.pests.showScoutSection
      ? data.scout.startSide
      : "",

    scoutCoordinates: data.pests.showScoutSection
      ? data.scout.primaryPoints
      : [],

    todayAction,
  };
}

module.exports = generateReport;