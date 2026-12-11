import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'public/img');
mkdirSync(OUT_DIR, { recursive: true });

async function svgToWebp(svg, filename) {
  await sharp(Buffer.from(svg))
    .resize(1280, 800)
    .webp({ quality: 92 })
    .toFile(resolve(OUT_DIR, filename));
  console.log(`Gerado ${filename}`);
}

/* Imagens editoriais 16:10 limpas, tipografia de pôster legível até no celular */

const caseAnhembiSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b090e"/>
      <stop offset="100%" stop-color="#170d14"/>
    </linearGradient>
    <radialGradient id="spot" cx="0.5" cy="0.46" r="0.5">
      <stop offset="0%" stop-color="#c92a42" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#d6b07a" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#0b090e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>
  <rect width="1280" height="800" fill="url(#spot)"/>

  <text x="84" y="94" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="4">ANHEMBI TÊNIS CLUBE · SÃO PAULO</text>

  <circle cx="960" cy="390" r="220" fill="none" stroke="#d6b07a" stroke-opacity="0.3" stroke-width="2"/>
  <circle cx="960" cy="390" r="158" fill="none" stroke="#c92a42" stroke-opacity="0.7" stroke-width="3"/>
  <text x="960" y="382" text-anchor="middle" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="78">65 &amp; 66</text>
  <text x="960" y="428" text-anchor="middle" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="5">ANOS DO CLUBE</text>

  <text x="84" y="255" fill="#f5efe8" font-family="Georgia, serif" font-size="68">Eventos &amp;</text>
  <text x="84" y="335" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="72">Marca Forte.</text>
  <line x1="84" y1="378" x2="480" y2="378" stroke="#c92a42" stroke-width="3"/>

  <text x="84" y="458" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600">• Anhembi Arena Cup &amp; Anhembíadas</text>
  <text x="84" y="514" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600">• Comunicação interna e valorização da equipe</text>
  <text x="84" y="570" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600">• Pesquisas de satisfação com associados</text>

  <rect x="84" y="646" width="220" height="52" rx="26" fill="#c92a42"/>
  <text x="194" y="679" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700">2025 — 2026</text>
</svg>`;

const caseFipecafiSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0b10"/>
      <stop offset="100%" stop-color="#14111b"/>
    </linearGradient>
    <radialGradient id="spot" cx="0.72" cy="0.35" r="0.5">
      <stop offset="0%" stop-color="#d6b07a" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0b0b10" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>
  <rect width="1280" height="800" fill="url(#spot)"/>

  <text x="84" y="94" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="4">FACULDADE FIPECAFI · ENSINO EXECUTIVO</text>

  <text x="84" y="245" fill="#f5efe8" font-family="Georgia, serif" font-size="68">Autoridade &amp;</text>
  <text x="84" y="325" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="72">Novos Alunos.</text>
  <line x1="84" y1="368" x2="480" y2="368" stroke="#d6b07a" stroke-width="3"/>

  <text x="84" y="448" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• 6 anos e 9 meses liderando o marketing</text>
  <text x="84" y="504" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Campanhas para Graduação, Pós e MBA</text>
  <text x="84" y="560" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• União entre marca, vendas e acadêmico</text>

  <!-- Funil visual limpo à direita -->
  <rect x="760" y="210" width="436" height="86" rx="16" fill="#1b1824" stroke="#d6b07a" stroke-opacity="0.45"/>
  <text x="978" y="262" text-anchor="middle" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">1. Imagem &amp; Autoridade</text>

  <rect x="802" y="322" width="352" height="86" rx="16" fill="#1f1824" stroke="#c92a42" stroke-opacity="0.6"/>
  <text x="978" y="374" text-anchor="middle" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">2. Atração de Interessados</text>

  <rect x="844" y="434" width="268" height="86" rx="16" fill="#231922" stroke="#d6b07a" stroke-opacity="0.5"/>
  <text x="978" y="486" text-anchor="middle" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">3. Apoio Comercial</text>

  <rect x="884" y="546" width="188" height="86" rx="16" fill="#c92a42"/>
  <text x="978" y="598" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">4. Matrículas</text>

  <rect x="84" y="646" width="220" height="52" rx="26" fill="#1b1824" stroke="#d6b07a" stroke-opacity="0.5"/>
  <text x="194" y="679" text-anchor="middle" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700">2017 — 2024</text>
</svg>`;

const caseTrevisanSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0a0e"/>
      <stop offset="100%" stop-color="#15121a"/>
    </linearGradient>
    <radialGradient id="spot" cx="0.78" cy="0.6" r="0.5">
      <stop offset="0%" stop-color="#c92a42" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#0b0a0e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>
  <rect width="1280" height="800" fill="url(#spot)"/>

  <text x="84" y="94" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="4">TREVISAN ESCOLA DE NEGÓCIOS · 3 UNIDADES</text>

  <text x="84" y="245" fill="#f5efe8" font-family="Georgia, serif" font-size="68">Gestão em</text>
  <text x="84" y="325" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="72">Três Praças.</text>
  <line x1="84" y1="368" x2="480" y2="368" stroke="#c92a42" stroke-width="3"/>

  <text x="84" y="448" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Controle de orçamento e anúncios no Google</text>
  <text x="84" y="504" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Campanhas on-line, off-line e imprensa</text>
  <text x="84" y="560" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Eventos com parceiros e medição de retorno</text>

  <!-- 3 cards grandes de cidades -->
  <rect x="770" y="210" width="426" height="122" rx="18" fill="#17141e" stroke="#d6b07a" stroke-opacity="0.5"/>
  <text x="808" y="264" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700">São Paulo</text>
  <text x="808" y="302" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="19">Graduação, MBA e Educação Executiva</text>

  <rect x="770" y="356" width="426" height="122" rx="18" fill="#17141e" stroke="#c92a42" stroke-opacity="0.6"/>
  <text x="808" y="410" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700">Rio de Janeiro</text>
  <text x="808" y="448" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="19">Divulgação regional, mídia e eventos</text>

  <rect x="770" y="502" width="426" height="122" rx="18" fill="#17141e" stroke="#d6b07a" stroke-opacity="0.4"/>
  <text x="808" y="556" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700">Ribeirão Bonito</text>
  <text x="808" y="594" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="19">Comunicação integrada e projetos editoriais</text>

  <rect x="84" y="646" width="220" height="52" rx="26" fill="#17141e" stroke="#d6b07a" stroke-opacity="0.5"/>
  <text x="194" y="679" text-anchor="middle" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700">2012 — 2017</text>
</svg>`;

const caseFuturaSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0a0e"/>
      <stop offset="100%" stop-color="#171117"/>
    </linearGradient>
    <radialGradient id="spot" cx="0.25" cy="0.65" r="0.5">
      <stop offset="0%" stop-color="#c92a42" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0b0a0e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>
  <rect width="1280" height="800" fill="url(#spot)"/>

  <text x="84" y="94" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" letter-spacing="4">FUTURA IMBATÍVEL &amp; GIV · VAREJO E GRÁFICA</text>

  <text x="84" y="245" fill="#f5efe8" font-family="Georgia, serif" font-size="68">Apoio direto</text>
  <text x="84" y="325" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="72">às 15 Lojas.</text>
  <line x1="84" y1="368" x2="480" y2="368" stroke="#c92a42" stroke-width="3"/>

  <text x="84" y="448" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Campanhas mensais e sazonais com agências</text>
  <text x="84" y="504" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Materiais de vendas para 15 lojas físicas</text>
  <text x="84" y="560" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600">• Análise semanal de mercado e metas</text>

  <!-- Grade visual limpa 15 lojas -->
  ${Array.from({ length: 15 }, (_, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 766 + col * 146;
    const y = 200 + row * 94;
    const isAccent = idx % 4 === 0;
    return `<rect x="${x}" y="${y}" width="128" height="76" rx="14" fill="${isAccent ? '#24141b' : '#16141d'}" stroke="${isAccent ? '#c92a42' : '#d6b07a'}" stroke-opacity="${isAccent ? '0.9' : '0.45'}" stroke-width="1.5"/>
            <text x="${x + 64}" y="${y + 45}" text-anchor="middle" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700">Loja ${String(idx + 1).padStart(2, '0')}</text>`;
  }).join('')}

  <rect x="84" y="646" width="220" height="52" rx="26" fill="#16141d" stroke="#d6b07a" stroke-opacity="0.5"/>
  <text x="194" y="679" text-anchor="middle" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700">2017 · Matriz SP</text>
</svg>`;

/* Comparador "Do planejamento à execução": alinhamento exato pixel a pixel */
const palcoFinalSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b090e"/>
      <stop offset="100%" stop-color="#15101a"/>
    </linearGradient>
    <linearGradient id="spot" x1="0.5" y1="0" x2="0.5" y2="1">
      <stop offset="0%" stop-color="#d6b07a" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#c92a42" stop-opacity="0.06"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="800" fill="url(#bg)"/>

  <!-- Barra superior -->
  <rect x="48" y="38" width="1184" height="68" rx="14" fill="#17131e" stroke="#f5efe8" stroke-opacity="0.16"/>
  <circle cx="84" cy="72" r="9" fill="#c92a42"/>
  <text x="110" y="79" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">CAMPANHA E EVENTO NO AR</text>
  <rect x="1004" y="51" width="204" height="42" rx="21" fill="#c92a42"/>
  <text x="1106" y="78" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">PUBLICADO</text>

  <!-- Coluna Esquerda: Palco -->
  <rect x="48" y="128" width="564" height="624" rx="18" fill="#141019" stroke="#d6b07a" stroke-opacity="0.38"/>
  <rect x="76" y="156" width="508" height="340" rx="14" fill="#0b090e" stroke="#f5efe8" stroke-opacity="0.12"/>
  <polygon points="180,156 480,156 566,456 94,456" fill="url(#spot)"/>
  <rect x="176" y="218" width="308" height="140" rx="12" fill="#1c121c" stroke="#d6b07a" stroke-opacity="0.7"/>
  <text x="330" y="286" text-anchor="middle" fill="#f5efe8" font-family="Georgia, serif" font-style="italic" font-size="40">Marca no Palco</text>
  <text x="330" y="324" text-anchor="middle" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="3">CENOGRAFIA E LUZ</text>
  <ellipse cx="330" cy="450" rx="196" ry="28" fill="#c92a42" fill-opacity="0.34" stroke="#d6b07a" stroke-opacity="0.6"/>

  <text x="76" y="556" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="2">EXPERIÊNCIA DO PÚBLICO</text>
  <text x="76" y="602" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700">Palco, Equipe &amp; Recepção</text>
  <text x="76" y="646" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="20">Fornecedores alinhados, roteiro claro</text>
  <text x="76" y="678" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="20">e operação fluida do início ao fim.</text>

  <!-- Coluna Direita: 3 Etapas Grandes -->
  <rect x="636" y="128" width="596" height="190" rx="18" fill="#17131e" stroke="#d6b07a" stroke-opacity="0.35"/>
  <text x="676" y="182" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="2">ANTES · DIVULGAÇÃO</text>
  <text x="676" y="232" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">Convites, Redes &amp; Imprensa</text>
  <text x="676" y="274" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="20">Comunicação interna e externa alinhadas.</text>

  <rect x="636" y="344" width="596" height="190" rx="18" fill="#1f141c" stroke="#c92a42" stroke-opacity="0.75"/>
  <text x="676" y="398" fill="#e84b63" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="2">DURANTE · ATIVAÇÃO</text>
  <text x="676" y="448" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">Cobertura ao Vivo &amp; Lojas</text>
  <text x="676" y="490" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="20">Atendimento aos convidados, parceiros e diretoria.</text>

  <rect x="636" y="560" width="596" height="192" rx="18" fill="#17131e" stroke="#d6b07a" stroke-opacity="0.4"/>
  <text x="676" y="614" fill="#d6b07a" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" letter-spacing="2">DEPOIS · RESULTADOS</text>
  <text x="676" y="664" fill="#f5efe8" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">Pesquisa de Escuta &amp; Retorno</text>
  <text x="676" y="706" fill="#dad2cb" font-family="Segoe UI, Arial, sans-serif" font-size="20">Medição de satisfação e retorno do investimento.</text>
</svg>`;

const palcoBlueprintSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#3b4358" stroke-width="0.8" stroke-opacity="0.45"/>
    </pattern>
  </defs>
  <rect width="1280" height="800" fill="#11131a"/>
  <rect width="1280" height="800" fill="url(#grid)"/>

  <!-- Barra superior exata -->
  <rect x="48" y="38" width="1184" height="68" rx="14" fill="#181b24" stroke="#6d7894" stroke-width="1.5" stroke-dasharray="6 4"/>
  <circle cx="84" cy="72" r="9" fill="none" stroke="#7eb8ff" stroke-width="2"/>
  <rect x="110" y="62" width="320" height="20" rx="5" fill="#4b546c"/>
  <rect x="1004" y="51" width="204" height="42" rx="21" fill="none" stroke="#7eb8ff" stroke-width="2"/>
  <text x="1106" y="78" text-anchor="middle" fill="#7eb8ff" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">RASCUNHO</text>

  <!-- Coluna Esquerda exata -->
  <rect x="48" y="128" width="564" height="624" rx="18" fill="#171922" stroke="#5b647a" stroke-width="1.5"/>
  <rect x="76" y="156" width="508" height="340" rx="14" fill="#13161f" stroke="#5b647a" stroke-dasharray="6 5"/>
  <line x1="76" y1="156" x2="584" y2="496" stroke="#474f63" stroke-width="1.5"/>
  <line x1="584" y1="156" x2="76" y2="496" stroke="#474f63" stroke-width="1.5"/>
  <rect x="176" y="218" width="308" height="140" rx="12" fill="#191d29" stroke="#7eb8ff" stroke-width="2"/>
  <text x="330" y="295" text-anchor="middle" fill="#7eb8ff" font-family="Segoe Print, Comic Sans MS, cursive" font-size="26">espaço do palco</text>
  <ellipse cx="330" cy="450" rx="196" ry="28" fill="none" stroke="#7eb8ff" stroke-dasharray="5 5"/>

  <rect x="76" y="542" width="210" height="14" rx="4" fill="#4f5870"/>
  <rect x="76" y="578" width="360" height="28" rx="5" fill="#636e8c"/>
  <rect x="76" y="630" width="380" height="16" rx="4" fill="#40485c"/>
  <rect x="76" y="662" width="330" height="16" rx="4" fill="#40485c"/>

  <!-- Coluna Direita exata -->
  <rect x="636" y="128" width="596" height="190" rx="18" fill="#171922" stroke="#5b647a" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="676" y="182" fill="#7eb8ff" font-family="Segoe Print, Comic Sans MS, cursive" font-size="22">1. planejar divulgação</text>
  <rect x="676" y="208" width="380" height="26" rx="5" fill="#5b6580"/>
  <rect x="676" y="256" width="440" height="16" rx="4" fill="#40485c"/>

  <rect x="636" y="344" width="596" height="190" rx="18" fill="#171922" stroke="#7eb8ff" stroke-width="2"/>
  <text x="676" y="398" fill="#d6b07a" font-family="Segoe Print, Comic Sans MS, cursive" font-size="22">2. definir equipe e dia</text>
  <rect x="676" y="424" width="380" height="26" rx="5" fill="#5b6580"/>
  <rect x="676" y="472" width="460" height="16" rx="4" fill="#40485c"/>

  <rect x="636" y="560" width="596" height="192" rx="18" fill="#171922" stroke="#5b647a" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="676" y="614" fill="#7eb8ff" font-family="Segoe Print, Comic Sans MS, cursive" font-size="22">3. medir resultados</text>
  <rect x="676" y="640" width="380" height="26" rx="5" fill="#5b6580"/>
  <rect x="676" y="688" width="420" height="16" rx="4" fill="#40485c"/>
</svg>`;

async function main() {
  await svgToWebp(caseAnhembiSvg, 'case-anhembi.webp');
  await svgToWebp(caseFipecafiSvg, 'case-fipecafi.webp');
  await svgToWebp(caseTrevisanSvg, 'case-trevisan.webp');
  await svgToWebp(caseFuturaSvg, 'case-futura.webp');
  await svgToWebp(palcoFinalSvg, 'palco-final.webp');
  await svgToWebp(palcoBlueprintSvg, 'palco-blueprint.webp');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
