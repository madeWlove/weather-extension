const weatherMap = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️", 51: "🌦️", 53: "🌦️", 55: "🌦️",
  61: "🌧️", 80: "🌧️", 81: "🌧️", 82: "🌧️",
  71: "❄️", 95: "⛈️"
};

const weatherColors = {
  0: "#FEFE77",

  1: "#EEE",
  2: "#EEE",
  3: "#EEE",

  45: "#DDD",
  48: "#DDD",

  51: "#089",
  53: "#089",
  55: "#089",

  56: "#0AC",
  57: "#0AC",

  61: "#09A",
  63: "#09A",
  65: "#09A",

  66: "#09E",
  67: "#09E",

  71: "#1BE",
  73: "#1BE",
  75: "#1BE",

  77: "#1DE",

  80: "#1EF",
  81: "#1EF",
  82: "#1EF",

  85: "#1CF",
  86: "#1CF",

  95: "#D78",

  96: "#E78",
  99: "#E78",
};

async function getLocation() {
  // Try IP-based first (works everywhere)
  try {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();

    if (data && data.latitude && data.longitude) {
      return { lat: data.latitude, lon: data.longitude };
    }
  } catch (err) {
    console.warn("IP lookup failed:", err);
  }

  // Fallback: try geolocation if allowed
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ lat: 52.52, lon: 13.41 }); // default Berlin
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => resolve({ lat: 52.52, lon: 13.41 }) // fallback default
    );
  });
}

async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`;
  const res = await fetch(url);
  return res.json();
}

async function updateBadge() {
  try {
    const { lat, lon } = await getLocation();
    const weather = await fetchWeather(lat, lon);

    if (weather.current && typeof weather.current.temperature_2m !== "undefined") {
      const { temperature_2m, weather_code } = weather.current;
      chrome.action.setBadgeBackgroundColor({ color: weatherColors[weather_code] });
      chrome.action.setBadgeText({ text: `${weatherMap[weather_code] || "?"} ${Math.round(temperature_2m)}°` });
    } else {
      chrome.action.setBadgeText({ text: "?" });
    }
  } catch (err) {
    console.error("Weather update failed:", err);
    chrome.action.setBadgeText({ text: "!" });
  }
}

// Run once on startup
updateBadge();

// Refresh every 10 minutes
setInterval(updateBadge, 10 * 60 * 1000);
