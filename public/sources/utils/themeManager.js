// manejo de temas de color y modo oscuro
const PALETAS_COLOR = {
  morado: {
    nombre: "Morado",
    color: "#6d28d9",
    hover: "#4c1d95",
    oscuro: "#3b0764",
    claro: "#e2d6f6",
    fondo: "#faf7ff",
    pagina: "#f8f5fc",
    sombra: "rgba(109, 40, 217, 0.15)"
  },
  azul: {
    nombre: "Azul",
    color: "#2563eb",
    hover: "#1d4ed8",
    oscuro: "#1e3a8a",
    claro: "#dbeafe",
    fondo: "#f0f7ff",
    pagina: "#f4f8fd",
    sombra: "rgba(37, 99, 235, 0.15)"
  },
  verde: {
    nombre: "Verde",
    color: "#059669",
    hover: "#047857",
    oscuro: "#064e3b",
    claro: "#d1fae5",
    fondo: "#f0fdf9",
    pagina: "#f3faf7",
    sombra: "rgba(5, 150, 105, 0.15)"
  },
  rosa: {
    nombre: "Rosa",
    color: "#db2777",
    hover: "#be185d",
    oscuro: "#831843",
    claro: "#fce7f3",
    fondo: "#fff5f9",
    pagina: "#fcf4f8",
    sombra: "rgba(219, 39, 119, 0.15)"
  },
  naranja: {
    nombre: "Naranja",
    color: "#ea580c",
    hover: "#c2410c",
    oscuro: "#7c2d12",
    claro: "#ffedd5",
    fondo: "#fff7ed",
    pagina: "#fdf6f0",
    sombra: "rgba(234, 88, 12, 0.15)"
  },
  turquesa: {
    nombre: "Turquesa",
    color: "#0891b2",
    hover: "#0e7490",
    oscuro: "#164e63",
    claro: "#cffafe",
    fondo: "#f0fdff",
    pagina: "#f2fafb",
    sombra: "rgba(8, 145, 178, 0.15)"
  }
};

// claves para guardar en localStorage
const KEY_COLOR = "mivault_color_tema";
const KEY_MODO = "mivault_modo_tema";

// aplicar la paleta y el modo al root
export function aplicarTema(nombreColor = null, modo = null) {
  const root = document.documentElement;
  const colorActual = nombreColor || localStorage.getItem(KEY_COLOR) || "morado";
  const modoActual = modo || localStorage.getItem(KEY_MODO) || "light";
  const paleta = PALETAS_COLOR[colorActual] || PALETAS_COLOR.morado;

  root.style.setProperty("--morado", paleta.color);
  root.style.setProperty("--morado-hover", paleta.hover);

  if (modoActual === "dark") {
    root.setAttribute("data-theme", "dark");
    root.style.setProperty("--morado-oscuro", "#b8b2c4");
    root.style.setProperty("--morado-claro", "#3a3450");
    root.style.setProperty("--morado-fondo", "#2d283f");
    root.style.setProperty("--fondo-pagina", "#1b1826");
    root.style.setProperty("--blanco", "#242033");
    root.style.setProperty("--sombra", "rgba(0, 0, 0, 0.25)");
  } else {
    root.removeAttribute("data-theme");
    root.style.setProperty("--morado-oscuro", paleta.oscuro);
    root.style.setProperty("--morado-claro", paleta.claro);
    root.style.setProperty("--morado-fondo", paleta.fondo);
    root.style.setProperty("--fondo-pagina", paleta.pagina);
    root.style.setProperty("--blanco", "#ffffff");
    root.style.setProperty("--sombra", paleta.sombra);
  }

  // actualizar meta theme-color para ambos esquemas acorde al tema elegido
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
  const colorBarra = modoActual === "dark" ? "#1b1826" : paleta.color;
  ["light", "dark"].forEach((esquema) => {
    const metaTheme = document.createElement("meta");
    metaTheme.setAttribute("name", "theme-color");
    metaTheme.setAttribute("media", `(prefers-color-scheme: ${esquema})`);
    metaTheme.setAttribute("content", colorBarra);
    document.head.appendChild(metaTheme);
  });

  localStorage.setItem(KEY_COLOR, colorActual);
  localStorage.setItem(KEY_MODO, modoActual);
}

// alternar entre modo claro y oscuro
export function cambiarModoTema() {
  const modoActual = localStorage.getItem(KEY_MODO) || "light";
  const nuevoModo = modoActual === "dark" ? "light" : "dark";
  aplicarTema(null, nuevoModo);
  return nuevoModo;
}

// obtener configuracion actual
export function obtenerTemaActual() {
  return {
    color: localStorage.getItem(KEY_COLOR) || "morado",
    modo: localStorage.getItem(KEY_MODO) || "light",
    paletas: PALETAS_COLOR
  };
}

// generar los botones de colores para el modal de configuracion
export function generarHtmlSelectorTema() {
  const { color, modo, paletas } = obtenerTemaActual();
  const botones = Object.entries(paletas)
    .map(([key, item]) => {
      const activo = key === color ? "tema-color-activo" : "";
      return `<button type="button" class="btn-tema-color ${activo}" data-color="${key}" title="${item.nombre}" style="background:${item.color};"></button>`;
    })
    .join("");

  return `
    <div class="seccion-tema-config">
      <label class="titulo-tema-config">Color de la interfaz</label>
      <div class="lista-temas-color">${botones}</div>
      <div class="fila-modo-oscuro">
        <label for="switchModoOscuro">Modo oscuro</label>
        <input type="checkbox" id="switchModoOscuro" ${modo === "dark" ? "checked" : ""}>
      </div>
    </div>
  `;
}

// conectar eventos dentro del modal de configuracion
export function inicializarEventosSelectorTema() {
  const botones = document.querySelectorAll(".btn-tema-color");
  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      const color = btn.dataset.color;
      aplicarTema(color, null);
      botones.forEach((b) => b.classList.remove("tema-color-activo"));
      btn.classList.add("tema-color-activo");
    });
  });

  const switchModo = document.getElementById("switchModoOscuro");
  if (switchModo) {
    switchModo.addEventListener("change", () => {
      aplicarTema(null, switchModo.checked ? "dark" : "light");
    });
  }
}

// aplicar tema guardado apenas carga el modulo
aplicarTema();
