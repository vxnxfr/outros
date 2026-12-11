import { assetUrl } from './assets.js';

export const movimento = {
  rotulo: 'Em movimento',
  titulo: 'A cidade não para',
  lente: { x: 0.5, y: 0.52 },
  cenas: [
    {
      id: 'entardecer',
      legenda: 'Look 02 · Cobogó atravessando o entardecer de concreto quente.',
      peca: '02-1',
      foco: '50% 42%',
      alt: 'Modelo correndo com moletom terracota Cobogó e calça carpinteiro crua em área externa de concreto no fim da tarde',
      desktop1920: assetUrl.movimentoDesktop('entardecer', 1920),
      desktop2880: assetUrl.movimentoDesktop('entardecer', 2880),
      celular: assetUrl.movimentoCelular('entardecer'),
    },
    {
      id: 'noite',
      legenda: 'Look 04 · Galeria em passo rápido sob a iluminação da avenida.',
      peca: '04-1',
      foco: '50% 40%',
      alt: 'Modelo caminhando rápido à noite vestindo camiseta heavy preta estonada e calça parachute cinza cimento sob luzes urbanas',
      desktop1920: assetUrl.movimentoDesktop('noite', 1920),
      desktop2880: assetUrl.movimentoDesktop('noite', 2880),
      celular: assetUrl.movimentoCelular('noite'),
    },
  ],
};
