/* =========================================================
   common.js - tüm sayfalarda ortak kullanılan kodlar
   - Açık / koyu tema: localStorage + classList
   - Mobil menü aç/kapat: classList
   - data.json verisini fetch + async/await ile çekme
   - Favoriler: localStorage
   - Mekan kartlarını createElement ile oluşturma
   Not: Bu dosyada innerHTML kullanılmaz; tüm metinler textContent ile yazılır.
   ========================================================= */

const STORAGE_KEYS = {
  theme: "gezi-rehberi-tema",
  favorites: "gezi-rehberi-favoriler",
  visited: "gezi-rehberi-gidilenler",
  contactDraft: "gezi-rehberi-form-taslagi",
};

const DATA_URL = "data/data.json";

// data.json'daki "side" değerlerinin ekranda görünen adları
const SIDE_NAMES = {
  avrupa: "Avrupa Yakası",
  anadolu: "Anadolu Yakası",
};

/* ---------- Tema: açık veya koyu ---------- */

const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Kullanıcı henüz seçim yapmadıysa cihazın teması kullanılır
function shouldUseDarkTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  if (savedTheme === "dark") return true;
  if (savedTheme === "light") return false;
  return darkSchemeQuery.matches;
}

function applyTheme() {
  const isDark = shouldUseDarkTheme();
  document.documentElement.classList.toggle("dark", isDark);

  const themeButton = document.getElementById("themeToggle");
  if (themeButton) {
    const label = isDark ? "Açık temaya geç" : "Koyu temaya geç";
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
  }
}

// Sayfa çizilmeden önce kayıtlı temayı uygula (ekranın yanıp sönmesini önler).
// Bu dosya <head> içinde defer olmadan yüklendiği için <html> etiketi zaten mevcuttur.
applyTheme();

// Kullanıcı seçim yapmadıysa, cihazın teması değişince siteyi de güncelle
darkSchemeQuery.addEventListener("change", applyTheme);

// Kayıtlı temayı tersine çevirir; renk geçişini CSS yapar (.theme-changing)
let themeTimer = null;

function toggleTheme() {
  const root = document.documentElement;
  localStorage.setItem(STORAGE_KEYS.theme, shouldUseDarkTheme() ? "light" : "dark");

  root.classList.add("theme-changing");
  applyTheme();
  clearTimeout(themeTimer);
  themeTimer = setTimeout(() => root.classList.remove("theme-changing"), 500);
}

function setupThemeToggle() {
  const themeButton = document.getElementById("themeToggle");
  if (!themeButton) return;
  applyTheme();
  themeButton.addEventListener("click", toggleTheme);
}

/* ---------- İkonlar (img/icons.svg) ---------- */

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function createIcon(name, extraClass = "") {
  const icon = document.createElementNS(SVG_NAMESPACE, "svg");
  icon.setAttribute("class", `icon icon-${name} ${extraClass}`.trim());
  icon.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NAMESPACE, "use");
  use.setAttribute("href", `img/icons.svg#${name}`);
  icon.append(use);
  return icon;
}

// İkon + metin çifti: ilçe, süre, nem gibi satırlar için
function createIconText(tagName, iconName, text) {
  const element = document.createElement(tagName);
  element.append(createIcon(iconName), text);
  return element;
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
    if (window.innerWidth >= 992) closeMenu();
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
  text.textContent = message;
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
    const count = getFavoriteIds().length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }
}

// Favoriye eklenince kalbi bir kez zıplatır
function popHeart(button) {
  button.classList.add("is-popping");
  button.addEventListener("animationend", () => button.classList.remove("is-popping"), { once: true });
}

function updateFavoriteButton(button, placeName, active) {
  button.classList.toggle("is-active", active);
  button.setAttribute("aria-pressed", String(active));
  button.setAttribute(
    "aria-label",
    active ? `${placeName}: favorilerden çıkar` : `${placeName}: favorilere ekle`
  );
}

/* ---------- Gidilen yerler (localStorage) ---------- */

function getVisitedIds() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.visited));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function isVisited(placeId) {
  return getVisitedIds().includes(placeId);
}

// "Gittim" işaretini koyar veya kaldırır; yeni durumu (true = gidildi) döndürür
function toggleVisited(placeId) {
  const visitedIds = getVisitedIds();
  const nowVisited = !visitedIds.includes(placeId);
  const newIds = nowVisited
    ? [...visitedIds, placeId]
    : visitedIds.filter((id) => id !== placeId);
  localStorage.setItem(STORAGE_KEYS.visited, JSON.stringify(newIds));
  return nowVisited;
}

function createVisitedButton(place, onVisitedChange) {
  const button = createIconText("button", "check", "Gittim");
  button.type = "button";
  button.className = "visited-button";
  button.setAttribute("aria-label", `${place.name}: gittim`);

  const showState = (visited) => {
    button.classList.toggle("is-active", visited);
    button.setAttribute("aria-pressed", String(visited));
  };
  showState(isVisited(place.id));

  button.addEventListener("click", () => {
    const nowVisited = toggleVisited(place.id);
    showState(nowVisited);
    if (onVisitedChange) onVisitedChange(place, nowVisited);
  });
  return button;
}

/* ---------- Mekan kartı (createElement ile dinamik oluşturma) ---------- */

function createPlaceCard(place, { onFavoriteChange, onVisitedChange } = {}) {
  const card = document.createElement("article");
  card.className = "card";
  // Liste yeniden sıralanırken tarayıcının kartı tanıması için benzersiz ad (bkz. places.js)
  card.style.setProperty("--card-name", `card-${place.id}`);

  const image = document.createElement("img");
  image.className = "card-image";
  image.src = place.image;
  image.alt = place.imageAlt;
  image.loading = "lazy";
  image.width = 480;
  image.height = 360;

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title";
  const detailLink = document.createElement("a");
  detailLink.href = `mekan.html?id=${encodeURIComponent(place.id)}`;
  detailLink.textContent = place.name;
  title.append(detailLink);

  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.append(
    createIconText("span", "pin", `${place.district}, ${SIDE_NAMES[place.side]}`),
    createIconText("span", "clock", place.duration)
  );

  const summary = document.createElement("p");
  summary.className = "card-text";
  summary.textContent = place.summary;

  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "fav-button";
  favoriteButton.append(createIcon("heart"));
  updateFavoriteButton(favoriteButton, place.name, isFavorite(place.id));

  favoriteButton.addEventListener("click", () => {
    const nowFavorite = toggleFavorite(place.id);
    updateFavoriteButton(favoriteButton, place.name, nowFavorite);
    if (nowFavorite) popHeart(favoriteButton);
    if (onFavoriteChange) onFavoriteChange(place, nowFavorite);
  });

  body.append(title, meta, summary, createVisitedButton(place, onVisitedChange));
  card.append(image, body, favoriteButton);
  return card;
}

// Izgarayı yeniden çizerken kartları eski yerlerinden yeni yerlerine kaydırır
let latestRearrange = null;

function rearrangeCards(grid, render) {
  if (!document.startViewTransition || reducedMotionQuery.matches) {
    render();
    return;
  }

  grid.classList.add("is-rearranging");
  const transition = document.startViewTransition(render);
  latestRearrange = transition;
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    // Bu sırada yeni bir geçiş başladıysa sınıfı o kaldırır
    if (latestRearrange === transition) grid.classList.remove("is-rearranging");
  });
}

/* ---------- Sayfa açılışı ---------- */

document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupMobileMenu();
  updateFavoriteBadge();
});
