function renderPestCard(viewModel) {

  const { advisory } = viewModel;

  return `
    <div class="card pest-card">

      <div class="pest-title">
        🐛 ప్రధాన పురుగు
      </div>

      <div class="pest-name">
        ${advisory.pestSection?.primaryConcern || "-"}
      </div>

    </div>
  `;

}

module.exports = renderPestCard;