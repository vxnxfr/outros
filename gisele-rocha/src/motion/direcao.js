import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Direção editorial cinematográfica em 3 atos:
 * Ato 1 (entrada & cronologia 2001->2026), Ato 2 (cortina dupla + atmosfera),
 * Ato 3 (capa PORTFÓLIO + retrato P&B->Cor + blocos em cascata) e ScrollTrigger abaixo da dobra.
 */
export function initDirecao({ heroStage, scroller } = {}) {
  window.__direcaoReady = true;

  const docEl = document.documentElement;
  const abertura = document.getElementById('abertura');
  const anoEl = document.getElementById('abertura-ano');
  const retrato = document.getElementById('hero-retrato');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeIntroTl = null;

  function revealSection(section) {
    if (!section || section.dataset.mounted === '1') return;
    section.dataset.mounted = '1';
    const items = section.querySelectorAll('[data-camada]');
    items.forEach((el) => el.classList.add('is-ready'));

    if (docEl.classList.contains('pronto') || reduced) return;

    gsap.fromTo(
      items,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.065,
        ease: 'power4.out',
        clearProps: 'transform',
      },
    );
  }

  function revealAllImmediate() {
    activeIntroTl?.kill();
    activeIntroTl = null;
    docEl.classList.remove('monta');
    docEl.classList.add('pronto');
    if (abertura) {
      abertura.style.display = 'none';
      abertura.style.pointerEvents = 'none';
    }
    retrato?.classList.remove('is-proofing');
    document.querySelectorAll('[data-montagem]').forEach((sec) => {
      sec.dataset.mounted = '1';
    });
    document.querySelectorAll('[data-camada]').forEach((el) => {
      el.classList.add('is-ready');
      el.style.opacity = '1';
      el.style.transform = '';
      el.style.clipPath = '';
    });
    const navEl = document.getElementById('nav');
    if (navEl) {
      navEl.style.opacity = '1';
      navEl.style.transform = '';
    }
    heroStage?.unfold(true);
  }

  function resetIntroElements() {
    if (!abertura) return;
    abertura.style.display = 'grid';
    abertura.style.opacity = '1';
    abertura.style.pointerEvents = 'all';
    if (anoEl) anoEl.textContent = '2001';
    gsap.set('.abertura__cortina--topo', { yPercent: 0 });
    gsap.set('.abertura__cortina--base', { yPercent: 0 });
    gsap.set('.abertura__luz', { opacity: 0, scale: 0.7 });
    gsap.set('.abertura__ano', { opacity: 0, y: 8 });
    gsap.set('.abertura__nome', { yPercent: 115, opacity: 1 });
    gsap.set('.abertura__sub', { yPercent: 115, opacity: 1 });
    gsap.set('.abertura__fio', { scaleX: 0 });
  }

  async function runHeroChoreography() {
    const hero = document.getElementById('topo');
    if (!hero) return;
    hero.dataset.mounted = '1';

    activeIntroTl?.kill();
    resetIntroElements();
    retrato?.classList.add('is-proofing');

    // Aguardar fontes com timeout máximo de 450ms para evitar FOUT na abertura
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);
    }

    const navEl = document.getElementById('nav');
    const titulo = hero.querySelector('.hero__titulo');
    const esq = hero.querySelectorAll('.hero__esq [data-camada]');
    const dir = hero.querySelectorAll('.hero__dir [data-camada]');
    const topo = hero.querySelectorAll('.hero__topo [data-camada]');
    const pe = hero.querySelectorAll('.hero__pe [data-camada]');

    const counter = { val: 2001 };

    const tl = gsap.timeline({
      onComplete: () => {
        hero.querySelectorAll('[data-camada]').forEach((el) => el.classList.add('is-ready'));
        activeIntroTl = null;
      },
    });
    activeIntroTl = tl;

    // Ato 1 — Entrada e Cronologia (0.0s -> 1.15s)
    tl.to('.abertura__luz', { opacity: 1, scale: 1.08, duration: 0.9, ease: 'power2.out' }, 0)
      .to('.abertura__ano', { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 0.08)
      .to(
        counter,
        {
          val: 2026,
          duration: 1.0,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (anoEl) anoEl.textContent = String(Math.round(counter.val));
          },
        },
        0.1,
      )
      .to('.abertura__fio', { scaleX: 1, duration: 0.75, ease: 'expo.inOut' }, 0.12)
      .to('.abertura__nome', { yPercent: 0, duration: 0.85, ease: 'power4.out' }, 0.16)
      .to('.abertura__sub', { yPercent: 0, duration: 0.75, ease: 'power4.out' }, 0.28)

      // Ato 2 — Saída do texto e abertura das cortinas (1.15s -> 2.05s)
      .to('.abertura__ano', { opacity: 0, y: -8, duration: 0.35, ease: 'power2.in' }, 1.15)
      .to('.abertura__nome', { yPercent: -108, opacity: 0, duration: 0.48, ease: 'power3.in' }, 1.15)
      .to('.abertura__sub', { yPercent: -108, opacity: 0, duration: 0.42, ease: 'power3.in' }, 1.18)
      .to('.abertura__fio', { scaleX: 0, duration: 0.45, ease: 'expo.in' }, 1.18)
      .to('.abertura__luz', { opacity: 0, scale: 1.35, duration: 0.6, ease: 'power2.out' }, 1.3)
      .to(
        '.abertura__cortina--topo',
        {
          yPercent: -102,
          duration: 0.9,
          ease: 'expo.inOut',
          onStart: () => heroStage?.unfold(false),
        },
        1.32,
      )
      .to(
        '.abertura__cortina--base',
        {
          yPercent: 102,
          duration: 0.9,
          ease: 'expo.inOut',
          onComplete: () => {
            if (abertura) {
              abertura.style.display = 'none';
              abertura.style.pointerEvents = 'none';
            }
          },
        },
        1.32,
      )

      // Ato 3 — Composição da Capa (inicia sobreposto ao final da cortina)
      .fromTo(
        navEl,
        { opacity: 0, y: -14 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
        '-=0.52',
      )
      .fromTo(
        titulo,
        { opacity: 0, scale: 1.04, clipPath: 'inset(0% 0% 100% 0%)' },
        {
          opacity: 0.9,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power4.out',
          clearProps: 'clipPath',
        },
        '-=0.55',
      )
      .fromTo(
        retrato,
        { opacity: 0, y: 34, scale: 1.03 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: 'power4.out',
          onComplete: () => {
            setTimeout(() => retrato?.classList.remove('is-proofing'), 140);
          },
        },
        '-=0.65',
      )
      .fromTo(
        [...topo, ...esq, ...dir, ...pe],
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform',
        },
        '-=0.55',
      );
  }

  // Clique ou Escape na abertura permite pular imediatamente sem travar
  abertura?.addEventListener('click', () => {
    if (activeIntroTl) revealAllImmediate();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeIntroTl) revealAllImmediate();
  });

  // ScrollTrigger para seções abaixo da dobra
  document.querySelectorAll('[data-montagem]').forEach((sec) => {
    if (sec.id === 'topo') return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 84%',
      once: true,
      onEnter: () => revealSection(sec),
    });
  });

  // Parallax sutil ao rolar (apenas desktop e sem movimento reduzido)
  if (!reduced && window.innerWidth > 900) {
    if (retrato) {
      gsap.to(retrato, {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: '#topo',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    document.querySelectorAll('.caso-card__midia > img').forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.06, yPercent: -2 },
        {
          scale: 1.06,
          yPercent: 2,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.caso-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  }

  if (docEl.classList.contains('pronto') || reduced) {
    revealAllImmediate();
  } else {
    runHeroChoreography();
  }

  function replay() {
    docEl.classList.remove('pronto');
    docEl.classList.add('monta');
    scroller?.scrollTo(0, { duration: 0.7 });
    document.querySelectorAll('[data-montagem]').forEach((sec) => {
      delete sec.dataset.mounted;
      if (sec.id !== 'topo') {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 84%',
          once: true,
          onEnter: () => revealSection(sec),
        });
      }
    });
    document.querySelectorAll('[data-camada]').forEach((el) => {
      el.classList.remove('is-ready');
      el.style.opacity = '0';
    });
    setTimeout(runHeroChoreography, 280);
  }

  return { replay };
}
