import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd(), 'public', 'placeholders');

const ensureDir = dir => fs.mkdirSync(dir, { recursive: true });
const write = (rel, svg) => {
  const full = path.join(root, rel);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, svg.trim() + '\n', 'utf8');
};

const LOOKS = [
  {
    id: '01',
    nome: 'ESTRATO LIVRE',
    pele: '#8D5B42',
    cabelo: '#1A1817',
    top: '#D8C7AF',
    topDetalhe: '#BFA98B',
    bottom: '#3C3F44',
    bottomDetalhe: '#27292D',
    shoe: '#1D1B1A',
    sole: '#11100F',
    topTipo: 'jaqueta',
    bottomTipo: 'calca',
    shoeTipo: 'derbi',
    topNome: 'Jaqueta Workwear Areia',
    bottomNome: 'Calça Pleated Grafite',
    shoeNome: 'Derbi Tratorado Carvão',
  },
  {
    id: '02',
    nome: 'COBOGÃ“',
    pele: '#C68B67',
    cabelo: '#241E1B',
    top: '#B55336',
    topDetalhe: '#8F3E27',
    bottom: '#E6DEC9',
    bottomDetalhe: '#C9BFA5',
    shoe: '#ACA498',
    sole: '#E9E2D4',
    topTipo: 'moletom',
    bottomTipo: 'calca',
    shoeTipo: 'runner',
    topNome: 'Moletom Heavy Terracota',
    bottomNome: 'Calça Carpinteiro Cru',
    shoeNome: 'Runner Pedra',
  },
  {
    id: '03',
    nome: 'VIADUTO',
    pele: '#5A3828',
    cabelo: '#141312',
    top: '#5E6B52',
    topDetalhe: '#46523C',
    bottom: '#262523',
    bottomDetalhe: '#191816',
    shoe: '#543D30',
    sole: '#2B1F18',
    topTipo: 'camisa',
    bottomTipo: 'bermuda',
    shoeTipo: 'mule',
    topNome: 'Camisa Boxy Musgo',
    bottomNome: 'Bermuda Cargo Carvão',
    shoeNome: 'Mule Urbano Expresso',
  },
  {
    id: '04',
    nome: 'GALERIA',
    pele: '#D9A787',
    cabelo: '#2A231F',
    top: '#242321',
    topDetalhe: '#3B3936',
    bottom: '#93928D',
    bottomDetalhe: '#6F6E69',
    shoe: '#EFECE4',
    sole: '#D6D0C4',
    topTipo: 'camiseta',
    bottomTipo: 'calca',
    shoeTipo: 'low',
    topNome: 'Camiseta Heavy Lavada',
    bottomNome: 'Calça Parachute Cimento',
    shoeNome: 'Tênis Low Gelo',
  },
];

// 1. Modelos 2:3 (1024x1536 viewBox) â€” cabeça ~8%, solas ~94%
for (const l of LOOKS) {
  const isBermuda = l.bottomTipo === 'bermuda';
  const topSvg =
    l.topTipo === 'camisa' || l.topTipo === 'camiseta'
      ? `
        <path d="M356 348 L434 326 L590 326 L668 348 L718 486 L646 512 L622 446 L622 720 L402 720 L402 446 L378 512 L306 486 Z" fill="${l.top}" stroke="#181715" stroke-opacity="0.16" stroke-width="3"/>
        <path d="M476 326 Q512 358 548 326" fill="none" stroke="${l.topDetalhe}" stroke-width="6"/>
      `
      : `
        <path d="M342 350 L432 318 L592 318 L682 350 L724 696 L650 704 L630 456 L626 732 L398 732 L394 456 L374 704 L300 696 Z" fill="${l.top}" stroke="#181715" stroke-opacity="0.18" stroke-width="3"/>
        <line x1="512" y1="322" x2="512" y2="732" stroke="${l.topDetalhe}" stroke-width="4" stroke-opacity="0.7"/>
        <rect x="424" y="542" width="66" height="84" rx="4" fill="${l.topDetalhe}" fill-opacity="0.45"/>
        <rect x="534" y="542" width="66" height="84" rx="4" fill="${l.topDetalhe}" fill-opacity="0.45"/>
      `;

  const bottomSvg = isBermuda
    ? `
      <path d="M398 720 L626 720 L656 1052 L532 1058 L512 872 L492 1058 L368 1052 Z" fill="${l.bottom}" stroke="#181715" stroke-opacity="0.18" stroke-width="3"/>
      <rect x="378" y="838" width="46" height="96" rx="4" fill="${l.bottomDetalhe}"/>
      <rect x="600" y="838" width="46" height="96" rx="4" fill="${l.bottomDetalhe}"/>
      <!-- pernas visíveis -->
      <rect x="404" y="1054" width="66" height="296" rx="18" fill="${l.pele}"/>
      <rect x="554" y="1054" width="66" height="296" rx="18" fill="${l.pele}"/>
      <!-- meias -->
      <rect x="404" y="1282" width="66" height="70" fill="#EAE4D7"/>
      <rect x="554" y="1282" width="66" height="70" fill="#EAE4D7"/>
    `
    : `
      <path d="M396 720 L628 720 L664 1368 L536 1372 L512 910 L488 1372 L360 1368 Z" fill="${l.bottom}" stroke="#181715" stroke-opacity="0.18" stroke-width="3"/>
      <line x1="454" y1="734" x2="442" y2="1364" stroke="${l.bottomDetalhe}" stroke-width="4" stroke-opacity="0.65"/>
      <line x1="570" y1="734" x2="582" y2="1364" stroke="${l.bottomDetalhe}" stroke-width="4" stroke-opacity="0.65"/>
    `;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1536" width="1024" height="1536">
  <defs>
    <radialGradient id="sombra-${l.id}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#181715" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#181715" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#181715" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- Sombra de chão -->
  <ellipse cx="512" cy="1444" rx="215" ry="26" fill="url(#sombra-${l.id})"/>
  <!-- Mãos -->
  <rect x="316" y="694" width="44" height="62" rx="18" fill="${l.pele}"/>
  <rect x="664" y="694" width="44" height="62" rx="18" fill="${l.pele}"/>
  <!-- Calça / Bermuda -->
  ${bottomSvg}
  <!-- Calçados (sola em y=1444 = 94% de 1536) -->
  <path d="M362 1352 L484 1352 L488 1428 L338 1432 Q328 1400 362 1352 Z" fill="${l.shoe}"/>
  <rect x="336" y="1420" width="154" height="24" rx="8" fill="${l.sole}"/>
  <path d="M540 1352 L662 1352 Q696 1400 686 1432 L536 1428 Z" fill="${l.shoe}"/>
  <rect x="534" y="1420" width="154" height="24" rx="8" fill="${l.sole}"/>
  <!-- Pescoço e Cabeça (topo em y=123 = 8% de 1536) -->
  <rect x="480" y="264" width="64" height="72" rx="18" fill="${l.pele}"/>
  <ellipse cx="512" cy="212" rx="64" ry="82" fill="${l.pele}"/>
  <path d="M446 202 Q448 122 512 122 Q576 122 578 202 Q554 156 512 158 Q470 156 446 202 Z" fill="${l.cabelo}"/>
  <!-- Top -->
  ${topSvg}
  <!-- Tag editorial discreta no canto inferior -->
  <text x="512" y="1504" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" letter-spacing="4" fill="#6C665E" opacity="0.65">ESTRATO · LOOK ${l.id} · ${l.nome}</text>
</svg>`;
  write(`looks/${l.id}.svg`, svg);
}

// 2. Peças 4:5 (800x1000) + Calçado largo 3:2 (900x600) + Arara frente/costas
function hangerSvg() {
  return `
    <path d="M400 120 C400 94 426 84 426 106 C426 122 400 128 400 144" fill="none" stroke="#8C7E6A" stroke-width="10" stroke-linecap="round"/>
    <path d="M220 226 L400 144 L580 226" fill="none" stroke="#A6825B" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

function garmentSvg(l, n, lado = 'frente', transparent = false) {
  const bg = transparent ? '' : `<rect width="800" height="1000" fill="#EAE4D7"/>`;
  if (n === 1) {
    const isShort = l.topTipo === 'camisa' || l.topTipo === 'camiseta';
    const body = isShort
      ? `<path d="M210 232 L322 198 L478 198 L590 232 L670 398 L572 440 L544 366 L544 780 L256 780 L256 366 L228 440 L130 398 Z" fill="${l.top}" stroke="#181715" stroke-opacity="0.15" stroke-width="4"/>`
      : `<path d="M190 236 L320 194 L480 194 L610 236 L678 690 L586 704 L558 386 L552 802 L248 802 L242 386 L214 704 L122 690 Z" fill="${l.top}" stroke="#181715" stroke-opacity="0.15" stroke-width="4"/>`;
    const details =
      lado === 'costas'
        ? `<path d="M300 290 H500" stroke="${l.topDetalhe}" stroke-width="5" stroke-opacity="0.5"/>
           <rect x="360" y="340" width="80" height="10" rx="5" fill="${l.topDetalhe}" opacity="0.6"/>`
        : isShort
          ? `<path d="M352 198 Q400 242 448 198" fill="none" stroke="${l.topDetalhe}" stroke-width="10"/>`
          : `<line x1="400" y1="200" x2="400" y2="800" stroke="${l.topDetalhe}" stroke-width="6"/>
             <rect x="284" y="540" width="84" height="106" rx="6" fill="${l.topDetalhe}" fill-opacity="0.45"/>
             <rect x="432" y="540" width="84" height="106" rx="6" fill="${l.topDetalhe}" fill-opacity="0.45"/>`;
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  ${bg}
  ${hangerSvg()}
  ${body}
  ${details}
  ${transparent ? '' : `<text x="400" y="924" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" letter-spacing="3" fill="#6C665E">${l.topNome.toUpperCase()}</text>`}
</svg>`;
  }

  if (n === 2) {
    const isBermuda = l.bottomTipo === 'bermuda';
    const shape = isBermuda
      ? `<path d="M240 230 H560 L608 660 L432 668 L400 440 L368 668 L192 660 Z" fill="${l.bottom}" stroke="#181715" stroke-opacity="0.16" stroke-width="4"/>`
      : `<path d="M240 220 H560 L604 846 L428 854 L400 450 L372 854 L196 846 Z" fill="${l.bottom}" stroke="#181715" stroke-opacity="0.16" stroke-width="4"/>`;
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  ${bg}
  <rect x="226" y="196" width="348" height="22" rx="6" fill="#A6825B"/>
  ${shape}
  <rect x="240" y="220" width="320" height="34" fill="${l.bottomDetalhe}"/>
  <text x="400" y="924" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" letter-spacing="3" fill="#6C665E">${l.bottomNome.toUpperCase()}</text>
</svg>`;
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <rect width="800" height="1000" fill="#FAF7F0"/>
  <ellipse cx="400" cy="645" rx="235" ry="26" fill="#181715" fill-opacity="0.12"/>
  <path d="M180 572 C220 510 296 420 356 420 C406 420 442 478 518 492 C588 504 624 530 624 576 L176 588 Z" fill="${l.shoe}" stroke="#181715" stroke-opacity="0.18" stroke-width="4"/>
  <rect x="172" y="578" width="456" height="46" rx="14" fill="${l.sole}"/>
  <text x="400" y="924" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" letter-spacing="3" fill="#6C665E">${l.shoeNome.toUpperCase()}</text>
</svg>`;
}

for (const l of LOOKS) {
  write(`pecas/${l.id}-1.svg`, garmentSvg(l, 1));
  write(`pecas/${l.id}-2.svg`, garmentSvg(l, 2));
  write(`pecas/${l.id}-3.svg`, garmentSvg(l, 3));
  write(
    `pecas/${l.id}-3-largo.svg`,
    `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
  <rect width="900" height="600" fill="#FAF7F0"/>
  <ellipse cx="450" cy="436" rx="260" ry="24" fill="#181715" fill-opacity="0.12"/>
  <path d="M210 364 C254 294 334 206 398 206 C448 206 488 264 568 278 C642 292 686 318 686 368 L206 382 Z" fill="${l.shoe}" stroke="#181715" stroke-opacity="0.18" stroke-width="4"/>
  <rect x="202" y="370" width="488" height="48" rx="14" fill="${l.sole}"/>
</svg>`,
  );
  write(`arara/${l.id}-1-frente.svg`, garmentSvg(l, 1, 'frente', true));
  write(`arara/${l.id}-1-costas.svg`, garmentSvg(l, 1, 'costas', true));
}

// 3. Cenas Em Movimento (16:9 e 9:16)
const MOVS = [
  {
    id: 'entardecer',
    bg1: '#D58C5E',
    bg2: '#5B392C',
    accent: '#B55336',
    garment: '#B55336',
    pants: '#E6DEC9',
    label: 'ENTARDECER · LOOK 02 COBOGÃ“',
  },
  {
    id: 'noite',
    bg1: '#2A2D34',
    bg2: '#111214',
    accent: '#D97B48',
    garment: '#242321',
    pants: '#93928D',
    label: 'NOITE · LOOK 04 GALERIA',
  },
];

for (const m of MOVS) {
  write(
    `movimento/${m.id}.svg`,
    `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <linearGradient id="mv-${m.id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${m.bg1}"/>
      <stop offset="100%" stop-color="${m.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#mv-${m.id})"/>
  <!-- Linhas arquitetÃ´nicas e panning -->
  <g opacity="0.22" stroke="#FAF7F0" stroke-width="3">
    <line x1="0" y1="260" x2="1920" y2="260"/>
    <line x1="0" y1="320" x2="1420" y2="320"/>
    <line x1="400" y1="740" x2="1920" y2="740"/>
    <line x1="0" y1="810" x2="1920" y2="810"/>
  </g>
  <g opacity="0.16" fill="#FAF7F0">
    <rect x="140" y="140" width="420" height="940"/>
    <rect x="1320" y="210" width="480" height="870"/>
  </g>
  <!-- Silhueta em passo rápido no centro -->
  <g transform="translate(810, 210)">
    <ellipse cx="150" cy="770" rx="180" ry="26" fill="#000" opacity="0.35"/>
    <path d="M90 290 L220 290 L265 730 L175 735 L150 470 L95 735 L15 720 Z" fill="${m.pants}"/>
    <path d="M68 120 L222 120 L256 320 L74 320 Z" fill="${m.garment}"/>
    <circle cx="152" cy="64" r="44" fill="#C99676"/>
  </g>
  <rect x="80" y="64" width="380" height="2" fill="${m.accent}"/>
  <text x="80" y="106" font-family="system-ui, sans-serif" font-size="22" letter-spacing="4" fill="#FAF7F0" opacity="0.72">${m.label}</text>
</svg>`,
  );

  write(
    `movimento/${m.id}-celular.svg`,
    `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <linearGradient id="mvc-${m.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${m.bg1}"/>
      <stop offset="100%" stop-color="${m.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#mvc-${m.id})"/>
  <g opacity="0.18" stroke="#FAF7F0" stroke-width="3">
    <line x1="0" y1="480" x2="1080" y2="480"/>
    <line x1="0" y1="1380" x2="1080" y2="1380"/>
  </g>
  <g transform="translate(390, 520)">
    <ellipse cx="150" cy="820" rx="180" ry="26" fill="#000" opacity="0.35"/>
    <path d="M90 290 L220 290 L265 770 L175 775 L150 480 L95 775 L15 760 Z" fill="${m.pants}"/>
    <path d="M68 120 L222 120 L256 320 L74 320 Z" fill="${m.garment}"/>
    <circle cx="152" cy="64" r="44" fill="#C99676"/>
  </g>
</svg>`,
  );
}

// 4. Cenas Fora do Provador (21:9 e 4:5)
const RUAS = [
  { id: 'praca', look: '01', bg: '#C6BEB0', wall: '#A89F91', top: '#D8C7AF', bottom: '#3C3F44', label: 'PRAÃ‡A DAS ARTES' },
  { id: 'cobogo', look: '02', bg: '#D2C5B4', wall: '#B8A895', top: '#B55336', bottom: '#E6DEC9', label: 'FACHADA COBOGÃ“' },
  { id: 'viaduto', look: '03', bg: '#9AA09A', wall: '#6F7570', top: '#5E6B52', bottom: '#262523', label: 'PASSARELA DO VIADUTO' },
];

for (const r of RUAS) {
  write(
    `rua/${r.id}.svg`,
    `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 900" width="2100" height="900">
  <rect width="2100" height="900" fill="${r.bg}"/>
  <rect x="0" y="0" width="1240" height="680" fill="${r.wall}" opacity="0.55"/>
  <rect x="0" y="680" width="2100" height="220" fill="#2A2825" opacity="0.16"/>
  <!-- Vão arquitetÃ´nico no fundo -->
  <rect x="1380" y="120" width="460" height="560" fill="#FAF7F0" opacity="0.22"/>
  <g transform="translate(870, 140)">
    <ellipse cx="180" cy="675" rx="140" ry="18" fill="#181715" opacity="0.22"/>
    <path d="M110 270 H250 L270 660 H205 L180 430 L155 660 H90 Z" fill="${r.bottom}"/>
    <path d="M90 120 H270 L295 290 H65 Z" fill="${r.top}"/>
    <circle cx="180" cy="64" r="40" fill="#A67458"/>
  </g>
  <text x="90" y="820" font-family="system-ui, sans-serif" font-size="24" letter-spacing="5" fill="#181715" opacity="0.55">ESTRATO · ${r.label} · LOOK ${r.look}</text>
</svg>`,
  );

  write(
    `rua/${r.id}-retrato.svg`,
    `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1125" width="900" height="1125">
  <rect width="900" height="1125" fill="${r.bg}"/>
  <rect x="0" y="0" width="560" height="860" fill="${r.wall}" opacity="0.5"/>
  <rect x="0" y="860" width="900" height="265" fill="#2A2825" opacity="0.16"/>
  <g transform="translate(270, 210)">
    <ellipse cx="180" cy="720" rx="140" ry="18" fill="#181715" opacity="0.22"/>
    <path d="M110 270 H250 L270 700 H205 L180 430 L155 700 H90 Z" fill="${r.bottom}"/>
    <path d="M90 120 H270 L295 290 H65 Z" fill="${r.top}"/>
    <circle cx="180" cy="64" r="40" fill="#A67458"/>
  </g>
</svg>`,
  );
}

console.log('Placeholders ESTRATO gerados em:', root);

