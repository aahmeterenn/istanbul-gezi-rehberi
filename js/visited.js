/* =========================================================
   visited.js - "Önceden gittikleriniz" sayfası
   localStorage'daki gidilen mekan id'leri data.json ile eşleştirilir;
   kaç yer görüldüğü ve gidilen yerlerin kartları gösterilir.
   ========================================================= */

let visitedData = null;

function updateVisitedSummary(visitedPlaces) {
  const total = visitedData.places.length;
  const progress = document.getElementById("visitedProgress");

  document.getElementById("visitedSummary").hidden = visitedPlaces.length === 0;
  document.getElementById("visitedCount").textContent =
    `${total} yerden ${visitedPlaces.length} tanesine gittiniz`;
  progress.max = total;
  progress.value = visitedPlaces.length;

  document.getElementById("visitedSides").textContent = visitedData.sides
    .map((side) => {
      const count = visitedPlaces.filter((place) => place.side === side.id).length;
      return `${side.name}: ${count}`;
    })
    .join(", ");
}

function showEmptyVisited() {
  const status = document.getElementById("visitedStatus");
  showMessage(
    status,
    'Henüz bir yer işaretlemediniz. Daha önce gittiğiniz mekanlarda "Gittim" düğmesine basın.'
  );

  const link = document.createElement("a");
  link.className = "btn btn-primary";
  link.href = "mekanlar.html";
  link.textContent = "Gezilecek yerleri gör";
  status.append(link);
}

function renderVisited() {
  const grid = document.getElementById("visitedGrid");
  const visitedIds = getVisitedIds();
  // En son işaretlenen mekan en üstte görünür
  const visitedPlaces = visitedData.places
    .filter((place) => visitedIds.includes(place.id))
    .sort((a, b) => visitedIds.indexOf(b.id) - visitedIds.indexOf(a.id));

  grid.replaceChildren();
  updateVisitedSummary(visitedPlaces);

  if (visitedPlaces.length === 0) {
    showEmptyVisited();
    return;
  }

  clearStatus(document.getElementById("visitedStatus"));
  visitedPlaces.forEach((place) => {
    // İşareti kaldırılan mekan listeden çıkar
    grid.append(createPlaceCard(place, { onVisitedChange: () => rearrangeCards(grid, renderVisited) }));
  });
}

async function initVisitedPage() {
  const status = document.getElementById("visitedStatus");
  showLoading(status, "Gittiğiniz yerler yükleniyor…");

  try {
    visitedData = await loadGuideData();
    renderVisited();
  } catch (error) {
    showError(status, getLoadErrorMessage(error), initVisitedPage);
  }
}

document.addEventListener("DOMContentLoaded", initVisitedPage);
