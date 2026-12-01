function renderScoutCard(viewModel) {
  const { advisory } = viewModel;

  if (!advisory.scoutSection) {
    return "";
  }

  return `
    <div class="card scout-card">

      <div class="scout-title">
        🔍 పరిశీలన ప్రణాళిక
      </div>

      <div class="scout-top-row">

        <div class="scout-item">
          <div class="scout-label">🧭 గాలి దిశ</div>
          <div class="scout-value">
            ${advisory.scoutSection.windDirection || "-"}
          </div>
        </div>

        <div class="scout-item">
          <div class="scout-label">📍 ప్రారంభం</div>
          <div class="scout-value">
            ${advisory.scoutSection.scoutStartSide || "-"}
          </div>
        </div>

      </div>

      <div class="scout-focus">
        <div class="scout-label">
          🎯 పరిశీలన కేంద్రీకరణ
        </div>

        <div class="scout-focus-text">
          ${advisory.scoutSection.scoutingFocus || "-"}
        </div>
      </div>

    </div>

  `;
}

module.exports = renderScoutCard;