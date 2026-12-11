import { marca } from '../data/marca.js';
import { looks } from '../data/looks.js';
import { $, esc, SETA_ESQ, SETA_DIR, PLAY, PAUSA } from '../dom.js';
import { assinar, ler, andar, irPara } from '../estado.js';

export function montarTrilho(raiz, { autoplayCtrl }) {
  raiz.innerHTML = `
    <button class="trilho-seta icone-redondo" type="button" data-anterior aria-label="${esc(marca.trilho.anterior)}">${SETA_ESQ}</button>
    <div class="trilho-segs" role="tablist" aria-label="Looks do provador">
      ${looks
        .map(
          (l, i) => `
        <button class="trilho-seg" type="button" role="tab" data-ir="${i}" aria-label="${esc(l.nome)}">
          <span class="trilho-barra"><i></i></span>
          <span class="trilho-nome">${esc(l.nome)}</span>
        </button>`,
        )
        .join('')}
    </div>
    <button class="trilho-seta icone-redondo" type="button" data-proximo aria-label="${esc(marca.trilho.proximo)}">${SETA_DIR}</button>
    <button class="trilho-play icone-redondo" type="button" data-play aria-label="${esc(marca.trilho.pausar)}">${PAUSA}</button>`;

  const segs = Array.from(raiz.querySelectorAll('[data-ir]'));
  const playBtn = $('[data-play]', raiz);

  assinar((s) => {
    segs.forEach((b, i) => {
      const ativo = i === s.centro;
      b.classList.toggle('is-ativo', ativo);
      b.classList.toggle('is-visitado', i < s.centro);
      b.setAttribute('aria-selected', String(ativo));
    });
    playBtn.innerHTML = s.autoplay ? PAUSA : PLAY;
    playBtn.setAttribute('aria-label', s.autoplay ? marca.trilho.pausar : marca.trilho.tocar);
  });

  raiz.addEventListener('click', (e) => {
    if (e.target.closest('[data-anterior]')) {
      autoplayCtrl?.pausar();
      andar(-1);
    } else if (e.target.closest('[data-proximo]')) {
      autoplayCtrl?.pausar();
      andar(1);
    } else if (e.target.closest('[data-play]')) {
      autoplayCtrl?.alternar();
    } else {
      const seg = e.target.closest('[data-ir]');
      if (seg) {
        autoplayCtrl?.pausar();
        irPara(Number(seg.dataset.ir));
      }
    }
  });
}
