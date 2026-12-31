import { EMPTY_BOX_ICON } from "../utils/emptyBoxIcon.js";
import { obtenerFavoritos, crearBotonFavorito } from "../utils/favoritesManager.js";

const BASE_URL = "http://192.168.0.112:3000";
let activeFavFilter = "all";

function escapeHtml(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderFavorites() {
  const seccionFav = document.getElementById("contentFavorites");
  const filterBar = document.getElementById("favsFilterBar");
  const btnLimpiar = document.getElementById("btnLimpiarFavoritos");
  if (!seccionFav) return;

  const favoritos = obtenerFavoritos();
  if (btnLimpiar) btnLimpiar.disabled = favoritos.length === 0;

  const counts = {
    all: favoritos.length,
    image: favoritos.filter((f) => f.type === "image").length,
    video: favoritos.filter((f) => f.type === "video").length,
    document: favoritos.filter((f) => f.type === "document").length,
  };

  if (filterBar) {
    const filtros = [
      { id: "all", label: "Todos", count: counts.all },
      { id: "image", label: "Fotos", count: counts.image },
      { id: "video", label: "Videos", count: counts.video },
      { id: "document", label: "Documentos", count: counts.document },
    ];

    filterBar.innerHTML = filtros
      .map(
        (f) => `
      <button type="button" class="btn-tab-search ${activeFavFilter === f.id ? "is-active" : ""}" data-fav-filter="${f.id}">
        <span>${f.label}</span>
        <span class="tab-count">${f.count}</span>
      </button>
    `,
      )
      .join("");

    filterBar.querySelectorAll("[data-fav-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFavFilter = btn.getAttribute("data-fav-filter");
        renderFavorites();
      });
    });
  }

  const filtrados =
    activeFavFilter === "all"
      ? favoritos
      : favoritos.filter((f) => f.type === activeFavFilter);

  seccionFav.innerHTML = "";

  if (filtrados.length === 0) {
    seccionFav.style.display = "flex";
    seccionFav.innerHTML = `
      <div class="card-file-empty">
        ${EMPTY_BOX_ICON}
        <p class="title-file-dashboard">${favoritos.length === 0 ? "Aún no tienes favoritos" : "No hay favoritos en este filtro"}</p>
        <p class="info-file-dashboard">${favoritos.length === 0 ? "Pulsa el icono de corazón en cualquier foto, video o documento para guardarlo aquí." : "Prueba cambiando de categoría arriba."}</p>
      </div>
    `;
    return;
  }

  seccionFav.style.display = "grid";

  filtrados.forEach((item, index) => {
    const card = document.createElement("div");
    card.classList.add("card-file-dashboard", "media-card", "fav-media-card");
    card.style.animationDelay = `${Math.min(index * 40, 280)}ms`;

    const safeTitle = escapeHtml(item.title || "Archivo");
    const safeOwner = item.owner ? escapeHtml(item.owner) : "";
    const favBtn = crearBotonFavorito(item, "fav-on-card");

    const thumbUrl = item.thumb
      ? item.thumb.startsWith("http")
        ? item.thumb
        : `${BASE_URL}${item.thumb}`
      : "";

    if (item.type === "document") {
      card.innerHTML = `
        <div class="media-card-thumb doc-card-thumb doc-cat-other">
          ${favBtn}
          <div class="doc-file-preview">
            <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="8" y1="13" x2="16" y2="13"/>
              <line x1="8" y1="17" x2="13" y2="17"/>
            </svg>
            <span class="doc-ext-pill">DOC</span>
          </div>
        </div>
        <div class="media-card-info">
          <p class="title-file-dashboard" title="${safeTitle}">${safeTitle}</p>
          <p class="info-file-dashboard">${safeOwner ? `De: ${safeOwner}` : "Documento guardado"}</p>
        </div>
      `;
    } else {
      const esVideo = item.type === "video";
      card.innerHTML = `
        <span class="loader" id="${(esVideo ? "loaderVideo" : "loaderImage") + item.id}" style="display: none;"></span>
        <div class="media-card-thumb">
          <input disabled type="checkbox" class="checkbox-delete-file" id="${item.id}" data-type="${item.type}">
          ${
            esVideo
              ? `<span class="fav-type-badge" title="Video">
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                   <span>Video</span>
                 </span>`
              : `<span class="fav-type-badge" title="Foto">Foto</span>`
          }
          ${favBtn}
          <img src="${thumbUrl}" alt="${safeTitle}" loading="lazy">
        </div>
        <div class="media-card-info">
          <p class="title-file-dashboard" title="${safeTitle}">${safeTitle}</p>
          <p class="info-file-dashboard">${safeOwner ? `De: ${safeOwner}` : esVideo ? "Video" : "Foto"}</p>
        </div>
      `;
    }

    seccionFav.appendChild(card);
  });
}
