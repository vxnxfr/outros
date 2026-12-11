export function initLightbox() {
  const dlg = document.getElementById('lightbox');
  if (!dlg) return { open: () => {} };

  const titleEl = document.getElementById('lb-title');
  const metaEl = document.getElementById('lb-meta');
  const descEl = document.getElementById('lb-desc');
  const imgEl = document.getElementById('lb-img');
  const counterEl = document.getElementById('lb-counter');
  const thumbsEl = document.getElementById('lb-thumbs');
  const prevBtn = document.getElementById('lb-prev');
  const nextBtn = document.getElementById('lb-next');
  const closeBtn = document.getElementById('lb-close');

  let currentSeries = null;
  let currentFoto = 0;

  const renderFoto = () => {
    if (!currentSeries) return;
    const fotos = currentSeries.fotos;
    const item = fotos[currentFoto];
    imgEl.src = item.src;
    imgEl.alt = item.alt;
    counterEl.textContent = `${String(currentFoto + 1).padStart(2, '0')} / ${String(fotos.length).padStart(2, '0')}`;

    thumbsEl.querySelectorAll('button').forEach((b, idx) => {
      b.classList.toggle('is-active', idx === currentFoto);
    });
  };

  const open = (serie, startIdx = 0) => {
    currentSeries = serie;
    currentFoto = startIdx;
    metaEl.textContent = `${serie.num} · ${serie.categoriaLabel} · ${serie.local}`;
    titleEl.textContent = serie.titulo;
    descEl.textContent = `${serie.desc} (${serie.ficha})`;

    thumbsEl.replaceChildren(
      ...serie.fotos.map((f, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lb__thumb';
        btn.setAttribute('aria-label', `Ver foto ${idx + 1} de ${serie.titulo}`);
        const im = document.createElement('img');
        im.src = f.src;
        im.alt = f.alt;
        btn.append(im);
        btn.addEventListener('click', () => {
          currentFoto = idx;
          renderFoto();
        });
        return btn;
      })
    );

    renderFoto();
    dlg.showModal();
  };

  prevBtn.addEventListener('click', () => {
    if (!currentSeries) return;
    currentFoto = (currentFoto - 1 + currentSeries.fotos.length) % currentSeries.fotos.length;
    renderFoto();
  });

  nextBtn.addEventListener('click', () => {
    if (!currentSeries) return;
    currentFoto = (currentFoto + 1) % currentSeries.fotos.length;
    renderFoto();
  });

  closeBtn.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  window.addEventListener('keydown', (e) => {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'ArrowLeft') prevBtn.click();
  });

  return { open };
}
