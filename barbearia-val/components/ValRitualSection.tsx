'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface CapituloRitual {
  id: string;
  indice: string;
  titulo: string;
  subtitulo: string;
  texto: string;
  destaque: string;
  imagem: string;
  imagemAlt: string;
}

const CAPITULOS_RITUAL: CapituloRitual[] = [
  {
    id: 'oficio',
    indice: '01 · Navalha & Toalha Quente',
    titulo: 'Tradição clássica dos anos 50 em Poá.',
    subtitulo: 'Do corte social na tesoura ao degradê navalhado e colorimetria.',
    texto:
      'Localizada na Av. Adutora, 530, no coração do Jardim Nova Poá, a Barbearia Val resgata o respeito pelo cuidado masculino clássico. Unimos a calma da navalha e da toalha quente às técnicas atuais de fade, luzes e platinado.',
    destaque: 'Ofício sem pressa',
    imagem: '/images/espaco-barbearia.jpg',
    imagemAlt: 'Interior clássico da Barbearia Val em Poá',
  },
  {
    id: 'resenha',
    indice: '02 · Sinuca & Cerveja Gelada',
    titulo: 'Sala de espera pensada para você relaxar.',
    subtitulo: 'Mesa de sinuca, cerveja trincando, refrigerantes e boa conversa.',
    texto:
      'Aqui o cliente não entra apenas para cortar o cabelo correndo. Nossa sala de espera climatizada conta com poltronas retrô, mesa de sinuca para descontrair e geladeira sempre abastecida com cerveja gelada e refrigerantes.',
    destaque: 'Ambiente anos 50',
    imagem: '/images/galeria-3.png',
    imagemAlt: 'Geladeira de cervejas e sala de espera da Barbearia Val',
  },
  {
    id: 'pontualidade',
    indice: '03 · 100% Hora Marcada',
    titulo: 'Zero fila de espera, do celular para a cadeira.',
    subtitulo: 'Você escolhe serviço, barbeiro e horário em tempo real.',
    texto:
      'Chega de mandar mensagem tarde da noite esperando resposta para saber se tem vaga. Ao final da página, você consulta a agenda real do Val e do Heitor e garante sua cadeira com lembrete direto no Google Agenda.',
    destaque: 'Agenda em tempo real',
    imagem: '/images/galeria-2.png',
    imagemAlt: 'Sala de espera aconchegante da Barbearia Val',
  },
];

export default function ValRitualSection() {
  const [ativoIdx, setAtivoIdx] = useState(0);
  const ativo = CAPITULOS_RITUAL[ativoIdx];

  return (
    <section
      id="sobre"
      data-nav-theme="clara"
      className="relative bg-[#EFECE6] text-[#11100E] py-24 sm:py-32 px-4 sm:px-8 lg:px-12 border-t border-[#11100E]/10"
    >
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Cabeçalho sobre papel Marfim (continuidade da névoa do Hero) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#11100E]/15 pb-10">
          <div className="space-y-4 max-w-3xl">
            <p className="val-mono text-[#5C574F]">Nº 01 · A Essência da Casa</p>
            <h2 className="val-titulo text-4xl sm:text-5xl lg:text-6xl text-[#11100E]">
              <span className="leve">Mais do que um corte rápido,</span>{' '}
              <span className="forte">um ritual clássico dos anos 50.</span>
            </h2>
          </div>

          <a
            href="#galeria"
            className="val-btn val-btn--linha-escura val-btn--pequeno self-start lg:self-end"
          >
            <span className="val-btn__txt" data-txt="Explorar a Casa">
              <span>Explorar a Casa</span>
            </span>
          </a>
        </div>

        {/* Grade Editorial: 3 Capítulos Interativos + Quadro Fotográfico */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Coluna Esquerda: Capítulos selecionáveis */}
          <div
            className="lg:col-span-6 space-y-3"
            role="tablist"
            aria-label="Pilares da Barbearia Val"
          >
            {CAPITULOS_RITUAL.map((cap, idx) => {
              const selecionado = idx === ativoIdx;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={selecionado}
                  onClick={() => setAtivoIdx(idx)}
                  className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 ${
                    selecionado
                      ? 'bg-[#11100E] text-[#F4F1EA] border-[#11100E] shadow-[0_24px_50px_rgba(17,16,14,0.22)]'
                      : 'bg-[#E4DFD5]/65 text-[#11100E] border-[#11100E]/12 opacity-80 hover:opacity-100 hover:border-[#11100E]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span
                      className={`val-mono ${
                        selecionado ? 'text-[#C29B61]' : 'text-[#5C574F]'
                      }`}
                    >
                      {cap.indice}
                    </span>
                    <span
                      className={`val-mono text-[10px] px-2.5 py-0.5 rounded-full border ${
                        selecionado
                          ? 'border-[#C29B61]/45 text-[#C29B61] bg-[#C29B61]/10'
                          : 'border-[#11100E]/15 text-[#5C574F]'
                      }`}
                    >
                      {cap.destaque}
                    </span>
                  </div>

                  <h3
                    className={`font-display text-xl sm:text-2xl font-bold ${
                      selecionado ? 'text-[#F4F1EA]' : 'text-[#11100E]'
                    }`}
                  >
                    {cap.titulo}
                  </h3>
                  <p
                    className={`text-sm mt-1.5 leading-relaxed ${
                      selecionado ? 'text-[#C7C2B8]' : 'text-[#5C574F]'
                    }`}
                  >
                    {cap.texto}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Coluna Direita: Quadro Fotográfico */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#11100E]/15 bg-[#11100E] p-3 sm:p-4 shadow-2xl">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                <Image
                  key={ativo.imagem}
                  src={ativo.imagem}
                  alt={ativo.imagemAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090807] via-[#090807]/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <span className="val-mono text-[#C29B61] block">{ativo.indice}</span>
                    <p className="font-display text-lg sm:text-xl font-bold text-[#F4F1EA]">
                      {ativo.subtitulo}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 mt-4 border-t border-[#F4F1EA]/12 text-center">
                <div>
                  <span className="font-display text-xl sm:text-2xl font-bold text-[#F4F1EA] block">
                    Anos 50
                  </span>
                  <span className="val-mono text-[10px] text-[#8E897F]">Atmosfera Clássica</span>
                </div>
                <div className="border-x border-[#F4F1EA]/12">
                  <span className="font-display text-xl sm:text-2xl font-bold text-[#C29B61] block">
                    Sinuca & Bar
                  </span>
                  <span className="val-mono text-[10px] text-[#8E897F]">Sala de Espera</span>
                </div>
                <div>
                  <span className="font-display text-xl sm:text-2xl font-bold text-[#F4F1EA] block">
                    Zero Fila
                  </span>
                  <span className="val-mono text-[10px] text-[#8E897F]">Só Hora Marcada</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
