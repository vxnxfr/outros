'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Clock, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BARBEIROS_CONTATO } from '@/lib/constants';
import ValCrestSvg from './ValCrestSvg';

export default function Footer() {
  const [mx, setMx] = useState(50);
  const footerRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setMx(Math.max(0, Math.min(100, pct)));
  };

  return (
    <footer
      ref={footerRef}
      onMouseMove={handleMouseMove}
      data-nav-theme="escura"
      className="relative z-10 bg-[#090807] text-[#C7C2B8] border-t border-[#F4F1EA]/12 pt-16 pb-10 px-4 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Colunas de Informação */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-xs">
          {/* Coluna 1: Marca */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-[#F4F1EA]">
              <ValCrestSvg className="w-9 h-9" />
              <div>
                <span className="font-display text-lg font-bold block">Barbearia Val</span>
                <span className="val-mono text-[10px] text-[#C29B61]">Clássica Anos 50</span>
              </div>
            </div>
            <p className="text-[#8E897F] leading-relaxed">
              Barbearia clássica em Poá/SP com sala de espera climatizada, mesa de sinuca,
              refrigerantes e cervejas geladas. Atendimento exclusivo com hora marcada.
            </p>
          </div>

          {/* Coluna 2: Horários */}
          <div className="space-y-3">
            <h3 className="val-mono text-[#F4F1EA] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#C29B61]" /> Horários
            </h3>
            <ul className="space-y-2 text-[#8E897F]">
              <li className="flex justify-between border-b border-[#F4F1EA]/10 pb-1.5">
                <span>Terça a Sexta</span>
                <span className="text-[#F4F1EA]">09:00 – 20:00</span>
              </li>
              <li className="flex justify-between border-b border-[#F4F1EA]/10 pb-1.5">
                <span>Sábado</span>
                <span className="text-[#F4F1EA]">08:00 – 20:00</span>
              </li>
              <li className="flex justify-between border-b border-[#F4F1EA]/10 pb-1.5">
                <span>Domingo</span>
                <span className="text-[#F4F1EA]">08:00 – 12:00</span>
              </li>
              <li className="flex justify-between text-red-400">
                <span>Segunda-feira</span>
                <span>Fechado</span>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Contatos */}
          <div className="space-y-3">
            <h3 className="val-mono text-[#F4F1EA] flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#C29B61]" /> Contatos
            </h3>
            <ul className="space-y-2.5 text-[#8E897F]">
              <li>
                Val:{' '}
                <a
                  href={`https://wa.me/${BARBEIROS_CONTATO.VAL.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4F1EA] hover:text-[#C29B61]"
                >
                  {BARBEIROS_CONTATO.VAL.whatsappDisplay}
                </a>
              </li>
              <li>
                Heitor:{' '}
                <a
                  href={`https://wa.me/${BARBEIROS_CONTATO.HEITOR.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4F1EA] hover:text-[#C29B61]"
                >
                  {BARBEIROS_CONTATO.HEITOR.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C29B61]" />
                <a href="mailto:valbarbearia1@gmail.com" className="text-[#F4F1EA] hover:text-[#C29B61]">
                  valbarbearia1@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="w-3.5 h-3.5 text-[#C29B61]" />
                <a
                  href="https://www.instagram.com/_valbarbearia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4F1EA] hover:text-[#C29B61]"
                >
                  @_valbarbearia
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Endereço & Acesso */}
          <div className="space-y-3">
            <h3 className="val-mono text-[#F4F1EA] flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#C29B61]" /> Endereço
            </h3>
            <p className="text-[#8E897F] leading-relaxed">
              Av. Adutora, 530
              <br />
              Jardim Nova Poá, Poá - SP
              <br />
              CEP 08568-300
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/agendamento" className="val-mono text-[10px] text-[#C29B61] hover:underline">
                Agendar Horário
              </Link>
              <Link href="/admin" className="val-mono text-[10px] text-[#8E897F] hover:text-[#F4F1EA]">
                Área dos Barbeiros
              </Link>
            </div>
          </div>
        </div>

        {/* Wordmark Monumental com Foco Seguindo o Cursor */}
        <div className="pt-4 border-t border-[#F4F1EA]/10 text-center select-none overflow-hidden">
          <p
            aria-hidden="true"
            className="font-display font-bold tracking-[-0.04em] leading-[0.88] text-[12vw] sm:text-[10.5vw] lg:text-[138px] text-transparent bg-clip-text transition-all duration-150 py-2"
            style={{
              backgroundImage: `radial-gradient(circle 340px at ${mx}% 50%, #F4F1EA 0%, #C29B61 28%, #26221D 78%)`,
            }}
          >
            BARBEARIA VAL
          </p>
        </div>

        {/* Notas Legais e Crédito CC BY 4.0 da Cadeira 3D */}
        <div className="flex flex-col sm:flex-row justify-between items-center text-[11px] text-[#8E897F] gap-2 border-t border-[#F4F1EA]/10 pt-6">
          <p>© {new Date().getFullYear()} Barbearia Val · Poá / SP. Todos os direitos reservados.</p>
          <p>
            Cadeira 3D: &ldquo;Barber Chair&rdquo; por sweedboy69 (CC BY 4.0) · Atendimento com hora marcada
          </p>
        </div>
      </div>
    </footer>
  );
}
