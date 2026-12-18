'use client';

import React, { useState } from 'react';
import { ChevronRight, MessageCircle, X } from 'lucide-react';
import { BARBEIROS_CONTATO } from '@/lib/constants';

export default function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-72 bg-[#12100E] border border-[#C29B61]/35 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.8)] p-4 text-[#F4F1EA]">
          <div className="flex items-center justify-between pb-3 border-b border-[#F4F1EA]/12">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="val-mono text-[11px] text-[#F4F1EA]">Falar no WhatsApp</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#8E897F] hover:text-[#F4F1EA] p-1 rounded-full"
              aria-label="Fechar WhatsApp"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#C7C2B8] my-3">
            Escolha com qual barbeiro deseja conversar:
          </p>

          <div className="space-y-2">
            <a
              href={`https://wa.me/${BARBEIROS_CONTATO.VAL.whatsapp}?text=Ol%C3%A1%20Val,%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20Barbearia!`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-2xl bg-[#1A1714] hover:bg-[#EFECE6] border border-[#F4F1EA]/12 transition-colors group"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#F4F1EA] group-hover:text-[#11100E]">
                  Val · Mestre Barbeiro
                </p>
                <p className="val-mono text-[10px] text-[#8E897F] group-hover:text-[#5C574F]">
                  {BARBEIROS_CONTATO.VAL.whatsappDisplay}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C29B61] group-hover:text-[#11100E]" />
            </a>

            <a
              href={`https://wa.me/${BARBEIROS_CONTATO.HEITOR.whatsapp}?text=Ol%C3%A1%20Heitor,%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20Barbearia!`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-2xl bg-[#1A1714] hover:bg-[#EFECE6] border border-[#F4F1EA]/12 transition-colors group"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#F4F1EA] group-hover:text-[#11100E]">
                  Heitor · Barbeiro & Colorista
                </p>
                <p className="val-mono text-[10px] text-[#8E897F] group-hover:text-[#5C574F]">
                  {BARBEIROS_CONTATO.HEITOR.whatsappDisplay}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C29B61] group-hover:text-[#11100E]" />
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-[#12100E] hover:bg-[#1A1714] border-2 border-[#C29B61]/70 text-[#25D366] shadow-[0_12px_35px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-all focus:outline-none"
        aria-label="Abrir conversa no WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
}
