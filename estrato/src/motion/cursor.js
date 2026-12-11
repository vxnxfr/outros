import { ehToque, menosMovimento } from '../dom.js';

export function ligarCursor({ palco, rotulos }) {
  if (ehToque() || menosMovimento()) return;
  const cursor = document.createElement('div');
  cursor.className = 'cursor-estrato';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-ponto"></span><span class="cursor-texto"></span>';
  document.body.appendChild(cursor);

  const texto = cursor.querySelector('.cursor-texto');
  let x = -100, y = -100, visivel = false;

  const atualizar = () => {
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  palco.addEventListener('pointerenter', () => {
    visivel = true;
    cursor.classList.add('is-visivel');
  });
  palco.addEventListener('pointerleave', () => {
    visivel = false;
    cursor.classList.remove('is-visivel', 'is-ver', 'is-arrastar');
  });
  palco.addEventListener('pointermove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!visivel) {
      visivel = true;
      cursor.classList.add('is-visivel');
    }
    const sobreCentro = Boolean(e.target.closest('.fig.is-centro'));
    const sobreBotao = Boolean(e.target.closest('button, a, .pino, .painel'));
    cursor.classList.toggle('is-oculto', sobreBotao);
    cursor.classList.toggle('is-ver', sobreCentro && !sobreBotao);
    cursor.classList.toggle('is-arrastar', !sobreCentro && !sobreBotao);
    texto.textContent = sobreCentro ? rotulos.ver : rotulos.arrastar;
    requestAnimationFrame(atualizar);
  });
}
