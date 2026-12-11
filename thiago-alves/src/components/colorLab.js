const PRESETS = {
  amber: {
    label: 'Grade Original',
    filter: 'contrast(1.06) saturate(1.08)',
    temp: '3200K ÂMBAR',
    contrast: '+14 CURVA S',
    grain: 'KODAK 400',
  },
  bw: {
    label: 'Tri-X P&B 35mm',
    filter: 'grayscale(1) contrast(1.38) brightness(0.96)',
    temp: 'MONOCROMÁTICO',
    contrast: '+38 DURO',
    grain: 'TRI-X 800',
  },
  cinema: {
    label: 'Tungstênio Frio',
    filter: 'contrast(1.18) saturate(0.84) hue-rotate(-14deg) brightness(0.95)',
    temp: '4800K FRIO',
    contrast: '+22 CINE',
    grain: 'VISION3 500T',
  },
};

const FRAMES = {
  '2000s': { src: '/img/2000s-01.jpg', alt: "Frame da série 2000's. com produtor entre discos de vinil" },
  helipa: { src: '/img/helipa-01.jpg', alt: 'Frame de rua da série Helipa. em Heliópolis' },
  paulista: { src: '/img/paulista-02.jpg', alt: 'Frame documental na Avenida Paulista' },
};

export function initColorLab() {
  const stage = document.getElementById('color-stage');
  const range = document.getElementById('color-range');
  const beforeImg = document.getElementById('color-before-img');
  const afterImg = document.getElementById('color-after-img');
  const afterBadge = document.getElementById('color-after-badge');
  const tempEl = document.getElementById('lut-temp');
  const contrastEl = document.getElementById('lut-contrast');
  const grainEl = document.getElementById('lut-grain');
  const presetBtns = [...document.querySelectorAll('[data-lut]')];
  const frameBtns = [...document.querySelectorAll('[data-frame]')];

  if (!stage || !range || !afterImg || !beforeImg) return;

  const updateSplit = (val) => {
    const pct = Math.max(0, Math.min(100, Number(val)));
    stage.style.setProperty('--split', `${pct}%`);
  };

  range.addEventListener('input', (e) => updateSplit(e.target.value));
  updateSplit(range.value);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset.lut];
      if (!preset) return;
      presetBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      afterImg.style.filter = preset.filter;
      if (afterBadge) afterBadge.textContent = preset.label;
      if (tempEl) tempEl.textContent = preset.temp;
      if (contrastEl) contrastEl.textContent = preset.contrast;
      if (grainEl) grainEl.textContent = preset.grain;
    });
  });

  frameBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const frame = FRAMES[btn.dataset.frame];
      if (!frame) return;
      frameBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      beforeImg.src = frame.src;
      beforeImg.alt = `${frame.alt} (RAW / Log plano)`;
      afterImg.src = frame.src;
      afterImg.alt = `${frame.alt} (Grade aplicada)`;
    });
  });
}
