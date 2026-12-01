function renderWeatherCard(viewModel) {
  const { advisory } = viewModel;

  return `
    <div class="card weather-card-horiz">
      <div class="weather-badge">🌦️ వాతావరణం</div>
      <div class="weather-metrics-row">
        <div class="w-metric">
          <span class="w-icon">🌡️</span>
          <div>
            <span class="w-val">${advisory.weather?.temperature ?? 26}°C</span>
            <span class="w-lbl">ఉష్ణోగ్రత</span>
          </div>
        </div>
        <div class="w-metric">
          <span class="w-icon">💧</span>
          <div>
            <span class="w-val">${advisory.weather?.humidity ?? 48}%</span>
            <span class="w-lbl">తేమ</span>
          </div>
        </div>
        <div class="w-metric">
          <span class="w-icon">🌧️</span>
          <div>
            <span class="w-val">${advisory.weather?.rainfall ?? 0} mm</span>
            <span class="w-lbl">వర్షపాతం</span>
          </div>
        </div>
        <div class="w-metric">
          <span class="w-icon">💨</span>
          <div>
            <span class="w-val">${advisory.windDirection || advisory.scoutSection?.windDirection || "NE"}</span>
            <span class="w-lbl">గాలి దిశ</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

module.exports = renderWeatherCard;
