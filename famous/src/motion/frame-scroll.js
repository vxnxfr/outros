// Vídeo no scroll por frames: desenha num <canvas> o frame que corresponde ao progresso do scroll.
// Módulo pensado para ser copiado para as templates (Vite + npm: gsap).
//
//   const fs = await frameScroll({ canvas, section, base: '/frames/hero', end: '+=300%' });
//   fs.onFrame = (i, progress) => { ... }   // para atrelar textos/selos ao vídeo
//   fs.onProgress = (progress) => { ... } // a cada atualização do scroll (já suavizada), para camadas por cima
//   remap: p => p  // converte o progresso do pin no progresso do vídeo (ex.: segurar o 1º frame no começo)
//
// - Cria o pin na hora, antes de baixar qualquer coisa: a altura da página fica certa desde o início
//   (senão o Lenis e as âncoras calculam o limite de rolagem sem o espaço do pin).
// - Carrega o manifest gerado por tools/frames.mjs e desenha o 1º frame assim que ele chega.
// - Carrega o resto em ordem "grossa → fina" (a cada 16, 8, 4, 2, 1), então o scrub já funciona
//   com poucos frames e vai ficando liso enquanto o resto baixa. Sem o frame exato, desenha o carregado mais próximo.
// - Canvas em "cover", com devicePixelRatio limitado a 2.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export async function frameScroll({ canvas, section, base, end = '+=300%', scrub = 0.4, concurrency = 6, remap = (p) => p }) {
  const ctx = canvas.getContext('2d');
  const state = { progress: 0 };
  const api = { manifest: null, loaded: 0, misses: 0, onFrame: null, onProgress: null, firstFrameAt: 0, allLoadedAt: 0 };
  let images = [], count = 0, drawn = -1;

  gsap.to(state, {
    progress: 1,
    ease: 'none',
    onUpdate: () => { draw(); api.onProgress?.(state.progress); },
    scrollTrigger: { trigger: section, start: 'top top', end, pin: true, scrub },
  });
  ScrollTrigger.refresh();

  const wanted = () => Math.round(Math.min(1, Math.max(0, remap(state.progress))) * (count - 1));

  function nearestLoaded(i) {
    for (let d = 0; d < count; d++) {
      if (images[i - d]) return i - d;
      if (images[i + d]) return i + d;
    }
    return -1;
  }

  function draw() {
    if (!count) return;
    const want = wanted();
    const i = images[want] ? want : nearestLoaded(want);
    if (i !== want) api.misses++;
    if (i < 0 || i === drawn) return;
    const img = images[i];
    const { width: cw, height: ch } = canvas;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    drawn = i;
    api.onFrame?.(want, state.progress);
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    drawn = -1;
    draw();
  }
  resize();
  addEventListener('resize', resize);

  const manifest = (api.manifest = await fetch(`${base}/manifest.json`).then(r => r.json()));
  count = manifest.count;
  images = new Array(count);
  const url = i => `${base}/${String(i + 1).padStart(4, '0')}.${manifest.ext}`;

  const load = i => new Promise(resolve => {
    const img = new Image();
    img.src = url(i);
    img.decode().then(() => { images[i] = img; api.loaded++; }, () => {}).finally(resolve);
  });

  // 1º frame antes de tudo, para a tela nunca ficar vazia
  await load(0);
  api.firstFrameAt = performance.now();
  draw();

  const order = [];
  const seen = new Set([0]);
  if (count > 1) { order.push(count - 1); seen.add(count - 1); }
  for (let step = 16; step >= 1; step /= 2)
    for (let i = 0; i < count; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }

  api.ready = Promise.all(Array.from({ length: concurrency }, async () => {
    for (let i; (i = order.shift()) !== undefined; ) {
      await load(i);
      // chegou um frame mais perto do que está na tela: redesenha
      if (drawn !== wanted() && Math.abs(i - wanted()) < Math.abs(drawn - wanted())) { drawn = -1; draw(); }
    }
  })).then(() => { api.allLoadedAt = performance.now(); });

  return api;
}
