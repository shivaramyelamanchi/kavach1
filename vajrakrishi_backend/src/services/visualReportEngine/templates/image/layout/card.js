function renderCard(content, className = "") {
  return `
    <div class="card ${className}">
      ${content}
    </div>
  `;
}

module.exports = renderCard;