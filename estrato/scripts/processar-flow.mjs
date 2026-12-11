import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rawDir = path.resolve('.import_raw');
const pubDir = path.resolve('public');
const files = fs.readdirSync(rawDir);

function findById(hexId) {
  const match = files.find(f => f.includes(hexId));
  if (!match) throw new Error(`Arquivo não encontrado para ID: ${hexId}`);
  return path.join(rawDir, match);
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

/**
 * Preserva 100% dos pixels originais do modelo e das roupas, aplicando apenas
 * um feathering suave nas bordas externas vazias (0..13% e 87..100% no eixo X,
 * 0..3% e 97..100% no eixo Y) para integração invisível sobre --fundo (#F5F1E8).
 */
async function processarModeloComFeather(srcPath, width, height) {
  const { data, info } = await sharp(srcPath)
    .resize(width, height, { fit: 'cover', position: 'center' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const mx = w * 0.13;
  const my = h * 0.03;

  const smoothstep = (t) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  for (let y = 0; y < h; y++) {
    const ay = y < my ? smoothstep(y / my) : y > h - my ? smoothstep((h - 1 - y) / my) : 1;
    for (let x = 0; x < w; x++) {
      const ax = x < mx ? smoothstep(x / mx) : x > w - mx ? smoothstep((w - 1 - x) / mx) : 1;
      const alpha = Math.round(255 * Math.min(ax, ay));
      data[(y * w + x) * 4 + 3] = alpha;
    }
  }

  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 100 })
    .toBuffer();
}

async function salvar(outRel, buf) {
  const out = path.join(pubDir, outRel);
  ensureDir(out);
  await fs.promises.writeFile(out, buf);
}

async function salvarResize(srcPath, outRel, w, h, { fit = 'cover', background = null, quality = 86, flop = false } = {}) {
  let pipe = sharp(srcPath).resize(w, h, {
    fit,
    position: 'center',
    ...(background ? { background } : {}),
  });
  if (flop) pipe = pipe.flop();
  const buf = await pipe.webp({ quality }).toBuffer();
  await salvar(outRel, buf);
}

const MAPA = {
  modelos: {
    '01': findById('7f677a7f'),
    '02': findById('36ac8ac5'),
    '03': findById('9dc60e53'),
    '04': findById('3478ce41'),
  },
  pecas: {
    '01-1': findById('b52389f9'),
    '01-2': findById('2066f5bd'),
    '01-3': findById('0b57774e'),
    '02-1': findById('8828d4b3'),
    '02-2': findById('d918f1e5'),
    '02-3': findById('a90e4954'),
    '03-1': findById('ab7bdd0b'),
    '03-2': findById('7914df48'),
    '03-3': findById('f262cc83'),
    '04-1': findById('b7478113'),
    '04-2': findById('f614eeb7'),
    '04-3': findById('5de0b322'),
  },
  araraCostasExtra: findById('cd2a8431'),
  movimento: {
    entardecer: findById('d464269e'),
    noite: findById('63fdfc6c'),
  },
  rua: {
    praca: findById('a18c2ba1'),
    cobogo: findById('012bc7bf'),
    viaduto: findById('1bf115b6'),
  },
};

console.log('1/5 Processando 4 modelos do provador (pixels intactos + feathering de borda)...');
for (const [id, src] of Object.entries(MAPA.modelos)) {
  await salvar(`looks/${id}/recorte-1024.webp`, await processarModeloComFeather(src, 1024, 1536));
  await salvar(`looks/${id}/recorte-1536.webp`, await processarModeloComFeather(src, 1536, 2304));
}

console.log('2/5 Processando 12 peças isoladas (painel + vitrine)...');
for (const [chave, src] of Object.entries(MAPA.pecas)) {
  const [lookId, n] = chave.split('-');
  if (n === '3') {
    await salvarResize(src, `looks/${lookId}/produto-3.webp`, 800, 1000, {
      fit: 'contain',
      background: { r: 250, g: 247, b: 240, alpha: 1 },
    });
    await salvarResize(src, `loja/pecas/${chave}.webp`, 800, 1000, {
      fit: 'contain',
      background: { r: 250, g: 247, b: 240, alpha: 1 },
    });
    await salvarResize(src, `loja/pecas/${chave}-largo.webp`, 900, 600, { fit: 'cover' });
  } else {
    await salvarResize(src, `looks/${lookId}/produto-${n}.webp`, 800, 1000, { fit: 'cover' });
    await salvarResize(src, `loja/pecas/${chave}.webp`, 800, 1000, { fit: 'cover' });
  }
}

console.log('3/5 Processando peças da arara (frente e costas intactas em 800x1000)...');
for (const chave of ['01-1', '02-1', '03-1', '04-1']) {
  const frenteSrc = MAPA.pecas[chave];
  await salvarResize(frenteSrc, `loja/arara/${chave}-frente.webp`, 800, 1000, { fit: 'cover', quality: 88 });
  if (chave === '03-1') {
    await salvarResize(MAPA.araraCostasExtra, `loja/arara/${chave}-costas.webp`, 800, 1000, { fit: 'cover', quality: 88 });
  } else {
    await salvarResize(frenteSrc, `loja/arara/${chave}-costas.webp`, 800, 1000, { fit: 'cover', quality: 88, flop: true });
  }
}

console.log('4/5 Processando cenas Em Movimento (desktop 16:9 e celular 9:16)...');
for (const [id, src] of Object.entries(MAPA.movimento)) {
  await salvarResize(src, `loja/movimento/${id}-1920.webp`, 1920, 1080, { fit: 'cover' });
  await salvarResize(src, `loja/movimento/${id}-2880.webp`, 2880, 1620, { fit: 'cover' });
  await salvarResize(src, `loja/movimento/${id}-celular.webp`, 1080, 1920, { fit: 'cover' });
}

console.log('5/5 Processando cenas Fora do Provador (desktop 21:9 e celular 4:5)...');
for (const [id, src] of Object.entries(MAPA.rua)) {
  await salvarResize(src, `loja/rua/${id}-1920.webp`, 1920, 823, { fit: 'cover' });
  await salvarResize(src, `loja/rua/${id}-2880.webp`, 2880, 1234, { fit: 'cover' });
  await salvarResize(src, `loja/rua/${id}-retrato.webp`, 900, 1125, { fit: 'cover' });
}

console.log('Concluído com sucesso!');
