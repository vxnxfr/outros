'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarCheck2, Clock, Scissors } from 'lucide-react';
import { Barbeiro } from '@/lib/types';
import { getStatusBarbeariaVal, StatusBarbeariaVal } from '@/lib/horarioVal';
import { BARBEIROS_PADRAO_VAL } from '@/lib/serviceImages';

interface ValAgendamentoFinalSectionProps {
  barbeiros: Barbeiro[];
}

export default function ValAgendamentoFinalSection({
  barbeiros,
}: ValAgendamentoFinalSectionProps) {
  const lista = barbeiros && barbeiros.length > 0 ? barbeiros : BARBEIROS_PADRAO_VAL;
  const valId = lista.find((b) => b.nome.toLowerCase().includes('val'))?.id;
  const heitorId = lista.find((b) => b.nome.toLowerCase().includes('heitor'))?.id;

  const [status, setStatus] = useState<StatusBarbeariaVal>({
    aberto: true,
    statusTexto: 'Atendimento exclusivo com hora marcada',
    detalheProximo: 'em tempo real',
    diaSemana: 2,
  });

  useEffect(() => {
    setStatus(getStatusBarbeariaVal());
  }, []);

  return (
    <section
      id="agendar"
      data-nav-theme="escura"
      className="relative bg-[#12100E] text-[#F4F1EA] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#F4F1EA]/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="relative rounded-3xl border border-[#C29B61]/40 bg-[#090807] p-8 sm:p-12 lg:p-16 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
          {/* Brilho sutil de foco latão no topo */}
          <div
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[260px] rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #C29B61 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Esquerda: Clímax Editorial */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#12100E] border border-[#C29B61]/35">
                <span
                  className={`w-2 h-2 rounded-full ${
                    status.aberto ? 'bg-emerald-400 animate-pulse' : 'bg-[#C29B61]'
                  }`}
                />
                <span className="val-mono text-[10px] text-[#F4F1EA]">
                  Nº 06 · Reserve Sua Cadeira · {status.statusTexto}
                </span>
              </div>

              <h2 className="val-titulo text-4xl sm:text-5xl lg:text-6xl text-[#F4F1EA]">
                <span className="leve">Pronto para sentar</span>{' '}
                <span className="forte">na cadeira?</span>
              </h2>

              <p className="text-base text-[#C7C2B8] leading-relaxed max-w-xl">
                Você já conheceu o espaço, a mesa de sinuca, os mestres e a tabela de serviços.
                Agora escolha o melhor horário{' '}
                <strong className="text-[#F4F1EA] font-semibold">
                  ({status.aberto ? `próximo encaixe ${status.detalheProximo}` : `próximo atendimento ${status.detalheProximo}`})
                </strong>{' '}
                e garanta seu atendimento sem fila.
              </p>

              {/* Botão Principal + Atalhos por Barbeiro */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/agendamento" className="val-btn val-btn--latao">
                  <span className="val-btn__txt" data-txt="Agendar Minha Cadeira Agora">
                    <span>Agendar Minha Cadeira Agora</span>
                  </span>
                  <span className="val-btn__seta" aria-hidden="true">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>

                {valId && (
                  <Link
                    href={`/agendamento?barbeiro=${valId}`}
                    className="val-btn val-btn--linha val-btn--pequeno"
                  >
                    <span>Cadeira do Val</span>
                  </Link>
                )}

                {heitorId && (
                  <Link
                    href={`/agendamento?barbeiro=${heitorId}`}
                    className="val-btn val-btn--linha val-btn--pequeno"
                  >
                    <span>Cadeira do Heitor</span>
                  </Link>
                )}
              </div>

              <p className="val-mono text-[10px] text-[#8E897F] pt-1">
                Sem cobrança online · Pagamento direto na barbearia (Pix, cartão ou dinheiro)
              </p>
            </div>

            {/* Direita: Como funciona a reserva */}
            <div className="lg:col-span-5 space-y-3 bg-[#12100E] border border-[#F4F1EA]/12 rounded-2xl p-6">
              <p className="val-mono text-[#C29B61] pb-2 border-b border-[#F4F1EA]/10">
                Em menos de 1 minuto
              </p>

              <div className="flex items-start gap-3.5 py-2">
                <div className="w-9 h-9 rounded-xl bg-[#1A1714] border border-[#C29B61]/30 flex items-center justify-center flex-shrink-0 text-[#C29B61]">
                  <Scissors className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                    1. Escolha os serviços
                  </h3>
                  <p className="text-xs text-[#8E897F] leading-relaxed">
                    Corte, barba, pezinho ou química com cálculo automático de duração.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-2 border-t border-[#F4F1EA]/8">
                <div className="w-9 h-9 rounded-xl bg-[#1A1714] border border-[#C29B61]/30 flex items-center justify-center flex-shrink-0 text-[#C29B61]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                    2. Barbeiro e horário real
                  </h3>
                  <p className="text-xs text-[#8E897F] leading-relaxed">
                    Escolha Val, Heitor ou a primeira cadeira livre no dia desejado.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-2 border-t border-[#F4F1EA]/8">
                <div className="w-9 h-9 rounded-xl bg-[#1A1714] border border-[#C29B61]/30 flex items-center justify-center flex-shrink-0 text-[#C29B61]">
                  <CalendarCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                    3. Comprovante &amp; Google Agenda
                  </h3>
                  <p className="text-xs text-[#8E897F] leading-relaxed">
                    Receba seu bilhete de horário com convite de calendário e confirmação por WhatsApp.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
