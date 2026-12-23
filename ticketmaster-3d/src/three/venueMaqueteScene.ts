import * as THREE from 'three';
import type { ArchitectureVariant } from '../types/ticketmaster';
import type { VenueHotspot } from '../data/venueSpecs';

export interface VenueMaqueteCallbacks {
  onPinsUpdate: (pins: { id: string; x: number; y: number; visible: boolean }[]) => void;
}

export interface VenueMaqueteController {
  setLightingMode: (mode: 'day' | 'night') => void;
  setCutaway: (cutaway: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  focusHotspot: (hotspot: VenueHotspot) => void;
  resetCamera: () => void;
  dispose: () => void;
}

function buildEllipsePoint(t: number, rx: number, rz: number, power = 1.0): [number, number] {
  const s = Math.sin(t);
  const c = Math.cos(t);
  return [
    Math.sign(s) * Math.pow(Math.abs(s), power) * rx,
    Math.sign(c) * Math.pow(Math.abs(c), power) * rz,
  ];
}

function buildRingWall(
  rxIn: number,
  rzIn: number,
  rxOut: number,
  rzOut: number,
  yBot: number,
  yTop: number,
  segments: number,
  power = 1.0,
): THREE.BufferGeometry {
  const verts: number[] = [];
  for (let i = 0; i < segments; i += 1) {
    const t0 = (i / segments) * Math.PI * 2;
    const t1 = ((i + 1) / segments) * Math.PI * 2;
    const [x0b, z0b] = buildEllipsePoint(t0, rxIn, rzIn, power);
    const [x1b, z1b] = buildEllipsePoint(t1, rxIn, rzIn, power);
    const [x0t, z0t] = buildEllipsePoint(t0, rxOut, rzOut, power);
    const [x1t, z1t] = buildEllipsePoint(t1, rxOut, rzOut, power);
    verts.push(
      x0b, yBot, z0b, x1b, yBot, z1b, x1t, yTop, z1t,
      x0b, yBot, z0b, x1t, yTop, z1t, x0t, yTop, z0t,
    );
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.computeVertexNormals();
  return g;
}

function buildFlatRing(
  rxIn: number,
  rzIn: number,
  rxOut: number,
  rzOut: number,
  y: number,
  segments: number,
  power = 1.0,
): THREE.BufferGeometry {
  return buildRingWall(rxIn, rzIn, rxOut, rzOut, y, y, segments, power);
}

function addPitchWithMarkings(
  parent: THREE.Group,
  track: <T extends { dispose: () => void }>(item: T) => T,
  w = 18.5,
  d = 27.5,
  y = 0.32,
) {
  const pitch = new THREE.Mesh(
    track(new THREE.PlaneGeometry(w, d)),
    track(new THREE.MeshStandardMaterial({ color: 0x1b6b3a, roughness: 0.85 })),
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = y;
  parent.add(pitch);

  // Listras de corte no gramado
  const stripeMat = track(new THREE.MeshBasicMaterial({ color: 0x248248, transparent: true, opacity: 0.45 }));
  const stripeCount = 10;
  for (let i = 0; i < stripeCount; i += 2) {
    const s = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d / stripeCount)), stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(0, y + 0.01, -d / 2 + (d / stripeCount) * (i + 0.5));
    parent.add(s);
  }

  // Marcações FIFA em giz branco
  const lineMat = track(new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.88 }));
  const hw = w / 2 - 0.6;
  const hd = d / 2 - 0.8;
  const addLine = (pts: [number, number][]) => {
    const geo = track(
      new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, y + 0.03, z))),
    );
    parent.add(new THREE.Line(geo, lineMat));
  };
  addLine([[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [-hw, -hd]]);
  addLine([[-hw, 0], [hw, 0]]);
  const circlePts: [number, number][] = [];
  for (let i = 0; i <= 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    circlePts.push([Math.cos(a) * 2.4, Math.sin(a) * 2.4]);
  }
  addLine(circlePts);
  [-1, 1].forEach((dir) => {
    addLine([[-4.2, dir * hd], [-4.2, dir * (hd - 3.6)], [4.2, dir * (hd - 3.6)], [4.2, dir * hd]]);
    addLine([[-2.0, dir * hd], [-2.0, dir * (hd - 1.4)], [2.0, dir * (hd - 1.4)], [2.0, dir * hd]]);
  });
}

export function initVenueMaqueteScene(
  canvas: HTMLCanvasElement,
  variant: ArchitectureVariant,
  hotspots: VenueHotspot[],
  callbacks: VenueMaqueteCallbacks,
): VenueMaqueteController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 260);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Iluminação de Estúdio (Dia / Noite alternável) ---
  const hemi = new THREE.HemisphereLight(0xf1f5ff, 0x334155, 1.05);
  const key = new THREE.DirectionalLight(0xfffbeb, 1.9);
  key.position.set(36, 54, 42);
  const fill = new THREE.DirectionalLight(0x93c5fd, 0.85);
  fill.position.set(-40, 28, -32);
  const rim = new THREE.PointLight(0x00e5ff, 0, 120, 1.2);
  rim.position.set(0, 24, 0);
  scene.add(hemi, key, fill, rim);

  const nightAccents: THREE.Material[] = [];

  const applyLighting = (mode: 'day' | 'night') => {
    if (mode === 'day') {
      scene.background = new THREE.Color('#131b2c');
      scene.fog = new THREE.FogExp2('#131b2c', 0.0042);
      hemi.color.set(0xffffff);
      hemi.groundColor.set(0x475569);
      hemi.intensity = 1.15;
      key.color.set(0xfffbeb);
      key.intensity = 2.05;
      fill.intensity = 0.95;
      rim.intensity = 0;
    } else {
      scene.background = new THREE.Color('#040711');
      scene.fog = new THREE.FogExp2('#040711', 0.0062);
      hemi.color.set(0x64748b);
      hemi.groundColor.set(0x0b1020);
      hemi.intensity = 0.52;
      key.color.set(0x93c5fd);
      key.intensity = 0.72;
      fill.intensity = 0.48;
      rim.intensity = 140;
    }
    nightAccents.forEach((m) => {
      if ('emissiveIntensity' in m) {
        (m as THREE.MeshStandardMaterial).emissiveIntensity = mode === 'night' ? 0.95 : 0.18;
      }
    });
  };
  applyLighting('day');

  // --- Plinto / Base de Maquete de Museu ---
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const plinth = new THREE.Mesh(
    track(new THREE.BoxGeometry(76, 2.2, 82)),
    track(new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.75, metalness: 0.25 })),
  );
  plinth.position.y = -1.1;
  modelGroup.add(plinth);

  const plinthTrim = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(76.2, 2.24, 82.2))),
    track(new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })),
  );
  plinthTrim.position.y = -1.1;
  modelGroup.add(plinthTrim);

  const groundPlaza = new THREE.Mesh(
    track(new THREE.PlaneGeometry(74, 80)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.92 })),
  );
  groundPlaza.rotation.x = -Math.PI / 2;
  groundPlaza.position.y = 0.02;
  modelGroup.add(groundPlaza);

  const roofGroup = new THREE.Group();
  modelGroup.add(roofGroup);

  // Materiais arquitetônicos realistas de maquete
  const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.86, metalness: 0.08, side: THREE.DoubleSide }));
  const darkConcreteMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.12, side: THREE.DoubleSide }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.78, side: THREE.DoubleSide }));

  // =========================================================
  // 1. ESTÁDIO MORUMBIS (Vilanova Artigas — brutalista aberto)
  // =========================================================
  if (variant === 'morumbis') {
    addPitchWithMarkings(modelGroup, track, 18.0, 26.8, 0.24);
    // Pista perimetral cinza/vermelha
    modelGroup.add(
      new THREE.Mesh(track(buildFlatRing(11.6, 15.2, 13.8, 17.8, 0.2, 56, 1.0)), track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.85, side: THREE.DoubleSide }))),
    );
    // 3 anéis brutalistas de concreto armado abertos ao céu com faixas tricolores
    const ringSpecs = [
      { ri: 13.8, zi: 17.8, ro: 17.6, zo: 22.0, y0: 0.2, y1: 4.5, col: 0x991b1b },
      { ri: 17.4, zi: 21.8, ro: 21.2, zo: 26.2, y0: 4.5, y1: 9.2, col: 0xf1f5f9 },
      { ri: 21.0, zi: 26.0, ro: 24.4, zo: 29.8, y0: 9.2, y1: 14.0, col: 0x1e293b },
    ];
    ringSpecs.forEach((rs) => {
      modelGroup.add(
        new THREE.Mesh(
          track(buildRingWall(rs.ri, rs.zi, rs.ro, rs.zo, rs.y0, rs.y1, 64, 1.0)),
          track(new THREE.MeshStandardMaterial({ color: rs.col, roughness: 0.78, side: THREE.DoubleSide })),
        ),
      );
      modelGroup.add(
        new THREE.Mesh(track(buildRingWall(rs.ro, rs.zo, rs.ro, rs.zo, rs.y0 - 0.1, rs.y1 + 0.3, 64, 1.0)), concreteMat),
      );
    });
    // 44 pórticos/costelas brutais em concreto aparente
    for (let i = 0; i < 44; i += 1) {
      const t = (i / 44) * Math.PI * 2;
      const [px, pz] = buildEllipsePoint(t, 24.6, 30.0, 1.0);
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 14.4, 1.4)), concreteMat);
      rib.position.set(px, 7.2, pz);
      rib.lookAt(0, 7.2, 0);
      modelGroup.add(rib);
    }
    // 4 rampas monumentais externas (assinatura Vilanova Artigas)
    [
      [-23.5, 24.0],
      [23.5, 24.0],
      [-23.5, -24.0],
      [23.5, -24.0],
    ].forEach(([rx, rz]) => {
      const core = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.8, 13.8, 18)), darkConcreteMat);
      core.position.set(rx, 6.9, rz);
      modelGroup.add(core);
      for (let s = 0; s < 3; s += 1) {
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.3, 0.42, 8, 28)), concreteMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(rx, 2.8 + s * 4.2, rz);
        modelGroup.add(ring);
      }
    });
  }

  // =========================================================
  // 2. NUBANK PARQUE / ALLIANZ PARQUE (Edo Rocha — aço inox trançado)
  // =========================================================
  if (variant === 'nubank') {
    addPitchWithMarkings(modelGroup, track, 17.5, 25.5, 0.28);
    // Arquibancadas íngremes verdes próximas ao gramado
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(12.2, 15.6, 17.4, 21.0, 0.25, 6.8, 60, 0.72)),
        track(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.72, side: THREE.DoubleSide })),
      ),
    );
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(17.2, 20.8, 21.2, 24.8, 6.8, 13.4, 60, 0.72)),
        track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.68, side: THREE.DoubleSide })),
      ),
    );
    // Fachada externa em aço inox trançado AISI 444 + luz interna roxa/azul
    const innerGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.35,
        roughness: 0.5,
        side: THREE.DoubleSide,
      }),
    );
    nightAccents.push(innerGlowMat);
    modelGroup.add(
      new THREE.Mesh(track(buildRingWall(21.4, 25.0, 21.6, 25.2, 0.3, 14.0, 60, 0.72)), innerGlowMat),
    );
    const braidGeo = track(buildRingWall(21.9, 25.5, 22.1, 25.7, 0.3, 14.4, 54, 0.72));
    modelGroup.add(
      new THREE.LineSegments(
        track(new THREE.WireframeGeometry(braidGeo)),
        track(new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.85 })),
      ),
    );
    // Cobertura termoacústica treliçada (removível em "Corte aberto")
    roofGroup.add(
      new THREE.Mesh(track(buildFlatRing(12.8, 16.0, 22.3, 25.9, 14.6, 60, 0.72)), steelMat),
    );
    for (let i = 0; i < 24; i += 1) {
      const t = (i / 24) * Math.PI * 2;
      const [ox, oz] = buildEllipsePoint(t, 22.2, 25.8, 0.72);
      const [ix, iz] = buildEllipsePoint(t, 12.8, 16.0, 0.72);
      const len = Math.hypot(ox - ix, oz - iz);
      const truss = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.85, len)), darkConcreteMat);
      truss.position.set((ox + ix) * 0.5, 15.1, (oz + iz) * 0.5);
      truss.lookAt(ox, 15.1, oz);
      roofGroup.add(truss);
    }
  }

  // =========================================================
  // 3. ESTÁDIO MINEIRÃO (88 Costelas + Esplanada + Usina Solar)
  // =========================================================
  if (variant === 'mineirao') {
    // Esplanada elevada de 80.000 m²
    const esp = new THREE.Mesh(
      track(new THREE.CylinderGeometry(33.5, 34.2, 2.2, 48)),
      track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })),
    );
    esp.position.y = 1.1;
    modelGroup.add(esp);

    addPitchWithMarkings(modelGroup, track, 17.5, 25.5, 2.32);
    // Arquibancadas em 2 anéis
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(12.8, 16.6, 17.4, 21.4, 2.3, 8.2, 64, 1.0)),
        track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.72, side: THREE.DoubleSide })),
      ),
    );
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(17.2, 21.2, 22.0, 26.2, 8.2, 14.4, 64, 1.0)),
        track(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.7, side: THREE.DoubleSide })),
      ),
    );
    // As icônicas 88 costelas/pórticos modernistas em concreto aparente
    for (let i = 0; i < 88; i += 1) {
      const t = (i / 88) * Math.PI * 2;
      const [rx, rz] = buildEllipsePoint(t, 22.8, 27.0, 1.0);
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 13.0, 1.8)), concreteMat);
      rib.position.set(rx, 8.7, rz);
      rib.lookAt(0, 8.7, 0);
      modelGroup.add(rib);
    }
    // Cobertura estendida em membrana branca + Usina Solar Fotovoltaica (9.500 m²)
    const membraneMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.1, side: THREE.DoubleSide }));
    roofGroup.add(
      new THREE.Mesh(track(buildFlatRing(12.8, 16.4, 23.4, 27.6, 15.2, 64, 1.0)), membraneMat),
    );
    const solarMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        emissive: 0x0284c7,
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.85,
        side: THREE.DoubleSide,
      }),
    );
    nightAccents.push(solarMat);
    roofGroup.add(
      new THREE.Mesh(track(buildFlatRing(18.6, 22.4, 22.8, 26.8, 15.32, 64, 1.0)), solarMat),
    );
  }

  // =========================================================
  // 4. ESTÁDIO NILTON SANTOS / ENGENHÃO (4 Arcos + Pista Azul)
  // =========================================================
  if (variant === 'nilton') {
    addPitchWithMarkings(modelGroup, track, 15.8, 23.2, 0.26);
    // Pista azul olímpica de atletismo (Rio 2016)
    modelGroup.add(
      new THREE.Mesh(
        track(buildFlatRing(10.6, 14.0, 13.8, 17.8, 0.24, 60, 1.0)),
        track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.62, side: THREE.DoubleSide })),
      ),
    );
    // Arquibancadas olímpicas
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(14.0, 18.0, 21.8, 26.8, 0.24, 11.4, 60, 1.0)),
        track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, side: THREE.DoubleSide })),
      ),
    );
    modelGroup.add(
      new THREE.Mesh(track(buildRingWall(22.4, 27.4, 22.4, 27.4, 0.15, 11.9, 60, 1.0)), concreteMat),
    );
    // Cobertura flutuante + 4 GRANDES ARCOS METÁLICOS (222m L/O e 165m N/S)
    const archMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.14,
        roughness: 0.28,
        metalness: 0.68,
      }),
    );
    nightAccents.push(archMat);
    roofGroup.add(
      new THREE.Mesh(
        track(buildFlatRing(13.8, 17.8, 22.8, 27.6, 12.6, 60, 1.0)),
        track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.9, roughness: 0.35, side: THREE.DoubleSide })),
      ),
    );
    // 2 Arcos Leste / Oeste (222m)
    [-1, 1].forEach((side) => {
      const x = side * 19.6;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.85, 0.3, -28.0),
        new THREE.Vector3(x, 15.8, -14.0),
        new THREE.Vector3(x * 1.04, 23.0, 0),
        new THREE.Vector3(x, 15.8, 14.0),
        new THREE.Vector3(x * 0.85, 0.3, 28.0),
      ]);
      roofGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 44, 0.68, 10, false)), archMat));
    });
    // 2 Arcos Norte / Sul (165m)
    [-1, 1].forEach((side) => {
      const z = side * 22.5;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-22.5, 0.3, z * 0.85),
        new THREE.Vector3(-11.0, 14.2, z),
        new THREE.Vector3(0, 19.5, z * 1.03),
        new THREE.Vector3(11.0, 14.2, z),
        new THREE.Vector3(22.5, 0.3, z * 0.85),
      ]);
      roofGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, 0.56, 10, false)), archMat));
    });
  }

  // =========================================================
  // 5. AUTÓDROMO DE INTERLAGOS (Traçado F1 real + morrinhos)
  // =========================================================
  if (variant === 'interlagos') {
    // Relevo verde dos morrinhos
    const terrain = new THREE.Mesh(
      track(new THREE.PlaneGeometry(72, 76, 20, 20)),
      track(new THREE.MeshStandardMaterial({ color: 0x165b33, roughness: 0.94 })),
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = 0.08;
    const tPos = terrain.geometry.attributes.position;
    for (let i = 0; i < tPos.count; i += 1) {
      const vx = tPos.getX(i);
      const vy = tPos.getY(i);
      tPos.setZ(i, Math.sin(vx * 0.08) * Math.cos(vy * 0.07) * 0.52 + 0.25);
    }
    terrain.geometry.computeVertexNormals();
    modelGroup.add(terrain);

    // Traçado autêntico de Interlagos (Reta dos Boxes -> S do Senna -> Reta Oposta -> Lago -> Ferradura -> Junção)
    const trackPoints = [
      new THREE.Vector3(-24, 1.5, 22),   // Subida dos Boxes
      new THREE.Vector3(-26, 1.6, 4),    // Reta dos Boxes
      new THREE.Vector3(-24, 1.4, -12),  // Entrada S do Senna
      new THREE.Vector3(-19, 1.1, -18),  // S do Senna direita
      new THREE.Vector3(-13, 1.0, -23),  // Curva do Sol
      new THREE.Vector3(6, 0.95, -24),   // Reta Oposta
      new THREE.Vector3(24, 0.85, -18),  // Descida do Lago
      new THREE.Vector3(28, 0.85, -4),   // Ferradura
      new THREE.Vector3(18, 0.95, 2),    // Laranjinha
      new THREE.Vector3(6, 1.0, -6),     // Pinheirinho
      new THREE.Vector3(-4, 1.05, 4),    // Bico de Pato
      new THREE.Vector3(10, 1.0, 12),    // Mergulho
      new THREE.Vector3(16, 1.15, 22),   // Café / Junção
      new THREE.Vector3(-6, 1.4, 26),    // Retorno p/ Reta dos Boxes
    ];
    const circuitCurve = new THREE.CatmullRomCurve3(trackPoints, true);
    const asphalt = new THREE.Mesh(
      track(new THREE.TubeGeometry(circuitCurve, 180, 1.35, 8, true)),
      track(new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.78 })),
    );
    asphalt.scale.set(1, 0.25, 1);
    asphalt.position.y = 1.62;
    modelGroup.add(asphalt);

    // Zebras vermelha/branca sutis acompanhando a linha central
    const linePts = circuitCurve.getPoints(180).map((p) => new THREE.Vector3(p.x, p.y * 0.25 + 2.0, p.z));
    modelGroup.add(
      new THREE.Line(
        track(new THREE.BufferGeometry().setFromPoints(linePts)),
        track(new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.75 })),
      ),
    );

    // Edifício dos boxes + arquibancada principal
    const pits = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 2.2, 22)), concreteMat);
    pits.position.set(-20.8, 1.9, 6);
    modelGroup.add(pits);
    const mainStand = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 4.0, 24)), darkConcreteMat);
    mainStand.position.set(-30.5, 2.8, 6);
    modelGroup.add(mainStand);

    // Palco principal do festival no miolo + roda-gigante iluminada
    const festStage = new THREE.Mesh(
      track(new THREE.BoxGeometry(11.0, 4.6, 4.2)),
      track(new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.28, roughness: 0.4 })),
    );
    nightAccents.push(festStage.material as THREE.Material);
    festStage.position.set(14, 3.0, 14);
    festStage.rotation.y = -0.5;
    modelGroup.add(festStage);

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(22, 8.6, 18);
    wheelGroup.rotation.y = -0.65;
    const wheelRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(6.8, 0.28, 10, 44)),
      track(new THREE.MeshBasicMaterial({ color: 0x34d399 })),
    );
    wheelGroup.add(wheelRim);
    for (let i = 0; i < 12; i += 1) {
      const sp = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 13.5, 0.12)), steelMat);
      sp.rotation.z = (i / 12) * Math.PI * 2;
      wheelGroup.add(sp);
    }
    modelGroup.add(wheelGroup);
  }

  // =========================================================
  // 6. FARMASI ARENA (Arena fechada multiuso + 54 camarotes + jumbotron)
  // =========================================================
  if (variant === 'farmasi') {
    // Quadra central livre 40x60m (2.400 m²)
    const court = new THREE.Mesh(
      track(new THREE.PlaneGeometry(14.5, 21.5)),
      track(new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.42, metalness: 0.2 })),
    );
    court.rotation.x = -Math.PI / 2;
    court.position.y = 0.26;
    modelGroup.add(court);

    // Arquibancadas retráteis 360° (Níveis 1 e 3)
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(10.5, 13.6, 16.5, 19.6, 0.25, 6.2, 52, 0.72)),
        track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65, side: THREE.DoubleSide })),
      ),
    );
    // Anel Nível 2 — 54 Camarotes Corporativos envidraçados
    const vipMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.16,
        metalness: 0.85,
        side: THREE.DoubleSide,
      }),
    );
    nightAccents.push(vipMat);
    modelGroup.add(
      new THREE.Mesh(track(buildRingWall(16.4, 19.5, 18.8, 21.8, 6.2, 8.6, 52, 0.72)), vipMat),
    );
    // Nível 3 + fachada externa
    modelGroup.add(
      new THREE.Mesh(
        track(buildRingWall(18.6, 21.6, 20.6, 23.6, 8.6, 12.6, 52, 0.72)),
        track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, side: THREE.DoubleSide })),
      ),
    );
    modelGroup.add(
      new THREE.Mesh(track(buildRingWall(20.8, 23.8, 21.0, 24.0, 0.2, 13.0, 52, 0.72)), steelMat),
    );
    // Jumbotron central 4 faces
    const jumbo = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.6, 2.8, 5.6)),
      track(new THREE.MeshStandardMaterial({ color: 0x0b162c, emissive: 0x00e5ff, emissiveIntensity: 0.45, metalness: 0.75 })),
    );
    jumbo.position.set(0, 10.6, 0);
    modelGroup.add(jumbo);

    // Cúpula metálica totalmente fechada (abre com "Corte aberto"!)
    const domeGeo = track(new THREE.SphereGeometry(23.2, 48, 18, 0, Math.PI * 2, 0, Math.PI * 0.36));
    const dome = new THREE.Mesh(domeGeo, steelMat);
    dome.scale.set(0.98, 0.44, 1.1);
    dome.position.y = 9.0;
    roofGroup.add(dome);
  }

  // --- Câmera Orbital Suave ---
  let yaw = 0.56;
  let pitch = 0.52;
  let dist = variant === 'interlagos' ? 78 : variant === 'farmasi' ? 56 : 70;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let targetDist = dist;
  let autoRotate = true;
  let cutaway = false;
  let roofLift = 0;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  const onDown = (e: PointerEvent) => {
    isDragging = true;
    autoRotate = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const onMove = (e: PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw -= dx * 0.0068;
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0055, 0.16, 1.38);
  };
  const onUp = (e: PointerEvent) => {
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    canvas.style.cursor = 'grab';
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    targetDist = THREE.MathUtils.clamp(targetDist + e.deltaY * 0.04, 34, 118);
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const projVec = new THREE.Vector3();
  let rafId = 0;
  let last = performance.now();
  let lastPinEmit = 0;
  let disposed = false;

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (autoRotate && !isDragging) {
      targetYaw += dt * 0.14;
    }

    const damp = 1 - Math.exp(-7 * dt);
    yaw += (targetYaw - yaw) * damp;
    pitch += (targetPitch - pitch) * damp;
    dist += (targetDist - dist) * damp;

    // Elevação/ocultação suave da cobertura no modo "Corte aberto"
    const targetLift = cutaway ? 1 : 0;
    roofLift += (targetLift - roofLift) * (1 - Math.exp(-6 * dt));
    roofGroup.position.y = roofLift * 28;
    roofGroup.visible = roofLift < 0.96;

    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(0, 5.2, 0);

    if (now - lastPinEmit > 36) {
      lastPinEmit = now;
      const pins = hotspots.map((h) => {
        projVec.set(...h.position);
        projVec.project(camera);
        const visible =
          projVec.z < 1 &&
          projVec.x > -0.92 &&
          projVec.x < 0.92 &&
          projVec.y > -0.84 &&
          projVec.y < 0.9;
        return {
          id: h.id,
          x: (projVec.x * 0.5 + 0.5) * 100,
          y: (-projVec.y * 0.5 + 0.5) * 100,
          visible,
        };
      });
      callbacks.onPinsUpdate(pins);
    }

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(animate);

  return {
    setLightingMode: applyLighting,
    setCutaway: (c) => {
      cutaway = c;
    },
    setAutoRotate: (enabled) => {
      autoRotate = enabled;
    },
    focusHotspot: (h) => {
      autoRotate = false;
      targetYaw = h.cameraYaw;
      targetPitch = h.cameraPitch;
      targetDist = h.cameraDist;
    },
    resetCamera: () => {
      targetYaw = 0.56;
      targetPitch = 0.52;
      targetDist = variant === 'interlagos' ? 78 : variant === 'farmasi' ? 56 : 70;
      autoRotate = true;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
