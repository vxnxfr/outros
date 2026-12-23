import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Eye, MapPin, Ticket } from 'lucide-react';
import type { EventItem } from '../types/ticketmaster';
import { VENUES, formatBRL, getMinSectorPrice } from '../data/events';
import { initHeroAtmosphere, type HeroAtmosphereController } from '../three/heroAtmosphere';

interface ConcertHeroProps {
  events: EventItem[];
  onOpenEvent: (eventId: string) => void;
}

const AUTO_ADVANCE_MS = 7500;

export function ConcertHero({ events, onOpenEvent }: ConcertHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atmoRef = useRef<HeroAtmosphereController | null>(null);

  const current = events[activeIndex] ?? events[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !events[0]) return;
    const ctrl = initHeroAtmosphere(
      canvas,
      events[0].stagePrimaryColor,
      events[0].stageSecondaryColor,
    );
    atmoRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      atmoRef.current = null;
    };
  }, [events]);

  useEffect(() => {
    if (!current) return;
    atmoRef.current?.setColors(current.stagePrimaryColor, current.stageSecondaryColor);
  }, [current]);

  useEffect(() => {
    if (events.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % events.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [events.length, activeIndex]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + events.length) % events.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % events.length);

  if (!current) return null;
  const venue = VENUES[current.venueId];
  const minMeia = getMinSectorPrice(current, 'meia');
  const minInteira = getMinSectorPrice(current, 'inteira');

  return (
    <section className="concert-hero" aria-label="Shows em destaque">
      {/* Fotografias em tela cheia com transição suave */}
      <div className="concert-hero-media">
        {events.map((ev, idx) => (
          <img
            key={ev.id}
            src={ev.image}
            alt={ev.title}
            className={`concert-hero-img ${idx === activeIndex ? 'is-active' : ''}`}
          />
        ))}
        <canvas ref={canvasRef} className="concert-hero-atmo" aria-hidden="true" />
        <div className="concert-hero-scrim" />
      </div>

      {/* Conteúdo editorial alinhado à esquerda */}
      <div className="concert-hero-content">
        <div className="concert-hero-main">
          <div className="concert-hero-copy">
            <div className="concert-hero-badges">
              <span className="pill pill-gold">{current.badge}</span>
              <span className="pill pill-dark">{current.category}</span>
            </div>

            <h1 className="concert-hero-title">{current.title}</h1>
            <p className="concert-hero-subtitle">{current.subtitle}</p>

            <div className="concert-hero-meta">
              <span>
                <MapPin size={15} style={{ color: 'var(--tm-cyan)' }} />
                {venue?.name} — {venue?.city}/{venue?.state}
              </span>
              <span>
                <Calendar size={15} style={{ color: 'var(--tm-gold)' }} />
                {current.dates.length > 1
                  ? `${current.dates[0].label} (+${current.dates.length - 1} datas)`
                  : `${current.dates[0]?.label} · ${current.dates[0]?.showTime}`}
              </span>
            </div>

            <div className="concert-hero-pricing">
              <span className="mono" style={{ color: '#6ee7b7', fontSize: '0.92rem', fontWeight: 700 }}>
                Meia a partir de {formatBRL(minMeia)}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                Inteira a partir de {formatBRL(minInteira)}
              </span>
            </div>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenEvent(current.id)}
              >
                <Ticket size={18} />
                <span>Escolher ingressos</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onOpenEvent(current.id)}
              >
                <Eye size={16} />
                <span>Ver setores do estádio</span>
              </button>
            </div>
          </div>

          <div className="concert-hero-arrows">
            <button
              type="button"
              className="hero-arrow-btn"
              aria-label="Show anterior"
              onClick={goPrev}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              className="hero-arrow-btn"
              aria-label="Próximo show"
              onClick={goNext}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        {/* Faixa de seleção direta dos shows em destaque */}
        <div className="concert-hero-strip" role="tablist" aria-label="Selecionar show em destaque">
          {events.map((ev, idx) => {
            const evVenue = VENUES[ev.venueId];
            const isActive = idx === activeIndex;
            return (
              <button
                key={ev.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`hero-thumb-card ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <img src={ev.image} alt="" aria-hidden="true" />
                <div className="hero-thumb-info">
                  <strong>{ev.artist}</strong>
                  <span>
                    {evVenue?.city} · {ev.dates[0]?.label.replace(' 2027', '')}
                  </span>
                </div>
                {isActive && (
                  <span
                    className="hero-thumb-progress"
                    style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
