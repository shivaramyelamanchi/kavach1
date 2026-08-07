function renderPriorityCard(viewModel) {

  const { advisory } = viewModel;

  return `
    <div class="card priority-card">

      <div class="priority-title">
        🎯 నేటి ప్రాధాన్యత
      </div>

      <div class="priority-text">
        ${advisory.todayPriority}
      </div>

    </div>
  `;

}

module.exports = renderPriorityCard;