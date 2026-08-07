
function renderWeatherCard(viewModel) {
  const { advisory } = viewModel;

  return `
    <div class="card weather-card">

      <div class="weather-title">
        🌦️ వాతావరణం
      </div>

      <div class="weather-item">
        🌡️ ${advisory.weather.temperature}°C
      </div>

      <div class="weather-item">
        💧 ${advisory.weather.humidity}%
      </div>

      <div class="weather-item">
        🌧️ ${advisory.weather.rainfall} mm
      </div>

    </div>
  `;
}

module.exports = renderWeatherCard;