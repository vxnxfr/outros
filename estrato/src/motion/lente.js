import * as THREE from 'three';

// Lente de vidro refrativa em WebGL com dispersão cromática quente na borda.
export function criarLenteWebGL({ canvas, imgA, imgB, focoA, focoB, centroInicial }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const texLoader = new THREE.TextureLoader();
  const t1 = texLoader.load(imgA, (tex) => {
    if (tex?.image) uniforms.uImg1Res.value.set(tex.image.naturalWidth || 1920, tex.image.naturalHeight || 1080);
    desenhar();
  });
  const t2 = texLoader.load(imgB, (tex) => {
    if (tex?.image) uniforms.uImg2Res.value.set(tex.image.naturalWidth || 1920, tex.image.naturalHeight || 1080);
    desenhar();
  });
  t1.minFilter = t1.magFilter = THREE.LinearFilter;
  t2.minFilter = t2.magFilter = THREE.LinearFilter;

  const parseFoco = (s) => {
    const [x = '50%', y = '50%'] = (s || '50% 50%').split(/\s+/);
    return new THREE.Vector2(parseFloat(x) / 100, 1 - parseFloat(y) / 100);
  };

  const uniforms = {
    uTex1: { value: t1 },
    uTex2: { value: t2 },
    uRes: { value: new THREE.Vector2(canvas.clientWidth || 1, canvas.clientHeight || 1) },
    uImg1Res: { value: new THREE.Vector2(1920, 1080) },
    uImg2Res: { value: new THREE.Vector2(1920, 1080) },
    uFoco1: { value: parseFoco(focoA) },
    uFoco2: { value: parseFoco(focoB) },
    uCentro: { value: new THREE.Vector2(centroInicial.x, 1 - centroInicial.y) },
    uRaio: { value: 0.08 },
    uProgresso: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex1;
      uniform sampler2D uTex2;
      uniform vec2 uRes;
      uniform vec2 uImg1Res;
      uniform vec2 uImg2Res;
      uniform vec2 uFoco1;
      uniform vec2 uFoco2;
      uniform vec2 uCentro;
      uniform float uRaio;
      uniform float uProgresso;

      vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes, vec2 foco) {
        float sr = res.x / max(1.0, res.y);
        float ir = imgRes.x / max(1.0, imgRes.y);
        vec2 scale = sr > ir ? vec2(1.0, ir / sr) : vec2(sr / ir, 1.0);
        return (uv - 0.5) * scale + foco + (0.5 - foco) * (1.0 - scale);
      }

      void main() {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = vUv - uCentro;
        p.x *= aspect;
        float d = length(p);

        vec2 uv1 = coverUv(vUv, uRes, uImg1Res, uFoco1);
        vec2 uv2 = coverUv(vUv, uRes, uImg2Res, uFoco2);

        vec4 base = texture2D(uTex1, clamp(uv1, 0.001, 0.999));

        float borda = smoothstep(uRaio - 0.035, uRaio, d);
        float dentro = 1.0 - smoothstep(uRaio - 0.012, uRaio + 0.012, d);

        // Refração suave dentro da lente + aberração cromática na borda
        vec2 dir = normalize(p + vec2(0.0001));
        float distNorm = clamp(d / max(0.001, uRaio), 0.0, 1.0);
        float mag = (1.0 - uProgresso * 0.85) * 0.055 * pow(distNorm, 2.0);
        vec2 offset = dir * mag / vec2(aspect, 1.0);

        float r = texture2D(uTex2, clamp(uv2 - offset * 1.15, 0.001, 0.999)).r;
        float g = texture2D(uTex2, clamp(uv2 - offset, 0.001, 0.999)).g;
        float b = texture2D(uTex2, clamp(uv2 - offset * 0.85, 0.001, 0.999)).b;
        vec4 lente = vec4(r, g, b, 1.0);

        // Anel sutil terracota / âmbar na borda do vidro
        float anel = exp(-pow((d - uRaio) / 0.018, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uProgresso));
        vec3 corAnel = vec3(0.71, 0.325, 0.21);

        vec3 finalRgb = mix(base.rgb, lente.rgb, dentro);
        finalRgb = mix(finalRgb, corAnel, anel * 0.42);
        gl_FragColor = vec4(finalRgb, 1.0);
      }
    `,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  function redimensionar() {
    const w = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
    const dpr = Math.min(window.innerWidth >= 900 ? 2 : 1.5, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    desenhar();
  }

  function desenhar() {
    renderer.render(scene, camera);
  }

  redimensionar();

  return {
    atualizar({ raio, progresso, cx, cy }) {
      uniforms.uRaio.value = raio;
      uniforms.uProgresso.value = progresso;
      if (cx !== undefined && cy !== undefined) {
        uniforms.uCentro.value.set(cx, 1 - cy);
      }
      desenhar();
    },
    trocarFontes(srcA, srcB) {
      t1.dispose();
      t2.dispose();
      uniforms.uTex1.value = texLoader.load(srcA, () => desenhar());
      uniforms.uTex2.value = texLoader.load(srcB, () => desenhar());
    },
    redimensionar,
    destruir() {
      t1.dispose();
      t2.dispose();
      material.dispose();
      quad.geometry.dispose();
      renderer.dispose();
    },
  };
}
