import { marca } from '../data/marca.js';
import { fotosRua } from '../data/rua.js';
import { reais } from '../data/looks.js';
import { $, esc, ehCelular, MAIS, CHECK, SETA_ESQ, SETA_DIR } from '../dom.js';
import { adicionarPeca } from '../estado.js';

export function montarRua(raiz) {
  const txt = marca.loja.rua;
  let atual = 0;

  raiz.innerHTML = `
    <div class="secao-topo" data-revela>
      <div class="secao-titulos">
        <p class="secao-rotulo">(03) — Editorial</p>
        <h2 class="secao-titulo">${esc(txt.titulo)}</h2>
      </div>
      <p class="secao-frase">${esc(txt.frase)}</p>
    </div>

    <div class="rua-palco" data-palco>
      <img class="rua-img" data-img alt="" loading="lazy" />
      <div class="rua-pontos" data-pontos></div>
    </div>

    <div class="rua-pe">
      <p class="rua-legenda" data-legenda></p>
      <div class="rua-controles">
        <span class="rua-conta" data-conta></span>
        <button class="icone-redondo" type="button" data-rua-dir="-1" aria-label="${esc(txt.anterior)}">${SETA_ESQ}</button>
        <button class="icone-redondo" type="button" data-rua-dir="1" aria-label="${esc(txt.proximo)}">${SETA_DIR}</button>
      </div>
    </div>`;

  const img = $('[data-img]', raiz);
  const pontos = $('[data-pontos]', raiz);
  const legenda = $('[data-legenda]', raiz);
  const conta = $('[data-conta]', raiz);

  function desenhar() {
    const foto = fotosRua[atual];
    img.src = ehCelular() ? foto.retrato : foto.desktop1920;
    img.alt = foto.alt;
    legenda.textContent = foto.legenda;
    conta.textContent = `0${atual + 1} / 0${fotosRua.length}`;
    pontos.innerHTML = foto.pontos
      .map(
        pt => `
      <button class="rua-pilula" type="button" style="left:${pt.x}%;top:${pt.y}%" data-rua-peca="${pt.peca}">
        <span class="rua-pilula-ico">${MAIS}</span>
        <span class="rua-pilula-feito">${CHECK}</span>
        <span class="rua-pilula-nome">${esc(pt.dados.nome)}</span>
        <span class="rua-pilula-preco">${reais(pt.dados.preco)}</span>
      </button>`,
      )
      .join('');
  }

  desenhar();
  window.addEventListener('resize', desenhar);

  raiz.addEventListener('click', (e) => {
    const dir = e.target.closest('[data-rua-dir]');
    if (dir) {
      atual = (atual + Number(dir.dataset.ruaDir) + fotosRua.length) % fotosRua.length;
      desenhar();
      return;
    }

    const pilula = e.target.closest('[data-rua-peca]');
    if (pilula) {
      const [lookId, nStr] = pilula.dataset.ruaPeca.split('-');
      adicionarPeca(lookId, Number(nStr));
      pilula.classList.add('is-feito');
      setTimeout(() => pilula.classList.remove('is-feito'), 1300);
    }
  });
}
