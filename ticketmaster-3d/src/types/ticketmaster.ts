export type EventCategory = 'Música' | 'Festivais' | 'Esportes' | 'Experiências';

export type TicketTierId = 'inteira' | 'meia' | 'solidario' | 'pcd' | 'idoso';

export type SectorKind = 'seated' | 'standing';

export type CameraMode = 'aerial' | 'sector-pov' | 'seat-selection' | 'seat-pov';

export type SeatStatus = 'available' | 'occupied' | 'pcd';

export type ArchitectureVariant =
  | 'morumbis'
  | 'nubank'
  | 'mineirao'
  | 'nilton'
  | 'interlagos'
  | 'farmasi';

export interface TicketTierDefinition {
  id: TicketTierId;
  label: string;
  shortLabel: string;
  multiplier: number;
  description: string;
  maxPerOrder?: number;
}

export interface SeatItem {
  id: string;
  sectorId: string;
  block: string;
  row: string;
  rowIndex: number;
  colIndex: number;
  number: number;
  status: SeatStatus;
  worldPos: [number, number, number];
  lookAt: [number, number, number];
  yawOffset: number;
}

export interface StandingAvailability {
  status: 'disponivel' | 'ultimos' | 'esgotado';
  batchLabel: string;
  remaining: number;
  capacity: number;
  perks: string[];
}

export interface CurvedSectorArc {
  startAngleDeg: number; // 0 = South facing stage, -90 = West, +90 = East, +-180 = North
  endAngleDeg: number;
  baseRadialOffset: number;
  rowRadialStep: number;
  baseY: number;
  rowStepY: number;
}

export interface SectorConfig {
  id: string;
  name: string;
  shortName: string;
  kind: SectorKind;
  color: string;
  gate: string;
  elevationMeters: number;
  distanceMeters: number;
  covered: boolean;
  description: string;
  basePriceInteira: number;
  soldOut?: boolean;
  standing?: StandingAvailability;
  rows?: number;
  cols?: number;
  blockPrefix?: string;
  curvedArc?: CurvedSectorArc;
  povPosition: [number, number, number];
  povTarget: [number, number, number];
  labelPosition: [number, number, number];
  seatFocusCamera: [number, number, number];
  seatFocusTarget: [number, number, number];
}

export interface VenueConfig {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  capacityLabel: string;
  bowlStyle: 'oval' | 'arena';
  architectureVariant: ArchitectureVariant;
  image: string;
  interiorImage?: string;
  accentColor: string;
}

export interface EventDateItem {
  id: string;
  label: string;
  weekday: string;
  doorsOpen: string;
  showTime: string;
  availability: 'venda_geral' | 'baixa' | 'ultimos';
}

export interface EventItem {
  id: string;
  title: string;
  subtitle: string;
  artist: string;
  category: EventCategory;
  dates: EventDateItem[];
  venueId: string;
  image: string;
  stagePrimaryColor: string;
  stageSecondaryColor: string;
  featured: boolean;
  badge: string;
  sectors: SectorConfig[];
}

export interface CartItem {
  id: string;
  eventId: string;
  eventTitle: string;
  eventImage: string;
  dateLabel: string;
  venueName: string;
  sectorId: string;
  sectorName: string;
  sectorKind: SectorKind;
  sectorColor: string;
  seatLabel?: string;
  seatId?: string;
  gate: string;
  tierId: TicketTierId;
  tierLabel: string;
  basePrice: number;
  fee: number;
  quantity: number;
}

export interface SectorPinCoord {
  sectorId: string;
  x: number;
  y: number;
  visible: boolean;
}
