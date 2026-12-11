import assert from 'node:assert/strict';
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
const PREVIEW_PORT = 4177;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

function readWebpSize(filePath) {
  const b = fs.readFileSync(filePath);
  const riff = b.toString('ascii', 0, 4);
  const webp = b.toString('ascii', 8, 12);
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    throw new Error(`Not a valid WebP file: ${filePath}`);
  }
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    return {
      width: 1 + b.readUIntLE(24, 3),
      height: 1 + b.readUIntLE(27, 3),
    };
  }
  if (chunk === 'VP8 ') {
    return {
      width: b.readUInt16LE(26) & 0x3fff,
      height: b.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  throw new Error(`Unknown WebP chunk "${chunk}" in ${filePath}`);
}

function auditDiskMedia8K() {
  console.log('\n[1/5] Auditing 8K images and QHD Retina frames on disk...');
  const imgDir = path.join(rootDir, 'public', 'img');
  const expectedImages = {
    'famous-8k.webp': [7680, 4320],
    'fecho.webp': [7680, 4320],
    'nota-pimenta.webp': [5120, 7680],
    'nota-rum.webp': [5120, 7680],
    'nota-couro.webp': [5120, 7680],
    'nota-oud.webp': [5120, 7680],
    'nota-ambar.webp': [5120, 7680],
    'ritual.webp': [7680, 5120],
    'anat-1.webp': [5120, 1860],
    'anat-2.webp': [5120, 1230],
    'anat-3.webp': [5120, 3330],
    'anat-4.webp': [5120, 1260],
  };

  let anatSumH = 0;
  for (const [name, [ew, eh]] of Object.entries(expectedImages)) {
    const fp = path.join(imgDir, name);
    assert.ok(fs.existsSync(fp), `Missing 8K asset: ${fp}`);
    const { width, height } = readWebpSize(fp);
    assert.equal(width, ew, `${name} width mismatch`);
    assert.equal(height, eh, `${name} height mismatch`);
    if (name.startsWith('anat-')) anatSumH += height;
    console.log(`  PASS ${name}: ${width}x${height}`);
  }
  assert.equal(anatSumH, 7680, 'Anatomy slices must sum to 7680px');

  // Audit bespoke foundry fonts & vector wordmark
  const fontsDir = path.join(rootDir, 'src', 'assets', 'fonts');
  for (const fontFile of [
    'FamousObelisk-Bold.otf',
    'FamousNocturne-Regular.otf',
    'FamousNocturne-Italic.otf',
    'FamousAtelier-Sans.otf',
    'FamousCipher-Mono.otf',
  ]) {
    const fp = path.join(fontsDir, fontFile);
    assert.ok(fs.existsSync(fp), `Missing bespoke font: ${fp}`);
    const sz = fs.statSync(fp).size;
    assert.ok(sz > 15 * 1024, `Bespoke font ${fontFile} too small (${sz} bytes)`);
    console.log(`  PASS ${fontFile}: ${(sz / 1024).toFixed(1)} KB`);
  }
  const marcaPath = path.join(rootDir, 'src', 'assets', 'marca-famous.svg');
  assert.ok(fs.existsSync(marcaPath) && fs.readFileSync(marcaPath, 'utf8').includes('<path '), 'marca-famous.svg must contain vector path');

  const framesDir = path.join(rootDir, 'public', 'frames', 'mergulho');
  const manifest = JSON.parse(fs.readFileSync(path.join(framesDir, 'manifest.json'), 'utf8'));
  assert.equal(manifest.count, 240, 'manifest.count must be 240');
  assert.equal(manifest.width, 2560, 'manifest.width must be 2560');
  assert.equal(manifest.height, 1440, 'manifest.height must be 1440');

  const frameFiles = fs.readdirSync(framesDir).filter((f) => f.endsWith('.webp')).sort();
  assert.equal(frameFiles.length, 240, 'Expected 240 frame files');
  for (const f of frameFiles) {
    const { width, height } = readWebpSize(path.join(framesDir, f));
    if (width !== 2560 || height !== 1440) {
      throw new Error(`Frame ${f} has unexpected size ${width}x${height}`);
    }
  }
  console.log(`  PASS 240 frames verified at 2560x1440 (${(manifest.bytes / 1048576).toFixed(1)} MB)`);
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
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Preview server did not respond at ${url}`);
}

function startPreviewServer() {
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [viteBin, 'preview', rootDir, '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (d) => { logs += d.toString(); });
  child.stderr.on('data', (d) => { logs += d.toString(); });
  child.getLogs = () => logs;
  return child;
}

async function attachErrorCollectors(page, label) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`[${label} console.error] ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`[${label} pageerror] ${err.message}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('viacep.com.br')) {
      errors.push(`[${label} HTTP ${res.status()}] ${res.url()}`);
    }
  });
  return errors;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  const startedAt = Date.now();
  auditDiskMedia8K();

  const server = startPreviewServer();
  let browser;
  try {
    await waitForServer(BASE_URL).catch((err) => {
      throw new Error(`${err.message}\nServer logs:\n${server.getLogs()}`);
    });
    console.log(`\n[2/5] Preview server ready at ${BASE_URL}`);

    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    // =========================================================================
    // SCENARIO 1: LANDING PAGE 8K + SCROLL & RESIZE STRESS
    // =========================================================================
    console.log('\n[3/5] Running Scenario 1: Landing page 8K + 20x scroll & 10x resize stress...');
    const page1 = await browser.newPage();
    const errs1 = await attachErrorCollectors(page1, 'Landing');
    await page1.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await page1.goto(BASE_URL, { waitUntil: 'networkidle0', timeout: 30000 });

    // Wait for logo intro to finish
    await page1.waitForFunction(() => document.documentElement.classList.contains('logo-intro-done'), { timeout: 10000 });

    // Verify 8K natural dimensions in DOM
    const domImgs = await page1.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((res) => { img.onload = res; img.onerror = res; }))));
      return imgs.map((img) => ({
        src: img.getAttribute('src'),
        w: img.naturalWidth,
        h: img.naturalHeight,
      }));
    });
    for (const img of domImgs) {
      assert.ok(img.w >= 5120 && img.h >= 1230, `Image ${img.src} not 8K in DOM (${img.w}x${img.h})`);
    }
    console.log(`  PASS All ${domImgs.length} DOM <img> assets verified at 8K natural resolution`);

    // Verify canvas renders pixels
    const canvasOk = await page1.evaluate(() => {
      const c = document.querySelector('.dive__canvas');
      if (!c || c.width === 0 || c.height === 0) return false;
      const ctx = c.getContext('2d');
      const px = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data;
      return px[3] > 0;
    });
    assert.ok(canvasOk, 'Dive canvas failed to render frame');

    // Verify bespoke OpenType fonts loaded and vector wordmark rendered
    await page1.evaluate(() => document.fonts.ready);
    const fontAudit = await page1.evaluate(() => {
      const checks = {
        obelisk: document.fonts.check('700 48px "Famous Obelisk"'),
        nocturne: document.fonts.check('400 32px "Famous Nocturne"'),
        nocturneItalic: document.fonts.check('italic 400 32px "Famous Nocturne"'),
        atelier: document.fonts.check('400 16px "Famous Atelier"'),
        cipher: document.fonts.check('400 12px "Famous Cipher"'),
        heroFont: getComputedStyle(document.querySelector('.hero__title')).fontFamily,
        wordPathCount: document.querySelectorAll('.marca__word path').length,
        wordTextCount: document.querySelectorAll('.marca__word text').length,
      };
      return checks;
    });
    assert.ok(fontAudit.obelisk, 'Famous Obelisk font failed to load in Chrome');
    assert.ok(fontAudit.nocturne, 'Famous Nocturne Regular font failed to load in Chrome');
    assert.ok(fontAudit.nocturneItalic, 'Famous Nocturne Italic font failed to load in Chrome');
    assert.ok(fontAudit.atelier, 'Famous Atelier font failed to load in Chrome');
    assert.ok(fontAudit.cipher, 'Famous Cipher font failed to load in Chrome');
    assert.ok(fontAudit.heroFont.includes('Famous Obelisk'), `Unexpected hero font: ${fontAudit.heroFont}`);
    assert.ok(fontAudit.wordPathCount >= 1 && fontAudit.wordTextCount === 0, 'Logo wordmark must be pure vector path');
    console.log('  PASS All 5 bespoke FAMOUS Foundry fonts & vector wordmark verified in Chrome');

    // Verify #mergulho copy includes all 10 olfactory notes and zero legacy Sereno lines
    const diveCopy = await page1.$eval('#mergulho', (el) => el.textContent.toLowerCase());
    for (const kw of ['pimenta-preta', 'cardamomo', 'rum', 'açafrão', 'couro', 'íris', 'oud', 'tabaco', 'âmbar', 'tonka']) {
      assert.ok(diveCopy.includes(kw), `Missing olfactory note "${kw}" in #mergulho copy`);
    }
    assert.ok(!diveCopy.includes('rua sem ninguém'), 'Legacy Sereno line found in #mergulho');
    assert.ok(!diveCopy.includes('orvalho'), 'Legacy Sereno word "orvalho" found in #mergulho');

    // Verify clock starts at 02:47
    const startClock = await page1.$eval('[data-clock]', (el) => el.textContent.trim());
    assert.equal(startClock, '02:47', 'Initial clock must be 02:47');

    // Stress: 20 rapid scroll sweeps across the page + verify clock progression and 5 notes
    const maxScroll = await page1.evaluate(() => document.body.scrollHeight - window.innerHeight);
    let sawEndClock = false;
    let maxNotesActive = 0;

    for (let i = 0; i < 20; i++) {
      const frac = i % 2 === 0 ? (i / 18) : (1 - i / 18);
      const targetY = Math.round(maxScroll * Math.min(1, Math.max(0, frac)));
      await page1.evaluate((y) => window.scrollTo(0, y), targetY);
      await delay(65);
      const clockNow = await page1.$eval('[data-clock]', (el) => el.textContent.trim());
      if (clockNow === '05:12') sawEndClock = true;
    }

    // Explicitly scrub through #mergulho to confirm 05:12 clock and through #na-pele for all 5 notes
    const diveRange = await page1.evaluate(() => {
      const el = document.getElementById('mergulho');
      const p = el.closest('.pin-spacer') || el;
      return { top: p.offsetTop, height: p.offsetHeight, vh: window.innerHeight };
    });
    await page1.evaluate((y) => window.scrollTo(0, y), diveRange.top + diveRange.height - diveRange.vh - 5);
    await delay(700);
    const diveEndClock = await page1.$eval('[data-clock]', (el) => el.textContent.trim());
    if (diveEndClock === '05:12') sawEndClock = true;
    assert.ok(sawEndClock, `Clock never reached 05:12 (saw "${diveEndClock}")`);

    const noteCount = await page1.$$eval('#na-pele .note', (els) => els.length);
    assert.equal(noteCount, 5, 'Expected 5 olfactory notes in #na-pele');

    const skinRange = await page1.evaluate(() => {
      const el = document.getElementById('na-pele');
      const p = el.closest('.pin-spacer') || el;
      return { top: p.offsetTop, height: p.offsetHeight, vh: window.innerHeight };
    });
    const seenNotes = new Set();
    for (const frac of [0.05, 0.22, 0.45, 0.68, 0.92]) {
      await page1.evaluate((y) => window.scrollTo(0, y), Math.round(skinRange.top + (skinRange.height - skinRange.vh) * frac));
      await delay(550);
      const activeIdx = await page1.$$eval('#na-pele .note', (els) => els.findIndex((e) => e.classList.contains('is-active')));
      if (activeIdx >= 0) seenNotes.add(activeIdx);
    }
    maxNotesActive = seenNotes.size;
    assert.equal(maxNotesActive, 5, `Expected all 5 notes to activate across scroll, got ${[...seenNotes]}`);
    console.log('  PASS 20 scroll sweeps complete: clock 02:47 -> 05:12, all 5 notes activated');

    // Scroll back slightly to verify nav returns, then Menu open + Escape close
    await page1.evaluate(() => window.scrollTo(0, Math.max(0, window.scrollY - 250)));
    await delay(250);
    await page1.click('[data-menu-open]');
    await delay(150);
    assert.ok(await page1.$eval('#menu', (el) => el.classList.contains('is-open')), 'Menu did not open');
    await page1.keyboard.press('Escape');
    await delay(150);
    assert.ok(!(await page1.$eval('#menu', (el) => el.classList.contains('is-open'))), 'Menu did not close on Escape');

    // Stress: 10 rapid viewport resizes + mobile overflow check
    const viewports = [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 1280, height: 720 },
      { width: 390, height: 844 },
      { width: 1920, height: 1080 },
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];
    for (const vp of viewports) {
      await page1.setViewport({ ...vp, deviceScaleFactor: 1 });
      await delay(60);
      if (vp.width === 390) {
        const overflow = await page1.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        assert.ok(!overflow, 'Horizontal overflow detected on landing mobile 390x844');
      }
    }
    console.log('  PASS 10 viewport resize stress tests + mobile overflow check passed');
    assert.deepEqual(errs1, [], `Landing page had errors: ${errs1.join('\n')}`);

    // =========================================================================
    // SCENARIO 2: REDIRECT TO CHECKOUT + VALIDATION & QUANTITY STRESS
    // =========================================================================
    console.log('\n[4/5] Running Scenario 2 & 3: Buy redirect, validation, quantity stress & PIX 5x click stress...');
    await page1.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page1.evaluate(() => document.querySelector('[data-buy-cta]').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await delay(200);

    await Promise.all([
      page1.waitForNavigation({ waitUntil: 'networkidle0' }),
      page1.click('[data-buy-cta]'),
    ]);
    assert.ok(page1.url().endsWith('/checkout.html'), `Expected /checkout.html, got ${page1.url()}`);

    // Intercept ViaCEP cleanly so offline/sandbox environment never emits ERR_NAME_NOT_RESOLVED
    await page1.setRequestInterception(true);
    page1.on('request', (req) => {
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

    // Verify 8K bottle image on checkout + zoom inspect toggle
    const coImg = await page1.$eval('.co-showcase__frame img', (img) => ({ w: img.naturalWidth, h: img.naturalHeight }));
    assert.equal(coImg.w, 7680);
    assert.equal(coImg.h, 4320);
    await page1.click('[data-inspect-toggle]');
    assert.ok(await page1.$eval('[data-inspect-frame]', (el) => el.classList.contains('is-zoomed')));
    await page1.click('[data-inspect-toggle]');

    // Stress quantity + (15 rapid clicks -> clamped at 5) and - (10 rapid clicks -> clamped at 1)
    for (let i = 0; i < 15; i++) await page1.click('[data-qty-plus]');
    assert.equal(await page1.$eval('[data-qty-value]', (el) => el.textContent), '5');
    assert.ok((await page1.$eval('[data-summary-total]', (el) => el.textContent)).includes('2.802,50'));

    for (let i = 0; i < 10; i++) await page1.click('[data-qty-minus]');
    assert.equal(await page1.$eval('[data-qty-value]', (el) => el.textContent), '1');
    assert.ok((await page1.$eval('[data-summary-total]', (el) => el.textContent)).includes('560,50'));

    // Test invalid Step 1 block (empty + invalid CPF 111.111.111-11)
    await page1.click('[data-next-step="2"]');
    assert.equal(await page1.$eval('[data-step="1"]', (el) => el.hidden), false, 'Empty step 1 must stay visible');
    await page1.type('#fullName', 'Gabriel Almeida');
    await page1.type('#email', 'invalido');
    await page1.type('#cpf', '11111111111');
    await page1.type('#phone', '41999887766');
    await page1.click('[data-next-step="2"]');
    assert.equal(await page1.$eval('[data-step="1"]', (el) => el.hidden), false, 'Invalid email/CPF must stay on step 1');
    const cpfErr = await page1.$eval('[data-err-for="cpf"]', (el) => el.textContent);
    assert.ok(cpfErr.length > 0, 'CPF error message must be visible');

    // Fill valid Step 1 and advance
    await page1.$eval('#email', (el) => { el.value = ''; });
    await page1.type('#email', 'gabriel@famous.com.br');
    await page1.$eval('#cpf', (el) => { el.value = ''; });
    await page1.type('#cpf', '52998224725');
    await page1.click('[data-next-step="2"]');
    assert.equal(await page1.$eval('[data-step="2"]', (el) => el.hidden), false, 'Should advance to Step 2');

    // Fill Step 2 (ViaCEP fills street/neighborhood/city/state)
    await page1.type('#cep', '80420090');
    await page1.waitForFunction(() => document.getElementById('street').value === 'Avenida do Batel', { timeout: 3000 });
    await page1.type('#number', '1420');
    await page1.type('#giftNote', 'Para marcar a madrugada.');
    await page1.click('[data-next-step="3"]');
    assert.equal(await page1.$eval('[data-step="3"]', (el) => el.hidden), false, 'Should advance to Step 3');

    // 5x rapid simultaneous clicks on Submit Order (PIX)
    await page1.evaluate(() => {
      const btn = document.querySelector('[data-submit-order]');
      for (let i = 0; i < 5; i++) btn.click();
    });
    await page1.waitForFunction(() => !document.querySelector('[data-step="done"]').hidden, { timeout: 5000 });

    const orderCode = await page1.$eval('[data-order-code]', (el) => el.textContent);
    const bottleCode = await page1.$eval('[data-order-bottle]', (el) => el.textContent);
    const pixCode = await page1.$eval('[data-pix-code]', (el) => el.textContent);
    const qrCells = await page1.$$eval('[data-pix-qr] rect', (els) => els.length);

    assert.match(orderCode, /^#FAM-2026-\d{4}$/);
    assert.match(bottleCode, /^FRASCO Nº \d{3} \/ 300$/);
    assert.ok(pixCode.includes('560.50') && pixCode.includes('FAMOUS'), 'PIX Copia e Cola invalid');
    assert.ok(qrCells > 50, 'PIX QR SVG missing modules');
    console.log(`  PASS PIX order confirmed (${orderCode}, ${bottleCode}) with 5x click protection`);
    assert.deepEqual(errs1, [], `Checkout PIX flow had errors: ${errs1.join('\n')}`);
    await page1.close();

    // =========================================================================
    // SCENARIO 4: MOBILE (390x844) CREDIT CARD FULL PURCHASE + OFFLINE CEP FALLBACK
    // =========================================================================
    console.log('\n[5/5] Running Scenario 4: Mobile (390x844) Credit Card purchase + offline CEP fallback...');
    const page2 = await browser.newPage();
    const errs2 = await attachErrorCollectors(page2, 'MobileCheckout');
    await page2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
    await page2.setRequestInterception(true);
    page2.on('request', (req) => {
      if (req.url().includes('viacep.com.br')) {
        req.respond({
          status: 200,
          headers: { 'Access-Control-Allow-Origin': '*' },
          contentType: 'application/json',
          body: JSON.stringify({ erro: true }),
        });
      } else {
        req.continue();
      }
    });

    await page2.goto(`${BASE_URL}/checkout.html`, { waitUntil: 'networkidle0' });
    const mobileOverflow = await page2.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.ok(!mobileOverflow, 'Horizontal overflow detected on checkout mobile 390x844');

    // Step 1
    await page2.type('#fullName', 'Rafael Monteiro');
    await page2.type('#email', 'rafael@famous.com.br');
    await page2.type('#cpf', '52998224725');
    await page2.type('#phone', '11988776655');
    await page2.click('[data-next-step="2"]');

    // Step 2 manual fallback
    await page2.type('#cep', '01414001');
    await delay(150);
    await page2.type('#state', 'SP');
    await page2.type('#street', 'Rua Haddock Lobo');
    await page2.type('#number', '900');
    await page2.type('#neighborhood', 'Jardins');
    await page2.type('#city', 'São Paulo');
    await page2.click('[data-next-step="3"]');

    // Step 3: switch to Card, test invalid card block, then complete 6x purchase
    await page2.click('[data-pay-method="card"]');
    assert.ok((await page2.$eval('[data-summary-total]', (el) => el.textContent)).includes('590,00'));

    await page2.type('#cardNumber', '4532');
    await page2.type('#cardHolder', 'RAFAEL');
    await page2.type('#cardExpiry', '0120');
    await page2.type('#cardCvv', '1');
    await page2.click('[data-submit-order]');
    assert.equal(await page2.$eval('[data-step="3"]', (el) => el.hidden), false, 'Invalid card must stay on step 3');

    await page2.$eval('#cardNumber', (el) => { el.value = ''; });
    await page2.type('#cardNumber', '4532111122223333');
    await page2.$eval('#cardHolder', (el) => { el.value = ''; });
    await page2.type('#cardHolder', 'RAFAEL MONTEIRO');
    await page2.$eval('#cardExpiry', (el) => { el.value = ''; });
    await page2.type('#cardExpiry', '1229');
    await page2.$eval('#cardCvv', (el) => { el.value = ''; });
    await page2.type('#cardCvv', '842');
    await page2.select('#installments', '6');

    await page2.click('[data-submit-order]');
    await page2.waitForFunction(() => !document.querySelector('[data-step="done"]').hidden, { timeout: 5000 });

    const cardSummary = await page2.$eval('[data-order-card-summary]', (el) => el.textContent);
    assert.ok(cardSummary.includes('3333') && cardSummary.includes('6×'), `Unexpected card summary: ${cardSummary}`);
    assert.deepEqual(errs2, [], `Mobile checkout had errors: ${errs2.join('\n')}`);
    console.log(`  PASS Mobile Credit Card order confirmed (${cardSummary})`);
    await page2.close();

    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(2);
    console.log(`\nALL STRESS TESTS PASSED in ${elapsed}s with 0 console/page/HTTP errors.`);
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error('\nSTRESS TEST FAILED:', err);
  process.exit(1);
});
