import { marca } from '../data/marca.js';
import { $, esc, logoSvg, SETA_CIMA } from '../dom.js';
import { rolarPara } from '../motion/lenis.js';

export function montarRodape(raiz) {
  const txt = marca.loja.rodape;
  const titulo = esc(txt.titulo).replace('\n', '<br />');

  raiz.innerHTML = `
    <div class="rodape-miolo">
      <div class="rodape-topo">
        <div class="rodape-news">
          <h2 class="rodape-titulo">${titulo}</h2>
          <p class="rodape-frase">${esc(txt.frase)}</p>
          <form class="rodape-form" data-form novalidate>
            <input class="rodape-campo" type="email" name="email" placeholder="${esc(txt.campo)}" aria-label="${esc(txt.campo)}" required />
            <button class="rodape-btn" type="submit">${esc(txt.botao)}</button>
          </form>
          <p class="rodape-status" data-status role="status" aria-live="polite"></p>
        </div>

        <div class="rodape-colunas">
          ${txt.colunas
            .map(
              col => `
            <div>
              <h3 class="rodape-col-titulo">${esc(col.titulo)}</h3>
              <ul class="rodape-links">
                ${col.links.map(l => `<li><a href="#vitrine" data-rodape-link>${esc(l)}</a></li>`).join('')}
              </ul>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <div class="rodape-base">
        <p>${esc(txt.legal)}</p>
        <p>${esc(txt.assinatura)}</p>
        <button class="rodape-voltar" type="button" data-voltar>
          <span>${esc(txt.topo)}</span>${SETA_CIMA}
        </button>
      </div>
    </div>

    <div class="rodape-marca-gigante" aria-hidden="true">
      ${logoSvg(marca.rodape)}
    </div>`;

  const form = $('[data-form]', raiz);
  const status = $('[data-status]', raiz);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      status.textContent = txt.erro;
      status.className = 'rodape-status is-erro';
      return;
    }
    status.textContent = txt.feito;
    status.className = 'rodape-status is-ok';
    form.reset();
  });

  $('[data-voltar]', raiz).addEventListener('click', () => rolarPara(0));

  raiz.addEventListener('click', (e) => {
    if (e.target.closest('[data-rodape-link]')) {
      e.preventDefault();
      rolarPara('#vitrine');
    }
  });
}
