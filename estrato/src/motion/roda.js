export function ligarRoda({ palco, fila, aoPasso, aoPausar }) {
  let acc = 0;
  let eixo = null;
  let engolir = false;
  let ultimoT = 0;
  let ultimoDelta = 0;
  let caindo = false;
  let timerFim = 0;

  const resetar = () => {
    acc = 0;
    eixo = null;
    engolir = false;
    ultimoDelta = 0;
    caindo = false;
  };

  palco.addEventListener(
    'wheel',
    (e) => {
      const agora = performance.now();
      if (agora - ultimoT > 85) {
        if (!engolir && Math.abs(acc) > 0.01) fila.soltar({ alvo: 0 });
        resetar();
      }
      ultimoT = agora;

      const ax = Math.abs(e.deltaX);
      const ay = Math.abs(e.deltaY);
      if (!eixo) {
        if (ax < 4 && ay < 4) return;
        eixo = ax > ay ? 'x' : 'y';
      }
      if (eixo !== 'x') return;

      e.preventDefault();
      e.stopPropagation();

      if (engolir) {
        if (ax < ultimoDelta * 0.85) caindo = true;
        else if (caindo && ax > ultimoDelta * 1.25 + 3) {
          resetar();
          eixo = 'x';
        }
        ultimoDelta = ax;
        clearTimeout(timerFim);
        timerFim = setTimeout(resetar, 90);
        return;
      }

      aoPausar?.();
      const passoPx = Math.max(240, palco.clientWidth * 0.34);
      acc += e.deltaX / passoPx;
      const limitado = Math.sign(acc) * Math.min(0.3, Math.abs(acc));
      fila.arrastar(limitado);

      if (Math.abs(acc) >= 0.15) {
        const dir = Math.sign(acc);
        engolir = true;
        ultimoDelta = ax;
        caindo = false;
        fila.soltar({ alvo: dir });
        aoPasso?.(dir);
      }

      clearTimeout(timerFim);
      timerFim = setTimeout(() => {
        if (!engolir && Math.abs(acc) > 0.01) fila.soltar({ alvo: 0 });
        resetar();
      }, 95);
    },
    { passive: false },
  );
}
