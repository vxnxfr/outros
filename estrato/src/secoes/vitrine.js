import { marca } from '../data/marca.js';
import { categorias, pecasDa } from '../data/loja.js';
import { reais } from '../data/looks.js';
import { $, $$, esc, MAIS, CHECK, SETA_ESQ, SETA_DIR } from '../dom.js';
import { assinar, ler, mudar, adicionarPeca, irPara, abrirFoco, tamanhoDaPeca, definirTamanho } from '../estado.js';
import { rolarPara } from '../motion/lenis.js';

const POR_PAGINA = 4;

export function montarVitrine(raiz) {
  const txt = marca.loja.vitrine;
  let pagina = 0;

  raiz.innerHTML = `
    <div class="secao-topo" data-revela>
      <div class="secao-titulos">
        <p class="secao-rotulo">(02) — Vitrine</p>
        <h2 class="secao-titulo">${esc(txt.titulo)}</h2>
      </div>
      <p class="secao-frase">${esc(txt.frase)}</p>
    </div>

    <div class="vitrine-controles">
      <div class="vitrine-chips" role="tablist" aria-label="${esc(txt.filtros)}">
        ${categorias
          .map(c => `<button class="chip" type="button" data-chip="${c.id}">${esc(c.rotulo)}</button>`)
          .join('')}
      </div>
      <div class="vitrine-pag">
        <span class="vitrine-conta" data-conta></span>
        <button class="icone-redondo" type="button" data-pag="-1" aria-label="${esc(txt.anterior)}">${SETA_ESQ}</button>
        <button class="icone-redondo" type="button" data-pag="1" aria-label="${esc(txt.proximo)}">${SETA_DIR}</button>
      </div>
    </div>

    <div class="vitrine-grade" data-grade></div>`;

  const grade = $('[data-grade]', raiz);
  const conta = $('[data-conta]', raiz);
  const chips = $$('[data-chip]', raiz);

  function desenhar() {
    const s = ler();
    const lista = pecasDa(s.categoria);
    const totalPags = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
    if (pagina >= totalPags) pagina = 0;
    const ini = pagina * POR_PAGINA;
    const visiveis = lista.slice(ini, ini + POR_PAGINA);

    chips.forEach(c => c.classList.toggle('is-ativo', c.dataset.chip === s.categoria));
    conta.textContent = `${ini + 1}–${Math.min(ini + POR_PAGINA, lista.length)} de ${lista.length}`;

    grade.innerHTML = visiveis
      .map((p) => {
        const tam = tamanhoDaPeca(p.chave);
        return `
        <article class="card-estrato" data-chave="${p.chave}">
          <div class="card-foto">
            <img src="${p.card}" alt="${esc(p.alt)}" loading="lazy" />
            ${p.etiqueta ? `<span class="card-etiqueta">${esc(p.etiqueta)}</span>` : ''}
            <button class="card-mais icone-redondo" type="button" data-card-add="${p.chave}" aria-label="${esc(txt.adicionar)}: ${esc(p.nome)}">
              <span class="mais-icone">${MAIS}</span><span class="mais-feito">${CHECK}</span>
            </button>
          </div>
          <div class="card-corpo">
            <div class="card-meta">
              <button class="card-look" type="button" data-card-look="${p.indice}">${esc(txt.doLook(p.lookNome))}</button>
              <span class="card-preco">${reais(p.preco)}</span>
            </div>
            <h3 class="card-nome">${esc(p.nome)}</h3>
            <p class="card-comp">${esc(p.composicao)}</p>
            <div class="tam-lista">
              ${p.tamanhos
                .map(
                  t => `<button class="tam-pill ${t === tam ? 'is-ativo' : ''}" type="button" data-card-tam-chave="${p.chave}" data-card-tam="${esc(t)}">${esc(t)}</button>`,
                )
                .join('')}
            </div>
          </div>
        </article>`;
      })
      .join('');
  }

  let catAnt = null;
  let tamAnt = null;
  assinar((s) => {
    if (s.categoria !== catAnt) {
      pagina = 0;
      catAnt = s.categoria;
      desenhar();
    } else if (s.tamanhos !== tamAnt) {
      tamAnt = s.tamanhos;
      desenhar();
    }
  });

  raiz.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      mudar({ categoria: chip.dataset.chip });
      return;
    }

    const pag = e.target.closest('[data-pag]');
    if (pag) {
      const lista = pecasDa(ler().categoria);
      const totalPags = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
      pagina = (((pagina + Number(pag.dataset.pag)) % totalPags) + totalPags) % totalPags;
      desenhar();
      return;
    }

    const tamBtn = e.target.closest('[data-card-tam]');
    if (tamBtn) {
      definirTamanho(tamBtn.dataset.cardTamChave, tamBtn.dataset.cardTam);
      return;
    }

    const add = e.target.closest('[data-card-add]');
    if (add) {
      const [lookId, nStr] = add.dataset.cardAdd.split('-');
      adicionarPeca(lookId, Number(nStr));
      add.classList.add('is-feito');
      setTimeout(() => add.classList.remove('is-feito'), 1300);
      return;
    }

    const lookBtn = e.target.closest('[data-card-look]');
    if (lookBtn) {
      irPara(Number(lookBtn.dataset.cardLook));
      abrirFoco();
      rolarPara(0);
    }
  });
}
