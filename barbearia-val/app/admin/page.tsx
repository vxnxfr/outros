'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Filter,
  Lock,
  Mail,
  MessageCircle,
  RefreshCw,
  Send,
  Trash2,
  Unlock,
} from 'lucide-react';
import { AgendamentoItem, Barbeiro, BloqueioItem } from '@/lib/types';
import { getWhatsAppBarbeiro } from '@/lib/constants';
import ValCrestSvg from '@/components/ValCrestSvg';

export default function AdminPage() {
  const [abaAtiva, setAbaAtiva] = useState<'agendamentos' | 'bloqueios' | 'lembretes'>(
    'agendamentos'
  );

  // Estados dos Agendamentos
  const [agendamentos, setAgendamentos] = useState<AgendamentoItem[]>([]);
  const [barbeiros, setBarbeiros] = useState<Barbeiro[]>([]);
  const [filtroBarbeiro, setFiltroBarbeiro] = useState<string>('todos');
  const [carregando, setCarregando] = useState<boolean>(true);

  // Estados dos Bloqueios / Horários Travados
  const [bloqueios, setBloqueios] = useState<BloqueioItem[]>([]);
  const [carregandoBloqueios, setCarregandoBloqueios] = useState<boolean>(false);
  const [bloqueioBarbeiroId, setBloqueioBarbeiroId] = useState<string>('todos');
  const [bloqueioInicio, setBloqueioInicio] = useState<string>('');
  const [bloqueioFim, setBloqueioFim] = useState<string>('');
  const [bloqueioMotivo, setBloqueioMotivo] = useState<string>('Horário travado pelo barbeiro');
  const [salvandoBloqueio, setSalvandoBloqueio] = useState<boolean>(false);
  const [msgBloqueio, setMsgBloqueio] = useState<{
    tipo: 'sucesso' | 'erro';
    texto: string;
  } | null>(null);

  // Estados do Bot de Lembretes WhatsApp
  const [lembretes, setLembretes] = useState<any[]>([]);
  const [carregandoLembretes, setCarregandoLembretes] = useState<boolean>(false);
  const [disparandoLembretes, setDisparandoLembretes] = useState<boolean>(false);
  const [dataLembreteFiltro, setDataLembreteFiltro] = useState<string>(() => {
    const hoje = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${hoje.getFullYear()}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
  });
  const [resumoDisparo, setResumoDisparo] = useState<{
    total: number;
    enviados: number;
    falhas: number;
  } | null>(null);

  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_KEY || 'val-admin-2026',
  };

  const carregarAgendamentos = () => {
    setCarregando(true);
    const url =
      filtroBarbeiro === 'todos'
        ? '/api/admin/agendamentos'
        : `/api/admin/agendamentos?barbeiroId=${filtroBarbeiro}`;

    fetch(url, { headers: adminHeaders, cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAgendamentos(data);
      })
      .catch(console.error)
      .finally(() => setCarregando(false));
  };

  const carregarBloqueios = () => {
    setCarregandoBloqueios(true);
    fetch('/api/admin/bloqueios', { headers: adminHeaders, cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBloqueios(data);
      })
      .catch(console.error)
      .finally(() => setCarregandoBloqueios(false));
  };

  const carregarLembretes = () => {
    setCarregandoLembretes(true);
    fetch(`/api/cron/lembretes?data=${dataLembreteFiltro}`, {
      headers: adminHeaders,
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setLembretes(data);
      })
      .catch(console.error)
      .finally(() => setCarregandoLembretes(false));
  };

  useEffect(() => {
    fetch('/api/barbeiros')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBarbeiros(data);
      });
  }, []);

  useEffect(() => {
    carregarAgendamentos();
  }, [filtroBarbeiro]);

  useEffect(() => {
    if (abaAtiva === 'bloqueios') {
      carregarBloqueios();
    } else if (abaAtiva === 'lembretes') {
      carregarLembretes();
    }
  }, [abaAtiva, dataLembreteFiltro]);

  const handleMudarStatus = async (id: number, novoStatus: string) => {
    try {
      const res = await fetch('/api/admin/agendamentos', {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ id, status: novoStatus }),
      });
      if (res.ok) {
        setAgendamentos((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: novoStatus as any } : a))
        );
      }
    } catch (e) {
      console.error('Erro ao atualizar status:', e);
    }
  };

  const handleCriarBloqueio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloqueioInicio || !bloqueioFim) {
      setMsgBloqueio({
        tipo: 'erro',
        texto: 'Informe a data/hora de início e de término do bloqueio.',
      });
      return;
    }

    setSalvandoBloqueio(true);
    setMsgBloqueio(null);

    try {
      const res = await fetch('/api/admin/bloqueios', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          barbeiroId: bloqueioBarbeiroId === 'todos' ? null : Number(bloqueioBarbeiroId),
          dataHoraInicio: bloqueioInicio.replace('T', ' '),
          dataHoraFim: bloqueioFim.replace('T', ' '),
          motivo: bloqueioMotivo,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao criar bloqueio');
      }

      setMsgBloqueio({
        tipo: 'sucesso',
        texto: 'Horário bloqueado com sucesso! Não estará mais disponível para agendamento.',
      });
      setBloqueioInicio('');
      setBloqueioFim('');
      carregarBloqueios();
    } catch (err: any) {
      setMsgBloqueio({ tipo: 'erro', texto: err.message });
    } finally {
      setSalvandoBloqueio(false);
    }
  };

  const handleRemoverBloqueio = async (id: number) => {
    if (!confirm('Deseja realmente desbloquear este horário?')) return;

    try {
      const res = await fetch(`/api/admin/bloqueios?id=${id}`, {
        method: 'DELETE',
        headers: adminHeaders,
      });

      if (res.ok) {
        setBloqueios((prev) => prev.filter((b) => b.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || 'Falha ao remover bloqueio');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDispararTodosLembretes = async () => {
    if (
      !confirm(
        `Deseja disparar os lembretes do dia ${dataLembreteFiltro
          .split('-')
          .reverse()
          .join('/')} para ${lembretes.length} cliente(s)?`
      )
    ) {
      return;
    }

    setDisparandoLembretes(true);
    setResumoDisparo(null);

    try {
      const res = await fetch('/api/cron/lembretes', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ data: dataLembreteFiltro }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao disparar lembretes');
      }

      setResumoDisparo({
        total: data.total,
        enviados: data.enviados,
        falhas: data.falhas,
      });
      carregarLembretes();
    } catch (err: any) {
      alert('Erro no disparo: ' + err.message);
    } finally {
      setDisparandoLembretes(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4F1EA]">
      {/* Cabeçalho Administrativo */}
      <header className="bg-[#090807]/95 backdrop-blur-md border-b border-[#F4F1EA]/12 p-4 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2.5 rounded-full bg-[#12100E] text-[#C7C2B8] hover:text-[#F4F1EA] border border-[#F4F1EA]/15 transition-colors"
              aria-label="Voltar para a Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <ValCrestSvg className="w-8 h-8 text-[#F4F1EA]" />
            <div>
              <h1 className="font-display text-xl font-bold text-[#F4F1EA] leading-tight">
                Painel Barbearia <span className="italic font-normal">Val</span>
              </h1>
              <p className="val-mono text-[10px] text-[#C29B61]">
                Agenda · Bloqueios de Horário · Lembretes WhatsApp
              </p>
            </div>
          </div>

          {/* Abas */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#12100E] p-1.5 rounded-full border border-[#F4F1EA]/12 text-xs">
            <button
              type="button"
              onClick={() => setAbaAtiva('agendamentos')}
              className={`px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 transition-colors ${
                abaAtiva === 'agendamentos'
                  ? 'bg-[#EFECE6] text-[#11100E]'
                  : 'text-[#C7C2B8] hover:text-[#F4F1EA]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Agendamentos ({agendamentos.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaAtiva('bloqueios')}
              className={`px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 transition-colors ${
                abaAtiva === 'bloqueios'
                  ? 'bg-[#EFECE6] text-[#11100E]'
                  : 'text-[#C7C2B8] hover:text-[#F4F1EA]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Travar Horários ({bloqueios.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaAtiva('lembretes')}
              className={`px-4 py-2 rounded-full font-semibold flex items-center gap-1.5 transition-colors ${
                abaAtiva === 'lembretes'
                  ? 'bg-[#EFECE6] text-[#11100E]'
                  : 'text-[#C7C2B8] hover:text-[#F4F1EA]'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Bot WhatsApp ({lembretes.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* ABA 1: AGENDAMENTOS */}
        {abaAtiva === 'agendamentos' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h2 className="val-mono text-[#C29B61]">
                Agendamentos Registrados ({agendamentos.length})
              </h2>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-2 bg-[#12100E] border border-[#F4F1EA]/15 rounded-full px-4 py-2 text-xs">
                  <Filter className="w-3.5 h-3.5 text-[#C29B61]" />
                  <select
                    value={filtroBarbeiro}
                    onChange={(e) => setFiltroBarbeiro(e.target.value)}
                    className="bg-transparent text-[#F4F1EA] focus:outline-none cursor-pointer"
                  >
                    <option value="todos" className="bg-[#12100E]">
                      Todos os Barbeiros
                    </option>
                    {barbeiros.map((b) => (
                      <option key={b.id} value={b.id} className="bg-[#12100E]">
                        {b.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={carregarAgendamentos}
                  className="p-2.5 rounded-full bg-[#12100E] text-[#C29B61] border border-[#F4F1EA]/15 hover:border-[#C29B61] transition-colors"
                  title="Recarregar"
                >
                  <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {carregando ? (
              <div className="py-20 text-center text-sm text-[#8E897F]">
                Carregando agendamentos...
              </div>
            ) : agendamentos.length === 0 ? (
              <div className="py-16 text-center bg-[#12100E] border border-[#F4F1EA]/12 rounded-3xl p-8 space-y-3">
                <Calendar className="w-12 h-12 text-[#C29B61]/60 mx-auto" />
                <h3 className="font-display text-xl font-bold text-[#F4F1EA]">
                  Nenhum agendamento encontrado
                </h3>
                <p className="text-xs text-[#8E897F]">
                  Faça um agendamento na página pública para validar o fluxo completo.
                </p>
                <Link href="/agendamento" className="val-btn val-btn--claro val-btn--pequeno">
                  Fazer Agendamento de Teste
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {agendamentos.map((item) => {
                  const dataIni = new Date(item.data_hora_inicio);
                  const dataFormatada = dataIni.toLocaleDateString('pt-BR');
                  const horaFormatada = dataIni.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={item.id}
                      className="bg-[#12100E] border border-[#F4F1EA]/12 hover:border-[#C29B61]/40 rounded-2xl p-5 transition-all space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-[#F4F1EA]/10 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="val-mono font-bold text-[#C29B61] bg-[#C29B61]/10 px-2.5 py-1 rounded-full border border-[#C29B61]/25">
                            #{item.id}
                          </span>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#C29B61]" />
                            <span className="font-display text-base font-bold text-[#F4F1EA]">
                              {dataFormatada} às {horaFormatada}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="val-mono text-[10px] text-[#8E897F]">Barbeiro:</span>
                          <span className="val-mono text-[10px] px-2.5 py-1 rounded-full bg-[#1A1714] text-[#F4F1EA] border border-[#F4F1EA]/15">
                            {item.barbeiro_nome}
                          </span>
                          <span
                            className={`val-mono text-[10px] px-2.5 py-1 rounded-full ${
                              item.status === 'Confirmado'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : item.status === 'Concluído'
                                ? 'bg-blue-500/20 text-blue-400'
                                : item.status === 'Cancelado'
                                ? 'bg-red-500/20 text-red-400'
                                : item.status === 'Faltou'
                                ? 'bg-purple-500/20 text-purple-400'
                                : 'bg-[#C29B61]/20 text-[#C29B61]'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="val-mono text-[10px] text-[#8E897F] block">Cliente</span>
                          <span className="font-semibold text-sm text-[#F4F1EA]">
                            {item.cliente_nome}
                          </span>
                        </div>
                        <div>
                          <span className="val-mono text-[10px] text-[#8E897F] block">WhatsApp</span>
                          <span className="font-mono font-semibold text-[#C29B61]">
                            {item.cliente_whatsapp}
                          </span>
                        </div>
                        {item.cliente_email && (
                          <div>
                            <span className="val-mono text-[10px] text-[#8E897F] block">E-mail</span>
                            <span className="text-[#C7C2B8] font-mono inline-flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#C29B61]" />
                              {item.cliente_email}
                            </span>
                          </div>
                        )}
                        {item.observacao && (
                          <div className="sm:col-span-2 md:col-span-3">
                            <span className="val-mono text-[10px] text-[#8E897F] block">
                              Observações
                            </span>
                            <span className="text-[#C7C2B8] italic">{item.observacao}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.google_calendar_url && (
                            <a
                              href={item.google_calendar_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-1.5 rounded-full bg-[#1A1714] hover:bg-[#EFECE6] hover:text-[#11100E] border border-[#F4F1EA]/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>Google Agenda</span>
                            </a>
                          )}

                          {(() => {
                            const contatoBarbeiro = getWhatsAppBarbeiro(item.barbeiro_nome);
                            const msgBarbeiro = `💈 *Lembrete de Atendimento - Barbearia Val*\n\n✂️ *Barbeiro:* ${item.barbeiro_nome}\n👤 *Cliente:* ${item.cliente_nome}\n📱 *Tel:* ${item.cliente_whatsapp}\n📅 *Data:* ${dataFormatada} às ${horaFormatada}\n🎫 *Código:* #${item.id}\n\n📌 *Google Agenda:* ${item.google_calendar_url || ''}`;
                            return (
                              <a
                                href={`https://wa.me/${contatoBarbeiro.numero}?text=${encodeURIComponent(
                                  msgBarbeiro
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-full bg-[#C29B61]/15 hover:bg-[#C29B61] border border-[#C29B61]/40 text-[#C29B61] hover:text-[#090807] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Avisar {item.barbeiro_nome}</span>
                              </a>
                            );
                          })()}

                          <a
                            href={`https://wa.me/55${item.cliente_whatsapp.replace(
                              /\D/g,
                              ''
                            )}?text=Ol%C3%A1%20${encodeURIComponent(
                              item.cliente_nome
                            )},%20aqui%20%C3%A9%20da%20Barbearia%20Val!%20Confirmando%20seu%20agendamento%20para%20${encodeURIComponent(
                              dataFormatada
                            )}%20%C3%A0s%20${encodeURIComponent(horaFormatada)}.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366] border border-[#25D366]/40 text-emerald-300 hover:text-[#090807] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Cliente</span>
                          </a>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {item.status !== 'Confirmado' && (
                            <button
                              type="button"
                              onClick={() => handleMudarStatus(item.id, 'Confirmado')}
                              className="px-3 py-1 rounded-full bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900 border border-emerald-800 text-[11px] font-semibold"
                            >
                              Confirmar
                            </button>
                          )}
                          {item.status !== 'Concluído' && (
                            <button
                              type="button"
                              onClick={() => handleMudarStatus(item.id, 'Concluído')}
                              className="px-3 py-1 rounded-full bg-blue-950/60 text-blue-400 hover:bg-blue-900 border border-blue-800 text-[11px] font-semibold"
                            >
                              Concluir
                            </button>
                          )}
                          {item.status !== 'Cancelado' && (
                            <button
                              type="button"
                              onClick={() => handleMudarStatus(item.id, 'Cancelado')}
                              className="px-3 py-1 rounded-full bg-red-950/60 text-red-400 hover:bg-red-900 border border-red-800 text-[11px] font-semibold"
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ABA 2: TRAVAR HORÁRIOS */}
        {abaAtiva === 'bloqueios' && (
          <div className="space-y-6">
            <div>
              <h2 className="val-mono text-[#C29B61]">Travar Horários na Agenda</h2>
              <p className="text-xs text-[#8E897F] mt-1">
                Bloqueie horários para almoço, folgas ou compromissos. Os intervalos bloqueados
                somem automaticamente da agenda pública.
              </p>
            </div>

            <form
              onSubmit={handleCriarBloqueio}
              className="bg-[#12100E] border border-[#F4F1EA]/15 rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#F4F1EA] border-b border-[#F4F1EA]/10 pb-3">
                <Lock className="w-4 h-4 text-[#C29B61]" />
                <span>Novo Bloqueio de Horário</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="val-mono text-[10px] text-[#8E897F] block mb-1.5">
                    Barbeiro Afetado
                  </label>
                  <select
                    value={bloqueioBarbeiroId}
                    onChange={(e) => setBloqueioBarbeiroId(e.target.value)}
                    className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] p-2.5 rounded-xl focus:outline-none focus:border-[#C29B61]"
                  >
                    <option value="todos">Todos os Barbeiros (Casa Fechada)</option>
                    {barbeiros.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="val-mono text-[10px] text-[#8E897F] block mb-1.5">
                    Início *
                  </label>
                  <input
                    type="datetime-local"
                    value={bloqueioInicio}
                    onChange={(e) => setBloqueioInicio(e.target.value)}
                    className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] p-2.5 rounded-xl focus:outline-none focus:border-[#C29B61]"
                    required
                  />
                </div>

                <div>
                  <label className="val-mono text-[10px] text-[#8E897F] block mb-1.5">
                    Término *
                  </label>
                  <input
                    type="datetime-local"
                    value={bloqueioFim}
                    onChange={(e) => setBloqueioFim(e.target.value)}
                    className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] p-2.5 rounded-xl focus:outline-none focus:border-[#C29B61]"
                    required
                  />
                </div>

                <div>
                  <label className="val-mono text-[10px] text-[#8E897F] block mb-1.5">
                    Motivo
                  </label>
                  <input
                    type="text"
                    value={bloqueioMotivo}
                    onChange={(e) => setBloqueioMotivo(e.target.value)}
                    placeholder="Ex: Almoço / Folga"
                    className="w-full bg-[#090807] border border-[#F4F1EA]/20 text-[#F4F1EA] p-2.5 rounded-xl focus:outline-none focus:border-[#C29B61]"
                  />
                </div>
              </div>

              {msgBloqueio && (
                <div
                  className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
                    msgBloqueio.tipo === 'sucesso'
                      ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-300'
                      : 'bg-red-950/40 border border-red-800 text-red-300'
                  }`}
                >
                  {msgBloqueio.tipo === 'sucesso' ? (
                    <Check className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{msgBloqueio.texto}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={salvandoBloqueio}
                  className="val-btn val-btn--latao val-btn--pequeno"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{salvandoBloqueio ? 'Salvando...' : 'Travar Horário'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="val-mono text-[#C7C2B8]">
                  Bloqueios Ativos e Futuros ({bloqueios.length})
                </h3>
                <button
                  type="button"
                  onClick={carregarBloqueios}
                  className="p-2 rounded-full bg-[#12100E] text-[#C29B61] border border-[#F4F1EA]/15"
                  title="Atualizar"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${carregandoBloqueios ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {carregandoBloqueios ? (
                <div className="py-12 text-center text-xs text-[#8E897F]">
                  Carregando bloqueios...
                </div>
              ) : bloqueios.length === 0 ? (
                <div className="py-12 text-center bg-[#12100E] border border-[#F4F1EA]/12 rounded-2xl p-6 space-y-2">
                  <Unlock className="w-8 h-8 text-[#C29B61]/60 mx-auto" />
                  <p className="font-display text-base font-bold text-[#F4F1EA]">
                    Nenhum horário travado no momento
                  </p>
                  <p className="text-xs text-[#8E897F]">
                    Todos os horários padrão estão abertos para os clientes.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {bloqueios.map((b) => {
                    const dtIni = new Date(b.data_hora_inicio);
                    const dtFim = new Date(b.data_hora_fim);
                    return (
                      <div
                        key={b.id}
                        className="bg-[#12100E] border border-[#F4F1EA]/15 rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="val-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#C29B61]/15 text-[#C29B61] border border-[#C29B61]/30">
                            {b.barbeiro_nome ? `Barbeiro: ${b.barbeiro_nome}` : 'Todos'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoverBloqueio(b.id)}
                            className="p-1.5 rounded-full bg-red-950/50 text-red-400 hover:bg-red-900 border border-red-800"
                            title="Desbloquear horário"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-xs space-y-1">
                          <div className="flex items-center gap-1.5 text-[#F4F1EA] font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#C29B61]" />
                            <span>
                              {dtIni.toLocaleDateString('pt-BR')} ·{' '}
                              {dtIni.toLocaleTimeString('pt-BR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}{' '}
                              até{' '}
                              {dtFim.toLocaleTimeString('pt-BR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          {b.motivo && (
                            <p className="text-[#8E897F] text-[11px] italic">Motivo: {b.motivo}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ABA 3: BOT WHATSAPP */}
        {abaAtiva === 'lembretes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="val-mono text-[#C29B61]">Bot de Lembretes WhatsApp</h2>
                <p className="text-xs text-[#8E897F] mt-1">
                  Dispara lembretes para os clientes do dia com endereço, barbeiro e horário.
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="date"
                  value={dataLembreteFiltro}
                  onChange={(e) => setDataLembreteFiltro(e.target.value)}
                  className="bg-[#12100E] border border-[#F4F1EA]/20 text-[#F4F1EA] px-3 py-2 rounded-full text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleDispararTodosLembretes}
                  disabled={disparandoLembretes || lembretes.length === 0}
                  className="px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#20BA5A] disabled:opacity-40 text-[#090807] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {disparandoLembretes ? 'Disparando...' : `Disparar (${lembretes.length})`}
                  </span>
                </button>
              </div>
            </div>

            {resumoDisparo && (
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-200 flex items-center justify-between">
                <div>
                  <strong>Disparo Concluído!</strong> Total: {resumoDisparo.total} | Enviados:{' '}
                  {resumoDisparo.enviados} | Falhas: {resumoDisparo.falhas}
                </div>
                <button
                  type="button"
                  onClick={() => setResumoDisparo(null)}
                  className="text-emerald-400 hover:text-white font-bold"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="val-mono text-[#C7C2B8]">
                  Agendamentos para {dataLembreteFiltro.split('-').reverse().join('/')} (
                  {lembretes.length})
                </span>
                <button
                  type="button"
                  onClick={carregarLembretes}
                  className="p-2 rounded-full bg-[#12100E] text-[#C29B61] border border-[#F4F1EA]/15"
                  title="Atualizar"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${carregandoLembretes ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {carregandoLembretes ? (
                <div className="py-12 text-center text-xs text-[#8E897F]">
                  Carregando agendamentos do dia...
                </div>
              ) : lembretes.length === 0 ? (
                <div className="py-12 text-center bg-[#12100E] border border-[#F4F1EA]/12 rounded-2xl p-6 space-y-2">
                  <Bot className="w-8 h-8 text-[#C29B61]/60 mx-auto" />
                  <p className="font-display text-base font-bold text-[#F4F1EA]">
                    Nenhum cliente agendado nesta data
                  </p>
                  <p className="text-xs text-[#8E897F]">
                    Escolha outra data no filtro acima para disparar lembretes.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {lembretes.map((ag) => (
                    <div
                      key={ag.id}
                      className="bg-[#12100E] border border-[#F4F1EA]/15 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="val-mono font-bold text-[#C29B61]">#{ag.id}</span>
                          <span className="font-bold text-sm text-[#F4F1EA]">
                            {ag.cliente_nome}
                          </span>
                          <span className="text-xs font-mono text-[#8E897F]">
                            ({ag.cliente_whatsapp})
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7C2B8]">
                          <span className="inline-flex items-center gap-1 text-[#C29B61] font-semibold">
                            <Clock className="w-3 h-3" />
                            {ag.hora_inicio}
                          </span>
                          <span>•</span>
                          <span>
                            Barbeiro: <strong>{ag.barbeiro_nome}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Serviço: <strong>{ag.servicos_nomes}</strong>
                          </span>
                        </div>
                      </div>

                      <a
                        href={ag.link_whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-full bg-[#25D366]/20 hover:bg-[#25D366] border border-[#25D366]/50 text-emerald-300 hover:text-[#090807] text-xs font-bold inline-flex items-center gap-1.5 transition-colors w-full sm:w-auto justify-center"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Enviar Lembrete</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
