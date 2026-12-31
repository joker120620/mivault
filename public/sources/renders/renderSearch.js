import { fetchDataWithToken } from "../utils/peticionServer.js";
import { mostrarPerfilUsuario } from "../utils/modalUserProfile.js";
import { EMPTY_BOX_ICON } from "../utils/emptyBoxIcon.js";
import { crearBotonFavorito } from "../utils/favoritesManager.js";

const BASE_URL = "http://localhost:3000";

const PAGE_SIZE = 10;
const searchCache = {};
let activeTab = "all";

// Control independiente de la paginación por cada tipo
const statePages = {
  all: 1,
  users: 1,
  images: 1,
  videos: 1,
  documents: 1,
};

// Guardar los totales reales de cada búsqueda para que no cambien al paginar
const totalsCache = {};

function escapeHtml(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderSearchHeader(query, totalCount = null) {
  const header = document.getElementById("header-dashboard-files-search");
  if (!header) return;

  header.classList.add("search-section-top");
  header.innerHTML = `
    <div class="media-section-title search-header-row">
      <div>
        <h2>Resultados de búsqueda</h2>
        <p id="searchQuerySubtitle"></p>
      </div>
      ${
        totalCount !== null
          ? `<span class="search-total-pill">${totalCount} resultado${totalCount === 1 ? "" : "s"}</span>`
          : ""
      }
    </div>
  `;

  const subtitle = document.getElementById("searchQuerySubtitle");
  if (subtitle) {
    subtitle.textContent = `Mostrando coincidencias para "${query}"`;
  }
}

export async function renderSearch(currentQuery, incomingPage = null) {
  try {
    const container = document.getElementById("contentSearch");
    if (!container) return false;

    // Si incomingPage es 1 (nueva búsqueda desde la barra superior)
    if (incomingPage === 1) {
      activeTab = "all";
      statePages.all = 1;
      statePages.users = 1;
      statePages.images = 1;
      statePages.videos = 1;
      statePages.documents = 1;
    }

    renderSearchHeader(
      currentQuery,
      totalsCache[currentQuery]
        ? totalsCache[currentQuery].users +
            totalsCache[currentQuery].images +
            totalsCache[currentQuery].videos +
            totalsCache[currentQuery].documents
        : null,
    );

    // Cada tipo usa su propia página independiente
    const pageUsers = activeTab === "all" ? statePages.all : statePages.users;
    const pageImages = activeTab === "all" ? statePages.all : statePages.images;
    const pageVideos = activeTab === "all" ? statePages.all : statePages.videos;
    const pageDocuments =
      activeTab === "all" ? statePages.all : statePages.documents;

    const cacheKey = `${currentQuery}_u${pageUsers}_i${pageImages}_v${pageVideos}_d${pageDocuments}`;
    let dataSearch;

    if (searchCache[cacheKey]) {
      dataSearch = searchCache[cacheKey];
    } else {
      container.innerHTML = `
        <div class="search-loading-state">
          <span class="loader-content-home"></span>
        </div>
      `;

      const params = new URLSearchParams({
        q: currentQuery,
        page: statePages[activeTab],
        pageUsers,
        pageImages,
        pageVideos,
        pageDocuments,
      });
      const url_search = `${BASE_URL}/api/search?${params.toString()}`;
      dataSearch = await fetchDataWithToken(url_search);

      if (dataSearch && dataSearch.ok) {
        searchCache[cacheKey] = dataSearch;
        if (dataSearch.totals) {
          totalsCache[currentQuery] = dataSearch.totals;
        }
      }
    }

    if (!dataSearch || !dataSearch.ok) {
      renderSearchHeader(currentQuery, 0);
      container.innerHTML = `
        <div class="card-file-empty search-empty-state">
          ${EMPTY_BOX_ICON}
          <p class="title-file-dashboard">Ocurrió un error en la búsqueda</p>
          <p class="info-file-dashboard">Inténtalo de nuevo en unos segundos.</p>
        </div>
      `;
      return false;
    }

    renderUI(container, dataSearch, currentQuery);
    return true;
  } catch (error) {
    console.error("Error al renderizar la búsqueda:", error);
    return false;
  }
}

function renderUI(container, dataSearch, currentQuery) {
  const { users = [], images = [], videos = [], documents = [] } = dataSearch;
  const totals = dataSearch.totals ||
    totalsCache[currentQuery] || {
      users: users.length,
      images: images.length,
      videos: videos.length,
      documents: documents.length,
    };
  totalsCache[currentQuery] = totals;

  const currentPage = statePages[activeTab];
  const totalAll =
    totals.users + totals.images + totals.videos + totals.documents;

  renderSearchHeader(currentQuery, totalAll);

  // Total de páginas exacto para la pestaña activa
  let totalPages = 1;
  if (activeTab === "all") {
    const maxTotal = Math.max(
      totals.users,
      totals.images,
      totals.videos,
      totals.documents,
    );
    totalPages = Math.max(1, Math.ceil(maxTotal / PAGE_SIZE));
  } else {
    totalPages = Math.max(1, Math.ceil((totals[activeTab] || 0) / PAGE_SIZE));
  }

  const hasNextPage = currentPage < totalPages;

  const tabs = [
    {
      id: "all",
      label: "Todos",
      count: totalAll,
      icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    },
    {
      id: "users",
      label: "Usuarios",
      count: totals.users,
      icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    },
    {
      id: "images",
      label: "Imágenes",
      count: totals.images,
      icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    },
    {
      id: "videos",
      label: "Videos",
      count: totals.videos,
      icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    },
    {
      id: "documents",
      label: "Documentos",
      count: totals.documents,
      icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    },
  ];

  let htmlContent = `
    <div class="search-tabs-container">
      ${tabs
        .map(
          (tab) => `
        <button type="button" class="btn-tab-search ${activeTab === tab.id ? "is-active" : ""}" data-tab="${tab.id}">
          <span class="tab-icon" aria-hidden="true">${tab.icon}</span>
          <span>${tab.label}</span>
          <span class="tab-count">${tab.count}</span>
        </button>
      `,
        )
        .join("")}
    </div>
  `;

  let contentAdded = false;

  // Sección de Usuarios
  if ((activeTab === "all" || activeTab === "users") && users.length > 0) {
    contentAdded = true;
    htmlContent += `
      <div class="search-section-block">
        <div class="search-section-header">
          <h3>Usuarios</h3>
          <span class="search-section-count">${totals.users}</span>
        </div>
        <div class="search-grid search-grid-users">
          ${users
            .map(
              (user, index) => `
            <div class="card-file-dashboard search-user-card" data-user-index="${index}" role="button" tabindex="0" title="Ver perfil de usuario">
              <img src="./assets/userDefault.png" alt="perfil" class="search-user-avatar">
              <p class="title-file-dashboard">${escapeHtml(user.name_user)}</p>
              <p class="info-file-dashboard">${escapeHtml(user.email_user)}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // Sección de Imágenes
  if ((activeTab === "all" || activeTab === "images") && images.length > 0) {
    contentAdded = true;
    htmlContent += `
      <div class="search-section-block">
        <div class="search-section-header">
          <h3>Imágenes</h3>
          <span class="search-section-count">${totals.images}</span>
        </div>
        <div class="search-grid">
          ${images
            .map((img) => {
              const imgSrc = img.file_path_thumbnail
                ? `${BASE_URL}${img.file_path_thumbnail}`
                : "";
              const safeName = escapeHtml(img.file_name_image);
              const favBtn = crearBotonFavorito(
                {
                  id: img.id_image,
                  type: "image",
                  title: img.file_name_image,
                  thumb: img.file_path_thumbnail,
                  owner: img.owner_name,
                  date: img.created_at_image,
                },
                "fav-on-card",
              );
              return `
            <div class="card-file-dashboard media-card search-media-card">
              <span class="loader" id="loaderImage${img.id_image}" style="display: none;"></span>
              <div class="media-card-thumb">
                <input disabled type="checkbox" class="checkbox-delete-file" id="${img.id_image}" data-type="image">
                ${favBtn}
                <img src="${imgSrc}" alt="${safeName}" loading="lazy">
              </div>
              <div class="media-card-info">
                <p class="title-file-dashboard" title="${safeName}">${safeName}</p>
                <p class="info-file-dashboard">De: ${escapeHtml(img.owner_name)}</p>
              </div>
            </div>
          `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  // Sección de Videos
  if ((activeTab === "all" || activeTab === "videos") && videos.length > 0) {
    contentAdded = true;
    htmlContent += `
      <div class="search-section-block">
        <div class="search-section-header">
          <h3>Videos</h3>
          <span class="search-section-count">${totals.videos}</span>
        </div>
        <div class="search-grid">
          ${videos
            .map((video) => {
              const videoSrc = video.thumbnail_path_video
                ? `${BASE_URL}${video.thumbnail_path_video}`
                : "";
              const safeName = escapeHtml(video.file_name_video);
              const favBtn = crearBotonFavorito(
                {
                  id: video.id_video,
                  type: "video",
                  title: video.file_name_video,
                  thumb: video.thumbnail_path_video,
                  owner: video.owner_name,
                  date: video.created_at_video,
                },
                "fav-on-card fav-on-search-video",
              );
              return `
            <div class="card-file-dashboard media-card search-media-card">
              <span class="loader" id="loaderVideo${video.id_video}" style="display: none;"></span>
              <div class="media-card-thumb">
                <input disabled type="checkbox" class="checkbox-delete-file" id="${video.id_video}" data-type="video">
                ${favBtn}
                <span class="search-video-badge" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="#ffffff">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </span>
                <img src="${videoSrc}" alt="${safeName}" loading="lazy">
              </div>
              <div class="media-card-info">
                <p class="title-file-dashboard" title="${safeName}">${safeName}</p>
                <p class="info-file-dashboard">De: ${escapeHtml(video.owner_name)}</p>
              </div>
            </div>
          `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  // Sección de Documentos
  if (
    (activeTab === "all" || activeTab === "documents") &&
    documents.length > 0
  ) {
    contentAdded = true;
    htmlContent += `
      <div class="search-section-block">
        <div class="search-section-header">
          <h3>Documentos</h3>
          <span class="search-section-count">${totals.documents}</span>
        </div>
        <div class="search-grid">
          ${documents
            .map((doc) => {
              const docSrc = doc.file_path_document
                ? `${BASE_URL}${doc.file_path_document}`
                : "#";
              const safeName = escapeHtml(doc.file_name_document);
              const favBtn = crearBotonFavorito(
                {
                  id: doc.id_document,
                  type: "document",
                  title: doc.file_name_document,
                  owner: doc.owner_name,
                  date: doc.created_at_document,
                  path: doc.file_path_document,
                },
                "fav-on-card",
              );
              return `
            <div class="card-file-dashboard media-card search-media-card">
              <div class="media-card-thumb trash-doc-thumb">
                ${favBtn}
                <img src="https://cdn-icons-png.flaticon.com/512/337/337946.png" class="doc-icon" alt="${safeName}"/>
              </div>
              <div class="media-card-info">
                <a href="${docSrc}" target="_blank" class="title-file-dashboard" title="${safeName}">${safeName}</a>
                <p class="info-file-dashboard">De: ${escapeHtml(doc.owner_name)}</p>
              </div>
            </div>
          `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  // Estado vacío si no hay resultados en la pestaña
  if (!contentAdded) {
    htmlContent += `
      <div class="card-file-empty search-empty-state">
        ${EMPTY_BOX_ICON}
        <p class="title-file-dashboard">No se encontraron resultados</p>
        <p class="info-file-dashboard">Prueba con otra palabra clave o cambia de filtro.</p>
      </div>
    `;
  }

  // Paginación moderna con total real de páginas
  if (totalPages > 1 || currentPage > 1) {
    htmlContent += `
      <div class="search-pagination">
        <button type="button" class="btn-page-nav" id="prevPage" ${currentPage === 1 ? "disabled" : ""}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          <span>Anterior</span>
        </button>
        <span class="search-page-indicator">Página ${currentPage} de ${totalPages}</span>
        <button type="button" class="btn-page-nav" id="nextPage" ${!hasNextPage ? "disabled" : ""}>
          <span>Siguiente</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    `;
  }

  container.innerHTML = htmlContent;

  // Eventos de clic en tarjetas de usuario para abrir modal de perfil
  const userCards = container.querySelectorAll(".search-user-card");
  userCards.forEach((card) => {
    const abrirPerfil = () => {
      const idx = Number(card.getAttribute("data-user-index"));
      const usuario = users[idx];
      if (usuario) {
        mostrarPerfilUsuario(usuario);
      }
    };

    card.addEventListener("click", abrirPerfil);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirPerfil();
      }
    });
  });

  // Eventos de cambio de pestaña
  const tabButtons = container.querySelectorAll(".btn-tab-search");
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.getAttribute("data-tab");
      renderSearch(currentQuery);
    });
  });

  // Eventos de paginación
  const prevButton = document.getElementById("prevPage");
  const nextButton = document.getElementById("nextPage");

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      if (statePages[activeTab] > 1) {
        statePages[activeTab]--;
        renderSearch(currentQuery);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      if (hasNextPage) {
        statePages[activeTab]++;
        renderSearch(currentQuery);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }
}
