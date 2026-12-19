/* =========================================================
   common.js - tüm sayfalarda ortak kullanılan kodlar
   - Tema (karanlık mod) tercihi: localStorage + classList
   - Mobil menü aç/kapat: classList
   - data.json verisini fetch + async/await ile çekme
   - Favoriler: localStorage
   - Mekan kartlarını createElement ile oluşturma
   Not: Bu dosyada innerHTML kullanılmaz; tüm metinler textContent ile yazılır.
   ========================================================= */

const STORAGE_KEYS = {
  theme: "gezi-rehberi-tema",
  favorites: "gezi-rehberi-favoriler",
  contactDraft: "gezi-rehberi-form-taslagi",
};

const DATA_URL = "data/data.json";

/* ---------- Tema ---------- */

// Sayfa çizilmeden önce kayıtlı temayı uygula (ekranın beyaz yanıp sönmesini önler).
// Bu dosya <head> içinde defer olmadan yüklendiği için <html> etiketi zaten mevcuttur.
const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
if (savedTheme === "dark") {
  document.documentElement.classList.add("dark");
}

function isDarkMode() {
  return document.documentElement.classList.contains("dark");
}

function updateThemeButton(button) {
  const dark = isDarkMode();
  button.textContent = dark ? "☀️" : "🌙";
  button.setAttribute("aria-label", dark ? "Açık moda geç" : "Karanlık moda geç");
  button.setAttribute("aria-pressed", String(dark));
}

function setupThemeToggle() {
  const themeButton = document.getElementById("themeToggle");
  if (!themeButton) return;

  updateThemeButton(themeButton);

  themeButton.addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
    localStorage.setItem(STORAGE_KEYS.theme, isDarkMode() ? "dark" : "light");
    updateThemeButton(themeButton);
  });
}

/* ---------- Mobil menü ---------- */

function setupMobileMenu() {
  const menuButton = document.getElementById("menuToggle");
  const navigation = document.getElementById("mainNav");
  if (!menuButton || !navigation) return;

  function closeMenu() {
    navigation.classList.remove("is-open");
    menuButton.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Menüyü aç");
  }

  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuButton.classList.toggle("is-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
  });

  // Escape tuşu ile menüyü kapat
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });

  // Ekran genişleyip masaüstü görünümüne geçince menüyü sıfırla
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) closeMenu();
  });
}

/* ---------- Veri çekme (fetch + async/await) ---------- */

let cachedGuideData = null;

async function loadGuideData() {
  if (cachedGuideData) return cachedGuideData;

  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Veri dosyası yüklenemedi (HTTP ${response.status}).`);
  }
  cachedGuideData = await response.json();
  return cachedGuideData;
}

function getCategoryName(categories, categoryId) {
  const category = categories.find((item) => item.id === categoryId);
  return category ? category.name : "Diğer";
}

/* ---------- Durum mesajları (yükleniyor / hata / boş) ---------- */

function showLoading(container, message = "Yükleniyor…") {
  container.replaceChildren();
  container.classList.remove("is-error");

  const spinner = document.createElement("div");
  spinner.className = "spinner";
  spinner.setAttribute("aria-hidden", "true");

  const text = document.createElement("p");
  text.textContent = message;

  container.append(spinner, text);
}

function showError(container, message, onRetry) {
  container.replaceChildren();
  container.classList.add("is-error");

  const text = document.createElement("p");
  text.textContent = `⚠️ ${message}`;
  container.append(text);

  if (onRetry) {
    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "btn btn-outline";
    retryButton.textContent = "Tekrar dene";
    retryButton.addEventListener("click", onRetry);
    container.append(retryButton);
  }
}

function showMessage(container, message) {
  container.replaceChildren();
  container.classList.remove("is-error");
  const text = document.createElement("p");
  text.textContent = message;
  container.append(text);
}

function clearStatus(container) {
  container.replaceChildren();
  container.classList.remove("is-error");
}

// fetch, sayfa doğrudan dosyadan (file://) açılınca çalışmaz; kullanıcıya açıklama göster
function getLoadErrorMessage(error) {
  if (window.location.protocol === "file:") {
    return "Veriler yüklenemedi. Sayfayı doğrudan dosyadan açtığınız için tarayıcı veri dosyasını engelliyor; lütfen VS Code Live Server gibi bir yerel sunucu ile açın.";
  }
  return `Veriler yüklenemedi: ${error.message}`;
}

/* ---------- Favoriler (localStorage) ---------- */

function getFavoriteIds() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveFavoriteIds(favoriteIds) {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  updateFavoriteBadge();
}

function isFavorite(placeId) {
  return getFavoriteIds().includes(placeId);
}

// Favoriye ekler veya çıkarır; yeni durumu (true = favoride) döndürür
function toggleFavorite(placeId) {
  const favoriteIds = getFavoriteIds();
  const index = favoriteIds.indexOf(placeId);
  if (index === -1) {
    favoriteIds.push(placeId);
  } else {
    favoriteIds.splice(index, 1);
  }
  saveFavoriteIds(favoriteIds);
  return index === -1;
}

function updateFavoriteBadge() {
  const badge = document.getElementById("favBadge");
  if (badge) {
    badge.textContent = String(getFavoriteIds().length);
  }
}

function updateFavoriteButton(button, placeName, active) {
  button.classList.toggle("is-active", active);
  button.textContent = active ? "★" : "☆";
  button.setAttribute("aria-pressed", String(active));
  button.setAttribute(
    "aria-label",
    active ? `${placeName} favorilerden çıkar` : `${placeName} favorilere ekle`
  );
}

/* ---------- Mekan kartı (createElement ile dinamik oluşturma) ---------- */

function createPlaceCard(place, categories, onFavoriteChange) {
  const card = document.createElement("article");
  card.className = "card";

  const image = document.createElement("img");
  image.className = "card-image";
  image.src = place.image;
  image.alt = `${place.name} için ${getCategoryName(categories, place.category).toLowerCase()} temalı çizim`;
  image.loading = "lazy";
  image.width = 400;
  image.height = 250;

  const body = document.createElement("div");
  body.className = "card-body";

  const badge = document.createElement("p");
  badge.className = "badge";
  badge.textContent = getCategoryName(categories, place.category);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = place.name;

  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.textContent = `📍 ${place.district} · ⏱ ${place.duration}`;

  const summary = document.createElement("p");
  summary.className = "card-text";
  summary.textContent = place.summary;

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailLink = document.createElement("a");
  detailLink.className = "text-link";
  detailLink.href = `mekan.html?id=${encodeURIComponent(place.id)}`;
  detailLink.textContent = "Detayları gör →";

  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "fav-button";
  updateFavoriteButton(favoriteButton, place.name, isFavorite(place.id));

  favoriteButton.addEventListener("click", () => {
    const nowFavorite = toggleFavorite(place.id);
    updateFavoriteButton(favoriteButton, place.name, nowFavorite);
    if (onFavoriteChange) onFavoriteChange(place, nowFavorite);
  });

  actions.append(detailLink, favoriteButton);
  body.append(badge, title, meta, summary, actions);
  card.append(image, body);
  return card;
}

/* ---------- Sayfa açılışı ---------- */

document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupMobileMenu();
  updateFavoriteBadge();
});
