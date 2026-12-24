/* =========================================================
   common.js - tüm sayfalarda ortak kullanılan kodlar
   - Tema seçenekleri (açık / koyu / cihaz): localStorage + classList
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

/* ---------- Tema: açık, koyu veya cihazın ayarı ---------- */

const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function getThemeChoice() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function applyTheme() {
  const choice = getThemeChoice();
  const isDark = choice === "dark" || (choice === "system" && darkSchemeQuery.matches);
  document.documentElement.classList.toggle("dark", isDark);

  document.querySelectorAll(".theme-option").forEach((option) => {
    const isActive = option.dataset.themeChoice === choice;
    option.classList.toggle("is-active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  });
}

// Sayfa çizilmeden önce kayıtlı temayı uygula (ekranın yanıp sönmesini önler).
// Bu dosya <head> içinde defer olmadan yüklendiği için <html> etiketi zaten mevcuttur.
applyTheme();

// "Cihaz" seçiliyken işletim sisteminin teması değişirse siteyi de güncelle
darkSchemeQuery.addEventListener("change", applyTheme);

// Yeni temayı, basılan butonun ortasından büyüyen bir daireyle gösterir.
// View Transitions desteklenmiyorsa tema animasyonsuz değişir.
function changeTheme(choice, button) {
  localStorage.setItem(STORAGE_KEYS.theme, choice);

  if (!document.startViewTransition || reducedMotionQuery.matches) {
    applyTheme();
    return;
  }

  const root = document.documentElement;
  const { left, top, width, height } = button.getBoundingClientRect();
  root.style.setProperty("--reveal-x", `${left + width / 2}px`);
  root.style.setProperty("--reveal-y", `${top + height / 2}px`);
  root.classList.add("theme-changing");

  const transition = document.startViewTransition(applyTheme);
  transition.ready.catch(() => {}); // sekme gizliyse animasyon atlanır, tema yine değişir
  transition.finished.finally(() => root.classList.remove("theme-changing"));
}

function setupThemeSwitch() {
  applyTheme();
  document.querySelectorAll(".theme-option").forEach((option) => {
    option.addEventListener("click", () => changeTheme(option.dataset.themeChoice, option));
  });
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

/* ---------- Mekan kartı (createElement ile dinamik oluşturma) ---------- */

function createPlaceCard(place, onFavoriteChange) {
  const card = document.createElement("article");
  card.className = "card";
  // Liste yeniden sıralanırken tarayıcının kartı tanıması için benzersiz ad (bkz. places.js)
  card.style.setProperty("--card-name", `card-${place.id}`);

  const image = document.createElement("img");
  image.className = "card-image";
  image.src = place.image;
  image.alt = `${place.name} çizimi`;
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
    createIconText("span", "pin", place.district),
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

  body.append(title, meta, summary);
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
  setupThemeSwitch();
  setupMobileMenu();
  updateFavoriteBadge();
});
