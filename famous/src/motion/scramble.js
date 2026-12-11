const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·—';

export function scramble(el, { duration = 700, fps = 30 } = {}) {
  if (!el) return;
  const target = el.dataset.text || el.textContent;
  el.dataset.text = target;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = target;
    return;
  }

  const totalFrames = Math.max(1, Math.round((duration / 1000) * fps));
  let frame = 0;

  if (el._scrambleTimer) clearInterval(el._scrambleTimer);

  el._scrambleTimer = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    const settled = Math.floor(progress * target.length);

    let out = '';
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (ch === ' ' || ch === '·' || ch === '—' || ch === '–' || i < settled) {
        out += ch;
      } else {
        out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
    }
    el.textContent = out;

    if (frame >= totalFrames) {
      clearInterval(el._scrambleTimer);
      el._scrambleTimer = null;
      el.textContent = target;
    }
  }, 1000 / fps);
}
