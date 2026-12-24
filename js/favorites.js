/* =========================================================
   favorites.js - "Favorilerim" sayfası
   localStorage'daki favori id'leri data.json ile eşleştirilip
   kartlar createElement ile oluşturulur.
   ========================================================= */

let favoritesData = null;

function updateFavoriteSummary(count) {
  document.getElementById("favCount").textContent =
    count > 0 ? `${count} favori mekanınız var` : "";
  document.getElementById("clearFavorites").hidden = count === 0;
}

function showEmptyFavorites() {
  const status = document.getElementById("favStatus");
  status.replaceChildren();
  status.classList.remove("is-error");

  const text = document.createElement("p");
  text.textContent = "Henüz favori mekanınız yok. Bir mekanın üzerindeki kalbe basınca burada görünür.";

  const link = document.createElement("a");
  link.className = "btn btn-primary";
  link.href = "mekanlar.html";
  link.textContent = "Gezilecek yerleri gör";

  status.append(text, link);
}

function renderFavorites() {
  const grid = document.getElementById("favGrid");
  const favoriteIds = getFavoriteIds();
  const favoritePlaces = favoritesData.places.filter((place) => favoriteIds.includes(place.id));

  grid.replaceChildren();
  updateFavoriteSummary(favoritePlaces.length);

  if (favoritePlaces.length === 0) {
    showEmptyFavorites();
    return;
  }

  clearStatus(document.getElementById("favStatus"));
  favoritePlaces.forEach((place) => {
    // Favoriden çıkarılan kart listeden kaldırılır
    const card = createPlaceCard(place, {
      onFavoriteChange: (changedPlace, nowFavorite) => {
        if (!nowFavorite) rearrangeCards(grid, renderFavorites);
      },
    });
    grid.append(card);
  });
}

async function initFavoritesPage() {
  const status = document.getElementById("favStatus");
  showLoading(status, "Favorileriniz yükleniyor…");

  try {
    favoritesData = await loadGuideData();
    renderFavorites();
  } catch (error) {
    showError(status, getLoadErrorMessage(error), initFavoritesPage);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("clearFavorites").addEventListener("click", () => {
    if (window.confirm("Tüm favorileriniz silinsin mi?")) {
      saveFavoriteIds([]);
      renderFavorites();
    }
  });

  initFavoritesPage();
});
