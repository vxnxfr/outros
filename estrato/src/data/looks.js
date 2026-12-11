import { assetUrl } from './assets.js';

const largo = typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px)').matches;
const precisa = typeof innerHeight !== 'undefined' ? 0.623 * 1.205 * innerHeight * (devicePixelRatio || 1) : 1024;
const RECORTE_LARG = largo && precisa > 1700 ? 1536 : 1024;

const TAMANHOS_ROUPA = ['P', 'M', 'G', 'GG'];
const TAMANHOS_CALCADO = ['38', '39', '40', '41', '42', '43', '44'];

const look = ({ id, nome, conceito, alt, pecas }) => ({
  id,
  nome,
  conceito,
  alt,
  recorte: assetUrl.lookRecorte(id, RECORTE_LARG),
  pecas: pecas.map((p, i) => ({
    ...p,
    n: i + 1,
    chave: `${id}-${i + 1}`,
    foto: assetUrl.lookProduto(id, i + 1),
    fundo: i === 2 ? 'branco' : 'cabide',
    tamanhos: p.tamanhos || (i === 2 ? TAMANHOS_CALCADO : TAMANHOS_ROUPA),
    tamanhoPadrao: i === 2 ? '41' : 'M',
  })),
});

export const looks = [
  look({
    id: '01',
    nome: 'Monólito',
    conceito: 'Areia estruturada · Grafite · Couro carvão',
    alt: 'Modelo em corpo inteiro vestindo jaqueta workwear areia de sarja pesada, calça pleated grafite ampla e derbi tratorado em couro carvão.',
    pecas: [
      {
        tipo: 'jaqueta',
        nome: 'Jaqueta Workwear ESTRATO Areia',
        preco: 689,
        pino: { x: 58, y: 31 },
        selo: 'Lote 01',
        composicao: 'Sarja 100% algodão 420g/m²',
        fotoAlt: 'Jaqueta workwear bege areia em sarja pesada com bolsos frontais no cabide',
      },
      {
        tipo: 'calca',
        nome: 'Calça Pleated ESTRATO Grafite',
        preco: 479,
        pino: { x: 43, y: 61 },
        selo: null,
        composicao: 'Alfaiataria pesada algodão e linho',
        fotoAlt: 'Calça de pregas largas cinza grafite no cabide',
      },
      {
        tipo: 'calcado',
        nome: 'Derbi Tratorado ESTRATO Carvão',
        preco: 849,
        pino: { x: 39, y: 91 },
        selo: null,
        composicao: 'Couro bovino fosco com solado vibram',
        fotoAlt: 'Par de sapatos derbi em couro preto carvão com sola tratorada',
      },
    ],
  }),
  look({
    id: '02',
    nome: 'Cobogó',
    conceito: 'Terracota pesada · Cru natural · Camurça pedra',
    alt: 'Modelo em corpo inteiro vestindo moletom heavy terracota sem estampa, calça carpinteiro algodão cru e tênis runner em camurça pedra.',
    pecas: [
      {
        tipo: 'moletom',
        nome: 'Moletom Heavy ESTRATO Terracota',
        preco: 459,
        pino: { x: 59, y: 30 },
        selo: 'Destaque',
        composicao: 'Moletom felpado 500g/m² 100% algodão',
        fotoAlt: 'Moletom terracota estruturado de ombro caído no cabide',
      },
      {
        tipo: 'calca',
        nome: 'Calça Carpinteiro ESTRATO Cru',
        preco: 429,
        pino: { x: 42, y: 61 },
        selo: null,
        composicao: 'Lona crua 14oz não tingida',
        fotoAlt: 'Calça carpinteiro em lona off-white crua com pesponto aparente no cabide',
      },
      {
        tipo: 'tenis',
        nome: 'Runner ESTRATO Pedra',
        preco: 729,
        pino: { x: 38.5, y: 91 },
        selo: 'Novo',
        composicao: 'Camurça e mesh técnico respirável',
        fotoAlt: 'Par de tênis runner cinza pedra e areia em camurça e tela',
      },
    ],
  }),
  look({
    id: '03',
    nome: 'Viaduto',
    conceito: 'Musgo lavado · Carvão · Camurça expresso',
    alt: 'Modelo em corpo inteiro vestindo camisa boxy verde musgo, bermuda cargo ampla carvão e mule urbano em camurça café expresso.',
    pecas: [
      {
        tipo: 'camisa',
        nome: 'Camisa Boxy ESTRATO Musgo',
        preco: 369,
        pino: { x: 57, y: 31 },
        selo: null,
        composicao: 'Popeline encorpada 100% algodão lavado',
        fotoAlt: 'Camisa de corte quadrado verde musgo de manga curta no cabide',
      },
      {
        tipo: 'bermuda',
        nome: 'Bermuda Cargo ESTRATO Carvão',
        preco: 349,
        pino: { x: 43, y: 62 },
        selo: null,
        composicao: 'Ripstop de algodão resistente',
        fotoAlt: 'Bermuda cargo ampla preta carvão abaixo do joelho no cabide',
      },
      {
        tipo: 'calcado',
        nome: 'Mule Urbano ESTRATO Expresso',
        preco: 589,
        pino: { x: 39, y: 91 },
        selo: null,
        composicao: 'Camurça hidrofugada com palmilha anatômica',
        fotoAlt: 'Par de mules urbanos em camurça marrom café expresso com sola grossa',
      },
    ],
  }),
  look({
    id: '04',
    nome: 'Galeria',
    conceito: 'Preto estonado · Cimento · Couro gelo',
    alt: 'Modelo em corpo inteiro vestindo camiseta heavy preto estonado, calça parachute cinza cimento e tênis low minimalista branco gelo.',
    pecas: [
      {
        tipo: 'camiseta',
        nome: 'Camiseta Heavy ESTRATO Lavada',
        preco: 259,
        pino: { x: 57, y: 31 },
        selo: null,
        composicao: 'Meia malha 320g/m² tingimento reativo',
        fotoAlt: 'Camiseta preta lavada de gramatura alta com gola grossa no cabide',
      },
      {
        tipo: 'calca',
        nome: 'Calça Parachute ESTRATO Cimento',
        preco: 449,
        pino: { x: 43, y: 61 },
        selo: 'Novo',
        composicao: 'Nylon fosco com algodão orgânico',
        fotoAlt: 'Calça parachute cinza cimento com pregas no joelho e ajuste na barra no cabide',
      },
      {
        tipo: 'tenis',
        nome: 'Tênis Low ESTRATO Gelo',
        preco: 699,
        pino: { x: 38.5, y: 91 },
        selo: null,
        composicao: 'Couro napa macio com solado caixa costurado',
        fotoAlt: 'Par de tênis minimalistas de perfil baixo em couro branco gelo',
      },
    ],
  }),
];

export const DESCONTO_CONJUNTO = 0.1;

export const soma = l => l.pecas.reduce((t, p) => t + p.preco, 0);
export const precoConjunto = l => Math.round(soma(l) * (1 - DESCONTO_CONJUNTO) * 100) / 100;

export const reais = v =>
  `R$ ${Number(v).toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export function buscarPeca(chave) {
  const [lookId, nStr] = String(chave).split('-');
  const indice = looks.findIndex(l => l.id === lookId);
  if (indice < 0) return null;
  const lookObj = looks[indice];
  const p = lookObj.pecas[Number(nStr) - 1];
  if (!p) return null;
  return { look: lookObj, indice, peca: p };
}
