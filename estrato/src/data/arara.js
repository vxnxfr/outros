import { assetUrl } from './assets.js';
import { peca } from './loja.js';

export const ORDEM = ['01-1', '02-1', '03-1', '04-1'];

const MEDIDAS = {
  '01-1': { largura: 0.72, gancho: 0.08, x: 0.17 },
  '02-1': { largura: 0.74, gancho: 0.08, x: 0.39 },
  '03-1': { largura: 0.68, gancho: 0.08, x: 0.61 },
  '04-1': { largura: 0.66, gancho: 0.08, x: 0.83 },
};

export const pecasArara = ORDEM.map(chave => ({
  ...peca(chave),
  frente: assetUrl.araraFoto(chave, 'frente'),
  costas: assetUrl.araraFoto(chave, 'costas'),
  medida: MEDIDAS[chave],
}));
