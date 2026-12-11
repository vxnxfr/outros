import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float dist = length(uv - 0.5);
    pos.z += sin(dist * 5.2 - uTime * 1.15) * 0.045;
    pos.z += (uv.x - 0.5) * uMouse.x * 0.18 - (uv.y - 0.5) * uMouse.y * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 shift = uMouse * 0.0038;
    float r = texture2D(uTexture, vUv + shift).r;
    float g = texture2D(uTexture, vUv).g;
    float b = texture2D(uTexture, vUv - shift).b;
    vec3 col = vec3(r, g, b);

    // mascara organica para fundir perfeitamente ao fundo #070708
    float mx = smoothstep(0.02, 0.22, vUv.x) * smoothstep(0.98, 0.78, vUv.x);
    float my = smoothstep(0.01, 0.20, vUv.y) * smoothstep(0.99, 0.80, vUv.y);
    float mask = mx * my;

    // reflexo lateral ambar tungstenio reativo ao cursor
    vec2 lightPos = vec2(0.54 + uMouse.x * 0.25, 0.52 + uMouse.y * 0.2);
    float rim = exp(-distance(vUv, lightPos) * 2.4);
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col += vec3(0.92, 0.62, 0.24) * rim * luma * 0.44;

    // leve contraste cinematografico e grao 35mm animado
    col = pow(max(col, 0.0), vec3(0.96));
    float grain = (hash(vUv * 460.0 + fract(uTime * 12.0)) - 0.5) * 0.068;
    col = clamp(col + grain * mask, 0.0, 1.0);

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

export function initHero3D(canvas) {
  if (!canvas) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 35);
  camera.position.set(0, 0, 5.2);

  const stage = new THREE.Group();
  scene.add(stage);

  const ambient = new THREE.AmbientLight(0xffffff, 0.42);
  scene.add(ambient);

  const amberLight = new THREE.PointLight(0xe89b3c, 22, 16);
  amberLight.position.set(2.5, 1.4, 3.4);
  scene.add(amberLight);

  const rimLight = new THREE.PointLight(0x7c9bff, 10, 14);
  rimLight.position.set(-2.8, -1.0, 2.2);
  scene.add(rimLight);

  const uniforms = {
    uTexture: { value: null },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uOpacity: { value: 0 },
  };

  // retrato ampliado para assumir protagonismo absoluto sem card competindo
  const portraitGeo = new THREE.PlaneGeometry(2.85, 3.8, 32, 42);
  const portraitMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
  });
  const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
  portraitMesh.position.set(0.75, -0.05, 0.35);
  stage.add(portraitMesh);

  new THREE.TextureLoader().load('/img/thiago-perfil.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    uniforms.uTexture.value = tex;
    uniforms.uOpacity.value = 1;
  });

  // conjunto volumetrico de aneis da objetiva 35mm
  const ringsGroup = new THREE.Group();
  ringsGroup.position.set(0.75, 0.04, -0.9);
  stage.add(ringsGroup);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2a2725,
    metalness: 0.9,
    roughness: 0.24,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe89b3c,
    metalness: 0.82,
    roughness: 0.28,
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.026, 18, 128), metalMat);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.014, 14, 108), brassMat);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.01, 12, 128), metalMat);
  midRing.rotation.x = 0.52;
  midRing.rotation.y = -0.34;

  const deepRing = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.008, 10, 120), brassMat);
  deepRing.position.z = -0.45;
  deepRing.rotation.x = -0.38;
  deepRing.rotation.y = 0.28;

  ringsGroup.add(outerRing, innerRing, midRing, deepRing);

  const ticksGroup = new THREE.Group();
  const tickGeo = new THREE.BoxGeometry(0.015, 0.095, 0.018);
  for (let i = 0; i < 40; i++) {
    const angle = (i / 40) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 4 === 0 ? brassMat : metalMat);
    const radius = 1.98;
    tick.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    tick.rotation.z = angle + Math.PI / 2;
    ticksGroup.add(tick);
  }
  ringsGroup.add(ticksGroup);

  // poeira de projetor 35mm em profundidade
  const count = 200;
  const dustPos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 10.5;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6.8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5.0 - 0.4;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xf4c37d,
    size: 0.026,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointerMove = (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const mobile = w < 760;
    camera.position.z = mobile ? 6.6 : 5.2;
    portraitMesh.position.x = mobile ? 0 : 0.72;
    ringsGroup.position.x = mobile ? 0 : 0.72;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(canvas);

  const clock = new THREE.Clock();
  let raf = 0;

  const animate = () => {
    raf = requestAnimationFrame(animate);
    if (!visible) return;

    clock.getDelta();
    const t = clock.elapsedTime;
    const factor = reduced ? 0 : 1;

    mouse.x += (mouse.tx - mouse.x) * 0.065;
    mouse.y += (mouse.ty - mouse.y) * 0.065;

    uniforms.uTime.value = t * factor;
    uniforms.uMouse.value.set(mouse.x, mouse.y);

    stage.rotation.y = mouse.x * 0.14 * factor;
    stage.rotation.x = -mouse.y * 0.09 * factor;

    amberLight.position.x = 2.4 + mouse.x * 1.9;
    amberLight.position.y = 1.1 + mouse.y * 1.6;

    ringsGroup.rotation.z = t * 0.075 * factor;
    ticksGroup.rotation.z = -t * 0.13 * factor;
    midRing.rotation.z = t * 0.1 * factor;
    deepRing.rotation.z = -t * 0.06 * factor;
    dust.rotation.y = t * 0.024 * factor + mouse.x * 0.05;
    dust.position.y = Math.sin(t * 0.35) * 0.08 * factor;

    const scrollRatio = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    camera.position.y = -scrollRatio * 0.65;
    portraitMesh.position.z = 0.35 - scrollRatio * 0.75;

    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    portraitGeo.dispose();
    portraitMat.dispose();
    dustGeo.dispose();
    dustMat.dispose();
    metalMat.dispose();
    brassMat.dispose();
    renderer.dispose();
  };
}
