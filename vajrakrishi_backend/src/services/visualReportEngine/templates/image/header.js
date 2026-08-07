function renderHeader(viewModel) {
  return `
    <div class="header">

      <div class="logo">
        🛡️
      </div>

      <div class="title">

        <h1>వజ్రకవచ్</h1>

        <p>AI పంట సలహా నివేదిక</p>

      </div>

      <div class="date">

        ${new Date().toLocaleDateString("te-IN")}

      </div>

    </div>
  `;
}

module.exports = renderHeader;