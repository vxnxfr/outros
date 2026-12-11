export function ligarArrasto({ palco, fila, aoPasso, aoPausar, aoClicarCentro }) {
  let ativo = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let ultimoX = 0;
  let ultimoT = 0;
  let vel = 0;
  let moveu = false;
  let eixo = null;

  const larguraPasso = () => Math.max(240, palco.clientWidth * 0.34);

  palco.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button, a, input, select')) return;
    ativo = true;
    pointerId = e.pointerId;
    startX = ultimoX = e.clientX;
    startY = e.clientY;
    ultimoT = performance.now();
    vel = 0;
    moveu = false;
    eixo = null;
  });

  window.addEventListener('pointermove', (e) => {
    if (!ativo || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!eixo && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      eixo = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (eixo === 'x') aoPausar?.();
    }
    if (eixo !== 'x') return;
    moveu = true;
    const agora = performance.now();
    const dt = Math.max(8, agora - ultimoT);
    const passoPx = larguraPasso();
    vel = ((ultimoX - e.clientX) / passoPx) / (dt / 1000);
    ultimoX = e.clientX;
    ultimoT = agora;
    fila.arrastar(-dx / passoPx);
  });

  const finalizar = (e) => {
    if (!ativo || e.pointerId !== pointerId) return;
    ativo = false;
    if (eixo !== 'x' || !moveu) {
      if (!e.target.closest('button, a, input, select')) {
        aoClicarCentro?.(e);
      }
      return;
    }
    const p = fila.progressoAtual();
    const limiar = 0.16;
    if (p > limiar || vel > 0.75) {
      fila.soltar({ alvo: 1, vel });
      aoPasso?.(1);
    } else if (p < -limiar || vel < -0.75) {
      fila.soltar({ alvo: -1, vel });
      aoPasso?.(-1);
    } else {
      fila.soltar({ alvo: 0, vel });
    }
  };

  window.addEventListener('pointerup', finalizar);
  window.addEventListener('pointercancel', finalizar);
}
