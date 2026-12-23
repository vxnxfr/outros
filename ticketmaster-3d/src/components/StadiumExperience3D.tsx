import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  DoorOpen,
  Eye,
  Grid3X3,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trash2,
  Umbrella,
  Users,
} from 'lucide-react';
import type {
  CameraMode,
  CartItem,
  EventItem,
  SeatItem,
  SectorConfig,
  SectorPinCoord,
  TicketTierId,
} from '../types/ticketmaster';
import {
  MAX_MEIA_PER_ORDER,
  MAX_TICKETS_PER_ORDER,
  TICKET_TIERS,
  VENUES,
  computeTierPricing,
  formatBRL,
  generateSeatsForSector,
  getTierDefinition,
} from '../data/events';
import { initStadiumScene3D, type StadiumSceneController } from '../three/stadiumScene';
import { SectorPhotoPanorama } from './SectorPhotoPanorama';

interface StadiumExperience3DProps {
  event: EventItem;
  onClose: () => void;
  onAddToCartAndCheckout: (items: CartItem[]) => void;
  onAddToCart: (items: CartItem[]) => void;
}

export function StadiumExperience3D({
  event,
  onClose,
  onAddToCartAndCheckout,
  onAddToCart,
}: StadiumExperience3DProps) {
  const venue = VENUES[event.venueId];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<StadiumSceneController | null>(null);

  const [selectedDateId, setSelectedDateId] = useState(event.dates[0]?.id ?? '');
  const [includeFees, setIncludeFees] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('aerial');
  const [showRealPhoto, setShowRealPhoto] = useState(false);
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [focusedSeatId, setFocusedSeatId] = useState<string | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SeatItem | null>(null);
  const [hoveredSectorId, setHoveredSectorId] = useState<string | null>(null);
  const [pins, setPins] = useState<SectorPinCoord[]>([]);

  // Seleção de assentos individuais: seatId -> tierId
  const [selectedSeats, setSelectedSeats] = useState<Record<string, TicketTierId>>({});
  // Seleção de pistas (sem assento marcado): sectorId -> { tierId -> qty }
  const [standingCounts, setStandingCounts] = useState<Record<string, Record<TicketTierId, number>>>({});
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const seatsBySector = useMemo(() => {
    const map: Record<string, SeatItem[]> = {};
    const style = venue?.bowlStyle ?? 'oval';
    event.sectors.forEach((sec) => {
      if (sec.kind === 'seated') {
        map[sec.id] = generateSeatsForSector(event.id, sec, style);
      }
    });
    return map;
  }, [event, venue]);

  const allSeatsMap = useMemo(() => {
    const map = new Map<string, SeatItem>();
    Object.values(seatsBySector).forEach((arr) => {
      arr.forEach((s) => map.set(s.id, s));
    });
    return map;
  }, [seatsBySector]);

  const activeDate = event.dates.find((d) => d.id === selectedDateId) ?? event.dates[0];
  const selectedSector = event.sectors.find((s) => s.id === selectedSectorId) ?? null;

  const selectedSeatIds = useMemo(() => Object.keys(selectedSeats), [selectedSeats]);

  // Tecla ESC: volta de um setor para "Todos os setores" (ou fecha para o catálogo na visão geral)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (selectedSectorId !== null) {
        setShowRealPhoto(false);
        setSelectedSectorId(null);
        setFocusedSeatId(null);
        setHoveredSeat(null);
        setCameraMode('aerial');
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSectorId, onClose]);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Inicializar motor 3D do estádio
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = initStadiumScene3D(
      canvas,
      event,
      seatsBySector,
      {
        cameraMode: 'aerial',
        selectedSectorId: null,
        focusedSeatId: null,
        selectedSeatIds: [],
        hoveredSeatId: null,
      },
      {
        onPinsUpdate: (nextPins) => setPins(nextPins),
        onSelectSector: (sectorId) => {
          const sec = event.sectors.find((s) => s.id === sectorId);
          setShowRealPhoto(false);
          setSelectedSectorId(sectorId);
          setFocusedSeatId(null);
          setCameraMode(sec?.kind === 'seated' ? 'seat-selection' : 'sector-pov');
        },
        onHoverSector: (sectorId) => setHoveredSectorId(sectorId),
        onSelectSeat: (seatId) => {
          toggleSeatSelectionRef.current(seatId);
        },
        onHoverSeat: (seat) => setHoveredSeat(seat),
      },
    );
    controllerRef.current = ctrl;
    return () => {
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [event, seatsBySector]);

  // Sincronizar estado React -> Three.js
  useEffect(() => {
    controllerRef.current?.updateState({
      cameraMode,
      selectedSectorId,
      focusedSeatId,
      selectedSeatIds,
      hoveredSeatId: hoveredSeat?.id ?? null,
    });
  }, [cameraMode, selectedSectorId, focusedSeatId, selectedSeatIds, hoveredSeat]);

  // Totais e limites de compra
  const totalTicketsSelected = useMemo(() => {
    let total = Object.keys(selectedSeats).length;
    Object.values(standingCounts).forEach((tiers) => {
      Object.values(tiers).forEach((qty) => {
        total += qty;
      });
    });
    return total;
  }, [selectedSeats, standingCounts]);

  const totalMeiaSelected = useMemo(() => {
    let count = 0;
    Object.values(selectedSeats).forEach((tid) => {
      if (tid === 'meia' || tid === 'pcd' || tid === 'idoso') count += 1;
    });
    Object.values(standingCounts).forEach((tiers) => {
      count += (tiers.meia ?? 0) + (tiers.pcd ?? 0) + (tiers.idoso ?? 0);
    });
    return count;
  }, [selectedSeats, standingCounts]);

  const toggleSeatSelection = (seatId: string) => {
    const seat = allSeatsMap.get(seatId);
    if (!seat || seat.status === 'occupied') return;
    setSelectedSeats((prev) => {
      if (prev[seatId]) {
        const next = { ...prev };
        delete next[seatId];
        if (focusedSeatId === seatId) setFocusedSeatId(null);
        return next;
      }
      if (totalTicketsSelected >= MAX_TICKETS_PER_ORDER) {
        showToast(`Limite máximo de ${MAX_TICKETS_PER_ORDER} ingressos por pedido.`);
        return prev;
      }
      return {
        ...prev,
        [seatId]: seat.status === 'pcd' ? 'pcd' : 'inteira',
      };
    });
  };

  const toggleSeatSelectionRef = useRef(toggleSeatSelection);
  toggleSeatSelectionRef.current = toggleSeatSelection;

  const updateSeatTier = (seatId: string, tierId: TicketTierId) => {
    const prevTier = selectedSeats[seatId];
    const isNextMeia = tierId === 'meia' || tierId === 'pcd' || tierId === 'idoso';
    const wasPrevMeia = prevTier === 'meia' || prevTier === 'pcd' || prevTier === 'idoso';
    if (isNextMeia && !wasPrevMeia && totalMeiaSelected >= MAX_MEIA_PER_ORDER) {
      showToast(`Limite de ${MAX_MEIA_PER_ORDER} ingressos com meia-entrada por CPF.`);
      return;
    }
    setSelectedSeats((prev) => ({ ...prev, [seatId]: tierId }));
  };

  const updateStandingQty = (sectorId: string, tierId: TicketTierId, delta: number) => {
    if (delta > 0 && totalTicketsSelected >= MAX_TICKETS_PER_ORDER) {
      showToast(`Limite máximo de ${MAX_TICKETS_PER_ORDER} ingressos por pedido.`);
      return;
    }
    const isMeia = tierId === 'meia' || tierId === 'pcd' || tierId === 'idoso';
    if (delta > 0 && isMeia && totalMeiaSelected >= MAX_MEIA_PER_ORDER) {
      showToast(`Limite de ${MAX_MEIA_PER_ORDER} meia-entradas por pedido.`);
      return;
    }
    setStandingCounts((prev) => {
      const sectorTiers = prev[sectorId] ?? { inteira: 0, solidario: 0, meia: 0, pcd: 0, idoso: 0 };
      const nextVal = Math.max(0, (sectorTiers[tierId] ?? 0) + delta);
      return {
        ...prev,
        [sectorId]: {
          ...sectorTiers,
          [tierId]: nextVal,
        },
      };
    });
  };

  const selectSector = (sector: SectorConfig) => {
    setShowRealPhoto(false);
    setSelectedSectorId(sector.id);
    setFocusedSeatId(null);
    // Setores com cadeira abrem direto na maquete dinâmica (assentos + palco ao vivo!)
    setCameraMode(sector.kind === 'seated' ? 'seat-selection' : 'sector-pov');
  };

  const previewSeatPov = (seatId: string) => {
    const seat = allSeatsMap.get(seatId);
    if (!seat) return;
    setShowRealPhoto(false);
    setSelectedSectorId(seat.sectorId);
    setFocusedSeatId(seatId);
    setCameraMode('seat-pov');
  };

  const buildCartItems = (): CartItem[] => {
    const items: CartItem[] = [];
    // Assentos individuais
    Object.entries(selectedSeats).forEach(([seatId, tierId]) => {
      const seat = allSeatsMap.get(seatId);
      const sec = seat ? event.sectors.find((s) => s.id === seat.sectorId) : undefined;
      if (!seat || !sec) return;
      const pricing = computeTierPricing(sec.basePriceInteira, tierId);
      items.push({
        id: `${event.id}-${activeDate.id}-${seat.id}-${tierId}`,
        eventId: event.id,
        eventTitle: event.title,
        eventImage: event.image,
        dateLabel: activeDate.label,
        venueName: venue?.name ?? '',
        sectorId: sec.id,
        sectorName: sec.name,
        sectorKind: 'seated',
        sectorColor: sec.color,
        seatId: seat.id,
        seatLabel: `Bloco ${seat.block} · Fileira ${seat.row} · Assento ${seat.number}`,
        gate: sec.gate,
        tierId,
        tierLabel: pricing.tier.label,
        basePrice: pricing.basePrice,
        fee: pricing.fee,
        quantity: 1,
      });
    });

    // Pista e Pista Premium (sem assento marcado)
    Object.entries(standingCounts).forEach(([sectorId, tierMap]) => {
      const sec = event.sectors.find((s) => s.id === sectorId);
      if (!sec) return;
      (Object.entries(tierMap) as [TicketTierId, number][]).forEach(([tierId, qty]) => {
        if (qty <= 0) return;
        const pricing = computeTierPricing(sec.basePriceInteira, tierId);
        items.push({
          id: `${event.id}-${activeDate.id}-${sec.id}-${tierId}`,
          eventId: event.id,
          eventTitle: event.title,
          eventImage: event.image,
          dateLabel: activeDate.label,
          venueName: venue?.name ?? '',
          sectorId: sec.id,
          sectorName: sec.name,
          sectorKind: 'standing',
          sectorColor: sec.color,
          gate: sec.gate,
          tierId,
          tierLabel: pricing.tier.label,
          basePrice: pricing.basePrice,
          fee: pricing.fee,
          quantity: qty,
        });
      });
    });

    return items;
  };

  const totals = useMemo(() => {
    const items = buildCartItems();
    const base = items.reduce((acc, it) => acc + it.basePrice * it.quantity, 0);
    const fee = items.reduce((acc, it) => acc + it.fee * it.quantity, 0);
    return { base, fee, grand: base + fee, count: items.reduce((a, b) => a + b.quantity, 0) };
  }, [selectedSeats, standingCounts, event, activeDate]);

  const formatSectorPrice = (baseInteira: number, tierId: TicketTierId = 'inteira') => {
    const p = computeTierPricing(baseInteira, tierId);
    return formatBRL(includeFees ? p.total : p.basePrice);
  };

  const standingSectors = event.sectors.filter((s) => s.kind === 'standing');
  const seatedSectors = event.sectors.filter((s) => s.kind === 'seated');

  const currentSectorSeats =
    selectedSector && selectedSector.kind === 'seated'
      ? seatsBySector[selectedSector.id] ?? []
      : [];

  const seatRowsGrouped = useMemo(() => {
    const groups: Record<string, SeatItem[]> = {};
    currentSectorSeats.forEach((s) => {
      if (!groups[s.row]) groups[s.row] = [];
      groups[s.row].push(s);
    });
    return Object.entries(groups);
  }, [currentSectorSeats]);

  const currentSectorSelectedSeats = useMemo(
    () =>
      Object.entries(selectedSeats)
        .map(([seatId, tierId]) => ({ seat: allSeatsMap.get(seatId), tierId }))
        .filter((x): x is { seat: SeatItem; tierId: TicketTierId } => Boolean(x.seat)),
    [selectedSeats, allSeatsMap],
  );

  const focusedSeat = focusedSeatId ? allSeatsMap.get(focusedSeatId) : null;
  const isPovMode = cameraMode === 'sector-pov' || cameraMode === 'seat-pov';

  return (
    <div className="stadium-workspace" role="dialog" aria-modal="true" aria-label={`Seleção de ingressos - ${event.title}`}>
      {/* Barra superior */}
      <div className="stadium-topbar">
        <div className="stadium-topbar-left">
          <button type="button" className="stadium-back-btn" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>Voltar</span>
            {!selectedSector && <kbd className="kbd-esc">ESC</kbd>}
          </button>
          <div className="stadium-event-heading">
            <strong>{event.title}</strong>
            <span>
              {venue?.name} · {venue?.city}/{venue?.state}
            </span>
          </div>
        </div>

        <div className="stadium-topbar-center">
          {event.dates.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`date-pill ${d.id === activeDate.id ? 'is-active' : ''}`}
              onClick={() => setSelectedDateId(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="stadium-topbar-right">
          <button
            type="button"
            className={`fee-toggle ${includeFees ? 'is-on' : ''}`}
            onClick={() => setIncludeFees((v) => !v)}
          >
            <ShieldCheck size={14} />
            <span>{includeFees ? 'Com taxa (20%)' : 'Sem taxa'}</span>
          </button>
        </div>
      </div>

      {/* Corpo split: Viewport 3D + Painel de Seleção */}
      <div className="stadium-body">
        <div className="stadium-viewport">
          <canvas ref={canvasRef} className="stadium-canvas" />

          {/* Foto real opcional (somente quando o usuário clicar em "Foto real") */}
          {selectedSector && showRealPhoto && (
            <SectorPhotoPanorama
              event={event}
              sector={selectedSector}
              focusedSeat={focusedSeat ?? null}
              isSeatMode={cameraMode === 'seat-pov'}
            />
          )}

          {/* Pins de setor clicáveis na maquete (ocultos apenas se a foto real estiver aberta) */}
          {!showRealPhoto && (
            <div className="sector-pin-layer">
              {pins.map((pin) => {
                if (!pin.visible) return null;
                const sec = event.sectors.find((s) => s.id === pin.sectorId);
                if (!sec) return null;
                const isActive = sec.id === selectedSectorId || sec.id === hoveredSectorId;
                const isCompact = cameraMode !== 'aerial';
                return (
                  <button
                    key={pin.sectorId}
                    type="button"
                    className={`sector-pin ${isActive ? 'is-active' : ''} ${isCompact ? 'is-compact' : ''}`}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    onClick={() => selectSector(sec)}
                  >
                    <span
                      className="sector-pin-dot"
                      style={{ background: sec.color, color: sec.color }}
                    />
                    <span>{sec.shortName}</span>
                    {!isCompact && (
                      <span className="sector-pin-price">{formatSectorPrice(sec.basePriceInteira, 'meia')}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Tooltip ao passar o mouse em um assento */}
          {hoveredSeat && cameraMode === 'seat-selection' && (
            <div className="seat-hover-tooltip">
              Bloco {hoveredSeat.block} · Fileira {hoveredSeat.row} · Assento {hoveredSeat.number} —{' '}
              {hoveredSeat.status === 'occupied'
                ? 'OCUPADO'
                : hoveredSeat.status === 'pcd'
                  ? 'PCD DISPONÍVEL'
                  : 'DISPONÍVEL (CLIQUE PARA SELECIONAR)'}
            </div>
          )}

          {/* HUD superior de telemetria e comparação Pista */}
          <div className="viewport-top-hud">
            {selectedSector ? (
              <div className="telemetry-card">
                <div className="telemetry-title">
                  <Eye size={14} />
                  <span>
                    {cameraMode === 'seat-pov' && focusedSeat
                      ? `Vista real do lugar · Fila ${focusedSeat.row} Nº ${focusedSeat.number}`
                      : cameraMode === 'sector-pov'
                        ? `Vista real do setor · ${selectedSector.name}`
                        : cameraMode === 'seat-selection'
                          ? `Escolha seu assento · ${selectedSector.name}`
                          : selectedSector.name}
                  </span>
                </div>
                <div className="telemetry-chips">
                  <span>
                    <Ruler size={12} /> {selectedSector.distanceMeters}m do palco
                  </span>
                  <span>
                    <MapPin size={12} /> Elev. {selectedSector.elevationMeters}m
                  </span>
                  <span>
                    <Umbrella size={12} /> {selectedSector.covered ? 'Setor coberto' : 'Área aberta'}
                  </span>
                  <span>
                    <DoorOpen size={12} /> {selectedSector.gate}
                  </span>
                </div>
              </div>
            ) : (
              <div className="telemetry-card">
                <div className="telemetry-title">
                  <Compass size={14} />
                  <span>Maquete do Estádio · Dia de Show</span>
                </div>
                <div className="telemetry-chips">
                  <span>Clique em qualquer setor para entrar e conferir a vista do palco</span>
                </div>
              </div>
            )}

            {/* Comparador rápido entre Pista Premium e Pista quando estiver na pista */}
            {selectedSector?.kind === 'standing' && (
              <div className="pista-compare-switch">
                {standingSectors.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={selectedSectorId === st.id ? 'is-active' : ''}
                    onClick={() => selectSector(st)}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Barra inferior de modos de câmera 3D */}
          <div className="viewport-bottom-bar">
            {showRealPhoto && (
              <div className="pov-hint">
                Foto simulada do setor · Arraste ou use + / − para zoom · Clique em &quot;Maquete&quot; para voltar
              </div>
            )}
            {!showRealPhoto && isPovMode && (
              <div className="pov-hint">
                Você está na maquete do show · Arraste para girar 360° e olhar o palco · ESC volta
              </div>
            )}
            {!showRealPhoto && cameraMode === 'seat-selection' && (
              <div className="pov-hint">
                Clique diretamente nas cadeiras da maquete para escolher seu assento · Arraste para olhar o palco
              </div>
            )}

            <div className="camera-mode-bar">
              <button
                type="button"
                className={`cam-btn ${!showRealPhoto && cameraMode === 'aerial' ? 'is-active' : ''}`}
                onClick={() => {
                  setShowRealPhoto(false);
                  setCameraMode('aerial');
                }}
              >
                <Compass size={14} />
                <span>Maquete do estádio</span>
              </button>

              {selectedSector?.kind === 'seated' && (
                <button
                  type="button"
                  className={`cam-btn ${!showRealPhoto && cameraMode === 'seat-selection' ? 'is-active' : ''}`}
                  onClick={() => {
                    setShowRealPhoto(false);
                    setCameraMode('seat-selection');
                  }}
                >
                  <Grid3X3 size={14} />
                  <span>Setor &amp; Assentos</span>
                </button>
              )}

              <button
                type="button"
                className={`cam-btn ${
                  !showRealPhoto && (cameraMode === 'sector-pov' || cameraMode === 'seat-pov') ? 'is-active' : ''
                }`}
                disabled={!selectedSector}
                onClick={() => {
                  setShowRealPhoto(false);
                  if (selectedSector?.kind === 'seated') {
                    const seatInThisSector =
                      focusedSeat && focusedSeat.sectorId === selectedSector.id
                        ? focusedSeat.id
                        : currentSectorSelectedSeats.find((x) => x.seat.sectorId === selectedSector.id)
                            ?.seat.id ?? null;
                    if (seatInThisSector) {
                      previewSeatPov(seatInThisSector);
                      return;
                    }
                  }
                  setCameraMode('sector-pov');
                }}
              >
                <Eye size={14} />
                <span>{selectedSector?.kind === 'seated' ? 'Vista do lugar' : 'Vista da pista'}</span>
              </button>

              {selectedSector && (
                <button
                  type="button"
                  className={`cam-btn ${showRealPhoto ? 'is-active' : ''}`}
                  onClick={() => setShowRealPhoto((v) => !v)}
                >
                  <Sparkles size={14} />
                  <span>Foto real</span>
                </button>
              )}

              <button
                type="button"
                className="cam-btn"
                title="Centralizar câmera"
                onClick={() => controllerRef.current?.resetView()}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {feedbackMsg && (
            <div
              style={{
                position: 'absolute',
                bottom: 92,
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '9px 16px',
                borderRadius: 999,
                background: 'rgba(239, 68, 68, 0.92)',
                color: '#fff',
                fontSize: '0.78rem',
                fontWeight: 700,
                zIndex: 12,
              }}
            >
              {feedbackMsg}
            </div>
          )}
        </div>

        {/* Painel Lateral de Seleção */}
        <aside className="stadium-sidebar">
          <div className="sidebar-scroll">
            {!selectedSector ? (
              <>
                <div>
                  <h3 className="sidebar-group-title">
                    <Users size={13} /> Pista (Em pé · Sem assento marcado)
                  </h3>
                  <div className="sector-list">
                    {standingSectors.map((sec) => {
                      const low = sec.standing?.status === 'ultimos';
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className="sector-card-btn"
                          onClick={() => selectSector(sec)}
                        >
                          <div className="sector-card-top">
                            <span className="sector-name-row">
                              <span className="sector-swatch" style={{ background: sec.color }} />
                              <span>{sec.name}</span>
                            </span>
                            <span className={`pill ${low ? 'pill-pink' : 'pill-emerald'}`}>
                              {low ? 'Últimos' : 'Disponível'}
                            </span>
                          </div>
                          <div className="sector-card-meta">
                            <span>{sec.standing?.batchLabel}</span>
                            <span className="sector-card-price">
                              {formatSectorPrice(sec.basePriceInteira, 'inteira')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="sidebar-group-title">
                    <Grid3X3 size={13} /> Arquibancadas, Cadeiras &amp; Camarotes
                  </h3>
                  <div className="sector-list">
                    {seatedSectors.map((sec) => {
                      const seats = seatsBySector[sec.id] ?? [];
                      const availCount = seats.filter((s) => s.status !== 'occupied').length;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className="sector-card-btn"
                          onClick={() => selectSector(sec)}
                        >
                          <div className="sector-card-top">
                            <span className="sector-name-row">
                              <span className="sector-swatch" style={{ background: sec.color }} />
                              <span>{sec.name}</span>
                            </span>
                            <span className="pill pill-cyan">{availCount} livres</span>
                          </div>
                          <div className="sector-card-meta">
                            <span>
                              {sec.distanceMeters}m do palco · {sec.covered ? 'Coberto' : 'Aberto'}
                            </span>
                            <span className="sector-card-price">
                              {formatSectorPrice(sec.basePriceInteira, 'inteira')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="sector-detail-header">
                  <button
                    type="button"
                    className="link-back-btn"
                    onClick={() => {
                      setShowRealPhoto(false);
                      setSelectedSectorId(null);
                      setFocusedSeatId(null);
                      setHoveredSeat(null);
                      setCameraMode('aerial');
                    }}
                  >
                    <ArrowLeft size={14} /> Todos os setores <kbd className="kbd-esc">ESC</kbd>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      className="sector-swatch"
                      style={{ background: selectedSector.color, height: 28 }}
                    />
                    <h2 className="sector-detail-title">{selectedSector.name}</h2>
                  </div>

                  {/* Troca rápida direta entre TODOS os setores sem precisar voltar */}
                  <div className="quick-sector-strip" aria-label="Trocar rapidamente de setor">
                    {event.sectors.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        className={`quick-sector-chip ${sec.id === selectedSector.id ? 'is-active' : ''}`}
                        onClick={() => selectSector(sec)}
                      >
                        <i style={{ background: sec.color }} />
                        <span>{sec.shortName}</span>
                      </button>
                    ))}
                  </div>

                  <p className="sector-detail-desc">{selectedSector.description}</p>
                </div>

                {/* Fluxo PISTA / PISTA PREMIUM (sem assento numerado) */}
                {selectedSector.kind === 'standing' && selectedSector.standing && (
                  <>
                    <div className="standing-box">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="pill pill-cyan">Em pé · Sem assento numerado</span>
                        <span
                          className={`pill ${selectedSector.standing.status === 'ultimos' ? 'pill-pink' : 'pill-emerald'}`}
                        >
                          {selectedSector.standing.status === 'ultimos' ? 'Últimos ingressos' : 'Disponível'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                        {selectedSector.standing.batchLabel}
                      </div>
                      <div className="standing-bar-track">
                        <div
                          className={`standing-bar-fill ${selectedSector.standing.status === 'ultimos' ? 'is-low' : ''}`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                ((selectedSector.standing.capacity - selectedSector.standing.remaining) /
                                  selectedSector.standing.capacity) *
                                  100,
                              ),
                            )}%`,
                          }}
                        />
                      </div>
                      <small className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                        Restam {selectedSector.standing.remaining} de {selectedSector.standing.capacity} ingressos neste lote
                      </small>

                      <ul className="perks-list">
                        {selectedSector.standing.perks.map((perk) => (
                          <li key={perk}>
                            <CheckCircle2 size={14} />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="sidebar-group-title">Selecione a quantidade</h3>
                      <div className="tier-list">
                        {TICKET_TIERS.map((tier) => {
                          const pricing = computeTierPricing(selectedSector.basePriceInteira, tier.id);
                          const qty = standingCounts[selectedSector.id]?.[tier.id] ?? 0;
                          const shownPrice = includeFees ? pricing.total : pricing.basePrice;
                          return (
                            <div key={tier.id} className="tier-row">
                              <div className="tier-info">
                                <strong>{tier.label}</strong>
                                <small>
                                  {formatBRL(shownPrice)}
                                  {!includeFees && ` + ${formatBRL(pricing.fee)} taxa`}
                                </small>
                                <p>{tier.description}</p>
                              </div>
                              <div className="stepper">
                                <button
                                  type="button"
                                  disabled={qty === 0}
                                  aria-label={`Remover ${tier.label}`}
                                  onClick={() => updateStandingQty(selectedSector.id, tier.id, -1)}
                                >
                                  <Minus size={14} />
                                </button>
                                <span>{qty}</span>
                                <button
                                  type="button"
                                  aria-label={`Adicionar ${tier.label}`}
                                  onClick={() => updateStandingQty(selectedSector.id, tier.id, 1)}
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {/* Fluxo SETOR COM ASSENTOS (escolha individual 3D + matriz sincronizada) */}
                {selectedSector.kind === 'seated' && (
                  <>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className={!showRealPhoto && cameraMode === 'seat-selection' ? 'btn-primary' : 'btn-ghost'}
                        style={{ flex: 1, padding: '10px 12px', fontSize: '0.78rem' }}
                        onClick={() => {
                          setShowRealPhoto(false);
                          setCameraMode('seat-selection');
                        }}
                      >
                        <Grid3X3 size={14} />
                        <span>Escolher assento</span>
                      </button>
                      <button
                        type="button"
                        className={!showRealPhoto && cameraMode === 'sector-pov' ? 'btn-primary' : 'btn-ghost'}
                        style={{ flex: 1, padding: '10px 12px', fontSize: '0.78rem' }}
                        onClick={() => {
                          setShowRealPhoto(false);
                          setCameraMode('sector-pov');
                        }}
                      >
                        <Eye size={14} />
                        <span>Vista do palco</span>
                      </button>
                    </div>

                    <div className="seat-matrix-card">
                      <div className="stage-arc-indicator">▲ DIREÇÃO DO PALCO ▲</div>
                      <div className="seat-matrix-scroll">
                        {seatRowsGrouped.map(([rowLetter, seats]) => (
                          <div key={rowLetter} className="seat-row">
                            <span className="seat-row-label">{rowLetter}</span>
                            {seats.map((seat) => {
                              const isSel = Boolean(selectedSeats[seat.id]);
                              return (
                                <button
                                  key={seat.id}
                                  type="button"
                                  disabled={seat.status === 'occupied'}
                                  className={`seat-dot ${
                                    isSel
                                      ? 'is-selected'
                                      : seat.status === 'occupied'
                                        ? 'is-occupied'
                                        : seat.status === 'pcd'
                                          ? 'is-pcd'
                                          : ''
                                  }`}
                                  style={{ background: selectedSector.color }}
                                  title={`Fila ${seat.row} · Assento ${seat.number} (${
                                    seat.status === 'occupied'
                                      ? 'Ocupado'
                                      : seat.status === 'pcd'
                                        ? 'PCD'
                                        : 'Disponível'
                                  })`}
                                  onClick={() => toggleSeatSelection(seat.id)}
                                  onMouseEnter={() => setHoveredSeat(seat)}
                                  onMouseLeave={() => setHoveredSeat(null)}
                                >
                                  {seat.number}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                      <div className="seat-legend">
                        <span>
                          <i style={{ background: selectedSector.color }} /> Livre
                        </span>
                        <span>
                          <i style={{ background: '#F5B731' }} /> Selecionado
                        </span>
                        <span>
                          <i style={{ background: '#A855F7' }} /> PCD
                        </span>
                        <span>
                          <i style={{ background: '#1F2937' }} /> Ocupado
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* Assentos selecionados (de qualquer setor) */}
                {currentSectorSelectedSeats.length > 0 && (
                  <div>
                    <h3 className="sidebar-group-title">
                      Seus assentos selecionados ({currentSectorSelectedSeats.length})
                    </h3>
                    <div className="sector-list">
                      {currentSectorSelectedSeats.map(({ seat, tierId }) => {
                        const sec = event.sectors.find((s) => s.id === seat.sectorId);
                        if (!sec) return null;
                        const pricing = computeTierPricing(sec.basePriceInteira, tierId);
                        return (
                          <div key={seat.id} className="selected-seat-item">
                            <div className="selected-seat-top">
                              <strong>
                                {sec.shortName} · Fila {seat.row} · Nº {seat.number}
                              </strong>
                              <div className="selected-seat-actions">
                                <button
                                  type="button"
                                  className="mini-btn"
                                  onClick={() => previewSeatPov(seat.id)}
                                >
                                  <Eye size={12} /> Ver vista
                                </button>
                                <button
                                  type="button"
                                  className="mini-btn"
                                  aria-label="Remover assento"
                                  onClick={() => toggleSeatSelection(seat.id)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                            <select
                              className="seat-tier-select"
                              value={tierId}
                              onChange={(e) => updateSeatTier(seat.id, e.target.value as TicketTierId)}
                            >
                              {TICKET_TIERS.map((t) => {
                                const p = computeTierPricing(sec.basePriceInteira, t.id);
                                return (
                                  <option key={t.id} value={t.id}>
                                    {t.shortLabel} — {formatBRL(includeFees ? p.total : p.basePrice)}
                                  </option>
                                );
                              })}
                            </select>
                            <small className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                              {getTierDefinition(tierId).shortLabel}: {formatBRL(pricing.basePrice)} +{' '}
                              {formatBRL(pricing.fee)} taxa
                            </small>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Rodapé fixo com resumo e CTA */}
          <div className="sidebar-footer">
            <div className="sidebar-total-row">
              <span>
                {totals.count} ingresso{totals.count !== 1 ? 's' : ''} ·{' '}
                {includeFees ? 'taxas inclusas' : `+ ${formatBRL(totals.fee)} taxas`}
              </span>
              <strong>{formatBRL(includeFees ? totals.grand : totals.base)}</strong>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-ghost"
                disabled={totals.count === 0}
                style={{ padding: '12px 14px', fontSize: '0.82rem' }}
                onClick={() => {
                  const items = buildCartItems();
                  if (items.length > 0) {
                    onAddToCart(items);
                    showToast('Adicionado ao carrinho!');
                  }
                }}
              >
                Salvar
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={totals.count === 0}
                style={{ flex: 1, padding: '12px 18px' }}
                onClick={() => {
                  const items = buildCartItems();
                  if (items.length > 0) onAddToCartAndCheckout(items);
                }}
              >
                <span>Ir para o Checkout</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
