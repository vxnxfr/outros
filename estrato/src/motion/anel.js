// Fila em arco de 5 vagas (−2 a +2) para os 4 looks da ESTRATO.
export const VAGAS_N = 2;
export const PES_CENTRO = { desktop: 86.7, celular: 83 };

const DESKTOP = [
  { eixo: 0, escala: 1 },
  { eixo: 31, escala: 0.85 },
  { eixo: 43, escala: 0.67 },
];

const CELULAR = [
  { eixo: 0, escala: 1 },
  { eixo: 42, escala: 0.86 },
  { eixo: 50, escala: 0.72 },
];

const lerp = (a, b, t) => a + (b - a) * t;

function linear(tabela, a, chave) {
  const i = Math.min(Math.floor(a), VAGAS_N);
  const j = Math.min(i + 1, VAGAS_N);
  return lerp(tabela[i][chave], tabela[j][chave], Math.min(a - i, 1));
}

export const FANTASMA = 0.36;

function opacidade(a, celular) {
  if (celular) return a <= 1 ? 1 : a >= 1.55 ? 0 : 1 - (a - 1) / 0.55;
  if (a <= 1.5) return 1;
  if (a <= 2) return lerp(1, FANTASMA, (a - 1.5) / 0.5);
  if (a <= 2.2) return lerp(FANTASMA, 0, (a - 2) / 0.2);
  return 0;
}

export function vaga(v, celular = false) {
  const tabela = celular ? CELULAR : DESKTOP;
  const a = Math.min(Math.abs(v), VAGAS_N);
  const lado = Math.sign(v);
  return {
    x: 50 + lado * linear(tabela, a, 'eixo'),
    escala: linear(tabela, a, 'escala'),
    opacidade: opacidade(Math.abs(v), celular),
    z: Math.round((VAGAS_N + 1 - Math.abs(v)) * 10),
  };
}

export const lookDaVaga = (centro, k, total) => (((centro + k) % total) + total) % total;

export function caminho(a, b, total) {
  let d = (((b - a) % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}
