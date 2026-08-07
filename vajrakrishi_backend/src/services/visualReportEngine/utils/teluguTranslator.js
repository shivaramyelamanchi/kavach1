
const translate = {
  crop: {
    castor: "ఆముదం",
    cotton: "పత్తి",
    maize: "మొక్కజొన్న",
    redgram: "కందులు",
    bengalgram: "శనగ",
    tomato: "టమాటా",
  },

  season: {
    Kharif: "ఖరీఫ్",
    Rabi: "రబీ",
    Summer: "వేసవి",
  },

  risk: {
    LOW: "తక్కువ",
    MEDIUM: "మధ్యస్థ",
    HIGH: "అధిక",
  },

  reportMode: {
    ESTABLISHMENT: "పంట స్థాపన దశ",
    EARLY_MONITORING: "ప్రారంభ పర్యవేక్షణ",
    ACTIVE_INFESTATION: "క్రియాశీల పురుగు పర్యవేక్షణ",
    DISEASE_MANAGEMENT: "వ్యాధి నిర్వహణ",
  },

  direction: {
    N: "ఉత్తరం",
    S: "దక్షిణం",
    E: "తూర్పు",
    W: "పడమర",

    North: "ఉత్తరం",
    South: "దక్షిణం",
    East: "తూర్పు",
    West: "పడమర",

    NE: "ఈశాన్యం",
    NW: "వాయువ్యం",
    SE: "ఆగ్నేయం",
    SW: "నైరుతి",

    "North-East": "ఈశాన్యం",
    "North-West": "వాయువ్యం",
    "South-East": "ఆగ్నేయం",
    "South-West": "నైరుతి",
  },
};

function t(type, value) {
  if (value == null) return value;
  return translate[type]?.[value] || value;
}

module.exports = { t };