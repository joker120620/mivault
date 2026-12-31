import { fetchDataWithToken } from "../utils/peticionServer.js";
import { EMPTY_BOX_ICON } from "../utils/emptyBoxIcon.js";

const BASE_URL = "http://localhost:3000";
const url_server = "http://localhost:3000/api/files/trash";

export async function renderPapelera() {
  try {
    const data = await fetchDataWithToken(url_server);
    const seccionTrash = document.getElementById("contentTrash");
    const btnRestaurar = document.getElementById("btnRestaurarPapelera");
    const btnVaciar = document.getElementById("btnVaciarPapelera");

    if (!seccionTrash) return;

    seccionTrash.innerHTML = "";

    const images = data?.images || [];
    const videos = data?.videos || [];
    const documents = data?.documents || [];
    const hayArchivos =
      images.length > 0 || videos.length > 0 || documents.length > 0;

    if (btnRestaurar) btnRestaurar.disabled = !hayArchivos;
    if (btnVaciar) btnVaciar.disabled = !hayArchivos;

    if (!data || !hayArchivos) {
      seccionTrash.style.display = "flex";
      seccionTrash.innerHTML = `
                <div class="card-file-empty">
                    ${EMPTY_BOX_ICON}
                    <p class="title-file-dashboard">La papelera está vacía</p>
                </div>
            `;
      return;
    }

    seccionTrash.style.display = "grid";

    const badgeEliminado = `
      <span class="media-privacy-badge is-private" title="Archivo en papelera">
        <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" fill="currentColor">
          <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/>
        </svg>
        <span>Eliminado</span>
      </span>
    `;

    // Renderizar Imágenes
    if (images.length > 0) {
      const sepImages = document.createElement("div");
      sepImages.classList.add("separate-seccion-home", "trash-section-divider");
      sepImages.innerHTML = `<h3>Fotos eliminadas (${images.length})</h3>`;
      seccionTrash.appendChild(sepImages);

      images.forEach((img) => {
        const card = document.createElement("div");
        card.classList.add(
          "card-file-dashboard",
          "media-card",
          "trash-media-card",
        );
        card.innerHTML = `
                <span class="loader" id="loaderImage${img.id_image}" style="display: none;"></span>
                <div class="media-card-thumb">
                    <input disabled type="checkbox" class="checkbox-delete-file" id="${img.id_image}" data-type="image">
                    ${badgeEliminado}
                    <img src="${BASE_URL + img.file_path_thumbnail}" alt="${img.file_name_image}" loading="lazy">
                </div>
                <div class="media-card-info">
                    <p class="title-file-dashboard" title="${img.file_name_image}">${img.file_name_image}</p>
                    <p class="info-file-dashboard">${new Date(img.created_at_image).toLocaleDateString()}</p>
                </div>
            `;
        seccionTrash.appendChild(card);
      });
    }

    // Renderizar Videos
    if (videos.length > 0) {
      const sepVideos = document.createElement("div");
      sepVideos.classList.add("separate-seccion-home", "trash-section-divider");
      sepVideos.innerHTML = `<h3>Videos eliminados (${videos.length})</h3>`;
      seccionTrash.appendChild(sepVideos);

      videos.forEach((video) => {
        const card = document.createElement("div");
        card.classList.add(
          "card-file-dashboard",
          "media-card",
          "trash-media-card",
        );
        card.innerHTML = `
                <span class="loader" id="loaderVideo${video.id_video}" style="display: none;"></span>
                <div class="media-card-thumb">
                    <input disabled type="checkbox" class="checkbox-delete-file" id="${video.id_video}" data-type="video">
                    ${badgeEliminado}
                    <img src="${BASE_URL + video.thumbnail_path_video}" alt="${video.file_name_video}" loading="lazy">
                </div>
                <div class="media-card-info">
                    <p class="title-file-dashboard" title="${video.file_name_video}">${video.file_name_video}</p>
                    <p class="info-file-dashboard">${new Date(video.created_at_video).toLocaleDateString()}</p>
                </div>
            `;
        seccionTrash.appendChild(card);
      });
    }

    // Renderizar Documentos
    if (documents.length > 0) {
      const sepDocs = document.createElement("div");
      sepDocs.classList.add("separate-seccion-home", "trash-section-divider");
      sepDocs.innerHTML = `<h3>Documentos eliminados (${documents.length})</h3>`;
      seccionTrash.appendChild(sepDocs);

      documents.forEach((doc) => {
        const card = document.createElement("div");
        card.classList.add(
          "card-file-dashboard",
          "media-card",
          "trash-media-card",
        );
        card.innerHTML = `
                <div class="media-card-thumb trash-doc-thumb">
                    <input disabled type="checkbox" class="checkbox-delete-file" id="${doc.id_document}" data-type="document">
                    ${badgeEliminado}
                    <img src="https://cdn-icons-png.flaticon.com/512/337/337946.png" class="doc-icon" alt="${doc.file_name_document}"/>
                </div>
                <div class="media-card-info">
                    <a href="${BASE_URL + doc.file_path_document}" target="_blank" class="title-file-dashboard" title="${doc.file_name_document}">
                        ${doc.file_name_document}
                    </a>
                    <p class="info-file-dashboard">Documento</p>
                </div>
            `;
        seccionTrash.appendChild(card);
      });
    }
  } catch (error) {
    console.error("Error al renderizar la papelera:", error);
  }
}
