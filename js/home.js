/* =========================================================
   home.js - ana sayfa
   - Open-Meteo herkese açık API'sinden (anahtarsız) anlık hava durumu
     ve 7 günlük hava tahmini
   - data.json'dan öne çıkan mekanları listeleme
   ========================================================= */

// İstanbul (Sultanahmet civarı) koordinatları
const WEATHER_API_URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=41.01&longitude=28.98" +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
  "&forecast_days=7" +
  "&timezone=Europe%2FIstanbul";

// Yağış olasılığı bu değerin altındaysa gün "gezi için uygun" sayılır
const GOOD_DAY_RAIN_LIMIT = 40;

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

/* ---------- 7 günlük tahmin ---------- */

// API tarihi "2026-12-23" biçiminde verir. new Date("2026-12-23") UTC kabul
// edildiği için gün kayabilir; bu yüzden yerel tarih parçalardan oluşturulur.
function parseLocalDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getDayLabel(isoDate, index) {
  if (index === 0) return "Bugün";
  if (index === 1) return "Yarın";
  return parseLocalDate(isoDate).toLocaleDateString("tr-TR", { weekday: "long" });
}

// API her ölçümü ayrı bir dizi olarak döndürür (daily.time, daily.weather_code ...).
// Bu fonksiyon onları her gün için tek bir nesnede birleştirir.
function buildForecastDays(daily) {
  return daily.time.map((date, index) => ({
    date,
    label: getDayLabel(date, index),
    weatherCode: daily.weather_code[index],
    maxTemp: Math.round(daily.temperature_2m_max[index]),
    minTemp: Math.round(daily.temperature_2m_min[index]),
    rainChance: daily.precipitation_probability_max[index] ?? 0,
  }));
}

// Yağış olasılığı en düşük günü seçer; eşitlikte daha sıcak gün kazanır.
// Hiçbir gün yeterince kuru değilse null döner.
function findBestDay(days) {
  const dryDays = days.filter((day) => day.rainChance < GOOD_DAY_RAIN_LIMIT);
  if (dryDays.length === 0) return null;

  return dryDays.reduce((best, day) => {
    if (day.rainChance < best.rainChance) return day;
    if (day.rainChance === best.rainChance && day.maxTemp > best.maxTemp) return day;
    return best;
  });
}

function createForecastItem(day, isBestDay) {
  const description = describeWeatherCode(day.weatherCode);

  const item = document.createElement("li");
  item.className = "forecast-day";
  item.classList.toggle("is-best", isBestDay);
  item.classList.toggle("is-rainy", day.rainChance >= GOOD_DAY_RAIN_LIMIT);

  const name = document.createElement("p");
  name.className = "forecast-name";
  name.textContent = day.label;

  const icon = document.createElement("p");
  icon.className = "forecast-icon";
  icon.textContent = description.icon;
  icon.setAttribute("aria-hidden", "true");

  const descriptionText = document.createElement("p");
  descriptionText.className = "forecast-desc";
  descriptionText.textContent = description.text;

  const temperatures = document.createElement("p");
  temperatures.className = "forecast-temp";
  const maxTemp = document.createElement("strong");
  maxTemp.textContent = `${day.maxTemp}°`;
  const minTemp = document.createElement("span");
  minTemp.textContent = ` / ${day.minTemp}°`;
  temperatures.append(maxTemp, minTemp);

  const rain = document.createElement("p");
  rain.className = "forecast-rain";
  rain.textContent = `💧 %${day.rainChance}`;
  rain.title = "En yüksek yağış olasılığı";

  item.append(name, icon, descriptionText, temperatures, rain);

  if (isBestDay) {
    const badge = document.createElement("p");
    badge.className = "forecast-badge";
    badge.textContent = "En iyi gün";
    item.append(badge);
  }

  // Ekran okuyucular için günün tek cümlelik özeti
  item.setAttribute(
    "aria-label",
    `${day.label}: ${description.text}, en yüksek ${day.maxTemp}, en düşük ${day.minTemp} derece, ` +
      `yağış olasılığı yüzde ${day.rainChance}${isBestDay ? ", gezi için en iyi gün" : ""}`
  );
  return item;
}

function renderForecast(daily) {
  const forecastBox = document.getElementById("forecastBox");
  const forecastList = document.getElementById("forecastList");
  const forecastSummary = document.getElementById("forecastSummary");

  const days = buildForecastDays(daily);
  const bestDay = findBestDay(days);

  forecastList.replaceChildren();
  days.forEach((day) => {
    forecastList.append(createForecastItem(day, day === bestDay));
  });

  forecastSummary.textContent = bestDay
    ? `Önümüzdeki 7 günde açık hava mekanları için en uygun gün: ${bestDay.label} ` +
      `(yağış olasılığı %${bestDay.rainChance}, en yüksek ${bestDay.maxTemp}°C).`
    : "Bu hafta her gün yağış bekleniyor; müzeler ve kapalı çarşılar iyi bir seçim olabilir.";

  forecastBox.hidden = false;
}

async function loadWeather() {
  const weatherBox = document.getElementById("weatherBox");
  const status = document.createElement("div");
  status.className = "status";
  weatherBox.replaceChildren(status);
  document.getElementById("forecastBox").hidden = true;
  showLoading(status, "Hava durumu yükleniyor…");

  try {
    const response = await fetch(WEATHER_API_URL);
    if (!response.ok) {
      throw new Error(`Sunucu yanıtı: HTTP ${response.status}`);
    }
    const data = await response.json();
    renderWeather(weatherBox, data.current);
    renderForecast(data.daily);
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
