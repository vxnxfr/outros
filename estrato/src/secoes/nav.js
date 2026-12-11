import { marca } from '../data/marca.js';
import { $, esc, logoSvg, SACOLA } from '../dom.js';
import { assinar, pecasNaSacola, fecharFoco, mudar, abrirSacola, abrirCheckout } from '../estado.js';
import { rolarPara } from '../motion/lenis.js';

export function montarNav(raiz) {
  raiz.innerHTML = `
    <div class="nav-miolo">
      <a class="nav-marca" href="#provador" data-nav-topo aria-label="${esc(marca.nome)} — início">
        ${logoSvg(marca.logo)}
        <span class="nav-nome">${esc(marca.nome)}</span>
      </a>
      <nav class="nav-links" aria-label="Seções">
        ${marca.nav
          .map(item => `<button class="nav-link" type="button" data-nav-acao="${item.acao}">${esc(item.rotulo)}</button>`)
          .join('')}
      </nav>
      <div class="nav-acoes">
        <button class="nav-sacola" type="button" data-abrir-sacola aria-label="Abrir sacola">
          ${SACOLA}
          <span class="nav-sacola-txt">Sacola</span>
          <span class="nav-sacola-qtd" data-qtd>0</span>
        </button>
      </div>
    </div>`;

  const qtd = $('[data-qtd]', raiz);
  assinar((s) => {
    const n = pecasNaSacola(s);
    qtd.textContent = String(n);
    qtd.classList.toggle('tem-itens', n > 0);
  });

  $('[data-nav-topo]', raiz).addEventListener('click', (e) => {
    e.preventDefault();
    fecharFoco();
    rolarPara(0);
  });

  raiz.addEventListener('click', (e) => {
    const link = e.target.closest('[data-nav-acao]');
    if (link) {
      const acao = link.dataset.navAcao;
      fecharFoco();
      if (acao === 'looks') rolarPara('#provador');
      else if (acao === 'arara') rolarPara('#arara');
      else if (acao === 'vitrine') rolarPara('#vitrine');
      else if (acao === 'editorial') rolarPara('#rua');
      return;
    }

    if (e.target.closest('[data-abrir-sacola]')) {
      const n = pecasNaSacola();
      if (n > 0 && window.scrollY > 420) {
        abrirCheckout();
      } else {
        abrirSacola();
        if (window.scrollY > 360) rolarPara(0);
      }
    }
  });
}
