import { VAGAS_N, PES_CENTRO, vaga, lookDaVaga, caminho } from './anel.js';
import { CURVA_FILA, CURVA_SAIDA, TEMPO_TROCA, TEMPO_FOCO, bezier, hermite } from './curvas.js';
import { marcar } from './ocioso.js';
import { ehCelular, menosMovimento } from '../dom.js';

const curvaFila = bezier(...CURVA_FILA);
const curvaSaida = bezier(...CURVA_SAIDA);

export function criarFila({ figuras, total, aoTrocar }) {
  let centro = 0;
  let progresso = 0;
  let emFoco = false;
  let progressoFoco = 0;
  let anim = null;
  let animFoco = null;
  let velAtual = 0;

  function dadosCamera() {
    const celular = ehCelular();
    const pes = PES_CENTRO[celular ? 'celular' : 'desktop'];
    const focoEscala = celular ? 1.15 : 1.205;
    const focoPes = celular ? 87.5 : 94;
    const horizonte = (focoPes - focoEscala * pes) / (1 - focoEscala);
    return { celular, pes, focoEscala, focoPes, horizonte };
  }

  function desenhar() {
    const { celular, pes, horizonte } = dadosCamera();
    const F = 1 + (celular ? 0.15 : 0.205) * progressoFoco;
    const focoS = 1;

    figuras.forEach((el, idx) => {
      const k = idx - VAGAS_N;
      const v = k - progresso;
      const d = vaga(v, celular);
      const lookIdx = lookDaVaga(centro, k, total);

      // Profundidade de câmera contínua no foco
      const sFoco = 1 / (1 / d.escala - 1 + 1 / F);
      const escala = d.escala + (sFoco - d.escala) * progressoFoco;
      const xBase = d.x;
      const xAfastado = 50 + (xBase - 50) * (1 + 0.52 * progressoFoco);
      const pesVaga = horizonte + (pes - horizonte) * escala;
      const desfoqueTela = 18 * Math.abs(focoS - d.escala) + 12 * progressoFoco * Math.min(1, Math.abs(v));
      const desfoqueFig = desfoqueTela / Math.max(0.35, escala);
      const op = Math.abs(v) < 0.45 ? d.opacidade : d.opacidade * (1 - progressoFoco);

      el.dataset.vaga = String(k);
      el.dataset.look = String(lookIdx);
      el.style.left = `${xAfastado}%`;
      el.style.top = `${pesVaga}%`;
      el.style.zIndex = String(d.z);
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate(-50%, -100%) scale(${escala.toFixed(4)})`;
      el.style.filter = desfoqueFig > 0.15 ? `blur(${desfoqueFig.toFixed(2)}px)` : 'none';
      el.style.pointerEvents = op > 0.15 && Math.abs(v) < 1.3 ? 'auto' : 'none';
      el.classList.toggle('is-centro', Math.abs(v) < 0.35);

      const img = el.querySelector('img.fig-img');
      if (img && Number(img.dataset.lookIdx) !== lookIdx) {
        img.dataset.lookIdx = String(lookIdx);
        aoTrocar?.(el, lookIdx);
      }
    });
  }

  function cancelar() {
    if (anim) cancelAnimationFrame(anim);
    anim = null;
    marcar('fila', false);
  }

  function animarPara(alvo, duracao, curva, v0 = 0) {
    cancelar();
    if (menosMovimento()) {
      centro = (((centro + Math.round(alvo)) % total) + total) % total;
      progresso = 0;
      desenhar();
      return;
    }
    const inicio = performance.now();
    const p0 = progresso;
    const dist = alvo - p0;
    marcar('fila', true);

    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const e = v0 ? hermite(v0, t) : curva(t);
      progresso = p0 + dist * e;
      velAtual = (dist * (curva(Math.min(1, t + 0.016)) - curva(t))) / 0.016;
      desenhar();
      if (t < 1) {
        anim = requestAnimationFrame(passo);
      } else {
        centro = (((centro + Math.round(alvo)) % total) + total) % total;
        progresso = 0;
        velAtual = 0;
        anim = null;
        marcar('fila', false);
        desenhar();
      }
    };
    anim = requestAnimationFrame(passo);
  }

  function ir(novoCentro) {
    const d = caminho(centro, novoCentro, total);
    if (d === 0 && Math.abs(progresso) < 0.001) return;
    const estaAndando = Boolean(anim);
    const dur = Math.min(1050, TEMPO_TROCA + Math.max(0, Math.abs(d) - 1) * 100);
    animarPara(d, dur, estaAndando ? curvaSaida : curvaFila);
  }

  function arrastar(p) {
    cancelar();
    progresso = Math.max(-0.85, Math.min(0.85, p));
    desenhar();
  }

  function soltar({ alvo = 0, vel = 0 } = {}) {
    animarPara(alvo, 520, curvaSaida, Math.max(-1.6, Math.min(1.6, vel)));
  }

  function definirFoco(sim) {
    emFoco = sim;
    if (animFoco) cancelAnimationFrame(animFoco);
    if (menosMovimento()) {
      progressoFoco = sim ? 1 : 0;
      desenhar();
      return;
    }
    const inicio = performance.now();
    const p0 = progressoFoco;
    const alvo = sim ? 1 : 0;
    const step = (agora) => {
      const t = Math.min(1, (agora - inicio) / TEMPO_FOCO);
      progressoFoco = p0 + (alvo - p0) * curvaSaida(t);
      desenhar();
      if (t < 1) animFoco = requestAnimationFrame(step);
      else animFoco = null;
    };
    animFoco = requestAnimationFrame(step);
  }

  desenhar();
  window.addEventListener('resize', desenhar, { passive: true });

  return {
    ir,
    arrastar,
    soltar,
    definirFoco,
    desenhar,
    progressoAtual: () => progresso,
    vel: () => velAtual,
  };
}
