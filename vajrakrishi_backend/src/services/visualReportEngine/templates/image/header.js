function renderHeader(viewModel) {
  const { report, advisory } = viewModel;

  return `
    <div class="header-wrapper">
      <div class="header-top">
        <div class="header-left">
          <div class="logo">🛡️</div>
          <div class="title">
            <h1>వజ్రకవచ్</h1>
            <p>AI పంట సలహా నివేదిక</p>
          </div>
        </div>
        <div class="header-date">
          📅 ${new Date().toLocaleDateString("te-IN")}
        </div>
      </div>
      <div class="farmer-strip">
        <div class="farmer-pill">
          <span class="f-label">👨‍🌾 రైతు</span>
          <span class="f-val">${report.farmerName || "-"}</span>
        </div>
        <div class="farmer-pill">
          <span class="f-label">🌽 పంట</span>
          <span class="f-val">${advisory.crop || "-"}</span>
        </div>
        <div class="farmer-pill">
          <span class="f-label">🌱 దశ</span>
          <span class="f-val">${advisory.stage || "-"}</span>
        </div>
        <div class="farmer-pill">
          <span class="f-label">📅 విత్తిన రోజులు</span>
          <span class="f-val">${advisory.das != null ? `${advisory.das} (DAS)` : "-"}</span>
        </div>
      </div>
    </div>
  `;
}

module.exports = renderHeader;
