import { fetchData, fetchDataWithToken } from "../utils/peticionServer.js";

const BASE_URL = "http://192.168.0.112:3000";
const url_server = "http://192.168.0.112:3000/api/files/public";

const INTERVALO_ACTUALIZACION = 10000;

// Variable global al módulo para almacenar el ID del setInterval
let idIntervaloHome = null;

//Renderiza la sección de archivos públicos

export async function renderHome() {
  try {
    const data = await fetchDataWithToken(url_server);
    console.log("Archivos públicos actualizados:", data);

    const seccionHome = document.getElementById("contentHome");
    const headerFiles = document.getElementById("header-dashboard-files");

    if (headerFiles) {
      headerFiles.innerHTML =
        "<h2>Descubrir</h2><p>Descubre los archivos que comparten las personas con el mundo.</p>";
    }
    if (!seccionHome) return;

    seccionHome.innerHTML = "";

    // Validación de registros vacíos
    if (
      !data ||
      (!data.images?.length && !data.videos?.length && !data.documents?.length)
    ) {
      seccionHome.innerHTML = `
        <div class="card-file-empty">
            <img src="https://cdn-icons-png.flaticon.com/512/5445/5445197.png" alt="imagen de archivo">
            <p class="title-file-dashboard">No hay Nada</p>
        </div>
      `;
      return;
    }

    // Unificación de colecciones y estandarización de propiedades de fecha
    const allFiles = [
      ...(data.images || []).map((img) => ({
        ...img,
        type: "image",
        date: new Date(img.created_at_image),
      })),
      ...(data.videos || []).map((video) => ({
        ...video,
        type: "video",
        date: new Date(video.created_at_video),
      })),
      ...(data.documents || []).map((doc) => ({
        ...doc,
        type: "document",
        date: new Date(doc.created_at_document || 0),
      })),
    ];

    // Ordenamiento descendente (más reciente primero)
    allFiles.sort((a, b) => b.date - a.date);

    // Renderizado dinámico según el tipo de archivo
    allFiles.forEach((item) => {
      const card = document.createElement("div");
      card.classList.add("card-file-dashboard");

      if (item.type === "image") {
        card.innerHTML = `
          <span class="loader" id="loaderImage${item.id_image}" style="display: none;"></span>
          <input disabled type="checkbox" class="checkbox-delete-file" id="${item.id_image}" data-type="image">
          <img src="${BASE_URL + item.file_path_thumbnail}" alt="${item.file_name_image}" loading="lazy">
          <p class="title-file-dashboard">${item.file_name_image}</p>
          <p class="info-file-dashboard">Compartido por: ${item.owner_name}</p>
          <p class="date-file-dashboard">${item.date.toLocaleString()}.</p>
        `;
      } else if (item.type === "video") {
        card.innerHTML = `
          <span class="loader" id="loaderVideo${item.id_video}" style="display: none;">hpls</span>
          <input disabled type="checkbox" class="checkbox-delete-file" id="${item.id_video}" data-type="video">
          <div class="container-video-modal">
              <img src="${BASE_URL + item.thumbnail_path_video}" loading="lazy">
          </div>
          <p class="title-file-dashboard">${item.file_name_video}</p>
          <p class="info-file-dashboard">Compartido por: ${item.owner_name}.</p>
          <p class="date-file-dashboard">${item.date.toLocaleString()}.</p>
        `;
      } else if (item.type === "document") {
        card.innerHTML = `
          <img src="https://cdn-icons-png.flaticon.com/512/337/337946.png" class="doc-icon"/>
          <a href="${BASE_URL + item.file_path_document}" target="_blank" class="title-file-dashboard">
              ${item.file_name_document}
          </a>
          <p class="info-file-dashboard">Compartido por: Usuario #${item.user_id_document}</p>
          <p class="date-file-dashboard">${item.date.getTime() ? item.date.toLocaleString() : ""}</p>
        `;
      }

      seccionHome.appendChild(card);
    });
  } catch (error) {
    console.error("Error al renderizar el home:", error);
  }
}

//Inicia la carga del Home y activa el bucle en segundo plano
// // Si ya había un bucle activo, lo limpia primero para evitar duplicados.
export function initPollingHome() {
  // Seguridad: Limpiar cualquier intervalo previo por si acaso
  stopPollingHome();

  // Carga inicial inmediata
  renderHome();

  // Guardar la referencia del intervalo
  idIntervaloHome = setInterval(async () => {
    await renderHome();
  }, INTERVALO_ACTUALIZACION);
}

//Detiene por completo las peticiones en segundo plano del Home
//Debe ejecutarse cuando el usuario cambie de vista.
export function stopPollingHome() {
  if (idIntervaloHome !== null) {
    clearInterval(idIntervaloHome);
    idIntervaloHome = null;
  }
}
