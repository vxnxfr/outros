import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './sections/nav.css';
import './sections/dive.css';
import './sections/anat.css';
import './sections/skin.css';
import './sections/ritual.css';
import './sections/close.css';

import { initMergulho } from './motion/mergulho.js';
import { initAnatomia } from './motion/anatomia.js';
import { initPele } from './motion/pele.js';
import { initReveals } from './motion/reveals.js';
import { initSmooth } from './motion/smooth.js';
import { initNav } from './motion/nav.js';
import { initLogoIntro } from './motion/logo-intro.js';

// Create all ScrollTrigger pins BEFORE initializing Lenis
const mergulho = initMergulho();
initAnatomia();
initPele();
initReveals();

const smooth = initSmooth();
initNav(smooth);

initLogoIntro({
  target: '.nav__brand .marca',
  ready: [mergulho.ready],
  smooth,
  onReveal: mergulho.onReveal,
  speed: window.__INTRO_SPEED ?? 1,
});
