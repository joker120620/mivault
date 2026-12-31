import { fetchDataWithToken } from "./peticionServer.js";
import { crearBotonFavorito } from "./favoritesManager.js";

export async function mostrarCard(id, type) {
  const URL_SERVER = `http://localhost:3000`;
  const modal = document.getElementById("modalCard");
  const contenido = document.getElementById("modalCardContent");

  const response = await fetchDataWithToken(
    `${URL_SERVER}/api/files/getcard/card${id}?type=${type}`,
    "POST",
  );
  console.log(type);
  const data = response.data[0];
  if (type == "image") {
    document.getElementById("loaderImage" + data.id_image).style.display =
      "none";
    const srcImage = URL_SERVER + data.file_path_image;
    const fecha = new Date(data.created_at_image);
    console.log("Datos para mostrar en el modal:", data, srcImage, fecha);
    const favBtn = crearBotonFavorito(
      {
        id: data.id_image,
        type: "image",
        title: data.file_name_image,
        thumb: data.file_path_thumbnail || data.file_path_image,
        owner: data.owner_name,
        date: data.created_at_image,
      },
      "fav-in-modal",
    );
    contenido.innerHTML = `
    <div class="modal-post-header">
        <div class="modal-post-author">
            <img src="./assets/userDefault.png" alt="${data.owner_name}" class="modal-post-author-avatar">
            <div class="modal-post-author-info">
                <span class="modal-post-author-name">${data.owner_name}</span>
                ${data.owner_email ? `<span class="modal-post-author-email">${data.owner_email}</span>` : ""}
            </div>
        </div>
        ${favBtn}
    </div>

    <div class="modal-image-container-16-9">
        <img src="${srcImage}" alt="" class="modal-image-blur-bg" aria-hidden="true">
        
        <img src="${srcImage}" alt="${data.file_name_image}" class="modal-image-foreground">
    </div>
    
    <div class="modal-post-footer">
        <h2 class="modal-post-title">${data.file_name_image}</h2>
        <p class="modal-post-meta">Fecha de Publicación: ${fecha.toLocaleString()}.</p>
    </div>`;
    modal.style.display = "block";
  } else if (type == "video") {
    document.getElementById("loaderVideo" + data.id_video).style.display =
      "none";
    const srcImage = URL_SERVER + data.file_path_video;
    const fecha = new Date(data.created_at_video);
    console.log("Datos para mostrar en el modal:", data, srcImage, fecha);
    const favBtn = crearBotonFavorito(
      {
        id: data.id_video,
        type: "video",
        title: data.file_name_video,
        thumb: data.thumbnail_path_video,
        owner: data.owner_name,
        date: data.created_at_video,
      },
      "fav-in-modal",
    );
    contenido.innerHTML = `
    <div class="modal-post-header">
        <div class="modal-post-author">
            <img src="./assets/userDefault.png" alt="${data.owner_name}" class="modal-post-author-avatar">
            <div class="modal-post-author-info">
                <span class="modal-post-author-name">${data.owner_name}</span>
                ${data.owner_email ? `<span class="modal-post-author-email">${data.owner_email}</span>` : ""}
            </div>
        </div>
        ${favBtn}
    </div>

    <div class="container-video-modal modal-video-wrapper">
        <video 
            id="video-dinamic"
            src="${srcImage}" 
            controls 
            autoplay
        >
            Tu navegador no soporta video.
        </video>
    </div>

    <div class="modal-post-footer">
        <h2 class="modal-post-title">${data.file_name_video}</h2>
        <p class="modal-post-meta">Fecha de Publicación: ${fecha.toLocaleString()}.</p>
    </div>
`;
    // Capturamos el video que acabamos de inyectar en el HTML
    const video = document.getElementById("video-dinamic");

    // Evento si el usuario cambia de pestaña o minimiza el navegador
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && video) {
        video.pause();
      }
    });

    // Evento si la ventana pierde el foco (ej. hace clic en otro monitor)
    window.addEventListener("blur", () => {
      if (video) {
        video.pause();
      }
    });
  }

  modal.style.display = "block";

  // cerrar al presionar la X
  document.getElementById("modalCardCerrar").onclick = () => {
    modal.style.display = "none";
    cerrarVideoPlayer();
  };

  // cerrar al hacer click fuera del modal
  window.onclick = (e) => {
    if (e.target === modal) modal.style.display = "none";
    cerrarVideoPlayer();
  };
}
function cerrarVideoPlayer() {
  const video = document.getElementById("video-dinamic");
  if (video) {
    video.pause(); // Pausa el video
    video.removeAttribute("src"); // Opcional: descarga el video de la memoria
  }
}
