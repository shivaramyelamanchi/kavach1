function renderDiseaseCard(viewModel) {

  const { advisory } = viewModel;

  return `
    <div class="card disease-card">

      <div class="disease-title">
        🦠 ప్రధాన వ్యాధి
      </div>

      <div class="disease-name">
        ${advisory.diseaseSection?.majorDisease || "-"}
      </div>

    </div>
  `;

}

module.exports = renderDiseaseCard;