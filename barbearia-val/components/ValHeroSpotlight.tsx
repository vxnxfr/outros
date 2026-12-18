'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { getStatusBarbeariaVal, StatusBarbeariaVal } from '@/lib/horarioVal';

type CouroTema = 'bordo' | 'conhaque' | 'ebano';

const COUROS_HEX: Record<CouroTema, number> = {
  bordo: 0x421316,
  conhaque: 0x4d230f,
  ebano: 0x090909,
};

const COUROS_UI: { id: CouroTema; label: string; corCss: string }[] = [
  { id: 'bordo', label: 'Bordô', corCss: '#4A1519' },
  { id: 'conhaque', label: 'Conhaque', corCss: '#5C2C14' },
  { id: 'ebano', label: 'Ébano', corCss: '#181614' },
];

const NOIR_RGB = [9, 8, 7];
const MARFIM_RGB = [239, 236, 230];

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function faixa(p: number, a: number, b: number) {
  return clamp((p - a) / Math.max(0.0001, b - a));
}

function suave(t: number) {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

function criarMapaEstudio(renderer: THREE.WebGLRenderer) {
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x070605);
  const criaPainel = (cor: number, forca: number) =>
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(cor).multiplyScalar(forca),
      side: THREE.DoubleSide,
    });

  // Canhão de cima com tom levemente aquecido (latão/marfim)
  const cima = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.2), criaPainel(0xfff4e2, 6.2));
  cima.position.set(0, 6, 0.8);
  cima.rotation.x = Math.PI / 2;
  cena.add(cima);

  // Tiras de estúdio para desenhar o volume do cromo
  const tiras: [number, number, number, number, number][] = [
    [-4.2, -2.4, 0.55, 0.8, 4.0],
    [4.4, -1.6, -0.6, 0.8, 4.0],
    [-5.5, 2.5, 1.2, 1.4, 2.2],
    [5.6, 3.2, -1.1, 1.4, 2.2],
  ];
  for (const [x, z, r, lg, f] of tiras) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lg, 8), criaPainel(0xf6efe4, f));
    m.position.set(x, 1.8, z);
    m.rotation.y = r;
    cena.add(m);
  }

  const atras = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2), criaPainel(0xffffff, 2.4));
  atras.position.set(0, 4.2, -5);
  cena.add(atras);

  const frente = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.4), criaPainel(0xffe8c8, 0.9));
  frente.position.set(0, 0.5, 6);
  frente.rotation.y = Math.PI;
  cena.add(frente);

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), criaPainel(0x221f1c, 1));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.6;
  cena.add(chao);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const mapa = pmrem.fromScene(cena, 0.035).texture;
  pmrem.dispose();
  cena.traverse((o: any) => {
    o.geometry?.dispose?.();
    o.material?.dispose?.();
  });
  return mapa;
}

function criarTexturaPoeira() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(244,241,234,1)');
    r.addColorStop(0.38, 'rgba(194,155,97,0.45)');
    r.addColorStop(1, 'rgba(244,241,234,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function ValHeroSpotlight() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const wordBackRef = useRef<HTMLSpanElement>(null);
  const wordFrontRef = useRef<HTMLSpanElement>(null);
  const focoOverlayRef = useRef<HTMLDivElement>(null);

  const [couroTema, setCouroTema] = useState<CouroTema>('bordo');
  const [statusCasa, setStatusCasa] = useState<StatusBarbeariaVal>({
    aberto: true,
    statusTexto: 'Atendimento com hora marcada · Poá/SP',
    detalheProximo: 'horários em tempo real',
    diaSemana: 2,
  });

  const applyCouroRef = useRef<((tema: CouroTema) => void) | null>(null);

  useEffect(() => {
    setStatusCasa(getStatusBarbeariaVal());
    const timer = setInterval(() => {
      setStatusCasa(getStatusBarbeariaVal());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (applyCouroRef.current) {
      applyCouroRef.current(couroTema);
    }
  }, [couroTema]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!canvas || !section || !sticky) return;

    const reduzido =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const cena = new THREE.Scene();
    const envMap = criarMapaEstudio(renderer);
    cena.environment = envMap;
    cena.environmentIntensity = 1.15;

    const nevoa = new THREE.FogExp2(0xefece6, 0);
    cena.fog = nevoa;

    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

    // Estado cinematográfico controlado pelo scroll
    const state = {
      giro: 0,
      zoom: 0,
      nevoa: 0,
      poeira: 1,
      chao: 1,
    };

    const mouse = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0 };

    // Luzes de estúdio
    const foco = new THREE.SpotLight(0xfff4e0, 390, 0, 0.38, 0.82, 1.55);
    foco.position.set(0, 7.2, 1.6);
    cena.add(foco, foco.target);

    const recorteFrio = new THREE.DirectionalLight(0xeae6df, 2.2);
    recorteFrio.position.set(-1.6, 3.4, -5);
    cena.add(recorteFrio);

    const recorteLat = new THREE.DirectionalLight(0xc29b61, 1.6);
    recorteLat.position.set(3.2, 2.2, -3.2);
    cena.add(recorteLat);

    const palco = new THREE.Group();
    cena.add(palco);
    const pivo = new THREE.Group();
    palco.add(pivo);

    // Chão com poça de luz + sombra de contato
    const chaoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uPoca: { value: 1 }, uSombra: { value: 1 } },
      vertexShader:
        'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uPoca, uSombra;
        void main(){
          vec2 p = (vUv - .5) * 9.;
          float poca = pow(smoothstep(2.9, 0., length(p * vec2(.95, 1.25))), 1.6) * .28 * uPoca;
          float sombra = smoothstep(.95, .1, length(p * vec2(1., 1.2))) * .9 * uSombra;
          float a = clamp(poca + sombra, 0., 1.);
          float claro = poca / max(poca + sombra, 1e-4);
          gl_FragColor = vec4(vec3(.92, .88, .80) * claro, a);
        }`,
    });
    const chaoGeom = new THREE.PlaneGeometry(9, 9);
    const chaoMesh = new THREE.Mesh(chaoGeom, chaoMat);
    chaoMesh.rotation.x = -Math.PI / 2;
    chaoMesh.position.y = 0.002;
    palco.add(chaoMesh);

    // Poeira no feixe de luz
    const isMobile = () => window.innerWidth < 768;
    const qtdPoeira = isMobile() ? 120 : 230;
    const posArr = new Float32Array(qtdPoeira * 3);
    const faseArr = new Float32Array(qtdPoeira);
    for (let i = 0; i < qtdPoeira; i++) {
      const y = 0.15 + Math.random() * 4.6;
      const raio = (0.25 + (5.2 - y) * 0.36) * Math.sqrt(Math.random());
      const ang = Math.random() * Math.PI * 2;
      posArr.set([Math.cos(ang) * raio, y, Math.sin(ang) * raio * 0.6 + 0.3], i * 3);
      faseArr[i] = Math.random() * 100;
    }
    const poeiraGeom = new THREE.BufferGeometry();
    poeiraGeom.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    poeiraGeom.setAttribute('aFase', new THREE.BufferAttribute(faseArr, 1));
    const poeiraTex = criarTexturaPoeira();
    const poeiraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uT: { value: 0 },
        uA: { value: 1 },
        uMapa: { value: poeiraTex },
        uEscala: { value: 1 },
      },
      vertexShader: `attribute float aFase; uniform float uT, uEscala; varying float vA;
        void main(){
          vec3 p = position;
          float t = uT * .05 + aFase;
          p.x += sin(t * 1.3 + aFase) * .18; p.z += cos(t * .9 + aFase * 1.7) * .12;
          p.y = mod(p.y + uT * .035 + aFase, 4.8) + .15;
          float raio = .25 + (5.2 - p.y) * .36;
          vA = (1. - smoothstep(raio * .55, raio, length(p.xz - vec2(0., .3)))) * smoothstep(.1, .8, p.y) * (.35 + .65 * fract(aFase * 7.31));
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_PointSize = (1.5 + 2.5 * fract(aFase * 3.7)) * uEscala * (6. / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform sampler2D uMapa; uniform float uA; varying float vA;
        void main(){ float m = texture2D(uMapa, gl_PointCoord).a; gl_FragColor = vec4(vec3(.96, .93, .88), m * vA * uA * .75); }`,
    });
    const poeiraMesh = new THREE.Points(poeiraGeom, poeiraMat);
    palco.add(poeiraMesh);

    // Materiais PBR
    const couroMat = new THREE.MeshPhysicalMaterial({
      color: COUROS_HEX[couroTema],
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
      sheen: 0.2,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0x4a2a2a),
    });
    const cromoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1,
      roughness: 0.1,
    });
    const borrachaMat = new THREE.MeshPhysicalMaterial({
      color: 0x090807,
      metalness: 0,
      roughness: 0.4,
      clearcoat: 0.45,
      clearcoatRoughness: 0.3,
    });

    const normalizarObjeto = (obj: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const scale = 1.95 / Math.max(0.01, size.y);
      obj.scale.setScalar(scale);
      const b2 = new THREE.Box3().setFromObject(obj);
      const center = b2.getCenter(new THREE.Vector3());
      obj.position.x -= center.x;
      obj.position.z -= center.z;
      obj.position.y -= b2.min.y;
      const g = new THREE.Group();
      g.add(obj);
      return g;
    };

    const criarCadeiraProvisoria = () => {
      const g = new THREE.Group();
      const add = (
        geo: THREE.BufferGeometry,
        mat: THREE.Material,
        x: number,
        y: number,
        z: number,
        rx = 0,
        isCouro = false
      ) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.rotation.x = rx;
        if (isCouro) m.userData.couro = true;
        g.add(m);
        return m;
      };
      add(new THREE.CylinderGeometry(0.62, 0.66, 0.06, 48), cromoMat, 0, 0.03, 0);
      add(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 36), cromoMat, 0, 0.12, 0);
      add(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 24), cromoMat, 0, 0.38, 0);
      add(new RoundedBoxGeometry(0.88, 0.09, 0.82, 4, 0.03), cromoMat, 0, 0.62, 0.02);
      add(new RoundedBoxGeometry(0.84, 0.2, 0.78, 6, 0.08), couroMat, 0, 0.76, 0.04, 0, true);
      for (let i = 0; i < 5; i++) {
        add(
          new RoundedBoxGeometry(0.15, 0.82, 0.12, 5, 0.055),
          couroMat,
          -0.32 + i * 0.16,
          1.27,
          -0.36,
          -0.12,
          true
        );
      }
      add(new RoundedBoxGeometry(0.86, 0.86, 0.06, 4, 0.025), cromoMat, 0, 1.26, -0.44, -0.12);
      add(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 16), cromoMat, 0, 1.76, -0.46, -0.12);
      add(new RoundedBoxGeometry(0.46, 0.17, 0.12, 5, 0.06), couroMat, 0, 1.88, -0.47, -0.12, true);
      for (const lado of [-1, 1]) {
        add(new RoundedBoxGeometry(0.12, 0.08, 0.6, 4, 0.035), couroMat, lado * 0.5, 1.02, 0.05, 0, true);
        const curva = new THREE.CatmullRomCurve3([
          new THREE.Vector3(lado * 0.48, 0.66, 0.3),
          new THREE.Vector3(lado * 0.52, 0.86, 0.32),
          new THREE.Vector3(lado * 0.5, 0.98, 0.26),
          new THREE.Vector3(lado * 0.5, 0.98, -0.2),
          new THREE.Vector3(lado * 0.47, 0.7, -0.32),
        ]);
        add(new THREE.TubeGeometry(curva, 32, 0.022, 10, false), cromoMat, 0, 0, 0);
      }
      add(new RoundedBoxGeometry(0.62, 0.05, 0.28, 4, 0.02), cromoMat, 0, 0.3, 0.62, 0.35);
      return normalizarObjeto(g);
    };

    let cadeiraAtiva: THREE.Object3D = criarCadeiraProvisoria();
    pivo.add(cadeiraAtiva);

    let desmontado = false;

    const carregarModeloReal = async () => {
      try {
        const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
        const gltf = await loader.loadAsync('/modelos/cadeira.glb');
        if (desmontado) return;

        const raiz = gltf.scene;
        raiz.traverse((o: any) => {
          if (!o.isMesh) return;
          const m = o.material;
          const nome = `${o.name || ''} ${m?.name || ''}`.toLowerCase();
          const metal =
            (m?.metalness ?? 0) > 0.5 ||
            /chrom|metal|steel|silver|cromo|inox|alum/.test(nome);
          if (metal) {
            o.material = cromoMat;
          } else if (/rubber|borracha|plastic|black_plastic/.test(nome)) {
            o.material = borrachaMat;
          } else {
            const c = couroMat.clone();
            if (m?.normalMap) {
              c.normalMap = m.normalMap;
              c.normalScale = m.normalScale?.clone() ?? new THREE.Vector2(1, 1);
            }
            if (m?.roughnessMap) c.roughnessMap = m.roughnessMap;
            o.material = c;
            o.userData.couro = true;
          }
        });

        const normalizada = normalizarObjeto(raiz);
        pivo.remove(cadeiraAtiva);
        cadeiraAtiva = normalizada;
        pivo.add(cadeiraAtiva);
      } catch (err) {
        console.warn('[ValHero3D] Mantendo geometria fallback:', err);
      }
    };

    carregarModeloReal();

    applyCouroRef.current = (novoTema: CouroTema) => {
      const hex = COUROS_HEX[novoTema];
      couroMat.color.setHex(hex);
      cadeiraAtiva.traverse((o: any) => {
        if (o.userData?.couro && o.material) {
          o.material.color.setHex(hex);
        }
      });
    };

    // Resize e enquadramento
    let w = 1;
    let h = 1;
    const alvo = new THREE.Vector3();

    const redimensionar = () => {
      w = sticky.clientWidth || window.innerWidth;
      h = sticky.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      poeiraMat.uniforms.uEscala.value = (h / 900) * Math.min(window.devicePixelRatio || 1, 2);
    };

    const enquadrar = () => {
      const cel = isMobile();
      const dist = lerp(cel ? 10.6 : 7.8, cel ? 8.2 : 5.9, state.zoom);
      const alturaOlho = lerp(2.05, 1.7, state.zoom);
      camera.position.set(0, alturaOlho, dist);
      alvo.set(0, lerp(cel ? 0.65 : 1.08, cel ? 0.85 : 0.96, state.zoom), 0);
      camera.lookAt(alvo);

      const fx = lerp(cel ? 0.5 : 0.5, 0.5, state.zoom);
      const meiaLarg =
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * camera.aspect;
      palco.position.x = (fx - 0.5) * 2 * meiaLarg;
      foco.position.set(palco.position.x - 0.25, 7.2, 1.6);
      foco.target.position.set(palco.position.x, 0.5, 0);
    };

    // Scroll handler para fundo Noir -> Marfim, névoa, giro e tipografia
    const atualizarScroll = () => {
      if (reduzido) {
        sticky.style.backgroundColor = `rgb(${NOIR_RGB.join(',')})`;
        return;
      }
      const rect = section.getBoundingClientRect();
      const maxDist = Math.max(1, rect.height - window.innerHeight);
      const p = clamp(-rect.top / maxDist, 0, 1);

      const g = suave(faixa(p, 0, 0.78));
      state.giro = 0.82 * g;
      state.zoom = g;
      state.nevoa = suave(faixa(p, 0.26, 0.95));
      state.poeira = 1 - faixa(p, 0.25, 0.6);
      state.chao = 1 - faixa(p, 0.3, 0.65);

      // Cor do fundo do palco interpolando para Marfim (#EFECE6)
      const f = suave(faixa(p, 0.26, 0.75));
      const rgb = NOIR_RGB.map((c, idx) => Math.round(lerp(c, MARFIM_RGB[idx], f)));
      sticky.style.backgroundColor = `rgb(${rgb.join(',')})`;

      if (focoOverlayRef.current) {
        focoOverlayRef.current.style.opacity = String(1 - faixa(p, 0.28, 0.68));
      }

      // Desvanecer interface superior e inferior no início da rolagem
      const uiAlpha = 1 - faixa(p, 0.04, 0.28);
      const uiY = -16 * faixa(p, 0.04, 0.28);
      [topMetaRef.current, bottomBarRef.current].forEach((el) => {
        if (!el) return;
        el.style.opacity = String(uiAlpha);
        el.style.transform = `translate3d(0, ${uiY}px, 0)`;
        el.style.pointerEvents = uiAlpha < 0.2 ? 'none' : 'auto';
      });

      // Separação lateral e vertical das duas palavras monumentais
      const wordFade = 1 - faixa(p, 0.16, 0.48);
      const shift = suave(faixa(p, 0.02, 0.5));
      if (wordBackRef.current) {
        wordBackRef.current.style.opacity = String(wordFade * 0.92);
        wordBackRef.current.style.transform = `translate3d(${-60 * shift}px, ${-36 * shift}px, 0)`;
      }
      if (wordFrontRef.current) {
        wordFrontRef.current.style.opacity = String(wordFade);
        wordFrontRef.current.style.transform = `translate3d(${60 * shift}px, ${36 * shift}px, 0)`;
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return;
      mouse.ax = (ev.clientX / window.innerWidth - 0.5) * 2;
      mouse.ay = (ev.clientY / window.innerHeight - 0.5) * 2;
    };

    let visivel = true;
    let rafId = 0;
    let t0 = performance.now();

    const loop = (agora: number) => {
      if (!visivel || desmontado) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;

      // Mola subamortecida do olhar para o cursor
      mouse.vx += ((mouse.ax - mouse.x) * 24 - mouse.vx * 7.5) * dt;
      mouse.x += mouse.vx * dt;
      mouse.vy += ((mouse.ay - mouse.y) * 24 - mouse.vy * 7.5) * dt;
      mouse.y += mouse.vy * dt;

      enquadrar();
      pivo.rotation.y = 0.34 + state.giro + mouse.x * 0.18 * (1 - state.zoom * 0.45);
      pivo.rotation.x = mouse.y * 0.03;

      chaoMat.uniforms.uPoca.value = state.chao;
      chaoMat.uniforms.uSombra.value = state.chao;
      poeiraMat.uniforms.uA.value = state.poeira;
      poeiraMat.uniforms.uT.value = agora / 1000;

      // Névoa exponencial calibrada pela distância da câmera
      const n = Math.min(0.997, clamp(state.nevoa));
      nevoa.density = Math.sqrt(-Math.log(1 - n)) / Math.max(0.1, camera.position.distanceTo(alvo));

      renderer.render(cena, camera);
      rafId = requestAnimationFrame(loop);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        visivel = entry.isIntersecting;
        if (visivel && !rafId) {
          t0 = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      },
      { rootMargin: '10% 0px' }
    );
    obs.observe(sticky);

    redimensionar();
    atualizarScroll();
    rafId = requestAnimationFrame(loop);

    window.addEventListener('resize', redimensionar);
    window.addEventListener('scroll', atualizarScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      desmontado = true;
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', redimensionar);
      window.removeEventListener('scroll', atualizarScroll);
      window.removeEventListener('pointermove', onPointerMove);
      applyCouroRef.current = null;

      chaoGeom.dispose();
      chaoMat.dispose();
      poeiraGeom.dispose();
      poeiraMat.dispose();
      poeiraTex.dispose();
      couroMat.dispose();
      cromoMat.dispose();
      borrachaMat.dispose();
      envMap.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Apresentação Barbearia Val"
      className="relative h-[185svh] md:h-[210svh] w-full bg-[#090807]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-24 pb-7 px-4 sm:px-8 lg:px-12"
        style={{ backgroundColor: '#090807' }}
      >
        {/* Feixe de luz cônico */}
        <div
          ref={focoOverlayRef}
          className="val-hero-foco absolute inset-0 z-0 transition-opacity duration-200"
          aria-hidden="true"
        />

        {/* Barra de metadados reais e status ao vivo */}
        <div
          ref={topMetaRef}
          className="relative z-40 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F1EA]/12 pb-3"
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2 h-2 rounded-full ${
                statusCasa.aberto
                  ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.85)] animate-pulse'
                  : 'bg-[#C29B61]'
              }`}
            />
            <span className="val-mono text-[#F4F1EA]">{statusCasa.statusTexto}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[#C7C2B8]">
            <MapPin className="w-3.5 h-3.5 text-[#C29B61]" />
            <span className="val-mono">Av. Adutora, 530 · Jardim Nova Poá · Poá/SP</span>
          </div>
        </div>

        {/* Palco Central: Palavra Traseira + Cadeira 3D + Palavra Frontal */}
        <div className="relative flex-1 w-full max-w-7xl mx-auto flex items-center justify-center">
          {/* Palavra atrás do encosto da cadeira */}
          <h1 className="sr-only">Barbearia Val — Estilo Clássico Anos 50 em Poá, SP</h1>

          {/* Palavra atrás do encosto superior da cadeira */}
          <div className="absolute inset-x-0 top-[7%] sm:top-[5%] z-10 flex justify-center pointer-events-none">
            <span
              ref={wordBackRef}
              aria-hidden="true"
              className="select-none font-display italic font-light text-[#F4F1EA]/85 text-[13vw] sm:text-[9.5vw] lg:text-[118px] leading-none tracking-[-0.04em]"
            >
              Barbearia
            </span>
          </div>

          {/* Canvas 3D transparente com a cadeira */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 z-20 w-full h-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Palavra monumental na frente da base da cadeira */}
          <div className="absolute inset-x-0 bottom-[6%] sm:bottom-[3%] z-30 flex justify-center pointer-events-none">
            <span
              ref={wordFrontRef}
              aria-hidden="true"
              className="select-none font-display font-bold text-[#F4F1EA] text-[22vw] sm:text-[15.5vw] lg:text-[184px] leading-[0.82] tracking-[-0.045em] drop-shadow-[0_12px_40px_rgba(0,0,0,0.92)]"
            >
              VAL
            </span>
          </div>
        </div>

        {/* Rodapé do Hero com diferenciais reais, CTAs e seletor de couro */}
        <div
          ref={bottomBarRef}
          className="relative z-40 max-w-7xl w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-5 border-t border-[#F4F1EA]/12 pt-4 pr-16 md:pr-20"
        >
          <div className="max-w-md space-y-2">
            <p className="val-mono text-[#C29B61]">Anos 50 · Sinuca · Cerveja Gelada · Hora Marcada</p>
            <p className="text-sm sm:text-base text-[#C7C2B8] leading-relaxed">
              Cortes clássicos na tesoura, degradê navalhado, barboterapia e química com{' '}
              <strong className="text-[#F4F1EA] font-semibold">Val</strong> e{' '}
              <strong className="text-[#F4F1EA] font-semibold">Heitor</strong>. Sem espera em fila.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            {/* Seletor de Couro da Poltrona 3D */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12100E]/85 border border-[#F4F1EA]/15 self-start sm:self-auto"
              role="group"
              aria-label="Cor do couro da cadeira 3D"
            >
              <span className="val-mono text-[10px] text-[#8E897F] pr-1">Couro</span>
              {COUROS_UI.map((c) => {
                const ativo = couroTema === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCouroTema(c.id)}
                    title={`Couro ${c.label}`}
                    aria-label={`Couro ${c.label}`}
                    aria-pressed={ativo}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      ativo
                        ? 'border-[#C29B61] scale-110 ring-2 ring-[#C29B61]/40'
                        : 'border-[#F4F1EA]/25 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.corCss }}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a href="#sobre" className="val-btn val-btn--claro">
                <span className="val-btn__txt" data-txt="Conhecer a Barbearia">
                  <span>Conhecer a Barbearia</span>
                </span>
                <span className="val-btn__seta" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4 rotate-45" />
                </span>
              </a>

              <a href="#servicos" className="val-btn val-btn--linha">
                <span className="val-btn__txt" data-txt="Serviços & Valores">
                  <span>Serviços & Valores</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
