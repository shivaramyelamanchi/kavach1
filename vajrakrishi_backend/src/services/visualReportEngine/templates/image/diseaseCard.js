const { escapeHtml } = require("../../utils/htmlEscape");

function getDiseaseClues(advisory) {
  const crop = String(advisory.crop || "").toLowerCase();
  const disease = String(advisory.diseaseSection?.majorDisease || advisory.majorDisease || "").toLowerCase();

  let diseaseClue = "ఆకులపై మచ్చలు, రంగు మార్పు లేదా వాడిపోవడం";

  if (crop.includes("redgram") && (disease.includes("వంధ్యత్వ") || disease.includes("sterility") || disease.includes("mosaic"))) {
    diseaseClue = "పూలు పూయకపోవడం, లేత ఆకుపచ్చ దట్టమైన ఆకులు (మొజాయిక్ లక్షణాలు)";
  } else if (advisory.scoutingFocus && advisory.scoutingFocus.includes(";")) {
    const parts = advisory.scoutingFocus.split(";");
    diseaseClue = parts[1].replace(/కోసం పరిశీలించండి$/, "").trim();
  }

  return { diseaseClue };
}

function renderDiseaseCard(viewModel) {
  const { advisory } = viewModel;
  const diseaseName = advisory.diseaseSection?.majorDisease || "-";
  const { diseaseClue } = getDiseaseClues(advisory);
  const diseaseVisualAsset = advisory.diseaseSection?.visualAsset;

  return `
    <div class="card disease-card-horiz">
      <div class="disease-info-left">
        <div class="section-tag disease-tag">🦠 వ్యాధి</div>
        <div class="disease-name">${escapeHtml(diseaseName)}</div>
        <div class="clue-row">
          <div class="clue-item">
            <span class="clue-label disease-clue-label">🔎 ఏమి చూడాలి:</span>
            <span class="clue-value">${escapeHtml(diseaseClue)}</span>
          </div>
        </div>
      </div>
      <div class="disease-visual-area">
        ${diseaseVisualAsset ? `
          <img class="disease-visual" src="${escapeHtml(diseaseVisualAsset)}" alt="" />
        ` : `
          <div class="disease-visual-placeholder">
            <span class="placeholder-icon">🔬</span>
            <span class="placeholder-title">క్షేత్ర పరిశీలన</span>
            <span class="placeholder-badge">ఆకులు / పూత లక్షణాలు</span>
          </div>
        `}
      </div>
    </div>
  `;
}

module.exports = renderDiseaseCard;
