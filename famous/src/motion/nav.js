export function initNav(smooth) {
  const nav = document.querySelector('.nav');
  const menu = document.getElementById('menu');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const menuLinks = menu ? Array.from(menu.querySelectorAll('a[href^="#"]')) : [];

  let lastY = window.scrollY;
  const heroThreshold = () => window.innerHeight * 0.85;

  function onScroll() {
    const y = window.scrollY;
    const pastHero = y > heroThreshold();

    nav.classList.toggle('is-solid', pastHero);

    if (y > lastY && y > 120 && !menu?.classList.contains('is-open')) {
      nav.classList.add('is-hidden');
    } else if (y < lastY || y <= 40) {
      nav.classList.remove('is-hidden');
    }

    lastY = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    if (open) {
      nav.classList.remove('is-hidden');
      smooth?.stop();
      closeBtn?.focus();
    } else {
      smooth?.start();
    }
  }

  openBtn?.addEventListener('click', () => setMenu(true));
  closeBtn?.addEventListener('click', () => setMenu(false));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu?.classList.contains('is-open')) {
      setMenu(false);
    }
  });

  menuLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      const target = id ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      if (smooth) {
        smooth.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }
    });
  });

  // Top nav "Comprar" anchor smooth scroll
  const buyLink = nav?.querySelector('.nav__buy[href^="#"]');
  buyLink?.addEventListener('click', (e) => {
    const target = document.querySelector(buyLink.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (smooth) {
      smooth.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  });
}
