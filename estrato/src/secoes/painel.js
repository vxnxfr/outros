import { marca } from '../data/marca.js';
import { looks, soma, precoConjunto, reais, buscarPeca } from '../data/looks.js';
import { $, $$, esc, MAIS, MENOS, CHECK, SETA_DIR, SETA_CIMA, X } from '../dom.js';
import {
  assinar,
  ler,
  mudar,
  lookAtual,
  ativarPino,
  adicionarPeca,
  adicionarConjunto,
  alterarQtd,
  pecasNaSacola,
  tamanhoDaPeca,
  definirTamanho,
  abrirCheckout,
} from '../estado.js';

const FEITO_MS = 1400;

const tamanhosHTML = (p, selecionada) => `
  <div class="tam-lista" role="group" aria-label="Tamanho de ${esc(p.nome)}">
    ${p.tamanhos
      .map(
        t => `
      <button class="tam-pill ${t === selecionada ? 'is-ativo' : ''}" type="button" data-tam-chave="${p.chave}" data-tam="${esc(t)}">${esc(t)}</button>`,
      )
      .join('')}
  </div>`;

const fotoHTML = (p, { num = true } = {}) => `
  <div class="foto foto--${p.fundo}">
    <img src="${p.foto}" alt="${esc(p.fotoAlt)}" decoding="async" loading="lazy" width="84" height="105" />
    ${num ? `<span class="num" aria-hidden="true">${p.n}</span>` : ''}
    ${p.selo ? `<span class="selo">${esc(p.selo)}</span>` : ''}
  </div>`;

const linhaHTML = (l, p) => {
  const tam = tamanhoDaPeca(p.chave);
  return `
  <li class="linha" data-linha="${p.n}">
    ${fotoHTML(p)}
    <div class="linha-texto">
      <p class="nome">${esc(p.nome)}</p>
      <p class="rotulo">${esc(marca.painel.rotulos[p.n - 1])} · ${esc(p.composicao)}</p>
      <p class="preco">${reais(p.preco)}</p>
      ${tamanhosHTML(p, tam)}
    </div>
    <button class="mais icone-redondo" type="button" data-mais="${p.n}" aria-label="${esc(marca.painel.adicionar)}: ${esc(p.nome)}">
      <span class="mais-icone">${MAIS}</span><span class="mais-feito">${CHECK}</span>
    </button>
  </li>`;
};

function itemHTML(item) {
  const l = looks.find(x => x.id === item.look);
  const conjunto = item.tipo === 'conjunto';
  const p = conjunto ? l.pecas[0] : l.pecas[item.n - 1];
  const preco = conjunto ? precoConjunto(l) : p.preco;
  return `
    <li class="linha linha--sacola" data-item="${esc(item.chave)}">
      ${fotoHTML(p, { num: false })}
      <div class="linha-texto">
        <p class="nome">${esc(conjunto ? `Look ${l.nome}` : p.nome)}</p>
        <p class="rotulo">${esc(conjunto ? marca.sacola.conjunto : l.nome)} · Tam. <strong>${esc(item.tamanho)}</strong></p>
        <p class="preco">${reais(preco * item.qtd)}</p>
      </div>
      <div class="sacola-qtd-ctrl">
        <button class="qtd-btn" type="button" data-qtd-delta="-1" data-item-chave="${esc(item.chave)}" aria-label="Diminuir">${MENOS}</button>
        <span class="qtd-num">${item.qtd}</span>
        <button class="qtd-btn" type="button" data-qtd-delta="1" data-item-chave="${esc(item.chave)}" aria-label="Aumentar">${MAIS}</button>
      </div>
    </li>`;
}

export const totalSacola = (s) =>
  s.sacola.reduce((t, i) => {
    const l = looks.find(x => x.id === i.look);
    if (!l) return t;
    return t + i.qtd * (i.tipo === 'conjunto' ? precoConjunto(l) : l.pecas[i.n - 1].preco);
  }, 0);

export function montarPainel(raiz) {
  raiz.innerHTML = `
    <div class="painel-cabeca">
      <h2 class="painel-titulo" data-titulo></h2>
      <button class="painel-alternar" type="button" data-alternar>
        <span class="painel-resumo" data-resumo></span>
        <span class="painel-seta" aria-hidden="true">${SETA_CIMA}</span>
      </button>
      <button class="painel-fechar icone-redondo" type="button" data-fechar-sacola aria-label="Voltar ao look">${X}</button>
    </div>
    <div class="painel-corpo" data-lenis-prevent>
      <ul class="linhas" data-linhas data-lenis-prevent></ul>
      <div class="painel-espaco" aria-hidden="true"></div>
      <div class="fecho" data-fecho></div>
      <div class="painel-acoes" data-acoes></div>
    </div>`;

  const titulo = $('[data-titulo]', raiz);
  const linhas = $('[data-linhas]', raiz);
  const fecho = $('[data-fecho]', raiz);
  const acoes = $('[data-acoes]', raiz);
  const resumo = $('[data-resumo]', raiz);
  let timerBotao;

  function desenharLook(s) {
    const l = lookAtual();
    raiz.dataset.estado = 'look';
    titulo.textContent = marca.painel.titulo;
    linhas.innerHTML = l.pecas.map(p => linhaHTML(l, p)).join('');
    fecho.innerHTML = `
      <div class="fecho-texto">
        <p class="fecho-titulo">${esc(marca.painel.fechoTitulo)}</p>
        <p class="fecho-frase">${esc(marca.painel.fechoFrase)}</p>
      </div>
      <p class="fecho-precos">
        <s class="preco-antigo">${reais(soma(l))}</s>
        <span class="preco-conjunto">${reais(precoConjunto(l))}</span>
      </p>`;
    resumo.textContent = reais(precoConjunto(l));
    const nSacola = pecasNaSacola(s);
    acoes.innerHTML = `
      <button class="botao" type="button" data-acao="conjunto">
        <span>${esc(marca.painel.botao)}</span>${SETA_DIR}
      </button>
      ${
        nSacola > 0
          ? `<button class="botao-secundario" type="button" data-acao="ver-sacola">Ver sacola (${nSacola})</button>`
          : ''
      }`;
  }

  function desenharSacola(s) {
    raiz.dataset.estado = 'sacola';
    titulo.textContent = marca.sacola.titulo;
    const n = pecasNaSacola(s);
    const total = totalSacola(s);
    linhas.innerHTML = s.sacola.length
      ? s.sacola.map(itemHTML).join('')
      : `<li class="linha linha--vazia"><p class="apoio-painel">${esc(marca.sacola.vazia)}</p></li>`;
    fecho.innerHTML = `
      <div class="fecho-texto">
        <p class="fecho-titulo">${esc(marca.sacola.total)}</p>
        <p class="fecho-frase">${esc(marca.sacola.pecas(n))}</p>
      </div>
      <p class="fecho-precos"><span class="preco-conjunto">${reais(total)}</span></p>`;
    resumo.textContent = reais(total);
    acoes.innerHTML = s.sacola.length
      ? `
        <button class="botao botao--acento" type="button" data-acao="checkout">
          <span>${esc(marca.sacola.finalizar)}</span>${SETA_DIR}
        </button>
        <button class="botao-secundario" type="button" data-acao="voltar">
          ${esc(marca.sacola.voltar)}
        </button>`
      : `
        <button class="botao" type="button" data-acao="voltar">
          <span>${esc(marca.sacola.voltar)}</span>${SETA_DIR}
        </button>`;
  }

  function marcarPino(s) {
    $$('[data-linha]', linhas).forEach(li => {
      li.classList.toggle('is-ativa', s.foco && Number(li.dataset.linha) === s.pino);
    });
  }

  let estadoAnterior = {};
  assinar((s) => {
    const mudouPainel = s.painel !== estadoAnterior.painel;
    const mudouCentro = s.centro !== estadoAnterior.centro;
    const mudouSacola = s.sacola !== estadoAnterior.sacola;
    const mudouTam = s.tamanhos !== estadoAnterior.tamanhos;

    if (s.painel === 'sacola') {
      if (mudouPainel || mudouSacola) desenharSacola(s);
    } else if (mudouPainel || mudouCentro || mudouTam || (mudouSacola && s.painel === 'look')) {
      desenharLook(s);
    }

    raiz.classList.toggle('is-aberta', s.folhaAberta || s.painel === 'sacola');
    marcarPino(s);
    estadoAnterior = { ...s };
  });

  raiz.addEventListener('click', (e) => {
    const tamBtn = e.target.closest('[data-tam]');
    if (tamBtn) {
      definirTamanho(tamBtn.dataset.tamChave, tamBtn.dataset.tam);
      return;
    }

    const mais = e.target.closest('[data-mais]');
    if (mais) {
      const n = Number(mais.dataset.mais);
      const l = lookAtual();
      adicionarPeca(l.id, n);
      mais.classList.add('is-feito');
      setTimeout(() => mais.classList.remove('is-feito'), FEITO_MS);
      return;
    }

    const qtdBtn = e.target.closest('[data-qtd-delta]');
    if (qtdBtn) {
      alterarQtd(qtdBtn.dataset.itemChave, Number(qtdBtn.dataset.qtdDelta));
      return;
    }

    const acaoBtn = e.target.closest('[data-acao]');
    if (acaoBtn) {
      const acao = acaoBtn.dataset.acao;
      if (acao === 'conjunto') {
        adicionarConjunto(lookAtual().id);
        acaoBtn.classList.add('is-feito');
        acaoBtn.querySelector('span').textContent = marca.painel.botaoFeito;
        clearTimeout(timerBotao);
        timerBotao = setTimeout(() => {
          acaoBtn.classList.remove('is-feito');
          const sp = acaoBtn.querySelector('span');
          if (sp) sp.textContent = marca.painel.botao;
        }, FEITO_MS);
      } else if (acao === 'ver-sacola') {
        mudar({ painel: 'sacola', folhaAberta: true });
      } else if (acao === 'voltar') {
        mudar({ painel: 'look' });
      } else if (acao === 'checkout') {
        abrirCheckout();
      }
      return;
    }

    if (e.target.closest('[data-alternar]')) {
      mudar({ folhaAberta: !ler().folhaAberta });
      return;
    }

    if (e.target.closest('[data-fechar-sacola]')) {
      mudar({ painel: 'look', folhaAberta: false });
    }
  });

  linhas.addEventListener('pointerover', (e) => {
    const li = e.target.closest('[data-linha]');
    if (li && ler().foco) ativarPino(Number(li.dataset.linha));
  });
  linhas.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget || !linhas.contains(e.relatedTarget)) {
      if (ler().foco) ativarPino(null);
    }
  });
}
