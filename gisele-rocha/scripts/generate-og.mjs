import sharp from 'sharp';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const PORTRAIT = resolve(ROOT, 'public/img/gisele-retrato.webp');
const OUT = resolve(ROOT, 'public/img/og-cover.jpg');

async function generateOg() {
  const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#08070a"/>
        <stop offset="100%" stop-color="#140d15"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.72" cy="0.45" r="0.52">
        <stop offset="0%" stop-color="#c92a42" stop-opacity="0.34"/>
        <stop offset="60%" stop-color="#d6b07a" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#08070a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect width="1200" height="630" fill="url(#glow)"/>
    <rect x="44" y="44" width="1112" height="542" rx="18" fill="none" stroke="#d6b07a" stroke-opacity="0.24" stroke-width="1.5"/>

    <text x="86" y="128" fill="#d6b07a" font-family="Consolas, monospace" font-size="16" letter-spacing="4">PORTFÓLIO EXECUTIVO · 2001 – 2026</text>
    <text x="86" y="232" fill="#f5efe8" font-family="Georgia, serif" font-size="68">Gisele Ferreira</text>
    <text x="86" y="308" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="72">Rocha.</text>

    <line x1="86" y1="354" x2="460" y2="354" stroke="#c92a42" stroke-width="2"/>

    <text x="86" y="406" fill="#c9c0b9" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600">Comunicação Estratégica &amp; Marketing</text>
    <text x="86" y="446" fill="#9e958e" font-family="Segoe UI, Arial, sans-serif" font-size="20">Branding · Captação · Eventos Corporativos · Endomarketing</text>

    <text x="86" y="534" fill="#d6b07a" font-family="Consolas, monospace" font-size="16" letter-spacing="2">SÃO PAULO, SP · +15 ANOS DE LIDERANÇA</text>
  </svg>`;

  const portraitBuf = await sharp(PORTRAIT)
    .resize({ height: 590 })
    .toBuffer();

  const meta = await sharp(portraitBuf).metadata();
  const leftPos = Math.round(1156 - (meta.width || 440));
  const topPos = 630 - (meta.height || 590);

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: portraitBuf, left: leftPos, top: topPos }])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(OUT);

  console.log('OG cover gerada em:', OUT);
}

generateOg().catch((err) => {
  console.error(err);
  process.exit(1);
});
