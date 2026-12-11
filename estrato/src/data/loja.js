import { looks } from './looks.js';
import { assetUrl } from './assets.js';

export const categorias = [
  { id: 'tudo', rotulo: 'Tudo', singular: 'Peça', fotos: ['01-1', '04-3'] },
  { id: 'jaquetas', rotulo: 'Jaquetas & Camisas', singular: 'Parte de cima', fotos: ['01-1', '03-1'] },
  { id: 'moletons', rotulo: 'Moletons & Malhas', singular: 'Malha', fotos: ['02-1', '04-1'] },
  { id: 'calcas', rotulo: 'Calças', singular: 'Calça', fotos: ['01-2', '02-2'] },
  { id: 'bermudas', rotulo: 'Bermudas', singular: 'Bermuda', fotos: ['03-2', '04-2'] },
  { id: 'calcados', rotulo: 'Calçados', singular: 'Calçado', fotos: ['02-3', '01-3'] },
];

export const CATEGORIA_INICIAL = 'tudo';

export const vitrine = [
  { peca: '01-1', categoria: 'jaquetas', etiqueta: 'Envio em 24h' },
  { peca: '02-3', categoria: 'calcados', etiqueta: 'Novo' },
  { peca: '02-1', categoria: 'moletons', etiqueta: 'Envio em 24h' },
  { peca: '01-2', categoria: 'calcas', etiqueta: 'Últimas unidades' },
  { peca: '03-1', categoria: 'jaquetas', etiqueta: 'Envio em 24h' },
  { peca: '04-3', categoria: 'calcados', etiqueta: 'Envio em 24h' },
  { peca: '02-2', categoria: 'calcas', etiqueta: 'Envio em 48h' },
  { peca: '04-1', categoria: 'moletons', etiqueta: 'Envio em 24h' },
  { peca: '01-3', categoria: 'calcados', etiqueta: 'Tiragem limitada' },
  { peca: '04-2', categoria: 'calcas', etiqueta: 'Envio em 24h' },
  { peca: '03-2', categoria: 'bermudas', etiqueta: 'Envio em 24h' },
  { peca: '03-3', categoria: 'calcados', etiqueta: 'Envio em 48h' },
];

export function peca(chave) {
  const [id, n] = chave.split('-');
  const indice = looks.findIndex(l => l.id === id);
  const look = looks[indice];
  const p = look.pecas[Number(n) - 1];
  const item = vitrine.find(v => v.peca === chave);
  return {
    chave,
    look: id,
    indice,
    lookNome: look.nome,
    n: p.n,
    nome: p.nome,
    preco: p.preco,
    alt: p.fotoAlt,
    selo: p.selo,
    composicao: p.composicao,
    tamanhos: p.tamanhos,
    tamanhoPadrao: p.tamanhoPadrao,
    categoria: item?.categoria,
    etiqueta: p.selo || item?.etiqueta || '',
    card: assetUrl.pecaCard(chave),
    largo: p.n === 3 ? assetUrl.pecaLargo(chave) : null,
  };
}

export const pecasDa = id => vitrine.filter(v => id === 'tudo' || v.categoria === id).map(v => peca(v.peca));
export const contagem = id => pecasDa(id).length;
