'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type FasePreloader = 'carregando' | 'saindo' | 'oculto';

function criarOctogonoShape(raio: number): THREE.Shape {
  const shape = new THREE.Shape();
  const c = raio * 0.42;
  const pts: [number, number][] = [
    [-c, raio],
    [c, raio],
    [raio, c],
    [raio, -c],
    [c, -raio],
    [-c, -raio],
    [-raio, -c],
    [-raio, c],
  ];
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();
  return shape;
}

function criarOctogonoPath(raio: number): THREE.Path {
  const path = new THREE.Path();
  const c = raio * 0.42;
  // Sentido horário para formar furo interno válido
  const pts: [number, number][] = [
    [-c, raio],
    [-raio, c],
    [-raio, -c],
    [-c, -raio],
    [c, -raio],
    [raio, -c],
    [raio, c],
    [c, raio],
  ];
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    path.lineTo(pts[i][0], pts[i][1]);
  }
  path.closePath();
  return path;
}

function criarMonogramaVShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.72, 0.72);
  s.lineTo(-0.42, 0.72);
  s.lineTo(0, -0.26);
  s.lineTo(0.42, 0.72);
  s.lineTo(0.72, 0.72);
  s.lineTo(0.14, -0.72);
  s.lineTo(-0.14, -0.72);
  s.closePath();
  return s;
}

function criarEstudioBrasao(renderer: THREE.WebGLRenderer) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x090807);

  const painel = (cor: number, forca: number) =>
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(cor).multiplyScalar(forca),
      side: THREE.DoubleSide,
    });

  const topo = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), painel(0xfff1d6, 5.5));
  topo.position.set(0, 5, 1.5);
  topo.rotation.x = Math.PI / 2;
  cena.add(topo);

  const esq = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 7), painel(0xf4f1ea, 3.6));
  esq.position.set(-4.5, 0.5, 2.5);
  esq.rotation.y = 0.8;
  cena.add(esq);

  const dir = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 7), painel(0xc29b61, 4.2));
  dir.position.set(4.5, 0.5, 2.5);
  dir.rotation.y = -0.8;
  cena.add(dir);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const mapa = pmrem.fromScene(cena, 0.04).texture;
  pmrem.dispose();
  cena.traverse((o: any) => {
    o.geometry?.dispose?.();
    o.material?.dispose?.();
  });
  return mapa;
}

export default function ValLogo3DPreloader() {
  const [fase, setFase] = useState<FasePreloader>('carregando');
  const [progresso, setProgresso] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const saindoRef = useRef(false);

  const iniciarSaida = useCallback(() => {
    if (saindoRef.current) return;
    saindoRef.current = true;
    setProgresso(100);
    setFase('saindo');
    setTimeout(() => {
      setFase('oculto');
    }, 520);
  }, []);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setFase('oculto');
      return;
    }

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        iniciarSaida();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const tStart = performance.now();
    const DURACAO_INTRO_MS = 1850;

    const progInterval = setInterval(() => {
      const elapsed = performance.now() - tStart;
      const pct = Math.min(100, Math.round((elapsed / DURACAO_INTRO_MS) * 100));
      setProgresso(pct);
      if (elapsed >= DURACAO_INTRO_MS) {
        clearInterval(progInterval);
        iniciarSaida();
      }
    }, 30);

    return () => {
      clearInterval(progInterval);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [iniciarSaida]);

  useEffect(() => {
    if (fase === 'oculto') {
      document.body.style.overflow = '';
    }
  }, [fase]);

  useEffect(() => {
    if (fase === 'oculto') return;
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
      return;
    }

    const size = Math.min(340, canvas.clientWidth || 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const cena = new THREE.Scene();
    const envMap = criarEstudioBrasao(renderer);
    cena.environment = envMap;
    cena.environmentIntensity = 1.35;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 0.15, 7.6);
    camera.lookAt(0, 0, 0);

    // Iluminação dramática
    const keyLight = new THREE.SpotLight(0xfff4e0, 220, 30, 0.5, 0.7, 1.4);
    keyLight.position.set(2.5, 5, 6);
    cena.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc29b61, 2.4);
    rimLight.position.set(-4, -2, -3);
    cena.add(rimLight);

    const frontFill = new THREE.DirectionalLight(0xf4f1ea, 1.2);
    frontFill.position.set(0, -1, 5);
    cena.add(frontFill);

    // Materiais autorais Atelier Anos 50
    const lataoMat = new THREE.MeshStandardMaterial({
      color: 0xc29b61,
      metalness: 0.94,
      roughness: 0.18,
    });

    const bordoMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b1114,
      metalness: 0.08,
      roughness: 0.32,
      clearcoat: 0.92,
      clearcoatRoughness: 0.15,
    });

    const cromoMarfimMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      metalness: 0.88,
      roughness: 0.14,
    });

    const brasaoGroup = new THREE.Group();
    cena.add(brasaoGroup);

    // 1. Moldura Octogonal Chanfrada Externa (Latão)
    const molduraShape = criarOctogonoShape(1.52);
    molduraShape.holes.push(criarOctogonoPath(1.24));
    const molduraGeom = new THREE.ExtrudeGeometry(molduraShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    molduraGeom.center();
    const molduraMesh = new THREE.Mesh(molduraGeom, lataoMat);
    brasaoGroup.add(molduraMesh);

    // 2. Placa Interna Esmaltada Bordô
    const placaShape = criarOctogonoShape(1.24);
    const placaGeom = new THREE.ExtrudeGeometry(placaShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    placaGeom.center();
    const placaMesh = new THREE.Mesh(placaGeom, bordoMat);
    brasaoGroup.add(placaMesh);

    // 3. Monograma "V" em Alto Relevo (Frente e Verso)
    const vShape = criarMonogramaVShape();
    const vGeom = new THREE.ExtrudeGeometry(vShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 3,
    });
    vGeom.center();
    const vMesh = new THREE.Mesh(vGeom, cromoMarfimMat);
    brasaoGroup.add(vMesh);

    // 4. Lâmina de Navalha Superior & Haste Inferior em Latão
    const barraGeom = new THREE.BoxGeometry(0.84, 0.09, 0.26);
    const barraMesh = new THREE.Mesh(barraGeom, lataoMat);
    barraMesh.position.set(0, 0.85, 0);
    brasaoGroup.add(barraMesh);

    const hasteGeom = new THREE.CylinderGeometry(0.045, 0.045, 0.36, 16);
    const hasteMesh = new THREE.Mesh(hasteGeom, lataoMat);
    hasteMesh.position.set(0, -0.82, 0);
    brasaoGroup.add(hasteMesh);

    // 5. Anel Orbital Fino em Latão
    const anelGeom = new THREE.TorusGeometry(1.92, 0.018, 16, 96);
    const anelMat = new THREE.MeshStandardMaterial({
      color: 0xc29b61,
      metalness: 0.9,
      roughness: 0.22,
      transparent: true,
      opacity: 0.75,
    });
    const anelMesh = new THREE.Mesh(anelGeom, anelMat);
    anelMesh.rotation.x = Math.PI * 0.34;
    anelMesh.rotation.y = Math.PI * 0.14;
    cena.add(anelMesh);

    // 6. Poeira Dourada Sutil ao Redor
    const pCount = 70;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 5.2;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    const poeiraGeom = new THREE.BufferGeometry();
    poeiraGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const poeiraMat = new THREE.PointsMaterial({
      color: 0xc29b61,
      size: 0.04,
      transparent: true,
      opacity: 0.65,
    });
    const poeiraPts = new THREE.Points(poeiraGeom, poeiraMat);
    cena.add(poeiraPts);

    let desmontado = false;
    let rafId = 0;
    const inicio = performance.now();

    const animar = (agora: number) => {
      if (desmontado) return;
      const t = (agora - inicio) / 1000;

      // Ease-out na entrada: 1 giro completo elegante desacelerado + inclinação cinematográfica
      const pIntro = Math.min(1, t / 1.7);
      const easeOut = 1 - Math.pow(1 - pIntro, 3);
      const escala = 0.82 + 0.18 * easeOut;

      brasaoGroup.scale.setScalar(escala);
      brasaoGroup.rotation.y = easeOut * Math.PI * 2 + t * 0.45;
      brasaoGroup.rotation.x = Math.sin(t * 1.6) * 0.12;
      brasaoGroup.rotation.z = Math.cos(t * 1.2) * 0.05;

      anelMesh.rotation.z = t * 0.7;
      poeiraPts.rotation.y = t * 0.18;

      renderer.render(cena, camera);
      rafId = requestAnimationFrame(animar);
    };

    rafId = requestAnimationFrame(animar);

    return () => {
      desmontado = true;
      if (rafId) cancelAnimationFrame(rafId);
      molduraGeom.dispose();
      placaGeom.dispose();
      vGeom.dispose();
      barraGeom.dispose();
      hasteGeom.dispose();
      anelGeom.dispose();
      poeiraGeom.dispose();
      lataoMat.dispose();
      bordoMat.dispose();
      cromoMarfimMat.dispose();
      anelMat.dispose();
      poeiraMat.dispose();
      envMap.dispose();
      renderer.dispose();
    };
  }, [fase]);

  if (fase === 'oculto') return null;

  return (
    <div
      data-val-preloader="true"
      aria-live="polite"
      aria-label="Carregando Barbearia Val"
      className={`fixed inset-0 z-[9999] bg-[#090807] flex flex-col items-center justify-center px-6 transition-all duration-500 ease-out ${
        fase === 'saindo' ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Brilho radial sutil atrás do brasão */}
      <div
        className="pointer-events-none absolute w-[420px] h-[420px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C29B61 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      {/* Botão discreto para pular */}
      <button
        type="button"
        onClick={iniciarSaida}
        className="val-mono absolute top-6 right-6 text-[#8E897F] hover:text-[#F4F1EA] transition-colors px-3 py-1.5 rounded-full border border-[#F4F1EA]/15"
      >
        Pular →
      </button>

      {/* Palco 3D + Identidade */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6">
        <canvas
          ref={canvasRef}
          className="w-56 h-56 sm:w-64 sm:h-64"
          aria-hidden="true"
        />

        <div className="space-y-2">
          <p className="font-display text-3xl sm:text-4xl text-[#F4F1EA] tracking-tight">
            <span className="italic font-light">Barbearia</span>{' '}
            <span className="font-bold">Val</span>
          </p>
          <p className="val-mono text-[11px] text-[#C29B61]">
            Poá · SP · Estilo Clássico Anos 50
          </p>
        </div>

        {/* Barra de progresso ultrafina */}
        <div className="w-48 sm:w-56 space-y-2 pt-1">
          <div className="w-full h-[1.5px] bg-[#F4F1EA]/12 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C29B61] transition-all duration-100 ease-out"
              style={{ width: `${progresso}%` }}
            />
          </div>
          <p className="val-mono text-[10px] text-[#8E897F] tabular-nums">
            Preparando a bancada · {progresso}%
          </p>
        </div>
      </div>
    </div>
  );
}
