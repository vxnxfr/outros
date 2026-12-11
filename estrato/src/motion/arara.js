// Física horizontal e pêndulo suave para os cabides da arara.
export function criarFisicaArara({ total, aoAtualizar }) {
  const estado = Array.from({ length: total }, (_, i) => ({
    x: (i + 0.5) / total,
    vx: 0,
    ang: 0,
    vang: 0,
    frente: 0,
  }));

  let raf = 0;
  let ativo = false;
  let ultimo = performance.now();

  const ESPACO_MIN = 0.165;

  function passo(agora) {
    const dt = Math.min(0.032, (agora - ultimo) / 1000);
    ultimo = agora;
    let mexeu = false;

    for (let i = 0; i < total; i++) {
      const c = estado[i];
      // Pêndulo amortecido
      const kP = 28;
      const dampP = 4.2;
      const aang = -kP * c.ang - dampP * c.vang;
      c.vang += aang * dt;
      c.ang += c.vang * dt;

      c.x += c.vx * dt;
      c.vx *= Math.pow(0.04, dt);
      c.x = Math.max(0.09, Math.min(0.91, c.x));

      if (Math.abs(c.vx) > 0.0005 || Math.abs(c.ang) > 0.001 || Math.abs(c.vang) > 0.001) {
        mexeu = true;
      }
    }

    // Colisão elástica entre vizinhos
    for (let i = 0; i < total - 1; i++) {
      const a = estado[i];
      const b = estado[i + 1];
      const dist = b.x - a.x;
      if (dist < ESPACO_MIN) {
        const empurrao = (ESPACO_MIN - dist) * 0.5;
        a.x = Math.max(0.08, a.x - empurrao);
        b.x = Math.min(0.92, b.x + empurrao);
        const mediaV = (a.vx + b.vx) * 0.5;
        a.vx = mediaV - 0.04;
        b.vx = mediaV + 0.04;
        a.vang -= 0.9;
        b.vang += 0.9;
        mexeu = true;
      }
    }

    aoAtualizar(estado);
    if (mexeu) {
      raf = requestAnimationFrame(passo);
    } else {
      ativo = false;
    }
  }

  function acordar() {
    if (ativo) return;
    ativo = true;
    ultimo = performance.now();
    raf = requestAnimationFrame(passo);
  }

  return {
    estado,
    mover(i, novoX, dx) {
      const c = estado[i];
      c.x = Math.max(0.08, Math.min(0.92, novoX));
      c.vx = dx * 18;
      c.vang += Math.max(-3.5, Math.min(3.5, -dx * 22));
      acordar();
    },
    impulso(i, dir) {
      estado[i].vang += dir * 2.2;
      acordar();
    },
  };
}
