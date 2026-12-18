'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Check, Clock, Plus } from 'lucide-react';
import { Servico } from '@/lib/types';
import { getServiceEditorialMeta, SERVICOS_PADRAO_VAL } from '@/lib/serviceImages';

interface ValCardapioSectionProps {
  servicos: Servico[];
}

const CATEGORIAS_FILTRO = [
  { id: 'todos', label: 'Todos' },
  { id: 'Cortes', label: 'Cortes' },
  { id: 'Barba & Combos', label: 'Barba & Combos' },
  { id: 'Química & Acabamento', label: 'Química & Acabamento' },
];

export default function ValCardapioSection({ servicos }: ValCardapioSectionProps) {
  const listaBase = servicos && servicos.length > 0 ? servicos : SERVICOS_PADRAO_VAL;
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('todos');
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [toolPreview, setToolPreview] = useState<{ src: string; alt: string } | null>(null);

  const listContainerRef = useRef<HTMLDivElement>(null);
  const floatToolRef = useRef<HTMLDivElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0, inside: false });
  const pointerCurRef = useRef({ x: 0, y: 0, vx: 0 });
  const canHoverRef = useRef(false);

  useEffect(() => {
    canHoverRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!canHoverRef.current) return;

    let rafId = 0;
    const animarFerramenta = () => {
      const el = floatToolRef.current;
      const target = pointerTargetRef.current;
      const cur = pointerCurRef.current;

      if (el && target.inside) {
        const dx = target.x - cur.x;
        const dy = target.y - cur.y;
        cur.x += dx * 0.16;
        cur.y += dy * 0.16;
        const tilt = Math.max(-14, Math.min(14, dx * 0.35));
        el.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -55%) rotate(${tilt.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(animarFerramenta);
    };

    rafId = requestAnimationFrame(animarFerramenta);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const servicosFiltrados = useMemo(() => {
    if (categoriaAtiva === 'todos') return listaBase;
    if (categoriaAtiva === 'Cortes') {
      return listaBase.filter((s) => s.categoria.toLowerCase().includes('corte'));
    }
    if (categoriaAtiva === 'Barba & Combos') {
      return listaBase.filter((s) => {
        const c = s.categoria.toLowerCase();
        return c.includes('barba') || c.includes('combo');
      });
    }
    return listaBase.filter((s) => {
      const c = s.categoria.toLowerCase();
      return c.includes('quím') || c.includes('quim') || c.includes('acabamento');
    });
  }, [listaBase, categoriaAtiva]);

  const toggleCombinar = (id: number) => {
    setSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const { totalValor, totalDuracao } = useMemo(() => {
    let valor = 0;
    let duracao = 0;
    listaBase.forEach((s) => {
      if (selecionados.includes(s.id)) {
        valor += Number(s.preco);
        duracao += Number(s.duracao_min);
      }
    });
    return { totalValor: valor, totalDuracao: duracao };
  }, [listaBase, selecionados]);

  const handleMouseMoveList = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverRef.current || !listContainerRef.current) return;
    const rect = listContainerRef.current.getBoundingClientRect();
    const rawX = e.clientX - rect.left - 55;
    pointerTargetRef.current.x = Math.max(90, Math.min(rect.width - 150, rawX));
    pointerTargetRef.current.y = e.clientY - rect.top - 68;
    pointerTargetRef.current.inside = true;
  };

  const handleMouseLeaveList = () => {
    pointerTargetRef.current.inside = false;
    setHoveredId(null);
    setToolPreview(null);
  };

  return (
    <section
      id="servicos"
      data-nav-theme="clara"
      className="relative bg-[#EFECE6] text-[#11100E] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#11100E]/10"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Cabeçalho editorial */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#11100E]/15 pb-10">
          <div className="space-y-4 max-w-2xl">
            <p className="val-mono text-[#5C574F]">Nº 04 · Tabela de Serviços &amp; Ofício</p>
            <h2 className="val-titulo text-4xl sm:text-5xl lg:text-6xl text-[#11100E]">
              <span className="leve">Da navalha à química,</span>{' '}
              <span className="forte">cada serviço no seu tempo.</span>
            </h2>
            <p className="text-base text-[#5C574F] leading-relaxed max-w-xl">
              Valores transparentes direto da bancada. Inclua quantos procedimentos desejar — o
              sistema calcula o tempo exato para encaixar na agenda de Val ou Heitor.
            </p>
          </div>

          {/* Filtros em pílulas */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrar serviços por categoria"
          >
            {CATEGORIAS_FILTRO.map((cat) => {
              const ativo = categoriaAtiva === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoriaAtiva(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                    ativo
                      ? 'bg-[#11100E] text-[#F4F1EA] border-[#11100E]'
                      : 'bg-transparent text-[#5C574F] border-[#11100E]/20 hover:border-[#11100E] hover:text-[#11100E]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista Numerada Arquitetônica com Ferramenta Flutuante no Cursor */}
        <div
          ref={listContainerRef}
          onMouseMove={handleMouseMoveList}
          onMouseLeave={handleMouseLeaveList}
          className="relative"
        >
          {/* Preview flutuante da ferramenta no cursor (Desktop) */}
          <div
            ref={floatToolRef}
            aria-hidden="true"
            className={`hidden lg:block pointer-events-none absolute top-0 left-0 z-20 w-40 h-40 transition-opacity duration-200 ${
              hoveredId !== null && toolPreview ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            }`}
          >
            {toolPreview && (
              <div className="relative w-full h-full drop-shadow-[0_22px_28px_rgba(17,16,14,0.28)]">
                <Image
                  src={toolPreview.src}
                  alt={toolPreview.alt}
                  fill
                  sizes="160px"
                  className="object-contain"
                />
              </div>
            )}
          </div>

          <ol className="divide-y divide-[#11100E]/12 border-b border-[#11100E]/12">
            {servicosFiltrados.map((s, idx) => {
              const meta = getServiceEditorialMeta(s.nome, s.categoria);
              const isSelected = selecionados.includes(s.id);
              const isDimmed = hoveredId !== null && hoveredId !== s.id;
              const numeroStr = `Nº ${String(idx + 1).padStart(2, '0')}`;

              return (
                <li
                  key={s.id}
                  onMouseEnter={() => {
                    setHoveredId(s.id);
                    setToolPreview({ src: meta.toolSrc, alt: meta.toolAlt });
                  }}
                  className={`group py-6 sm:py-7 transition-opacity duration-300 ${
                    isDimmed ? 'lg:opacity-40' : 'opacity-100'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
                    {/* Esquerda: Número, Ferramenta mobile, Nome e Subtítulo */}
                    <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0 flex-1">
                      <span className="val-mono text-[#8E897F] group-hover:text-[#11100E] pt-1 sm:pt-0 w-12 flex-shrink-0">
                        {numeroStr}
                      </span>

                      <div className="relative w-11 h-11 rounded-xl bg-[#E4DFD5] border border-[#11100E]/10 p-1.5 flex-shrink-0 lg:hidden">
                        <Image
                          src={meta.toolSrc}
                          alt={meta.toolAlt}
                          fill
                          sizes="44px"
                          className="object-contain p-1"
                        />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#11100E] tracking-tight">
                            {s.nome}
                          </h3>
                          <span className="val-mono text-[10px] px-2 py-0.5 rounded-full border border-[#11100E]/15 text-[#5C574F]">
                            {s.categoria}
                          </span>
                        </div>
                        <p className="text-sm text-[#5C574F] leading-snug max-w-xl">
                          {meta.subtitulo}
                        </p>
                      </div>
                    </div>

                    {/* Direita: Duração, Preço e Ações */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-4 sm:gap-6 pl-16 md:pl-0">
                      <div className="flex items-center gap-5">
                        <span className="val-mono text-[#5C574F] inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#8E897F]" />
                          {s.duracao_min} min
                        </span>

                        <span className="font-display text-xl sm:text-2xl font-bold text-[#11100E] tabular-nums">
                          R$ {Number(s.preco).toFixed(2).replace('.', ',')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCombinar(s.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-[#421316] text-[#F4F1EA] border-[#421316]'
                              : 'bg-transparent text-[#11100E] border-[#11100E]/20 hover:border-[#11100E]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Incluído</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Incluir</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/agendamento?servico=${s.id}`}
                          className="val-btn val-btn--escuro val-btn--pequeno"
                        >
                          <span className="val-btn__txt" data-txt="Marcar">
                            <span>Marcar</span>
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Nota de rodapé do cardápio */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#5C574F]">
          <p className="val-mono">
            Pagamento presencial na barbearia (Pix, Crédito ou Débito) · Nenhum valor cobrado online
          </p>
          <Link
            href="/agendamento"
            className="val-mono text-[#11100E] underline underline-offset-4 hover:text-[#421316]"
          >
            Abrir agenda completa →
          </Link>
        </div>
      </div>

      {/* Barra Flutuante de Serviços Combinados */}
      {selecionados.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-2xl">
          <div className="bg-[#12100E]/95 backdrop-blur-md text-[#F4F1EA] border border-[#C29B61]/40 rounded-full px-5 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.55)] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="val-mono text-[10px] text-[#C29B61]">
                {selecionados.length}{' '}
                {selecionados.length === 1 ? 'serviço combinado' : 'serviços combinados'} ·{' '}
                {totalDuracao} min
              </p>
              <p className="font-display text-lg font-bold text-[#F4F1EA] truncate">
                Total: R$ {totalValor.toFixed(2).replace('.', ',')}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelecionados([])}
                className="px-3 py-2 text-xs text-[#C7C2B8] hover:text-white"
              >
                Limpar
              </button>
              <Link
                href={`/agendamento?servicos=${selecionados.join(',')}`}
                className="val-btn val-btn--latao val-btn--pequeno"
              >
                <span>Ir para a Agenda</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
