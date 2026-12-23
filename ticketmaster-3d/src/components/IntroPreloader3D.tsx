import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface IntroPreloader3DProps {
  onDone: () => void;
}

/**
 * Abertura 3D inspirada em estrato/src/motion/intro-3d.js:
 * Camadas extrudadas chanfradas com MeshPhysicalMaterial girando sob luz ciano/azul.
 */
export function IntroPreloader3D({ onDone }: IntroPreloader3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [leaving, setLeaving] = useState(false);

  const finish = () => {
    setLeaving((prev) => {
      if (prev) return prev;
      window.setTimeout(onDone, 520);
      return true;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const id = window.setTimeout(finish, 400);
      return () => window.clearTimeout(id);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(340, 220, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 340 / 220, 0.1, 40);
    camera.position.set(0, 0, 5.4);

    const group = new THREE.Group();
    scene.add(group);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1a3b,
      roughness: 0.2,
      metalness: 0.55,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      emissive: 0x026cdf,
      emissiveIntensity: 0.28,
    });

    const geoms: THREE.BufferGeometry[] = [];
    const layers = [
      { w: 2.2, h: 0.36, y: 0.52, z: 0.18 },
      { w: 1.55, h: 0.36, y: 0.0, z: 0.0 },
      { w: 2.2, h: 0.36, y: -0.52, z: -0.18 },
    ];

    layers.forEach((layer) => {
      const sh = new THREE.Shape();
      sh.moveTo(-layer.w / 2, -layer.h / 2);
      sh.lineTo(layer.w / 2, -layer.h / 2);
      sh.lineTo(layer.w / 2, layer.h / 2);
      sh.lineTo(-layer.w / 2, layer.h / 2);
      sh.closePath();

      const g = new THREE.ExtrudeGeometry(sh, {
        depth: 0.26,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.04,
        bevelThickness: 0.04,
      });
      g.center();
      geoms.push(g);

      const mesh = new THREE.Mesh(g, mat);
      mesh.position.set(0, layer.y, layer.z);
      group.add(mesh);
    });

    const ringGeo = new THREE.TorusGeometry(1.55, 0.018, 12, 80);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.72 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 0.95;
    group.add(ring);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));
    const key = new THREE.DirectionalLight(0x00e5ff, 3.2);
    key.position.set(4, 3, 5);
    const rim = new THREE.DirectionalLight(0xf5b731, 1.8);
    rim.position.set(-4, -2, 3);
    scene.add(key, rim);

    const start = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(elapsed / 950, 1);
      const ease = 1 - Math.pow(1 - p, 3);

      group.rotation.y = (1 - ease) * Math.PI * 1.15 + elapsed * 0.0004;
      group.rotation.x = Math.sin(elapsed * 0.0022) * 0.14;
      ring.rotation.z = elapsed * 0.0018;

      renderer.render(scene, camera);
      if (elapsed < 1050) {
        rafId = requestAnimationFrame(animate);
      } else {
        finish();
      }
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      geoms.forEach((g) => g.dispose());
      ringGeo.dispose();
      ringMat.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className={`intro-preloader ${leaving ? 'is-leaving' : ''}`} onClick={finish}>
      <canvas ref={canvasRef} />
      <div className="intro-brand">
        <strong>TICKETMASTER</strong>
        <span>Brasil · Arena 3D Experience</span>
      </div>
      <button type="button" className="intro-skip" onClick={finish}>
        Pular abertura
      </button>
    </div>
  );
}
