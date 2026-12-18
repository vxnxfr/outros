export interface ExpedienteDia {
  diaSemana: number;
  rotulo: string;
  horarioTexto: string;
  abre: number | null;
  fecha: number | null;
}

export const LISTA_EXPEDIENTE_VAL: ExpedienteDia[] = [
  { diaSemana: 2, rotulo: 'Terça a Sexta', horarioTexto: '09:00 – 20:00', abre: 9, fecha: 20 },
  { diaSemana: 6, rotulo: 'Sábado', horarioTexto: '08:00 – 20:00', abre: 8, fecha: 20 },
  { diaSemana: 0, rotulo: 'Domingo', horarioTexto: '08:00 – 12:00', abre: 8, fecha: 12 },
  { diaSemana: 1, rotulo: 'Segunda-feira', horarioTexto: 'Fechado', abre: null, fecha: null },
];

export const HORARIOS_VAL: Record<number, [number, number] | null> = {
  0: [8, 12],
  1: null, // Segunda-feira fechado
  2: [9, 20],
  3: [9, 20],
  4: [9, 20],
  5: [9, 20],
  6: [8, 20],
};

const NOMES_DIAS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

function fmtHora(minTotal: number): string {
  const h = Math.floor(minTotal / 60);
  const m = minTotal % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getDataAtualComSimulacao(): Date {
  const agora = new Date();
  if (typeof window !== 'undefined') {
    const h = new URLSearchParams(window.location.search).get('hora');
    if (h && /^\d{1,2}:\d{2}$/.test(h)) {
      const [hh, mm] = h.split(':').map(Number);
      if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
        agora.setHours(hh, mm, 0, 0);
      }
    }
  }
  return agora;
}

export interface StatusBarbeariaVal {
  aberto: boolean;
  statusTexto: string;
  detalheProximo: string;
  diaSemana: number;
}

export function getStatusBarbeariaVal(quando?: Date): StatusBarbeariaVal {
  const d = quando ? new Date(quando) : getDataAtualComSimulacao();
  const dia = d.getDay();
  const faixa = HORARIOS_VAL[dia];
  const minAtual = d.getHours() * 60 + d.getMinutes();

  if (faixa) {
    const [abreH, fechaH] = faixa;
    const abreMin = abreH * 60;
    const fechaMin = fechaH * 60;

    if (minAtual < abreMin) {
      const horaAbre = fmtHora(abreMin);
      return {
        aberto: false,
        statusTexto: `Abre hoje às ${horaAbre}`,
        detalheProximo: `hoje às ${horaAbre}`,
        diaSemana: dia,
      };
    }

    // Próximo slot em intervalos de 30 min com 30 min mínimos de antecedência
    const proxSlot = Math.ceil((minAtual + 30) / 30) * 30;
    if (proxSlot <= fechaMin - 30) {
      const horaProx = fmtHora(proxSlot);
      return {
        aberto: true,
        statusTexto: `Aberto agora · próximo horário ${horaProx}`,
        detalheProximo: `hoje às ${horaProx}`,
        diaSemana: dia,
      };
    }
  }

  // Encontra o próximo dia de funcionamento (ex: pula segunda-feira)
  for (let offset = 1; offset <= 7; offset++) {
    const proxDia = (dia + offset) % 7;
    const proxFaixa = HORARIOS_VAL[proxDia];
    if (proxFaixa) {
      const horaAbre = fmtHora(proxFaixa[0] * 60);
      const quandoLabel = offset === 1 ? 'amanhã' : NOMES_DIAS[proxDia];
      return {
        aberto: false,
        statusTexto: `Fechado agora · abre ${quandoLabel} às ${horaAbre}`,
        detalheProximo: `${quandoLabel} às ${horaAbre}`,
        diaSemana: dia,
      };
    }
  }

  return {
    aberto: false,
    statusTexto: 'Atendimento com hora marcada',
    detalheProximo: 'terça-feira às 09:00',
    diaSemana: dia,
  };
}
