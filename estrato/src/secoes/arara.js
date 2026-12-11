import { marca } from '../data/marca.js';
import { pecasArara } from '../data/arara.js';
import { reais } from '../data/looks.js';
import { $, $$, esc, ehToque, SETA_DIR, VIRAR, X } from '../dom.js';
import { criarFisicaArara } from '../motion/arara.js';
import { adicionarPeca, irPara, abrirFoco, tamanhoDaPeca, definirTamanho, assinar } from '../estado.js';
import { rolarPara, pausarLenis } from '../motion/lenis.js';

export function montarArara(raiz) {
  const txt = marca.loja.arara;

  raiz.innerHTML = `
    <div class="secao-topo" data-revela>
      <div class="secao-titulos">
        <p class="secao-rotulo">(01) — Peças em destaque</p>
        <h2 class="secao-titulo">${esc(txt.titulo)}</h2>
      </div>
      <p class="secao-frase">${esc(ehToque() ? txt.fraseToque : txt.frase)}</p>
    </div>

    <div class="arara-palco" data-palco>
      <div class="arara-cano" aria-hidden="true"></div>
      <div class="arara-lista" role="list" aria-label="${esc(txt.lista)}">
        ${pecasArara
          .map(
            (p, i) => `
          <div class="cabide" data-cabide="${i}" role="listitem">
            <div class="cabide-giro">
              <button class="cabide-btn" type="button" data-arara-idx="${i}" aria-label="${esc(p.nome)} — ${reais(p.preco)}">
                <div class="cabide-carta">
                  <img class="cabide-img frente" src="${p.frente}" alt="${esc(p.alt)}" loading="lazy" />
                  <img class="cabide-img costas" src="${p.costas}" alt="" loading="lazy" />
                </div>
              </button>
            </div>
            <div class="cabide-tag">
              <span>${esc(p.nome)}</span>
              <strong>${reais(p.preco)}</strong>
            </div>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="arara-modal" data-modal aria-hidden="true" role="dialog" aria-modal="true" data-lenis-prevent>
      <div class="arara-modal-caixa">
        <button class="arara-modal-fechar icone-redondo" type="button" data-modal-fechar aria-label="${esc(txt.fechar)}">${X}</button>
        <div class="arara-modal-palco" data-modal-palco>
          <div class="arara-modal-carta" data-modal-carta>
            <img class="arara-modal-img frente" data-modal-frente alt="" />
            <img class="arara-modal-img costas" data-modal-costas alt="" />
          </div>
          <button class="arara-virar" type="button" data-modal-virar>
            ${VIRAR}<span>${esc(txt.costas)}</span>
          </button>
          <p class="arara-dica">${esc(txt.girar)}</p>
        </div>
        <div class="arara-modal-info">
          <p class="arara-modal-look" data-modal-look></p>
          <h3 class="arara-modal-nome" data-modal-nome></h3>
          <p class="arara-modal-comp" data-modal-comp></p>
          <p class="arara-modal-preco" data-modal-preco></p>
          <div class="arara-modal-tams" data-modal-tams></div>
          <div class="arara-modal-botoes">
            <button class="botao" type="button" data-modal-add><span>${esc(txt.adicionar)}</span>${SETA_DIR}</button>
            <button class="botao-secundario" type="button" data-modal-ver>${esc(txt.verNoLook)}</button>
          </div>
        </div>
      </div>
    </div>`;

  const palco = $('[data-palco]', raiz);
  const cabides = $$('[data-cabide]', raiz);
  const giros = cabides.map(c => c.querySelector('.cabide-giro'));

  const fisica = criarFisicaArara({
    total: pecasArara.length,
    aoAtualizar: (lista) => {
      lista.forEach((c, i) => {
        cabides[i].style.left = `${(c.x * 100).toFixed(2)}%`;
        giros[i].style.transform = `rotate(${c.ang.toFixed(3)}rad)`;
      });
    },
  });

  fisica.estado.forEach((c, i) => {
    c.x = pecasArara[i].medida.x;
    cabides[i].style.left = `${(c.x * 100).toFixed(2)}%`;
  });

  // Arrasto na barra horizontal
  let arrastandoIdx = -1;
  let startX = 0;
  let startPos = 0;
  let moveu = false;

  palco.addEventListener('pointerdown', (e) => {
    const cab = e.target.closest('[data-cabide]');
    if (!cab) return;
    arrastandoIdx = Number(cab.dataset.cabide);
    startX = e.clientX;
    startPos = fisica.estado[arrastandoIdx].x;
    moveu = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (arrastandoIdx < 0) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) moveu = true;
    const novoX = startPos + dx / Math.max(320, palco.clientWidth);
    fisica.mover(arrastandoIdx, novoX, dx / Math.max(320, palco.clientWidth) * 0.05);
  });

  window.addEventListener('pointerup', () => {
    arrastandoIdx = -1;
  });

  cabides.forEach((cab, i) => {
    cab.addEventListener('pointerenter', () => {
      if (!ehToque()) cab.classList.add('is-virado');
    });
    cab.addEventListener('pointerleave', () => {
      cab.classList.remove('is-virado');
    });
    cab.querySelector('.cabide-btn').addEventListener('click', (e) => {
      if (moveu) {
        e.preventDefault();
        return;
      }
      if (ehToque() && !cab.classList.contains('is-virado')) {
        cabides.forEach(c => c.classList.remove('is-virado'));
        cab.classList.add('is-virado');
        return;
      }
      abrirModal(i);
    });
  });

  // Modal de inspeção
  const modal = $('[data-modal]', raiz);
  const carta = $('[data-modal-carta]', raiz);
  const imgFrente = $('[data-modal-frente]', raiz);
  const imgCostas = $('[data-modal-costas]', raiz);
  const mLook = $('[data-modal-look]', raiz);
  const mNome = $('[data-modal-nome]', raiz);
  const mComp = $('[data-modal-comp]', raiz);
  const mPreco = $('[data-modal-preco]', raiz);
  const mTams = $('[data-modal-tams]', raiz);
  const mAdd = $('[data-modal-add]', raiz);
  const mVirar = $('[data-modal-virar]', raiz);

  let idxAtivo = -1;
  let angulo = 0;

  function desenharTamanhosModal(p) {
    const sel = tamanhoDaPeca(p.chave);
    mTams.innerHTML = p.tamanhos
      .map(t => `<button class="tam-pill ${t === sel ? 'is-ativo' : ''}" type="button" data-modal-tam="${esc(t)}">${esc(t)}</button>`)
      .join('');
  }

  function abrirModal(i) {
    idxAtivo = i;
    const p = pecasArara[i];
    angulo = 0;
    carta.style.transform = 'rotateY(0deg)';
    imgFrente.src = p.frente;
    imgFrente.alt = p.alt;
    imgCostas.src = p.costas;
    mLook.textContent = txt.doLook(p.lookNome);
    mNome.textContent = p.nome;
    mComp.textContent = p.composicao;
    mPreco.textContent = reais(p.preco);
    desenharTamanhosModal(p);
    modal.classList.add('is-aberto');
    modal.setAttribute('aria-hidden', 'false');
    pausarLenis(true);
  }

  function fecharModal() {
    modal.classList.remove('is-aberto');
    modal.setAttribute('aria-hidden', 'true');
    pausarLenis(false);
    idxAtivo = -1;
  }

  assinar(() => {
    if (idxAtivo >= 0) desenharTamanhosModal(pecasArara[idxAtivo]);
  });

  // Giro livre no modal ao arrastar
  const mPalco = $('[data-modal-palco]', raiz);
  let girando = false;
  let giroX = 0;
  mPalco.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    girando = true;
    giroX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (!girando) return;
    const dx = e.clientX - giroX;
    giroX = e.clientX;
    angulo += dx * 0.7;
    carta.style.transform = `rotateY(${angulo}deg)`;
  });
  window.addEventListener('pointerup', () => {
    girando = false;
  });

  mVirar.addEventListener('click', () => {
    angulo = Math.abs(angulo % 360) > 90 && Math.abs(angulo % 360) < 270 ? 0 : 180;
    carta.style.transform = `rotateY(${angulo}deg)`;
    mVirar.querySelector('span').textContent = angulo === 180 ? txt.frente : txt.costas;
  });

  mTams.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal-tam]');
    if (!btn || idxAtivo < 0) return;
    definirTamanho(pecasArara[idxAtivo].chave, btn.dataset.modalTam);
  });

  mAdd.addEventListener('click', () => {
    if (idxAtivo < 0) return;
    const p = pecasArara[idxAtivo];
    adicionarPeca(p.look, p.n);
    const sp = mAdd.querySelector('span');
    sp.textContent = txt.adicionado;
    mAdd.classList.add('is-feito');
    setTimeout(() => {
      sp.textContent = txt.adicionar;
      mAdd.classList.remove('is-feito');
    }, 1300);
  });

  $('[data-modal-ver]', raiz).addEventListener('click', () => {
    if (idxAtivo < 0) return;
    const p = pecasArara[idxAtivo];
    fecharModal();
    irPara(p.indice);
    abrirFoco();
    rolarPara(0);
  });

  $('[data-modal-fechar]', raiz).addEventListener('click', fecharModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
  });
}
