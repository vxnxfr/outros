import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const URL_SITE = 'http://localhost:5173/';
const VIDEO_DIR = path.resolve('video_tmp');

fs.mkdirSync(VIDEO_DIR, { recursive: true });

const esperar = (ms) => new Promise(r => setTimeout(r, ms));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

async function rolarCurva(page, deltaTotal, passos = 12, intervalo = 22) {
  let acumulado = 0;
  for (let i = 1; i <= passos; i++) {
    const alvo = deltaTotal * easeInOut(i / passos);
    const passo = alvo - acumulado;
    acumulado = alvo;
    await page.mouse.wheel(0, passo);
    await esperar(intervalo);
  }
}

async function rolarAteElemento(page, seletor, passos = 12) {
  const diff = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const destino = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 68);
    return destino - window.scrollY;
  }, seletor);
  if (diff === null || Math.abs(diff) < 4) return;
  await rolarCurva(page, diff, passos, 20);
  await esperar(120);
}

async function moverMouseSuave(page, alvoX, alvoY, steps = 8) {
  await page.mouse.move(alvoX, alvoY, { steps });
}

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-sandbox',
  ],
});

const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
});

const page = await context.newPage();

console.log('1/8 Intro 3D + Provador...');
await page.goto(URL_SITE, { waitUntil: 'networkidle' });
await esperar(2400);
await esperar(450);

console.log('2/8 Provador, foco e compras...');
await page.click('[data-proximo]');
await esperar(550);
await page.click('[data-ir="0"]');
await esperar(500);

const boxCentro = await page.locator('.fig.is-centro').boundingBox();
if (boxCentro) {
  await moverMouseSuave(page, boxCentro.x + boxCentro.width * 0.5, boxCentro.y + boxCentro.height * 0.45);
  await page.mouse.click(boxCentro.x + boxCentro.width * 0.5, boxCentro.y + boxCentro.height * 0.45);
  await esperar(550);
}

for (const n of [1, 3]) {
  const pino = page.locator(`[data-pino="${n}"]`);
  const pb = await pino.boundingBox();
  if (pb) {
    await moverMouseSuave(page, pb.x + pb.width / 2, pb.y + pb.height / 2, 7);
    await esperar(450);
  }
}

await page.click('[data-tam-chave="01-1"][data-tam="G"]');
await page.click('[data-mais="1"]');
await esperar(400);

await page.click('[data-fechar-foco]');
await esperar(300);
await page.click('[data-ir="1"]');
await esperar(480);
await page.click('[data-acao="conjunto"]');
await esperar(500);

console.log('3/8 Manifesto...');
await rolarAteElemento(page, '#manifesto', 12);
await rolarCurva(page, 620, 18, 28);
await esperar(280);

console.log('4/8 Direto do Atelie...');
await rolarAteElemento(page, '#arara', 12);
await esperar(350);
const cabide2 = page.locator('[data-arara-idx="2"]');
const cb = await cabide2.boundingBox();
if (cb) {
  await moverMouseSuave(page, cb.x + cb.width / 2, cb.y + cb.height / 2, 8);
  await esperar(350);
  await cabide2.click();
  await esperar(480);
  await page.click('[data-modal-virar]');
  await esperar(550);
  await page.click('[data-modal-tam="G"]');
  await page.click('[data-modal-add]');
  await esperar(420);
  await page.click('[data-modal-fechar]');
  await esperar(250);
}

console.log('5/8 Em Movimento (Lente WebGL)...');
await rolarAteElemento(page, '#movimento', 12);
await moverMouseSuave(page, 640, 360, 6);
await esperar(220);
for (let i = 0; i < 24; i++) {
  await page.mouse.wheel(0, 45);
  if (i % 3 === 0) {
    await page.mouse.move(640 + Math.sin(i * 0.25) * 90, 360 + Math.cos(i * 0.18) * 28);
  }
  await esperar(30);
}
await esperar(320);

console.log('6/8 Acervo & Vitrine...');
await rolarAteElemento(page, '#categorias', 12);
await esperar(350);
await page.hover('[data-cat="calcados"]');
await esperar(350);
await page.click('[data-cat="calcados"]');
await esperar(650);

await page.click('[data-card-tam-chave="02-3"][data-card-tam="42"]');
await page.click('[data-card-add="02-3"]');
await esperar(450);

console.log('7/8 Editorial & Rodape...');
await rolarAteElemento(page, '#rua', 12);
await esperar(500);
await page.click('[data-rua-dir="1"]');
await esperar(550);
await rolarAteElemento(page, '#rodape', 12);
await esperar(500);

console.log('8/8 Checkout Completo...');
await page.click('[data-abrir-sacola]');
await esperar(550);

const cupomInput = page.locator('[data-cupom-input]');
await cupomInput.click();
await cupomInput.type('ESTRATO10', { delay: 18 });
await page.click('[data-aplicar-cupom]');
await esperar(550);
await page.click('[data-avancar-etapa]');
await esperar(400);

await page.locator('[data-bind="nome"]').fill('Lucas Andrade');
await page.locator('[data-bind="email"]').fill('lucas@estrato.com.br');
await page.locator('[data-bind="cpf"]').fill('52998224725');
await page.locator('[data-bind="telefone"]').fill('11998765432');
await page.locator('[data-bind="cep"]').fill('01310100');
await page.click('[data-buscar-cep]');
await esperar(650);

const ruaAtual = await page.locator('[data-bind="rua"]').inputValue();
if (!ruaAtual.trim()) {
  await page.locator('[data-bind="rua"]').fill('Avenida Paulista');
  await page.locator('[data-bind="bairro"]').fill('Bela Vista');
  await page.locator('[data-bind="cidade"]').fill('São Paulo');
  await page.locator('[data-bind="uf"]').fill('SP');
}
await page.locator('[data-bind="numero"]').fill('1578');
await esperar(500);
await page.click('[data-avancar-etapa]');
await esperar(420);

await page.click('[data-pag-metodo="cartao"]');
await esperar(520);
await page.click('[data-pag-metodo="pix"]');
await esperar(350);
await page.click('[data-confirmar-pedido]');

await page.waitForSelector('.chk-confirmacao', { timeout: 6000 });
await esperar(1500);

const video = page.video();
await context.close();
await browser.close();

const rawVideoPath = await video.path();
console.log('VIDEO_BRUTO:', rawVideoPath);
