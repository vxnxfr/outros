import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nmFonts = path.join(rootDir, 'node_modules', '@fontsource');
const outFontsDir = path.join(rootDir, 'src', 'assets', 'fonts');
const outMarcaPath = path.join(rootDir, 'src', 'assets', 'marca-famous.svg');

fs.mkdirSync(outFontsDir, { recursive: true });

const UPM = 1000;

function loadWoff(pkg, file) {
  const fullPath = path.join(nmFonts, pkg, 'files', file);
  const buf = fs.readFileSync(fullPath);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

function toCubicNormalized(srcCommands, srcUpm) {
  const s = UPM / srcUpm;
  const out = [];
  let cx = 0;
  let cy = 0;

  for (const cmd of srcCommands) {
    if (cmd.type === 'M') {
      cx = cmd.x * s;
      cy = cmd.y * s;
      out.push({ type: 'M', x: cx, y: cy });
    } else if (cmd.type === 'L') {
      cx = cmd.x * s;
      cy = cmd.y * s;
      out.push({ type: 'L', x: cx, y: cy });
    } else if (cmd.type === 'Q') {
      const qx = cmd.x1 * s;
      const qy = cmd.y1 * s;
      const ex = cmd.x * s;
      const ey = cmd.y * s;
      const c1x = cx + (2 / 3) * (qx - cx);
      const c1y = cy + (2 / 3) * (qy - cy);
      const c2x = ex + (2 / 3) * (qx - ex);
      const c2y = ey + (2 / 3) * (qy - ey);
      cx = ex;
      cy = ey;
      out.push({ type: 'C', x1: c1x, y1: c1y, x2: c2x, y2: c2y, x: ex, y: ey });
    } else if (cmd.type === 'C') {
      cx = cmd.x * s;
      cy = cmd.y * s;
      out.push({
        type: 'C',
        x1: cmd.x1 * s,
        y1: cmd.y1 * s,
        x2: cmd.x2 * s,
        y2: cmd.y2 * s,
        x: cx,
        y: cy,
      });
    } else if (cmd.type === 'Z') {
      out.push({ type: 'Z' });
    }
  }
  return out;
}

function transformCommands(cmds, advanceWidth, unicode, opts) {
  const adv = Math.round(advanceWidth * opts.scaleX);
  const cx = advanceWidth / 2;

  const mapPt = (px, py) => {
    let x = px * opts.scaleX;
    let y = py;
    if (opts.shearX) {
      x += (py - 340) * opts.shearX;
    }
    if (opts.flare && ((unicode >= 0x41 && unicode <= 0x5a) || (unicode >= 0xc0 && unicode <= 0xdf))) {
      if (y < 120 || y > 580) {
        x += (px - cx) * opts.flare;
      }
    }
    return [Math.round(x), Math.round(y)];
  };

  const pathOut = new opentype.Path();
  for (const cmd of cmds) {
    if (cmd.type === 'M') {
      const [x, y] = mapPt(cmd.x, cmd.y);
      pathOut.moveTo(x, y);
    } else if (cmd.type === 'L') {
      const [x, y] = mapPt(cmd.x, cmd.y);
      pathOut.lineTo(x, y);
    } else if (cmd.type === 'C') {
      const [x1, y1] = mapPt(cmd.x1, cmd.y1);
      const [x2, y2] = mapPt(cmd.x2, cmd.y2);
      const [x, y] = mapPt(cmd.x, cmd.y);
      pathOut.curveTo(x1, y1, x2, y2, x, y);
    } else if (cmd.type === 'Z') {
      pathOut.close();
    }
  }

  return { advanceWidth: adv, path: pathOut };
}

function makeDiamondPath(cx, cy, rx, ry) {
  const p = new opentype.Path();
  // 8-facet cut diamond echoing the octagonal bottle cap
  const fx = Math.round(rx * 0.38);
  const fy = Math.round(ry * 0.38);
  p.moveTo(Math.round(cx), Math.round(cy + ry));
  p.lineTo(Math.round(cx + fx), Math.round(cy + fy));
  p.lineTo(Math.round(cx + rx), Math.round(cy));
  p.lineTo(Math.round(cx + fx), Math.round(cy - fy));
  p.lineTo(Math.round(cx), Math.round(cy - ry));
  p.lineTo(Math.round(cx - fx), Math.round(cy - fy));
  p.lineTo(Math.round(cx - rx), Math.round(cy));
  p.lineTo(Math.round(cx - fx), Math.round(cy + fy));
  p.close();
  return p;
}

function addThickLine(p, x0, y0, x1, y1, halfW) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * halfW;
  const ny = (dx / len) * halfW;
  p.moveTo(Math.round(x0 + nx), Math.round(y0 + ny));
  p.lineTo(Math.round(x1 + nx), Math.round(y1 + ny));
  p.lineTo(Math.round(x1 - nx), Math.round(y1 - ny));
  p.lineTo(Math.round(x0 - nx), Math.round(y0 - ny));
  p.close();
}

function synthesizeSymbol(unicode, defaultAdv) {
  const p = new opentype.Path();
  const adv = defaultAdv;
  const cx = adv / 2;
  const hw = 28;

  if (unicode === 0x2212 || unicode === 0x2013) {
    // Minus / en-dash
    const w = unicode === 0x2013 ? 210 : 180;
    addThickLine(p, cx - w, 320, cx + w, 320, hw);
    return { advanceWidth: adv, path: p };
  }
  if (unicode === 0x2014) {
    // Em-dash
    addThickLine(p, 70, 320, adv - 70, 320, hw);
    return { advanceWidth: adv, path: p };
  }
  if (unicode === 0x00d7) {
    // Multiplication sign
    const r = 155;
    addThickLine(p, cx - r, 320 - r, cx + r, 320 + r, hw);
    addThickLine(p, cx - r, 320 + r, cx + r, 320 - r, hw);
    return { advanceWidth: adv, path: p };
  }
  if (unicode === 0x2192) {
    // Right arrow ->
    const aw = Math.max(adv, 760);
    const xL = 90;
    const xR = aw - 90;
    const y = 320;
    addThickLine(p, xL, y, xR - 20, y, hw);
    addThickLine(p, xR - 175, y + 150, xR, y, hw);
    addThickLine(p, xR - 175, y - 150, xR, y, hw);
    return { advanceWidth: aw, path: p };
  }
  if (unicode === 0x2190) {
    // Left arrow <-
    const aw = Math.max(adv, 760);
    const xL = 90;
    const xR = aw - 90;
    const y = 320;
    addThickLine(p, xL + 20, y, xR, y, hw);
    addThickLine(p, xL + 175, y + 150, xL, y, hw);
    addThickLine(p, xL + 175, y - 150, xL, y, hw);
    return { advanceWidth: aw, path: p };
  }
  if (unicode === 0x2197) {
    // North-east arrow ↗
    const aw = Math.max(adv, 720);
    const x0 = 140;
    const y0 = 120;
    const x1 = aw - 140;
    const y1 = 560;
    addThickLine(p, x0, y0, x1 - 15, y1 - 15, hw);
    addThickLine(p, x1 - 210, y1, x1, y1, hw);
    addThickLine(p, x1, y1 - 210, x1, y1, hw);
    return { advanceWidth: aw, path: p };
  }
  if (unicode === 0x2713) {
    // Checkmark ✓
    const aw = Math.max(adv, 740);
    addThickLine(p, 110, 290, 300, 100, hw + 4);
    addThickLine(p, 290, 100, aw - 110, 590, hw + 4);
    return { advanceWidth: aw, path: p };
  }
  if (unicode === 0x00ba) {
    // Masculine ordinal º
    const aw = Math.max(adv, 420);
    const ox = aw / 2;
    const oy = 560;
    const r = 105;
    const ir = 52;
    p.moveTo(ox, oy + r);
    p.lineTo(ox + r, oy);
    p.lineTo(ox, oy - r);
    p.lineTo(ox - r, oy);
    p.close();
    p.moveTo(ox, oy - ir);
    p.lineTo(ox + ir, oy);
    p.lineTo(ox, oy + ir);
    p.lineTo(ox - ir, oy);
    p.close();
    addThickLine(p, ox - 105, 390, ox + 105, 390, 22);
    return { advanceWidth: aw, path: p };
  }
  return null;
}

const RECIPES = [
  {
    pkg: 'cinzel',
    files: ['cinzel-latin-700-normal.woff', 'cinzel-latin-ext-700-normal.woff'],
    outFile: 'FamousObelisk-Bold.otf',
    familyName: 'Famous Obelisk',
    styleName: 'Bold',
    scaleX: 1.06,
    flare: 0.055,
    shearX: 0,
    mono: false,
    weightClass: 700,
    isItalic: false,
  },
  {
    pkg: 'cormorant-garamond',
    files: ['cormorant-garamond-latin-500-normal.woff', 'cormorant-garamond-latin-ext-500-normal.woff'],
    outFile: 'FamousNocturne-Regular.otf',
    familyName: 'Famous Nocturne',
    styleName: 'Regular',
    scaleX: 1.03,
    flare: 0,
    shearX: 0.018,
    mono: false,
    weightClass: 400,
    isItalic: false,
  },
  {
    pkg: 'cormorant-garamond',
    files: ['cormorant-garamond-latin-500-italic.woff', 'cormorant-garamond-latin-ext-500-italic.woff'],
    outFile: 'FamousNocturne-Italic.otf',
    familyName: 'Famous Nocturne',
    styleName: 'Italic',
    scaleX: 1.03,
    flare: 0,
    shearX: 0.025,
    mono: false,
    weightClass: 400,
    isItalic: true,
  },
  {
    pkg: 'plus-jakarta-sans',
    files: ['plus-jakarta-sans-latin-400-normal.woff', 'plus-jakarta-sans-latin-ext-400-normal.woff'],
    outFile: 'FamousAtelier-Sans.otf',
    familyName: 'Famous Atelier',
    styleName: 'Regular',
    scaleX: 1.015,
    flare: 0,
    shearX: 0,
    mono: false,
    weightClass: 400,
    isItalic: false,
  },
  {
    pkg: 'space-mono',
    files: ['space-mono-latin-400-normal.woff', 'space-mono-latin-ext-400-normal.woff'],
    outFile: 'FamousCipher-Mono.otf',
    familyName: 'Famous Cipher',
    styleName: 'Regular',
    scaleX: 0.95,
    flare: 0,
    shearX: 0,
    mono: true,
    weightClass: 400,
    isItalic: false,
  },
];

const REQUIRED_SYMBOLS = [0x00ba, 0x00d7, 0x2013, 0x2014, 0x2212, 0x2190, 0x2192, 0x2197, 0x2713];

function buildFont(recipe) {
  const srcFonts = recipe.files.map((f) => loadWoff(recipe.pkg, f));
  const primary = srcFonts[0];
  const primaryScale = UPM / primary.unitsPerEm;
  const ascender = Math.round((primary.ascender || 800) * primaryScale);
  const descender = Math.round((primary.descender || -200) * primaryScale);

  const byUnicode = new Map();
  for (const src of srcFonts) {
    const numGlyphs = src.glyphs.length;
    for (let i = 0; i < numGlyphs; i++) {
      const g = src.glyphs.get(i);
      const u = g.unicode;
      if (!u || u < 0x20 || u > 0xffff || byUnicode.has(u)) continue;
      const normCmds = toCubicNormalized(g.path.commands, src.unitsPerEm);
      const normAdv = (g.advanceWidth || src.unitsPerEm * 0.5) * (UPM / src.unitsPerEm);
      byUnicode.set(u, { unicode: u, cmds: normCmds, advanceWidth: normAdv });
    }
  }

  const monoAdv = byUnicode.has(0x4d)
    ? Math.round(byUnicode.get(0x4d).advanceWidth * recipe.scaleX)
    : 580;

  // Replace . (0x002E) and · (0x00B7) with faceted diamonds
  const periodAdv = recipe.mono ? monoAdv : Math.round((byUnicode.get(0x002e)?.advanceWidth || 260) * recipe.scaleX);
  byUnicode.set(0x002e, {
    unicode: 0x002e,
    bespoke: true,
    advanceWidth: periodAdv,
    path: makeDiamondPath(periodAdv / 2, 72, 68, 72),
  });

  const midDotAdv = recipe.mono ? monoAdv : Math.round((byUnicode.get(0x00b7)?.advanceWidth || 300) * recipe.scaleX);
  byUnicode.set(0x00b7, {
    unicode: 0x00b7,
    bespoke: true,
    advanceWidth: midDotAdv,
    path: makeDiamondPath(midDotAdv / 2, 330, 74, 74),
  });

  // Synthesize missing symbols (and always use crisp bespoke arrows)
  for (const sym of REQUIRED_SYMBOLS) {
    const isArrow = sym === 0x2190 || sym === 0x2192 || sym === 0x2197 || sym === 0x2713;
    if (!byUnicode.has(sym) || isArrow) {
      const synth = synthesizeSymbol(sym, recipe.mono ? monoAdv : 580);
      if (synth) {
        byUnicode.set(sym, {
          unicode: sym,
          bespoke: true,
          advanceWidth: recipe.mono ? monoAdv : synth.advanceWidth,
          path: synth.path,
        });
      }
    }
  }

  const notdefPath = new opentype.Path();
  notdefPath.moveTo(80, 0);
  notdefPath.lineTo(440, 0);
  notdefPath.lineTo(440, 680);
  notdefPath.lineTo(80, 680);
  notdefPath.close();
  notdefPath.moveTo(140, 60);
  notdefPath.lineTo(140, 620);
  notdefPath.lineTo(380, 620);
  notdefPath.lineTo(380, 60);
  notdefPath.close();

  const glyphs = [
    new opentype.Glyph({
      name: '.notdef',
      advanceWidth: 520,
      path: notdefPath,
    }),
  ];

  const sortedCodes = Array.from(byUnicode.keys()).sort((a, b) => a - b);
  for (const u of sortedCodes) {
    const entry = byUnicode.get(u);
    const name = u === 0x20 ? 'space' : `uni${u.toString(16).toUpperCase().padStart(4, '0')}`;
    let adv;
    let gPath;
    if (entry.bespoke) {
      adv = Math.round(entry.advanceWidth);
      gPath = entry.path;
    } else {
      const transformed = transformCommands(entry.cmds, entry.advanceWidth, u, recipe);
      adv = transformed.advanceWidth;
      gPath = transformed.path;
    }

    glyphs.push(
      new opentype.Glyph({
        name,
        unicode: u,
        advanceWidth: Math.max(0, adv),
        path: gPath,
      })
    );
  }

  const font = new opentype.Font({
    familyName: recipe.familyName,
    styleName: recipe.styleName,
    unitsPerEm: UPM,
    ascender,
    descender: descender < 0 ? descender : -200,
    glyphs,
  });

  // Set OS/2 metadata
  font.tables.os2.usWeightClass = recipe.weightClass;
  if (recipe.isItalic) {
    font.tables.os2.fsSelection |= 1;
  }

  const ab = font.toArrayBuffer();
  const outPath = path.join(outFontsDir, recipe.outFile);
  fs.writeFileSync(outPath, Buffer.from(ab));

  // Verify round-trip parse
  const reParsed = opentype.parse(fs.readFileSync(outPath).buffer);
  console.log(
    `[Foundry] Built ${recipe.outFile}: ${reParsed.glyphs.length} glyphs, ${(ab.byteLength / 1024).toFixed(1)} KB`
  );
  return reParsed;
}

const built = {};
for (const recipe of RECIPES) {
  built[recipe.outFile] = buildFont(recipe);
}

// Generate bespoke vector wordmark marca-famous.svg from FamousObelisk-Bold
const displayFont = built['FamousObelisk-Bold.otf'];
const word = 'FAMOUS';
const fontSize = 100;
const tracking = 18;
const combinedPath = new opentype.Path();
let cursorX = 0;

for (let i = 0; i < word.length; i++) {
  const ch = word[i];
  const glyph = displayFont.charToGlyph(ch);
  const gPath = glyph.getPath(cursorX, 100, fontSize);
  combinedPath.extend(gPath);

  // Add subtle faceted diamond jewel centered inside the counter/crossbar region of 'A'
  if (ch === 'A') {
    const gb = gPath.getBoundingBox();
    const ax = (gb.x1 + gb.x2) / 2;
    const ay = gb.y1 + (gb.y2 - gb.y1) * 0.44;
    const dPath = makeDiamondPath(ax, ay, 4.2, 4.2);
    combinedPath.extend(dPath);
  }

  cursorX += (glyph.advanceWidth / displayFont.unitsPerEm) * fontSize + tracking;
}

const bbox = combinedPath.getBoundingBox();
const pad = 2;
const vx = (bbox.x1 - pad).toFixed(1);
const vy = (bbox.y1 - pad).toFixed(1);
const vw = (bbox.x2 - bbox.x1 + pad * 2).toFixed(1);
const vh = (bbox.y2 - bbox.y1 + pad * 2).toFixed(1);
const dAttr = combinedPath.toPathData(2);

const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}"><path fill="currentColor" d="${dAttr}"/></svg>`;
fs.writeFileSync(outMarcaPath, svgMarkup, 'utf8');
console.log(`[Foundry] Built marca-famous.svg (viewBox="${vx} ${vy} ${vw} ${vh}")`);

// Write SIL OFL 1.1 attribution file for the bespoke foundry derivatives
const oflNotice = `FAMOUS FOUNDRY — BESPOKE TYPE SYSTEM (SIL OFL 1.1)

The five bespoke OpenType fonts in this folder were geometrically sculpted and compiled
via sereno/scripts/build-bespoke-fonts.mjs for the FAMOUS fragrance experience:

- FamousObelisk-Bold.otf (derived from Cinzel, SIL OFL 1.1)
- FamousNocturne-Regular.otf & FamousNocturne-Italic.otf (derived from Cormorant Garamond, SIL OFL 1.1)
- FamousAtelier-Sans.otf (derived from Plus Jakarta Sans, SIL OFL 1.1)
- FamousCipher-Mono.otf (derived from Space Mono, SIL OFL 1.1)

Licensed under the SIL Open Font License, Version 1.1.
`;
fs.writeFileSync(path.join(outFontsDir, 'OFL-FAMOUS-FOUNDRY.txt'), oflNotice, 'utf8');
