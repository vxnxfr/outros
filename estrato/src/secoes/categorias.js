import { marca } from '../data/marca.js';
import { categorias, contagem, peca } from '../data/loja.js';
import { $, $$, esc } from '../dom.js';
import { assinar, mudar } from '../estado.js';
import { rolarPara } from '../motion/lenis.js';

export function montarCategorias(raiz) {
  const txt = marca.loja.categorias;

  raiz.innerHTML = `
    <div class="cat-topo" data-revela>
      <p class="secao-rotulo">${esc(txt.rotulo)}</p>
      <p class="cat-frase">${esc(txt.frase)}</p>
    </div>
    <div class="cat-palco">
      <div class="cat-faixa" data-faixa aria-hidden="true">
        <div class="cat-foto cat-foto--esq"><img data-foto-esq alt="" /></div>
        <div class="cat-foto cat-foto--dir"><img data-foto-dir alt="" /></div>
      </div>
      <ul class="cat-lista" role="listbox" aria-label="${esc(txt.lista)}">
        ${categorias
          .map(
            c => `
          <li class="cat-item">
            <button class="cat-btn" type="button" data-cat="${c.id}">
              <span class="cat-nome">${esc(c.rotulo)}</span>
              <sup class="cat-num">${String(contagem(c.id)).padStart(2, '0')}</sup>
            </button>
          </li>`,
          )
          .join('')}
      </ul>
    </div>`;

  const faixa = $('[data-faixa]', raiz);
  const fotoEsq = $('[data-foto-esq]', raiz);
  const fotoDir = $('[data-foto-dir]', raiz);
  const btns = $$('[data-cat]', raiz);

  function posicionarFaixa(id) {
    const cat = categorias.find(c => c.id === id) || categorias[0];
    const btn = btns.find(b => b.dataset.cat === cat.id);
    if (!btn) return;
    btns.forEach(b => b.classList.toggle('is-ativo', b === btn));
    const li = btn.closest('.cat-item');
    faixa.style.transform = `translateY(${li.offsetTop}px)`;
    faixa.style.height = `${li.offsetHeight}px`;

    const pEsq = peca(cat.fotos[0]);
    const pDir = peca(cat.fotos[1]);
    fotoEsq.src = pEsq.largo || pEsq.card;
    fotoDir.src = pDir.largo || pDir.card;
  }

  assinar((s) => posicionarFaixa(s.categoria));
  window.addEventListener('resize', () => posicionarFaixa(btns.find(b => b.classList.contains('is-ativo'))?.dataset.cat || 'tudo'));

  raiz.addEventListener('pointerover', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (btn) posicionarFaixa(btn.dataset.cat);
  });

  raiz.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    mudar({ categoria: btn.dataset.cat });
    rolarPara('#vitrine');
  });
}
