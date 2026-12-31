// Gestion de favoritos en el frontend (localStorage)
const KEY_FAVORITOS = "mivault_favoritos";

function leerFavoritos() {
  try {
    const raw = localStorage.getItem(KEY_FAVORITOS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarFavoritos(lista) {
  try {
    localStorage.setItem(KEY_FAVORITOS, JSON.stringify(lista));
  } catch (err) {
    console.error("No se pudieron guardar favoritos:", err);
  }
  window.dispatchEvent(new CustomEvent("mivault:favoritos-cambiados"));
}

function normalizarTipo(type = "") {
  const t = String(type).toLowerCase();
  if (t === "photo" || t === "image") return "image";
  if (t === "video") return "video";
  if (t === "document" || t === "doc") return "document";
  return t;
}

export function obtenerFavoritos() {
  return leerFavoritos();
}

export function esFavorito(id, type) {
  const tipo = normalizarTipo(type);
  const idStr = String(id);
  return leerFavoritos().some(
    (item) => String(item.id) === idStr && normalizarTipo(item.type) === tipo,
  );
}

export function alternarFavorito(item) {
  if (!item || item.id === undefined || item.id === null) return false;
  const tipo = normalizarTipo(item.type);
  const idStr = String(item.id);
  const lista = leerFavoritos();
  const index = lista.findIndex(
    (f) => String(f.id) === idStr && normalizarTipo(f.type) === tipo,
  );

  if (index >= 0) {
    lista.splice(index, 1);
    guardarFavoritos(lista);
    mostrarToast("Eliminado de favoritos");
    return false;
  }

  lista.unshift({
    id: idStr,
    type: tipo,
    title: item.title || "Archivo",
    thumb: item.thumb || "",
    owner: item.owner || "",
    date: item.date || "",
    path: item.path || "",
    savedAt: Date.now(),
  });
  guardarFavoritos(lista);
  mostrarToast("Guardado en favoritos");
  return true;
}

export function limpiarFavoritos() {
  guardarFavoritos([]);
  mostrarToast("Favoritos vaciados");
}

function escaparAttr(texto = "") {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function crearBotonFavorito(item, extraClass = "") {
  const activo = esFavorito(item.id, item.type);
  const payload = JSON.stringify({
    id: String(item.id),
    type: normalizarTipo(item.type),
    title: item.title || "Archivo",
    thumb: item.thumb || "",
    owner: item.owner || "",
    date: item.date || "",
    path: item.path || "",
  });

  return `
    <button
      type="button"
      class="btn-fav-toggle ${activo ? "is-fav" : ""} ${extraClass}"
      data-fav-item="${escaparAttr(payload)}"
      aria-label="${activo ? "Quitar de favoritos" : "Agregar a favoritos"}"
      title="${activo ? "Quitar de favoritos" : "Agregar a favoritos"}"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="${activo ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    </button>
  `;
}

// Notificacion toast sutil para acciones rapidas
export function mostrarToast(mensaje) {
  let container = document.getElementById("mivault-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "mivault-toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast-item";
  toast.textContent = mensaje;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 260);
  }, 2100);
}

// Delegacion global para cualquier boton de favorito en toda la app
export function inicializarEventosFavoritos() {
  if (window.__mivaultFavListenerReady) return;
  window.__mivaultFavListenerReady = true;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-fav-toggle");
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    try {
      const data = JSON.parse(btn.getAttribute("data-fav-item") || "{}");
      const ahoraEsFav = alternarFavorito(data);

      // Sincronizar todos los botones del mismo archivo visibles en pantalla
      const allBtns = document.querySelectorAll(".btn-fav-toggle");
      allBtns.forEach((otherBtn) => {
        try {
          const other = JSON.parse(otherBtn.getAttribute("data-fav-item") || "{}");
          if (
            String(other.id) === String(data.id) &&
            normalizarTipo(other.type) === normalizarTipo(data.type)
          ) {
            otherBtn.classList.toggle("is-fav", ahoraEsFav);
            otherBtn.setAttribute(
              "aria-label",
              ahoraEsFav ? "Quitar de favoritos" : "Agregar a favoritos",
            );
            otherBtn.setAttribute(
              "title",
              ahoraEsFav ? "Quitar de favoritos" : "Agregar a favoritos",
            );
            const svg = otherBtn.querySelector("svg");
            if (svg) svg.setAttribute("fill", ahoraEsFav ? "currentColor" : "none");
          }
        } catch {
          // ignorar botones con JSON invalido
        }
      });

      // Animacion pop al tocar
      btn.classList.remove("fav-pop");
      void btn.offsetWidth;
      btn.classList.add("fav-pop");
    } catch (err) {
      console.error("Error al alternar favorito:", err);
    }
  });
}
