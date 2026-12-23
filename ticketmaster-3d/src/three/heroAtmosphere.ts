import * as THREE from 'three';

export interface HeroAtmosphereController {
  setColors: (primaryHex: string, secondaryHex: string) => void;
  dispose: () => void;
}

/**
 * Camada atmosférica sutil em WebGL sobre a foto real do show:
 * feixes de iluminação de palco varrendo o topo + partículas luminosas de arena.
 */
export function initHeroAtmosphere(
  canvas: HTMLCanvasElement,
  initialPrimary: string,
  initialSecondary: string,
): HeroAtmosphereController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0, 12);

  const primaryCol = new THREE.Color(initialPrimary || '#026CDF');
  const secondaryCol = new THREE.Color(initialSecondary || '#00E5FF');
  const targetPrimary = primaryCol.clone();
  const targetSecondary = secondaryCol.clone();

  const beamGeo = new THREE.ConeGeometry(2.6, 16, 18, 1, true);
  beamGeo.translate(0, -8, 0);

  const beams: {
    pivot: THREE.Group;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    speed: number;
    baseRot: number;
    isPrimary: boolean;
  }[] = [];

  const origins = [-7.5, -3.5, 0.5, 4.5, 8.2];
  origins.forEach((ox, i) => {
    const isPrimary = i % 2 === 0;
    const pivot = new THREE.Group();
    pivot.position.set(ox, 6.2, -1.5);
    const mat = new THREE.MeshBasicMaterial({
      color: isPrimary ? primaryCol.clone() : secondaryCol.clone(),
      transparent: true,
      opacity: 0.085,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(beamGeo, mat);
    pivot.add(mesh);
    scene.add(pivot);
    beams.push({
      pivot,
      mat,
      phase: i * 1.4,
      speed: 0.34 + (i % 3) * 0.09,
      baseRot: (i - 2) * 0.16,
      isPrimary,
    });
  });

  // Faíscas/haze sutil de show
  const pCount = 72;
  const pPos = new Float32Array(pCount * 3);
  const pSpeed = new Float32Array(pCount);
  for (let i = 0; i < pCount; i += 1) {
    pPos[i * 3] = (Math.random() - 0.5) * 20;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    pSpeed[i] = 0.12 + Math.random() * 0.28;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.07,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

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

  let rafId = 0;
  let last = performance.now();
  let disposed = false;

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now * 0.001;

    const colLerp = 1 - Math.exp(-3.5 * dt);
    primaryCol.lerp(targetPrimary, colLerp);
    secondaryCol.lerp(targetSecondary, colLerp);

    for (const b of beams) {
      b.pivot.rotation.z = b.baseRot + Math.sin(t * b.speed + b.phase) * 0.22;
      b.mat.color.copy(b.isPrimary ? primaryCol : secondaryCol);
    }

    const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pCount; i += 1) {
      let y = posAttr.getY(i) + pSpeed[i] * dt;
      if (y > 5.4) y = -5.2;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(animate);

  return {
    setColors: (pHex, sHex) => {
      targetPrimary.set(pHex);
      targetSecondary.set(sHex);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      beamGeo.dispose();
      beams.forEach((b) => b.mat.dispose());
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    },
  };
}
