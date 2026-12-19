/* =========================================================
   home.js - ana sayfa
   - Open-Meteo herkese açık API'sinden (anahtarsız) anlık hava durumu
   - data.json'dan öne çıkan mekanları listeleme
   ========================================================= */

// İstanbul (Sultanahmet civarı) koordinatları
const WEATHER_API_URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=41.01&longitude=28.98" +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
  "&timezone=Europe%2FIstanbul";

// WMO hava durumu kodlarını Türkçe açıklama ve simgeye çevirir
function describeWeatherCode(code) {
  if (code === 0) return { text: "Açık", icon: "☀️" };
  if (code <= 2) return { text: "Parçalı bulutlu", icon: "⛅" };
  if (code === 3) return { text: "Kapalı", icon: "☁️" };
  if (code <= 48) return { text: "Sisli", icon: "🌫️" };
  if (code <= 57) return { text: "Çisenti", icon: "🌦️" };
  if (code <= 67) return { text: "Yağmurlu", icon: "🌧️" };
  if (code <= 77) return { text: "Karlı", icon: "🌨️" };
  if (code <= 82) return { text: "Sağanak yağış", icon: "🌧️" };
  if (code <= 86) return { text: "Kar sağanağı", icon: "❄️" };
  return { text: "Gök gürültülü fırtına", icon: "⛈️" };
}

function getVisitAdvice(temperature, weatherCode) {
  if (weatherCode >= 51) return "Yağış var: bugün müze ve kapalı çarşılar iyi bir seçim.";
  if (temperature >= 28) return "Hava sıcak: gölgeli parkları ve Boğaz kıyısını tercih edin.";
  if (temperature <= 8) return "Hava serin: sıkı giyinin, kapalı mekanlarla dengeleyin.";
  return "Hava gezmeye çok uygun: açık hava mekanlarını keşfedin!";
}

function renderWeather(container, current) {
  container.replaceChildren();
  const description = describeWeatherCode(current.weather_code);

  const icon = document.createElement("span");
  icon.className = "weather-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = description.icon;

  const main = document.createElement("div");
  const temperature = document.createElement("p");
  temperature.className = "weather-temp";
  temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
  const descriptionText = document.createElement("p");
  descriptionText.className = "weather-desc";
  descriptionText.textContent = `${description.text} · Hissedilen ${Math.round(current.apparent_temperature)}°C`;
  main.append(temperature, descriptionText);

  const details = document.createElement("ul");
  details.className = "weather-details";
  const humidity = document.createElement("li");
  humidity.textContent = `💧 Nem: %${current.relative_humidity_2m}`;
  const wind = document.createElement("li");
  wind.textContent = `💨 Rüzgâr: ${Math.round(current.wind_speed_10m)} km/sa`;
  details.append(humidity, wind);

  const advice = document.createElement("p");
  advice.className = "weather-desc weather-advice";
  advice.textContent = getVisitAdvice(current.temperature_2m, current.weather_code);

  container.append(icon, main, details, advice);
}

async function loadWeather() {
  const weatherBox = document.getElementById("weatherBox");
  const status = document.createElement("div");
  status.className = "status";
  weatherBox.replaceChildren(status);
  showLoading(status, "Hava durumu yükleniyor…");

  try {
    const response = await fetch(WEATHER_API_URL);
    if (!response.ok) {
      throw new Error(`Sunucu yanıtı: HTTP ${response.status}`);
    }
    const data = await response.json();
    renderWeather(weatherBox, data.current);
  } catch (error) {
    showError(status, `Hava durumu alınamadı. ${error.message}`, loadWeather);
  }
}

async function loadFeaturedPlaces() {
  const grid = document.getElementById("featuredGrid");
  const status = document.getElementById("featuredStatus");
  grid.replaceChildren();
  showLoading(status, "Öne çıkan yerler yükleniyor…");

  try {
    const data = await loadGuideData();
    const featuredPlaces = data.places.filter((place) => place.featured);
    clearStatus(status);
    featuredPlaces.forEach((place) => {
      grid.append(createPlaceCard(place, data.categories));
    });
  } catch (error) {
    showError(status, getLoadErrorMessage(error), loadFeaturedPlaces);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadWeather();
  loadFeaturedPlaces();
});
