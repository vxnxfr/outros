'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

const FOTOS_ESPACO = [
  {
    src: '/images/galeria-1.png',
    titulo: 'Bancadas & Poltronas Clássicas',
    subtitulo: 'Estações individuais com espelhos amplos e iluminação anos 50 em Poá/SP.',
  },
  {
    src: '/images/galeria-2.png',
    titulo: 'Sala de Espera & Mesa de Sinuca',
    subtitulo: 'Ambiente climatizado, conforto e resenha antes ou depois do corte.',
  },
  {
    src: '/images/galeria-3.png',
    titulo: 'Geladeira de Cervejas & Refrigerantes',
    subtitulo: 'Bebidas sempre na temperatura ideal para acompanhar o seu horário.',
  },
  {
    src: '/images/galeria-4.png',
    titulo: 'Tradição na Navalha & Acabamento',
    subtitulo: 'Atenção aos mínimos detalhes em cortes clássicos, fades e barboterapia.',
  },
];

export default function ValGaleriaVitrineSection() {
  const [slideIdx, setSlideIdx] = useState(0);

  const proximoSlide = () => {
    setSlideIdx((prev) => (prev === FOTOS_ESPACO.length - 1 ? 0 : prev + 1));
  };

  const anteriorSlide = () => {
    setSlideIdx((prev) => (prev === 0 ? FOTOS_ESPACO.length - 1 : prev - 1));
  };

  return (
    <section
      id="galeria"
      data-nav-theme="escura"
      className="relative bg-[#090807] text-[#F4F1EA] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#F4F1EA]/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Coluna Editorial */}
          <div className="lg:col-span-5 space-y-6">
            <p className="val-mono text-[#C29B61]">Nº 02 · A Casa por Dentro</p>
            <h2 className="val-titulo text-4xl sm:text-5xl text-[#F4F1EA]">
              <span className="leve">Inspirada nas barbearias</span>{' '}
              <span className="forte">clássicas dos anos 50.</span>
            </h2>
            <p className="text-base text-[#C7C2B8] leading-relaxed">
              Na Av. Adutora, 530, cada detalhe foi pensado para unir ofício de primeira,
              conforto e resenha entre amigos no Jardim Nova Poá.
            </p>

            <ul className="space-y-3.5 text-sm text-[#F4F1EA] pt-2">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#C29B61] flex-shrink-0 mt-0.5" />
                <span>Mesa de sinuca e sala de espera espaçosa, climatizada e com Wi-Fi</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#C29B61] flex-shrink-0 mt-0.5" />
                <span>Geladeira abastecida com cervejas bem geladas e refrigerantes</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#C29B61] flex-shrink-0 mt-0.5" />
                <span>Poltronas retrô reclináveis e bancadas equipadas com toalha quente</span>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href="#barbeiros"
                className="val-mono text-[#C29B61] hover:text-[#F4F1EA] inline-flex items-center gap-2 underline underline-offset-4 transition-colors"
              >
                <span>Conhecer quem comanda as bancadas →</span>
              </a>
            </div>
          </div>

          {/* Carrossel Widescreen Darkroom */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-[#F4F1EA]/15 bg-[#12100E] shadow-2xl">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={FOTOS_ESPACO[slideIdx].src}
                  alt={FOTOS_ESPACO[slideIdx].titulo}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090807]/90 via-[#090807]/20 to-transparent" />

                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4">
                  <div className="space-y-1 max-w-md">
                    <span className="val-mono text-[#C29B61] block">
                      Ambiente 0{slideIdx + 1} / 0{FOTOS_ESPACO.length}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F1EA]">
                      {FOTOS_ESPACO[slideIdx].titulo}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#C7C2B8]">
                      {FOTOS_ESPACO[slideIdx].subtitulo}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={anteriorSlide}
                      aria-label="Foto anterior do espaço"
                      className="w-11 h-11 rounded-full bg-[#F4F1EA]/15 hover:bg-[#F4F1EA] text-[#F4F1EA] hover:text-[#11100E] backdrop-blur-md border border-[#F4F1EA]/25 flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={proximoSlide}
                      aria-label="Próxima foto do espaço"
                      className="w-11 h-11 rounded-full bg-[#F4F1EA]/15 hover:bg-[#F4F1EA] text-[#F4F1EA] hover:text-[#11100E] backdrop-blur-md border border-[#F4F1EA]/25 flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {FOTOS_ESPACO.map((foto, idx) => {
                const ativo = idx === slideIdx;
                return (
                  <button
                    key={foto.src}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Ver ${foto.titulo}`}
                    className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${
                      ativo
                        ? 'border-[#C29B61] opacity-100 scale-[1.02]'
                        : 'border-transparent opacity-45 hover:opacity-85'
                    }`}
                  >
                    <Image
                      src={foto.src}
                      alt={foto.titulo}
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
