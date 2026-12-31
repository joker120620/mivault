//importacion de modulos
import { mostrarMensaje } from "./utils/modalTexto.js";
import { mostrarConfirmacion } from "./utils/modalConfim.js";
import { UploadFile } from "./utils/modalUploadFile.js";
import { changeDataUser } from "./utils/changeDataUserConfig.js";
import { mostrarCard } from "./utils/modalShowCard.js";
import { deleteFilesWithIds } from "./utils/deleteFilesWithId.js";
import { fetchDataWithToken } from "./utils/peticionServer.js";
import {
  renderHome,
  initPollingHome,
  stopPollingHome,
} from "./renders/renderHome.js";
import { renderSearch } from "./renders/renderSearch.js";
import { renderPhotos } from "./renders/renderSectionPhotos.js";
import { renderVideos } from "./renders/renderSectionVideo.js";
import { renderPapelera } from "./renders/renderSectionPapelera.js";
import {
  renderDocuments,
  abrirModalSubirDocumento,
  eliminarDocumentosPorIds,
  abrirDocumentoLocal,
} from "./renders/renderSectionDocuments.js";
import { renderFavorites } from "./renders/renderSectionFavorites.js";
import {
  inicializarEventosFavoritos,
  limpiarFavoritos,
} from "./utils/favoritesManager.js";
import {
  generarHtmlSelectorTema,
  inicializarEventosSelectorTema,
} from "./utils/themeManager.js";

//redigirir si no hay session
const session =
  localStorage.getItem("token") || sessionStorage.getItem("token");

// Si no hay token → devolver al login
if (!session) {
  window.location.href = "/";
}
//Funciones auxiliares para el dashboard
function capturarItem(nombre) {
  return document.querySelector(`#${nombre}, .${nombre}, [name='${nombre}']`);
}
//mostrar usuario en el nav
function showUserBody() {
  const infoUserEmail =
    localStorage.getItem("user_email") || sessionStorage.getItem("user_email");
  const infoUserName =
    localStorage.getItem("user_name") || sessionStorage.getItem("user_name");
  capturarItem("show-info-user-nav").innerHTML =
    `<span>${infoUserName}</span><br><span>${infoUserEmail}</span>`;
}
showUserBody();
//abrir modal de configuracion
capturarItem("btn-perfil-confi-nav").addEventListener("click", async () => {
  let contentConfig = `<div>
                        <h2>Configuración</h2>
                        <div>
                          <label for="changeNameUser">Cambiar usuario:</label>
                          <input type="text" id="changeNameUser">
                        </div>
                        <div>
                          <label for="changePassUser">Nueva contraseña:</label>
                          <input type="password" id="changePassUser" minlength="8">
                        </div>
                        <div>
                          <label for="PassUserConfig">Contraseña actual:</label>
                          <input type="password" id="PassUserConfig" minlength="8">
                        </div>
                        ${generarHtmlSelectorTema()}
                    </div>`;
  // conectar selector de color y modo oscuro apenas se abre el modal
  setTimeout(() => inicializarEventosSelectorTema(), 0);
  ///obtener datos del modal
  let btnSendChangeConfigClick = await mostrarConfirmacion(contentConfig);
  if (btnSendChangeConfigClick) {
    let newNameUser = capturarItem("changeNameUser").value.trim();
    let newPassUser = capturarItem("changePassUser").value.trim();
    let actualPassUser = capturarItem("PassUserConfig").value.trim();

    // si solo cambio el tema o modo oscuro, no pedir contrasena ni mostrar error
    if (newNameUser === "" && newPassUser === "" && actualPassUser === "") {
      return;
    }

    if (
      actualPassUser != "" &&
      (newNameUser != "" || (newPassUser != "" && newPassUser.length >= 8))
    ) {
      let statusChangeDataUser = await changeDataUser(
        newNameUser,
        newPassUser,
        actualPassUser,
      );
      if (statusChangeDataUser.success) {
        if (newNameUser != "") {
          localStorage.setItem("user_name", newNameUser) ||
            sessionStorage.setItem("user_name", "user_name", newNameUser);
        }
        mostrarMensaje("¡Datos actualizados Correctamente!");
        showUserBody();
      } else {
        if (statusChangeDataUser.error == "userFail") {
          mostrarMensaje("Contraseña Incorrecta");
        } else {
          mostrarMensaje("Error al actualizar: nombre de usuario ya existente");
        }
      }
    } else {
      mostrarMensaje("Faltan datos");
    }
  }
});
//navegacion dashboard
const btnHomeDashboard = capturarItem("btnHomeDashboard");
const btnFotosDashboard = capturarItem("btnFotosDashboard");
const btnVideosDashboard = capturarItem("btnVideosDashboard");
const btnDocumentosDashboard = capturarItem("btnDocumentosDashboard");
const btnFavoritosDashboard = capturarItem("btnFavoritosDashboard");
const btnPapeleraDashboard = capturarItem("btnPapeleraDashboard");

inicializarEventosFavoritos();

// Actualizar Favoritos al instante cuando se agrega o quita un corazon
window.addEventListener("mivault:favoritos-cambiados", () => {
  const secFav = capturarItem("sectionFavoritosDashboard");
  if (secFav && secFav.style.display === "block") {
    renderFavorites();
  }
});

//ocultar demas secciones y dejar visible home
function mostrarSeccion(nombreVer) {
  const secciones = document.querySelectorAll(".container-content-dashboard");
  secciones.forEach((seccion) => {
    seccion.style.display = "none";
    stopPollingHome();
  });
  const seccionVer = capturarItem(nombreVer);
  disableCheckboxes();
  seccionVer.style.display = "block";
  capturarItem("menu-mobile-dashboard").classList.remove(
    "menu-mobile-dashboard-open",
  );
}

//marcar opcion activa en el menu lateral
function marcarMenuActivo(itemId) {
  const items = document.querySelectorAll(".menu-options-navegation li");
  items.forEach((item) => item.classList.remove("active-nav-item"));
  const activo = capturarItem(itemId);
  if (activo) activo.classList.add("active-nav-item");
}

btnHomeDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionHomeDashboard");
  marcarMenuActivo("btnHomeDashboard");
  initPollingHome();
  console.log("home dashboard");
});

btnFotosDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionFotosDashboard");
  marcarMenuActivo("btnFotosDashboard");
  renderPhotos();
  console.log("fotos dashboard");
});

btnVideosDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionVideosDashboard");
  marcarMenuActivo("btnVideosDashboard");
  renderVideos();
  console.log("videos dashboard");
});

btnDocumentosDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionDocumentosDashboard");
  marcarMenuActivo("btnDocumentosDashboard");
  renderDocuments();
});

btnFavoritosDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionFavoritosDashboard");
  marcarMenuActivo("btnFavoritosDashboard");
  renderFavorites();
});

btnPapeleraDashboard.addEventListener("click", () => {
  mostrarSeccion("sectionPapeleraDashboard");
  marcarMenuActivo("btnPapeleraDashboard");
  renderPapelera();
  console.log("papelera");
});

// marcar home por defecto
marcarMenuActivo("btnHomeDashboard");

//inicializar vista dashboard
mostrarSeccion("sectionHomeDashboard");

//mostrar media del home
initPollingHome();
const btnOpenMenuMobile = capturarItem("btnOpenMenuMobile");
const menuMobile = capturarItem("menu-mobile-dashboard");

// Abrir menú mobile
btnOpenMenuMobile.addEventListener("click", (e) => {
  e.stopPropagation();
  menuMobile.classList.add("menu-mobile-dashboard-open");
});

// Evitar que clics dentro del menú lo cierren
menuMobile.addEventListener("click", (e) => {
  e.stopPropagation();
});

// Cerrar al hacer clic fuera del menú
window.addEventListener("click", (e) => {
  const clickFueraMenu = !menuMobile.contains(e.target);
  const clickEnBoton = btnOpenMenuMobile.contains(e.target);

  if (clickFueraMenu && !clickEnBoton) {
    menuMobile.classList.remove("menu-mobile-dashboard-open");
  }
});
//cargar media/////////////////////////////////////////////////////////////////////////////
//funcion de subir foto
const btnSubirFoto = capturarItem("btnUploadPhoto");
btnSubirFoto.addEventListener("click", () => {
  UploadFile("photo");
});

//funcion cargar videos
const btnSubirVideo = capturarItem("btnUploadVideo");
btnSubirVideo.addEventListener("click", () => {
  UploadFile("video");
});
//eliminar media ///////////////////////////////////////////////////////////////////////////////////////
//actualizar etiqueta y estado visual del boton eliminar segun seleccionados
function actualizarEstadoBtnEliminar(tipo) {
  const isFoto = tipo === "photo";
  const contenedor = capturarItem(
    isFoto ? "content-Fotos-dashboard" : "content-videos-dashboard",
  );
  const btnEliminar = document.getElementById(
    isFoto ? "btnEliminarFoto" : "btnEliminarVideo",
  );
  if (!contenedor || !btnEliminar) return;

  const label = btnEliminar.querySelector(".btn-delete-label");
  const seleccionados = contenedor.querySelectorAll(
    ".checkbox-delete-file:checked",
  ).length;

  if (seleccionados > 0) {
    if (label) label.textContent = `Eliminar (${seleccionados})`;
    btnEliminar.classList.add("btn-delete-has-selection");
  } else {
    if (label) label.textContent = "Eliminar";
    btnEliminar.classList.remove("btn-delete-has-selection");
  }
}

//restablecer modo eliminacion en fotos/videos y restauracion en papelera
function resetDeleteModeUI() {
  const contentFotos = capturarItem("content-Fotos-dashboard");
  const contentVideo = capturarItem("content-videos-dashboard");
  const contentDocs = capturarItem("contentDocuments");
  const contentTrash = capturarItem("contentTrash");
  const btnCancelDeleteFoto = capturarItem("btnCancelDeleteFoto");
  const btnCancelDeleteVideo = capturarItem("btnCancelDeleteVideo");
  const btnCancelDeleteDoc = capturarItem("btnCancelDeleteDoc");
  const btnCancelRestoreTrash = capturarItem("btnCancelRestoreTrash");
  const btnEliminarFoto = document.getElementById("btnEliminarFoto");
  const btnEliminarVideo = document.getElementById("btnEliminarVideo");
  const btnEliminarDoc = document.getElementById("btnEliminarDocumento");
  const btnRestaurarPapelera = document.getElementById("btnRestaurarPapelera");

  if (contentFotos)
    contentFotos.classList.remove("content-Fotos-dashboard-delete");
  if (contentVideo)
    contentVideo.classList.remove("content-videos-dashboard-delete");
  if (contentDocs)
    contentDocs.classList.remove("content-documents-dashboard-delete");
  if (contentTrash) contentTrash.classList.remove("content-trash-restore");
  if (btnCancelDeleteFoto) btnCancelDeleteFoto.style.display = "none";
  if (btnCancelDeleteVideo) btnCancelDeleteVideo.style.display = "none";
  if (btnCancelDeleteDoc) btnCancelDeleteDoc.style.display = "none";
  if (btnCancelRestoreTrash) btnCancelRestoreTrash.style.display = "none";
  if (btnEliminarFoto)
    btnEliminarFoto.classList.remove(
      "btn-delete-active",
      "btn-delete-has-selection",
    );
  if (btnEliminarVideo)
    btnEliminarVideo.classList.remove(
      "btn-delete-active",
      "btn-delete-has-selection",
    );
  if (btnEliminarDoc)
    btnEliminarDoc.classList.remove(
      "btn-delete-active",
      "btn-delete-has-selection",
    );
  if (btnRestaurarPapelera)
    btnRestaurarPapelera.classList.remove("btn-restore-active");
  actualizarEstadoBtnEliminar("photo");
  actualizarEstadoBtnEliminar("video");
  actualizarEstadoBtnEliminarDoc();
  actualizarEstadoBtnRestaurar();
}

//actualizar etiqueta del boton eliminar documentos
function actualizarEstadoBtnEliminarDoc() {
  const contenedor = capturarItem("contentDocuments");
  const btnEliminar = document.getElementById("btnEliminarDocumento");
  if (!contenedor || !btnEliminar) return;

  const label = btnEliminar.querySelector(".btn-delete-label");
  const seleccionados = contenedor.querySelectorAll(
    ".checkbox-delete-file:checked",
  ).length;

  if (seleccionados > 0) {
    if (label) label.textContent = `Eliminar (${seleccionados})`;
    btnEliminar.classList.add("btn-delete-has-selection");
  } else {
    if (label) label.textContent = "Eliminar";
    btnEliminar.classList.remove("btn-delete-has-selection");
  }
}

//actualizar etiqueta del boton restaurar en papelera segun seleccionados
function actualizarEstadoBtnRestaurar() {
  const contenedor = capturarItem("contentTrash");
  const btnRestaurar = document.getElementById("btnRestaurarPapelera");
  if (!contenedor || !btnRestaurar) return;

  const label = btnRestaurar.querySelector(".btn-restore-label");
  const seleccionados = contenedor.querySelectorAll(
    ".checkbox-delete-file:checked",
  ).length;

  if (seleccionados > 0) {
    if (label) label.textContent = `Restaurar (${seleccionados})`;
    btnRestaurar.classList.add("btn-restore-active");
  } else {
    if (label) label.textContent = "Restaurar";
    btnRestaurar.classList.remove("btn-restore-active");
  }
}

//funcion de eliminar foto
async function deleteFoto() {
  const seleccionadas = document.querySelectorAll(
    "#content-Fotos-dashboard .checkbox-delete-file:checked",
  );
  if (seleccionadas.length > 0) {
    const arrayDelPhotos = [];
    seleccionadas.forEach((chk) => {
      arrayDelPhotos.push(chk.id);
    });
    const confirm = await mostrarConfirmacion(
      "¿Esta seguro que desea enviar esas fotos a la papelera?",
    );
    if (confirm) {
      const statusDelete = await deleteFilesWithIds(arrayDelPhotos, "photo");
      if (statusDelete === true || statusDelete?.success) {
        mostrarMensaje(
          "¡" + seleccionadas.length + " Fotos enviados a la papelera!",
        );
        disableCheckboxes();
        await renderPhotos();
      } else {
        mostrarMensaje("error");
      }
      return;
    }
  }
}
//funcion eliminar videos
async function deleteVideo() {
  const seleccionadas = document.querySelectorAll(
    "#content-videos-dashboard .checkbox-delete-file:checked",
  );
  if (seleccionadas.length > 0) {
    const arrayDelVideos = [];
    seleccionadas.forEach((chk) => {
      arrayDelVideos.push(chk.id);
    });
    const confirm = await mostrarConfirmacion(
      "¿Esta seguro que desea enviar los videos a la papelera?",
    );
    if (confirm) {
      const statusDelete = await deleteFilesWithIds(arrayDelVideos, "video");
      if (statusDelete === true || statusDelete?.success) {
        mostrarMensaje(
          "¡" + seleccionadas.length + " Videos enviados a la papelera!",
        );
        disableCheckboxes();
        await renderVideos();
      } else {
        mostrarMensaje("error");
      }
      return;
    }
  }
}
//funcion restaurar archivos seleccionados desde papelera
async function restoreTrashSelection() {
  const seleccionadas = document.querySelectorAll(
    "#contentTrash .checkbox-delete-file:checked",
  );
  if (seleccionadas.length === 0) return;

  const items = [];
  seleccionadas.forEach((chk) => {
    items.push({ id: chk.id, type: chk.dataset.type });
  });

  const confirm = await mostrarConfirmacion(
    `¿Deseas restaurar ${items.length} archivo(s) a tu galería privada?`,
  );
  if (!confirm) return;

  const response = await fetchDataWithToken(
    "http://localhost:3000/api/files/trash/restore",
    "POST",
    { items },
  );

  if (response && response.success) {
    mostrarMensaje(
      `¡${response.restored || items.length} archivo(s) restaurado(s) correctamente!`,
    );
    disableCheckboxes();
    await renderPapelera();
  } else {
    mostrarMensaje("No se pudieron restaurar los archivos seleccionados.");
  }
}
//click en el boton de eliminar foto
document.getElementById("btnEliminarFoto").addEventListener("click", () => {
  //cambiar estilos de content fotos
  const contentFotos = capturarItem("content-Fotos-dashboard");
  const btnCancelDeleteFoto = capturarItem("btnCancelDeleteFoto");
  const btnEliminarFoto = document.getElementById("btnEliminarFoto");
  const checkboxes = contentFotos.querySelectorAll(".checkbox-delete-file");
  checkboxes.forEach((chk) => {
    chk.style.display = "inline-block";
    chk.disabled = false;
  });
  contentFotos.classList.add("content-Fotos-dashboard-delete");
  btnCancelDeleteFoto.style.display = "inline-flex";
  btnEliminarFoto.classList.add("btn-delete-active");
  actualizarEstadoBtnEliminar("photo");
  // Busca todos los seleccionados
  deleteFoto();
});
//click en el btn de eliminar video
document.getElementById("btnEliminarVideo").addEventListener("click", () => {
  //cambiar estilos de content videos
  const contentVideo = capturarItem("content-videos-dashboard");
  const btnCancelDeleteVideo = capturarItem("btnCancelDeleteVideo");
  const btnEliminarVideo = document.getElementById("btnEliminarVideo");
  const checkboxes = contentVideo.querySelectorAll(".checkbox-delete-file");
  checkboxes.forEach((chk) => {
    chk.style.display = "inline-block";
    chk.disabled = false;
  });
  contentVideo.classList.add("content-videos-dashboard-delete");
  btnCancelDeleteVideo.style.display = "inline-flex";
  btnEliminarVideo.classList.add("btn-delete-active");
  actualizarEstadoBtnEliminar("video");
  // Busca todos los seleccionados
  deleteVideo();
});
//click en el btn de restaurar desde papelera
document
  .getElementById("btnRestaurarPapelera")
  .addEventListener("click", () => {
    const contentTrash = capturarItem("contentTrash");
    const btnCancelRestoreTrash = capturarItem("btnCancelRestoreTrash");
    const checkboxes = contentTrash.querySelectorAll(".checkbox-delete-file");
    if (checkboxes.length === 0) return;

    checkboxes.forEach((chk) => {
      chk.style.display = "inline-block";
      chk.disabled = false;
    });
    contentTrash.classList.add("content-trash-restore");
    btnCancelRestoreTrash.style.display = "inline-flex";
    actualizarEstadoBtnRestaurar();
    restoreTrashSelection();
  });
//cancelar seleccion de restauracion en papelera
document
  .getElementById("btnCancelRestoreTrash")
  .addEventListener("click", () => {
    disableCheckboxes();
  });
//vaciar papelera por completo
document
  .getElementById("btnVaciarPapelera")
  .addEventListener("click", async () => {
    const confirm = await mostrarConfirmacion(
      "¿Estás seguro de que deseas vaciar la papelera por completo? Esta acción eliminará los archivos permanentemente y no se puede deshacer.",
    );
    if (!confirm) return;

    const response = await fetchDataWithToken(
      "http://localhost:3000/api/files/trash/empty",
      "POST",
    );

    if (response && response.success) {
      mostrarMensaje(response.message || "¡Papelera vaciada correctamente!");
      disableCheckboxes();
      await renderPapelera();
    } else {
      mostrarMensaje("Error al vaciar la papelera.");
    }
  });
//subir y eliminar documentos (solo frontend)
document.getElementById("btnUploadDocument").addEventListener("click", () => {
  abrirModalSubirDocumento();
});

document
  .getElementById("btnEliminarDocumento")
  .addEventListener("click", async () => {
    const contentDocs = capturarItem("contentDocuments");
    const btnCancelDeleteDoc = capturarItem("btnCancelDeleteDoc");
    const btnEliminarDoc = document.getElementById("btnEliminarDocumento");
    const checkboxes = contentDocs.querySelectorAll(".checkbox-delete-file");
    if (checkboxes.length === 0) return;

    checkboxes.forEach((chk) => {
      chk.style.display = "inline-block";
      chk.disabled = false;
    });
    contentDocs.classList.add("content-documents-dashboard-delete");
    btnCancelDeleteDoc.style.display = "inline-flex";
    btnEliminarDoc.classList.add("btn-delete-active");
    actualizarEstadoBtnEliminarDoc();

    const seleccionadas = contentDocs.querySelectorAll(
      ".checkbox-delete-file:checked",
    );
    if (seleccionadas.length > 0) {
      const ids = Array.from(seleccionadas).map((chk) => chk.dataset.docId);
      const confirm = await mostrarConfirmacion(
        `¿Eliminar ${ids.length} documento(s) de esta vista local?`,
      );
      if (confirm) {
        eliminarDocumentosPorIds(ids);
        disableCheckboxes();
        renderDocuments();
        mostrarMensaje(`¡${ids.length} documento(s) eliminado(s)!`);
      }
    }
  });

document.getElementById("btnCancelDeleteDoc").addEventListener("click", () => {
  disableCheckboxes();
});

//limpiar lista de favoritos
document
  .getElementById("btnLimpiarFavoritos")
  .addEventListener("click", async () => {
    const confirm = await mostrarConfirmacion(
      "¿Seguro que deseas vaciar tu lista de favoritos?",
    );
    if (confirm) {
      limpiarFavoritos();
      renderFavorites();
    }
  });

///seleccionar card a eliminar o restaurar
document.addEventListener("click", (e) => {
  if (e.target.closest(".btn-fav-toggle")) return;
  const card = e.target.closest(".card-file-dashboard");
  if (!card) return;
  const check = card.querySelector(".checkbox-delete-file");
  if (!check) return;
  console.log("Checkbox asociado:", check);
  if (check.disabled) {
    if (check.dataset.type == "image") {
      const loader = capturarItem("loaderImage" + check.id);
      if (loader) loader.style.display = "inline-block";
      mostrarCard(check.id, check.dataset.type);
    } else if (check.dataset.type == "video") {
      const loader = capturarItem("loaderVideo" + check.id);
      if (loader) loader.style.display = "inline-block";
      mostrarCard(check.id, check.dataset.type);
    } else if (check.dataset.type == "document" && card.dataset.docId) {
      abrirDocumentoLocal(card.dataset.docId);
    }
  } else {
    if (e.target.closest("a")) {
      e.preventDefault();
    }
    if (e.target !== check) {
      check.checked = !check.checked; //  alterna el checkbox
    }
    if (card.closest("#content-Fotos-dashboard")) {
      actualizarEstadoBtnEliminar("photo");
    } else if (card.closest("#content-videos-dashboard")) {
      actualizarEstadoBtnEliminar("video");
    } else if (card.closest("#contentDocuments")) {
      actualizarEstadoBtnEliminarDoc();
    } else if (card.closest("#contentTrash")) {
      actualizarEstadoBtnRestaurar();
    }
    return;
  }
});
//cancelar eliminacion

//desactivar los checkbox
function disableCheckboxes() {
  const checkboxes = document.querySelectorAll(".checkbox-delete-file");
  checkboxes.forEach((chk) => {
    chk.style.display = "none";
    chk.checked = false;
    chk.disabled = true;
  });
  resetDeleteModeUI();
}
//cancelar la eliminacion desde btn fotos
document
  .getElementById("btnCancelDeleteFoto")
  .addEventListener("click", async () => {
    disableCheckboxes();
  });
document.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});
//cancelar la eliminacion desde btn videos
document
  .getElementById("btnCancelDeleteVideo")
  .addEventListener("click", async () => {
    disableCheckboxes();
  });
document.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});

//funcion para cargar una busqueda de archivos en el dashboard (boton o Enter)
function ejecutarBusqueda() {
  const inputSearch = capturarItem("inputSearchDashboard");
  if (inputSearch != null && inputSearch.value.trim() != "") {
    const pageSearch = 1; // Reiniciar la página de búsqueda al iniciar una nueva búsqueda
    mostrarSeccion("sectionSearchDashboard");
    document
      .querySelectorAll(".menu-options-navegation li")
      .forEach((item) => item.classList.remove("active-nav-item"));
    const query = inputSearch.value.trim();
    renderSearch(query, pageSearch);
  }
}

capturarItem("btnSearchDashboard").addEventListener("click", (e) => {
  e.preventDefault();
  ejecutarBusqueda();
});

capturarItem("inputSearchDashboard").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    ejecutarBusqueda();
  }
});
