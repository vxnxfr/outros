import { looks, buscarPeca } from './data/looks.js';

const STORAGE_SACOLA = 'estrato_sacola_v1';
const STORAGE_PEDIDOS = 'estrato_pedidos_v1';
const MAX_QTD_ITEM = 10;
const MAX_ITENS_SACOLA = 30;
const MAX_PEDIDOS_SALVOS = 10;

function temLocalStorage() {
  return typeof localStorage !== 'undefined';
}

function lerJson(chave, padrao) {
  if (!temLocalStorage()) return padrao;
  try {
    const raw = localStorage.getItem(chave);
    if (!raw || raw.length > 50000) return padrao;
    return JSON.parse(raw);
  } catch {
    return padrao;
  }
}

function gravarJson(chave, valor) {
  if (!temLocalStorage()) return;
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {}
}

export function sanitizarSacola(raw) {
  if (!Array.isArray(raw)) return [];
  const limpa = [];
  const chavesVistas = new Set();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    if (limpa.length >= MAX_ITENS_SACOLA) break;

    const tipo = item.tipo === 'conjunto' ? 'conjunto' : item.tipo === 'peca' ? 'peca' : null;
    if (!tipo) continue;

    const lookId = typeof item.look === 'string' ? item.look : '';
    const lookObj = looks.find(l => l.id === lookId);
    if (!lookObj) continue;

    const qtdNum = Number(item.qtd);
    if (!Number.isInteger(qtdNum) || qtdNum < 1 || qtdNum > MAX_QTD_ITEM) continue;

    const tamRaw = typeof item.tamanho === 'string' ? item.tamanho.trim().slice(0, 16) : '';
    if (!tamRaw) continue;

    if (tipo === 'peca') {
      const nNum = Number(item.n);
      if (!Number.isInteger(nNum) || nNum < 1 || nNum > lookObj.pecas.length) continue;
      const pecaObj = lookObj.pecas[nNum - 1];
      if (!pecaObj.tamanhos.includes(tamRaw)) continue;
      const chave = `${lookObj.id}-${nNum}-${tamRaw}`;
      if (chavesVistas.has(chave)) continue;
      chavesVistas.add(chave);
      limpa.push({ chave, tipo, look: lookObj.id, n: nNum, tamanho: tamRaw, qtd: qtdNum });
    } else {
      const partes = tamRaw.split('/');
      const valido =
        partes.length === lookObj.pecas.length &&
        partes.every((t, idx) => lookObj.pecas[idx].tamanhos.includes(t));
      if (!valido) continue;
      const chave = `${lookObj.id}-conjunto-${tamRaw}`;
      if (chavesVistas.has(chave)) continue;
      chavesVistas.add(chave);
      limpa.push({ chave, tipo, look: lookObj.id, tamanho: tamRaw, qtd: qtdNum });
    }
  }
  return limpa;
}

export function sanitizarPedidos(raw) {
  if (!Array.isArray(raw)) return [];
  const limpos = [];
  for (const p of raw) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
    if (limpos.length >= MAX_PEDIDOS_SALVOS) break;
    if (typeof p.numero !== 'string' || !/^EST-\d{6}$/.test(p.numero)) continue;
    limpos.push({
      numero: p.numero,
      criadoEm: typeof p.criadoEm === 'string' ? p.criadoEm.slice(0, 40) : '',
      total: Number.isFinite(Number(p.total)) ? Number(p.total) : 0,
      itens: sanitizarSacola(p.itens),
      pagamento: {
        metodo: ['pix', 'cartao', 'boleto'].includes(p.pagamento?.metodo) ? p.pagamento.metodo : 'pix',
        parcelas: Number.isInteger(p.pagamento?.parcelas) ? Math.min(6, Math.max(1, p.pagamento.parcelas)) : 1,
        finalCartao: typeof p.pagamento?.finalCartao === 'string' ? p.pagamento.finalCartao.replace(/\D/g, '').slice(-4) : null,
      },
    });
  }
  return limpos;
}

const tamanhosIniciais = {};
for (const l of looks) {
  for (const p of l.pecas) {
    tamanhosIniciais[p.chave] = p.tamanhoPadrao;
  }
}

const estado = {
  centro: 0,
  foco: false,
  pino: null,
  painel: 'look',
  checkoutAberto: false,
  folhaAberta: false,
  autoplay: true,
  categoria: 'tudo',
  tamanhos: tamanhosIniciais,
  sacola: sanitizarSacola(lerJson(STORAGE_SACOLA, [])),
  pedidos: sanitizarPedidos(lerJson(STORAGE_PEDIDOS, [])),
};

const ouvintes = new Set();
const total = () => looks.length;

export const ler = () => estado;
export const lookAtual = () => looks[estado.centro];
export const tamanhoDaPeca = (chave) => estado.tamanhos[chave] || 'M';

export function assinar(fn) {
  ouvintes.add(fn);
  fn(estado, {});
  return () => ouvintes.delete(fn);
}

export function mudar(patch) {
  const antes = { ...estado };
  let mudou = false;
  for (const [k, v] of Object.entries(patch)) {
    if (!Object.hasOwn(estado, k)) continue;
    if (estado[k] !== v) {
      estado[k] = v;
      mudou = true;
    }
  }
  if (!mudou) return;
  if (patch.sacola) gravarJson(STORAGE_SACOLA, estado.sacola);
  if (patch.pedidos) gravarJson(STORAGE_PEDIDOS, estado.pedidos);
  for (const fn of ouvintes) fn(estado, antes);
}

export function definirTamanho(chave, tamanho) {
  const info = buscarPeca(chave);
  if (!info || !info.peca.tamanhos.includes(tamanho)) return;
  mudar({
    tamanhos: { ...estado.tamanhos, [chave]: tamanho },
  });
}

export const andar = (delta) =>
  mudar({
    centro: (((estado.centro + delta) % total()) + total()) % total(),
    pino: null,
    foco: false,
  });

export const irPara = (indice) => {
  const n = total();
  const alvo = ((indice % n) + n) % n;
  mudar({ centro: alvo, pino: null, foco: false });
};

export const abrirFoco = () => mudar({ foco: true, pino: null, autoplay: false });
export const fecharFoco = () => mudar({ foco: false, pino: null, folhaAberta: false });
export const ativarPino = (n) => mudar({ pino: n });

export function adicionarPeca(lookId, n, tamanhoExplicito = null) {
  const info = buscarPeca(`${lookId}-${n}`);
  if (!info) return;
  const candidato = tamanhoExplicito || tamanhoDaPeca(info.peca.chave);
  const tamanho = info.peca.tamanhos.includes(candidato) ? candidato : info.peca.tamanhoPadrao;
  const chaveItem = `${lookId}-${n}-${tamanho}`;
  const atual = [...estado.sacola];
  const idx = atual.findIndex(i => i.chave === chaveItem);
  if (idx >= 0) {
    if (atual[idx].qtd >= MAX_QTD_ITEM) return;
    atual[idx] = { ...atual[idx], qtd: atual[idx].qtd + 1 };
  } else {
    if (atual.length >= MAX_ITENS_SACOLA) return;
    atual.push({
      chave: chaveItem,
      tipo: 'peca',
      look: lookId,
      n,
      tamanho,
      qtd: 1,
    });
  }
  mudar({ sacola: atual });
}

export function adicionarConjunto(lookId) {
  const lookObj = looks.find(l => l.id === lookId);
  if (!lookObj) return;
  const tamanhosLook = lookObj.pecas.map(p => tamanhoDaPeca(p.chave)).join('/');
  const chaveItem = `${lookId}-conjunto-${tamanhosLook}`;
  const atual = [...estado.sacola];
  const idx = atual.findIndex(i => i.chave === chaveItem);
  if (idx >= 0) {
    if (atual[idx].qtd >= MAX_QTD_ITEM) return;
    atual[idx] = { ...atual[idx], qtd: atual[idx].qtd + 1 };
  } else {
    if (atual.length >= MAX_ITENS_SACOLA) return;
    atual.push({
      chave: chaveItem,
      tipo: 'conjunto',
      look: lookId,
      tamanho: tamanhosLook,
      qtd: 1,
    });
  }
  mudar({ sacola: atual });
}

export function alterarQtd(chaveItem, delta) {
  const atual = estado.sacola
    .map(i => (i.chave === chaveItem ? { ...i, qtd: Math.min(MAX_QTD_ITEM, i.qtd + delta) } : i))
    .filter(i => i.qtd > 0);
  mudar({ sacola: atual });
}

export function tirar(chaveItem) {
  alterarQtd(chaveItem, -1);
}

export function removerItem(chaveItem) {
  mudar({ sacola: estado.sacola.filter(i => i.chave !== chaveItem) });
}

export function limparSacola() {
  mudar({ sacola: [] });
}

export function registrarPedido(pedido) {
  const sanitizado = sanitizarPedidos([pedido]);
  mudar({
    pedidos: [...sanitizado, ...estado.pedidos].slice(0, MAX_PEDIDOS_SALVOS),
    sacola: [],
  });
}

export function abrirSacola() {
  mudar({ painel: 'sacola', folhaAberta: true });
}

export function abrirCheckout() {
  mudar({ checkoutAberto: true, autoplay: false });
}

export function fecharCheckout() {
  mudar({ checkoutAberto: false });
}

export const pecasNaSacola = (s = estado) =>
  s.sacola.reduce((t, i) => t + i.qtd * (i.tipo === 'conjunto' ? 3 : 1), 0);
