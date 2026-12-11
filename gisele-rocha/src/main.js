import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/direcao.css';
import './sections/nav.css';
import './sections/hero.css';
import './sections/casos.css';
import './sections/bastidor.css';
import './sections/sobre.css';
import './sections/trajetoria.css';
import './sections/contato.css';
import './sections/modal.css';
import './styles/print.css';

document.documentElement.classList.add('com-estilo');

import { PILARES_ESTRATEGIA } from './data/gisele.js';
import { initScroll } from './motion/scroll.js';
import { initNav } from './motion/nav.js';
import { initDirecao } from './motion/direcao.js';
import { initInterface } from './motion/interface.js';

const scroller = initScroll();

let heroStage = null;
let ecosystemScene = null;
let finaleScene = null;
let uiApi = null;

const stageProxy = {
  unfold: (immediate) => heroStage?.unfold?.(immediate),
};

initNav({ scroller });
const direcao = initDirecao({ heroStage: stageProxy, scroller });
uiApi = initInterface({
  getEcosystemScene: () => ecosystemScene,
  direcao,
  scroller,
});

// Code-splitting dinâmico das cenas WebGL para manter o bundle inicial leve
const heroCanvas = document.getElementById('hero-canvas');
if (heroCanvas) {
  import('./three/heroStage.js')
    .then(({ createHeroStage }) => {
      heroStage = createHeroStage(heroCanvas);
      if (document.documentElement.classList.contains('pronto')) {
        heroStage?.unfold?.(true);
      }
    })
    .catch(() => {
      heroStage = null;
    });
}

function lazyMountCanvas(canvasId, loader) {
  const el = document.getElementById(canvasId);
  if (!el) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0]?.isIntersecting) return;
      observer.disconnect();
      loader(el).catch(() => {});
    },
    { rootMargin: '320px 0px', threshold: 0 },
  );
  observer.observe(el);
}

lazyMountCanvas('ecosystem-canvas', async (el) => {
  try {
    const { createEcosystemScene } = await import('./three/ecosystemScene.js');
    ecosystemScene = createEcosystemScene(
      el,
      PILARES_ESTRATEGIA,
      (idx) => uiApi?.updatePillarUI(idx),
      (coords) => uiApi?.updateEcoPinsPosition(coords),
    );
    if (!ecosystemScene) {
      uiApi?.enableEcoFallback?.();
    }
  } catch {
    uiApi?.enableEcoFallback?.();
  }
});

lazyMountCanvas('finale-canvas', async (el) => {
  const { createFinaleScene } = await import('./three/finaleScene.js');
  finaleScene = createFinaleScene(el);
});
