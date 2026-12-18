'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, MapPin, Phone, Plus } from 'lucide-react';
import { BARBEIROS_CONTATO } from '@/lib/constants';
import { getStatusBarbeariaVal, LISTA_EXPEDIENTE_VAL } from '@/lib/horarioVal';

interface FaqItem {
  id: string;
  pergunta: string;
  resposta: string;
}

const DUVIDAS_VAL: FaqItem[] = [
  {
    id: 'hora-marcada',
    pergunta: 'Preciso agendar antes ou atendem por ordem de chegada?',
    resposta:
      'Trabalhamos exclusivamente com hora marcada para evitar espera em fila. Pelo site você escolhe serviço, barbeiro (Val, Heitor ou Sem preferência) e horário vago em menos de um minuto.',
  },
  {
    id: 'multi-servicos',
    pergunta: 'Posso combinar Corte + Barba ou Química no mesmo agendamento?',
    resposta:
      'Sim. Tanto na tabela de serviços acima quanto no Passo 1 da reserva você pode marcar múltiplos serviços (como Corte + Barba, Corte + Platinado ou Corte + Luzes). O sistema soma automaticamente o preço e bloqueia o tempo exato na agenda.',
  },
  {
    id: 'pagamento',
    pergunta: 'Preciso pagar algo online para confirmar o horário?',
    resposta:
      'Não cobramos nenhum sinal antecipado no site. Você garante sua cadeira gratuitamente pela agenda e realiza o pagamento apenas na barbearia, após o atendimento (Pix, cartão de débito, crédito ou dinheiro).',
  },
  {
    id: 'lembrete',
    pergunta: 'Como recebo a confirmação do meu horário?',
    resposta:
      'Na hora da confirmação exibimos o comprovante completo com botão para salvar direto no seu Google Agenda e enviar pelo WhatsApp do barbeiro. Se informar seu e-mail, enviamos também o convite automático em arquivo .ics.',
  },
  {
    id: 'quimica-infantil',
    pergunta: 'Vocês atendem corte infantil e procedimentos químicos masculinos?',
    resposta:
      'Sim! Fazemos Corte Infantil (R$ 35) em clima familiar e todos os procedimentos químicos masculinos com o Heitor — Luzes, Progressiva, Relaxamento e Platinado.',
  },
];

export default function ValLocalizacaoFaqSection() {
  const [diaHoje, setDiaHoje] = useState<number>(-1);
  const [statusTexto, setStatusTexto] = useState('Terça a Domingo com hora marcada');
  const [faqAberto, setFaqAberto] = useState<string>('hora-marcada');

  useEffect(() => {
    const s = getStatusBarbeariaVal();
    setDiaHoje(s.diaSemana);
    setStatusTexto(s.statusTexto);
  }, []);

  const isDiaDestacado = (diaSemana: number) => {
    if (diaHoje < 0) return false;
    if (diaSemana === 2) {
      return diaHoje >= 2 && diaHoje <= 5;
    }
    return diaHoje === diaSemana;
  };

  return (
    <section
      id="contato"
      data-nav-theme="escura"
      className="relative bg-[#090807] text-[#F4F1EA] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#F4F1EA]/10"
    >
      <div className="max-w-6xl mx-auto space-y-24">
        {/* Bloco 1: Localização, Horários Ao Vivo e Mapa */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Infos & Expediente */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="val-mono text-[#C29B61]">Nº 05 · Onde Estamos</p>
              <h2 className="val-titulo text-4xl sm:text-5xl text-[#F4F1EA]">
                <span className="leve">Fácil acesso no</span>{' '}
                <span className="forte">Jardim Nova Poá.</span>
              </h2>
              <p className="text-sm text-[#C7C2B8] leading-relaxed">
                Estacionamento na região, ambiente climatizado e atendimento pontual no coração do
                bairro.
              </p>
            </div>

            <div className="space-y-6 bg-[#12100E] border border-[#F4F1EA]/12 rounded-3xl p-6 sm:p-7">
              <div className="space-y-2">
                <span className="val-mono text-[#C29B61] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Endereço Oficial
                </span>
                <address className="not-italic text-base font-medium text-[#F4F1EA] leading-relaxed">
                  Av. Adutora, 530 · Jardim Nova Poá
                  <br />
                  Poá - SP · CEP 08568-300
                </address>
              </div>

              {/* Quadro de Horários com Hoje destacado */}
              <div className="pt-5 border-t border-[#F4F1EA]/12 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="val-mono text-[#C29B61] inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Horários
                  </span>
                  <span className="val-mono text-[10px] text-[#C7C2B8]">{statusTexto}</span>
                </div>

                <dl className="divide-y divide-[#F4F1EA]/10 text-sm">
                  {LISTA_EXPEDIENTE_VAL.map((item) => {
                    const hoje = isDiaDestacado(item.diaSemana);
                    const fechado = item.abre === null;
                    return (
                      <div
                        key={item.rotulo}
                        className={`py-2.5 flex items-center justify-between gap-3 ${
                          hoje ? 'text-[#F4F1EA] font-semibold' : 'text-[#C7C2B8]'
                        }`}
                      >
                        <dt className="flex items-center gap-2">
                          <span>{item.rotulo}</span>
                          {hoje && (
                            <span className="val-mono text-[9px] px-2 py-0.5 rounded-full bg-[#C29B61] text-[#090807] font-bold">
                              Hoje
                            </span>
                          )}
                        </dt>
                        <dd
                          className={`val-mono ${
                            fechado
                              ? 'text-red-400'
                              : hoje
                              ? 'text-[#C29B61]'
                              : 'text-[#F4F1EA]'
                          }`}
                        >
                          {item.horarioTexto}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>

              {/* Contatos Diretos + Botão Maps */}
              <div className="pt-5 border-t border-[#F4F1EA]/12 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <a
                    href={`https://wa.me/${BARBEIROS_CONTATO.VAL.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#C7C2B8] hover:text-[#C29B61]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C29B61]" />
                    <span>Val: {BARBEIROS_CONTATO.VAL.whatsappDisplay}</span>
                  </a>
                  <a
                    href={`https://wa.me/${BARBEIROS_CONTATO.HEITOR.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#C7C2B8] hover:text-[#C29B61]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#C29B61]" />
                    <span>Heitor: {BARBEIROS_CONTATO.HEITOR.whatsappDisplay}</span>
                  </a>
                </div>

                <a
                  href="https://maps.google.com/?q=Av.+Adutora,+530+-+Jardim+Nova+Poá,+Poá+-+SP,+08568-300"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full val-btn val-btn--linha val-btn--pequeno"
                >
                  <span>Abrir Rota no Google Maps</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Mapa Google Embed em Moldura Editorial */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex-1 min-h-[380px] rounded-3xl overflow-hidden border border-[#F4F1EA]/15 bg-[#12100E] shadow-2xl relative">
              <iframe
                title="Mapa da Barbearia Val — Av. Adutora, 530, Poá - SP"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.409383637682!2d-46.347895!3d-23.553755!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce7b1e4f4d2f07%3A0x6b44a30e8c7857b7!2sAv.%20Adutora%2C%20530%20-%20Jardim%20Nova%20Po%C3%A1%2C%20Po%C3%A1%20-%20SP%2C%2008568-300!5e0!3m2!1spt-BR!2sbr!4v1700000000000"
                width="100%"
                height="100%"
                className="w-full h-full min-h-[380px] border-0 grayscale contrast-125 opacity-90"
                loading="lazy"
                allowFullScreen
              />
              <div className="pointer-events-none absolute top-4 left-4 px-3.5 py-2 rounded-full bg-[#090807]/90 backdrop-blur-md border border-[#C29B61]/40">
                <span className="val-mono text-[10px] text-[#F4F1EA]">
                  Barbearia Val · Av. Adutora, 530
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bloco 2: Acordeão Editorial de Dúvidas Frequentes */}
        <div className="pt-16 border-t border-[#F4F1EA]/12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <p className="val-mono text-[#C29B61]">Antes de Agendar</p>
            <h3 className="val-titulo text-3xl sm:text-4xl text-[#F4F1EA]">
              <span className="leve">Dúvidas</span>{' '}
              <span className="forte">frequentes.</span>
            </h3>
            <p className="text-sm text-[#8E897F] leading-relaxed">
              Tudo o que você precisa saber sobre como funciona nossa agenda com hora marcada.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
            {DUVIDAS_VAL.map((item) => {
              const aberto = faqAberto === item.id;
              return (
                <div key={item.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={aberto}
                    onClick={() => setFaqAberto(aberto ? '' : item.id)}
                    className="w-full flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="font-display text-lg sm:text-xl font-semibold text-[#F4F1EA] group-hover:text-[#C29B61] transition-colors">
                      {item.pergunta}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border border-[#F4F1EA]/20 flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${
                        aberto ? 'rotate-45 bg-[#F4F1EA] text-[#090807]' : 'text-[#F4F1EA]'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>

                  {aberto && (
                    <p className="mt-3 pr-10 text-sm text-[#C7C2B8] leading-relaxed">
                      {item.resposta}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
