import { assetUrl } from './assets.js';
import { peca } from './loja.js';

const cena = (id, look, legenda, alt, pontos) => ({
  id,
  look,
  legenda,
  alt,
  desktop1920: assetUrl.ruaDesktop(id, 1920),
  desktop2880: assetUrl.ruaDesktop(id, 2880),
  retrato: assetUrl.ruaRetrato(id),
  pontos: pontos.map(pt => ({ ...pt, dados: peca(pt.peca) })),
});

export const fotosRua = [
  cena(
    'praca',
    '01',
    'Monólito · Praça das Artes, centro de São Paulo',
    'Editorial na praça de concreto com modelo vestindo Jaqueta Workwear Areia e Calça Pleated Grafite',
    [
      { peca: '01-1', x: 46, y: 34 },
      { peca: '01-2', x: 52, y: 63 },
      { peca: '01-3', x: 48, y: 84 },
    ],
  ),
  cena(
    'cobogo',
    '02',
    'Cobogó · Fachada vazada sob sol da tarde',
    'Editorial diante de parede de cobogó com modelo vestindo Moletom Heavy Terracota e Runner Pedra',
    [
      { peca: '02-1', x: 48, y: 35 },
      { peca: '02-2', x: 51, y: 64 },
      { peca: '02-3', x: 49, y: 83 },
    ],
  ),
  cena(
    'viaduto',
    '03',
    'Viaduto · Passarela metálica e sombra geométrica',
    'Editorial em passarela urbana com modelo vestindo Camisa Boxy Musgo e Bermuda Cargo Carvão',
    [
      { peca: '03-1', x: 47, y: 33 },
      { peca: '03-2', x: 52, y: 61 },
      { peca: '03-3', x: 48, y: 84 },
    ],
  ),
];
