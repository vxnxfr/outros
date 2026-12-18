'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react';
import { AgendamentoItem, Barbeiro, Servico, SlotHorario } from '@/lib/types';
import { getWhatsAppBarbeiro } from '@/lib/constants';
import { getServiceEditorialMeta, getServiceImage } from '@/lib/serviceImages';
import ValCrestSvg from '@/components/ValCrestSvg';

export default function AgendamentoPage() {
  const [etapa, setEtapa] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Dados carregados da API
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [barbeiros, setBarbeiros] = useState<Barbeiro[]>([]);
  const [horariosSlots, setHorariosSlots] = useState<SlotHorario[]>([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);

  // Estado do Agendamento
  const [servicosSelecionados, setServicosSelecionados] = useState<number[]>([]);
  const [barbeiroSelecionado, setBarbeiroSelecionado] = useState<number | null>(null);
  const [dataSelecionada, setDataSelecionada] = useState<string>(() => {
    const hoje = new Date();
    if (hoje.getDay() === 1) {
      hoje.setDate(hoje.getDate() + 1);
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
  });
  const [horarioSelecionado, setHorarioSelecionado] = useState<string>('');
  const [barbeiroDoSlot, setBarbeiroDoSlot] = useState<number | null>(null);

  // Dados do Cliente
  const [nomeCliente, setNomeCliente] = useState('');
  const [whatsappCliente, setWhatsappCliente] = useState('');
  const [emailCliente, setEmailCliente] = useState('');
  const [observacao, setObservacao] = useState('');

  // Status de Envio e Resultado
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [agendamentoConcluido, setAgendamentoConcluido] = useState<AgendamentoItem | null>(null);

  useEffect(() => {
    async function carregarDadosIniciais() {
      try {
        const [resServ, resBarb] = await Promise.all([
          fetch('/api/servicos'),
          fetch('/api/barbeiros'),
        ]);
        if (resServ.ok && resBarb.ok) {
          const s: Servico[] = await resServ.json();
          const b: Barbeiro[] = await resBarb.json();
          setServicos(s);
          setBarbeiros(b);

          const params = new URLSearchParams(window.location.search);

          // Suporta lista ?servicos=1,2,3 vinda do combinador da Home ou único ?servico=1
          const servicosListaParam = params.get('servicos');
          const servicoIdParam = params.get('servico');

          if (servicosListaParam) {
            const ids = servicosListaParam
              .split(',')
              .map((v) => parseInt(v.trim(), 10))
              .filter((idNum) => !isNaN(idNum) && s.some((item) => item.id === idNum));
            if (ids.length > 0) {
              setServicosSelecionados(ids);
            }
          } else if (servicoIdParam) {
            const idNum = parseInt(servicoIdParam, 10);
            if (!isNaN(idNum) && s.some((item) => item.id === idNum)) {
              setServicosSelecionados([idNum]);
            }
          }

          const barbeiroIdParam = params.get('barbeiro');
          if (barbeiroIdParam) {
            const bIdNum = parseInt(barbeiroIdParam, 10);
            if (!isNaN(bIdNum) && b.some((item) => item.id === bIdNum)) {
              setBarbeiroSelecionado(bIdNum);
            }
          }
        }
      } catch (err) {
        console.error('Erro ao carregar dados iniciais:', err);
      }
    }
    carregarDadosIniciais();
  }, []);

  const { duracaoTotal, valorTotal } = useMemo(() => {
    let duracao = 0;
    let valor = 0;
    servicos.forEach((s) => {
      if (servicosSelecionados.includes(s.id)) {
        duracao += s.duracao_min;
        valor += s.preco;
      }
    });
    return { duracaoTotal: duracao, valorTotal: valor };
  }, [servicos, servicosSelecionados]);

  useEffect(() => {
    async function buscarHorarios() {
      if (!dataSelecionada || duracaoTotal === 0) {
        setHorariosSlots([]);
        setHorarioSelecionado('');
        return;
      }

      setCarregandoHorarios(true);

      try {
        let url = `/api/horarios?data=${dataSelecionada}&duracao=${duracaoTotal}`;
        if (barbeiroSelecionado !== null) {
          url += `&barbeiro_id=${barbeiroSelecionado}&barbeiroId=${barbeiroSelecionado}`;
        }
        url += `&_t=${Date.now()}`;

        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const slots: SlotHorario[] = await res.json();
          setHorariosSlots(slots);

          setHorarioSelecionado((prev) => {
            if (prev && slots.some((s) => s.horario === prev)) {
              return prev;
            }
            return '';
          });
        } else {
          setHorariosSlots([]);
          setHorarioSelecionado('');
        }
      } catch (err) {
        console.error('Erro ao buscar horários:', err);
        setHorariosSlots([]);
      } finally {
        setCarregandoHorarios(false);
      }
    }

    if (etapa === 3) {
      buscarHorarios();
    }
  }, [dataSelecionada, barbeiroSelecionado, duracaoTotal, etapa === 3]);

  const toggleServico = (id: number) => {
    setServicosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleWhatsappChange = (value: string) => {
    const raw = value.replace(/\D/g, '');
    let formatted = raw;
    if (raw.length <= 11) {
      if (raw.length > 2) {
        formatted = `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
      }
      if (raw.length > 7) {
        formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7, 11)}`;
      }
    } else {
      formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7, 11)}`;
    }
    setWhatsappCliente(formatted);
  };

  const handleFinalizarAgendamento = async () => {
    if (!dataSelecionada || !horarioSelecionado) {
      setErroEnvio('Por favor, volte ao Passo 3 e selecione um horário para o agendamento.');
      return;
    }

    setEnviando(true);
    setErroEnvio(null);

    const dataHoraInicio = `${dataSelecionada}T${horarioSelecionado}:00`;

    try {
      const response = await fetch('/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteNome: nomeCliente,
          clienteWhatsapp: whatsappCliente,
          clienteEmail: emailCliente.trim() || undefined,
          barbeiroId: barbeiroSelecionado !== null ? barbeiroSelecionado : barbeiroDoSlot || null,
          servicosIds: servicosSelecionados,
          dataHoraInicio,
          observacao,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Erro ao criar agendamento');
      }

      setAgendamentoConcluido(resData);
      setEtapa(5);
    } catch (err: any) {
      setErroEnvio(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const titulosEtapas: Record<number, string> = {
    1: 'Escolha os Serviços',
    2: 'Escolha o Mestre Barbeiro',
    3: 'Data & Horário Livre',
    4: 'Seus Dados de Confirmação',
    5: 'Comprovante da Cadeira',
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4F1EA] flex flex-col justify-between pb-32">
      {/* Cabeçalho Editorial */}
      <header className="bg-[#090807]/92 backdrop-blur-md border-b border-[#F4F1EA]/12 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#C7C2B8] hover:text-[#F4F1EA] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#C29B61]" />
            <span className="val-mono text-[11px]">Início</span>
          </Link>

          <div className="flex items-center gap-2.5 text-center">
            <ValCrestSvg className="w-7 h-7 text-[#F4F1EA] hidden sm:block" />
            <div>
              <span className="font-display text-base sm:text-lg font-bold text-[#F4F1EA] block leading-tight">
                Barbearia <span className="italic font-normal">Val</span>
              </span>
              <span className="val-mono text-[10px] text-[#C29B61] block">
                {titulosEtapas[etapa]}
              </span>
            </div>
          </div>

          <div className="val-mono text-[11px] text-[#C29B61] text-right">
            Passo 0{etapa}/05
          </div>
        </div>

        {/* Barra de Progresso */}
        <div className="w-full bg-[#1A1714] h-1">
          <div
            className="bg-[#C29B61] h-full transition-all duration-300 ease-out"
            style={{ width: `${(etapa / 5) * 100}%` }}
          />
        </div>
      </header>

      {/* Conteúdo das Etapas */}
      <main className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 flex-grow">
        {/* ============================================================== */}
        {/* PASSO 1: ESCOLHER SERVIÇOS                                     */}
        {/* ============================================================== */}
        {etapa === 1 && (
          <div className="space-y-8">
            <div className="space-y-2 border-b border-[#F4F1EA]/12 pb-6">
              <p className="val-mono text-[#C29B61]">Passo 01 de 05 · Serviços da Bancada</p>
              <h1 className="val-titulo text-3xl sm:text-4xl text-[#F4F1EA]">
                <span className="leve">O que vamos</span>{' '}
                <span className="forte">fazer hoje?</span>
              </h1>
              <p className="text-sm text-[#C7C2B8]">
                Você pode marcar mais de um serviço (ex.: Corte + Barba). O sistema calcula o
                valor e reserva o tempo exato na cadeira.
              </p>
            </div>

            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {servicos.map((s, idx) => {
                const isSelected = servicosSelecionados.includes(s.id);
                const meta = getServiceEditorialMeta(s.nome, s.categoria);

                return (
                  <div
                    key={s.id}
                    onClick={() => toggleServico(s.id)}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggleServico(s.id);
                      }
                    }}
                    className={`py-4 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                      isSelected
                        ? 'bg-[#1A1714] ring-1 ring-[#C29B61]/60'
                        : 'hover:bg-[#12100E]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors flex-shrink-0 ${
                          isSelected
                            ? 'bg-[#C29B61] border-[#C29B61] text-[#090807]'
                            : 'border-[#5C574F]'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#F4F1EA]/15 flex-shrink-0 bg-[#12100E]">
                        <Image
                          src={getServiceImage(s.nome)}
                          alt={s.nome}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="val-mono text-[10px] text-[#8E897F]">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[#F4F1EA] truncate">
                            {s.nome}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E897F]">
                          <span className="text-[#C29B61] font-medium">{s.categoria}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {s.duracao_min} min
                          </span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline text-[#C7C2B8] truncate max-w-xs">
                            {meta.toolAlt}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="font-display text-lg sm:text-xl font-bold text-[#EFECE6] tabular-nums">
                        R$ {s.preco.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 2: ESCOLHER BARBEIRO                                     */}
        {/* ============================================================== */}
        {etapa === 2 && (
          <div className="space-y-8">
            <div className="space-y-2 border-b border-[#F4F1EA]/12 pb-6">
              <p className="val-mono text-[#C29B61]">Passo 02 de 05 · Bancada</p>
              <h1 className="val-titulo text-3xl sm:text-4xl text-[#F4F1EA]">
                <span className="leve">Escolha seu</span>{' '}
                <span className="forte">mestre barbeiro.</span>
              </h1>
              <p className="text-sm text-[#C7C2B8]">
                Selecione Val, Heitor ou deixe em modo automático para visualizar o maior número de
                horários vagos.
              </p>
            </div>

            {servicosSelecionados.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#12100E] border border-[#F4F1EA]/12 flex items-center justify-between gap-4">
                <div className="text-xs space-y-0.5">
                  <span className="val-mono text-[10px] text-[#8E897F] block">
                    Serviços selecionados
                  </span>
                  <span className="font-semibold text-[#C29B61] text-sm">
                    {servicos
                      .filter((s) => servicosSelecionados.includes(s.id))
                      .map((s) => s.nome)
                      .join(' + ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEtapa(1)}
                  className="val-mono text-[10px] text-[#F4F1EA] hover:text-[#C29B61] underline underline-offset-4 flex-shrink-0"
                >
                  Alterar
                </button>
              </div>
            )}

            <div className="space-y-4">
              {/* Sem preferência */}
              <div
                onClick={() => setBarbeiroSelecionado(null)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                  barbeiroSelecionado === null
                    ? 'bg-[#1A1714] border-[#C29B61] shadow-xl'
                    : 'bg-[#12100E] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center border transition-colors ${
                      barbeiroSelecionado === null
                        ? 'bg-[#C29B61] border-[#C29B61] text-[#090807]'
                        : 'bg-[#090807] border-[#F4F1EA]/15 text-[#C29B61]'
                    }`}
                  >
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-[#F4F1EA]">
                        Sem preferência
                      </h3>
                      <span className="val-mono text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        Mais horários livres
                      </span>
                    </div>
                    <p className="text-xs text-[#C7C2B8] mt-1">
                      O sistema verifica as duas bancadas e encontra a primeira cadeira disponível
                      (Val ou Heitor).
                    </p>
                  </div>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                    barbeiroSelecionado === null
                      ? 'border-[#C29B61] bg-[#C29B61]'
                      : 'border-[#5C574F]'
                  }`}
                >
                  {barbeiroSelecionado === null && (
                    <div className="w-2 h-2 rounded-full bg-[#090807]" />
                  )}
                </div>
              </div>

              {/* Val & Heitor */}
              {barbeiros.map((b) => {
                const isSelected = barbeiroSelecionado === b.id;
                const foto =
                  b.foto_url ||
                  (b.nome.toLowerCase().includes('heitor')
                    ? '/images/barbeiro-heitor.jpg'
                    : '/images/barbeiro-val.jpg');
                return (
                  <div
                    key={b.id}
                    onClick={() => setBarbeiroSelecionado(b.id)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                      isSelected
                        ? 'bg-[#1A1714] border-[#C29B61] shadow-xl'
                        : 'bg-[#12100E] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`relative w-14 h-14 rounded-full overflow-hidden border-2 flex-shrink-0 ${
                          isSelected ? 'border-[#C29B61]' : 'border-[#F4F1EA]/20'
                        }`}
                      >
                        <Image
                          src={foto}
                          alt={b.nome}
                          fill
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#F4F1EA]">{b.nome}</h3>
                        <p className="text-xs text-[#C7C2B8] mt-0.5">
                          {b.bio || 'Barbeiro Profissional'}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'border-[#C29B61] bg-[#C29B61]' : 'border-[#5C574F]'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-[#090807]" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 3: DATA E HORÁRIO                                        */}
        {/* ============================================================== */}
        {etapa === 3 && (
          <div className="space-y-8">
            <div className="space-y-2 border-b border-[#F4F1EA]/12 pb-6">
              <p className="val-mono text-[#C29B61]">Passo 03 de 05 · Disponibilidade Real</p>
              <h1 className="val-titulo text-3xl sm:text-4xl text-[#F4F1EA]">
                <span className="leve">Escolha a</span>{' '}
                <span className="forte">data e o horário.</span>
              </h1>
              <p className="text-sm text-[#C7C2B8]">
                Horários livres atualizados em tempo real na agenda da barbearia.
              </p>
            </div>

            <div className="bg-[#12100E] border border-[#F4F1EA]/15 rounded-2xl p-5 space-y-3">
              <label htmlFor="data-input" className="val-mono text-[#C29B61] block">
                Dia do Atendimento
              </label>
              <input
                id="data-input"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={dataSelecionada}
                onChange={(e) => setDataSelecionada(e.target.value)}
                className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] px-4 py-3 rounded-xl focus:outline-none focus:border-[#C29B61] text-sm font-mono font-semibold"
              />
              <p className="text-xs text-[#8E897F]">
                Terça a Sexta (09h–20h) · Sábado (08h–20h) · Domingo (08h–12h) · Segunda fechado.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="val-mono text-[#C7C2B8]">
                  Horários Livres{' '}
                  {barbeiroSelecionado
                    ? `de ${barbeiros.find((b) => b.id === barbeiroSelecionado)?.nome || ''}`
                    : '(Val ou Heitor)'}{' '}
                  ({horariosSlots.length})
                </span>
                {carregandoHorarios && (
                  <span className="val-mono text-[#C29B61] animate-pulse">
                    Consultando agenda...
                  </span>
                )}
              </div>

              {carregandoHorarios ? (
                <div className="py-12 text-center text-sm text-[#8E897F] bg-[#12100E] border border-[#F4F1EA]/12 rounded-2xl">
                  Buscando horários livres em tempo real...
                </div>
              ) : horariosSlots.length === 0 ? (
                <div className="py-10 text-center bg-[#12100E] border border-[#F4F1EA]/12 rounded-2xl p-6 space-y-2">
                  <AlertCircle className="w-8 h-8 text-[#C29B61] mx-auto" />
                  <p className="font-display text-lg font-bold text-[#F4F1EA]">
                    Nenhum horário disponível nesta data
                  </p>
                  <p className="text-xs text-[#8E897F] max-w-sm mx-auto leading-relaxed">
                    A barbearia pode estar fechada neste dia (ex.: segunda-feira) ou os horários
                    já foram preenchidos. Tente outro dia ou &ldquo;Sem preferência&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-80 overflow-y-auto pr-1">
                  {horariosSlots.map((slot) => {
                    const isSelected = horarioSelecionado === slot.horario;
                    return (
                      <button
                        key={slot.horario}
                        type="button"
                        onClick={() => {
                          setHorarioSelecionado(slot.horario);
                          setBarbeiroDoSlot(slot.barbeiro_id || null);
                        }}
                        className={`py-3.5 px-2 rounded-xl text-center border transition-all flex flex-col items-center justify-center ${
                          isSelected
                            ? 'bg-[#EFECE6] text-[#11100E] border-[#EFECE6] font-bold shadow-lg'
                            : 'bg-[#12100E] text-[#F4F1EA] border-[#F4F1EA]/15 hover:border-[#C29B61]'
                        }`}
                      >
                        <span className="font-mono font-bold text-sm">{slot.horario}</span>
                        {slot.barbeiro_nome && (
                          <span
                            className={`text-[10px] mt-0.5 ${
                              isSelected ? 'text-[#421316] font-bold' : 'text-[#8E897F]'
                            }`}
                          >
                            {slot.barbeiro_nome}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 4: DADOS DO CLIENTE                                      */}
        {/* ============================================================== */}
        {etapa === 4 && (
          <div className="space-y-8">
            <div className="space-y-2 border-b border-[#F4F1EA]/12 pb-6">
              <p className="val-mono text-[#C29B61]">Passo 04 de 05 · Identificação</p>
              <h1 className="val-titulo text-3xl sm:text-4xl text-[#F4F1EA]">
                <span className="leve">Quase lá.</span>{' '}
                <span className="forte">Seus dados para confirmar.</span>
              </h1>
              <p className="text-sm text-[#C7C2B8]">
                Sem cadastros longos ou pagamento online. Você quita direto na barbearia.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#12100E] border border-[#C29B61]/35 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#F4F1EA]">
                <CalendarIcon className="w-4 h-4 text-[#C29B61]" />
                <span>
                  <strong>Data:</strong> {dataSelecionada.split('-').reverse().join('/')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#F4F1EA]">
                <Clock className="w-4 h-4 text-[#C29B61]" />
                <span>
                  <strong>Horário:</strong> {horarioSelecionado || 'Não selecionado'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#F4F1EA]">
                <User className="w-4 h-4 text-[#C29B61]" />
                <span>
                  <strong>Barbeiro:</strong>{' '}
                  {barbeiroSelecionado
                    ? barbeiros.find((b) => b.id === barbeiroSelecionado)?.nome || 'Específico'
                    : barbeiroDoSlot
                    ? `${barbeiros.find((b) => b.id === barbeiroDoSlot)?.nome || 'Profissional'} (Auto)`
                    : 'Sem preferência'}
                </span>
              </div>
            </div>

            <div className="bg-[#12100E] border border-[#F4F1EA]/15 rounded-2xl p-6 space-y-5">
              <div>
                <label htmlFor="nome-input" className="val-mono text-[#C29B61] block mb-2">
                  Seu Nome Completo *
                </label>
                <input
                  id="nome-input"
                  type="text"
                  placeholder="Ex: João da Silva"
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] px-4 py-3 rounded-xl focus:outline-none focus:border-[#C29B61] text-sm"
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor="whats-input" className="val-mono text-[#C29B61] block mb-2">
                  WhatsApp com DDD *
                </label>
                <input
                  id="whats-input"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={whatsappCliente}
                  onChange={(e) => handleWhatsappChange(e.target.value)}
                  className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] px-4 py-3 rounded-xl focus:outline-none focus:border-[#C29B61] text-sm font-mono"
                />
                <p className="text-[11px] text-[#8E897F] mt-1.5">
                  Usado para lembrete do seu horário e contato direto se necessário.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="email-input" className="val-mono text-[#C29B61]">
                    E-mail para Convite & Calendário
                  </label>
                  <span className="val-mono text-[10px] text-[#8E897F]">Opcional</span>
                </div>
                <div className="relative">
                  <input
                    id="email-input"
                    type="email"
                    placeholder="seuemail@gmail.com"
                    value={emailCliente}
                    onChange={(e) => setEmailCliente(e.target.value)}
                    className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-[#C29B61] text-sm"
                  />
                  <Mail className="w-4 h-4 text-[#8E897F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p className="text-[11px] text-[#8E897F] mt-1.5">
                  Enviamos automaticamente o comprovante com arquivo .ics para Google Agenda e
                  Outlook.
                </p>
              </div>

              <div>
                <label htmlFor="obs-input" className="val-mono text-[#C7C2B8] block mb-2">
                  Observações (Opcional)
                </label>
                <textarea
                  id="obs-input"
                  rows={2}
                  placeholder="Ex: Degradê navalhado baixo / química recente..."
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#C29B61] text-sm"
                />
              </div>
            </div>

            {erroEnvio && (
              <div className="p-4 rounded-xl bg-red-950/50 border border-red-700/60 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
                <span>{erroEnvio}</span>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 5: TICKET / COMPROVANTE EDITORIAL                        */}
        {/* ============================================================== */}
        {etapa === 5 && agendamentoConcluido && (
          <div className="space-y-8 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-[#EFECE6] text-[#11100E] flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-9 h-9 text-[#421316]" />
            </div>

            <div className="space-y-2">
              <p className="val-mono text-[#C29B61]">Reserva Confirmada no Sistema</p>
              <h1 className="val-titulo text-3xl sm:text-5xl text-[#F4F1EA]">
                <span className="leve">Cadeira garantida,</span>{' '}
                <span className="forte">
                  {agendamentoConcluido.cliente_nome.split(' ')[0]}.
                </span>
              </h1>
              <p className="text-sm text-[#C7C2B8]">
                Aguardamos você na Av. Adutora, 530 — Jardim Nova Poá, Poá/SP.
              </p>
            </div>

            {/* Bilhete Clássico Anos 50 em Marfim */}
            <div className="max-w-lg mx-auto bg-[#EFECE6] text-[#11100E] rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.85)] border border-[#11100E]/20 text-left">
              <div className="px-6 py-5 border-b border-dashed border-[#11100E]/25 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ValCrestSvg className="w-7 h-7 text-[#11100E]" />
                  <div>
                    <span className="font-display font-bold text-base block leading-none">
                      Barbearia Val
                    </span>
                    <span className="val-mono text-[9px] text-[#5C574F]">
                      Comprovante Oficial de Horário
                    </span>
                  </div>
                </div>
                <span className="val-mono text-sm font-bold text-[#421316]">
                  #{agendamentoConcluido.id}
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="val-mono text-[10px] text-[#5C574F] block">Barbeiro</span>
                    <span className="font-display text-lg font-bold text-[#11100E]">
                      {agendamentoConcluido.barbeiro_nome}
                    </span>
                  </div>
                  <div>
                    <span className="val-mono text-[10px] text-[#5C574F] block">Data e Hora</span>
                    <span className="font-display text-lg font-bold text-[#11100E]">
                      {new Date(agendamentoConcluido.data_hora_inicio).toLocaleDateString(
                        'pt-BR'
                      )}{' '}
                      ·{' '}
                      {new Date(agendamentoConcluido.data_hora_inicio).toLocaleTimeString(
                        'pt-BR',
                        { hour: '2-digit', minute: '2-digit' }
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="val-mono text-[10px] text-[#5C574F] block">Duração</span>
                    <span className="font-mono font-bold text-sm text-[#11100E]">
                      {agendamentoConcluido.duracao_total} minutos
                    </span>
                  </div>
                  <div>
                    <span className="val-mono text-[10px] text-[#5C574F] block">
                      Total na Cadeira
                    </span>
                    <span className="font-display text-xl font-bold text-[#421316]">
                      R$ {agendamentoConcluido.valor_total?.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#11100E]/15">
                  <span className="val-mono text-[10px] text-[#5C574F] block mb-2">
                    Serviços Inclusos
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {agendamentoConcluido.servicos?.map((s) => (
                      <span
                        key={s.id}
                        className="val-mono text-[10px] px-2.5 py-1 rounded-full bg-[#11100E] text-[#F4F1EA]"
                      >
                        {s.nome}
                      </span>
                    ))}
                  </div>
                </div>

                {agendamentoConcluido.cliente_email && (
                  <div className="pt-3 border-t border-[#11100E]/15 flex items-center gap-2 text-xs text-[#11100E]">
                    <Mail className="w-4 h-4 text-[#421316] flex-shrink-0" />
                    <span>
                      Convite (.ics) enviado para:{' '}
                      <strong>{agendamentoConcluido.cliente_email}</strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Ações Google Agenda & WhatsApp */}
            <div className="space-y-3 max-w-lg mx-auto">
              {agendamentoConcluido.google_calendar_url && (
                <a
                  href={agendamentoConcluido.google_calendar_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full val-btn val-btn--claro"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>Adicionar ao Google Agenda</span>
                </a>
              )}

              {(() => {
                const infoBarbeiro = getWhatsAppBarbeiro(agendamentoConcluido.barbeiro_nome);
                const dataFormatada = new Date(
                  agendamentoConcluido.data_hora_inicio
                ).toLocaleDateString('pt-BR');
                const horaFormatada = new Date(
                  agendamentoConcluido.data_hora_inicio
                ).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                const servicosStr =
                  agendamentoConcluido.servicos?.map((s) => s.nome).join(' + ') || 'Corte';

                const mensagemWhats = [
                  `💈 *Novo Agendamento pelo Site - Barbearia Val*`,
                  `----------------------------------------`,
                  `✂️ *Barbeiro:* ${agendamentoConcluido.barbeiro_nome}`,
                  `👤 *Cliente:* ${agendamentoConcluido.cliente_nome}`,
                  `📱 *Telefone/WhatsApp:* ${agendamentoConcluido.cliente_whatsapp}`,
                  `📅 *Data:* ${dataFormatada}`,
                  `⏰ *Horário:* ${horaFormatada}`,
                  `📋 *Serviço(s):* ${servicosStr}`,
                  `⏱ *Duração estimada:* ${agendamentoConcluido.duracao_total} min`,
                  `💰 *Valor Total:* R$ ${agendamentoConcluido.valor_total
                    ?.toFixed(2)
                    .replace('.', ',')}`,
                  `🎫 *Código:* #${agendamentoConcluido.id}`,
                  `----------------------------------------`,
                  `📌 *Adicionar à sua Agenda do Google:*`,
                  agendamentoConcluido.google_calendar_url || '',
                ]
                  .filter(Boolean)
                  .join('\n');

                return (
                  <a
                    href={`https://wa.me/${infoBarbeiro.numero}?text=${encodeURIComponent(
                      mensagemWhats
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-[#090807] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      Enviar Confirmação para {agendamentoConcluido.barbeiro_nome} (
                      {infoBarbeiro.display})
                    </span>
                  </a>
                );
              })()}

              <Link href="/" className="val-mono block pt-4 text-[#8E897F] hover:text-[#F4F1EA]">
                ← Voltar para a Página Inicial
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Barra Inferior Fixa */}
      {etapa < 5 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#090807]/95 backdrop-blur-md border-t border-[#F4F1EA]/12 px-4 py-4">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display text-2xl font-bold text-[#F4F1EA] tabular-nums">
                  R$ {valorTotal.toFixed(2).replace('.', ',')}
                </span>
                {duracaoTotal > 0 && (
                  <span className="val-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#1A1714] text-[#C29B61] border border-[#C29B61]/30">
                    {duracaoTotal} min
                  </span>
                )}
              </div>
              <p className="val-mono text-[10px] text-[#8E897F]">
                {servicosSelecionados.length === 0
                  ? 'Selecione ao menos 1 serviço'
                  : `${servicosSelecionados.length} serviço(s) selecionado(s)`}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {etapa > 1 && (
                <button
                  type="button"
                  onClick={() => setEtapa((etapa - 1) as any)}
                  className="val-btn val-btn--linha val-btn--pequeno"
                >
                  Voltar
                </button>
              )}

              {etapa === 1 && (
                <button
                  type="button"
                  disabled={servicosSelecionados.length === 0}
                  onClick={() => setEtapa(2)}
                  className="val-btn val-btn--claro val-btn--pequeno"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {etapa === 2 && (
                <button
                  type="button"
                  onClick={() => setEtapa(3)}
                  className="val-btn val-btn--claro val-btn--pequeno"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {etapa === 3 && (
                <button
                  type="button"
                  disabled={!horarioSelecionado}
                  onClick={() => setEtapa(4)}
                  className="val-btn val-btn--claro val-btn--pequeno"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {etapa === 4 && (
                <button
                  type="button"
                  disabled={
                    enviando ||
                    !nomeCliente.trim() ||
                    whatsappCliente.replace(/\D/g, '').length < 10 ||
                    !horarioSelecionado
                  }
                  onClick={handleFinalizarAgendamento}
                  className="val-btn val-btn--latao val-btn--pequeno"
                >
                  <span>{enviando ? 'Confirmando...' : 'Confirmar Cadeira'}</span>
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
