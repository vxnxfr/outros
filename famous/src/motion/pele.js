import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HOURS = 10;
const STARTS = [0, 1.5, 3.5, 6, 8.5];

export function initPele() {
  const section = document.getElementById('na-pele');
  if (!section) return;

  const imgs = Array.from(section.querySelectorAll('.skin__img'));
  const notes = Array.from(section.querySelectorAll('.note'));
  const fill = section.querySelector('.timeline__fill');
  const nowEl = section.querySelector('.timeline__now');

  const setActive = (idx) => {
    notes.forEach((n, i) => n.classList.toggle('is-active', i === idx));
    imgs.forEach((img, i) => {
      img.style.opacity = i === idx ? '1' : '0';
    });
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setActive(0);
    return;
  }

  imgs.forEach((img) => {
    img.style.transition = 'opacity 0.55s ease';
  });

  setActive(0);

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: '+=300%',
    pin: true,
    scrub: 0.4,
    onUpdate: (self) => {
      const p = self.progress;
      const h = p * HOURS;

      if (fill) {
        fill.style.transform = `scaleX(${p})`;
      }

      if (nowEl) {
        nowEl.textContent = h < 1
          ? `${Math.round(h * 60)} MIN`
          : `${h.toFixed(1).replace('.', ',')} H`;
      }

      let active = 0;
      for (let i = 0; i < STARTS.length; i++) {
        if (h >= STARTS[i]) active = i;
      }
      setActive(active);
    },
  });
}
