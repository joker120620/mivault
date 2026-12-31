// Icono SVG de caja vacia que se adapta automaticamente al tema y modo oscuro
export const EMPTY_BOX_ICON = `
<svg class="empty-box-icon" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle class="empty-box-halo" cx="60" cy="62" r="46" />
  <!-- Flaps traseros / interior -->
  <path class="empty-box-inner" d="M28 48L60 34L92 48L60 62L28 48Z" stroke-width="2.5" stroke-linejoin="round" />
  <!-- Cuerpo principal -->
  <path class="empty-box-side-left" d="M28 48L60 62V94L28 80V48Z" stroke-width="2.5" stroke-linejoin="round" />
  <path class="empty-box-side-right" d="M92 48L60 62V94L92 80V48Z" stroke-width="2.5" stroke-linejoin="round" />
  <!-- Solapas abiertas hacia afuera -->
  <path class="empty-box-flap" d="M28 48L14 56L46 70L60 62L28 48Z" stroke-width="2.5" stroke-linejoin="round" />
  <path class="empty-box-flap" d="M92 48L106 56L74 70L60 62L92 48Z" stroke-width="2.5" stroke-linejoin="round" />
  <!-- Solapas traseras -->
  <path class="empty-box-flap-back" d="M28 48L36 33L60 22L60 34L28 48Z" stroke-width="2.5" stroke-linejoin="round" />
  <path class="empty-box-flap-back" d="M92 48L84 33L60 22L60 34L92 48Z" stroke-width="2.5" stroke-linejoin="round" />
  <!-- Detalles flotantes -->
  <path class="empty-box-accent" d="M52 14L50 18M68 14L70 18M60 11V16" stroke-width="2.5" stroke-linecap="round" />
</svg>
`;
