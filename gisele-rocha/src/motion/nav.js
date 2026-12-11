/**
 * Navegação fixa: seção ativa, fio de progresso de leitura e drawer mobile com focus trap.
 */
export function initNav({ scroller } = {}) {
  const nav = document.getElementById('nav');
  const progresso = document.getElementById('nav-progresso');
  const links = document.querySelectorAll('.nav__link[data-nav]');
  const menuBtn = document.getElementById('nav-menu-btn');
  const drawer = document.getElementById('nav-drawer');
  const drawerClose = document.getElementById('nav-drawer-fechar');
  const drawerLinks = document.querySelectorAll('[data-drawer-link]');

  const onScroll = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 28);
    if (progresso) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      progresso.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const mainEl = document.getElementById('conteudo-principal');
  const sections = ['topo', 'casos', 'bastidor', 'sobre', 'trajetoria', 'contato']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.id;
        links.forEach((link) => {
          const isMatch = activeId !== 'topo' && link.dataset.nav === activeId;
          link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    { rootMargin: '-38% 0px -52% 0px', threshold: 0 },
  );
  sections.forEach((sec) => io.observe(sec));

  // Drawer mobile acessível com Focus Trap e isolamento de fundo via inert
  function getFocusable() {
    if (!drawer) return [];
    return Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'));
  }

  function openDrawer() {
    if (!drawer) return;
    drawer.hidden = false;
    if (mainEl && 'inert' in mainEl) mainEl.inert = true;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    menuBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    scroller?.stop?.();
    drawerClose?.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    if (mainEl && 'inert' in mainEl) mainEl.inert = false;
    menuBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    scroller?.start?.();
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 280);
    if (restoreFocus) menuBtn?.focus();
  }

  menuBtn?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', () => closeDrawer(true));

  drawerLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      closeDrawer(false);
      if (href && href.startsWith('#')) {
        e.preventDefault();
        setTimeout(() => scroller?.scrollTo(href), 180);
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') {
      closeDrawer(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
