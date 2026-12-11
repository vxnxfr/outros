import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const workspaceDir = path.resolve(rootDir, '..');
const ffmpeg = path.join(workspaceDir, 'instituto-meridiano', 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');

if (!fs.existsSync(ffmpeg)) {
  throw new Error(`ffmpeg.exe not found at ${ffmpeg}`);
}

function runFfmpeg(args, label) {
  console.log(`[8K] ${label}...`);
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
}

const arq = (f) => path.join(rootDir, 'arquivos', f);
const outImg = (f) => path.join(rootDir, 'public', 'img', f);
const framesDir = path.join(rootDir, 'public', 'frames', 'mergulho');

// 1. Presentation 8K (7680 x 4320) -> famous-8k.webp & fecho.webp
runFfmpeg(
  [
    '-i', arq('famous-hero-v2.jpg'),
    '-vf', 'scale=7680:4320:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=7680:4320,cas=strength=0.45,unsharp=5:5:0.45:3:3:0.0',
    '-c:v', 'libwebp', '-quality', '90',
    outImg('famous-8k.webp'),
  ],
  'Generating famous-8k.webp (7680x4320)'
);
fs.copyFileSync(outImg('famous-8k.webp'), outImg('fecho.webp'));
console.log('[8K] Copied famous-8k.webp -> fecho.webp (7680x4320)');

// 2. Five Olfactory Notes in 8K vertical (5120 x 7680)
const notes = [
  ['nota-pimenta-src.jpg', 'nota-pimenta.webp'],
  ['nota-rum-src.jpg', 'nota-rum.webp'],
  ['nota-couro-src.jpg', 'nota-couro.webp'],
  ['nota-oud-src.jpg', 'nota-oud.webp'],
  ['nota-ambar-src.jpg', 'nota-ambar.webp'],
];
for (const [src, dst] of notes) {
  runFfmpeg(
    [
      '-i', arq(src),
      '-vf', 'scale=5120:7680:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=5120:7680,cas=strength=0.45,unsharp=5:5:0.4:3:3:0.0',
      '-c:v', 'libwebp', '-quality', '90',
      outImg(dst),
    ],
    `Generating ${dst} (5120x7680)`
  );
}

// 3. Ritual in 8K horizontal (7680 x 5120)
runFfmpeg(
  [
    '-i', arq(path.join('img', 'ritual.webp')),
    '-vf', 'scale=7680:5120:flags=lanczos+accurate_rnd+full_chroma_int,cas=strength=0.45,unsharp=5:5:0.4:3:3:0.0',
    '-c:v', 'libwebp', '-quality', '90',
    outImg('ritual.webp'),
  ],
  'Generating ritual.webp (7680x5120)'
);

// 4. Anatomy 4 slices in 8K total (5120 x 7680 = 5x 1024x1536)
const slices = [
  ['anat-1.webp', '5120:1860:0:0'],
  ['anat-2.webp', '5120:1230:0:1860'],
  ['anat-3.webp', '5120:3330:0:3090'],
  ['anat-4.webp', '5120:1260:0:6420'],
];
for (const [dst, cropExpr] of slices) {
  runFfmpeg(
    [
      '-i', arq('famous-anatomia-inteira.jpg'),
      '-vf', `scale=5120:7680:flags=lanczos+accurate_rnd+full_chroma_int,colorlevels=rimin=0.03:gimin=0.03:bimin=0.03,cas=strength=0.45,crop=${cropExpr}`,
      '-c:v', 'libwebp', '-quality', '90',
      outImg(dst),
    ],
    `Generating ${dst} (${cropExpr})`
  );
}

// 5. 240 Dive frames in QHD Retina (2560 x 1440)
console.log('[QHD] Clearing existing frames...');
for (const f of fs.readdirSync(framesDir)) {
  if (f.endsWith('.webp')) fs.unlinkSync(path.join(framesDir, f));
}
runFfmpeg(
  [
    '-i', arq('famous-mergulho.mp4'),
    '-vf', 'fps=24,scale=2560:1440:flags=lanczos+accurate_rnd+full_chroma_int,cas=strength=0.4,colorlevels=rimin=0.04:gimin=0.04:bimin=0.04',
    '-c:v', 'libwebp', '-quality', '86',
    path.join(framesDir, '%04d.webp'),
  ],
  'Extracting 240 QHD Retina frames (2560x1440)'
);

const frameFiles = fs.readdirSync(framesDir).filter((f) => f.endsWith('.webp')).sort();
const totalBytes = frameFiles.reduce((acc, f) => acc + fs.statSync(path.join(framesDir, f)).size, 0);
const manifest = {
  count: frameFiles.length,
  fps: 24,
  width: 2560,
  height: 1440,
  ext: 'webp',
  bytes: totalBytes,
};
fs.writeFileSync(path.join(framesDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('[QHD] Updated manifest.json:', manifest);
