import * as THREE from 'three';
import { marca } from '../data/marca.js';
import { marcar } from './ocioso.js';

export function rodarIntro3D(canvas, aoPronto) {
  let renderer, scene, camera, mesh, rafId;
  let morto = false;

  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5.2);

  // Construir os três estratos arquitetônicos em 3D extrudado
  const grupo = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x181715,
    roughness: 0.28,
    metalness: 0.15,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
  });

  const camadas = [
    { x0: 16, x1: 116, y0: 6, y1: 16, z: 4 },
    { x0: 8, x1: 104, y0: 19, y1: 29, z: 0 },
    { x0: 0, x1: 92, y0: 32, y1: 42, z: -4 },
  ];

  const geoms = [];
  for (const c of camadas) {
    const sh = new THREE.Shape();
    sh.moveTo(c.x0 - 58, 24 - c.y0);
    sh.lineTo(c.x1 - 58, 24 - c.y0);
    sh.lineTo(c.x1 - 58, 24 - c.y1);
    sh.lineTo(c.x0 - 58, 24 - c.y1);
    sh.closePath();

    const g = new THREE.ExtrudeGeometry(sh, {
      depth: 14,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.9,
      bevelThickness: 0.9,
    });
    g.scale(0.014, 0.014, 0.014);
    geoms.push(g);

    const m = new THREE.Mesh(g, mat);
    m.position.z = c.z * 0.018;
    grupo.add(m);
  }

  mesh = grupo;
  scene.add(mesh);

  const l1 = new THREE.DirectionalLight(0xfff5e4, 2.2);
  l1.position.set(3, 5, 6);
  const l2 = new THREE.DirectionalLight(0xb55336, 1.1);
  l2.position.set(-4, -2, 3);
  const amb = new THREE.AmbientLight(0xf5f1e8, 0.9);
  scene.add(l1, l2, amb);

  const inicio = performance.now();
  marcar('intro', true);
  aoPronto?.();

  const DUR_GIRO = 950;
  const DUR_AVANCO = 550;
  let terminouAvanco = false;

  const onResize = () => {
    if (morto) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const animar = (agora) => {
    if (morto) return;
    const dt = agora - inicio;
    if (dt < DUR_GIRO) {
      const t = dt / DUR_GIRO;
      const ease = 1 - Math.pow(1 - t, 3);
      mesh.rotation.y = Math.PI * 1.35 * (1 - ease);
      mesh.rotation.x = 0.22 * (1 - ease);
      camera.position.z = 5.2;
    } else if (dt < DUR_GIRO + DUR_AVANCO) {
      const t = (dt - DUR_GIRO) / DUR_AVANCO;
      const ease = t * t * t;
      mesh.rotation.set(0, 0, 0);
      camera.position.z = 5.2 - 4.7 * ease;
      if (t > 0.72 && !terminouAvanco) {
        terminouAvanco = true;
        window.dispatchEvent(new CustomEvent('estrato-intro-abrir'));
      }
    } else {
      if (!terminouAvanco) {
        terminouAvanco = true;
        window.dispatchEvent(new CustomEvent('estrato-intro-abrir'));
      }
      marcar('intro', false);
      return;
    }
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animar);
  };

  rafId = requestAnimationFrame(animar);

  return () => {
    morto = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    geoms.forEach(g => g.dispose());
    mat.dispose();
    renderer.dispose();
    marcar('intro', false);
  };
}
