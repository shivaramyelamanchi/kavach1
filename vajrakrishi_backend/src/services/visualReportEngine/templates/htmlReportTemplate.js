const { displayValue, escapeHtml } = require("../utils/htmlEscape");
const { t } = require("../utils/teluguTranslator");
const {
  renderKeyValueRows,
  renderSection,
  renderList,
  renderTextBlock,
} = require("../partials/reportSections");

function renderHtmlReport(viewModel, fieldMapSvg) {
  if (!viewModel || !viewModel.report || !viewModel.advisory) {
    throw new TypeError("A Visual Report Engine view model is required");
  }

  const { report, advisory } = viewModel;
  const fieldMapMarkup =
    typeof fieldMapSvg === "string" && fieldMapSvg.trim()
      ? fieldMapSvg
      : '<div class="field-map-unavailable">పొలం మ్యాప్ అందుబాటులో లేదు</div>';
  const farmerCard = renderKeyValueRows([
    { label: "రైతు పేరు", value: report.farmerName },
    { label: "నివేదిక స్థితి", value: report.status },
    { label: "సృష్టించిన తేదీ", value: report.createdAt },
  ]);

  const cropCard = renderKeyValueRows([
    { label: "పంట", value: t("crop", advisory.crop) },
    { label: "విత్తిన తర్వాత రోజులు", value: advisory.das },
    { label: "దశ", value: advisory.stage },
    { label: "సీజన్", value: t("season", advisory.season) },
    { label: "నివేదిక రకం", value: t("reportMode", advisory.reportMode) },
  ]);

  const weatherCard = renderKeyValueRows([
    { label: "ఉష్ణోగ్రత", value: advisory.weather.temperature },
    { label: "తేమ", value: advisory.weather.humidity },
    { label: "వర్షపాతం", value: advisory.weather.rainfall },
  ]);

  const riskReasons = renderList(advisory.risk.reasons);
  const risk = renderKeyValueRows([
    { label: "ప్రమాద స్థాయి", value: t("risk", advisory.risk.level) },
    { label: "ప్రమాద స్కోరు", value: advisory.risk.score },
  ]);

  const priorityContent = [
    advisory.todayPriority === null
      ? ""
      : `<div class="action-item"><h3>🎯 నేటి ప్రాధాన్యత</h3>${renderTextBlock(advisory.todayPriority)}</div>`,
    advisory.todayAction === null
      ? ""
      : `<div class="action-item"><h3>✅ నేటి చర్య</h3>${renderTextBlock(advisory.todayAction)}</div>`,
    advisory.precaution === null
      ? ""
      : `<div class="action-item"><h3>🛡️ జాగ్రత్త</h3>${renderTextBlock(advisory.precaution)}</div>`,
    advisory.recommendedActions.length
      ? `<div class="action-item"><h3>📋 సిఫారసు చేసిన చర్యలు</h3>${renderList(advisory.recommendedActions)}</div>`
      : "",
  ].join("");

  const pestSection = advisory.pestSection
    ? renderSection(
        "🐛 పురుగుల పర్యవేక్షణ",
        renderKeyValueRows([
          { label: "ప్రధాన సమస్య", value: advisory.pestSection.primaryConcern },
          { label: "ద్వితీయ సమస్య", value: advisory.pestSection.secondaryConcern },
        ]),
      )
    : "";

  const diseaseSection = advisory.diseaseSection
    ? renderSection(
        "🦠 వ్యాధి పర్యవేక్షణ",
        renderKeyValueRows([
          { label: "ప్రధాన వ్యాధి", value: advisory.diseaseSection.majorDisease },
        ]),
      )
    : "";

  const scoutSection = advisory.scoutSection
    ? renderSection(
        "🔍 పరిశీలన ప్రణాళిక",
        `<div class="scout-grid">
          <div>
            <dl class="detail-list">${renderKeyValueRows([
              { label: "🧭 గాలి దిశ", value: t("direction", advisory.scoutSection.windDirection) },
              { label: "పరిశీలన ప్రారంభ వైపు", value: t("direction", advisory.scoutSection.scoutStartSide) },
              { label: "పరిశీలన కేంద్రీకరణ", value: advisory.scoutSection.scoutingFocus },
            ])}</dl>
          </div>
          <div class="field-map" aria-label="Field map with scouting guidance">${fieldMapMarkup}</div>
        </div>`,
      )
    : "";

  return `<!doctype html>
<html lang="te">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(advisory.crop || "Vajrakavach")} సలహా నివేదిక</title>
    <style>
      :root {
        color: #17221a;
        font-family: "Noto Sans Telugu", "Nirmala UI", Arial, sans-serif;
        font-size: 16px;
      }
      * { box-sizing: border-box; }
      body { background: #eef2ed; line-height: 1.5; margin: 0; padding: 24px; }
      main { background: #ffffff; border: 1px solid #aeb9af; border-radius: 14px; margin: auto; max-width: 794px; padding: 30px; }
      header { border-bottom: 4px solid #215b32; margin-bottom: 24px; padding-bottom: 18px; }
      h1 { color: #173b26; font-size: 30px; line-height: 1.2; margin: 0 0 8px; }
      h2 { color: #173b26; font-size: 21px; line-height: 1.3; margin: 0 0 16px; }
      h3 { color: #17221a; font-size: 15px; margin: 0 0 8px; }
      p { font-size: 17px; margin: 0; }
      .summary { color: #334838; font-size: 18px; }
      .card-grid { display: grid; gap: 20px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .report-section { border-top: 1px solid #c6d0c7; margin-top: 32px; padding-top: 24px; }
      .card { background: #f7f9f6; border: 1px solid #c6d0c7; border-radius: 10px; padding: 18px; }
      .detail-list { margin: 0; }
      .detail-row { border-bottom: 1px solid #dfe5df; display: grid; gap: 10px; grid-template-columns: minmax(130px, 42%) 1fr; padding: 10px 0; }
      .detail-row:last-child { border-bottom: 0; padding-bottom: 0; }
      dt { color: #334838; font-size: 13px; font-weight: 700; }
      dd { color: #17221a; font-size: 17px; font-weight: 600; margin: 0; overflow-wrap: anywhere; }
      .risk-card { border-left: 6px solid #215b32; }
      .action-item { margin-top: 18px; }
      .action-item:first-child { margin-top: 0; }
      .text-block { background: #f7f9f6; border-left: 5px solid #215b32; font-size: 18px; margin: 0; padding: 14px; white-space: pre-wrap; }
      ul { font-size: 17px; margin: 0; padding-left: 24px; }
      li { margin: 10px 0; padding-left: 4px; }
      .scout-grid { display: grid; gap: 18px; grid-template-columns: 1fr 1fr; }
      .field-map { background: #f7f9f6; border: 1px solid #c6d0c7; border-radius: 8px; padding: 8px; }
      .field-map svg { display: block; height: auto; width: 100%; }
      .field-map-unavailable { align-items: center; border: 2px dashed #8e9b90; color: #334838; display: flex; font-weight: 700; justify-content: center; min-height: 180px; text-align: center; }
      @page { margin: 12mm; size: A4; }
      @media (max-width: 680px) {
        body { padding: 12px; }
        main { padding: 20px; }
        h1 { font-size: 26px; }
        .card-grid, .scout-grid { grid-template-columns: 1fr; }
        .detail-row { grid-template-columns: 1fr; gap: 2px; }
      }
      @media print {
        body { background: #ffffff; padding: 0; }
        main { border: 0; border-radius: 0; max-width: none; padding: 0; }
        .report-section, .card { break-inside: avoid; }
      }
    </style>
  </head>
  <body>
    <main>
      <header>
        <h1>🛡️ వజ్రకవచ్ - మీ పంట సలహా నివేదిక</h1>
        <p class="summary">${displayValue(advisory.crop)} పంట సలహా నివేదిక</p>
      </header>
      <div class="card-grid">
        <section class="card"><h2>👨‍🌾 రైతు</h2><dl class="detail-list">${farmerCard}</dl></section>
        <section class="card"><h2>🌽 పంట · 📅 రోజులు · 🌱 దశ</h2><dl class="detail-list">${cropCard}</dl></section>
      </div>
      ${renderSection("🌦️ వాతావరణ సారాంశం", `<div class="card"><dl class="detail-list">${weatherCard}</dl></div>`)}
      ${renderSection("⚠️ ప్రమాదం", `<div class="card risk-card"><dl class="detail-list">${risk}</dl>${riskReasons}</div>`)}
      ${renderSection("📋 పొలం చర్యలు", `<div class="card">${priorityContent}</div>`)}
      ${pestSection}
      ${diseaseSection}
      ${scoutSection}
    </main>
  </body>
</html>`;
}

module.exports = renderHtmlReport;