import { movimento } from '../data/movimento.js';
import { buscarPeca } from '../data/looks.js';
import { $, esc, ehCelular, ehToque, menosMovimento, SETA_DIR } from '../dom.js';
import { irPara, abrirFoco } from '../estado.js';
import { rolarPara } from '../motion/lenis.js';
import { quandoLivre } from '../motion/ocioso.js';

export function montarMovimento(raiz) {
  const [c1, c2] = movimento.cenas;
  const celular = ehCelular();
  const src1 = celular ? c1.celular : c1.desktop1920;
  const src2 = celular ? c2.celular : c2.desktop1920;

  raiz.innerHTML = `
    <div class="mov-palco" data-palco>
      <img class="mov-img mov-img--a" src="${src1}" alt="${esc(c1.alt)}" style="object-position:${c1.foco}" loading="lazy" />
      <img class="mov-img mov-img--b" src="${src2}" alt="${esc(c2.alt)}" style="object-position:${c2.foco}" loading="lazy" />
      <canvas class="mov-canvas" data-canvas aria-hidden="true"></canvas>
      <div class="mov-overlay">
        <div class="mov-topo">
          <p class="mov-rotulo">${esc(movimento.rotulo)}</p>
          <h2 class="mov-titulo">${esc(movimento.titulo)}</h2>
        </div>
        <div class="mov-pe">
          <div class="mov-progresso">
            <span>01</span>
            <span class="mov-fio"><i data-fio></i></span>
            <span>02</span>
          </div>
          <p class="mov-legenda" data-legenda>${esc(c1.legenda)}</p>
          <button class="mov-cta" type="button" data-ver-cena>
            <span data-cta-txt>Ver look 02</span>${SETA_DIR}
          </button>
        </div>
      </div>
    </div>`;

  const palco = $('[data-palco]', raiz);
  const imgB = $('.mov-img--b', raiz);
  const canvas = $('[data-canvas]', raiz);
  const fio = $('[data-fio]', raiz);
  const legenda = $('[data-legenda]', raiz);
  const ctaTxt = $('[data-cta-txt]', raiz);

  let cenaAtiva = 0;
  let progAtual = 0;
  let cursorX = movimento.lente.x;
  let cursorY = movimento.lente.y;
  let lente = null;

  const forcarCss = new URLSearchParams(location.search).get('lente') === 'css' || menosMovimento();

  if (!forcarCss && !menosMovimento()) {
    quandoLivre(
      () =>
        import('../motion/lente.js').then(({ criarLenteWebGL }) => {
          lente = criarLenteWebGL({
            canvas,
            imgA: src1,
            imgB: src2,
            focoA: c1.foco,
            focoB: c2.foco,
            centroInicial: movimento.lente,
          });
          if (lente) {
            raiz.classList.add('tem-lente');
            lente.redimensionar();
            atualizar();
          }
        }),
      { prazo: 1800 },
    );
  }

  function atualizar() {
    if (menosMovimento()) {
      raiz.classList.add('is-reduzido');
      return;
    }
    const r = raiz.getBoundingClientRect();
    const span = Math.max(1, r.height - window.innerHeight);
    progAtual = Math.max(0, Math.min(1, -r.top / span));
    const raio = 0.08 + progAtual * 1.35;

    fio.style.transform = `scaleX(${Math.max(0.05, progAtual)})`;
    const segunda = progAtual >= 0.48;
    if (segunda !== (cenaAtiva === 1)) {
      cenaAtiva = segunda ? 1 : 0;
      const cena = movimento.cenas[cenaAtiva];
      legenda.textContent = cena.legenda;
      ctaTxt.textContent = `Ver look ${cena.peca.split('-')[0]}`;
    }

    if (lente) {
      lente.atualizar({ raio, progresso: progAtual, cx: cursorX, cy: cursorY });
    } else {
      imgB.style.clipPath = `circle(${(raio * 100).toFixed(1)}% at ${(cursorX * 100).toFixed(1)}% ${(cursorY * 100).toFixed(1)}%)`;
    }
  }

  if (!ehToque()) {
    palco.addEventListener('pointermove', (e) => {
      const rect = palco.getBoundingClientRect();
      cursorX = (e.clientX - rect.left) / Math.max(1, rect.width);
      cursorY = (e.clientY - rect.top) / Math.max(1, rect.height);
      atualizar();
    });
  }

  window.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('estrato-scroll', atualizar, { passive: true });
  window.addEventListener('resize', () => {
    lente?.redimensionar();
    atualizar();
  });

  $('[data-ver-cena]', raiz).addEventListener('click', () => {
    const chave = movimento.cenas[cenaAtiva].peca;
    const info = buscarPeca(chave);
    if (!info) return;
    irPara(info.indice);
    abrirFoco();
    rolarPara(0);
  });

  atualizar();
}
