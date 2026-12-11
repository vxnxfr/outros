import * as THREE from 'three';

const PANEL_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uFocus;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // deformacao dinamica pela velocidade do arraste 3D
    float wave = sin(uv.x * 3.1415926) * uVelocity * 0.55;
    pos.z += wave;
    pos.y += (uv.x - 0.5) * uVelocity * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PANEL_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uFocus;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vec3 base = uHasTexture > 0.5 ? texture2D(uTexture, vUv).rgb : vec3(0.08, 0.08, 0.09);

    // quadros laterais ficam mais contidos e dessaturados; quadro ativo brilha em cor plena
    float luma = dot(base, vec3(0.299, 0.587, 0.114));
    vec3 muted = vec3(luma) * 0.52;
    float focusMix = clamp(uFocus + uHover * 0.25, 0.0, 1.0);
    vec3 col = mix(muted, base, mix(0.32, 1.0, focusMix));

    // vinheta sutil de sala de projecao
    float vig = 1.0 - smoothstep(0.45, 0.92, distance(vUv, vec2(0.5)));
    col *= mix(0.84, 1.04, vig * 0.5 + 0.5);

    // brilho ambar sutil na borda do quadro focado ou com hover
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float border = 1.0 - smoothstep(0.0, 0.018, min(edgeX, edgeY));
    col += vec3(0.91, 0.61, 0.24) * border * (0.28 + 0.55 * focusMix);

    float alpha = mix(0.62, 1.0, focusMix);
    gl_FragColor = vec4(col, alpha);
  }
`;

function createCurvedPanelGeometry(width, height, curveDepth) {
  const geo = new THREE.PlaneGeometry(width, height, 28, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const nx = x / (width * 0.5);
    pos.setZ(i, -(nx * nx) * curveDepth);
  }
  geo.computeVertexNormals();
  return geo;
}

export function initGallery3D(canvas, seriesList, { onActiveChange, onOpenSeries }) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 45);
  camera.position.set(0, 0.12, 5.75);

  const carousel = new THREE.Group();
  scene.add(carousel);

  // anel de piso luminoso para dar chao espacial aos quadros 3D
  const floorGeo = new THREE.RingGeometry(2.6, 4.35, 96);
  const floorMat = new THREE.MeshBasicMaterial({
    color: 0xe89b3c,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
  });
  const floorRing = new THREE.Mesh(floorGeo, floorMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(0, -1.16, -2.9);
  scene.add(floorRing);

  // particulas sutis no palco 3D
  const pCount = 90;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 11;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xf4c37d,
    size: 0.022,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const stageDust = new THREE.Points(pGeo, pMat);
  scene.add(stageDust);

  const loader = new THREE.TextureLoader();
  const panelGeo = createCurvedPanelGeometry(2.85, 1.78, 0.17);
  const edgeGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.88, 1.81));

  const cards = seriesList.map((serie, idx) => {
    const group = new THREE.Group();
    const uniforms = {
      uTexture: { value: null },
      uHasTexture: { value: 0 },
      uFocus: { value: idx === 0 ? 1 : 0 },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PANEL_VERTEX,
      fragmentShader: PANEL_FRAGMENT,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.userData = { serie, index: idx };

    const frameMat = new THREE.LineBasicMaterial({
      color: 0xe89b3c,
      transparent: true,
      opacity: 0.25,
    });
    const frame = new THREE.LineSegments(edgeGeo, frameMat);
    frame.position.z = 0.018;

    group.add(mesh, frame);
    carousel.add(group);

    loader.load(serie.capa, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      uniforms.uTexture.value = tex;
      uniforms.uHasTexture.value = 1;
    });

    return { serie, group, mesh, mat, uniforms, frame, frameMat, visible: true, slot: idx, baseAngle: 0 };
  });

  let activeIndex = 0;
  let currentRotation = 0;
  let targetRotation = 0;
  let velocity = 0;
  let hoveredMesh = null;

  const getVisibleCards = () => cards.filter((c) => c.visible);

  const layoutCards = () => {
    const list = getVisibleCards();
    const angleStep = (Math.PI * 2) / Math.max(list.length, 4);
    const radius = list.length <= 2 ? 3.25 : 4.05;

    cards.forEach((c) => {
      c.group.visible = c.visible;
    });

    list.forEach((c, i) => {
      c.slot = i;
      c.baseAngle = i * angleStep;
      c.group.position.set(Math.sin(c.baseAngle) * radius, 0, Math.cos(c.baseAngle) * radius - radius + 0.65);
      c.group.rotation.y = c.baseAngle;
    });
  };

  const selectSlot = (slotIdx) => {
    const list = getVisibleCards();
    if (!list.length) return;
    const wrapped = ((slotIdx % list.length) + list.length) % list.length;
    activeIndex = wrapped;
    targetRotation = -list[wrapped].baseAngle;
    onActiveChange?.(list[wrapped].serie, wrapped, list.length);
  };

  layoutCards();
  selectSlot(0);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragging = false;
  let startX = 0;
  let startRot = 0;
  let movedDist = 0;

  const updatePointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerDown = (e) => {
    dragging = true;
    startX = e.clientX;
    startRot = targetRotation;
    movedDist = 0;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    updatePointer(e);
    if (!dragging) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(getVisibleCards().map((c) => c.mesh));
      hoveredMesh = hits.length ? hits[0].object : null;
      canvas.style.cursor = hoveredMesh ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - startX;
    movedDist = Math.max(movedDist, Math.abs(dx));
    targetRotation = startRot + dx * 0.0058;
  };

  const snapNearest = () => {
    const list = getVisibleCards();
    if (!list.length) return;
    let bestIdx = 0;
    let bestDiff = Infinity;
    list.forEach((c, i) => {
      const diff = Math.abs(Math.atan2(Math.sin(targetRotation + c.baseAngle), Math.cos(targetRotation + c.baseAngle)));
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    });
    selectSlot(bestIdx);
  };

  const onPointerUp = (e) => {
    if (!dragging) return;
    dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
    if (movedDist > 8) {
      snapNearest();
      return;
    }
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(getVisibleCards().map((c) => c.mesh));
    if (hits.length) {
      const hitCard = cards.find((c) => c.mesh === hits[0].object);
      if (hitCard) {
        if (hitCard.slot === activeIndex) onOpenSeries?.(hitCard.serie);
        else selectSlot(hitCard.slot);
      }
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const resize = () => {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 500;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 760 ? 7.4 : 5.6;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(canvas);

  let raf = 0;
  const targetVec = new THREE.Vector3();

  const animate = () => {
    raf = requestAnimationFrame(animate);
    if (!visible) return;

    const prevRot = currentRotation;
    currentRotation += (targetRotation - currentRotation) * 0.095;
    velocity = THREE.MathUtils.lerp(velocity, currentRotation - prevRot, 0.25);

    const list = getVisibleCards();
    const radius = list.length <= 2 ? 3.25 : 4.05;

    list.forEach((c) => {
      const worldAngle = c.baseAngle + currentRotation;
      c.group.position.x = Math.sin(worldAngle) * radius;
      c.group.position.z = Math.cos(worldAngle) * radius - radius + 0.65;
      c.group.rotation.y = worldAngle * 0.72;

      const isCurrent = c.slot === activeIndex;
      const isHover = hoveredMesh === c.mesh;
      const targetScale = isCurrent ? 1.08 : isHover ? 0.96 : 0.87;
      targetVec.set(targetScale, targetScale, targetScale);
      c.group.scale.lerp(targetVec, 0.12);

      c.uniforms.uFocus.value += ((isCurrent ? 1 : 0) - c.uniforms.uFocus.value) * 0.12;
      c.uniforms.uHover.value += ((isHover ? 1 : 0) - c.uniforms.uHover.value) * 0.14;
      c.uniforms.uVelocity.value = Math.max(-0.22, Math.min(0.22, velocity * 3.8));

      c.frameMat.opacity += ((isCurrent ? 0.92 : isHover ? 0.5 : 0.12) - c.frameMat.opacity) * 0.12;
    });

    stageDust.rotation.y += 0.0008;
    floorRing.rotation.z = currentRotation * 0.3;

    renderer.render(scene, camera);
  };
  animate();

  return {
    next() {
      selectSlot(activeIndex + 1);
    },
    prev() {
      selectSlot(activeIndex - 1);
    },
    goToSlug(slug) {
      const list = getVisibleCards();
      const idx = list.findIndex((c) => c.serie.slug === slug);
      if (idx >= 0) {
        selectSlot(idx);
        return true;
      }
      return false;
    },
    filter(category) {
      cards.forEach((c) => {
        c.visible = category === 'todos' || c.serie.categoria === category;
      });
      layoutCards();
      currentRotation = 0;
      selectSlot(0);
    },
    getActive() {
      return getVisibleCards()[activeIndex]?.serie ?? seriesList[0];
    },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', resize);
      panelGeo.dispose();
      edgeGeo.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      cards.forEach((c) => {
        c.uniforms.uTexture.value?.dispose();
        c.mat.dispose();
        c.frameMat.dispose();
      });
      renderer.dispose();
    },
  };
}
