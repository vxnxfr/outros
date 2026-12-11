import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Rolagem inercial com Lenis sincronizada ao GSAP ScrollTrigger
 * e aura luminosa discreta seguindo o cursor em dispositivos apontadores.
 */
export function initScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;

  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Rolagem suave para links de âncora internos
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -12, duration: 1.15 });
      } else {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // Aura sutil do cursor apenas em desktop (pointer: fine)
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    const aura = document.createElement('div');
    aura.className = 'cursor-aura';
    aura.setAttribute('aria-hidden', 'true');
    document.body.appendChild(aura);

    const xTo = gsap.quickTo(aura, 'x', { duration: 0.55, ease: 'power3.out' });
    const yTo = gsap.quickTo(aura, 'y', { duration: 0.55, ease: 'power3.out' });

    window.addEventListener(
      'pointermove',
      (e) => {
        xTo(e.clientX);
        yTo(e.clientY);
      },
      { passive: true },
    );
  }

  return {
    scrollTo(target, opts = {}) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -12, duration: 1.25, ...opts });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
      } else {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    stop() {
      lenis?.stop();
    },
    start() {
      lenis?.start();
    },
    destroy() {
      lenis?.destroy();
    },
  };
}
