import { gsap } from 'gsap';

/**
 * Wraps each <br>-separated line inside an element with .mask-line > .mask-line__inner
 * if not already wrapped, and returns the inner elements.
 */
export function ensureMaskLines(el) {
  if (!el) return [];
  const existing = el.querySelectorAll('.mask-line__inner');
  if (existing.length) return Array.from(existing);

  const parts = el.innerHTML.split(/<br\s*\/?>/i);
  el.innerHTML = parts
    .map((line) => `<span class="mask-line"><span class="mask-line__inner">${line.trim()}</span></span>`)
    .join('');
  return Array.from(el.querySelectorAll('.mask-line__inner'));
}

export function revealLines(el, { duration = 0.85, stagger = 0.08, delay = 0, ease = 'power3.out' } = {}) {
  const inners = ensureMaskLines(el);
  if (!inners.length) return null;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set(inners, { yPercent: 0, opacity: 1 });
    return null;
  }

  return gsap.fromTo(
    inners,
    { yPercent: 112 },
    { yPercent: 0, duration, stagger, delay, ease, clearProps: 'transform' }
  );
}
