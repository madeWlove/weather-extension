const weatherSymbols = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️", 51: "🌦️", 53: "🌦️", 55: "🌦️",
  61: "🌧️", 80: "🌧️", 81: "🌧️", 82: "🌧️",
  71: "❄️", 95: "⛈️"
};

const weatherIcons = {
  0: `<img src="./icons/sun-1.svg" alt="Clear sky">`,

  1: `<img src="./icons/fog-3.svg" alt="Mainly clear, partly cloudy, and overcast">`,
  2: `<img src="./icons/fog-3.svg" alt="Mainly clear, partly cloudy, and overcast">`,
  3: `<img src="./icons/fog-3.svg" alt="Mainly clear, partly cloudy, and overcast">`,

  45: `<img src="./icons/fog-1.svg" alt="Fog and depositing rime fog">`,
  48: `<img src="./icons/fog-1.svg" alt="Fog and depositing rime fog">`,

  51: `<img src="./icons/drizzle.svg" alt="Drizzle: Light, moderate, and dense intensity">`,
  53: `<img src="./icons/drizzle.svg" alt="Drizzle: Light, moderate, and dense intensity">`,
  55: `<img src="./icons/drizzle.svg" alt="Drizzle: Light, moderate, and dense intensity">`,

  56: `<img src="./icons/drizzle-f.svg" alt="Freezing Drizzle: Light and dense intensity">`,
  57: `<img src="./icons/drizzle-f.svg" alt="Freezing Drizzle: Light and dense intensity">`,

  61: `<img src="./icons/heavy-rain-1.svg" alt="Rain: Slight, moderate and heavy intensity">`,
  63: `<img src="./icons/heavy-rain-1.svg" alt="Rain: Slight, moderate and heavy intensity">`,
  65: `<img src="./icons/heavy-rain-1.svg" alt="Rain: Slight, moderate and heavy intensity">`,

  66: `<img src="./icons/heavy-rain-1-f.svg" alt="Freezing Rain: Light and heavy intensity">`,
  67: `<img src="./icons/heavy-rain-1-f.svg" alt="Freezing Rain: Light and heavy intensity">`,

  71: `<img src="./icons/snow.svg" alt="Snow fall: Slight, moderate, and heavy intensity">`,
  73: `<img src="./icons/snow.svg" alt="Snow fall: Slight, moderate, and heavy intensity">`,
  75: `<img src="./icons/snow.svg" alt="Snow fall: Slight, moderate, and heavy intensity">`,

  77: `<img src="./icons/snowflake.svg" alt="Snow grains">`,

  80: `<img src="./icons/rain-1.svg" alt="Rain showers: Slight, moderate, and violent">`,
  81: `<img src="./icons/rain-1.svg" alt="Rain showers: Slight, moderate, and violent">`,
  82: `<img src="./icons/rain-1.svg" alt="Rain showers: Slight, moderate, and violent">`,

  85: `<img src="./icons/rain-and-snow.svg" alt="Snow showers slight and heavy">`,
  86: `<img src="./icons/rain-and-snow.svg" alt="Snow showers slight and heavy">`,

  95: `<img src="./icons/thunderstorm.svg" alt="Thunderstorm: Slight or moderate">`,

  96: `<img src="./icons/fog-1.svg" alt="Thunderstorm with slight and heavy hail">`,
  99: `<img src="./icons/fog-1.svg" alt="Thunderstorm with slight and heavy hail">`,
};

const weatherCondition = {
  0: `Clear`,

  1: `Mainly Clear`,
  2: `Mainly Clear`,
  3: `Mainly Clear`,

  45: `Fog`,
  48: `Fog`,

  51: `Drizzle`,
  53: `Drizzle`,
  55: `Drizzle`,

  56: `Freezing Drizzle`,
  57: `Freezing Drizzle`,

  61: `Rain`,
  63: `Rain`,
  65: `Rain`,

  66: `Freezing Rain`,
  67: `Freezing Rain`,

  71: `Snow fall`,
  73: `Snow fall`,
  75: `Snow fall`,

  77: `Snow Grains`,

  80: `Rain Showers`,
  81: `Rain Showers`,
  82: `Rain Showers`,

  85: `Snow Showers`,
  86: `Snow Showers`,

  95: `Thunderstorm`,

  96: `Thunderstorm With Hail`,
  99: `Thunderstorm With Hail`,
};

const weatherConditionBg = {
  0: `clear.jpg`,

  1: `mainly_clear.jpg`,
  2: `mainly_clear.jpg`,
  3: `mainly_clear.jpg`,

  45: `fog.jpg`,
  48: `Fogfog.jpg`,

  51: `drizzle.jpg`,
  53: `drizzle.jpg`,
  55: `drizzle.jpg`,

  56: `drizzle.jpg`,
  57: `drizzle.jpg`,

  61: `rain.jpg`,
  63: `rain.jpg`,
  65: `rain.jpg`,

  66: `rain_and_snow.jpg`,
  67: `rain_and_snow.jpg`,

  71: `snow.jpg`,
  73: `snow.jpg`,
  75: `snow.jpg`,

  77: `snow.jpg`,

  80: `heavy_rain.jpg`,
  81: `heavy_rain.jpg`,
  82: `heavy_rain.jpg`,

  85: `rain_and_snow.jpg`,
  86: `rain_and_snow.jpg`,

  95: `thunderstorm.jpg`,

  96: `thunderstorm.jpg`,
  99: `thunderstorm.jpg`,
};

async function getLocation(settings) {
  // 1. Use custom location if set
  if (settings.location) {
    if (settings.location.includes(",")) {
      const [lat, lon] = settings.location.split(",").map(Number);
      return { lat, lon };
    } else {
      // Try geocoding city name via Open-Meteo API
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(settings.location)}&count=1`);
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          return { lat: data.results[0].latitude, lon: data.results[0].longitude, city: data.results[0].name, country: data.results[0].country };
        }
      } catch (e) {
        console.warn("Geocoding failed, fallback to IP");
      }
    }
  }

  // 2. Try IP-based location
  try {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();
    if (data && data.latitude && data.longitude) {
      return { lat: data.latitude, lon: data.longitude, city: data.city, country: data.country_name };
    }
  } catch (err) {
    console.warn("IP lookup failed:", err);
  }

  // 3. Default fallback (Berlin)
  return { lat: 52.52, lon: 13.41 };
}

async function fetchForecast(lat, lon, units) {
  const unitParam = units === "fahrenheit" ? "&temperature_unit=fahrenheit" : "&temperature_unit=celsius";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code,wind_speed_10m_max,uv_index_max&timezone=auto${unitParam}`;
  try {
    const res = await fetch(url);
    return res.json();
  } catch (error) {
    console.error("Failed to fetch forecast:", error);
    throw new Error("Failed to fetch forecast data");
  }
}

const forecastContainerEl = document.getElementById("forecast");
const titleEl = document.getElementById("widget_title");
const todayDateEl = document.getElementById("today-date");
const feelsLikeEl = document.getElementById("feels-like");
const uvLevelEl = document.getElementById("uv-level");
const windSpeedEl = document.getElementById("wind-speed");
const todayTempEl = document.getElementById("today-temp");
const todayCondEl = document.getElementById("today-condition");

async function loadForecast(force = false) {
  forecastContainerEl.innerHTML = "Loading...";

  chrome.storage.local.get(["location", "units", "updatedAt", "forecast"], async (settings) => {
    try {
      // Check if we have cached forecast
      let forecast = null;
      const now = Date.now();
      const units = settings.units || "celsius";
      const { lat, lon, city } = await getLocation(settings);

      if (!force && settings.forecast && settings.updatedAt && (now - settings.updatedAt < 10 * 60 * 1000)) {
        // Use cached forecast
        forecast = settings.forecast;
      } else {
        // Fetch new forecast
        forecast = await fetchForecast(lat, lon, units);
        settings.forecast = forecast;
        settings.updatedAt = now;

        // Save to storage
        chrome.storage.local.set(settings);
      }

      forecastContainerEl.innerHTML = "";
      // Update background image
      document.body.style.backgroundImage = `url('./backgrounds/${weatherConditionBg[forecast.daily.weather_code[0]]}')`;
      const { daily, daily_units } = forecast;
      titleEl.textContent = `${city ? city : ''}: 7-Day Forecast`;
      const feelsNumber = Math.round((daily.temperature_2m_max[0] + daily.temperature_2m_min[0]) / 2);
      todayDateEl.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'short'
      }).format(new Date());
      todayTempEl.textContent = `${Math.round(daily.temperature_2m_min[0])}${daily_units.temperature_2m_min}`;
      todayCondEl.innerHTML = weatherCondition[daily.weather_code[0]] || "❓";
      feelsLikeEl.textContent = `Feels like: ${feelsNumber}${daily_units.temperature_2m_max}`;
      uvLevelEl.textContent = `UV Index: ${daily.uv_index_max[0]}`;
      windSpeedEl.textContent = `Max Wind: ${Math.round(daily.wind_speed_10m_max[0])} ${daily_units.wind_speed_10m_max}`;

      for (let i = 0; i < 7; i++) {
        const date = new Intl.DateTimeFormat(undefined, {
          weekday: 'short',
          day: 'numeric',
          month: 'short'
        }).format(new Date(daily.time[i]));
        const tempMax = Math.round(daily.temperature_2m_max[i]);
        const tempMin = Math.round(daily.temperature_2m_min[i]);

        const forecastContainer = document.getElementById("forecast");
        const elem = document.createElement("div");
        elem.className = "forecast-day";
        elem.innerHTML = `
          <div class="forecast-day">
            <p>${date}</p>
            ${weatherIcons[daily.weather_code[i]] || "❓"}
            <p class="temp">
              ${tempMin}${daily_units.temperature_2m_min} - ${tempMax}${daily_units.temperature_2m_max}
            </p>
            <p>${weatherCondition[daily.weather_code[i]]}</p>
          </div>
        `;
        forecastContainer.appendChild(elem);
      }
    } catch (err) {
      console.error("Forecast load failed:", err);
      forecastContainerEl.innerHTML = "<li>Failed to load forecast ❌</li>";
    }
  });
}

// ---------------- Settings dialog ----------------
const settingsDialog = document.getElementById("settingsDialog");
const settingsForm = document.getElementById("settingsForm");
const cancelBtn = document.getElementById("cancelBtn");

document.getElementById("settingsBtn").addEventListener("click", () => {
  settingsDialog.showModal();
  // Focus first input for accessibility
  document.getElementById("locationInput").focus();
});

cancelBtn.addEventListener("click", () => {
  settingsDialog.close();
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const location = document.getElementById("locationInput").value.trim();
  const units = document.getElementById("unitsSelect").value;

  chrome.storage.local.set({ location, units }, () => {
    settingsDialog.close();
    loadForecast(true); // Force reload with new settings
  });
});

// ---------------- On popup open ----------------
document.addEventListener("DOMContentLoaded", () => {
  // Pre-fill settings
  chrome.storage.local.get(["location", "units"], (settings) => {
    if (settings.location) document.getElementById("locationInput").value = settings.location;
    if (settings.units) document.getElementById("unitsSelect").value = settings.units;
  });

  loadForecast();
});
