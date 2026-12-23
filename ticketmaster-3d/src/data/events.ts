import type {
  CurvedSectorArc,
  EventItem,
  SeatItem,
  SectorConfig,
  TicketTierDefinition,
  TicketTierId,
  VenueConfig,
} from '../types/ticketmaster';
import { degToRad, getInwardYaw, getStadiumPoint, type BowlStyle } from './stadiumGeometry';

export const SERVICE_FEE_RATE = 0.2;
export const MAX_TICKETS_PER_ORDER = 6;
export const MAX_MEIA_PER_ORDER = 2;

export const TICKET_TIERS: TicketTierDefinition[] = [
  {
    id: 'inteira',
    label: 'Inteira',
    shortLabel: 'Inteira',
    multiplier: 1.0,
    description: 'Valor integral sem necessidade de comprovação de benefício.',
  },
  {
    id: 'solidario',
    label: 'Ingresso Solidário (45% OFF)',
    shortLabel: 'Solidário',
    multiplier: 0.55,
    description: 'Desconto social mediante doação de 1 kg de alimento não perecível no portão de acesso.',
  },
  {
    id: 'meia',
    label: 'Meia-Entrada (50% OFF)',
    shortLabel: 'Meia 50%',
    multiplier: 0.5,
    description: 'Estudantes, jovens de baixa renda (ID Jovem) e professores da rede pública com comprovante.',
    maxPerOrder: MAX_MEIA_PER_ORDER,
  },
  {
    id: 'pcd',
    label: 'Meia-Entrada PCD (50% OFF)',
    shortLabel: 'PCD 50%',
    multiplier: 0.5,
    description: 'Pessoas com deficiência e acompanhante (quando aplicável) com laudo ou carteira oficial.',
    maxPerOrder: MAX_MEIA_PER_ORDER,
  },
  {
    id: 'idoso',
    label: 'Estatuto do Idoso (50% OFF)',
    shortLabel: 'Idoso 50%',
    multiplier: 0.5,
    description: 'Pessoas com 60 anos ou mais mediante apresentação de documento oficial com foto.',
    maxPerOrder: MAX_MEIA_PER_ORDER,
  },
];

export function getTierDefinition(tierId: TicketTierId): TicketTierDefinition {
  return TICKET_TIERS.find((t) => t.id === tierId) ?? TICKET_TIERS[0];
}

export function computeTierPricing(basePriceInteira: number, tierId: TicketTierId) {
  const tier = getTierDefinition(tierId);
  const basePrice = Math.round(basePriceInteira * tier.multiplier * 100) / 100;
  const fee = Math.round(basePrice * SERVICE_FEE_RATE * 100) / 100;
  const total = Math.round((basePrice + fee) * 100) / 100;
  return { basePrice, fee, total, tier };
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
}

export const VENUES: Record<string, VenueConfig> = {
  morumbis: {
    id: 'morumbis',
    name: 'Estádio MorumBIS',
    city: 'São Paulo',
    state: 'SP',
    address: 'Praça Roberto Gomes Pedrosa, 1 — Morumbi',
    capacityLabel: '66.000 lugares em formato show',
    bowlStyle: 'oval',
    architectureVariant: 'morumbis',
    image: '/images/venue-morumbis.jpg',
    interiorImage: '/images/venue-morumbis-interior.jpg',
    accentColor: '#026CDF',
  },
  nubank: {
    id: 'nubank',
    name: 'Nubank Parque',
    city: 'São Paulo',
    state: 'SP',
    address: 'Av. Francisco Matarazzo, 1705 — Água Branca',
    capacityLabel: '48.000 lugares em formato show',
    bowlStyle: 'arena',
    architectureVariant: 'nubank',
    image: '/images/venue-nubank-parque.jpg',
    interiorImage: '/images/venue-nubank-parque-interior.jpg',
    accentColor: '#7C3AED',
  },
  mineirao: {
    id: 'mineirao',
    name: 'Estádio Mineirão',
    city: 'Belo Horizonte',
    state: 'MG',
    address: 'Av. Antônio Abrahão Caram, 1001 — Pampulha',
    capacityLabel: '62.000 lugares em formato show',
    bowlStyle: 'oval',
    architectureVariant: 'mineirao',
    image: '/images/venue-mineirao.jpg',
    interiorImage: '/images/venue-mineirao-interior.jpg',
    accentColor: '#00E5FF',
  },
  nilton: {
    id: 'nilton',
    name: 'Estádio Nilton Santos',
    city: 'Rio de Janeiro',
    state: 'RJ',
    address: 'R. José dos Reis, 425 — Engenho de Dentro',
    capacityLabel: '60.000 lugares em formato show',
    bowlStyle: 'oval',
    architectureVariant: 'nilton',
    image: '/images/venue-nilton-santos.jpg',
    interiorImage: '/images/venue-nilton-santos-interior.jpg',
    accentColor: '#FF2E7E',
  },
  interlagos: {
    id: 'interlagos',
    name: 'Autódromo de Interlagos',
    city: 'São Paulo',
    state: 'SP',
    address: 'Av. Senador Teotônio Vilela, 261 — Interlagos',
    capacityLabel: '100.000 pessoas por dia',
    bowlStyle: 'oval',
    architectureVariant: 'interlagos',
    image: '/images/venue-interlagos.jpg',
    interiorImage: '/images/hero-lollapalooza.jpg',
    accentColor: '#10B981',
  },
  farmasi: {
    id: 'farmasi',
    name: 'Farmasi Arena',
    city: 'Rio de Janeiro',
    state: 'RJ',
    address: 'Av. Embaixador Abelardo Bueno, 3401 — Barra da Tijuca',
    capacityLabel: '18.000 lugares em arena fechada',
    bowlStyle: 'arena',
    architectureVariant: 'farmasi',
    image: '/images/venue-farmasi-arena.jpg',
    interiorImage: '/images/hero-iem-rio.jpg',
    accentColor: '#00E5FF',
  },
};

function computeCurvedSectorFraming(
  arc: CurvedSectorArc,
  rows: number,
  bowlStyle: BowlStyle,
): {
  povPosition: [number, number, number];
  povTarget: [number, number, number];
  labelPosition: [number, number, number];
  seatFocusCamera: [number, number, number];
  seatFocusTarget: [number, number, number];
} {
  const midTheta = degToRad((arc.startAngleDeg + arc.endAngleDeg) * 0.5);
  const midRow = (rows - 1) * 0.5;
  const midR = arc.baseRadialOffset + midRow * arc.rowRadialStep;
  const midY = arc.baseY + midRow * arc.rowStepY;
  const outerR = arc.baseRadialOffset + (rows - 1) * arc.rowRadialStep;
  const outerY = arc.baseY + (rows - 1) * arc.rowStepY;

  const [povX, povZ] = getStadiumPoint(midTheta, arc.baseRadialOffset + 0.9, bowlStyle);
  const [midX, midZ] = getStadiumPoint(midTheta, midR, bowlStyle);
  // Posição elevada logo atrás da última fileira olhando sobre as cadeiras para o palco 3D ao vivo!
  const [camX, camZ] = getStadiumPoint(midTheta, outerR + 4.4, bowlStyle);

  return {
    povPosition: [povX, arc.baseY + 2.35, povZ],
    povTarget: [0, 4.9, -15.5],
    labelPosition: [midX, midY + 3.1, midZ],
    seatFocusCamera: [camX * 0.94, outerY + 5.6, camZ * 0.94],
    seatFocusTarget: [midX * 0.42, arc.baseY + 1.9, midZ * 0.42 - 7.5],
  };
}

function createStadiumSectors(
  bowlStyle: BowlStyle,
  prices: {
    pistaPremium: number;
    pista: number;
    infOeste: number;
    infSul: number;
    infLeste: number;
    supOeste: number;
    supSul: number;
    camarote: number;
  },
): SectorConfig[] {
  const infOesteArc: CurvedSectorArc = {
    startAngleDeg: -124,
    endAngleDeg: -38,
    baseRadialOffset: 0.7,
    rowRadialStep: 1.05,
    baseY: 1.5,
    rowStepY: 0.54,
  };
  const infSulArc: CurvedSectorArc = {
    startAngleDeg: -38,
    endAngleDeg: 38,
    baseRadialOffset: 0.7,
    rowRadialStep: 1.05,
    baseY: 1.5,
    rowStepY: 0.54,
  };
  const infLesteArc: CurvedSectorArc = {
    startAngleDeg: 38,
    endAngleDeg: 124,
    baseRadialOffset: 0.7,
    rowRadialStep: 1.05,
    baseY: 1.5,
    rowStepY: 0.54,
  };

  const supOesteArc: CurvedSectorArc = {
    startAngleDeg: -124,
    endAngleDeg: -38,
    baseRadialOffset: 9.2,
    rowRadialStep: 1.1,
    baseY: 7.4,
    rowStepY: 0.62,
  };
  const supSulArc: CurvedSectorArc = {
    startAngleDeg: -38,
    endAngleDeg: 38,
    baseRadialOffset: 9.2,
    rowRadialStep: 1.1,
    baseY: 7.4,
    rowStepY: 0.62,
  };
  const camaroteArc: CurvedSectorArc = {
    startAngleDeg: 38,
    endAngleDeg: 124,
    baseRadialOffset: 9.2,
    rowRadialStep: 1.25,
    baseY: 7.6,
    rowStepY: 0.65,
  };

  return [
    {
      id: 'pista-premium',
      name: 'Pista Premium',
      shortName: 'Pista Premium',
      kind: 'standing',
      color: '#00D4FF',
      gate: 'Portão 4A / 4B',
      elevationMeters: 0,
      distanceMeters: 8,
      covered: false,
      description:
        'Área frontal exclusiva colada à passarela e ao palco principal. Espaço em pé, sem assento numerado, com bares exclusivos e banheiros dedicados.',
      basePriceInteira: prices.pistaPremium,
      standing: {
        status: 'ultimos',
        batchLabel: '3º Lote · Últimas unidades',
        remaining: 142,
        capacity: 1800,
        perks: [
          'Acesso prioritário à grade frontal',
          'Visão privilegiada da passarela B-Stage',
          'Bares e banheiros exclusivos da área Premium',
          'Entrada dedicada sem filas longas',
        ],
      },
      povPosition: [2.2, 2.2, -5.0],
      povTarget: [0, 4.6, -18.0],
      labelPosition: [0, 3.6, -5.8],
      seatFocusCamera: [12, 14, 10],
      seatFocusTarget: [0, 1.5, -6],
    },
    {
      id: 'pista',
      name: 'Pista',
      shortName: 'Pista',
      kind: 'standing',
      color: '#8B5CF6',
      gate: 'Portão 17 / 18',
      elevationMeters: 0,
      distanceMeters: 26,
      covered: false,
      description:
        'Gramado central com energia coletiva de estádio e visão frontal aberta para os telões gigantes de LED. Área em pé, sem assento numerado.',
      basePriceInteira: prices.pista,
      standing: {
        status: 'disponivel',
        batchLabel: '2º Lote · Disponível',
        remaining: 1640,
        capacity: 4200,
        perks: [
          'Visão frontal panorâmica do palco e telões LED',
          'Liberdade total de circulação no gramado',
          'Pontos de hidratação e alimentação próximos',
        ],
      },
      povPosition: [-1.4, 2.25, 7.6],
      povTarget: [0, 4.9, -18.0],
      labelPosition: [0, 3.4, 7.4],
      seatFocusCamera: [0, 18, 22],
      seatFocusTarget: [0, 1.2, 6],
    },
    {
      id: 'cadeira-inf-oeste',
      name: 'Cadeira Inferior Oeste',
      shortName: 'Inf. Oeste',
      kind: 'seated',
      color: '#2563EB',
      gate: 'Portão 2 — Anel Inferior Oeste',
      elevationMeters: 5.5,
      distanceMeters: 24,
      covered: true,
      description:
        'Anel inferior contínuo na lateral esquerda acompanhando a curva do estádio. Assentos numerados com proximidade real do palco.',
      basePriceInteira: prices.infOeste,
      rows: 7,
      cols: 18,
      blockPrefix: 'IO',
      curvedArc: infOesteArc,
      ...computeCurvedSectorFraming(infOesteArc, 7, bowlStyle),
    },
    {
      id: 'cadeira-inf-sul',
      name: 'Cadeira Inferior Sul',
      shortName: 'Inf. Sul',
      kind: 'seated',
      color: '#10B981',
      gate: 'Portão 11 — Anel Inferior Sul',
      elevationMeters: 5.8,
      distanceMeters: 36,
      covered: true,
      description:
        'Curva central inferior exatamente de frente para o palco, com simetria total dos telões, lasers e pirotecnia.',
      basePriceInteira: prices.infSul,
      rows: 7,
      cols: 18,
      blockPrefix: 'IS',
      curvedArc: infSulArc,
      ...computeCurvedSectorFraming(infSulArc, 7, bowlStyle),
    },
    {
      id: 'cadeira-inf-leste',
      name: 'Cadeira Inferior Leste',
      shortName: 'Inf. Leste',
      kind: 'seated',
      color: '#0EA5E9',
      gate: 'Portão 15 — Anel Inferior Leste',
      elevationMeters: 5.5,
      distanceMeters: 24,
      covered: true,
      description:
        'Anel inferior contínuo na lateral direita seguindo a geometria da arquibancada, com fácil acesso ao boulevard gastronômico.',
      basePriceInteira: prices.infLeste,
      rows: 7,
      cols: 18,
      blockPrefix: 'IL',
      curvedArc: infLesteArc,
      ...computeCurvedSectorFraming(infLesteArc, 7, bowlStyle),
    },
    {
      id: 'cadeira-sup-oeste',
      name: 'Cadeira Superior Oeste',
      shortName: 'Sup. Oeste',
      kind: 'seated',
      color: '#F97316',
      gate: 'Portão 3 — Anel Superior Oeste',
      elevationMeters: 12.8,
      distanceMeters: 34,
      covered: true,
      description:
        'Anel superior curvo protegido da chuva com visão ampla de todo o estádio, mar de luzes da plateia e desenho completo do palco.',
      basePriceInteira: prices.supOeste,
      rows: 6,
      cols: 18,
      blockPrefix: 'SO',
      curvedArc: supOesteArc,
      ...computeCurvedSectorFraming(supOesteArc, 6, bowlStyle),
    },
    {
      id: 'cadeira-sup-sul',
      name: 'Cadeira Superior Sul',
      shortName: 'Sup. Sul',
      kind: 'seated',
      color: '#EC4899',
      gate: 'Portão 12 — Anel Superior Sul',
      elevationMeters: 13.4,
      distanceMeters: 44,
      covered: true,
      description:
        'Anel superior central com enquadramento cinematográfico frontal de todo o espetáculo e acústica equilibrada.',
      basePriceInteira: prices.supSul,
      rows: 6,
      cols: 18,
      blockPrefix: 'SS',
      curvedArc: supSulArc,
      ...computeCurvedSectorFraming(supSulArc, 6, bowlStyle),
    },
    {
      id: 'camarote-vip',
      name: 'Camarote VIP Lounge',
      shortName: 'Camarote VIP',
      kind: 'seated',
      color: '#F5B731',
      gate: 'Acesso Exclusivo Portão VIP',
      elevationMeters: 13.2,
      distanceMeters: 33,
      covered: true,
      description:
        'Anel VIP curvo envidraçado elevado com poltronas estofadas, open bar premium, buffet assinatura e recepção dedicada.',
      basePriceInteira: prices.camarote,
      rows: 4,
      cols: 15,
      blockPrefix: 'VIP',
      curvedArc: camaroteArc,
      ...computeCurvedSectorFraming(camaroteArc, 4, bowlStyle),
    },
  ];
}

export const EVENTS: EventItem[] = [
  {
    id: 'u2-morumbis-2027',
    title: 'U2: The Greatest Show on Earth',
    subtitle: 'Experiência panorâmica completa no Estádio MorumBIS',
    artist: 'U2',
    category: 'Música',
    dates: [
      { id: 'u2-10-03', label: '10 MAR 2027', weekday: 'Quarta-feira', doorsOpen: '16:00', showTime: '21:00', availability: 'baixa' },
      { id: 'u2-12-03', label: '12 MAR 2027', weekday: 'Sexta-feira', doorsOpen: '16:00', showTime: '21:00', availability: 'ultimos' },
      { id: 'u2-14-03', label: '14 MAR 2027', weekday: 'Domingo', doorsOpen: '16:00', showTime: '20:30', availability: 'baixa' },
      { id: 'u2-16-03', label: '16 MAR 2027', weekday: 'Terça-feira', doorsOpen: '16:00', showTime: '21:00', availability: 'venda_geral' },
    ],
    venueId: 'morumbis',
    image: '/images/hero-u2-morumbis.jpg',
    stagePrimaryColor: '#026CDF',
    stageSecondaryColor: '#F5B731',
    featured: true,
    badge: 'DATA EXTRA',
    sectors: createStadiumSectors('oval', {
      pistaPremium: 1280,
      pista: 640,
      infOeste: 980,
      infSul: 790,
      infLeste: 980,
      supOeste: 540,
      supSul: 460,
      camarote: 2450,
    }),
  },
  {
    id: 'lauryn-hill-2027',
    title: 'Ms. Lauryn Hill & Wyclef Jean',
    subtitle: '30 Anos de The Score — participação de Damian Marley & Criolo',
    artist: 'Ms. Lauryn Hill',
    category: 'Música',
    dates: [
      { id: 'lh-16-01', label: '16 JAN 2027', weekday: 'Sábado', doorsOpen: '15:30', showTime: '20:00', availability: 'venda_geral' },
    ],
    venueId: 'nubank',
    image: '/images/hero-lauryn-hill.jpg',
    stagePrimaryColor: '#F5B731',
    stageSecondaryColor: '#7C3AED',
    featured: true,
    badge: 'VENDA GERAL',
    sectors: createStadiumSectors('arena', {
      pistaPremium: 980,
      pista: 420,
      infOeste: 640,
      infSul: 560,
      infLeste: 640,
      supOeste: 400,
      supSul: 350,
      camarote: 1890,
    }),
  },
  {
    id: 'foo-fighters-bh-2027',
    title: 'Foo Fighters: Take Cover Tour',
    subtitle: 'Rock de estádio em noite única no Mineirão',
    artist: 'Foo Fighters',
    category: 'Música',
    dates: [
      { id: 'ff-18-02', label: '18 FEV 2027', weekday: 'Quinta-feira', doorsOpen: '16:00', showTime: '21:15', availability: 'baixa' },
    ],
    venueId: 'mineirao',
    image: '/images/hero-foo-fighters.jpg',
    stagePrimaryColor: '#EF4444',
    stageSecondaryColor: '#026CDF',
    featured: true,
    badge: 'ALTA DEMANDA',
    sectors: createStadiumSectors('oval', {
      pistaPremium: 1090,
      pista: 520,
      infOeste: 760,
      infSul: 680,
      infLeste: 760,
      supOeste: 460,
      supSul: 390,
      camarote: 2150,
    }),
  },
  {
    id: 'karol-g-rio-2027',
    title: 'KAROL G: Tropitour',
    subtitle: 'Viajando Por El Mundo — megashow pirotécnico no Rio',
    artist: 'KAROL G',
    category: 'Música',
    dates: [
      { id: 'kg-12-02', label: '12 FEV 2027', weekday: 'Sexta-feira', doorsOpen: '16:00', showTime: '21:00', availability: 'ultimos' },
    ],
    venueId: 'nilton',
    image: '/images/hero-karol-g.jpg',
    stagePrimaryColor: '#FF2E7E',
    stageSecondaryColor: '#00E5FF',
    featured: true,
    badge: 'ÚLTIMOS INGRESSOS',
    sectors: createStadiumSectors('oval', {
      pistaPremium: 940,
      pista: 460,
      infOeste: 690,
      infSul: 580,
      infLeste: 690,
      supOeste: 390,
      supSul: 340,
      camarote: 1790,
    }),
  },
  {
    id: 'lollapalooza-2027',
    title: 'Lollapalooza Brasil 2027',
    subtitle: '3 dias de música, arte e experiências em Interlagos',
    artist: 'Vários Artistas',
    category: 'Festivais',
    dates: [
      { id: 'lolla-pass', label: '19–21 MAR 2027', weekday: 'Sex a Dom', doorsOpen: '11:00', showTime: '12:00', availability: 'venda_geral' },
      { id: 'lolla-19', label: '19 MAR 2027', weekday: 'Sexta-feira', doorsOpen: '11:00', showTime: '12:00', availability: 'venda_geral' },
    ],
    venueId: 'interlagos',
    image: '/images/hero-lollapalooza.jpg',
    stagePrimaryColor: '#10B981',
    stageSecondaryColor: '#00E5FF',
    featured: true,
    badge: 'FESTIVAL · 3 DIAS',
    sectors: createStadiumSectors('oval', {
      pistaPremium: 1690,
      pista: 840,
      infOeste: 1120,
      infSul: 980,
      infLeste: 1120,
      supOeste: 720,
      supSul: 650,
      camarote: 2980,
    }),
  },
  {
    id: 'thiaguinho-25-anos',
    title: 'Thiaguinho 25 Anos',
    subtitle: 'Celebração histórica no MorumBIS com convidados especiais',
    artist: 'Thiaguinho',
    category: 'Música',
    dates: [
      { id: 'th-17-04', label: '17 ABR 2027', weekday: 'Sábado', doorsOpen: '15:00', showTime: '19:30', availability: 'venda_geral' },
    ],
    venueId: 'morumbis',
    image: '/images/hero-thiaguinho.jpg',
    stagePrimaryColor: '#F5B731',
    stageSecondaryColor: '#026CDF',
    featured: true,
    badge: 'EDIÇÃO 25 ANOS',
    sectors: createStadiumSectors('oval', {
      pistaPremium: 560,
      pista: 260,
      infOeste: 420,
      infSul: 360,
      infLeste: 420,
      supOeste: 240,
      supSul: 210,
      camarote: 1290,
    }),
  },
  {
    id: 'qotsa-2027',
    title: 'Queens of the Stone Age',
    subtitle: 'Perfecth World Tour — som pesado e visual imersivo',
    artist: 'QOTSA',
    category: 'Música',
    dates: [
      { id: 'qotsa-20-03', label: '20 MAR 2027', weekday: 'Sábado', doorsOpen: '17:00', showTime: '21:30', availability: 'venda_geral' },
    ],
    venueId: 'nubank',
    image: '/images/hero-qotsa.jpg',
    stagePrimaryColor: '#00E5FF',
    stageSecondaryColor: '#EF4444',
    featured: false,
    badge: 'TURNÊ MUNDIAL',
    sectors: createStadiumSectors('arena', {
      pistaPremium: 890,
      pista: 450,
      infOeste: 640,
      infSul: 540,
      infLeste: 640,
      supOeste: 360,
      supSul: 310,
      camarote: 1620,
    }),
  },
  {
    id: 'iem-rio-2027',
    title: 'IEM Rio 2027',
    subtitle: 'O maior campeonato mundial de Counter-Strike no Brasil',
    artist: 'ESL Gaming',
    category: 'Esportes',
    dates: [
      { id: 'iem-07', label: '07 MAI 2027', weekday: 'Sexta-feira', doorsOpen: '10:30', showTime: '12:00', availability: 'baixa' },
      { id: 'iem-09', label: '09 MAI 2027', weekday: 'Domingo · Final', doorsOpen: '10:30', showTime: '14:00', availability: 'ultimos' },
    ],
    venueId: 'farmasi',
    image: '/images/hero-iem-rio.jpg',
    stagePrimaryColor: '#00E5FF',
    stageSecondaryColor: '#026CDF',
    featured: false,
    badge: 'ESPORTS · RIO',
    sectors: createStadiumSectors('arena', {
      pistaPremium: 620,
      pista: 280,
      infOeste: 390,
      infSul: 340,
      infLeste: 390,
      supOeste: 220,
      supSul: 190,
      camarote: 1180,
    }),
  },
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateSeatsForSector(
  eventId: string,
  sector: SectorConfig,
  bowlStyle: BowlStyle = 'oval',
): SeatItem[] {
  if (sector.kind !== 'seated' || !sector.rows || !sector.cols || !sector.curvedArc) {
    return [];
  }

  const { rows, cols, curvedArc, blockPrefix = 'S' } = sector;
  const rng = seededRandom(hashString(`${eventId}:${sector.id}`));
  const seats: SeatItem[] = [];
  const rowLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const startRad = degToRad(curvedArc.startAngleDeg);
  const endRad = degToRad(curvedArc.endAngleDeg);
  // Pequeno recuo nas bordas para respeitar as escadas radiais entre setores vizinhos
  const padRad = degToRad(2.2);
  const usableStart = startRad + padRad;
  const usableEnd = endRad - padRad;

  for (let r = 0; r < rows; r += 1) {
    const rowLetter = rowLetters[r] ?? `R${r + 1}`;
    const rOffset = curvedArc.baseRadialOffset + r * curvedArc.rowRadialStep;
    const worldY = curvedArc.baseY + r * curvedArc.rowStepY;

    for (let c = 0; c < cols; c += 1) {
      const t = cols > 1 ? c / (cols - 1) : 0.5;
      const theta = usableStart + (usableEnd - usableStart) * t;
      const [worldX, worldZ] = getStadiumPoint(theta, rOffset, bowlStyle);
      const yawOffset = getInwardYaw(worldX, worldZ, 0, -4.5);

      const roll = rng();
      let status: SeatItem['status'] = 'available';
      if (r === 0 && (c === 0 || c === 1 || c === cols - 2 || c === cols - 1)) {
        status = 'pcd';
      } else if (roll < 0.34) {
        status = 'occupied';
      }

      seats.push({
        id: `${sector.id}-${rowLetter}-${c + 1}`,
        sectorId: sector.id,
        block: `${blockPrefix}1`,
        row: rowLetter,
        rowIndex: r,
        colIndex: c,
        number: c + 1,
        status,
        worldPos: [worldX, worldY, worldZ],
        lookAt: [0, 4.8, -17.5],
        yawOffset,
      });
    }
  }

  return seats;
}

export function getMinSectorPrice(event: EventItem, tierId: TicketTierId = 'inteira'): number {
  const prices = event.sectors.map((s) => computeTierPricing(s.basePriceInteira, tierId).basePrice);
  return Math.min(...prices);
}
