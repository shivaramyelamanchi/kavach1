const renderHeader = require("./image/header");
const renderWeatherCard = require("./image/weatherCard");
const renderPriorityCard = require("./image/priorityCard");
const renderPestCard = require("./image/pestCard");
const renderDiseaseCard = require("./image/diseaseCard");
const renderObservationCard = require("./image/observationCard");
const renderFieldBoundaryCard = require("./image/fieldBoundaryCard");
const renderScoutCard = require("./image/scoutCard");

function renderImageTemplate(viewModel, fieldMapSvg) {
  return `
<!DOCTYPE html>
<html lang="te">
<head>
<meta charset="UTF-8">
<title>వజ్రకవచ్</title>
<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 1080px;
  height: 1350px;
  background: #edf6ed;
  font-family: Arial, sans-serif;
  padding: 24px 32px;
}

.container {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.card {
  background: white;
  border-radius: 14px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
}

/* =========================================
   1. HEADER (BRANDING + FARMER IDENTITY)
   ========================================= */

.header-wrapper {
  background: #1b5e20;
  color: white;
  padding: 16px 24px 14px;
  border-bottom: 3px solid #2e7d32;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.logo {
  font-size: 40px;
  line-height: 1;
}

.title h1 {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.1;
}

.title p {
  font-size: 17px;
  opacity: 0.92;
  margin-top: 2px;
}

.header-date {
  font-size: 18px;
  background: rgba(255, 255, 255, 0.14);
  padding: 6px 14px;
  border-radius: 8px;
  font-weight: 600;
}

.farmer-strip {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1.1fr;
  column-gap: 12px;
  align-items: center;
}

.farmer-pill {
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  padding: 8px 12px;
  min-width: 0;
}

.farmer-pill .f-label {
  font-size: 13px;
  color: #c8e6c9;
  display: block;
  margin-bottom: 2px;
}

.farmer-pill .f-val {
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

/* =========================================
   CONTENT BODY
   ========================================= */

.content-body {
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

/* =========================================
   2. WEATHER
   ========================================= */

.weather-card-horiz {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 22px;
  border-left: 7px solid #2e7d32;
  background: #f7faf7;
  height: 56px;
}

.weather-badge {
  font-size: 20px;
  font-weight: 700;
  color: #1b5e20;
  display: flex;
  align-items: center;
  gap: 8px;
}

.weather-metrics-row {
  display: flex;
  gap: 32px;
  align-items: center;
}

.w-metric {
  display: flex;
  align-items: center;
  gap: 8px;
}

.w-metric .w-icon {
  font-size: 20px;
}

.w-val {
  font-size: 22px;
  font-weight: 700;
  color: #1b5e20;
}

.w-lbl {
  font-size: 15px;
  color: #555;
  font-weight: 500;
}

/* =========================================
   3. TODAY'S FOCUS
   ========================================= */

.priority-card {
  padding: 11px 20px;
  border-left: 7px solid #f9a825;
  background: #fffdf5;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 70px;
}

.priority-title {
  font-size: 18px;
  font-weight: 700;
  color: #b78103;
  margin-bottom: 4px;
}

.priority-text {
  font-size: 22px;
  line-height: 1.35;
  color: #222;
  font-weight: 600;
}

/* =========================================
   4. PRIMARY PEST (EQUAL HEIGHT, 180x135 VISUAL)
   ========================================= */

.pest-card-horiz {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-left: 7px solid #d84315;
  background: #fffbf9;
  height: 164px;
  min-height: 164px;
}

.pest-info-left {
  flex: 1;
  min-width: 0;
  padding-right: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.section-tag {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 2px;
}

.pest-tag {
  color: #d84315;
}

.pest-name {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.25;
}

.clue-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.clue-item {
  font-size: 18px;
  line-height: 1.35;
  color: #222;
  display: flex;
  align-items: baseline;
}

.clue-label {
  font-size: 19px;
  font-weight: 700;
  color: #1b5e20;
  margin-right: 8px;
  white-space: nowrap;
}

.clue-value {
  font-size: 18px;
  font-weight: 500;
  color: #222;
}

.pest-visual-area {
  width: 188px;
  height: 142px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #fdf5f2;
  border: 1.5px solid #ffccbc;
  border-radius: 12px;
  padding: 3px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(216, 67, 21, 0.12);
}

.pest-visual {
  max-width: 180px;
  max-height: 135px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  display: block;
}

/* =========================================
   5. DISEASE (EQUAL HEIGHT 164px, 188x142 SLOT)
   ========================================= */

.disease-card-horiz {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-left: 7px solid #7b1fa2;
  background: #fefbfe;
  height: 164px;
  min-height: 164px;
}

.disease-info-left {
  flex: 1;
  min-width: 0;
  padding-right: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.disease-tag {
  color: #7b1fa2;
}

.disease-name {
  font-size: 22px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.25;
}

.disease-clue-label {
  color: #7b1fa2 !important;
}

.disease-visual-area {
  width: 188px;
  height: 142px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.disease-visual-placeholder {
  width: 180px;
  height: 135px;
  background: #fbf5fc;
  border: 1.5px dashed #ce93d8;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 8px;
}

.placeholder-icon {
  font-size: 30px;
  line-height: 1;
}

.placeholder-title {
  font-size: 15px;
  font-weight: 700;
  color: #7b1fa2;
}

.placeholder-badge {
  font-size: 13px;
  font-weight: 600;
  color: #6a1b9a;
  background: #f3e5f5;
  padding: 3px 10px;
  border-radius: 6px;
}

/* =========================================
   6. పొలంలో గమనించండి
   ========================================= */

.observation-card {
  padding: 14px 18px;
  border-left: 7px solid #00897b;
  background: #f4faf9;
  min-height: 150px;
}

.obs-header {
  font-size: 20px;
  font-weight: 700;
  color: #00695c;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.obs-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.obs-col {
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.obs-col-left {
  background: #edf7ee;
  border: 1.5px solid #a5d6a7;
}

.obs-col-right {
  background: #fff5e6;
  border: 1.5px solid #ffcc80;
}

.obs-trigger {
  font-size: 19px;
  font-weight: 700;
}

.obs-col-left .obs-trigger {
  color: #2e7d32;
}

.obs-col-right .obs-trigger {
  color: #e65100;
}

.obs-action-box {
  display: inline-block;
  font-size: 21px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 6px;
  width: fit-content;
}

.obs-col-left .obs-action-box {
  color: #1b5e20;
  background: rgba(46, 125, 50, 0.1);
}

.obs-col-right .obs-action-box {
  color: #bf360c;
  background: rgba(230, 81, 0, 0.1);
}

.obs-outcome {
  font-size: 16px;
  color: #444;
  font-weight: 500;
}

/* =========================================
   7. FIELD SCOUT + MAP (BALANCED COMPACT)
   ========================================= */

.field-scout-row {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 12px;
  align-items: stretch;
  height: 260px;
  min-height: 260px;
  max-height: 260px;
}

.field-boundary-card {
  padding: 10px 14px;
  height: 260px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.field-boundary-title {
  font-size: 18px;
  font-weight: 700;
  color: #1b5e20;
  margin-bottom: 2px;
}

.field-boundary-subtitle {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
}

.field-map-container {
  width: 100%;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.field-map-container svg {
  width: 100%;
  height: 200px;
  display: block;
}

.scout-card {
  padding: 10px 14px;
  border-left: 6px solid #2e7d32;
  height: 260px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.scout-title {
  font-size: 18px;
  font-weight: 700;
  color: #1b5e20;
  margin-bottom: 4px;
}

.scout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 6px;
}

.scout-label {
  font-size: 13px;
  color: #666;
  display: block;
  margin-bottom: 1px;
}

.scout-val {
  font-size: 18px;
  font-weight: 700;
  color: #1b5e20;
}

.scout-focus-box {
  background: #f1f8e9;
  border-radius: 6px;
  padding: 8px 10px;
  border: 1px solid #dcedc8;
}

.scout-focus-lbl {
  font-size: 13px;
  font-weight: 700;
  color: #33691e;
  margin-bottom: 2px;
}

.scout-focus-txt {
  font-size: 14px;
  line-height: 1.3;
  color: #222;
}

.scout-tip {
  font-size: 13px;
  color: #555;
  padding-top: 5px;
  border-top: 1px solid #e0e0e0;
}

/* =========================================
   FOOTER
   ========================================= */

.report-footer {
  text-align: center;
  padding: 8px 24px 10px;
  font-size: 16px;
  font-weight: 500;
  color: #444;
  border-top: 1px solid #e0e0e0;
  background: #ffffff;
}
</style>
</head>
<body>
<div class="container">

  <!-- 1. HEADER + FARMER IDENTITY -->
  ${renderHeader(viewModel)}

  <div class="content-body">

    <!-- 2. WEATHER -->
    ${renderWeatherCard(viewModel)}

    <!-- 3. TODAY'S FOCUS -->
    ${renderPriorityCard(viewModel)}

    <!-- 4. PRIMARY PEST (PROMINENT VISUAL) -->
    ${renderPestCard(viewModel)}

    <!-- 5. DISEASE (BALANCED CLUE AREA) -->
    ${renderDiseaseCard(viewModel)}

    <!-- 6. పొలంలో గమనించండి -->
    ${renderObservationCard(viewModel)}

    <!-- 7. FIELD SCOUT + MAP (COMPACT) -->
    <div class="field-scout-row">
      ${renderFieldBoundaryCard(viewModel, fieldMapSvg)}
      ${renderScoutCard(viewModel)}
    </div>

  </div>

  <!-- FOOTER -->
  <div class="report-footer">
    💬 మరింత సమాచారం లేదా ఏ మందు వాడాలో తెలుసుకోవాలంటే, పంట/పురుగు ఫోటో పంపండి.
  </div>

</div>
</body>
</html>
`;
}

module.exports = renderImageTemplate;
