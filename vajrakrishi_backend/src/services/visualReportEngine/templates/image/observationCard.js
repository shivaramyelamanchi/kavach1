function renderObservationCard(viewModel) {
  return `
    <div class="card observation-card">
      <div class="obs-header">
        👀 పొలంలో గమనించండి
      </div>
      <div class="obs-columns">
        <div class="obs-col obs-col-left">
          <div class="obs-trigger">కొన్ని చోట్ల కనిపిస్తే</div>
          <div class="obs-action-box">👉 "IPM" అని రిప్లై ఇవ్వండి</div>
          <div class="obs-outcome">ముందస్తు IPM సలహా పొందండి</div>
        </div>
        <div class="obs-col obs-col-right">
          <div class="obs-trigger">చాలా చోట్ల కనిపిస్తే</div>
          <div class="obs-action-box">👉 ఫోటో పంపండి</div>
          <div class="obs-outcome">మెరుగైన నియంత్రణ సలహా పొందండి</div>
        </div>
      </div>
    </div>
  `;
}

module.exports = renderObservationCard;
