'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Barbeiro } from '@/lib/types';
import { BARBEIROS_CONTATO } from '@/lib/constants';
import { BARBEIROS_PADRAO_VAL } from '@/lib/serviceImages';

interface ValBancadasSectionProps {
  barbeiros: Barbeiro[];
}

export default function ValBancadasSection({ barbeiros }: ValBancadasSectionProps) {
  const lista = barbeiros && barbeiros.length > 0 ? barbeiros : BARBEIROS_PADRAO_VAL;
  const [ativoIdx, setAtivoIdx] = useState(0);

  const cards = lista.slice(0, 2).map((b, idx) => {
    const isHeitor = b.nome.toLowerCase().includes('heitor');
    const contato = isHeitor ? BARBEIROS_CONTATO.HEITOR : BARBEIROS_CONTATO.VAL;
    return {
      id: b.id,
      numero: `#0${idx + 1}`,
      nome: b.nome,
      cargo: contato.funcao,
      foto: b.foto_url || (isHeitor ? '/images/barbeiro-heitor.jpg' : '/images/barbeiro-val.jpg'),
      bio:
        b.bio ||
        (isHeitor
          ? 'Especialista em degradês modernos (Fade), barba alinhada, platinados, luzes e procedimentos químicos masculinos.'
          : 'Fundador da Barbearia Val. Especialista em navalha clássica, barboterapia na toalha quente e cortes tradicionais.'),
      especialidades: isHeitor
        ? ['Degradê / Fade', 'Platinado & Luzes', 'Progressiva & Barba']
        : ['Navalha Clássica', 'Barboterapia', 'Tesoura & Social'],
      whatsapp: contato.whatsapp,
      whatsappDisplay: contato.whatsappDisplay,
    };
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setAtivoIdx((prev) => (prev + 1) % cards.length);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAtivoIdx((prev) => (prev - 1 + cards.length) % cards.length);
    }
  };

  return (
    <section
      id="barbeiros"
      data-nav-theme="escura"
      className="relative bg-[#12100E] text-[#F4F1EA] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#F4F1EA]/10"
    >
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Cabeçalho */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <p className="val-mono text-[#C29B61]">Nº 03 · Os Mestres da Bancada</p>
            <h2 className="val-titulo text-4xl sm:text-5xl lg:text-6xl text-[#F4F1EA]">
              <span className="leve">Dois espelhos.</span>{' '}
              <span className="forte">Escolha quem comanda a navalha.</span>
            </h2>
          </div>

          <p className="text-sm text-[#C7C2B8] max-w-sm leading-relaxed">
            Cada profissional possui agenda própria em tempo real. Toque ou passe o cursor sobre o
            espelho para acender a luminária da bancada.
          </p>
        </div>

        {/* Fila dos Dois Espelhos com Luminária Pendente */}
        <div
          className="flex flex-col md:flex-row gap-6 lg:gap-8"
          role="tablist"
          aria-label="Mestres Barbeiros da Barbearia Val"
          onKeyDown={handleKeyDown}
        >
          {cards.map((barbeiro, idx) => {
            const ativo = idx === ativoIdx;

            return (
              <div
                key={barbeiro.id}
                role="tab"
                tabIndex={0}
                aria-selected={ativo}
                onClick={() => setAtivoIdx(idx)}
                onMouseEnter={() => setAtivoIdx(idx)}
                className={`relative rounded-3xl border transition-all duration-500 cursor-pointer overflow-hidden flex flex-col justify-between p-6 sm:p-8 ${
                  ativo
                    ? 'md:flex-[1.35] bg-[#1A1714] border-[#C29B61]/70 shadow-[0_30px_70px_rgba(0,0,0,0.7)]'
                    : 'md:flex-[0.85] bg-[#0D0B0A] border-[#F4F1EA]/12 opacity-75 hover:opacity-95'
                }`}
              >
                {/* Luminária Pendente Superior + Cone de Luz do Espelho */}
                <div className="flex flex-col items-center mb-6" aria-hidden="true">
                  <div className="w-[1px] h-5 bg-[#8E897F]/50" />
                  <div
                    className={`w-28 h-2.5 rounded-t-full border transition-all duration-500 ${
                      ativo
                        ? 'bg-[#C29B61] border-[#F4F1EA]/60 shadow-[0_8px_35px_rgba(194,155,97,0.7)]'
                        : 'bg-[#2B2621] border-[#F4F1EA]/15'
                    }`}
                  />
                  <div
                    className={`w-full h-10 -mt-1 transition-opacity duration-500 pointer-events-none ${
                      ativo ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      background:
                        'radial-gradient(ellipse 55% 100% at 50% 0%, rgba(194,155,97,0.22), transparent 80%)',
                    }}
                  />
                </div>

                {/* Conteúdo do Espelho */}
                <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                  {/* Espelho com Moldura Cromada/Latão */}
                  <div
                    className={`relative w-36 h-44 sm:w-40 sm:h-52 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all duration-500 ${
                      ativo
                        ? 'border-[#C29B61] shadow-[0_18px_40px_rgba(0,0,0,0.85)]'
                        : 'border-[#F4F1EA]/15 grayscale'
                    }`}
                  >
                    <Image
                      src={barbeiro.foto}
                      alt={`Mestre ${barbeiro.nome} na bancada da Barbearia Val`}
                      fill
                      priority
                      sizes="(max-width: 640px) 144px, 160px"
                      className={`object-cover object-top transition-transform duration-700 ${
                        ativo ? 'scale-105' : 'scale-100'
                      }`}
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Informações do Profissional */}
                  <div className="space-y-4 text-center sm:text-left flex-1 min-w-0">
                    <div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-1">
                        <span className="val-mono text-[#C29B61]">{barbeiro.numero}</span>
                        <span className="val-mono text-[10px] px-2.5 py-0.5 rounded-full border border-[#C29B61]/35 text-[#F4F1EA]">
                          {barbeiro.cargo}
                        </span>
                      </div>
                      <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F1EA]">
                        {barbeiro.nome}
                      </h3>
                    </div>

                    <p className="text-sm text-[#C7C2B8] leading-relaxed">{barbeiro.bio}</p>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {barbeiro.especialidades.map((esp) => (
                        <span
                          key={esp}
                          className="val-mono text-[10px] px-2.5 py-1 rounded-md bg-[#090807] border border-[#F4F1EA]/12 text-[#C7C2B8]"
                        >
                          {esp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Rodapé da Bancada */}
                <div className="mt-8 pt-5 border-t border-[#F4F1EA]/12 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`https://wa.me/${barbeiro.whatsapp}?text=${encodeURIComponent(
                      `Olá ${barbeiro.nome}, gostaria de tirar uma dúvida sobre horário na Barbearia Val!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="val-mono text-[#C7C2B8] hover:text-[#C29B61] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>{barbeiro.whatsappDisplay}</span>
                  </a>

                  <Link
                    href={`/agendamento?barbeiro=${barbeiro.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={`val-btn val-btn--pequeno ${
                      ativo ? 'val-btn--claro' : 'val-btn--linha'
                    }`}
                  >
                    <span className="val-btn__txt" data-txt={`Ver horários de ${barbeiro.nome}`}>
                      <span>Ver horários de {barbeiro.nome}</span>
                    </span>
                    <span className="val-btn__seta" aria-hidden="true">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
