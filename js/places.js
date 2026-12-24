/* =========================================================
   places.js - "Gezilecek Yerler" sayfası
   - Kategori butonlarını ve mekan kartlarını dinamik oluşturma
   - Arama (input olayı), kategori filtresi (click), sıralama (change)
   - Yaka seçimi (Avrupa / Anadolu) ve "Daha fazla göster" butonu
   ========================================================= */

const PAGE_SIZE = 24;

const listState = {
  places: [],
  categories: [],
  searchText: "",
  activeCategory: "hepsi",
  activeSide: "hepsi",
  hideVisited: false,
  visibleCount: PAGE_SIZE,
  sortOrder: "name-asc",
};

// Türkçe karakterlere uygun küçük harfe çevirme (İ → i, I → ı)
function normalizeText(text) {
  return text.toLocaleLowerCase("tr-TR").trim();
}

function getVisiblePlaces() {
  const query = normalizeText(listState.searchText);
  const visitedIds = listState.hideVisited ? getVisitedIds() : [];

  const filtered = listState.places.filter((place) => {
    const matchesCategory =
      listState.activeCategory === "hepsi" || place.category === listState.activeCategory;
    const matchesSide = listState.activeSide === "hepsi" || place.side === listState.activeSide;
    const searchableText = normalizeText(
      `${place.name} ${place.district} ${SIDE_NAMES[place.side]} ${place.summary}`
    );
    const matchesSearch = query === "" || searchableText.includes(query);
    return matchesCategory && matchesSide && matchesSearch && !visitedIds.includes(place.id);
  });

  const compareNames = (a, b) => a.name.localeCompare(b.name, "tr");
  if (listState.sortOrder === "name-desc") {
    filtered.sort((a, b) => compareNames(b, a));
  } else if (listState.sortOrder === "district") {
    filtered.sort((a, b) => a.district.localeCompare(b.district, "tr") || compareNames(a, b));
  } else {
    filtered.sort(compareNames);
  }
  return filtered;
}

function renderPlaceList() {
  const grid = document.getElementById("placesGrid");
  const status = document.getElementById("placesStatus");
  const resultCount = document.getElementById("resultCount");
  const loadMoreButton = document.getElementById("loadMoreButton");
  const visiblePlaces = getVisiblePlaces();

  grid.replaceChildren();
  loadMoreButton.hidden = visiblePlaces.length <= listState.visibleCount;
  resultCount.textContent = `${visiblePlaces.length} mekan listeleniyor`;

  if (visiblePlaces.length === 0) {
    // Kullanıcının yazdığı arama metni textContent ile güvenli şekilde gösterilir
    const searchInfo = listState.searchText ? `"${listState.searchText}" için ` : "";
    showMessage(status, `${searchInfo}sonuç bulunamadı.`);
    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "btn btn-outline";
    resetButton.textContent = "Tüm yerleri göster";
    resetButton.addEventListener("click", resetFilters);
    status.append(resetButton);
    return;
  }

  clearStatus(status);
  visiblePlaces.slice(0, listState.visibleCount).forEach((place) => {
    grid.append(
      createPlaceCard(place, {
        // "Gittiklerimi gizle" açıkken işaretlenen mekan listeden çıkar
        onVisitedChange: () => {
          if (listState.hideVisited) rearrangeCards(grid, renderPlaceList);
        },
      })
    );
  });
}

// Kategori veya sıralama değişince kartlar yeni yerlerine kayarak gider
function rearrangePlaceList() {
  listState.visibleCount = PAGE_SIZE;
  rearrangeCards(document.getElementById("placesGrid"), renderPlaceList);
}

function resetFilters() {
  const searchInput = document.getElementById("searchInput");
  searchInput.value = "";
  listState.searchText = "";
  listState.activeCategory = "hepsi";
  setActiveChip(document.querySelector('#categoryChips [data-category="hepsi"]'));
  setActiveSide("hepsi");
  listState.hideVisited = false;
  document.getElementById("hideVisited").checked = false;
  rearrangePlaceList();
  searchInput.focus();
}

function setActiveChip(activeButton) {
  document.querySelectorAll("#categoryChips .chip").forEach((chip) => {
    const isActive = chip === activeButton;
    chip.classList.toggle("is-active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
}

function setActiveSide(sideId) {
  listState.activeSide = sideId;
  document.querySelectorAll("#sideSwitch .side-option").forEach((option) => {
    const isActive = option.dataset.side === sideId;
    option.classList.toggle("is-active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  });
}

function setupSideSwitch() {
  document.querySelectorAll("#sideSwitch .side-option").forEach((option) => {
    option.addEventListener("click", () => {
      setActiveSide(option.dataset.side);
      rearrangePlaceList();
    });
  });

  // Ana sayfadaki yaka kartından gelindiyse (?yaka=anadolu) o yakayı seç
  const requestedSide = new URLSearchParams(window.location.search).get("yaka");
  setActiveSide(requestedSide in SIDE_NAMES ? requestedSide : "hepsi");
}

function renderSideCounts() {
  document.querySelectorAll("#sideSwitch .side-option").forEach((option) => {
    const places = listState.places.filter(
      (place) => option.dataset.side === "hepsi" || place.side === option.dataset.side
    );
    option.querySelector(".side-option-count").textContent = places.length;
  });
}

function createCategoryChip(categoryId, label) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  chip.dataset.category = categoryId;
  chip.textContent = label;
  chip.setAttribute("aria-pressed", "false");

  chip.addEventListener("click", () => {
    listState.activeCategory = categoryId;
    setActiveChip(chip);
    rearrangePlaceList();
  });
  return chip;
}

function renderCategoryChips() {
  const chipGroup = document.getElementById("categoryChips");
  // <legend> korunur, eski butonlar silinir
  chipGroup.querySelectorAll(".chip").forEach((chip) => chip.remove());

  const allChip = createCategoryChip("hepsi", "Tümü");
  chipGroup.append(allChip);
  listState.categories.forEach((category) => {
    chipGroup.append(createCategoryChip(category.id, category.name));
  });

  // Adres çubuğunda ?kategori=muze gibi bir değer varsa onu seç
  const requestedCategory = new URLSearchParams(window.location.search).get("kategori");
  const requestedChip = [...chipGroup.querySelectorAll(".chip")].find(
    (chip) => chip.dataset.category === requestedCategory
  );
  const startChip = requestedChip || allChip;
  listState.activeCategory = startChip.dataset.category;
  setActiveChip(startChip);
}

function setupFilterEvents() {
  const filterForm = document.getElementById("filterForm");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");

  // Ana sayfadaki arama kutusundan gelindiyse (?ara=...) aynı aramayı uygula
  searchInput.value = new URLSearchParams(window.location.search).get("ara") || "";
  listState.searchText = searchInput.value;

  // input: her tuş vuruşunda listeyi süz
  searchInput.addEventListener("input", () => {
    listState.searchText = searchInput.value;
    listState.visibleCount = PAGE_SIZE;
    renderPlaceList();
  });

  // change: sıralama değişince listeyi yeniden çiz
  sortSelect.addEventListener("change", () => {
    listState.sortOrder = sortSelect.value;
    rearrangePlaceList();
  });

  // Gittiklerim sayfasındaki bağlantıdan gelindiyse (?gidilmeyen=1) kutu işaretli açılır
  const hideVisitedBox = document.getElementById("hideVisited");
  hideVisitedBox.checked = new URLSearchParams(window.location.search).has("gidilmeyen");
  listState.hideVisited = hideVisitedBox.checked;
  hideVisitedBox.addEventListener("change", () => {
    listState.hideVisited = hideVisitedBox.checked;
    rearrangePlaceList();
  });

  // Yeni kartlar listenin altına eklenir, sayfa yerinden oynamaz
  document.getElementById("loadMoreButton").addEventListener("click", () => {
    const firstNewIndex = listState.visibleCount;
    listState.visibleCount += PAGE_SIZE;
    renderPlaceList();
    document.querySelectorAll("#placesGrid .card-title a")[firstNewIndex].focus({ preventScroll: true });
  });

  // submit: arama kutusunda Enter'a basınca sayfa yenilenmesin
  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    renderPlaceList();
  });
}

async function initPlacesPage() {
  const status = document.getElementById("placesStatus");
  showLoading(status, "Mekanlar yükleniyor…");

  try {
    const data = await loadGuideData();
    listState.places = data.places;
    listState.categories = data.categories;
    renderSideCounts();
    renderCategoryChips();
    renderPlaceList();
  } catch (error) {
    document.getElementById("resultCount").textContent = "";
    showError(status, getLoadErrorMessage(error), initPlacesPage);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setupFilterEvents();
  setupSideSwitch();
  initPlacesPage();
});
