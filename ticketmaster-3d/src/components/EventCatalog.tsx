import { useState } from 'react';
import { ArrowRight, Calendar, Compass, Eye, MapPin, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import type { EventItem } from '../types/ticketmaster';
import { VENUES, formatBRL, getMinSectorPrice } from '../data/events';
import { Card3D } from './Card3D';

interface EventCatalogProps {
  events: EventItem[];
  onOpenEvent: (eventId: string) => void;
  onOpenVenueMaquete: (venueId: string) => void;
  venuesSectionRef: React.RefObject<HTMLElement | null>;
}

export function EventCatalog({
  events,
  onOpenEvent,
  onOpenVenueMaquete,
  venuesSectionRef,
}: EventCatalogProps) {
  const [venueViewMode, setVenueViewMode] = useState<Record<string, 'exterior' | 'interior'>>({});
  const showcaseVenues = [
    VENUES.morumbis,
    VENUES.nubank,
    VENUES.mineirao,
    VENUES.nilton,
    VENUES.interlagos,
    VENUES.farmasi,
  ];

  return (
    <main className="tm-main">
      <div className="tm-section-head">
        <div>
          <span className="tm-section-eyebrow">Experiência Ticketmaster Brasil</span>
          <h2 className="tm-section-title">Shows, Festivais &amp; Grandes Arenas</h2>
        </div>
        <p className="tm-section-note">
          {events.length} evento{events.length !== 1 ? 's' : ''} com maquete interativa do estádio e vista do setor
        </p>
      </div>

      {events.length === 0 ? (
        <div
          style={{
            padding: '48px 24px',
            borderRadius: 18,
            border: '1px solid var(--border-subtle)',
            textAlign: 'center',
            color: 'var(--text-secondary)',
          }}
        >
          Nenhum evento encontrado com os filtros atuais. Limpe a busca para explorar todos os shows disponíveis.
        </div>
      ) : (
        <div className="events-grid">
          {events.map((ev) => {
            const venue = VENUES[ev.venueId];
            const minInteira = getMinSectorPrice(ev, 'inteira');
            const minMeia = getMinSectorPrice(ev, 'meia');
            const lowAvail = ev.dates.some((d) => d.availability === 'ultimos');

            return (
              <Card3D key={ev.id}>
                <div className="event-card-media">
                  <img src={ev.image} alt={ev.title} loading="lazy" />
                  <div className="event-card-badges">
                    <span className={`pill ${lowAvail ? 'pill-pink' : 'pill-dark'}`}>
                      {ev.badge}
                    </span>
                    <span className="pill pill-cyan">
                      <Compass size={11} /> {venue?.city}
                    </span>
                  </div>
                </div>

                <div className="event-card-body">
                  <h3 className="event-card-title">{ev.title}</h3>
                  <div className="event-card-meta">
                    <span>
                      <MapPin size={14} style={{ color: 'var(--tm-cyan)' }} />
                      {venue?.name} · {venue?.city}/{venue?.state}
                    </span>
                    <span>
                      <Calendar size={14} style={{ color: 'var(--tm-gold)' }} />
                      {ev.dates.length > 1
                        ? `${ev.dates.length} datas (${ev.dates[0].label} — ${ev.dates[ev.dates.length - 1].label})`
                        : `${ev.dates[0].label} · ${ev.dates[0].showTime}`}
                    </span>
                  </div>

                  <div className="event-card-footer">
                    <div className="event-price-label">
                      <small>Inteira a partir de {formatBRL(minInteira)}</small>
                      <strong>Meia {formatBRL(minMeia)}</strong>
                    </div>

                    <button
                      type="button"
                      className="event-open-btn"
                      onClick={() => onOpenEvent(ev.id)}
                    >
                      <span>Comprar ingressos</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </Card3D>
            );
          })}
        </div>
      )}

      {/* Estádios Panorâmicos 3D — MorumBIS & Nubank Parque */}
      <section ref={venuesSectionRef} className="venues-showcase">
        <div className="tm-section-head">
          <div>
            <span className="tm-section-eyebrow">Palcos Oficiais no Brasil</span>
            <h2 className="tm-section-title">Todos os Estádios &amp; Arenas</h2>
          </div>
          <p className="tm-section-note">
            Clique em &quot;Ver maquete&quot; para explorar a arquitetura real e ficha técnica de cada estádio
          </p>
        </div>

        <div className="venues-grid">
          {showcaseVenues.map((venue) => {
            const activeMode = venueViewMode[venue.id] ?? 'exterior';
            const imgSrc =
              activeMode === 'interior' && venue.interiorImage ? venue.interiorImage : venue.image;
            return (
              <div key={venue.id} className="venue-card">
                <img src={imgSrc} alt={`${venue.name} - ${activeMode}`} loading="lazy" />

                <div className="venue-view-toggle" role="group" aria-label={`Vista de ${venue.name}`}>
                  <button
                    type="button"
                    className={activeMode === 'exterior' ? 'is-active' : ''}
                    onClick={() =>
                      setVenueViewMode((prev) => ({ ...prev, [venue.id]: 'exterior' }))
                    }
                  >
                    Fachada
                  </button>
                  <button
                    type="button"
                    className={activeMode === 'interior' ? 'is-active' : ''}
                    onClick={() =>
                      setVenueViewMode((prev) => ({ ...prev, [venue.id]: 'interior' }))
                    }
                  >
                    Interior Show
                  </button>
                </div>

                <div className="venue-card-overlay">
                  <div>
                    <span
                      className="pill"
                      style={{
                        background: `${venue.accentColor}2E`,
                        border: `1px solid ${venue.accentColor}AA`,
                        color: '#fff',
                      }}
                    >
                      {venue.bowlStyle === 'oval' ? 'Estádio Aberto · Oval' : 'Arena Coberta · 360°'}
                    </span>
                    <h3>{venue.name}</h3>
                    <p>
                      {venue.address} · {venue.city}/{venue.state}
                      <br />
                      {venue.capacityLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="event-open-btn"
                    onClick={() => onOpenVenueMaquete(venue.id)}
                  >
                    <span>Ver maquete</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Diferenciais da Experiência */}
      <div className="features-ribbon">
        <div className="feature-tile">
          <Eye size={22} />
          <strong>Vista Real de Cada Setor</strong>
          <p>
            Antes de pagar, entre na maquete do estádio em dia de show, gire a câmera 360° e sinta a distância exata até o palco.
          </p>
        </div>
        <div className="feature-tile">
          <Ticket size={22} />
          <strong>Escolha Exata do Assento</strong>
          <p>
            Nos setores com cadeira, escolha fileira e número diretamente na arquibancada ou no mapa sincronizado.
          </p>
        </div>
        <div className="feature-tile">
          <Sparkles size={22} />
          <strong>Pista &amp; Pista Premium ao Vivo</strong>
          <p>
            Compare a visão em pé na grade da Pista Premium com o gramado da Pista e veja a lotação do lote em tempo real.
          </p>
        </div>
        <div className="feature-tile">
          <ShieldCheck size={22} />
          <strong>Preço Transparente &amp; Quentro</strong>
          <p>
            Ative o valor final com taxa de serviço inclusa e receba seu ingresso digital oficial na hora.
          </p>
        </div>
      </div>
    </main>
  );
}
