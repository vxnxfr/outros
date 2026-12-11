import * as THREE from 'three';

/**
 * Atmosfera de Seda & Fios de Luz (Hero)
 * Shader GLSL orgânico em camadas, dois laços caligráficos metálicos e poeira luminosa sutil.
 */
export function createHeroStage(canvas) {
  if (!canvas) return null;

  let renderer;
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

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // 1. Fundo shader orgânico com dobras sedosas de carmim e champanhe
  const bgUniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPrimary: { value: new THREE.Color(0xc92a42) },
    uAccent: { value: new THREE.Color(0xd6b07a) },
    uBase: { value: new THREE.Color(0x08070a) },
  };

  const bgMaterial = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    depthWrite: false,
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uPointer;
      uniform vec3 uPrimary;
      uniform vec3 uAccent;
      uniform vec3 uBase;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.x *= 1.35;
        vec2 ptr = uPointer * 0.22;

        float wave1 = sin(p.x * 1.9 + uTime * 0.24 + cos(p.y * 2.1 - uTime * 0.18));
        float wave2 = cos(p.y * 2.4 - uTime * 0.2 + sin(p.x * 1.6 + uTime * 0.15));
        float silk = smoothstep(-0.3, 0.95, (wave1 + wave2) * 0.5);

        float distCenter = length(p - vec2(0.05 + ptr.x * 0.5, 0.08 + ptr.y * 0.5));
        float halo = exp(-distCenter * 1.45);
        float goldVeil = exp(-length(p - vec2(-0.55 - ptr.x * 0.35, 0.35)) * 1.7) * (0.45 + 0.55 * silk);

        vec3 col = uBase;
        col = mix(col, uPrimary * 0.52, halo * (0.34 + 0.28 * silk));
        col += uAccent * goldVeil * 0.22;

        float vignette = smoothstep(1.85, 0.35, length(p));
        col *= mix(0.45, 1.0, vignette);

        gl_FragColor = vec4(col, 0.92);
      }
    `,
  });

  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(24, 15, 1, 1), bgMaterial);
  bgPlane.position.z = -3.6;
  scene.add(bgPlane);

  // Luzes para os laços metálicos
  scene.add(new THREE.AmbientLight(0xf5efe8, 0.4));
  const lGold = new THREE.PointLight(0xd6b07a, 14, 24);
  lGold.position.set(4, 3, 5);
  scene.add(lGold);
  const lCarmine = new THREE.PointLight(0xc92a42, 16, 24);
  lCarmine.position.set(-4, -2, 4);
  scene.add(lCarmine);

  // 2. Dois laços caligráficos ultrafinos flutuando suavemente
  const ribbonGroup = new THREE.Group();
  scene.add(ribbonGroup);

  function createCalligraphicLoop(points, colorHex, opacity) {
    const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);
    const geo = new THREE.TubeGeometry(curve, 160, 0.011, 10, true);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      metalness: 0.92,
      roughness: 0.24,
      transparent: true,
      opacity,
    });
    return new THREE.Mesh(geo, mat);
  }

  const loopGold = createCalligraphicLoop(
    [
      new THREE.Vector3(-3.4, 0.8, -0.5),
      new THREE.Vector3(-1.4, 2.2, 0.6),
      new THREE.Vector3(1.8, 1.4, -0.4),
      new THREE.Vector3(3.3, -0.5, 0.5),
      new THREE.Vector3(1.1, -2.0, -0.5),
      new THREE.Vector3(-2.1, -1.3, 0.4),
    ],
    0xd6b07a,
    0.58,
  );
  ribbonGroup.add(loopGold);

  const loopCarmine = createCalligraphicLoop(
    [
      new THREE.Vector3(-2.8, -0.6, 0.3),
      new THREE.Vector3(-0.7, -1.9, -0.6),
      new THREE.Vector3(2.2, -1.1, 0.5),
      new THREE.Vector3(2.8, 1.2, -0.4),
      new THREE.Vector3(0.2, 2.3, 0.4),
      new THREE.Vector3(-2.3, 1.4, -0.3),
    ],
    0xc92a42,
    0.44,
  );
  ribbonGroup.add(loopCarmine);

  // 3. Poeira luminosa discreta (160 pontos suaves)
  const count = 160;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xe9d3b0,
    size: 0.032,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const dust = new THREE.Points(pGeo, pMat);
  scene.add(dust);

  let wCache = 0;
  let hCache = 0;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    if (w === wCache && h === hCache) return;
    wCache = w;
    hCache = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    ribbonGroup.scale.setScalar(w < 760 ? 0.68 : 1);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
  const onPointerMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let isVisible = true;
  let isTabActive = !document.hidden;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 },
  );
  io.observe(canvas);

  const onVisibility = () => {
    isTabActive = !document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);

  let unfold = 1;
  let targetUnfold = 1;
  const clock = new THREE.Clock();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    if (!isVisible || !isTabActive) return;

    const t = clock.getElapsedTime();
    pointer.cx += (pointer.tx - pointer.cx) * 0.04;
    pointer.cy += (pointer.ty - pointer.cy) * 0.04;
    unfold += (targetUnfold - unfold) * 0.05;

    bgUniforms.uTime.value = reduced ? 0 : t;
    bgUniforms.uPointer.value.set(pointer.cx, pointer.cy);

    const scrollRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    const easeScale = 0.72 + unfold * 0.28;
    ribbonGroup.scale.setScalar((wCache < 760 ? 0.68 : 1) * easeScale);

    if (!reduced) {
      loopGold.rotation.y = t * 0.06 + pointer.cx * 0.14;
      loopGold.rotation.x = Math.sin(t * 0.14) * 0.12 - pointer.cy * 0.1;
      loopCarmine.rotation.y = -t * 0.05 + pointer.cx * 0.1;
      loopCarmine.rotation.z = Math.cos(t * 0.12) * 0.1;
      dust.rotation.y = t * 0.015 + pointer.cx * 0.04;
    }

    camera.position.x = pointer.cx * 0.28;
    camera.position.y = pointer.cy * 0.2 + scrollRatio * 0.55;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    unfold(immediate = false) {
      if (immediate) {
        unfold = 1;
        targetUnfold = 1;
        return;
      }
      unfold = 0.2;
      targetUnfold = 1;
    },
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
