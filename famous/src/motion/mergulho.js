import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { frameScroll } from './frame-scroll.js';
import { ensureMaskLines, revealLines } from './mask.js';
import { scramble } from './scramble.js';

gsap.registerPlugin(ScrollTrigger);

const DURATION = 10.0;
const VIDEO = { w: 2560, h: 1440 };

const KEYS = {
  tampa: [
    [2.5, 0.5, 0.12],
    [3.5, 0.5, 0.1],
    [4.5, 0.5, 0.09],
    [5.5, 0.5, 0.04],
  ],
  colar: [
    [2.5, 0.49, 0.25],
    [3.5, 0.49, 0.24],
    [4.5, 0.49, 0.23],
    [5.5, 0.49, 0.2],
    [6.5, 0.47, 0.11],
  ],
  base: [
    [2.5, 0.49, 0.84],
    [3.5, 0.5, 0.86],
    [4.5, 0.5, 0.88],
    [5.5, 0.5, 0.9],
    [6.5, 0.48, 0.92],
  ],
};

const SHOW = {
  tampa: [2.4, 5.4],
  colar: [2.8, 6.4],
  base: [3.2, 6.6],
};

const ACTIVE = {
  tampa: [2.4, 3.8],
  colar: [3.8, 5.2],
  base: [5.2, 6.6],
};

const START_MIN = 2 * 60 + 47;
const END_MIN = 5 * 60 + 12;

const WINDOWS = [
  [0.1, 0.27],
  [0.31, 0.62],
  [0.71, 1.0],
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleKeys(pts, t) {
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
  const last = pts[pts.length - 1];
  if (t >= last[0]) return [last[1], last[2]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0]);
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    }
  }
  return [last[1], last[2]];
}

function formatClock(totalMin) {
  const m = Math.round(totalMin);
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function initMergulho() {
  const section = document.getElementById('mergulho');
  const canvas = section.querySelector('.dive__canvas');
  const still = section.querySelector('.dive__still');
  const hero = section.querySelector('.hero');
  const heroTitle = section.querySelector('.hero__title');
  const clockEl = document.querySelector('[data-clock]');
  const counterEl = section.querySelector('.dive__counter');
  const railFill = section.querySelector('.rail__fill');
  const railItems = Array.from(section.querySelectorAll('.rail__item'));
  const scrimLeft = section.querySelector('.dive__scrim--left');
  const diveBottom = section.querySelector('.dive__bottom');
  const diveLine = section.querySelector('.dive__line');
  const specLine = section.querySelector('.specline');

  const acts = [
    section.querySelector('.act--1'),
    section.querySelector('.act--2'),
    section.querySelector('.act--3'),
  ];

  const seals = {
    tampa: section.querySelector('.seal--tampa'),
    colar: section.querySelector('.seal--colar'),
    base: section.querySelector('.seal--base'),
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroInners = ensureMaskLines(heroTitle);
  const actInners = acts.map((act) => ensureMaskLines(act.querySelector('.act__text')));

  if (reduced) {
    // Reduced motion: 4 fixed frames switching by cut, no pin
    const stills = [
      '/img/famous-8k.webp',
      '/frames/mergulho/0084.webp',
      '/frames/mergulho/0156.webp',
      '/frames/mergulho/0240.webp',
    ];
    let currentIdx = 0;
    const setStill = (idx) => {
      if (idx === currentIdx) return;
      currentIdx = idx;
      if (still) still.src = stills[idx];
    };
    gsap.set(acts[2], { opacity: 1 });
    gsap.set(scrimLeft, { opacity: 1 });
    gsap.set(diveBottom, { opacity: 1 });
    gsap.set(diveLine, { scaleX: 1 });
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        const p = self.progress;
        const idx = p < 0.25 ? 0 : p < 0.55 ? 1 : p < 0.8 ? 2 : 3;
        setStill(idx);
      },
    });
    return {
      ready: Promise.resolve(),
      onReveal: () => {},
    };
  }

  // Hide hero title lines before intro reveals them
  gsap.set(heroInners, { yPercent: 112 });

  const remap = (p) => {
    if (p <= 0.05) return 0;
    if (p >= 0.92) return 1;
    return (p - 0.05) / 0.87;
  };

  // Master paused GSAP timeline synchronized with video progress [0..1]
  const tl = gsap.timeline({ paused: true });

  // Hero exits 0.02 -> 0.08
  tl.to(hero, { opacity: 0, y: -24, duration: 0.06, ease: 'power2.in' }, 0.02);

  // Act I: 0.10 -> 0.27
  tl.set(acts[0], { opacity: 1 }, 0.1)
    .fromTo(actInners[0], { yPercent: 112 }, { yPercent: 0, duration: 0.05, stagger: 0.012, ease: 'power3.out' }, 0.1)
    .to(acts[0], { opacity: 0, y: -16, duration: 0.04, ease: 'power2.in' }, 0.24);

  // Act II: 0.31 -> 0.62
  tl.set(acts[1], { opacity: 1 }, 0.31)
    .fromTo(actInners[1], { yPercent: 112 }, { yPercent: 0, duration: 0.05, stagger: 0.012, ease: 'power3.out' }, 0.31)
    .to(acts[1], { opacity: 0, y: -16, duration: 0.04, ease: 'power2.in' }, 0.59);

  // Act III: 0.71 -> 1.0
  tl.to(scrimLeft, { opacity: 1, duration: 0.08, ease: 'power2.out' }, 0.69)
    .set(acts[2], { opacity: 1 }, 0.71)
    .fromTo(actInners[2], { yPercent: 112 }, { yPercent: 0, duration: 0.06, stagger: 0.012, ease: 'power3.out' }, 0.71)
    .to(diveBottom, { opacity: 1, duration: 0.04 }, 0.75)
    .to(diveLine, { scaleX: 1, duration: 0.08, ease: 'power2.out' }, 0.75);

  tl.progress(0);

  let specScrambled = false;

  function updateSeals(videoSec) {
    const vw = section.clientWidth;
    const vh = section.clientHeight;
    const s = Math.max(vw / VIDEO.w, vh / VIDEO.h);
    const ox = (vw - VIDEO.w * s) / 2;
    const oy = (vh - VIDEO.h * s) / 2;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;

    for (const [key, el] of Object.entries(seals)) {
      if (!el) continue;
      const [showStart, showEnd] = SHOW[key];
      const [actStart, actEnd] = ACTIVE[key];

      if (videoSec < showStart || videoSec > showEnd) {
        el.style.opacity = '0';
        el.classList.remove('is-active');
        continue;
      }

      const [nx, ny] = sampleKeys(KEYS[key], videoSec);
      const px = ox + nx * VIDEO.w * s;
      const py = oy + ny * VIDEO.h * s;

      // Fade out before entering nav band or bottom edge
      const fadeIn = Math.min(1, (videoSec - showStart) / 0.25);
      const fadeOut = Math.min(1, (showEnd - videoSec) / 0.25);
      const navClear = Math.min(1, Math.max(0, (py - (navH + 18)) / 32));
      const footClear = Math.min(1, Math.max(0, (vh - 36 - py) / 32));
      const alpha = Math.min(fadeIn, fadeOut, navClear, footClear);

      el.style.opacity = alpha.toFixed(3);
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      el.classList.toggle('is-active', videoSec >= actStart && videoSec <= actEnd);
    }
  }

  const ready = frameScroll({
    canvas,
    section,
    base: '/frames/mergulho',
    end: '+=600%',
    scrub: 0.5,
    remap,
  }).then((api) => {
    const update = (p) => {
      tl.progress(p);

      // Clock 02:47 -> 05:12
      if (clockEl) {
        clockEl.textContent = formatClock(lerp(START_MIN, END_MIN, p));
      }

      // Counter 01 / 06 -> 02 / 06
      if (counterEl) {
        counterEl.textContent = p > 0.05 ? '02 / 06' : '01 / 06';
      }

      // Rail fill & active act
      if (railFill) {
        railFill.style.transform = `scaleY(${p})`;
      }
      railItems.forEach((item, idx) => {
        const [a, b] = WINDOWS[idx];
        item.classList.toggle('is-active', p >= a && p <= b);
      });

      // Scramble specs once on entering Act III
      if (p >= 0.75 && !specScrambled) {
        specScrambled = true;
        scramble(specLine, { duration: 750 });
      } else if (p < 0.65) {
        specScrambled = false;
      }

      // Seals bound to video time
      const videoProgress = remap(p);
      updateSeals(videoProgress * DURATION);
    };

    api.onProgress = update;
    update(0);
    window.addEventListener('resize', () => updateSeals(remap(0) * DURATION));
    return api;
  });

  const onReveal = () => {
    revealLines(heroTitle, { duration: 0.9, stagger: 0.08, delay: 0.05 });
    gsap.fromTo(
      canvas,
      { scale: 1.045 },
      { scale: 1, duration: 1.3, ease: 'power2.out', clearProps: 'transform' }
    );
  };

  return { ready, onReveal };
}
