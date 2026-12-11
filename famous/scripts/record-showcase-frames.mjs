import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const workspaceDir = path.resolve(rootDir, '..');
const puppeteer = require(path.join(workspaceDir, 'instituto-meridiano', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PREVIEW_PORT = 4178;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;
const FRAMES_OUT =
  'C:\\Users\\vinic\\.gemini\\antigravity\\brain\\039e9ca4-270b-497f-adfd-f1cc2e2a626d\\scratch\\showcase_frames';

fs.rmSync(FRAMES_OUT, { recursive: true, force: true });
fs.mkdirSync(FRAMES_OUT, { recursive: true });

const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function startPreviewServer() {
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
  return spawn(
    process.execPath,
    [viteBin, 'preview', rootDir, '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await delay(200);
  }
  throw new Error(`Preview server timeout at ${url}`);
}

async function run() {
  const server = startPreviewServer();
  let browser;
  try {
    await waitForServer(BASE_URL);
    console.log(`[Recorder] Preview server listening on ${BASE_URL}`);

    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--window-size=1920,1080',
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

    let framesLoaded = 0;
    page.on('response', (res) => {
      if (/\/frames\/mergulho\/\d+\.webp/.test(res.url()) && res.ok()) {
        framesLoaded++;
      }
    });

    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().includes('viacep.com.br')) {
        req.respond({
          status: 200,
          headers: { 'Access-Control-Allow-Origin': '*' },
          contentType: 'application/json',
          body: JSON.stringify({
            cep: '80420-090',
            logradouro: 'Avenida do Batel',
            bairro: 'Batel',
            localidade: 'Curitiba',
            uf: 'PR',
          }),
        });
      } else {
        req.continue();
      }
    });

    // Inject slowed intro timing + demo nocturnal cursor overlay (recording-only)
    await page.evaluateOnNewDocument(() => {
      window.__INTRO_SPEED = 0.35;

      const mountCursor = () => {
        if (document.getElementById('demo-cursor')) return;
        const style = document.createElement('style');
        style.textContent = `
          #demo-cursor {
            position: fixed;
            left: 0;
            top: 0;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            border: 1.5px solid rgba(232, 236, 242, 0.85);
            background: rgba(4, 6, 10, 0.28);
            box-shadow: 0 0 18px rgba(201, 162, 107, 0.35);
            pointer-events: none;
            z-index: 9999;
            transform: translate3d(-100px, -100px, 0) translate(-50%, -50%);
            transition: width .16s ease, height .16s ease, border-color .16s ease;
          }
          #demo-cursor::after {
            content: '';
            position: absolute;
            left: 50%;
            top: 50%;
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #c9a26b;
            transform: translate(-50%, -50%);
          }
          #demo-cursor.is-clicking {
            width: 18px;
            height: 18px;
            border-color: #c9a26b;
          }
          .demo-ripple {
            position: fixed;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            border: 1.5px solid #c9a26b;
            pointer-events: none;
            z-index: 9998;
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.9;
            transition: transform .42s cubic-bezier(.22,1,.36,1), opacity .42s ease;
          }
        `;
        document.head.appendChild(style);
        const cur = document.createElement('div');
        cur.id = 'demo-cursor';
        document.body.appendChild(cur);
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountCursor);
      } else {
        mountCursor();
      }

      window.__moveCursor = (x, y) => {
        mountCursor();
        const cur = document.getElementById('demo-cursor');
        if (cur) {
          cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      };

      window.__clickRipple = (x, y) => {
        mountCursor();
        const cur = document.getElementById('demo-cursor');
        if (cur) {
          cur.classList.add('is-clicking');
          setTimeout(() => cur.classList.remove('is-clicking'), 180);
        }
        const r = document.createElement('div');
        r.className = 'demo-ripple';
        r.style.left = `${x}px`;
        r.style.top = `${y}px`;
        document.body.appendChild(r);
        requestAnimationFrame(() => {
          r.style.transform = 'translate(-50%, -50%) scale(2.8)';
          r.style.opacity = '0';
        });
        setTimeout(() => r.remove(), 460);
      };
    });

    let frameIdx = 0;
    let curX = 960;
    let curY = 540;

    async function snap() {
      frameIdx++;
      const out = path.join(FRAMES_OUT, `frame_${String(frameIdx).padStart(5, '0')}.jpg`);
      await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
    }

    async function hold(n, stepWait = 16) {
      for (let i = 0; i < n; i++) {
        await snap();
        if (stepWait > 0) await delay(stepWait);
      }
    }

    async function moveCursorTo(tx, ty, steps = 16) {
      const sx = curX;
      const sy = curY;
      for (let i = 1; i <= steps; i++) {
        const k = easeInOut(i / steps);
        const x = sx + (tx - sx) * k;
        const y = sy + (ty - sy) * k;
        await page.evaluate((px, py) => window.__moveCursor?.(px, py), x, y);
        await page.mouse.move(x, y);
        await snap();
      }
      curX = tx;
      curY = ty;
    }

    async function moveAndClick(selector, { steps = 16, preHold = 4, postHold = 8 } = {}) {
      const box = await page.$eval(selector, (el) => {
        const pre = el.getBoundingClientRect();
        if (pre.top < 88 || pre.bottom > window.innerHeight - 16) {
          el.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      await moveCursorTo(box.x, box.y, steps);
      if (preHold > 0) await hold(preHold, 12);
      await page.evaluate((px, py) => window.__clickRipple?.(px, py), box.x, box.y);
      await page.mouse.click(box.x, box.y);
      if (postHold > 0) await hold(postHold, 16);
    }

    async function smoothScrollTo(y0, y1, totalFrames) {
      for (let i = 1; i <= totalFrames; i++) {
        const k = easeInOut(i / totalFrames);
        const y = Math.round(y0 + (y1 - y0) * k);
        await page.evaluate((py) => window.scrollTo(0, py), y);
        await snap();
      }
    }

    async function typeSmooth(selector, text, charsPerFrame = 2) {
      await moveAndClick(selector, { steps: 12, preHold: 2, postHold: 3 });
      for (let i = 0; i < text.length; i += charsPerFrame) {
        const chunk = text.slice(i, i + charsPerFrame);
        await page.type(selector, chunk);
        await snap();
      }
      await hold(4, 14);
    }

    // =========================================================================
    // CENA 1: ABERTURA (LOGO-INTRO) + HERO
    // =========================================================================
    console.log('[Recorder] Scene 1: Logo intro + Hero...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);

    // Capture intro frames until logo-intro-done (max ~140 frames)
    for (let i = 0; i < 140; i++) {
      await snap();
      const done = await page.evaluate(() => document.documentElement.classList.contains('logo-intro-done'));
      if (done) break;
    }

    // Ensure all 240 QHD frames of the bottle dive are decoded before scrolling
    const waitStart = Date.now();
    while (framesLoaded < 240 && Date.now() - waitStart < 10000) {
      await delay(100);
    }
    console.log(`[Recorder] Preloaded ${framesLoaded}/240 dive frames`);
    await page.evaluate((x, y) => window.__moveCursor?.(x, y), curX, curY);
    await hold(34, 16); // Hero reading pause

    const ranges = await page.evaluate(() => {
      const getRange = (id) => {
        const el = document.getElementById(id);
        const p = el.closest('.pin-spacer') || el;
        return { top: p.offsetTop, height: p.offsetHeight };
      };
      return {
        vh: window.innerHeight,
        mergulho: getRange('mergulho'),
        anatomia: getRange('anatomia'),
        pele: getRange('na-pele'),
        ritual: getRange('ritual'),
        fecho: getRange('fecho'),
      };
    });

    // =========================================================================
    // CENA 2: O MERGULHO COMPLETO (HERO -> ATO I -> ATO II SELOS -> ATO III)
    // =========================================================================
    console.log('[Recorder] Scene 2: Complete Bottle Dive (#mergulho)...');
    const diveStart = 0;
    const diveSpan = ranges.mergulho.height - ranges.vh;
    const diveStops = [
      { frac: 0.18, frames: 78, pause: 20 },  // Ato I: Chegada (Pimenta-preta & Cardamomo)
      { frac: 0.46, frames: 110, pause: 26 }, // Ato II: Pista + 3 selos presos no frasco
      { frac: 0.72, frames: 72, pause: 10 },  // Transicao para macro do ambar
      { frac: 0.94, frames: 66, pause: 32 },  // Ato III: Rastro + relogio 05:12 + scramble
    ];

    let curScroll = diveStart;
    for (const stop of diveStops) {
      const target = Math.round(diveSpan * stop.frac);
      await smoothScrollTo(curScroll, target, stop.frames);
      curScroll = target;
      await hold(stop.pause, 16);
    }

    // =========================================================================
    // CENA 3: RETORNO DA NAV + MENU TELA CHEIA + 03 ANATOMIA
    // =========================================================================
    console.log('[Recorder] Scene 3: Nav return + Menu + Anatomia...');
    // Slight scroll up to trigger solid translucent nav bar
    await smoothScrollTo(curScroll, curScroll - 220, 18);
    curScroll -= 220;
    await hold(26, 16);

    // Open & close Menu
    await moveAndClick('[data-menu-open]', { steps: 16, preHold: 4, postHold: 28 });
    await moveAndClick('[data-menu-close]', { steps: 14, preHold: 4, postHold: 14 });

    // Enter Anatomia (assembled -> exploded -> 4 callouts)
    const anatStart = ranges.anatomia.top;
    const anatEnd = ranges.anatomia.top + ranges.anatomia.height - ranges.vh;
    await smoothScrollTo(curScroll, anatStart, 28);
    await hold(16, 16); // Brief view of assembled bottle
    await smoothScrollTo(anatStart, anatEnd - 15, 110);
    await hold(34, 16); // Read all 4 callouts
    curScroll = anatEnd - 15;

    // =========================================================================
    // CENA 4: 04 NA PELE (LINHA DO TEMPO 10H + 5 NOTAS 8K)
    // =========================================================================
    console.log('[Recorder] Scene 4: Na Pele 5 Olfactory Notes...');
    const peleStart = ranges.pele.top;
    const peleSpan = ranges.pele.height - ranges.vh;
    await smoothScrollTo(curScroll, peleStart, 24);
    curScroll = peleStart;
    await hold(22, 16); // Note 1: Pimenta-preta & Cardamomo

    for (const frac of [0.22, 0.44, 0.68, 0.94]) {
      const target = Math.round(peleStart + peleSpan * frac);
      await smoothScrollTo(curScroll, target, 40);
      curScroll = target;
      await hold(28, 16);
    }

    // =========================================================================
    // CENA 5: 05 RITUAL + 06 FECHO + REDIRECIONAMENTO DE COMPRA
    // =========================================================================
    console.log('[Recorder] Scene 5: Ritual + Fecho + Click Buy...');
    const ritualTarget = ranges.ritual.top - 40;
    await smoothScrollTo(curScroll, ritualTarget, 34);
    await hold(24, 16);
    await smoothScrollTo(ritualTarget, ritualTarget + 360, 42);
    await hold(22, 16);

    const fechoTarget = ranges.fecho.top;
    await smoothScrollTo(ritualTarget + 360, fechoTarget, 42);
    await hold(26, 16);

    // Glide to Buy CTA and click -> navigate to /checkout.html
    const buyBox = await page.$eval('[data-buy-cta]', (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await moveCursorTo(buyBox.x, buyBox.y, 18);
    await hold(8, 14);
    await page.evaluate((px, py) => window.__clickRipple?.(px, py), buyBox.x, buyBox.y);
    await snap();
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 20000 }),
      page.mouse.click(buyBox.x, buyBox.y),
    ]);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((x, y) => window.__moveCursor?.(x, y), curX, curY);
    await hold(26, 16);

    // =========================================================================
    // CENA 6: CHECKOUT COMPLETO ATE O PEDIDO CONFIRMADO
    // =========================================================================
    console.log('[Recorder] Scene 6: Complete Checkout Flow...');

    // 1. Inspect 8K detail zoom + toggle back
    await moveAndClick('[data-inspect-toggle]', { steps: 16, preHold: 4, postHold: 26 });
    await moveAndClick('[data-inspect-toggle]', { steps: 10, preHold: 4, postHold: 14 });

    // 2. Quantity + (to 2 units = R$ 1.121,00) -> Quantity - (back to 1 = R$ 560,50)
    await moveAndClick('[data-qty-plus]', { steps: 14, preHold: 4, postHold: 22 });
    await moveAndClick('[data-qty-minus]', { steps: 12, preHold: 4, postHold: 16 });

    // 3. Step 1: Identificacao
    await typeSmooth('#fullName', 'Vinicius Oliveira', 2);
    await typeSmooth('#email', 'vinicius@famous.com.br', 3);
    await typeSmooth('#cpf', '52998224725', 2);
    await typeSmooth('#phone', '41999887766', 2);
    await moveAndClick('[data-next-step="2"]', { steps: 14, preHold: 5, postHold: 20 });

    // 4. Step 2: Entrega (ViaCEP autofills Curitiba Batel!)
    await typeSmooth('#cep', '80420090', 2);
    await hold(16, 20); // Let ViaCEP fill rua/bairro/cidade/UF visibly
    await typeSmooth('#number', '1420', 2);
    await typeSmooth('#complement', 'Cobertura 12', 2);
    await typeSmooth('#giftNote', 'Lote 01 - FAMOUS', 3);
    await moveAndClick('[data-next-step="3"]', { steps: 14, preHold: 5, postHold: 20 });

    // 5. Step 3: Preview Card option (6x), then switch to PIX and complete order
    await moveAndClick('[data-pay-method="card"]', { steps: 14, preHold: 4, postHold: 26 });
    await moveAndClick('[data-pay-method="pix"]', { steps: 14, preHold: 4, postHold: 18 });

    // Submit Order
    await moveAndClick('[data-submit-order]', { steps: 16, preHold: 6, postHold: 6 });
    for (let i = 0; i < 20; i++) {
      await snap();
      const done = await page.evaluate(() => !document.querySelector('[data-step="done"]').hidden);
      if (done) break;
      await delay(20);
    }
    await hold(22, 16);

    // Copy PIX button + final reading hold
    await moveAndClick('[data-copy-pix]', { steps: 16, preHold: 4, postHold: 54 });

    console.log(`[Recorder] Finished! Captured ${frameIdx} frames in ${FRAMES_OUT}`);
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error('[Recorder] Failed:', err);
  process.exit(1);
});
