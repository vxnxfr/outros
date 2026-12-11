import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import { esc } from '../src/dom.js';
import { sanitizarSacola, sanitizarPedidos } from '../src/estado.js';
import {
  validarCpf,
  validarLuhn,
  validarValidadeCartao,
  validarCupom,
  resetarRateLimitCupom,
  buscarCep,
} from '../src/services/checkout.js';

const BASE_URL = process.env.STRESS_URL || 'http://127.0.0.1:4173';
const DIST_DIR = path.resolve('dist');

console.log('=== BATERIA 1: TESTES DE SEGURANCA & INTEGRIDADE DE PRODUCAO ===');

// 1. XSS escaping
const xssRaw = `<script>alert("xss")</script>' onclick='evil()`;
const xssEsc = esc(xssRaw);
assert(!xssEsc.includes('<script>'), 'XSS tag deveria ser escapada');
assert(!xssEsc.includes('"'), 'Aspas duplas deveriam ser escapadas');
assert(!xssEsc.includes("'"), 'Aspas simples deveriam ser escapadas');
console.log('[PASS] XSS escaping em esc()');

// 2. Sanitização contra localStorage poisoning & Prototype Pollution
const payloadMalicioso = [
  { tipo: 'peca', look: '__proto__', n: 1, tamanho: 'M', qtd: 1 },
  { tipo: 'peca', look: '01', n: 1, tamanho: 'M', qtd: -99 },
  { tipo: 'peca', look: '01', n: 1, tamanho: 'M', qtd: 999999 },
  { tipo: 'peca', look: '01', n: 1, tamanho: '<script>', qtd: 1 },
  { tipo: 'peca', look: '01', n: 1, tamanho: 'M', qtd: 2, preco: 0.01 },
  { tipo: 'conjunto', look: '02', tamanho: 'M/M/41', qtd: 1 },
];
const sacolaLimpa = sanitizarSacola(payloadMalicioso);
assert.equal(sacolaLimpa.length, 2, 'Apenas 2 itens válidos deveriam sobreviver à sanitização');
assert.equal(sacolaLimpa[0].qtd, 2);
assert.equal('preco' in sacolaLimpa[0], false, 'Preço arbitrário não deve ser preservado');

const pedidosMaliciosos = [
  { numero: 'INVALIDO', total: 10 },
  { numero: 'EST-123456', total: 500, itens: payloadMalicioso, pagamento: { metodo: 'cartao', parcelas: 99, finalCartao: '4242', cartaoCvv: '999' } },
];
const pedidosLimpos = sanitizarPedidos(pedidosMaliciosos);
assert.equal(pedidosLimpos.length, 1);
assert.equal(pedidosLimpos[0].pagamento.parcelas, 6, 'Parcelas devem ser limitadas a 6');
assert.equal('cartaoCvv' in pedidosLimpos[0].pagamento, false, 'CVV nunca pode ser persistido');
console.log('[PASS] Sanitizacao de localStorage, anti-tampering e higiene PCI');

// 3. Validação real de CPF (Módulo 11)
assert.equal(validarCpf('111.111.111-11'), false, 'CPF repetido deve falhar');
assert.equal(validarCpf('52998224726'), false, 'CPF com DV inválido deve falhar');
assert.equal(validarCpf('52998224725'), true, 'CPF válido deve passar');
console.log('[PASS] Validacao real de CPF (Modulo 11)');

// 4. Luhn & validade do cartão
assert.equal(validarLuhn('4111 1111 1111 1112'), false, 'Luhn inválido deve falhar');
assert.equal(validarLuhn('4111 1111 1111 1111'), true, 'Cartão Luhn válido deve passar');
assert.equal(validarValidadeCartao('01/20'), false, 'Cartão vencido deve falhar');
assert.equal(validarValidadeCartao('13/30'), false, 'Mês 13 deve falhar');
assert.equal(validarValidadeCartao('12/30'), true, 'Validade futura deve passar');
console.log('[PASS] Algoritmo de Luhn e validade de cartao');

// 5. Rate limit de cupom (brute force)
resetarRateLimitCupom();
for (let i = 0; i < 6; i++) {
  const r = validarCupom(`TENTATIVA${i}`, 100000 + i * 100);
  assert.equal(r.valido, false);
  assert.notEqual(r.bloqueado, true);
}
const bloqueado = validarCupom('ESTRATO10', 100700);
assert.equal(bloqueado.bloqueado, true, '7a tentativa dentro de 60s deve ser bloqueada');
resetarRateLimitCupom();
assert.equal(validarCupom('ESTRATO10').valido, true, 'Cupom válido deve funcionar após reset');
console.log('[PASS] Rate limiting anti-bruteforce de cupons');

// 6. Sanitização de CEP (anti path-injection)
await assert.rejects(() => buscarCep('../admin'), /CEP inválido/);
console.log('[PASS] Protecao contra path injection em buscarCep()');

// 7. Auditoria dos arquivos de produção em dist/
const arquivosObrigatorios = ['index.html', 'favicon.svg', '_headers', 'robots.txt', 'sitemap.xml'];
for (const arq of arquivosObrigatorios) {
  assert.equal(fs.existsSync(path.join(DIST_DIR, arq)), true, `Faltando dist/${arq}`);
}
const indexHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
assert(indexHtml.includes('Content-Security-Policy'), 'CSP meta tag ausente em dist/index.html');
assert(indexHtml.includes('strict-origin-when-cross-origin'), 'Referrer-Policy ausente em dist/index.html');

// Verifica que nenhum arquivo .map foi gerado
function listarRecursivo(dir) {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out = out.concat(listarRecursivo(p));
    else out.push(p);
  }
  return out;
}
const maps = listarRecursivo(DIST_DIR).filter(f => f.endsWith('.map'));
assert.equal(maps.length, 0, 'Nenhum sourcemap (.map) deve ir para produção');
console.log('[PASS] Artefatos de producao completos e zero sourcemaps expostos');

// 8. Teste de Path Traversal contra o servidor HTTP
const traversalPaths = ['/..%2fpackage.json', '/%2e%2e/package.json', '/src/estado.js'];
for (const tp of traversalPaths) {
  const resp = await fetch(`${BASE_URL}${tp}`);
  const txt = await resp.text();
  assert(!txt.includes('"estrato-store"') && !txt.includes('STORAGE_SACOLA'), `Vazamento detectado em ${tp}`);
}
console.log('[PASS] Protecao contra exposicao de arquivos fonte/sensiveis via HTTP');

console.log('\n=== BATERIA 2: TESTE DE STRESS HTTP (1.000 REQUISICOES CONCORRENTES) ===');

// Descobre os assets reais de JS/CSS do index.html para testar junto com as imagens
const html = await (await fetch(`${BASE_URL}/`)).text();
const assetMatches = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(m => m[1].replace('./', '/'));

const alvos = [
  '/',
  '/favicon.svg',
  '/robots.txt',
  '/looks/01/recorte-1024.webp',
  '/looks/02/recorte-1024.webp',
  '/looks/03/recorte-1024.webp',
  '/looks/04/recorte-1024.webp',
  '/loja/pecas/01-1.webp',
  '/loja/pecas/02-3.webp',
  '/loja/arara/01-1-frente.webp',
  '/loja/arara/03-1-costas.webp',
  '/loja/movimento/entardecer-1920.webp',
  '/loja/movimento/noite-1920.webp',
  '/loja/rua/praca-1920.webp',
  '/loja/rua/cobogo-1920.webp',
  '/loja/rua/viaduto-1920.webp',
  ...assetMatches,
];

const TOTAL_REQS = 1000;
const CONCORRENCIA = 50;
const latencias = [];
let okCount = 0;
let errCount = 0;
let idx = 0;

const t0 = performance.now();

async function worker() {
  while (true) {
    const myIdx = idx++;
    if (myIdx >= TOTAL_REQS) break;
    const alvo = alvos[myIdx % alvos.length];
    const reqStart = performance.now();
    try {
      const resp = await fetch(`${BASE_URL}${alvo}`);
      await resp.arrayBuffer();
      const dt = performance.now() - reqStart;
      latencias.push(dt);
      if (resp.status === 200) okCount++;
      else errCount++;
    } catch {
      errCount++;
    }
  }
}

await Promise.all(Array.from({ length: CONCORRENCIA }, worker));
const durMs = performance.now() - t0;

latencias.sort((a, b) => a - b);
const pct = (p) => latencias[Math.min(latencias.length - 1, Math.floor(latencias.length * p))] || 0;
const rps = (TOTAL_REQS / (durMs / 1000)).toFixed(1);

console.log(`Total de requisicoes : ${TOTAL_REQS} (${CONCORRENCIA} workers paralelos)`);
console.log(`Sucesso (HTTP 200)   : ${okCount}/${TOTAL_REQS}`);
console.log(`Falhas               : ${errCount}`);
console.log(`Duracao total        : ${(durMs / 1000).toFixed(2)}s`);
console.log(`Throughput           : ${rps} req/s`);
console.log(`Latencia p50         : ${pct(0.5).toFixed(2)} ms`);
console.log(`Latencia p95         : ${pct(0.95).toFixed(2)} ms`);
console.log(`Latencia p99         : ${pct(0.99).toFixed(2)} ms`);
console.log(`Latencia maxima      : ${pct(1.0).toFixed(2)} ms`);

assert.equal(errCount, 0, `Esperado 0 erros no teste de stress, mas ocorreram ${errCount}`);
assert.equal(okCount, TOTAL_REQS, 'Todas as 1.000 requisicoes devem retornar HTTP 200');
console.log('\n[SUCESSO TOTAL] Todos os testes de seguranca e stress passaram com 0 falhas!');
