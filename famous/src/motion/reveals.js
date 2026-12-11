import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { revealLines } from './mask.js';

gsap.registerPlugin(ScrollTrigger);

function placePins(photoWrap, pins) {
  const img = photoWrap?.querySelector('img');
  if (!img || !photoWrap.clientWidth || !photoWrap.clientHeight) return;

  const cw = photoWrap.clientWidth;
  const ch = photoWrap.clientHeight;
  const nw = img.naturalWidth || 1600;
  const nh = img.naturalHeight || 1067;

  const s = Math.max(cw / nw, ch / nh);
  const ox = (cw - nw * s) / 2;
  const oy = (ch - nh * s) / 2;

  pins.forEach((pin) => {
    const nx = parseFloat(pin.dataset.x || '0.5');
    const ny = parseFloat(pin.dataset.y || '0.5');
    const px = ox + nx * nw * s;
    const py = oy + ny * nh * s;
    pin.style.left = `${px}px`;
    pin.style.top = `${py}px`;
  });
}

export function initReveals() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ritual section: mask reveal on photo + cover-mapped pins + active step on scroll
  const ritual = document.getElementById('ritual');
  if (ritual) {
    const photoWrap = ritual.querySelector('.ritual__photo');
    const photoImg = ritual.querySelector('.ritual__photo img');
    const pins = Array.from(ritual.querySelectorAll('.pin'));
    const steps = Array.from(ritual.querySelectorAll('.step'));

    const updatePins = () => placePins(photoWrap, pins);
    if (photoImg?.complete) updatePins();
    photoImg?.addEventListener('load', updatePins);
    window.addEventListener('resize', updatePins);

    const setStep = (idx) => {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      pins.forEach((p, i) => p.classList.toggle('is-active', i === idx));
    };
    setStep(0);

    if (!reduced && photoImg) {
      gsap.fromTo(
        photoImg,
        { clipPath: 'inset(0 0 100% 0)', scale: 1.06 },
        {
          clipPath: 'inset(0 0 0% 0)',
          scale: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ritual,
            start: 'top 72%',
            once: true,
          },
        }
      );

      ScrollTrigger.create({
        trigger: ritual,
        start: 'top 45%',
        end: 'bottom 55%',
        onUpdate: (self) => {
          const idx = self.progress < 0.34 ? 0 : self.progress < 0.68 ? 1 : 2;
          setStep(idx);
        },
      });
    }
  }

  // Close section: title line reveal
  const closeTitle = document.querySelector('.close__title');
  if (closeTitle && !reduced) {
    ScrollTrigger.create({
      trigger: closeTitle,
      start: 'top 82%',
      once: true,
      onEnter: () => revealLines(closeTitle, { duration: 0.85, stagger: 0.08 }),
    });
  }
}
