import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { Maximize2, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import type { EventItem, SeatItem, SectorConfig } from '../types/ticketmaster';
import { getSectorRealView } from '../data/sectorViews';

interface SectorPhotoPanoramaProps {
  event: EventItem;
  sector: SectorConfig;
  focusedSeat: SeatItem | null;
  isSeatMode: boolean;
}

/**
 * Visualizador panorâmico realista do setor em dia de show.
 * Permite arrastar para explorar os lados, dar zoom (scroll ou botões + / -)
 * e ajusta enquadramento/zoom automaticamente conforme a fileira e coluna do assento selecionado.
 */
export function SectorPhotoPanorama({
  event,
  sector,
  focusedSeat,
  isSeatMode,
}: SectorPhotoPanoramaProps) {
  const view = getSectorRealView(event.venueId, sector.id);

  // Calcula leve ajuste de zoom e enquadramento lateral quando o usuário visualiza um assento específico
  const initialZoom = (() => {
    if (isSeatMode && focusedSeat && sector.rows) {
      const rowNorm = focusedSeat.rowIndex / Math.max(sector.rows - 1, 1); // 0 = frente, 1 = fundo
      return 1.46 - rowNorm * 0.24;
    }
    return 1.2;
  })();

  const initialPanX = (() => {
    if (isSeatMode && focusedSeat && sector.cols) {
      const colNorm = focusedSeat.colIndex / Math.max(sector.cols - 1, 1) - 0.5; // -0.5 a +0.5
      return -colNorm * 14;
    }
    return 0;
  })();

  const [pan, setPan] = useState({ x: initialPanX, y: 0 });
  const [zoom, setZoom] = useState(initialZoom);
  const draggingRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    setPan({ x: initialPanX, y: 0 });
    setZoom(initialZoom);
  }, [event.venueId, sector.id, focusedSeat?.id, isSeatMode, initialPanX, initialZoom]);

  const clampPan = (x: number, y: number, z: number) => {
    const maxOffset = Math.max(0, (z - 1) * 42);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, x)),
      y: Math.max(-maxOffset * 0.55, Math.min(maxOffset * 0.55, y)),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = ((e.clientX - draggingRef.current.startX) / window.innerWidth) * 100;
    const dy = ((e.clientY - draggingRef.current.startY) / window.innerHeight) * 100;
    setPan(clampPan(draggingRef.current.origX + dx, draggingRef.current.origY + dy, zoom));
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const nextZoom = Math.max(1.06, Math.min(2.2, zoom - e.deltaY * 0.0012));
    setZoom(nextZoom);
    setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
  };

  const stepZoom = (delta: number) => {
    const nextZoom = Math.max(1.06, Math.min(2.2, zoom + delta));
    setZoom(nextZoom);
    setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
  };

  const scaleX = view.mirrorX ? -zoom : zoom;

  return (
    <div
      className="sector-photo-pano"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      role="img"
      aria-label={view.caption}
    >
      <img
        key={`${view.image}-${view.mirrorX ? 'm' : 'n'}`}
        src={view.image}
        alt={view.caption}
        draggable={false}
        className="sector-photo-img"
        style={{
          transform: `translate3d(${pan.x}%, ${pan.y}%, 0) scale(${scaleX}, ${zoom})`,
        }}
      />

      {/* Sutil atmosfera luminosa sincronizada com o show */}
      <div
        className="sector-photo-glow"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${event.stagePrimaryColor}24, transparent 58%)`,
        }}
      />
      <div className="sector-photo-vignette" />

      {/* Etiqueta realista da simulação no canto superior direito */}
      <div className="pano-caption-badge">
        <Sparkles size={13} style={{ color: 'var(--tm-gold)' }} />
        <div>
          <strong>
            {isSeatMode && focusedSeat
              ? `Simulação · Fileira ${focusedSeat.row} · Assento ${focusedSeat.number}`
              : view.caption}
          </strong>
          <span>{view.distanceNote}</span>
        </div>
      </div>

      {/* Controles de zoom e reset da foto panorâmica */}
      <div
        className="pano-zoom-controls"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button type="button" aria-label="Aproximar vista" onClick={() => stepZoom(0.2)}>
          <Plus size={15} />
        </button>
        <button type="button" aria-label="Afastar vista" onClick={() => stepZoom(-0.2)}>
          <Minus size={15} />
        </button>
        <button
          type="button"
          aria-label="Restaurar enquadramento"
          onClick={() => {
            setPan({ x: initialPanX, y: 0 });
            setZoom(initialZoom);
          }}
        >
          <RotateCcw size={14} />
        </button>
        <span className="pano-zoom-readout">
          <Maximize2 size={11} /> {Math.round(zoom * 100)}%
        </span>
      </div>
    </div>
  );
}
