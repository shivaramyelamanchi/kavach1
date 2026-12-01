const { escapeHtml } = require("../../utils/htmlEscape");

function getPestClues(advisory) {
  const crop = String(advisory.crop || "").toLowerCase();
  const concern = String(advisory.pestSection?.primaryConcern || advisory.primaryConcern || "").toLowerCase();

  let whereToLook = "మొక్క పైభాగం, పూత మరియు లేత ఆకుల వద్ద";
  let whatToLook = "ఆకులు/పూలపై నష్టం లేదా పురుగుల ఉనికి";

  if (crop.includes("redgram") && (concern.includes("శనగ") || concern.includes("helicoverpa") || concern.includes("pod borer"))) {
    whereToLook = "పూల గుత్తులు, మొగ్గలు మరియు లేత కాయలు";
    whatToLook = "పూలు రాలడం, కొరికిన నష్టం లేదా గొంగళి పురుగులు";
  } else if (advisory.scoutingFocus) {
    const parts = advisory.scoutingFocus.split(";");
    whatToLook = parts[0].replace(/కోసం పరిశీలించండి$/, "").trim();
  }

  return { whereToLook, whatToLook };
}

function renderPestCard(viewModel) {
  const { advisory } = viewModel;
  const visualAsset = advisory.pestSection?.visualAsset;
  const pestName = advisory.pestSection?.primaryConcern || "-";
  const { whereToLook, whatToLook } = getPestClues(advisory);

  return `
    <div class="card pest-card-horiz">
      <div class="pest-info-left">
        <div class="section-tag pest-tag">🐛 ప్రధాన పురుగు</div>
        <div class="pest-name">${escapeHtml(pestName)}</div>
        <div class="clue-row">
          <div class="clue-item">
            <span class="clue-label">📍 ఎక్కడ చూడాలి:</span>
            <span class="clue-value">${escapeHtml(whereToLook)}</span>
          </div>
          <div class="clue-item">
            <span class="clue-label">🔎 ఏమి చూడాలి:</span>
            <span class="clue-value">${escapeHtml(whatToLook)}</span>
          </div>
        </div>
      </div>
      <div class="pest-visual-area">
        ${visualAsset ? `<img class="pest-visual" src="${escapeHtml(visualAsset)}" alt="" />` : ""}
      </div>
    </div>
  `;
}

module.exports = renderPestCard;
