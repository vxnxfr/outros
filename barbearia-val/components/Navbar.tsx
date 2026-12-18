'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import ValCrestSvg from './ValCrestSvg';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [temaClaro, setTemaClaro] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [noTopo, setNoTopo] = useState(true);
  const ultimoYRef = useRef(0);

  useEffect(() => {
    const atualizarNavbar = () => {
      const y = window.scrollY || 0;
      setNoTopo(y < 40);

      if (y > 180 && y > ultimoYRef.current + 6 && !menuOpen) {
        setOculta(true);
      } else if (y < ultimoYRef.current - 6 || y < 180) {
        setOculta(false);
      }
      ultimoYRef.current = y;

      const secoesClaras = document.querySelectorAll<HTMLElement>('[data-nav-theme="clara"]');
      let sobreClara = false;
      secoesClaras.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 48 && rect.bottom >= 48) {
          sobreClara = true;
        }
      });
      setTemaClaro(sobreClara);
    };

    atualizarNavbar();
    window.addEventListener('scroll', atualizarNavbar, { passive: true });
    window.addEventListener('resize', atualizarNavbar, { passive: true });
    return () => {
      window.removeEventListener('scroll', atualizarNavbar);
      window.removeEventListener('resize', atualizarNavbar);
    };
  }, [menuOpen]);

  const navBgClass = noTopo
    ? 'bg-transparent border-transparent'
    : temaClaro
    ? 'bg-[#EFECE6]/92 backdrop-blur-md border-[#11100E]/12 text-[#11100E]'
    : 'bg-[#090807]/88 backdrop-blur-md border-[#F4F1EA]/12 text-[#F4F1EA]';

  const linkClass = temaClaro
    ? 'text-[#5C574F] hover:text-[#11100E]'
    : 'text-[#C7C2B8] hover:text-[#F4F1EA]';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 border-b transition-all duration-300 ${navBgClass} ${
        oculta ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Identidade Barbearia Val */}
        <Link href="/" className="flex items-center gap-3 group min-w-0">
          <ValCrestSvg
            className={`w-9 h-9 flex-shrink-0 transition-transform duration-300 group-hover:scale-105 ${
              temaClaro ? 'text-[#11100E]' : 'text-[#F4F1EA]'
            }`}
          />
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight whitespace-nowrap">
              Barbearia <span className="italic font-normal">Val</span>
            </span>
            <span className="val-mono block text-[10px] text-[#C29B61]">
              Poá · SP · Est. Anos 50
            </span>
          </div>
        </Link>

        {/* Navegação Desktop na ordem exata da narrativa */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          <Link href="/#sobre" className={`val-mono text-[11px] transition-colors ${linkClass}`}>
            A Essência
          </Link>
          <Link href="/#galeria" className={`val-mono text-[11px] transition-colors ${linkClass}`}>
            A Casa
          </Link>
          <Link href="/#barbeiros" className={`val-mono text-[11px] transition-colors ${linkClass}`}>
            Bancadas
          </Link>
          <Link href="/#servicos" className={`val-mono text-[11px] transition-colors ${linkClass}`}>
            Serviços
          </Link>
          <Link href="/#contato" className={`val-mono text-[11px] transition-colors ${linkClass}`}>
            Localização
          </Link>
        </nav>

        {/* CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/agendamento"
            className={`hidden sm:inline-flex val-btn val-btn--pequeno ${
              temaClaro ? 'val-btn--escuro' : 'val-btn--claro'
            }`}
          >
            <span className="val-btn__txt" data-txt="Marcar Horário">
              <span>Marcar Horário</span>
            </span>
            <span className="val-btn__seta" aria-hidden="true">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`lg:hidden p-2.5 rounded-full border transition-colors ${
              temaClaro
                ? 'border-[#11100E]/20 text-[#11100E] hover:bg-[#11100E]/5'
                : 'border-[#F4F1EA]/20 text-[#F4F1EA] hover:bg-[#F4F1EA]/10'
            }`}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {menuOpen && (
        <div
          className={`lg:hidden border-t px-6 py-6 space-y-4 ${
            temaClaro
              ? 'bg-[#EFECE6] border-[#11100E]/15 text-[#11100E]'
              : 'bg-[#090807]/98 border-[#F4F1EA]/15 text-[#F4F1EA]'
          }`}
        >
          <div className="grid grid-cols-2 gap-3">
            <Link href="/#sobre" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
              A Essência Anos 50
            </Link>
            <Link href="/#galeria" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
              A Casa por Dentro
            </Link>
            <Link href="/#barbeiros" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
              Val & Heitor
            </Link>
            <Link href="/#servicos" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
              Tabela de Serviços
            </Link>
            <Link href="/#contato" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
              Endereço & Dúvidas
            </Link>
            <Link href="/#agendar" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium text-[#C29B61]">
              Reservar Cadeira
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/agendamento"
              onClick={() => setMenuOpen(false)}
              className={`w-full val-btn ${temaClaro ? 'val-btn--escuro' : 'val-btn--claro'}`}
            >
              <span>Marcar Meu Horário</span>
              <span className="val-btn__seta" aria-hidden="true">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
