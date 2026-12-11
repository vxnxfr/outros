import { marca } from '../data/marca.js';
import { $, esc, logoSvg, menosMovimento } from '../dom.js';

export function montarManifesto(raiz) {
  const partes = marca.loja.manifesto
    .map((p) => {
      if (typeof p === 'string') {
        return [...p]
          .map(ch => (ch === ' ' ? ' ' : `<span class="m-letra">${esc(ch)}</span>`))
          .join('');
      }
      if (p.logo) return `<span class="m-logo">${logoSvg(marca.logo)}</span>`;
      if (p.sublinhado) {
        return `<span class="m-sub">${[...p.sublinhado]
          .map(ch => (ch === ' ' ? ' ' : `<span class="m-letra">${esc(ch)}</span>`))
          .join('')}</span>`;
      }
      return '';
    })
    .join('');

  raiz.innerHTML = `
    <div class="manifesto-palco">
      <p class="manifesto-rotulo">(00) — Manifesto ESTRATO</p>
      <p class="manifesto-texto" data-texto>${partes}</p>
    </div>`;

  const letras = Array.from(raiz.querySelectorAll('.m-letra'));
  if (!letras.length) return;

  if (menosMovimento()) {
    letras.forEach(l => l.classList.add('acesa'));
    return;
  }

  const atualizar = () => {
    const r = raiz.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight);
    const prog = Math.max(0, Math.min(1, -r.top / total));
    const limite = Math.floor(prog * letras.length * 1.15);
    letras.forEach((el, idx) => {
      el.classList.toggle('acesa', idx <= limite);
    });
  };

  window.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('estrato-scroll', atualizar, { passive: true });
  atualizar();
}
