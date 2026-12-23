import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { EVENTS, VENUES } from '../data/events';
import { VENUE_SPECS } from '../data/venueSpecs';
import { initVenueMaqueteScene, type VenueMaqueteController } from '../three/venueMaqueteScene';

interface VenueMaqueteModalProps {
  venueId: string;
  onClose: () => void;
  onOpenEvent: (eventId: string) => void;
}

export function VenueMaqueteModal({ venueId, onClose, onOpenEvent }: VenueMaqueteModalProps) {
  const venue = VENUES[venueId];
  const spec = VENUE_SPECS[venueId];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctrlRef = useRef<VenueMaqueteController | null>(null);

  const [lighting, setLighting] = useState<'day' | 'night'>('day');
  const [cutaway, setCutaway] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [pins, setPins] = useState<{ id: string; x: number; y: number; visible: boolean }[]>([]);

  const venueEvents = useMemo(
    () => EVENTS.filter((ev) => ev.venueId === venueId),
    [venueId],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !venue || !spec) return;
    const ctrl = initVenueMaqueteScene(canvas, venue.architectureVariant, spec.hotspots, {
      onPinsUpdate: setPins,
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      ctrlRef.current = null;
    };
  }, [venue, spec]);

  if (!venue || !spec) return null;

  const activeHotspot = spec.hotspots.find((h) => h.id === activeHotspotId) ?? null;

  const toggleLighting = () => {
    const next = lighting === 'day' ? 'night' : 'day';
    setLighting(next);
    ctrlRef.current?.setLightingMode(next);
  };

  const toggleCutaway = () => {
    const next = !cutaway;
    setCutaway(next);
    ctrlRef.current?.setCutaway(next);
  };

  const toggleRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    ctrlRef.current?.setAutoRotate(next);
  };

  const handleSelectHotspot = (hotspotId: string) => {
    const h = spec.hotspots.find((x) => x.id === hotspotId);
    if (!h) return;
    setActiveHotspotId(h.id);
    setAutoRotate(false);
    ctrlRef.current?.focusHotspot(h);
  };

  return (
    <div className="stadium-workspace" role="dialog" aria-modal="true" aria-label={`Maquete real - ${venue.name}`}>
      <div className="stadium-topbar">
        <div className="stadium-topbar-left">
          <button type="button" className="stadium-back-btn" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>Voltar</span>
            <kbd className="kbd-esc">ESC</kbd>
          </button>
          <div className="stadium-event-heading">
            <strong>{venue.name}</strong>
            <span>
              Maquete arquitetônica oficial · {venue.city}/{venue.state}
            </span>
          </div>
        </div>
        <div className="stadium-topbar-right">
          <span className="pill pill-cyan">Maquete Real</span>
        </div>
      </div>

      <div className="stadium-body">
        <div className="stadium-viewport">
          <canvas ref={canvasRef} className="stadium-canvas" />

          {/* Hotspots arquitetônicos projetados */}
          <div className="sector-pin-layer">
            {pins.map((pin) => {
              if (!pin.visible) return null;
              const h = spec.hotspots.find((x) => x.id === pin.id);
              if (!h) return null;
              const isActive = h.id === activeHotspotId;
              return (
                <button
                  key={h.id}
                  type="button"
                  className={`hotspot-pin ${isActive ? 'is-active' : ''}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  onClick={() => handleSelectHotspot(h.id)}
                >
                  <span>{h.number}</span>
                  <strong>{h.title}</strong>
                </button>
              );
            })}
          </div>

          {activeHotspot && (
            <div className="hotspot-callout">
              <div className="hotspot-callout-head">
                <span className="hotspot-num">{activeHotspot.number}</span>
                <strong>{activeHotspot.title}</strong>
              </div>
              <p>{activeHotspot.description}</p>
            </div>
          )}

          {/* Barra inferior de controles da maquete */}
          <div className="viewport-bottom-bar">
            <div className="pov-hint">
              Arraste para girar 360° a maquete · Scroll para aproximar · Clique nos números para explorar
            </div>
            <div className="camera-mode-bar">
              <button
                type="button"
                className={`cam-btn ${lighting === 'day' ? 'is-active' : ''}`}
                onClick={toggleLighting}
              >
                {lighting === 'day' ? <Sun size={14} /> : <Moon size={14} />}
                <span>{lighting === 'day' ? 'Luz de dia' : 'Luz noturna'}</span>
              </button>

              {spec.hasCutaway && (
                <button
                  type="button"
                  className={`cam-btn ${cutaway ? 'is-active' : ''}`}
                  onClick={toggleCutaway}
                >
                  <Layers size={14} />
                  <span>{cutaway ? 'Fechar teto' : 'Corte aberto'}</span>
                </button>
              )}

              <button type="button" className="cam-btn" onClick={toggleRotate}>
                {autoRotate ? <Pause size={14} /> : <Play size={14} />}
                <span>{autoRotate ? 'Pausar giro' : 'Girar'}</span>
              </button>

              <button
                type="button"
                className="cam-btn"
                title="Resetar câmera"
                onClick={() => {
                  setActiveHotspotId(null);
                  setAutoRotate(true);
                  ctrlRef.current?.resetCamera();
                }}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Painel lateral: Ficha Técnica Arquitetônica Real */}
        <aside className="stadium-sidebar">
          <div className="sidebar-scroll">
            <div>
              <span className="tm-section-eyebrow">Ficha Técnica Real</span>
              <h2 className="sector-detail-title" style={{ marginTop: 4 }}>
                {spec.officialName}
              </h2>
              <p className="sector-detail-desc" style={{ marginTop: 8 }}>
                {spec.summary}
              </p>
            </div>

            {/* Miniaturas reais geradas no Google Flow */}
            <div className="maquete-photo-pair">
              <img src={venue.image} alt={`${venue.name} fachada`} />
              {venue.interiorImage && <img src={venue.interiorImage} alt={`${venue.name} interior`} />}
            </div>

            <div className="spec-grid">
              <div className="spec-item">
                <small>Arquiteto / Projeto</small>
                <strong>{spec.architect}</strong>
              </div>
              <div className="spec-item">
                <small>Inauguração</small>
                <strong>{spec.opened}</strong>
              </div>
              <div className="spec-item">
                <small>Dimensões</small>
                <strong>{spec.areaOrDimensions}</strong>
              </div>
              <div className="spec-item">
                <small>Cobertura</small>
                <strong>{spec.roof}</strong>
              </div>
              <div className="spec-item">
                <small>Capacidade</small>
                <strong>{spec.capacity}</strong>
              </div>
            </div>

            <div>
              <h3 className="sidebar-group-title">Destaques arquitetônicos</h3>
              <div className="sector-list">
                {spec.hotspots.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`sector-card-btn ${activeHotspotId === h.id ? 'is-active' : ''}`}
                    onClick={() => handleSelectHotspot(h.id)}
                  >
                    <div className="sector-card-top">
                      <span className="sector-name-row">
                        <span className="hotspot-num">{h.number}</span>
                        <span>{h.title}</span>
                      </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                      {h.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {venueEvents.length > 0 && (
              <div>
                <h3 className="sidebar-group-title">Próximos shows neste palco</h3>
                <div className="sector-list">
                  {venueEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      className="sector-card-btn"
                      onClick={() => {
                        onClose();
                        onOpenEvent(ev.id);
                      }}
                    >
                      <div className="sector-card-top">
                        <strong style={{ fontSize: '0.88rem' }}>{ev.title}</strong>
                        <ArrowRight size={14} style={{ color: 'var(--tm-cyan)', flexShrink: 0 }} />
                      </div>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {ev.dates[0]?.label} · Ver ingressos
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
