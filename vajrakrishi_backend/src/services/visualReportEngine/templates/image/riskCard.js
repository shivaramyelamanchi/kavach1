function renderRiskCard(viewModel) {
  const { advisory } = viewModel;
  const riskIcon = {
  "తక్కువ": "🟢",
  "మధ్యస్థ": "🟡",
  "ఎక్కువ": "🔴",


};
console.log(advisory.risk.level);
  return `
    <div class="card risk-card">

      <div class="risk-title">
        🐛 పురుగు ఉధృతి
      </div>

      <div class="risk-level">
      ${riskIcon[advisory.risk.level] || "⚪"} ${advisory.risk.level}
      </div>

      <div class="risk-score">
        ప్రమాద స్కోరు : ${advisory.risk.score}/10
      </div>

    </div>
  `;
}

module.exports = renderRiskCard;