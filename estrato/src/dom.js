export const $ = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

export const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const ehCelular = () => matchMedia('(max-width: 899px)').matches;
export const ehToque = () => matchMedia('(hover: none), (pointer: coarse)').matches;
export const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const logoSvg = (logo) =>
  `<svg class="marca-svg" viewBox="${logo.viewBox}" fill="currentColor" aria-hidden="true"><path d="${logo.d}"/></svg>`;

const icone = (d, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const MAIS = icone('<path d="M12 5v14M5 12h14"/>');
export const MENOS = icone('<path d="M5 12h14"/>');
export const CHECK = icone('<path d="M5 13l4 4L19 7"/>');
export const X = icone('<path d="M18 6L6 18M6 6l12 12"/>');
export const SETA_ESQ = icone('<path d="M15 18l-6-6 6-6"/>');
export const SETA_DIR = icone('<path d="M9 18l6-6-6-6"/>');
export const SETA_CIMA = icone('<path d="M18 15l-6-6-6 6"/>');
export const PLAY = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
export const PAUSA = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>';
export const SACOLA = icone('<path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>');
export const VIRAR = icone('<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>');
