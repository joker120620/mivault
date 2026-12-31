export function mostrarPerfilUsuario(user) {
  if (!user) return;

  const modal = document.getElementById("modalCard");
  const contenido = document.getElementById("modalCardContent");
  if (!modal || !contenido) return;

  const nombre = user.name_user || "Usuario";
  const correo = user.email_user || "Sin correo disponible";
  const idUser = user.id_user ?? "";

  contenido.innerHTML = `
    <div class="user-profile-modal">
      <div class="user-profile-banner"></div>

      <div class="user-profile-avatar-wrap">
        <img src="./assets/userDefault.png" alt="Avatar de usuario" class="user-profile-avatar">
      </div>

      <div class="user-profile-body">
        <h2 class="user-profile-name" id="perfilModalNombre"></h2>
        <span class="user-profile-badge">Usuario #${idUser}</span>

        <div class="user-profile-details">
          <div class="user-profile-detail-row">
            <div class="user-profile-detail-icon" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 -960 960 960" fill="currentColor">
                <path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"/>
              </svg>
            </div>
            <div class="user-profile-detail-text">
              <span class="user-profile-detail-label">Correo electrónico</span>
              <span class="user-profile-detail-value" id="perfilModalCorreo"></span>
            </div>
            <button type="button" class="btn-copy-email" id="btnCopiarCorreoPerfil" title="Copiar correo">
              Copiar
            </button>
          </div>
        </div>

        <button type="button" id="cerrarPerfilBtn" class="btn-close user-profile-close-btn">Cerrar</button>
      </div>
    </div>
  `;

  // Usar textContent para evitar inyección HTML
  const elNombre = document.getElementById("perfilModalNombre");
  const elCorreo = document.getElementById("perfilModalCorreo");
  if (elNombre) elNombre.textContent = nombre;
  if (elCorreo) elCorreo.textContent = correo;

  modal.style.display = "block";

  const onKeyDown = (e) => {
    if (e.key === "Escape") closeModal();
  };

  const closeModal = () => {
    modal.style.display = "none";
    contenido.innerHTML = "";
    document.removeEventListener("keydown", onKeyDown);
  };

  document.getElementById("cerrarPerfilBtn").onclick = closeModal;
  document.getElementById("modalCardCerrar").onclick = closeModal;
  document.addEventListener("keydown", onKeyDown);

  window.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  const btnCopiar = document.getElementById("btnCopiarCorreoPerfil");
  if (btnCopiar && user.email_user) {
    btnCopiar.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(user.email_user);
        } else {
          const temp = document.createElement("textarea");
          temp.value = user.email_user;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        btnCopiar.textContent = "¡Copiado!";
        btnCopiar.classList.add("is-copied");
        setTimeout(() => {
          btnCopiar.textContent = "Copiar";
          btnCopiar.classList.remove("is-copied");
        }, 1800);
      } catch (err) {
        console.error("No se pudo copiar el correo:", err);
      }
    });
  } else if (btnCopiar) {
    btnCopiar.style.display = "none";
  }
}
