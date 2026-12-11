import { marca } from '../data/marca.js';
import { looks, reais } from '../data/looks.js';
import { $, $$, esc, X } from '../dom.js';
import { assinar, ler, andar, abrirFoco, fecharFoco, ativarPino, mudar } from '../estado.js';
import { VAGAS_N } from '../motion/anel.js';
import { criarFila } from '../motion/fila.js';
import { ligarArrasto } from '../motion/arrasto.js';
import { ligarRoda } from '../motion/roda.js';

export function montarPalco(raiz, { aoPausar }) {
  const vagasHTML = Array.from({ length: VAGAS_N * 2 + 1 }, (_, i) => {
    const k = i - VAGAS_N;
    return `
      <figure class="fig" data-vaga="${k}">
        <img class="fig-img" alt="" decoding="async" draggable="false" />
      </figure>`;
  }).join('');

  raiz.innerHTML = `
    <header class="palco-cabeca">
      <div class="palco-titulos">
        <p class="palco-sobre">${esc(marca.subtituloMarca)}</p>
        <h1 class="palco-titulo">${esc(marca.titulo)}</h1>
        <p class="palco-apoio" data-apoio>${esc(marca.apoio.mouse)}</p>
      </div>
      <div class="foco-cabeca" data-foco-cabeca aria-hidden="true">
        <p class="foco-sobre" data-foco-sobre></p>
        <h2 class="foco-nome" data-foco-nome></h2>
        <p class="foco-conceito" data-foco-conceito></p>
        <p class="foco-legenda">${esc(marca.foco.legenda)}</p>
        <button class="foco-fechar icone-redondo" type="button" data-fechar-foco aria-label="${esc(marca.foco.fechar)}">${X}</button>
      </div>
    </header>
    <div class="palco-cena" data-cena>
      <div class="fila" data-fila>${vagasHTML}</div>
      <div class="pinos" data-pinos aria-hidden="true"></div>
    </div>`;

  const figuras = $$('.fig', raiz);
  const pinosWrap = $('[data-pinos]', raiz);
  const focoCabeca = $('[data-foco-cabeca]', raiz);
  const focoSobre = $('[data-foco-sobre]', raiz);
  const focoNome = $('[data-foco-nome]', raiz);
  const focoConceito = $('[data-foco-conceito]', raiz);

  const fila = criarFila({
    figuras,
    total: looks.length,
    aoTrocar: (el, lookIdx) => {
      const l = looks[lookIdx];
      const img = el.querySelector('.fig-img');
      img.src = l.recorte;
      img.alt = l.alt;
    },
  });

  function desenharPinos(s) {
    const l = looks[s.centro];
    focoSobre.textContent = marca.foco.sobretitulo(s.centro + 1, looks.length);
    focoNome.textContent = l.nome;
    focoConceito.textContent = l.conceito;
    pinosWrap.innerHTML = l.pecas
      .map(
        (p) => `
      <div class="pino-wrap" style="left:${p.pino.x}%;top:${p.pino.y}%" data-pino-wrap="${p.n}">
        <button class="pino ${s.pino === p.n ? 'is-ativo' : ''}" type="button" data-pino="${p.n}" aria-label="${esc(p.nome)} — ${reais(p.preco)}">
          <span class="pino-num">${p.n}</span>
        </button>
        <div class="pino-cartao ${s.pino === p.n ? 'is-aberto' : ''}" role="tooltip">
          <img src="${p.foto}" alt="" />
          <div>
            <p class="pino-cartao-nome">${esc(p.nome)}</p>
            <p class="pino-cartao-preco">${reais(p.preco)}</p>
          </div>
        </div>
      </div>`,
      )
      .join('');
  }

  let centroAnterior = -1;
  let focoAnterior = false;

  assinar((s) => {
    if (s.centro !== centroAnterior) {
      centroAnterior = s.centro;
      fila.ir(s.centro);
      desenharPinos(s);
    }
    if (s.foco !== focoAnterior) {
      focoAnterior = s.foco;
      raiz.classList.toggle('em-foco', s.foco);
      focoCabeca.setAttribute('aria-hidden', String(!s.foco));
      pinosWrap.setAttribute('aria-hidden', String(!s.foco));
      fila.definirFoco(s.foco);
    }
    $$('[data-pino]', pinosWrap).forEach((b) => {
      const ativo = Number(b.dataset.pino) === s.pino;
      b.classList.toggle('is-ativo', ativo);
      b.nextElementSibling?.classList.toggle('is-aberto', ativo);
    });
  });

  pinosWrap.addEventListener('pointerenter', (e) => {
    const btn = e.target.closest('[data-pino]');
    if (btn) ativarPino(Number(btn.dataset.pino));
  }, true);

  pinosWrap.addEventListener('pointerleave', (e) => {
    const wrap = e.target.closest('[data-pino-wrap]');
    if (wrap && ler().foco) ativarPino(null);
  }, true);

  pinosWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pino]');
    if (!btn) return;
    e.stopPropagation();
    const n = Number(btn.dataset.pino);
    ativarPino(ler().pino === n ? null : n);
  });

  $('[data-fechar-foco]', raiz).addEventListener('click', () => fecharFoco());

  ligarArrasto({
    palco: raiz,
    fila,
    aoPasso: (d) => {
      aoPausar?.();
      andar(d);
    },
    aoPausar,
    aoClicarCentro: (e) => {
      const s = ler();
      if (e.target.closest('[data-pino]')) return;
      if (s.foco) {
        if (!e.target.closest('.fig.is-centro')) fecharFoco();
        return;
      }
      const figCentro = e.target.closest('.fig.is-centro');
      if (figCentro) {
        aoPausar?.();
        abrirFoco();
      } else {
        const outra = e.target.closest('.fig');
        if (outra) {
          aoPausar?.();
          const k = Number(outra.dataset.vaga || 0);
          if (k !== 0) andar(k);
        }
      }
    },
  });

  ligarRoda({
    palco: raiz,
    fila,
    aoPasso: (d) => {
      aoPausar?.();
      andar(d);
    },
    aoPausar,
  });

  return fila;
}
