// Fila de tarefas pesadas (WebGL) quando a página está parada.
const ativos = new Set();
let ultimaRolagem = 0;

export function marcar(chave, ativo) {
  if (ativo) ativos.add(chave);
  else ativos.delete(chave);
}

export function avisarRolagem() {
  ultimaRolagem = performance.now();
}

export function quandoLivre(fn, { prazo = 2500 } = {}) {
  let cancelado = false;
  let timer = 0;
  let resolvido = false;

  const p = new Promise((resolve) => {
    const rodar = () => {
      if (resolvido || cancelado) return;
      resolvido = true;
      clearTimeout(timer);
      requestAnimationFrame(() => {
        try {
          resolve(fn());
        } catch (err) {
          resolve(null);
        }
      });
    };

    const tentar = () => {
      if (resolvido || cancelado) return;
      const semAnimacao = ativos.size === 0;
      const semRolagem = performance.now() - ultimaRolagem > 180;
      if (semAnimacao && semRolagem) {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => rodar(), { timeout: 200 });
        } else {
          rodar();
        }
      } else {
        setTimeout(tentar, 80);
      }
    };

    timer = setTimeout(rodar, prazo);
    setTimeout(tentar, 40);
  });

  p.apressar = (ms = 50) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!resolvido && !cancelado) {
        resolvido = true;
        fn();
      }
    }, ms);
  };
  p.cancelar = () => {
    cancelado = true;
    clearTimeout(timer);
  };
  return p;
}
