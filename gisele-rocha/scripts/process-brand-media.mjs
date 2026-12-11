import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'raw-assets/brands');
const IMG_OUT = resolve(ROOT, 'public/img');
const LOGO_OUT = resolve(ROOT, 'public/img/logos');

mkdirSync(IMG_OUT, { recursive: true });
mkdirSync(LOGO_OUT, { recursive: true });

const VIGNETTE_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
    <defs>
      <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#08070a" stop-opacity="0.22"/>
        <stop offset="55%" stop-color="#08070a" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#08070a" stop-opacity="0.58"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#v)"/>
  </svg>`,
);

async function processPhoto(srcName, outName, position = 'attention') {
  await sharp(resolve(SRC, srcName))
    .resize(1280, 800, { fit: 'cover', position })
    .modulate({ brightness: 0.94, saturation: 0.96 })
    .composite([{ input: VIGNETTE_SVG, blend: 'over' }])
    .webp({ quality: 90 })
    .toFile(resolve(IMG_OUT, outName));
  console.log('Foto salva:', outName);
}

async function main() {
  // Fotos reais das 4 organizações
  await processPhoto('cand-anhembi-historia.jpg', 'case-anhembi.webp', 'center');
  await processPhoto('cand-fipecafi-auditorio.jpg', 'case-fipecafi.webp', 'center');
  await processPhoto('cand-trevisan-sede1.jpg', 'case-trevisan.webp', 'attention');
  await processPhoto('cand-futura-01.png', 'case-futura.webp', 'attention');

  // Logotipos oficiais em public/img/logos/
  await sharp(resolve(SRC, 'logo-anhembi.png'))
    .trim()
    .resize({ height: 96, withoutEnlargement: true })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(resolve(LOGO_OUT, 'logo-anhembi.webp'));
  console.log('Logo salvo: logo-anhembi.webp');

  writeFileSync(resolve(LOGO_OUT, 'logo-fipecafi.svg'), readFileSync(resolve(SRC, 'logo-fipecafi.svg'), 'utf8'));
  console.log('Logo salvo: logo-fipecafi.svg');

  writeFileSync(resolve(LOGO_OUT, 'logo-trevisan.svg'), readFileSync(resolve(SRC, 'logo-trevisan.svg'), 'utf8'));
  console.log('Logo salvo: logo-trevisan.svg');

  // Converter preenchimento preto do logo FuturaIM para branco marfim para contraste uniforme sobre selo escuro
  const futuraSvg = readFileSync(resolve(SRC, 'logo-futura.svg'), 'utf8').replace(/#010202/gi, '#f5efe8');
  writeFileSync(resolve(LOGO_OUT, 'logo-futura.svg'), futuraSvg);
  console.log('Logo salvo: logo-futura.svg');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
