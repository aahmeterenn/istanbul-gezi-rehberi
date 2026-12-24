/* =========================================================
   detail.js - mekan detay sayfası (mekan.html?id=...)
   Adres çubuğundaki id değeri data.json'daki kayıtlarla eşleştirilir;
   eşleşmezse ekrana hata mesajı yazılır.
   ========================================================= */

function fillPlaceDetail(place, categories) {
  const categoryName = getCategoryName(categories, place.category);

  document.title = `${place.name} | İstanbul Gezi Rehberi`;
  document.getElementById("detailName").textContent = place.name;
  document.getElementById("detailCategory").textContent = categoryName;
  document.getElementById("detailDistrict").textContent = `${place.district}, İstanbul`;
  document.getElementById("detailDescription").textContent = place.description;
  document.getElementById("detailDuration").textContent = place.duration;
  document.getElementById("detailFee").textContent = place.fee;
  document.getElementById("detailTip").textContent = place.tip;

  const image = document.getElementById("detailImage");
  image.src = place.image;
  image.alt = place.imageAlt;

  // Fotoğrafların lisansı, fotoğrafçının ve lisansın belirtilmesini ister
  const authorLink = document.getElementById("photoAuthor");
  authorLink.textContent = place.photo.author;
  authorLink.href = place.photo.source;
  const licenseLink = document.getElementById("photoLicense");
  licenseLink.textContent = place.photo.license;
  licenseLink.href = place.photo.licenseUrl;

  const mapLink = document.getElementById("detailMapLink");
  mapLink.href = `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=17/${place.lat}/${place.lng}`;

  const favoriteButton = document.getElementById("detailFavButton");
  const refreshFavoriteButton = () => {
    const active = isFavorite(place.id);
    document.getElementById("detailFavLabel").textContent = active
      ? "Favorilerden çıkar"
      : "Favorilere ekle";
    favoriteButton.classList.toggle("is-active", active);
    favoriteButton.classList.toggle("btn-outline", active);
    favoriteButton.classList.toggle("btn-primary", !active);
    favoriteButton.setAttribute("aria-pressed", String(active));
  };
  refreshFavoriteButton();

  favoriteButton.addEventListener("click", () => {
    if (toggleFavorite(place.id)) popHeart(favoriteButton);
    refreshFavoriteButton();
  });

  document.getElementById("placeDetail").hidden = false;
}

async function initDetailPage() {
  const status = document.getElementById("detailStatus");
  const placeId = new URLSearchParams(window.location.search).get("id");

  if (!placeId) {
    showError(status, "Bir mekan seçilmedi. Lütfen listeden bir mekan seçin.");
    return;
  }

  showLoading(status, "Mekan bilgileri yükleniyor…");

  try {
    const data = await loadGuideData();
    const place = data.places.find((item) => item.id === placeId);

    if (!place) {
      showError(status, "Aradığınız mekan bulunamadı. Bağlantı hatalı olabilir.");
      return;
    }

    clearStatus(status);
    fillPlaceDetail(place, data.categories);
  } catch (error) {
    showError(status, getLoadErrorMessage(error), initDetailPage);
  }
}

document.addEventListener("DOMContentLoaded", initDetailPage);
