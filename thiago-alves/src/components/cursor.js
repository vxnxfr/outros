export function initCursor() {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return;

  const el = document.createElement('div');
  el.className = 'cin-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="cin-cursor__label"></span>';
  document.body.append(el);

  const labelEl = el.querySelector('.cin-cursor__label');
  let x = -100;
  let y = -100;
  let tx = -100;
  let ty = -100;
  let visible = false;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (!visible) {
      visible = true;
      el.classList.add('is-visible');
    }
    const target = e.target.closest('[data-cursor]');
    const label = target?.dataset.cursor || '';
    el.classList.toggle('has-label', Boolean(label));
    if (labelEl.textContent !== label) labelEl.textContent = label;
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    visible = false;
    el.classList.remove('is-visible');
  });

  const tick = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
