import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Compass, MapPin } from 'lucide-react';
import type { EventItem } from '../types/ticketmaster';
import { VENUES, formatBRL, getMinSectorPrice } from '../data/events';
import { initHeroGallery3D, type HeroGalleryController } from '../three/heroGalleryScene';

interface HeroCarousel3DProps {
  events: EventItem[];
  onOpenEvent: (eventId: string) => void;
}

export function HeroCarousel3D({ events, onOpenEvent }: HeroCarousel3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<HeroGalleryController | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = initHeroGallery3D(canvas, events, {
      onActiveChange: (idx) => setActiveIndex(idx),
      onOpenEvent,
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [events, onOpenEvent]);

  const current = events[activeIndex] ?? events[0];
  const venue = current ? VENUES[current.venueId] : undefined;
  const minPrice = current ? getMinSectorPrice(current, 'meia') : 0;

  return (
    <section className="hero-3d-section" aria-label="Destaques em 3D">
      <canvas ref={canvasRef} className="hero-3d-canvas" />

      <div className="hero-3d-overlay">
        <div className="hero-top-pill">
          <span className="hero-pulse-dot" />
          <span>Arraste a galeria 3D · Visão panorâmica 360° do estádio</span>
        </div>

        {current && (
          <div className="hero-bottom-hud">
            <div className="hero-event-copy">
              <span className="hero-event-badge">{current.badge}</span>
              <h1 className="hero-event-title">{current.title}</h1>
              <div className="hero-event-meta">
                <span>
                  <MapPin size={15} />
                  {venue?.name} — {venue?.city}/{venue?.state}
                </span>
                <span>
                  <Calendar size={15} />
                  {current.dates[0]?.label}
                </span>
                <span className="mono" style={{ color: '#6ee7b7' }}>
                  Meia a partir de {formatBRL(minPrice)}
                </span>
              </div>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onOpenEvent(current.id)}
                >
                  <Compass size={18} />
                  <span>Entrar no Estádio 3D</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onOpenEvent(current.id)}
                >
                  <span>Escolher Assento / Pista</span>
                </button>
              </div>
            </div>

            <div className="hero-controls">
              <button
                type="button"
                className="hero-arrow-btn"
                aria-label="Show anterior"
                onClick={() => controllerRef.current?.prev()}
              >
                <ChevronLeft size={18} />
              </button>

              <div className="hero-dots">
                {events.map((ev, idx) => (
                  <button
                    key={ev.id}
                    type="button"
                    className={`hero-dot ${idx === activeIndex ? 'is-active' : ''}`}
                    aria-label={`Ir para ${ev.title}`}
                    onClick={() => controllerRef.current?.goToIndex(idx)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="hero-arrow-btn"
                aria-label="Próximo show"
                onClick={() => controllerRef.current?.next()}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
