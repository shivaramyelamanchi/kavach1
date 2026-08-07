const { displayValue, escapeHtml } = require("../utils/htmlEscape");

function renderKeyValueRows(rows) {
  return rows
    .map(
      ({ label, value }) => `
        <div class="detail-row">
          <dt>${escapeHtml(label)}</dt>
          <dd>${displayValue(value)}</dd>
        </div>`,
    )
    .join("");
}

function renderSection(title, content) {
  if (!content) {
    return "";
  }

  return `
    <section class="report-section">
      <h2>${escapeHtml(title)}</h2>
      ${content}
    </section>`;
}

function renderList(items) {
  if (!items.length) {
    return "";
  }

  return `<ul>${items.map((item) => `<li>${displayValue(item)}</li>`).join("")}</ul>`;
}

function renderTextBlock(value) {
  return value === null ? "" : `<p class="text-block">${displayValue(value)}</p>`;
}

module.exports = {
  renderKeyValueRows,
  renderSection,
  renderList,
  renderTextBlock,
};
