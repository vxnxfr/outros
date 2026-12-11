import { menosMovimento } from '../dom.js';
import { quandoLivre } from './ocioso.js';

export function iniciarIntro(aoAbrir) {
  const capa = document.getElementById('intro-estrato');
  const pular = new URLSearchParams(location.search).get('intro') === '0' || menosMovimento();

  if (!capa || pular) {
    capa?.remove();
    document.documentElement.classList.add('intro-aberta');
    aoAbrir?.();
    return;
  }

  let descartar3D = null;
  let abriu = false;

  const abrir = () => {
    if (abriu) return;
    abriu = true;
    capa.classList.add('is-saindo');
    document.documentElement.classList.add('intro-aberta');
    aoAbrir?.();
    setTimeout(() => {
      capa.remove();
      quandoLivre(() => {
        descartar3D?.();
        descartar3D = null;
      }, { prazo: 800 });
    }, 320);
  };

  window.addEventListener('estrato-intro-abrir', abrir, { once: true });

  const fallbackTimer = setTimeout(abrir, 2400);

  const canvas = capa.querySelector('canvas');
  import('./intro-3d.js')
    .then(({ rodarIntro3D }) => {
      if (abriu) return;
      descartar3D = rodarIntro3D(canvas, () => {
        capa.classList.add('tem-3d');
      });
      if (!descartar3D) {
        clearTimeout(fallbackTimer);
        setTimeout(abrir, 350);
      }
    })
    .catch(() => {
      clearTimeout(fallbackTimer);
      abrir();
    });
}
