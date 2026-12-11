import * as THREE from 'three';

/**
 * Véu Luminoso de Encerramento (Contato)
 * Shader GLSL contínuo de luz carmim e champanhe sem arestas visíveis.
 */
export function createFinaleScene(canvas) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0, 4);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPrimary: { value: new THREE.Color(0xc92a42) },
    uAccent: { value: new THREE.Color(0xd6b07a) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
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
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float ribbon = sin(p.x * 2.6 - uTime * 0.35 + uPointer.x * 0.5) * 0.32;
        float glow = exp(-abs(p.y + 0.15 - ribbon) * 3.4);
        float glow2 = exp(-abs(p.y - 0.25 + ribbon * 0.7) * 4.5);

        vec3 col = uPrimary * glow * 0.32 + uAccent * glow2 * 0.14;
        float alpha = clamp(glow * 0.45 + glow2 * 0.22, 0.0, 0.55) * smoothstep(1.3, 0.2, abs(p.x));

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), material);
  scene.add(plane);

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
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let isVisible = false;
  let isTabActive = !document.hidden;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.02 },
  );
  io.observe(canvas);

  const onVisibility = () => {
    isTabActive = !document.hidden;
  };
  document.addEventListener('visibilitychange', onVisibility);

  const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const clock = new THREE.Clock();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = 0;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    if (!isVisible || !isTabActive) return;

    pointer.cx += (pointer.tx - pointer.cx) * 0.04;
    pointer.cy += (pointer.ty - pointer.cy) * 0.04;
    uniforms.uTime.value = reduced ? 0 : clock.getElapsedTime();
    uniforms.uPointer.value.set(pointer.cx, pointer.cy);

    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
