function renderActionCard(viewModel) {

  const { advisory } = viewModel;

  return `
    <div class="card action-card">

      <div class="action-title">
        ✅ నేటి చర్య
      </div>

      <div class="action-text">
        ${advisory.todayAction}
      </div>

    </div>
  `;

}

module.exports = renderActionCard;