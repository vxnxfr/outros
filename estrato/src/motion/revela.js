import { menosMovimento } from '../dom.js';

export function ligarRevela() {
  const alvos = document.querySelectorAll('[data-revela]');
  if (!alvos.length) return;
  if (menosMovimento()) {
    alvos.forEach(el => el.classList.add('is-visivel'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visivel');
          obs.unobserve(e.target);
        }
      }
    },
    { threshold: 0.14 },
  );
  alvos.forEach(el => obs.observe(el));
}

export function ligarTemaNav() {
  const nav = document.querySelector('.nav-estrato');
  if (!nav) return;
  const escuras = Array.from(document.querySelectorAll('[data-nav-escuro]'));
  if (!escuras.length) return;

  const checar = () => {
    const y = nav.getBoundingClientRect().height * 0.5;
    const sobreEscura = escuras.some(sec => {
      const r = sec.getBoundingClientRect();
      return r.top <= y && r.bottom >= y;
    });
    nav.classList.toggle('is-escura', sobreEscura);
  };

  window.addEventListener('scroll', checar, { passive: true });
  window.addEventListener('estrato-scroll', checar, { passive: true });
  window.addEventListener('resize', checar, { passive: true });
  checar();
}
