function renderFieldBoundaryCard(viewModel, fieldMapSvg) {
  return `
    <div class="field-boundary-card">

      <div class="field-boundary-title">
        🗺️ మీ పొలం సరిహద్దు
      </div>

      <div class="field-boundary-subtitle">
        ఈ మ్యాప్ మీ పొలం ఆకారాన్ని సూచిస్తుంది.
      </div>

      <div class="field-map-container">
        ${
          fieldMapSvg && fieldMapSvg.trim()
            ? fieldMapSvg
            : `<div class="field-map-empty">
                 పొలం మ్యాప్ అందుబాటులో లేదు
               </div>`
        }
      </div>

    </div>
  `;
}

module.exports = renderFieldBoundaryCard;