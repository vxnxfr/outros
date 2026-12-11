import Lenis from 'lenis';
import { menosMovimento, ehToque } from '../dom.js';
import { avisarRolagem } from './ocioso.js';

let lenis = null;

export function iniciarLenis() {
  if (menosMovimento() || ehToque()) return null;
  lenis = new Lenis({
    duration: 1.08,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
  });
  lenis.stop();
  lenis.on('scroll', () => {
    avisarRolagem();
    window.dispatchEvent(new CustomEvent('estrato-scroll', { detail: { y: window.scrollY } }));
  });
  function raf(t) {
    lenis?.raf(t);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  return lenis;
}

export function ligarLenis() {
  lenis?.start();
}

export function pausarLenis(sim) {
  if (!lenis) return;
  if (sim) lenis.stop();
  else lenis.start();
}

export function rolarPara(alvo, { imediato = false } = {}) {
  if (lenis && !imediato) {
    lenis.scrollTo(alvo, { duration: 1.1 });
    return;
  }
  if (typeof alvo === 'number') {
    window.scrollTo({ top: alvo, behavior: imediato ? 'auto' : 'smooth' });
  } else {
    const el = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
    el?.scrollIntoView({ behavior: imediato ? 'auto' : 'smooth', block: 'start' });
  }
}
