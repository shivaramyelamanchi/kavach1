function renderFarmerCard(viewModel) {
  const { report, advisory } = viewModel;

  return `
    <div class="card farmer-card">

      <div class="card-item">
        <span class="label">👨‍🌾 రైతు</span>
        <span class="value">${report.farmerName}</span>
      </div>

      <div class="card-item">
        <span class="label">🌽 పంట</span>
        <span class="value">${advisory.crop}</span>
      </div>

      <div class="card-item">
        <span class="label">🌱 దశ</span>
        <span class="value">${advisory.stage}</span>
      </div>

      <div class="card-item">
        <span class="label">📅 విత్తిన తర్వాత రోజులు</span>
        <span class="value">${advisory.das}</span>
      </div>

    </div>
  `;
}

module.exports = renderFarmerCard;