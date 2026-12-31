import { EMPTY_BOX_ICON } from "../utils/emptyBoxIcon.js";
import { crearBotonFavorito, mostrarToast } from "../utils/favoritesManager.js";

// Almacenamiento local (solo frontend mientras se conecta el backend de documentos)
const KEY_DOCS_LOCAL = "mivault_docs_frontend";
const blobUrlsSession = new Map();
let activeDocFilter = "all";

function leerDocs() {
  try {
    const raw = localStorage.getItem(KEY_DOCS_LOCAL);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function guardarDocs(lista) {
  try {
    localStorage.setItem(KEY_DOCS_LOCAL, JSON.stringify(lista));
  } catch (err) {
    console.error("No se pudieron guardar documentos locales:", err);
  }
}

function escapeHtml(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatearTamano(bytes = 0) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function detectarCategoria(nombre = "") {
  const ext = (nombre.split(".").pop() || "").toLowerCase();
  if (ext === "pdf") return { cat: "pdf", label: "PDF" };
  if (["doc", "docx", "odt", "rtf"].includes(ext)) return { cat: "word", label: ext.toUpperCase() };
  if (["xls", "xlsx", "csv", "ods"].includes(ext)) return { cat: "sheet", label: ext.toUpperCase() };
  if (["txt", "md", "json"].includes(ext)) return { cat: "text", label: ext.toUpperCase() };
  return { cat: "other", label: ext ? ext.toUpperCase().slice(0, 5) : "DOC" };
}

export function renderDocuments() {
  const seccionDocs = document.getElementById("contentDocuments");
  const filterBar = document.getElementById("docsFilterBar");
  const btnEliminar = document.getElementById("btnEliminarDocumento");
  if (!seccionDocs) return;

  const docs = leerDocs();
  if (btnEliminar) btnEliminar.disabled = docs.length === 0;

  const counts = {
    all: docs.length,
    pdf: docs.filter((d) => d.category === "pdf").length,
    word: docs.filter((d) => d.category === "word").length,
    sheet: docs.filter((d) => d.category === "sheet").length,
    text: docs.filter((d) => d.category === "text" || d.category === "other").length,
  };

  if (filterBar) {
    const filtros = [
      { id: "all", label: "Todos", count: counts.all },
      { id: "pdf", label: "PDF", count: counts.pdf },
      { id: "word", label: "Word", count: counts.word },
      { id: "sheet", label: "Hojas", count: counts.sheet },
      { id: "text", label: "Texto / Otros", count: counts.text },
    ];

    filterBar.innerHTML = filtros
      .map(
        (f) => `
      <button type="button" class="btn-tab-search ${activeDocFilter === f.id ? "is-active" : ""}" data-doc-filter="${f.id}">
        <span>${f.label}</span>
        <span class="tab-count">${f.count}</span>
      </button>
    `,
      )
      .join("");

    filterBar.querySelectorAll("[data-doc-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDocFilter = btn.getAttribute("data-doc-filter");
        renderDocuments();
      });
    });
  }

  const filtrados =
    activeDocFilter === "all"
      ? docs
      : activeDocFilter === "text"
        ? docs.filter((d) => d.category === "text" || d.category === "other")
        : docs.filter((d) => d.category === activeDocFilter);

  seccionDocs.innerHTML = "";

  if (filtrados.length === 0) {
    seccionDocs.style.display = "flex";
    seccionDocs.innerHTML = `
      <div class="card-file-empty">
        ${EMPTY_BOX_ICON}
        <p class="title-file-dashboard">${docs.length === 0 ? "Aún no tienes documentos" : "No hay documentos en este filtro"}</p>
        <p class="info-file-dashboard">${docs.length === 0 ? "Agrega un PDF, Word, hoja de cálculo o archivo de texto para verlo aquí." : "Prueba seleccionando otra categoría."}</p>
      </div>
    `;
    return;
  }

  seccionDocs.style.display = "grid";

  filtrados.forEach((doc, index) => {
    const esPublico = doc.privacy !== "private";
    const privacyBadge = esPublico
      ? `<span class="media-privacy-badge is-public" title="Documento público">
           <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" fill="currentColor"><path d="M602.83-377.17q50.5-50.5 50.5-122.83t-50.5-122.83q-50.5-50.5-122.83-50.5t-122.83 50.5q-50.5 50.5-50.5 122.83t50.5 122.83q50.5 50.5 122.83 50.5t122.83-50.5ZM401.5-421.5q-32.17-32.17-32.17-78.5t32.17-78.5q32.17-32.17 78.5-32.17t78.5 32.17q32.17 32.17 32.17 78.5t-32.17 78.5q-32.17 32.17-78.5 32.17t-78.5-32.17Zm-186.17 139Q96.67-365 40-500q56.67-135 175.33-217.5Q334-800 480-800t264.67 82.5Q863.33-635 920-500q-56.67 135-175.33 217.5Q626-200 480-200t-264.67-82.5Z"/></svg>
           <span>Público</span>
         </span>`
      : `<span class="media-privacy-badge is-private" title="Documento privado">
           <svg xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" fill="currentColor"><path d="m644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56Z"/></svg>
           <span>Privado</span>
         </span>`;

    const safeName = escapeHtml(doc.name);
    const favBtn = crearBotonFavorito(
      {
        id: doc.id,
        type: "document",
        title: doc.name,
        owner: doc.owner || "Tú",
        date: doc.createdAt,
        path: blobUrlsSession.get(doc.id) || "",
      },
      "fav-on-card",
    );

    const card = document.createElement("div");
    card.classList.add("card-file-dashboard", "media-card", "doc-card");
    card.style.animationDelay = `${Math.min(index * 40, 280)}ms`;
    card.dataset.docId = doc.id;

    card.innerHTML = `
      <div class="media-card-thumb doc-card-thumb doc-cat-${doc.category}">
        <input disabled type="checkbox" class="checkbox-delete-file" id="doc-${doc.id}" data-doc-id="${doc.id}" data-type="document">
        ${privacyBadge}
        ${favBtn}
        <div class="doc-file-preview">
          <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="8" y1="13" x2="16" y2="13"/>
            <line x1="8" y1="17" x2="13" y2="17"/>
          </svg>
          <span class="doc-ext-pill">${escapeHtml(doc.extLabel)}</span>
        </div>
      </div>
      <div class="media-card-info">
        <p class="title-file-dashboard" title="${safeName}">${safeName}</p>
        <p class="info-file-dashboard">${escapeHtml(doc.sizeLabel)} · ${new Date(doc.createdAt).toLocaleDateString()}</p>
      </div>
    `;

    seccionDocs.appendChild(card);
  });
}

// Modal solo frontend para agregar documentos locales de prueba / vista previa
export function abrirModalSubirDocumento() {
  const modal = document.getElementById("modalCard");
  const contenido = document.getElementById("modalCardContent");
  if (!modal || !contenido) return;

  contenido.innerHTML = `
    <h2>Subir Documento</h2>
    <div class="upload-area">
      <input type="file" id="docFileInput" hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.md,.odt,.rtf">
      <button type="button" id="selectDocBtn" class="btn-subir">Seleccionar Documento</button>
      <span id="docFileName" class="file-name">Ningún archivo seleccionado</span>
      <input type="text" id="newDocName" placeholder="Nuevo nombre (opcional)" class="rename-input">
      <label class="privacidad-label">Privacidad:</label>
      <select id="docPrivacy" class="privacy-select">
        <option value="private">Privado</option>
        <option value="public">Público</option>
      </select>
      <p class="doc-local-note">Modo vista previa local: se guarda en este navegador hasta conectar el servidor.</p>
      <button type="button" id="confirmDocUploadBtn" class="btn-upload">Agregar Documento</button>
    </div>
    <button type="button" id="cerrarDocModalBtn" class="btn-close">Cerrar</button>
  `;

  modal.style.display = "block";

  const closeModal = () => {
    modal.style.display = "none";
    contenido.innerHTML = "";
  };

  document.getElementById("cerrarDocModalBtn").onclick = closeModal;
  document.getElementById("modalCardCerrar").onclick = closeModal;
  window.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  const fileInput = document.getElementById("docFileInput");
  const fileNameLabel = document.getElementById("docFileName");
  document.getElementById("selectDocBtn").addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", () => {
    fileNameLabel.textContent =
      fileInput.files.length > 0 ? fileInput.files[0].name : "Ningún archivo seleccionado";
  });

  document.getElementById("confirmDocUploadBtn").addEventListener("click", () => {
    const file = fileInput.files[0];
    if (!file) {
      mostrarToast("Selecciona un documento primero");
      return;
    }

    const customName = document.getElementById("newDocName").value.trim();
    const ext = file.name.includes(".") ? file.name.split(".").pop() : "";
    const finalName = customName
      ? (ext && !customName.endsWith(`.${ext}`) ? `${customName}.${ext}` : customName)
      : file.name;

    const { cat, label } = detectarCategoria(finalName);
    const id = String(Date.now());
    const blobUrl = URL.createObjectURL(file);
    blobUrlsSession.set(id, blobUrl);

    const lista = leerDocs();
    lista.unshift({
      id,
      name: finalName,
      category: cat,
      extLabel: label,
      sizeLabel: formatearTamano(file.size),
      privacy: document.getElementById("docPrivacy").value,
      owner: localStorage.getItem("user_name") || sessionStorage.getItem("user_name") || "Tú",
      createdAt: new Date().toISOString(),
    });
    guardarDocs(lista);

    closeModal();
    activeDocFilter = "all";
    renderDocuments();
    mostrarToast("Documento agregado");
  });
}

export function eliminarDocumentosPorIds(ids = []) {
  const set = new Set(ids.map(String));
  const lista = leerDocs().filter((d) => !set.has(String(d.id)));
  ids.forEach((id) => {
    const url = blobUrlsSession.get(String(id));
    if (url) {
      URL.revokeObjectURL(url);
      blobUrlsSession.delete(String(id));
    }
  });
  guardarDocs(lista);
}

export function abrirDocumentoLocal(docId) {
  const url = blobUrlsSession.get(String(docId));
  if (url) {
    window.open(url, "_blank", "noopener");
  } else {
    mostrarToast("Vista previa disponible durante la sesión de subida");
  }
}
