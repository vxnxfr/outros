import * as THREE from 'three';
import type { EventItem } from '../types/ticketmaster';

const PANEL_VERTEX = /* glsl */ `
  uniform float uVelocity;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.x * 3.14159265) * uVelocity * 0.48;
    pos.z += wave;
    pos.y += (uv.x - 0.5) * uVelocity * 0.08;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PANEL_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uFocus;
  uniform float uHover;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec3 base = uHasTexture > 0.5 ? texture2D(uTexture, vUv).rgb : vec3(0.05, 0.07, 0.14);

    float luma = dot(base, vec3(0.299, 0.587, 0.114));
    vec3 muted = mix(vec3(luma) * 0.45, base * 0.55, 0.35);
    float focusMix = clamp(uFocus + uHover * 0.28, 0.0, 1.0);
    vec3 col = mix(muted, base * 1.06, mix(0.28, 1.0, focusMix));

    // Vinheta cinematográfica
    float vig = 1.0 - smoothstep(0.42, 0.96, distance(vUv, vec2(0.5)));
    col *= mix(0.76, 1.04, vig * 0.5 + 0.5);

    // Sombra inferior suave para contraste com o HUD
    float bottomFade = smoothstep(0.0, 0.38, vUv.y);
    col *= mix(0.32, 1.0, bottomFade);

    // Borda luminosa azul/ciano no painel ativo
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float border = 1.0 - smoothstep(0.0, 0.015, min(edgeX, edgeY));
    col += mix(vec3(0.01, 0.42, 0.87), uAccent, 0.45) * border * (0.28 + 0.9 * focusMix);

    float alpha = mix(0.58, 1.0, focusMix);
    gl_FragColor = vec4(col, alpha);
  }
`;

const BG_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= 1.45;
    vec2 ptr = uPointer * 0.22;

    float w1 = sin(p.x * 1.85 + uTime * 0.25 + cos(p.y * 2.1 - uTime * 0.16));
    float w2 = cos(p.y * 2.35 - uTime * 0.21 + sin(p.x * 1.5 + uTime * 0.14));
    float silk = smoothstep(-0.35, 0.95, (w1 + w2) * 0.5);

    float h1 = exp(-length(p - vec2(-0.35 + ptr.x * 0.45, 0.15 + ptr.y * 0.35)) * 1.4);
    float h2 = exp(-length(p - vec2(0.55 - ptr.x * 0.35, -0.25 - ptr.y * 0.3)) * 1.55) * (0.45 + 0.55 * silk);

    vec3 col = vec3(0.016, 0.024, 0.055);
    col += uPrimary * h1 * (0.24 + 0.18 * silk);
    col += uSecondary * h2 * 0.20;

    float vignette = smoothstep(1.9, 0.3, length(p));
    col *= mix(0.45, 1.0, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const BG_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function createCurvedPanelGeometry(width: number, height: number, curveDepth: number) {
  const geo = new THREE.PlaneGeometry(width, height, 30, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const nx = x / (width * 0.5);
    pos.setZ(i, -(nx * nx) * curveDepth);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface HeroGalleryController {
  goToIndex: (index: number) => void;
  next: () => void;
  prev: () => void;
  dispose: () => void;
}

export function initHeroGallery3D(
  canvas: HTMLCanvasElement,
  events: EventItem[],
  callbacks: {
    onActiveChange: (index: number) => void;
    onOpenEvent: (eventId: string) => void;
  },
): HeroGalleryController | null {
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
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0.12, 6.2);

  // Fundo líquido-aurora inspirado em gisele-rocha/heroStage.js
  const bgMaterial = new THREE.ShaderMaterial({
    vertexShader: BG_VERTEX,
    fragmentShader: BG_FRAGMENT,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPrimary: { value: new THREE.Color('#026CDF') },
      uSecondary: { value: new THREE.Color('#00E5FF') },
    },
  });
  const bgGeo = new THREE.PlaneGeometry(26, 16, 1, 1);
  const bgMesh = new THREE.Mesh(bgGeo, bgMaterial);
  bgMesh.position.z = -5.5;
  scene.add(bgMesh);

  // Anel luminoso no piso espacial (thiago-alves/galleryScene.js)
  const floorRingGeo = new THREE.RingGeometry(2.6, 4.9, 96);
  const floorRingMat = new THREE.MeshBasicMaterial({
    color: 0x026cdf,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
  });
  const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(0, -1.62, -1.8);
  scene.add(floorRing);

  // Partículas de luz de show flutuantes
  const pCount = 110;
  const pPositions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i += 1) {
    pPositions[i * 3] = (Math.random() - 0.5) * 14;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 6.5 - 1.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x67e8f9,
    size: 0.045,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  const carousel = new THREE.Group();
  scene.add(carousel);

  const panelGeo = createCurvedPanelGeometry(4.55, 2.58, 0.24);
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const panelMaterials: THREE.ShaderMaterial[] = [];
  const panels: THREE.Mesh[] = [];

  const radius = 5.15;
  const angleStep = (Math.PI * 2) / Math.max(events.length, 1);

  events.forEach((ev, idx) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: PANEL_VERTEX,
      fragmentShader: PANEL_FRAGMENT,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uFocus: { value: idx === 0 ? 1 : 0 },
        uHover: { value: 0 },
        uVelocity: { value: 0 },
        uAccent: { value: new THREE.Color(ev.stagePrimaryColor) },
      },
    });
    panelMaterials.push(mat);

    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.userData = { index: idx, eventId: ev.id };
    const theta = idx * angleStep;
    mesh.position.set(Math.sin(theta) * radius, 0.16, Math.cos(theta) * radius - radius);
    mesh.rotation.y = theta;
    carousel.add(mesh);
    panels.push(mesh);

    loader.load(ev.image, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      textures.push(tex);
      mat.uniforms.uTexture.value = tex;
      mat.uniforms.uHasTexture.value = 1;
    });
  });

  let activeIndex = 0;
  let targetRot = 0;
  let currentRot = 0;
  let lastRot = 0;
  let hoveredIndex = -1;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartRot = 0;
  let dragMoved = 0;

  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const targetPrimary = new THREE.Color(events[0]?.stagePrimaryColor ?? '#026CDF');
  const targetSecondary = new THREE.Color(events[0]?.stageSecondaryColor ?? '#00E5FF');

  const wrapIndex = (i: number) => ((i % events.length) + events.length) % events.length;

  const setActive = (idx: number, emit = true) => {
    const next = wrapIndex(idx);
    if (next === activeIndex && emit) return;
    activeIndex = next;
    targetPrimary.set(events[activeIndex]?.stagePrimaryColor ?? '#026CDF');
    targetSecondary.set(events[activeIndex]?.stageSecondaryColor ?? '#00E5FF');
    if (emit) callbacks.onActiveChange(activeIndex);
  };

  const goToIndex = (idx: number) => {
    const next = wrapIndex(idx);
    let delta = next - activeIndex;
    if (delta > events.length / 2) delta -= events.length;
    if (delta < -events.length / 2) delta += events.length;
    targetRot -= delta * angleStep;
    setActive(next, true);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const isNarrow = w < 720;
    camera.position.z = isNarrow ? 7.8 : 6.15;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartRot = targetRot;
    dragMoved = 0;
    canvas.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointerTarget.set(nx, ny);
    ndc.set(nx, ny);

    if (isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
      targetRot = dragStartRot + dx * 0.0042;
      const approxIndex = Math.round(-targetRot / angleStep);
      setActive(approxIndex, true);
      return;
    }

    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(panels, false);
    hoveredIndex = hits.length > 0 ? (hits[0].object.userData.index as number) : -1;
    canvas.style.cursor = hoveredIndex >= 0 ? 'pointer' : 'grab';
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (dragMoved < 6) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(panels, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index as number;
        if (hitIdx === activeIndex) {
          callbacks.onOpenEvent(events[hitIdx].id);
        } else {
          goToIndex(hitIdx);
        }
      }
    } else {
      // snap to nearest panel
      const snapped = Math.round(-targetRot / angleStep);
      targetRot = -snapped * angleStep;
      setActive(snapped, true);
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  let rafId = 0;
  let lastTime = performance.now();
  let disposed = false;

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    const damp = 1 - Math.exp(-7.5 * dt);
    currentRot += (targetRot - currentRot) * damp;
    const velocity = THREE.MathUtils.clamp((currentRot - lastRot) / Math.max(dt, 0.008), -2.4, 2.4);
    lastRot = currentRot;

    carousel.rotation.y = currentRot;
    pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-4.5 * dt));

    camera.position.x = pointerSmooth.x * 0.28;
    camera.position.y = 0.14 + pointerSmooth.y * 0.16;
    camera.lookAt(0, 0.04, 0);

    bgMaterial.uniforms.uTime.value = t;
    bgMaterial.uniforms.uPointer.value.copy(pointerSmooth);
    bgMaterial.uniforms.uPrimary.value.lerp(targetPrimary, 1 - Math.exp(-3.2 * dt));
    bgMaterial.uniforms.uSecondary.value.lerp(targetSecondary, 1 - Math.exp(-3.2 * dt));
    floorRingMat.color.lerp(targetPrimary, 1 - Math.exp(-3.0 * dt));

    particles.rotation.y = t * 0.035;
    particles.position.y = Math.sin(t * 0.4) * 0.12;

    for (let i = 0; i < panelMaterials.length; i += 1) {
      const mat = panelMaterials[i];
      const worldAngle = i * angleStep + currentRot;
      const facing = Math.cos(worldAngle);
      const focusTarget = THREE.MathUtils.smoothstep(facing, 0.45, 0.99);
      mat.uniforms.uFocus.value += (focusTarget - mat.uniforms.uFocus.value) * (1 - Math.exp(-8 * dt));
      const hoverTarget = hoveredIndex === i ? 1 : 0;
      mat.uniforms.uHover.value += (hoverTarget - mat.uniforms.uHover.value) * (1 - Math.exp(-10 * dt));
      mat.uniforms.uVelocity.value = velocity * 0.42;
      panels[i].position.y = 0.18 + Math.sin(t * 0.9 + i * 1.3) * 0.04;
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    goToIndex,
    next: () => goToIndex(activeIndex + 1),
    prev: () => goToIndex(activeIndex - 1),
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      panelGeo.dispose();
      bgGeo.dispose();
      bgMaterial.dispose();
      floorRingGeo.dispose();
      floorRingMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      panelMaterials.forEach((m) => m.dispose());
      textures.forEach((tex) => tex.dispose());
      renderer.dispose();
    },
  };
}
