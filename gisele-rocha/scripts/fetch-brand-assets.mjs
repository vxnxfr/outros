import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve(import.meta.dirname, '../raw-assets/brands');
mkdirSync(OUT, { recursive: true });

async function fetchPageImages(label, url) {
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      signal: AbortSignal.timeout(12000),
    });
    const html = await r.text();
    const urls = new Set();
    for (const m of html.matchAll(/(?:src|data-src|data-lazy-src)=["']([^"']+\.(?:png|jpg|jpeg|webp|svg)(?:\?[^"']*)?)["']/gi)) {
      try {
        urls.add(new URL(m[1], url).href);
      } catch {}
    }
    console.log(`\n=== ${label} (${r.status}) ===`);
    for (const u of urls) {
      if (!/favicon|cropped-|32x32|192x192|180x180|data:image/i.test(u)) {
        console.log(' ', u);
      }
    }
  } catch (e) {
    console.log('ERR', label, e.message);
  }
}

async function downloadFile(url, filename) {
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) {
      console.log('FAIL DL', filename, r.status);
      return;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    writeFileSync(resolve(OUT, filename), buf);
    console.log('OK DL', filename, buf.length, 'bytes');
  } catch (e) {
    console.log('ERR DL', filename, e.message);
  }
}

async function main() {
  await fetchPageImages('anhembi_historia', 'https://www.clubeanhembi.com.br/institucional/historia');
  await fetchPageImages('anhembi_mapa', 'https://www.clubeanhembi.com.br/institucional/mapa-do-clube');
  await fetchPageImages('fipecafi_sobre', 'https://fipecafi.org/sobre-nos');
  await fetchPageImages('fipecafi_historia', 'https://fipecafi.org/Nossa-historia');
  await fetchPageImages('trevisan_sede', 'https://trevisan.edu.br/conheca-a-sede-da-trevisan-escola-de-negocios-em-sao-paulo/');

  // Baixar os 4 logotipos já descobertos + fotos candidatas iniciais
  await downloadFile('https://www.clubeanhembi.com.br/html/images/logos/logo-anhembi-horizontal.png', 'logo-anhembi.png');
  await downloadFile('https://fipecafi.org/assets/imagesNova/logotipo.svg', 'logo-fipecafi.svg');
  await downloadFile('https://trevisan.edu.br/wp-content/uploads/2025/12/group-1.svg', 'logo-trevisan.svg');
  await downloadFile('https://wbl.blob.core.windows.net/public/logo-futuraim.svg', 'logo-futura.svg');

  await downloadFile('https://www.clubeanhembi.com.br/files/imagens/home/65.jpg', 'cand-anhembi-65.jpg');
  await downloadFile('https://fipecafi.org/assets/imagesNova/hero_educacao_executiva.png', 'cand-fipecafi-hero.png');
  await downloadFile('https://trevisan.edu.br/wp-content/uploads/2026/06/trevisan_01-jpg-650x433.jpeg', 'cand-trevisan-01.jpg');
  await downloadFile('https://wbl.blob.core.windows.net/public/0702-dia-do-grafico.png', 'cand-futura-01.png');
}

main();
