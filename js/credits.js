/* =========================================================
   credits.js - "Fotoğraf kaynakları" sayfası
   Fotoğrafçı ve lisans bilgisi data.json'dan okunup listelenir.
   ========================================================= */

function createCreditLink(href, text) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  return link;
}

function createCreditItem(name, photo) {
  const item = document.createElement("li");
  const title = document.createElement("strong");
  title.textContent = name;

  const details = document.createElement("span");
  details.append(
    createCreditLink(photo.source, photo.author),
    ", ",
    createCreditLink(photo.licenseUrl, photo.license)
  );

  item.append(title, details);
  return item;
}

async function initCreditsPage() {
  const status = document.getElementById("creditsStatus");
  const list = document.getElementById("creditsList");
  showLoading(status, "Kaynaklar yükleniyor…");

  try {
    const data = await loadGuideData();
    const places = [...data.places].sort((a, b) => a.name.localeCompare(b.name, "tr"));
    clearStatus(status);
    list.replaceChildren(
      ...data.homePhotos.map((photo) => createCreditItem(photo.name, photo)),
      ...places.map((place) => createCreditItem(place.name, place.photo))
    );
  } catch (error) {
    showError(status, getLoadErrorMessage(error), initCreditsPage);
  }
}

document.addEventListener("DOMContentLoaded", initCreditsPage);
