import * as THREE from 'three';

/**
 * Móbile Arquitetônico de Vidro e Latão (Bastidores — Cinco Frentes)
 * Núcleo central translúcido e cinco esferas orbitais com arcos luminosos ultrafinos.
 */
export function createEcosystemScene(canvas, pilares, onSelect, onProject) {
  if (!canvas || !pilares?.length) return null;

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
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 1.25, 8.2);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  scene.add(new THREE.AmbientLight(0xf5efe8, 0.55));
  const lightGold = new THREE.PointLight(0xd6b07a, 24, 24);
  lightGold.position.set(4, 4.5, 5);
  scene.add(lightGold);

  const lightCarmine = new THREE.PointLight(0xc92a42, 22, 24);
  lightCarmine.position.set(-4.5, -2.5, 4);
  scene.add(lightCarmine);

  const stage = new THREE.Group();
  scene.add(stage);

  // Núcleo central de vidro escuro lapidado
  const hubMat = new THREE.MeshPhysicalMaterial({
    color: 0x17121b,
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    emissive: 0x2e0812,
    emissiveIntensity: 0.45,
  });
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.82, 48, 48), hubMat);
  stage.add(hub);

  // Anel fino em latão ao redor do núcleo
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.008, 12, 140),
    new THREE.MeshBasicMaterial({ color: 0xd6b07a, transparent: true, opacity: 0.25 }),
  );
  orbitRing.rotation.x = Math.PI * 0.5;
  stage.add(orbitRing);

  const nodes = [];
  const halos = [];
  const connectors = [];
  const radius = 2.75;

  for (let i = 0; i < pilares.length; i += 1) {
    const angle = (i / pilares.length) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = Math.sin(angle * 2) * 0.35;

    const baseColor = new THREE.Color(pilares[i].corHex || '#d6b07a');
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1721,
      metalness: 0.25,
      roughness: 0.18,
      clearcoat: 1.0,
      emissive: baseColor.clone().multiplyScalar(0.28),
    });

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 36), shellMat);
    sphere.position.set(x, y, z);
    sphere.userData = { index: i, baseY: y };
    stage.add(sphere);

    // Anel sutil de latão envolvendo a esfera ativa
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.009, 10, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd6b07a,
        transparent: true,
        opacity: i === 0 ? 0.85 : 0.14,
      }),
    );
    halo.position.copy(sphere.position);
    stage.add(halo);

    // Arco suave de ligação
    const mid = new THREE.Vector3(x * 0.5, y + 0.5, z * 0.5);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, new THREE.Vector3(x, y, z));
    const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.009, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xc92a42 : 0xd6b07a,
      transparent: true,
      opacity: i === 0 ? 0.72 : 0.22,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    stage.add(tube);

    nodes.push(sphere);
    halos.push(halo);
    connectors.push(tube);
  }

  let activeIndex = 0;
  let hoveredIndex = -1;
  let rotY = 0;
  let targetRotY = 0;
  let rotX = 0.16;
  let targetRotX = 0.16;
  let dragging = false;
  let dragMoved = false;
  let lastX = 0;
  let lastY = 0;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function selectIndex(idx) {
    activeIndex = idx;
    const angle = (idx / pilares.length) * Math.PI * 2 - Math.PI * 0.5;
    targetRotY = -angle + Math.PI * 0.5;
    for (let i = 0; i < nodes.length; i += 1) {
      const active = i === idx;
      halos[i].material.opacity = active ? 0.88 : 0.14;
      connectors[i].material.opacity = active ? 0.78 : 0.2;
      connectors[i].material.color.setHex(active ? 0xc92a42 : 0xd6b07a);
    }
    if (typeof onSelect === 'function') onSelect(idx);
  }

  function updateRay(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(nodes, false);
    hoveredIndex = hits.length > 0 ? hits[0].object.userData.index : -1;
    canvas.style.cursor = hoveredIndex >= 0 ? 'pointer' : dragging ? 'grabbing' : 'grab';
  }

  const onDown = (e) => {
    dragging = true;
    dragMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
      targetRotY += dx * 0.007;
      targetRotX = Math.max(-0.4, Math.min(0.55, targetRotX + dy * 0.004));
      lastX = e.clientX;
      lastY = e.clientY;
    } else {
      updateRay(e.clientX, e.clientY);
    }
  };

  const onUp = (e) => {
    dragging = false;
    if (!dragMoved) {
      updateRay(e.clientX, e.clientY);
      if (hoveredIndex >= 0) selectIndex(hoveredIndex);
    }
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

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

  const clock = new THREE.Clock();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tmpScale = new THREE.Vector3();
  const worldPos = new THREE.Vector3();
  let rafId = 0;

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    if (!isVisible || !isTabActive) return;

    const t = clock.getElapsedTime();
    if (!dragging && !reduced) targetRotY += 0.001;

    rotY += (targetRotY - rotY) * 0.045;
    rotX += (targetRotX - rotX) * 0.045;
    stage.rotation.y = rotY;
    stage.rotation.x = rotX;

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      const active = i === activeIndex;
      const hover = i === hoveredIndex;
      const targetScale = active ? 1.24 : hover ? 1.12 : 0.94;
      tmpScale.set(targetScale, targetScale, targetScale);
      n.scale.lerp(tmpScale, 0.07);
      n.position.y = reduced ? n.userData.baseY : n.userData.baseY + Math.sin(t * 1.1 + i) * 0.08;
      halos[i].position.copy(n.position);
      halos[i].lookAt(camera.position);
      halos[i].scale.setScalar(active ? 1.22 : hover ? 1.1 : 0.92);
    }

    camera.lookAt(0, 0, 0);

    // Projetar coordenadas 2D de cada esfera para posicionar rótulos clicáveis
    if (typeof onProject === 'function' && wCache > 0 && hCache > 0) {
      const coords = [];
      for (let i = 0; i < nodes.length; i += 1) {
        nodes[i].getWorldPosition(worldPos);
        worldPos.y += 0.56;
        worldPos.project(camera);
        const x = (worldPos.x * 0.5 + 0.5) * wCache;
        const y = (-worldPos.y * 0.5 + 0.5) * hCache;
        coords.push({ x, y, active: i === activeIndex });
      }
      onProject(coords);
    }

    renderer.render(scene, camera);
  }
  renderFrame();

  return {
    focusNode: selectIndex,
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
