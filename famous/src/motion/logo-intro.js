// Intro da marca (skill logo-intro): a gota aparece grande no centro, encolhe e desliza para a esquerda enquanto
// "SERENO" sai de trás dela com borda desfocada; com a página pronta, a assinatura voa (FLIP) até o logo da nav
// e a tela escura se dissolve sobre o hero. Precisa do CSS crítico e da marcação inline do index.html.
import { gsap } from 'gsap';

/**
 * @param {{ target: string | HTMLElement, ready?: Array<Promise<unknown> | undefined>, maxWait?: number,
 *   smooth?: { stop(): void, start(): void } | null, onReveal?: () => void, speed?: number }} opts
 */
export function initLogoIntro(opts) {
  const root = document.documentElement;
  const loader = document.querySelector('[data-logo-intro]');
  const finish = () => {
    root.classList.add('logo-intro-done');
    loader?.remove();
  };
  // sem motion (movimento reduzido ou o failsafe disparou): direto para a página
  if (!loader || !root.classList.contains('logo-intro-on')) {
    finish();
    opts.onReveal?.();
    return;
  }

  const logo = loader.querySelector('[data-logo-intro-logo]');
  const mark = loader.querySelector('[data-logo-intro-mark]');
  const word = loader.querySelector('[data-logo-intro-word]');
  const target = typeof opts.target === 'string' ? document.querySelector(opts.target) : opts.target;
  const k = 1 / (opts.speed ?? 1);

  // trava o scroll sem esconder a barra (esconder faz a página pular quando ela volta)
  opts.smooth?.stop();
  window.scrollTo(0, 0);
  const pin = () => window.scrollY && window.scrollTo(0, 0);
  window.addEventListener('scroll', pin);

  const ready = Promise.race([
    Promise.all([document.fonts.ready, ...(opts.ready ?? [])].map((p) => Promise.resolve(p).catch(() => {}))),
    new Promise((r) => setTimeout(r, opts.maxWait ?? 4000)),
  ]);

  // a gota começa no centro da tela e maior; a palavra começa mascarada
  const W = logo.offsetWidth;
  gsap.set(mark, { x: W / 2 - mark.offsetWidth / 2, scale: 1.9, transformOrigin: '50% 50%', opacity: 0 });
  gsap.set(word, { '--reveal': '-20%', filter: 'blur(6px)' });

  const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
  tl.to(mark, { opacity: 1, scale: 1.6, duration: 0.5 * k, ease: 'power2.out' })
    .to(mark, { x: 0, scale: 1, duration: 0.85 * k }, `+=${0.05 * k}`)
    // a palavra só sai quando a gota está quase no lugar (nunca aparece pelos vãos da gota)
    .fromTo(word, { x: -W * 0.06 }, { x: 0, '--reveal': '120%', filter: 'blur(0px)', duration: 0.8 * k, ease: 'power2.out' }, `-=${0.25 * k}`);

  Promise.all([ready, tl.then()]).then(() => {
    const from = logo.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    gsap.timeline({
      delay: 0.1 * k,
      onComplete: () => {
        window.removeEventListener('scroll', pin);
        finish();
        opts.smooth?.start();
      },
    })
      .add(() => opts.onReveal?.(), 0.15 * k)
      .to(logo, { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width, duration: 1 * k, ease: 'expo.inOut' }, 0)
      .to(loader, { backgroundColor: 'rgba(4, 6, 10, 0)', duration: 0.9 * k, ease: 'power2.inOut' }, 0.25 * k);
  });
}
