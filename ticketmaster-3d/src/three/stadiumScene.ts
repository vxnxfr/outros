import * as THREE from 'three';
import { VENUES } from '../data/events';
import { degToRad, getStadiumPoint, type BowlStyle } from '../data/stadiumGeometry';
import type {
  CameraMode,
  EventItem,
  SeatItem,
  SectorPinCoord,
} from '../types/ticketmaster';

export interface StadiumSceneCallbacks {
  onPinsUpdate: (pins: SectorPinCoord[]) => void;
  onSelectSector: (sectorId: string) => void;
  onHoverSector: (sectorId: string | null) => void;
  onSelectSeat: (seatId: string) => void;
  onHoverSeat: (seat: SeatItem | null) => void;
}

export interface StadiumSceneState {
  cameraMode: CameraMode;
  selectedSectorId: string | null;
  focusedSeatId: string | null;
  selectedSeatIds: string[];
  hoveredSeatId: string | null;
}

export interface StadiumSceneController {
  updateState: (next: StadiumSceneState) => void;
  resetView: () => void;
  dispose: () => void;
}

interface SeatMeshEntry {
  mesh: THREE.InstancedMesh;
  seats: SeatItem[];
  sectorColor: THREE.Color;
  sectorId: string;
}

const COLOR_OCCUPIED = new THREE.Color('#222B3B');
const COLOR_PCD = new THREE.Color('#A855F7');
const COLOR_SELECTED = new THREE.Color('#F5B731');
const COLOR_HOVER = new THREE.Color('#FFFFFF');

/**
 * Assento real esculpido de estádio (assento + encosto inclinado + pedestal).
 * Orientado com o encosto em -Z e frente voltada para +Z (combinando com yawOffset).
 */
function createSculptedSeatGeometry(): THREE.BufferGeometry {
  const parts: { geo: THREE.BufferGeometry; tx: number; ty: number; tz: number; rx?: number }[] = [
    { geo: new THREE.BoxGeometry(0.56, 0.13, 0.48), tx: 0, ty: 0.24, tz: 0.03 },
    { geo: new THREE.BoxGeometry(0.56, 0.56, 0.11), tx: 0, ty: 0.54, tz: -0.18, rx: -0.14 },
    { geo: new THREE.BoxGeometry(0.18, 0.2, 0.2), tx: 0, ty: 0.1, tz: 0 },
  ];

  const positions: number[] = [];
  const normals: number[] = [];
  const tempMat = new THREE.Matrix4();
  const rotMat = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    tempMat.makeTranslation(p.tx, p.ty, p.tz);
    if (p.rx) {
      rotMat.makeRotationX(p.rx);
      tempMat.multiply(rotMat);
    }
    const normalMat = new THREE.Matrix3().getNormalMatrix(tempMat);
    const posAttr = g.attributes.position;
    const normAttr = g.attributes.normal;
    for (let i = 0; i < posAttr.count; i += 1) {
      v.fromBufferAttribute(posAttr, i).applyMatrix4(tempMat);
      positions.push(v.x, v.y, v.z);
      n.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      normals.push(n.x, n.y, n.z);
    }
    p.geo.dispose();
    if (g !== p.geo) g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

/**
 * Constrói uma cunha sólida de arquibancada curva (parede frontal + piso horizontal + parede traseira),
 * permitindo encaixar todos os setores perfeitamente ao redor do estádio sem frestas nem caixas soltas.
 */
function buildCurvedStepSolidGeometry(
  startRad: number,
  endRad: number,
  rInner: number,
  rOuter: number,
  yBottom: number,
  yTop: number,
  segments: number,
  bowlStyle: BowlStyle,
): THREE.BufferGeometry {
  const verts: number[] = [];
  const pushQuad = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
  ) => {
    verts.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    verts.push(ax, ay, az, cx, cy, cz, dx, dy, dz);
  };

  for (let i = 0; i < segments; i += 1) {
    const t0 = startRad + ((endRad - startRad) * i) / segments;
    const t1 = startRad + ((endRad - startRad) * (i + 1)) / segments;

    const [ix0, iz0] = getStadiumPoint(t0, rInner, bowlStyle);
    const [ix1, iz1] = getStadiumPoint(t1, rInner, bowlStyle);
    const [ox0, oz0] = getStadiumPoint(t0, rOuter, bowlStyle);
    const [ox1, oz1] = getStadiumPoint(t1, rOuter, bowlStyle);

    // Piso superior (onde apoiam as cadeiras)
    pushQuad(ix0, yTop, iz0, ox0, yTop, oz0, ox1, yTop, oz1, ix1, yTop, iz1);
    // Espelho frontal (voltado para o campo)
    pushQuad(ix0, yBottom, iz0, ix1, yBottom, iz1, ix1, yTop, iz1, ix0, yTop, iz0);
    // Parede externa
    pushQuad(ox1, yBottom, oz1, ox0, yBottom, oz0, ox0, yTop, oz0, ox1, yTop, oz1);
  }

  // Fechamentos laterais da cunha
  const [six, siz] = getStadiumPoint(startRad, rInner, bowlStyle);
  const [sox, soz] = getStadiumPoint(startRad, rOuter, bowlStyle);
  pushQuad(sox, yBottom, soz, six, yBottom, siz, six, yTop, siz, sox, yTop, soz);

  const [eix, eiz] = getStadiumPoint(endRad, rInner, bowlStyle);
  const [eox, eoz] = getStadiumPoint(endRad, rOuter, bowlStyle);
  pushQuad(eix, yBottom, eiz, eox, yBottom, eoz, eox, yTop, eoz, eix, yTop, eiz);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCurvedWallGeometry(
  startRad: number,
  endRad: number,
  rInner: number,
  rOuter: number,
  yBottom: number,
  yTop: number,
  segments: number,
  bowlStyle: BowlStyle,
): THREE.BufferGeometry {
  const verts: number[] = [];
  for (let i = 0; i < segments; i += 1) {
    const t0 = startRad + ((endRad - startRad) * i) / segments;
    const t1 = startRad + ((endRad - startRad) * (i + 1)) / segments;
    const [x0b, z0b] = getStadiumPoint(t0, rInner, bowlStyle);
    const [x1b, z1b] = getStadiumPoint(t1, rInner, bowlStyle);
    const [x0t, z0t] = getStadiumPoint(t0, rOuter, bowlStyle);
    const [x1t, z1t] = getStadiumPoint(t1, rOuter, bowlStyle);
    verts.push(
      x0b, yBottom, z0b, x1b, yBottom, z1b, x1t, yTop, z1t,
      x0b, yBottom, z0b, x1t, yTop, z1t, x0t, yTop, z0t,
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildCurvedLinePoints(
  startRad: number,
  endRad: number,
  rOffset: number,
  y: number,
  segments: number,
  bowlStyle: BowlStyle,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = startRad + ((endRad - startRad) * i) / segments;
    const [x, z] = getStadiumPoint(t, rOffset, bowlStyle);
    pts.push(new THREE.Vector3(x, y, z));
  }
  return pts;
}

export function initStadiumScene3D(
  canvas: HTMLCanvasElement,
  event: EventItem,
  seatsBySector: Record<string, SeatItem[]>,
  initialState: StadiumSceneState,
  callbacks: StadiumSceneCallbacks,
): StadiumSceneController | null {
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

  const venue = VENUES[event.venueId];
  const bowlStyle: BowlStyle = venue?.bowlStyle ?? 'oval';
  const variant = venue?.architectureVariant ?? 'morumbis';

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050914');
  scene.fog = new THREE.FogExp2('#050914', 0.0068);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.15, 240);

  const primaryColor = new THREE.Color(event.stagePrimaryColor || '#026CDF');
  const secondaryColor = new THREE.Color(event.stageSecondaryColor || '#00E5FF');

  // --- Iluminação Cinematográfica de Estádio (interior + fachada nítida) ---
  scene.add(new THREE.HemisphereLight(0xaad0ff, 0x151e34, 0.85));

  const mainDirLight = new THREE.DirectionalLight(0xf1f5ff, 1.5);
  mainDirLight.position.set(22, 54, 34);
  scene.add(mainDirLight);

  const rimBackLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
  rimBackLight.position.set(-28, 30, -34);
  scene.add(rimBackLight);

  const stageKeyLight = new THREE.PointLight(primaryColor.getHex(), 190, 75, 1.4);
  stageKeyLight.position.set(0, 14, -14);
  scene.add(stageKeyLight);

  const stageRimLight = new THREE.PointLight(secondaryColor.getHex(), 145, 68, 1.4);
  stageRimLight.position.set(10, 12, -10);
  scene.add(stageRimLight);

  const southFill = new THREE.PointLight(0x3b82f6, 70, 75, 1.5);
  southFill.position.set(0, 18, 26);
  scene.add(southFill);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const stadium = new THREE.Group();
  scene.add(stadium);

  // --- Base Urbana Noturna (plinto da maquete + esplanada iluminada) ---
  const groundMesh = new THREE.Mesh(
    track(new THREE.CircleGeometry(140, 64)),
    track(new THREE.MeshStandardMaterial({ color: 0x060a14, roughness: 0.94, metalness: 0.06 })),
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.58;
  stadium.add(groundMesh);

  const plinth = new THREE.Mesh(
    track(new THREE.BoxGeometry(108, 0.5, 118)),
    track(new THREE.MeshStandardMaterial({ color: 0x0d1323, roughness: 0.84, metalness: 0.2 })),
  );
  plinth.position.set(0, -0.27, 0);
  stadium.add(plinth);

  const plinthGrid = new THREE.GridHelper(104, 24, 0x1e293b, 0x111a2c);
  plinthGrid.position.set(0, 0.005, 0);
  stadium.add(plinthGrid);

  // Luzes de poste da esplanada ao redor do estádio
  const lampPts: number[] = [];
  for (let i = 0; i < 64; i += 1) {
    const t = (i / 64) * Math.PI * 2;
    const [lx, lz] = getStadiumPoint(t, 24.5, bowlStyle);
    lampPts.push(lx, 1.5, lz);
  }
  const lampGeo = track(new THREE.BufferGeometry());
  lampGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampPts, 3));
  stadium.add(
    new THREE.Points(
      lampGeo,
      track(
        new THREE.PointsMaterial({
          color: 0xfde68a,
          size: 0.52,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    ),
  );

  // Gramado / piso do campo contínuo até o anel inferior
  const fieldPts = buildCurvedLinePoints(0, Math.PI * 2, 1.0, 0.03, 64, bowlStyle);
  const fieldShape = new THREE.Shape();
  fieldPts.forEach((p, idx) => {
    if (idx === 0) fieldShape.moveTo(p.x, -p.z);
    else fieldShape.lineTo(p.x, -p.z);
  });
  fieldShape.closePath();
  const fieldGeo = track(new THREE.ShapeGeometry(fieldShape));
  const fieldMesh = new THREE.Mesh(
    fieldGeo,
    track(new THREE.MeshStandardMaterial({ color: 0x0b1426, roughness: 0.88, metalness: 0.14 })),
  );
  fieldMesh.rotation.x = -Math.PI / 2;
  fieldMesh.position.y = 0.04;
  stadium.add(fieldMesh);

  // --- Palco Principal Monumental em Maquete (Dia de Show ao Vivo, Norte: z = -15.5) ---
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 0, -15.5);
  stadium.add(stageGroup);

  const stageDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(22.2, 2.0, 9.2)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.72 })),
  );
  stageDeck.position.set(0, 1.0, 0);
  stageGroup.add(stageDeck);

  // Plataforma elevada da bateria (drum riser)
  const drumRiser = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.8, 0.55, 3.6)),
    track(new THREE.MeshStandardMaterial({ color: 0x162036, roughness: 0.35, metalness: 0.6 })),
  );
  drumRiser.position.set(0, 2.25, -0.5);
  stageGroup.add(drumRiser);

  // Faixa de LED frontal do palco + monitores de retorno
  const stageEdgeLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(22.3, 0.2, 0.2)),
    track(new THREE.MeshBasicMaterial({ color: primaryColor })),
  );
  stageEdgeLed.position.set(0, 1.98, 4.62);
  stageGroup.add(stageEdgeLed);

  const monitorGeo = track(new THREE.BoxGeometry(0.95, 0.32, 0.55));
  const monitorMat = track(new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.45, metalness: 0.5 }));
  [-6.8, -3.6, -1.2, 1.2, 3.6, 6.8].forEach((mx) => {
    const mon = new THREE.Mesh(monitorGeo, monitorMat);
    mon.position.set(mx, 2.15, 3.9);
    mon.rotation.x = -0.35;
    stageGroup.add(mon);
  });

  // Fileira de 12 subwoofers na base frontal do palco
  const subGeo = track(new THREE.BoxGeometry(1.35, 1.05, 0.9));
  const subMat = track(new THREE.MeshStandardMaterial({ color: 0x080c15, roughness: 0.65, metalness: 0.35 }));
  for (let i = 0; i < 12; i += 1) {
    const sx = -9.6 + i * 1.75;
    const sub = new THREE.Mesh(subGeo, subMat);
    sub.position.set(sx, 0.58, 4.95);
    stageGroup.add(sub);
  }

  // Escadas laterais iluminadas de acesso ao palco
  const stairMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
  [-11.5, 11.5].forEach((sx) => {
    for (let s = 0; s < 4; s += 1) {
      const step = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.38, 1.8)), stairMat);
      step.position.set(sx + (sx < 0 ? -s * 0.25 : s * 0.25), 0.35 + (3 - s) * 0.42, 1.6);
      stageGroup.add(step);
    }
  });

  // Passarela / B-Stage entrando na Pista Premium
  const catwalk = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.2, 1.72, 10.6)),
    track(new THREE.MeshStandardMaterial({ color: 0x111a2e, roughness: 0.32, metalness: 0.72 })),
  );
  catwalk.position.set(0, 0.86, 9.4);
  stageGroup.add(catwalk);

  const catwalkRim = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.28, 1.76, 10.66))),
    track(new THREE.LineBasicMaterial({ color: secondaryColor, transparent: true, opacity: 0.92 })),
  );
  catwalkRim.position.copy(catwalk.position);
  stageGroup.add(catwalkRim);

  const bStage = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.55, 2.75, 1.76, 32)),
    track(new THREE.MeshStandardMaterial({ color: 0x131d33, roughness: 0.3, metalness: 0.74 })),
  );
  bStage.position.set(0, 0.88, 14.3);
  stageGroup.add(bStage);

  const bStageRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.6, 0.1, 12, 48)),
    track(new THREE.MeshBasicMaterial({ color: secondaryColor })),
  );
  bStageRing.rotation.x = Math.PI / 2;
  bStageRing.position.set(0, 1.78, 14.3);
  stageGroup.add(bStageRing);

  // Silhuetas da banda e cantor(a) principal no B-Stage (escala real de maquete!)
  const perfMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x93c5fd, emissiveIntensity: 0.38, roughness: 0.4 }),
  );
  const addPerformer = (px: number, py: number, pz: number, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(px, py, pz);
    g.scale.setScalar(scale);
    const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.24, 1.05, 8)), perfMat);
    torso.position.y = 0.55;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 10, 10)), perfMat);
    head.position.y = 1.32;
    g.add(torso, head);
    stageGroup.add(g);
  };
  // Vocalista principal na ponta da passarela B-Stage sob follow-spot
  addPerformer(0, 1.78, 14.3, 1.15);
  // Guitarrista, baixista, tecladista e baterista no palco principal
  addPerformer(-4.6, 2.0, 1.8, 1.0);
  addPerformer(4.6, 2.0, 1.8, 1.0);
  addPerformer(7.2, 2.0, 0.4, 0.96);
  addPerformer(0, 2.52, -0.5, 0.95);
  // Bateria estilizada no riser
  const kick = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.55, 0.55, 0.55, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.3 })),
  );
  kick.rotation.x = Math.PI / 2;
  kick.position.set(0, 2.95, 0.2);
  stageGroup.add(kick);

  // Follow-spot dramático iluminando o(a) vocalista na passarela
  const followSpotGeo = track(new THREE.ConeGeometry(2.6, 14, 18, 1, true));
  const followSpot = new THREE.Mesh(
    followSpotGeo,
    track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  followSpot.position.set(0, 8.6, 14.3);
  stageGroup.add(followSpot);

  // Torres de truss metálico + arco superior de iluminação
  const trussMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.26 }));
  const speakerMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.78, roughness: 0.32 }));
  const pillarGeo = track(new THREE.BoxGeometry(0.95, 14.2, 0.95));
  [-10.8, 10.8].forEach((px) => {
    const frontP = new THREE.Mesh(pillarGeo, trussMat);
    frontP.position.set(px, 7.1, 3.8);
    const backP = new THREE.Mesh(pillarGeo, trussMat);
    backP.position.set(px, 7.1, -3.5);
    const crossEdge = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 14.25, 1.02))),
      track(new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 })),
    );
    crossEdge.position.copy(frontP.position);

    // Line-array curvo em "J" suspenso em cada ala do palco
    for (let j = 0; j < 7; j += 1) {
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 0.52, 1.0)), speakerMat);
      box.position.set(px * 1.11, 11.4 - j * 0.56, 3.1 - j * j * 0.02);
      box.rotation.x = 0.06 + j * 0.045;
      stageGroup.add(box);
    }

    // Coluna vertical de LED totem ao lado do telão
    const totem = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 9.8, 0.4)),
      track(new THREE.MeshBasicMaterial({ color: secondaryColor })),
    );
    totem.position.set(px * 0.88, 7.1, -1.8);

    stageGroup.add(frontP, backP, crossEdge, totem);
  });

  const roofBeam = new THREE.Mesh(track(new THREE.BoxGeometry(23.0, 1.15, 9.0)), trussMat);
  roofBeam.position.set(0, 14.4, 0.1);
  stageGroup.add(roofBeam);

  // Arco curvo luminoso sobre o palco
  const stageArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-10.8, 12.2, 3.8),
    new THREE.Vector3(-5.8, 16.0, 3.4),
    new THREE.Vector3(0, 17.0, 3.0),
    new THREE.Vector3(5.8, 16.0, 3.4),
    new THREE.Vector3(10.8, 12.2, 3.8),
  ]);
  stageGroup.add(
    new THREE.Mesh(
      track(new THREE.TubeGeometry(stageArchCurve, 32, 0.34, 8, false)),
      track(new THREE.MeshBasicMaterial({ color: primaryColor })),
    ),
  );

  // 24 moving-head lamp fixtures brilhantes na treliça frontal
  const fixtureGeo = track(new THREE.SphereGeometry(0.24, 10, 10));
  const fixtureMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const fixtureMesh = new THREE.InstancedMesh(fixtureGeo, fixtureMat, 24);
  const fixDummy = new THREE.Object3D();
  for (let i = 0; i < 24; i += 1) {
    const t = i / 23;
    const fx = -10.2 + t * 20.4;
    const fy = i < 12 ? 13.7 : 11.8;
    const fz = i < 12 ? 4.35 : -2.6;
    fixDummy.position.set(i < 12 ? -9.6 + (i / 11) * 19.2 : -9.6 + ((i - 12) / 11) * 19.2, fy, fz);
    if (i > 23) fixDummy.position.x = fx;
    fixDummy.updateMatrix();
    fixtureMesh.setMatrixAt(i, fixDummy.matrix);
    fixtureMesh.setColorAt(i, i % 3 === 0 ? primaryColor : i % 3 === 1 ? secondaryColor : new THREE.Color(0xffffff));
  }
  fixtureMesh.instanceMatrix.needsUpdate = true;
  if (fixtureMesh.instanceColor) fixtureMesh.instanceColor.needsUpdate = true;
  stageGroup.add(fixtureMesh);

  // Telão LED principal e laterais com a arte do show (Google Flow)
  const screenMat = track(new THREE.MeshBasicMaterial({ color: 0x10203a }));
  const mainScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(17.6, 9.8)), screenMat);
  mainScreen.position.set(0, 7.2, -2.2);
  stageGroup.add(mainScreen);

  const sideScreenGeo = track(new THREE.PlaneGeometry(5.2, 7.4));
  const leftScreen = new THREE.Mesh(sideScreenGeo, screenMat);
  leftScreen.position.set(-13.2, 7.1, 0.4);
  leftScreen.rotation.y = 0.36;
  const rightScreen = new THREE.Mesh(sideScreenGeo, screenMat);
  rightScreen.position.set(13.2, 7.1, 0.4);
  rightScreen.rotation.y = -0.36;
  stageGroup.add(leftScreen, rightScreen);

  const texLoader = new THREE.TextureLoader();
  let stageTexture: THREE.Texture | null = null;
  texLoader.load(event.image, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    stageTexture = tex;
    screenMat.color.set(0xffffff);
    screenMat.map = tex;
    screenMat.needsUpdate = true;
  });

  // 8 Feixes volumétricos animados do palco + leque de lasers
  const beamPivots: { pivot: THREE.Group; phase: number; speed: number; baseZ: number }[] = [];
  const beamGeo = track(new THREE.ConeGeometry(3.8, 34, 18, 1, true));
  beamGeo.translate(0, -17, 0);
  for (let i = 0; i < 8; i += 1) {
    const x = -9.8 + i * 2.8;
    const pivot = new THREE.Group();
    pivot.position.set(x, 13.7, 3.3);
    const cone = new THREE.Mesh(
      beamGeo,
      track(
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? primaryColor : secondaryColor,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    cone.rotation.x = -0.78;
    pivot.add(cone);
    stageGroup.add(pivot);
    beamPivots.push({ pivot, phase: i * 0.95, speed: 0.46 + (i % 3) * 0.14, baseZ: (i - 3.5) * 0.1 });
  }

  // Leque de lasers finos saindo do arco superior
  const laserPts: number[] = [];
  for (let i = 0; i < 10; i += 1) {
    const lx = -7.5 + (i / 9) * 15.0;
    laserPts.push(lx, 13.8, 3.6, lx * 2.8, 2.2, 26.0);
  }
  const laserGeo = track(new THREE.BufferGeometry());
  laserGeo.setAttribute('position', new THREE.Float32BufferAttribute(laserPts, 3));
  const laserFan = new THREE.LineSegments(
    laserGeo,
    track(
      new THREE.LineBasicMaterial({
        color: secondaryColor,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  stageGroup.add(laserFan);

  // Chamas / faíscas pirotécnicas animadas na frente do palco e passarela
  const pyroCount = 110;
  const pyroPos = new Float32Array(pyroCount * 3);
  for (let i = 0; i < pyroCount; i += 1) {
    const onCatwalk = i > 72;
    pyroPos[i * 3] = onCatwalk ? (Math.random() - 0.5) * 3.8 : (Math.random() - 0.5) * 20;
    pyroPos[i * 3 + 1] = 2.0 + Math.random() * 7.5;
    pyroPos[i * 3 + 2] = onCatwalk ? 5.0 + Math.random() * 10.0 : 4.2 + (Math.random() - 0.5) * 1.4;
  }
  const pyroGeo = track(new THREE.BufferGeometry());
  pyroGeo.setAttribute('position', new THREE.BufferAttribute(pyroPos, 3));
  const pyroPoints = new THREE.Points(
    pyroGeo,
    track(
      new THREE.PointsMaterial({
        color: 0xfde047,
        size: 0.3,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  stageGroup.add(pyroPoints);

  // Casa de som (FOH) + 2 torres de delay na pista
  const fohMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.2, 1.75, 2.8)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.55 })),
  );
  fohMesh.position.set(0, 0.88, 2.0);
  stadium.add(fohMesh);

  [-6.2, 6.2].forEach((dx) => {
    const pole = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 7.2, 0.4)), trussMat);
    pole.position.set(dx, 3.6, 2.0);
    const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.0, 0.9)), speakerMat);
    head.position.set(dx, 7.0, 2.0);
    stadium.add(pole, head);
  });

  // --- Setores Interativos de Pista (em pé, sem assento numerado) ---
  const interactiveSectorMeshes: THREE.Object3D[] = [];
  const sectorHighlightMats = new Map<
    string,
    { fill: THREE.MeshStandardMaterial; border: THREE.LineBasicMaterial; isStanding: boolean }
  >();

  const registerStandingZone = (
    sectorId: string,
    x: number,
    z: number,
    w: number,
    d: number,
    hexColor: string,
  ) => {
    const col = new THREE.Color(hexColor);
    const fillMat = track(
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.34,
        roughness: 0.65,
      }),
    );
    const zone = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.14, d)), fillMat);
    zone.position.set(x, 0.1, z);
    zone.userData = { kind: 'sector', sectorId };
    stadium.add(zone);
    interactiveSectorMeshes.push(zone);

    const borderMat = track(new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 }));
    const border = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.18, 0.22, d + 0.18))),
      borderMat,
    );
    border.position.set(x, 0.18, z);
    stadium.add(border);

    sectorHighlightMats.set(sectorId, { fill: fillMat, border: borderMat, isStanding: true });
  };

  const pistaPremiumSector = event.sectors.find((s) => s.id === 'pista-premium');
  const pistaSector = event.sectors.find((s) => s.id === 'pista');
  if (pistaPremiumSector) {
    registerStandingZone('pista-premium', 0, -5.0, 22.0, 10.6, pistaPremiumSector.color);
  }
  if (pistaSector) {
    registerStandingZone('pista', 0, 7.6, 23.8, 10.2, pistaSector.color);
  }

  // Multidão estilizada nas pistas
  const crowdGeo = track(new THREE.CylinderGeometry(0.11, 0.16, 1.32, 6));
  const crowdMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.1 }));
  const crowdCount = 460;
  const crowdMesh = new THREE.InstancedMesh(crowdGeo, crowdMat, crowdCount);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  for (let i = 0; i < crowdCount; i += 1) {
    const inPremium = i < 185;
    let cx = (Math.random() - 0.5) * (inPremium ? 20.0 : 21.8);
    const cz = inPremium ? -9.6 + Math.random() * 9.0 : 3.4 + Math.random() * 8.6;
    if (inPremium && Math.abs(cx) < 2.2 && cz < -1.0) cx += cx < 0 ? -2.4 : 2.4;
    dummy.position.set(cx, 0.7, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 0.85 + Math.random() * 0.28, 1);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(i, dummy.matrix);
    cTmp.set(inPremium ? 0x1e3a5f : 0x241d42).offsetHSL(0, 0, Math.random() * 0.08);
    crowdMesh.setColorAt(i, cTmp);
  }
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  stadium.add(crowdMesh);

  // Luzes de celular na pista
  const phonePts = new Float32Array(170 * 3);
  for (let i = 0; i < 170; i += 1) {
    const inPremium = i < 72;
    phonePts[i * 3] = (Math.random() - 0.5) * (inPremium ? 20 : 22);
    phonePts[i * 3 + 1] = 1.6 + Math.random() * 0.55;
    phonePts[i * 3 + 2] = inPremium ? -9.5 + Math.random() * 8.8 : 3.5 + Math.random() * 8.5;
  }
  const phoneGeo = track(new THREE.BufferGeometry());
  phoneGeo.setAttribute('position', new THREE.BufferAttribute(phonePts, 3));
  stadium.add(
    new THREE.Points(
      phoneGeo,
      track(
        new THREE.PointsMaterial({
          color: 0xfef3c7,
          size: 0.22,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    ),
  );

  // --- Arquibancadas Curvas Contínuas 360° (SEM caixas soltas!) ---
  const seatMeshEntries: SeatMeshEntry[] = [];
  const seatInteractiveMeshes: THREE.InstancedMesh[] = [];
  const seatGeo = track(createSculptedSeatGeometry());

  for (const sector of event.sectors) {
    if (sector.kind !== 'seated' || !sector.curvedArc || !sector.rows || !sector.cols) continue;
    const seats = seatsBySector[sector.id] ?? [];
    if (seats.length === 0) continue;

    const { startAngleDeg, endAngleDeg, baseRadialOffset, rowRadialStep, baseY, rowStepY } =
      sector.curvedArc;
    const startRad = degToRad(startAngleDeg);
    const endRad = degToRad(endAngleDeg);
    const blockCol = new THREE.Color(sector.color);

    const riserMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x161d2e,
        emissive: blockCol,
        emissiveIntensity: 0.08,
        roughness: 0.78,
        metalness: 0.16,
      }),
    );

    // Degraus curvos contínuos encostando exatamente nos setores vizinhos
    const segs = 16;
    for (let r = 0; r < sector.rows; r += 1) {
      const rIn = baseRadialOffset + r * rowRadialStep - 0.5;
      const rOut = rIn + rowRadialStep + 0.08;
      const yTop = baseY + r * rowStepY;
      const yBottom = r === 0 ? Math.max(0.05, baseY - 1.6) : yTop - rowStepY - 0.15;
      const stepMesh = new THREE.Mesh(
        track(buildCurvedStepSolidGeometry(startRad, endRad, rIn, rOut, yBottom, yTop, segs, bowlStyle)),
        riserMat,
      );
      stepMesh.userData = { kind: 'sector', sectorId: sector.id };
      stadium.add(stepMesh);
      interactiveSectorMeshes.push(stepMesh);
    }

    // Guarda-corpo curvo luminoso APENAS na frente do setor (sem gaiola de wireframe!)
    const frontPts = buildCurvedLinePoints(startRad, endRad, baseRadialOffset - 0.48, baseY + 0.35, segs, bowlStyle);
    const borderMat = track(new THREE.LineBasicMaterial({ color: blockCol, transparent: true, opacity: 0.85 }));
    stadium.add(
      new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(frontPts)), borderMat),
    );

    // Fitas de LED discretas nas escadas radiais laterais (divisão real entre setores)
    const aisleMat = track(new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.48 }));
    [startRad + degToRad(0.8), endRad - degToRad(0.8)].forEach((theta) => {
      for (let r = 0; r < sector.rows!; r += 1) {
        const [ax, az] = getStadiumPoint(theta, baseRadialOffset + r * rowRadialStep, bowlStyle);
        const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.07, 0.45)), aisleMat);
        strip.position.set(ax, baseY + r * rowStepY + 0.04, az);
        strip.lookAt(0, baseY + r * rowStepY + 0.04, -4);
        stadium.add(strip);
      }
    });

    // Se for Camarote VIP, adiciona marquise envidraçada curva dourada
    if (sector.id === 'camarote-vip') {
      const rIn = baseRadialOffset - 0.5;
      const rOut = baseRadialOffset + sector.rows * rowRadialStep + 0.3;
      const canopyGeo = track(
        buildCurvedStepSolidGeometry(
          startRad,
          endRad,
          rIn,
          rOut,
          baseY + sector.rows * rowStepY + 2.3,
          baseY + sector.rows * rowStepY + 2.55,
          segs,
          bowlStyle,
        ),
      );
      stadium.add(
        new THREE.Mesh(
          canopyGeo,
          track(
            new THREE.MeshStandardMaterial({
              color: 0xf5b731,
              transparent: true,
              opacity: 0.16,
              roughness: 0.14,
              metalness: 0.85,
            }),
          ),
        ),
      );
    }

    sectorHighlightMats.set(sector.id, { fill: riserMat, border: borderMat, isStanding: false });

    // InstancedMesh com cadeiras esculpidas seguindo exatamente a curva da arquibancada
    const seatMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.18 }));
    const iMesh = new THREE.InstancedMesh(seatGeo, seatMat, seats.length);
    iMesh.userData = { kind: 'seat', sectorId: sector.id };

    seats.forEach((seat, idx) => {
      dummy.position.set(seat.worldPos[0], seat.worldPos[1], seat.worldPos[2]);
      dummy.rotation.set(0, seat.yawOffset, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      iMesh.setMatrixAt(idx, dummy.matrix);
    });
    iMesh.instanceMatrix.needsUpdate = true;
    stadium.add(iMesh);
    seatInteractiveMeshes.push(iMesh);

    seatMeshEntries.push({
      mesh: iMesh,
      seats,
      sectorColor: blockCol,
      sectorId: sector.id,
    });
  }

  // --- Fechamento Norte contínuo atrás do palco (124° → 236°) para estádio 100% fechado ---
  const northStart = degToRad(124);
  const northEnd = degToRad(236);
  const northConcreteMat = track(
    new THREE.MeshStandardMaterial({
      color: bowlStyle === 'arena' ? 0x12162b : 0x1b2130,
      roughness: 0.85,
      metalness: 0.2,
      side: THREE.DoubleSide,
    }),
  );
  stadium.add(
    new THREE.Mesh(
      track(buildCurvedStepSolidGeometry(northStart, northEnd, 0.2, 8.2, 0.1, 5.8, 22, bowlStyle)),
      northConcreteMat,
    ),
  );
  stadium.add(
    new THREE.Mesh(
      track(buildCurvedStepSolidGeometry(northStart, northEnd, 8.6, 16.5, 5.8, 12.2, 22, bowlStyle)),
      northConcreteMat,
    ),
  );

  // Faixa de LED contínua (ribbon board) separando o Anel Inferior do Superior em 360°
  const ribbonColor =
    variant === 'nubank'
      ? 0x9333ea
      : variant === 'nilton'
        ? 0xff2e7e
        : variant === 'interlagos'
          ? 0x10b981
          : variant === 'mineirao' || variant === 'farmasi'
            ? 0x00e5ff
            : 0x026cdf;
  const ribbonPts = buildCurvedLinePoints(0, Math.PI * 2, 8.6, 6.8, 72, bowlStyle);
  stadium.add(
    new THREE.Line(
      track(new THREE.BufferGeometry().setFromPoints(ribbonPts)),
      track(new THREE.LineBasicMaterial({ color: ribbonColor })),
    ),
  );

  // Parede frontal de concreto entre Anel Inferior e Superior (mureta do anel)
  stadium.add(
    new THREE.Mesh(
      track(buildCurvedWallGeometry(0, Math.PI * 2, 8.6, 8.6, 5.1, 7.2, 64, bowlStyle)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x151b2a,
          roughness: 0.82,
          side: THREE.DoubleSide,
        }),
      ),
    ),
  );

  // Luzes sutis de celular distribuídas pelas arquibancadas superiores (sem poluir o céu)
  const bowlCrowdCount = 620;
  const bowlCrowdPts = new Float32Array(bowlCrowdCount * 3);
  const bowlCrowdCols = new Float32Array(bowlCrowdCount * 3);
  const cWarm = new THREE.Color(0xfef3c7);
  const cCool = new THREE.Color(0x93c5fd);
  for (let i = 0; i < bowlCrowdCount; i += 1) {
    const theta = (Math.random() - 0.5) * Math.PI * 1.45; // só na zona visível (-130° a +130°)
    const upper = Math.random() > 0.52;
    const f = Math.random();
    const rOff = upper ? 9.4 + f * 6.0 : 1.0 + f * 6.4;
    const py = upper ? 8.1 + f * 3.4 : 2.1 + f * 3.2;
    const [bx, bz] = getStadiumPoint(theta, rOff, bowlStyle);
    bowlCrowdPts[i * 3] = bx;
    bowlCrowdPts[i * 3 + 1] = py;
    bowlCrowdPts[i * 3 + 2] = bz;
    const col = Math.random() < 0.65 ? cWarm : cCool;
    bowlCrowdCols[i * 3] = col.r;
    bowlCrowdCols[i * 3 + 1] = col.g;
    bowlCrowdCols[i * 3 + 2] = col.b;
  }
  const bowlCrowdGeo = track(new THREE.BufferGeometry());
  bowlCrowdGeo.setAttribute('position', new THREE.BufferAttribute(bowlCrowdPts, 3));
  bowlCrowdGeo.setAttribute('color', new THREE.BufferAttribute(bowlCrowdCols, 3));
  stadium.add(
    new THREE.Points(
      bowlCrowdGeo,
      track(
        new THREE.PointsMaterial({
          vertexColors: true,
          size: 0.28,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    ),
  );

  // --- Arquitetura Externa Única de Cada Um dos 6 Estádios / Arenas ---
  const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0x333c4d, roughness: 0.85, metalness: 0.14 }));
  const whiteSteelMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.6 }));

  if (variant === 'morumbis') {
    // ESTÁDIO MORUMBIS: 44 costelas de concreto, faixa vermelha e 2 torres de rampa espiral!
    for (let i = 0; i < 44; i += 1) {
      const t = (i / 44) * Math.PI * 2;
      const [rx, rz] = getStadiumPoint(t, 18.2, 'oval');
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 15.2, 1.35)), concreteMat);
      rib.position.set(rx, 7.6, rz);
      rib.lookAt(0, 7.6, 0);
      stadium.add(rib);
    }
    const redPts = buildCurvedLinePoints(0, Math.PI * 2, 18.4, 13.0, 72, 'oval');
    stadium.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(redPts)), track(new THREE.LineBasicMaterial({ color: 0xef4444 }))));
    // 2 rampas espirais exteriores (Sul-Oeste e Sul-Leste)
    [
      [-26.5, 29.0],
      [26.5, 29.0],
    ].forEach(([px, pz]) => {
      const core = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.8, 14.5, 18)), concreteMat);
      core.position.set(px, 7.25, pz);
      stadium.add(core);
      for (let s = 0; s < 3; s += 1) {
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.3, 0.42, 8, 28)), whiteSteelMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(px, 3.0 + s * 4.4, pz);
        stadium.add(ring);
      }
    });
  } else if (variant === 'nubank') {
    // NUBANK PARQUE: fachada metálica trançada roxa/ciano + treliças radiais abertas
    const meshGeo = track(buildCurvedWallGeometry(0, Math.PI * 2, 17.6, 18.4, 0.2, 14.8, 56, 'arena'));
    stadium.add(
      new THREE.LineSegments(
        track(new THREE.WireframeGeometry(meshGeo)),
        track(new THREE.LineBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.48 })),
      ),
    );
    const cyanPts = buildCurvedLinePoints(0, Math.PI * 2, 18.4, 14.8, 72, 'arena');
    stadium.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(cyanPts)), track(new THREE.LineBasicMaterial({ color: 0x00e5ff }))));
    const trussRoofMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.28 }));
    for (let i = 0; i < 20; i += 1) {
      const t = (i / 20) * Math.PI * 2;
      const [ox, oz] = getStadiumPoint(t, 18.4, 'arena');
      const [ix, iz] = getStadiumPoint(t, 14.2, 'arena');
      const len = Math.hypot(ox - ix, oz - iz);
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.6, len)), trussRoofMat);
      rib.position.set((ox + ix) * 0.5, 15.2, (oz + iz) * 0.5);
      rib.lookAt(ox, 15.2, oz);
      stadium.add(rib);
    }
  } else if (variant === 'mineirao') {
    // ESTÁDIO MINEIRÃO: aletas brancas modernistas em toda a volta + anel flutuante de cobertura
    const finMat = track(new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.58, metalness: 0.16 }));
    for (let i = 0; i < 56; i += 1) {
      const t = (i / 56) * Math.PI * 2;
      const [fx, fz] = getStadiumPoint(t, 18.0, 'oval');
      const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 14.8, 1.8)), finMat);
      fin.position.set(fx, 7.4, fz);
      fin.lookAt(0, 7.4, 0);
      stadium.add(fin);
    }
    const canopyPts = buildCurvedLinePoints(0, Math.PI * 2, 16.5, 15.2, 72, 'oval');
    stadium.add(
      new THREE.Line(
        track(new THREE.BufferGeometry().setFromPoints(canopyPts)),
        track(new THREE.LineBasicMaterial({ color: 0x38bdf8 })),
      ),
    );
    stadium.add(
      new THREE.Mesh(
        track(buildCurvedWallGeometry(0, Math.PI * 2, 15.2, 18.4, 15.0, 15.2, 64, 'oval')),
        track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, side: THREE.DoubleSide, roughness: 0.45 })),
      ),
    );
  } else if (variant === 'nilton') {
    // ESTÁDIO NILTON SANTOS (ENGENHÃO): 2 gigantescos arcos parabólicos brancos sobre Leste e Oeste!
    [-1, 1].forEach((side) => {
      const xPos = side * 24.5;
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xPos * 0.85, 0.2, -31.0),
        new THREE.Vector3(xPos * 1.05, 16.5, -16.0),
        new THREE.Vector3(xPos * 1.08, 25.5, 0.0),
        new THREE.Vector3(xPos * 1.05, 16.5, 16.0),
        new THREE.Vector3(xPos * 0.85, 0.2, 31.0),
      ]);
      const archMesh = new THREE.Mesh(track(new THREE.TubeGeometry(archCurve, 44, 0.72, 10, false)), whiteSteelMat);
      stadium.add(archMesh);
    });
    const pinkPts = buildCurvedLinePoints(0, Math.PI * 2, 17.8, 12.8, 72, 'oval');
    stadium.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(pinkPts)), track(new THREE.LineBasicMaterial({ color: 0xff2e7e }))));
  } else if (variant === 'interlagos') {
    // INTERLAGOS: anfiteatro aberto de festival + roda-gigante iluminada ao fundo!
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(34, 14.5, 22);
    wheelGroup.rotation.y = -0.65;
    const wheelRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(9.5, 0.35, 10, 48)),
      track(new THREE.MeshBasicMaterial({ color: 0x10b981 })),
    );
    wheelGroup.add(wheelRim);
    const wheelInner = new THREE.Mesh(
      track(new THREE.TorusGeometry(6.2, 0.16, 8, 36)),
      track(new THREE.MeshBasicMaterial({ color: 0x00e5ff })),
    );
    wheelGroup.add(wheelInner);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.14, 19, 0.14)),
        track(new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.45 })),
      );
      spoke.rotation.z = a;
      wheelGroup.add(spoke);
    }
    stadium.add(wheelGroup);
  } else if (variant === 'farmasi') {
    // FARMASI ARENA: arena fechada compacta + jumbotron flutuante central de esports
    const shell = new THREE.LineSegments(
      track(new THREE.WireframeGeometry(buildCurvedWallGeometry(0, Math.PI * 2, 17.0, 17.5, 0.2, 13.8, 40, 'arena'))),
      track(new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.35 })),
    );
    stadium.add(shell);
    const jumbo = new THREE.Mesh(
      track(new THREE.BoxGeometry(6.2, 3.0, 6.2)),
      track(new THREE.MeshStandardMaterial({ color: 0x0b162c, emissive: 0x026cdf, emissiveIntensity: 0.45, metalness: 0.7 })),
    );
    jumbo.position.set(0, 16.5, 0);
    stadium.add(jumbo);
  }

  // 4 Torres de refletor sutis nos cantos
  const towerPositions: [number, number][] = [
    [-28, -22],
    [28, -22],
    [-28, 22],
    [28, 22],
  ];
  const lampMat = track(new THREE.MeshBasicMaterial({ color: 0xe6f2ff }));
  towerPositions.forEach(([tx, tz]) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.36, 22, 8)), trussMat);
    pole.position.y = 11;
    const head = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.1, 0.6)), lampMat);
    head.position.y = 22.1;
    head.lookAt(0, 2, -2);
    tGroup.add(pole, head);
    stadium.add(tGroup);
  });

  // Beacons dourados flutuantes acima dos assentos selecionados
  const selectedBeaconsGroup = new THREE.Group();
  stadium.add(selectedBeaconsGroup);
  const beaconGeo = track(new THREE.OctahedronGeometry(0.32, 0));
  const beaconMat = track(new THREE.MeshBasicMaterial({ color: 0xf5b731 }));

  const allSeatsMap = new Map<string, SeatItem>();
  Object.values(seatsBySector).forEach((arr) => {
    arr.forEach((seat) => allSeatsMap.set(seat.id, seat));
  });

  // --- Estado e Reatividade ---
  let state: StadiumSceneState = { ...initialState };
  let hoveredSectorId: string | null = null;
  let hoveredSeatLocalId: string | null = null;

  const refreshSeatColorsAndBeacons = () => {
    const selectedSet = new Set(state.selectedSeatIds);
    const activeHoverSeat = state.hoveredSeatId ?? hoveredSeatLocalId;

    for (const entry of seatMeshEntries) {
      const isSelectedSector = entry.sectorId === state.selectedSectorId;
      const isHoveredSector = entry.sectorId === hoveredSectorId;
      entry.seats.forEach((seat, idx) => {
        if (selectedSet.has(seat.id)) {
          entry.mesh.setColorAt(idx, COLOR_SELECTED);
        } else if (seat.id === activeHoverSeat) {
          entry.mesh.setColorAt(idx, COLOR_HOVER);
        } else if (seat.status === 'occupied') {
          entry.mesh.setColorAt(idx, COLOR_OCCUPIED);
        } else if (seat.status === 'pcd') {
          entry.mesh.setColorAt(idx, COLOR_PCD);
        } else {
          cTmp.copy(entry.sectorColor);
          if (state.selectedSectorId && !isSelectedSector && !isHoveredSector) {
            cTmp.multiplyScalar(0.58);
          } else if (isHoveredSector && !isSelectedSector) {
            cTmp.multiplyScalar(1.22);
          }
          entry.mesh.setColorAt(idx, cTmp);
        }
      });
      if (entry.mesh.instanceColor) entry.mesh.instanceColor.needsUpdate = true;
    }

    while (selectedBeaconsGroup.children.length > 0) {
      selectedBeaconsGroup.remove(selectedBeaconsGroup.children[0]);
    }
    state.selectedSeatIds.forEach((seatId) => {
      if (state.cameraMode === 'seat-pov' && seatId === state.focusedSeatId) return;
      const seat = allSeatsMap.get(seatId);
      if (!seat) return;
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(seat.worldPos[0], seat.worldPos[1] + 1.32, seat.worldPos[2]);
      selectedBeaconsGroup.add(b);
    });
  };

  const refreshSectorHighlights = () => {
    sectorHighlightMats.forEach((mats, secId) => {
      const isSel = secId === state.selectedSectorId;
      const isHov = secId === hoveredSectorId;
      if (mats.isStanding) {
        mats.fill.opacity = isSel ? 0.56 : isHov ? 0.48 : 0.3;
        mats.fill.emissiveIntensity = isSel ? 0.54 : isHov ? 0.4 : 0.2;
        mats.border.opacity = isSel || isHov ? 1.0 : 0.7;
      } else {
        mats.fill.emissiveIntensity = isSel ? 0.24 : isHov ? 0.2 : 0.06;
        mats.border.opacity = isSel ? 1.0 : isHov ? 0.95 : 0.48;
      }
    });
  };

  // --- Controle de Câmera ---
  let aerialYaw = 0.24;
  let aerialPitch = 0.68;
  let aerialDist = bowlStyle === 'arena' ? 62 : 66;
  let aerialTargetYaw = aerialYaw;
  let aerialTargetPitch = aerialPitch;
  let aerialTargetDist = aerialDist;

  let povLookYaw = 0;
  let povLookPitch = 0.08;
  let povTargetYaw = 0;
  let povTargetPitch = 0.08;
  let povFov = 58;
  let povTargetFov = 58;

  // Offset interativo suave dentro do setor/assentos (permite olhar para o lado/palco e clicar nas cadeiras!)
  let sectorPanYaw = 0;
  let sectorPanPitch = 0;
  let sectorTargetYaw = 0;
  let sectorTargetPitch = 0;
  let sectorZoomFov = 50;
  let sectorTargetFov = 50;

  const camDesiredPos = new THREE.Vector3(0, 34, 50);
  const camDesiredLook = new THREE.Vector3(0, 2.0, -2);
  const camCurrentLook = new THREE.Vector3(0, 2.0, -2);

  const orientPovToward = (from: [number, number, number], target: [number, number, number]) => {
    const dx = target[0] - from[0];
    const dy = target[1] - from[1];
    const dz = target[2] - from[2];
    const horiz = Math.max(Math.hypot(dx, dz), 0.001);
    const yaw = Math.atan2(dx, dz);
    const pitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.58, 0.68);
    povTargetYaw = yaw;
    povTargetPitch = pitch;
    povLookYaw = yaw;
    povLookPitch = pitch;
    povTargetFov = 62;
  };

  const applyCameraTargetForState = (snapPov = true) => {
    const sector = event.sectors.find((s) => s.id === state.selectedSectorId);
    if (state.cameraMode === 'seat-pov' && state.focusedSeatId) {
      const seat = allSeatsMap.get(state.focusedSeatId);
      if (seat) {
        const eye: [number, number, number] = [seat.worldPos[0], seat.worldPos[1] + 1.1, seat.worldPos[2]];
        if (snapPov) orientPovToward(eye, seat.lookAt);
        return;
      }
    }
    if (state.cameraMode === 'sector-pov' && sector) {
      if (snapPov) orientPovToward(sector.povPosition, sector.povTarget);
      return;
    }
    if (state.cameraMode === 'aerial') {
      povTargetFov = 46;
      return;
    }
    if (state.cameraMode === 'seat-selection') {
      sectorTargetYaw = 0;
      sectorTargetPitch = 0;
      sectorTargetFov = 52;
      povTargetFov = 52;
    }
  };

  refreshSeatColorsAndBeacons();
  refreshSectorHighlights();
  applyCameraTargetForState(true);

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

  // --- Interações: SEMPRE permite clicar diretamente em outro setor! ---
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let totalMoved = 0;

  const updatePointerNdc = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    return true;
  };

  const resolveSectorIdFromHit = (obj: THREE.Object3D): string | null => {
    const secId = obj.userData?.sectorId;
    return typeof secId === 'string' ? secId : null;
  };

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    totalMoved = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!updatePointerNdc(e)) return;

    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      totalMoved += Math.hypot(dx, dy);

      if (state.cameraMode === 'sector-pov' || state.cameraMode === 'seat-pov') {
        povTargetYaw += dx * 0.0055;
        povTargetPitch = THREE.MathUtils.clamp(povTargetPitch - dy * 0.0045, -0.62, 0.72);
      } else if (state.cameraMode === 'seat-selection') {
        sectorTargetYaw = THREE.MathUtils.clamp(sectorTargetYaw + dx * 0.0045, -0.62, 0.62);
        sectorTargetPitch = THREE.MathUtils.clamp(sectorTargetPitch - dy * 0.0038, -0.34, 0.42);
      } else {
        aerialTargetYaw -= dx * 0.006;
        aerialTargetPitch = THREE.MathUtils.clamp(aerialTargetPitch + dy * 0.0045, 0.22, 1.24);
      }
      return;
    }

    raycaster.setFromCamera(ndc, camera);

    // 1. Se estiver no modo de escolha de assento, prioriza cadeiras DO SETOR ATIVO
    if (state.cameraMode === 'seat-selection' && state.selectedSectorId) {
      const activeMeshes = seatInteractiveMeshes.filter((m) => m.userData.sectorId === state.selectedSectorId);
      const seatHits = raycaster.intersectObjects(activeMeshes, false);
      if (seatHits.length > 0 && typeof seatHits[0].instanceId === 'number') {
        const entry = seatMeshEntries.find((en) => en.mesh === seatHits[0].object);
        const seat = entry?.seats[seatHits[0].instanceId];
        if (seat && seat.id !== hoveredSeatLocalId) {
          hoveredSeatLocalId = seat.id;
          refreshSeatColorsAndBeacons();
          callbacks.onHoverSeat(seat);
        }
        canvas.style.cursor = seat?.status === 'occupied' ? 'not-allowed' : 'pointer';
        return;
      }
      if (hoveredSeatLocalId !== null) {
        hoveredSeatLocalId = null;
        refreshSeatColorsAndBeacons();
        callbacks.onHoverSeat(null);
      }
    }

    // 2. Em qualquer modo, permite hover sobre OUTROS setores para troca rápida
    const otherHits = raycaster.intersectObjects(
      [...seatInteractiveMeshes, ...interactiveSectorMeshes],
      false,
    );
    const nextHov = otherHits.length > 0 ? resolveSectorIdFromHit(otherHits[0].object) : null;
    if (nextHov !== hoveredSectorId) {
      hoveredSectorId = nextHov;
      refreshSectorHighlights();
      refreshSeatColorsAndBeacons();
      callbacks.onHoverSector(nextHov);
    }
    canvas.style.cursor = nextHov && nextHov !== state.selectedSectorId ? 'pointer' : 'grab';
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    canvas.style.cursor = 'grab';

    if (totalMoved < 6 && updatePointerNdc(e)) {
      raycaster.setFromCamera(ndc, camera);

      // Em escolha de assento, clica nas cadeiras do setor ativo primeiro
      if (state.cameraMode === 'seat-selection' && state.selectedSectorId) {
        const activeMeshes = seatInteractiveMeshes.filter((m) => m.userData.sectorId === state.selectedSectorId);
        const seatHits = raycaster.intersectObjects(activeMeshes, false);
        if (seatHits.length > 0 && typeof seatHits[0].instanceId === 'number') {
          const entry = seatMeshEntries.find((en) => en.mesh === seatHits[0].object);
          const seat = entry?.seats[seatHits[0].instanceId];
          if (seat && seat.status !== 'occupied') {
            callbacks.onSelectSeat(seat.id);
          }
          return;
        }
      }

      // Em TODOS os modos, clicar em outro setor troca diretamente para ele!
      const sectorHits = raycaster.intersectObjects(
        [...seatInteractiveMeshes, ...interactiveSectorMeshes],
        false,
      );
      if (sectorHits.length > 0) {
        const targetSectorId = resolveSectorIdFromHit(sectorHits[0].object);
        if (targetSectorId && targetSectorId !== state.selectedSectorId) {
          callbacks.onSelectSector(targetSectorId);
        }
      }
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (state.cameraMode === 'sector-pov' || state.cameraMode === 'seat-pov') {
      povTargetFov = THREE.MathUtils.clamp(povTargetFov + e.deltaY * 0.035, 36, 78);
    } else if (state.cameraMode === 'seat-selection') {
      sectorTargetFov = THREE.MathUtils.clamp(sectorTargetFov + e.deltaY * 0.03, 34, 68);
    } else {
      aerialTargetDist = THREE.MathUtils.clamp(aerialTargetDist + e.deltaY * 0.035, 28, 86);
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // --- Loop de Animação & Projeção 3D→2D dos Pinos de Setor (sempre disponíveis para troca direta!) ---
  const projVec = new THREE.Vector3();
  let rafId = 0;
  let lastTime = performance.now();
  let disposed = false;
  let lastPinEmit = 0;

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    for (const bp of beamPivots) {
      bp.pivot.rotation.z = bp.baseZ + Math.sin(t * bp.speed + bp.phase) * 0.25;
      bp.pivot.rotation.x = Math.cos(t * bp.speed * 0.72 + bp.phase) * 0.14;
    }

    laserFan.rotation.z = Math.sin(t * 0.6) * 0.08;
    const pyroAttr = pyroGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pyroCount; i += 1) {
      let py = pyroAttr.getY(i) + dt * 3.1;
      if (py > 9.5) py = 2.0;
      pyroAttr.setY(i, py);
    }
    pyroAttr.needsUpdate = true;

    selectedBeaconsGroup.children.forEach((child, i) => {
      child.rotation.y = t * 2.2 + i;
      child.position.y += Math.sin(t * 3.4 + i) * 0.003;
    });

    const damp = 1 - Math.exp(-6.2 * dt);
    const isPov = state.cameraMode === 'sector-pov' || state.cameraMode === 'seat-pov';
    const sector = event.sectors.find((s) => s.id === state.selectedSectorId);

    if (isPov) {
      povLookYaw += (povTargetYaw - povLookYaw) * (1 - Math.exp(-10 * dt));
      povLookPitch += (povTargetPitch - povLookPitch) * (1 - Math.exp(-10 * dt));
      povFov += (povTargetFov - povFov) * (1 - Math.exp(-8 * dt));

      let eye: [number, number, number] = [0, 3.2, 8];
      if (state.cameraMode === 'seat-pov' && state.focusedSeatId) {
        const seat = allSeatsMap.get(state.focusedSeatId);
        if (seat) eye = [seat.worldPos[0], seat.worldPos[1] + 1.1, seat.worldPos[2]];
      } else if (sector) {
        eye = sector.povPosition;
      }

      camDesiredPos.set(eye[0], eye[1], eye[2]);
      const lookDist = 20;
      const cosP = Math.cos(povLookPitch);
      camDesiredLook.set(
        eye[0] + Math.sin(povLookYaw) * cosP * lookDist,
        eye[1] + Math.sin(povLookPitch) * lookDist,
        eye[2] + Math.cos(povLookYaw) * cosP * lookDist,
      );
    } else if (state.cameraMode === 'seat-selection' && sector) {
      sectorPanYaw += (sectorTargetYaw - sectorPanYaw) * (1 - Math.exp(-8 * dt));
      sectorPanPitch += (sectorTargetPitch - sectorPanPitch) * (1 - Math.exp(-8 * dt));
      sectorZoomFov += (sectorTargetFov - sectorZoomFov) * (1 - Math.exp(-8 * dt));
      povFov = sectorZoomFov;

      const basePos = new THREE.Vector3(...sector.seatFocusCamera);
      const baseTgt = new THREE.Vector3(...sector.seatFocusTarget);
      const lookVec = baseTgt.clone().sub(basePos);
      const dist = lookVec.length();
      const baseYaw = Math.atan2(lookVec.x, lookVec.z) + sectorPanYaw;
      const basePitch = THREE.MathUtils.clamp(
        Math.asin(THREE.MathUtils.clamp(lookVec.y / Math.max(dist, 0.01), -0.95, 0.95)) + sectorPanPitch,
        -0.72,
        0.55,
      );
      camDesiredPos.copy(basePos);
      camDesiredLook.set(
        basePos.x + Math.sin(baseYaw) * Math.cos(basePitch) * dist,
        basePos.y + Math.sin(basePitch) * dist,
        basePos.z + Math.cos(baseYaw) * Math.cos(basePitch) * dist,
      );
    } else {
      aerialYaw += (aerialTargetYaw - aerialYaw) * (1 - Math.exp(-8 * dt));
      aerialPitch += (aerialTargetPitch - aerialPitch) * (1 - Math.exp(-8 * dt));
      aerialDist += (aerialTargetDist - aerialDist) * (1 - Math.exp(-8 * dt));
      povFov += (46 - povFov) * (1 - Math.exp(-6 * dt));

      camDesiredPos.set(
        Math.sin(aerialYaw) * Math.cos(aerialPitch) * aerialDist,
        Math.sin(aerialPitch) * aerialDist,
        Math.cos(aerialYaw) * Math.cos(aerialPitch) * aerialDist,
      );
      camDesiredLook.set(0, 2.2, -1.5);
    }

    camera.position.lerp(camDesiredPos, damp);
    camCurrentLook.lerp(camDesiredLook, damp);
    camera.lookAt(camCurrentLook);
    if (Math.abs(camera.fov - povFov) > 0.05) {
      camera.fov = povFov;
      camera.updateProjectionMatrix();
    }

    // Projeta os pinos de TODOS os outros setores mesmo dentro de um setor (para clique direto!)
    if (now - lastPinEmit > 34) {
      lastPinEmit = now;
      const pins: SectorPinCoord[] = event.sectors.map((sec) => {
        if (state.cameraMode !== 'aerial' && sec.id === state.selectedSectorId) {
          return { sectorId: sec.id, x: 0, y: 0, visible: false };
        }
        projVec.set(...sec.labelPosition);
        projVec.project(camera);
        const visible =
          projVec.z < 1 &&
          projVec.x > -0.88 &&
          projVec.x < 0.88 &&
          projVec.y > -0.76 &&
          projVec.y < 0.9;
        return {
          sectorId: sec.id,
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
    updateState: (next) => {
      const modeChanged = next.cameraMode !== state.cameraMode;
      const sectorChanged = next.selectedSectorId !== state.selectedSectorId;
      const seatFocusChanged = next.focusedSeatId !== state.focusedSeatId;
      state = { ...next };
      refreshSeatColorsAndBeacons();
      refreshSectorHighlights();
      if (modeChanged || sectorChanged || seatFocusChanged) {
        applyCameraTargetForState(true);
      }
    },
    resetView: () => {
      if (state.cameraMode === 'sector-pov' || state.cameraMode === 'seat-pov') {
        applyCameraTargetForState(true);
      } else {
        aerialTargetYaw = 0.24;
        aerialTargetPitch = 0.68;
        aerialTargetDist = bowlStyle === 'arena' ? 62 : 66;
      }
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      if (stageTexture) stageTexture.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
