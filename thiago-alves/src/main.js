import '@fontsource/anton/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/space-mono/400.css';
import '@fontsource/space-mono/700.css';
import './styles/main.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SERIES, CAPITULOS, ESPECIALIDADES } from './data/portfolio.js';
import { initHero3D } from './three/heroScene.js';
import { initGallery3D } from './three/galleryScene.js';
import { initLightbox } from './components/lightbox.js';
import { initColorLab } from './components/colorLab.js';
import { initCursor } from './components/cursor.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Carro-chefe 3D do Hero + Cursor Cinematográfico
initHero3D(document.getElementById('hero-canvas'));
initCursor();

// 2. Timecode 24fps ao vivo no Viewfinder
const tcEl = document.getElementById('hud-timecode');
if (tcEl) {
  let frameCount = 0;
  const pad = (n) => String(n).padStart(2, '0');
  setInterval(() => {
    frameCount += 1;
    const f = frameCount % 24;
    const sec = Math.floor(frameCount / 24) % 60;
    const min = Math.floor(frameCount / (24 * 60)) % 60;
    const hr = Math.floor(frameCount / (24 * 3600)) % 24;
    tcEl.textContent = `${pad(hr)}:${pad(min)}:${pad(sec)}:${pad(f)}`;
  }, 1000 / 12);
}

// 3. Barra de progresso de scroll + Scrollspy
const progressEl = document.getElementById('scroll-progress');
const navLinks = [...document.querySelectorAll('[data-nav]')];
const sections = navLinks.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);

const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progressEl && max > 0) {
    progressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
  }
  const mid = window.scrollY + window.innerHeight * 0.38;
  let currentId = '';
  for (const sec of sections) {
    if (mid >= sec.offsetTop) currentId = sec.id;
  }
  navLinks.forEach((a) => a.classList.toggle('is-current', a.dataset.nav === currentId));
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 4. Lightbox editorial
const lightbox = initLightbox();

// 5. Galeria Espacial 3D Orbital + Barra Direta + Índice Editorial
const metaEl = document.getElementById('g3d-meta');
const titleEl = document.getElementById('g3d-title');
const descEl = document.getElementById('g3d-desc');
const counterEl = document.getElementById('g3d-counter');
const stripEl = document.getElementById('g3d-strip');
const gridEl = document.getElementById('editorial-grid');
const stage3dEl = document.getElementById('stage3d');
const viewBtns = [...document.querySelectorAll('[data-view]')];

const updateGalleryHud = (serie, idx, total) => {
  if (!serie) return;
  metaEl.textContent = `${serie.num} · ${serie.categoriaLabel} · ${serie.local}`;
  titleEl.textContent = serie.titulo;
  descEl.textContent = serie.desc;
  counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  stripEl?.querySelectorAll('.strip-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.slug === serie.slug);
  });
};

const gallery3D = initGallery3D(document.getElementById('gallery-canvas'), SERIES, {
  onActiveChange: updateGalleryHud,
  onOpenSeries: (serie) => lightbox.open(serie, 0),
});

const renderGalleryStrip = (category = 'todos') => {
  if (!stripEl) return;
  const items = category === 'todos' ? SERIES : SERIES.filter((s) => s.categoria === category);
  stripEl.replaceChildren(
    ...items.map((serie) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'strip-item';
      btn.dataset.slug = serie.slug;
      btn.innerHTML = `<span>${serie.num}</span><strong>${serie.titulo}</strong>`;
      btn.addEventListener('click', () => gallery3D?.goToSlug(serie.slug));
      return btn;
    })
  );
  const active = gallery3D?.getActive();
  if (active) {
    stripEl.querySelectorAll('.strip-item').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.slug === active.slug);
    });
  }
};
renderGalleryStrip('todos');

// Faixa rápida no rodapé do Hero
const heroStripEl = document.getElementById('hero-series-strip');
if (heroStripEl) {
  heroStripEl.replaceChildren(
    ...SERIES.map((serie) => {
      const a = document.createElement('a');
      a.href = '#acervo';
      a.textContent = `${serie.num} ${serie.titulo}`;
      a.addEventListener('click', () => {
        document.querySelector('[data-filter="todos"]')?.click();
        gallery3D?.goToSlug(serie.slug);
      });
      return a;
    })
  );
}

document.getElementById('g3d-prev')?.addEventListener('click', () => gallery3D?.prev());
document.getElementById('g3d-next')?.addEventListener('click', () => gallery3D?.next());
document.getElementById('g3d-open')?.addEventListener('click', () => {
  const active = gallery3D?.getActive();
  if (active) lightbox.open(active, 0);
});

// Navegação por teclado quando #acervo está na tela e o lightbox fechado
const lightboxEl = document.getElementById('lightbox');
window.addEventListener('keydown', (e) => {
  if (lightboxEl?.open || stage3dEl?.hidden) return;
  const rect = stage3dEl?.getBoundingClientRect();
  if (!rect || rect.bottom < 80 || rect.top > window.innerHeight - 80) return;
  if (e.key === 'ArrowRight') gallery3D?.next();
  if (e.key === 'ArrowLeft') gallery3D?.prev();
});

const renderEditorialGrid = (category = 'todos') => {
  const items = category === 'todos' ? SERIES : SERIES.filter((s) => s.categoria === category);
  gridEl.replaceChildren(
    ...items.map((serie) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-card';
      btn.dataset.cursor = 'ABRIR';
      btn.innerHTML = `
        <div class="ed-card__media"><img src="${serie.capa}" alt="${serie.fotos[0].alt}" loading="lazy" decoding="async" /></div>
        <div class="ed-card__body">
          <span class="mono amber">${serie.num} · ${serie.categoriaLabel}</span>
          <h3 class="ed-card__title">${serie.titulo}</h3>
          <p class="ed-card__desc">${serie.desc}</p>
        </div>`;
      btn.addEventListener('click', () => lightbox.open(serie, 0));
      li.append(btn);
      return li;
    })
  );
};
renderEditorialGrid('todos');

document.querySelectorAll('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    gallery3D?.filter(cat);
    renderGalleryStrip(cat);
    renderEditorialGrid(cat);
  });
});

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const showGrid = btn.dataset.view === 'grid';
    viewBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    gridEl.hidden = !showGrid;
    stage3dEl.hidden = showGrid;
  });
});

// 6. História: especialidades, clique nas fotos editoriais e rolo 35mm interativo
const specList = document.getElementById('specialties-list');
if (specList) {
  specList.replaceChildren(
    ...ESPECIALIDADES.map((label) => {
      const li = document.createElement('li');
      li.textContent = label;
      return li;
    })
  );
}

document.querySelectorAll('.story__photo').forEach((fig, idx) => {
  fig.style.cursor = 'pointer';
  fig.addEventListener('click', () => {
    const targetSlug = idx === 0 ? 'helipa' : 'nao-nasci';
    const serie = SERIES.find((s) => s.slug === targetSlug);
    if (serie) lightbox.open(serie, 1);
  });
});

const timelineGrid = document.getElementById('timeline-grid');
if (timelineGrid) {
  timelineGrid.replaceChildren(
    ...CAPITULOS.map((cap, idx) => {
      const li = document.createElement('li');
      li.className = `film-frame${idx === 0 ? ' is-active' : ''}`;
      li.innerHTML = `
        <span class="mono muted">${cap.frame}</span>
        <strong class="film-frame__period">${cap.periodo}</strong>
        <h3 class="film-frame__title">${cap.titulo}</h3>
        <p class="film-frame__text">${cap.texto}</p>`;
      li.addEventListener('click', () => {
        timelineGrid.querySelectorAll('.film-frame').forEach((f) => f.classList.toggle('is-active', f === li));
      });
      return li;
    })
  );
}

// 7. Laboratório de cor
initColorLab();

// 8. Formulário Claquete -> WhatsApp oficial (11) 91096-4241
let selectedService = 'Fotografia Editorial';
document.querySelectorAll('#service-chips [data-service]').forEach((chip) => {
  chip.addEventListener('click', () => {
    selectedService = chip.dataset.service;
    document.querySelectorAll('#service-chips [data-service]').forEach((c) => {
      const active = c === chip;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
  });
});

document.getElementById('contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const nome = String(data.get('nome') || '').trim();
  const msg = String(data.get('mensagem') || '').trim();
  const text = `Oi Thiago! Sou ${nome}.\nTipo de projeto: ${selectedService}\n\nIdeia:\n${msg}`;
  const url = `https://wa.me/5511910964241?text=${encodeURIComponent(text)}`;
  const feedback = document.getElementById('form-feedback');
  if (feedback) feedback.hidden = false;
  window.open(url, '_blank', 'noopener');
});

// 9. Animações sutis de entrada com GSAP
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
  });
}
