import { menosMovimento } from '../dom.js';
import { assinar, ler, mudar, andar } from '../estado.js';

const INTERVALO_MS = 5200;

export function ligarAutoplay(palco) {
  let timer = 0;
  let visivel = true;

  const agendar = () => {
    clearInterval(timer);
    if (menosMovimento()) return;
    const s = ler();
    if (!s.autoplay || s.foco || s.checkoutAberto || !visivel) return;
    timer = setInterval(() => {
      const atual = ler();
      if (atual.autoplay && !atual.foco && !atual.checkoutAberto && visivel) {
        andar(1);
      }
    }, INTERVALO_MS);
  };

  const obs = new IntersectionObserver(
    entries => {
      visivel = entries[0]?.isIntersecting ?? true;
      agendar();
    },
    { threshold: 0.2 },
  );
  obs.observe(palco);

  assinar(() => agendar());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else agendar();
  });

  return {
    pausar: () => mudar({ autoplay: false }),
    alternar: () => mudar({ autoplay: !ler().autoplay }),
  };
}
