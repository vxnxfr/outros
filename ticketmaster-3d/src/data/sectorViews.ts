export interface SectorRealView {
  image: string;
  mirrorX?: boolean;
  caption: string;
  distanceNote: string;
}

const VIEWS_BY_VENUE: Record<string, Record<string, SectorRealView>> = {
  morumbis: {
    'pista-premium': {
      image: '/images/pov-morumbis-pista-premium.jpg',
      caption: 'Visão frontal da grade na Pista Premium — Estádio MorumBIS',
      distanceNote: 'Aprox. 8m do palco principal e colado à passarela',
    },
    pista: {
      image: '/images/pov-morumbis-pista.jpg',
      caption: 'Visão do gramado central na Pista — Estádio MorumBIS',
      distanceNote: 'Visão aberta para o palco e telões gigantes',
    },
    'cadeira-inf-oeste': {
      image: '/images/pov-morumbis-inf-oeste.jpg',
      caption: 'Visão diagonal da Cadeira Inferior Oeste — Estádio MorumBIS',
      distanceNote: 'Anel inferior próximo à lateral do palco',
    },
    'cadeira-inf-leste': {
      image: '/images/pov-morumbis-inf-oeste.jpg',
      mirrorX: true,
      caption: 'Visão diagonal da Cadeira Inferior Leste — Estádio MorumBIS',
      distanceNote: 'Anel inferior oposto com ângulo lateral amplo',
    },
    'cadeira-inf-sul': {
      image: '/images/pov-morumbis-inf-sul.jpg',
      caption: 'Visão central simétrica da Cadeira Inferior Sul — Estádio MorumBIS',
      distanceNote: 'Enquadramento frontal completo do espetáculo',
    },
    'cadeira-sup-oeste': {
      image: '/images/venue-morumbis-interior.jpg',
      caption: 'Visão panorâmica da Cadeira Superior Oeste — Estádio MorumBIS',
      distanceNote: 'Anel superior elevado com visão total do estádio',
    },
    'cadeira-sup-sul': {
      image: '/images/pov-morumbis-sup-sul.jpg',
      caption: 'Panorama completo da Cadeira Superior Sul — Estádio MorumBIS',
      distanceNote: 'Vista central elevada de todo o show e da plateia',
    },
    'camarote-vip': {
      image: '/images/pov-morumbis-camarote.jpg',
      caption: 'Visão exclusiva do Camarote VIP Lounge — Estádio MorumBIS',
      distanceNote: 'Lounge envidraçado elevado com serviço completo',
    },
  },
  nubank: {
    'pista-premium': {
      image: '/images/pov-nubank-pista-premium.jpg',
      caption: 'Visão frontal da grade na Pista Premium — Nubank Parque',
      distanceNote: 'Aprox. 8m do palco sob a cobertura metálica iluminada',
    },
    pista: {
      image: '/images/pov-nubank-pista.jpg',
      caption: 'Visão da Pista central — Nubank Parque',
      distanceNote: 'Imersão no gramado com acústica de arena fechada',
    },
    'cadeira-inf-oeste': {
      image: '/images/pov-nubank-inf-oeste.jpg',
      caption: 'Visão lateral da Cadeira Inferior Oeste — Nubank Parque',
      distanceNote: 'Arquibancada íngreme muito próxima do palco',
    },
    'cadeira-inf-leste': {
      image: '/images/pov-nubank-inf-oeste.jpg',
      mirrorX: true,
      caption: 'Visão lateral da Cadeira Inferior Leste — Nubank Parque',
      distanceNote: 'Arquibancada íngreme oposta próxima do palco',
    },
    'cadeira-inf-sul': {
      image: '/images/pov-nubank-inf-sul.jpg',
      caption: 'Visão frontal da Cadeira Inferior Sul — Nubank Parque',
      distanceNote: 'Visão simétrica sob as treliças iluminadas',
    },
    'cadeira-sup-oeste': {
      image: '/images/venue-nubank-parque-interior.jpg',
      caption: 'Panorama da Cadeira Superior Oeste — Nubank Parque',
      distanceNote: 'Setor coberto elevado com visão total da arena',
    },
    'cadeira-sup-sul': {
      image: '/images/pov-nubank-sup-sul.jpg',
      caption: 'Panorama frontal da Cadeira Superior Sul — Nubank Parque',
      distanceNote: 'Visão completa da arena coberta e luzes do teto',
    },
    'camarote-vip': {
      image: '/images/pov-nubank-camarote.jpg',
      caption: 'Visão privilegiada do Camarote VIP — Nubank Parque',
      distanceNote: 'Lounge climatizado com visão elevada panorâmica',
    },
  },
  mineirao: {
    'pista-premium': {
      image: '/images/pov-mineirao-pista-premium.jpg',
      caption: 'Visão frontal da Pista Premium — Estádio Mineirão',
      distanceNote: 'Grade frontal embaixo do anel branco modernista',
    },
    pista: {
      image: '/images/pov-mineirao-pista.jpg',
      caption: 'Visão do gramado na Pista — Estádio Mineirão',
      distanceNote: 'Visão direta do palco em meio à plateia',
    },
    'cadeira-inf-oeste': {
      image: '/images/pov-mineirao-inf-oeste.jpg',
      caption: 'Visão lateral da Cadeira Inferior Oeste — Estádio Mineirão',
      distanceNote: 'Anel inferior curvo próximo ao palco',
    },
    'cadeira-inf-leste': {
      image: '/images/pov-mineirao-inf-oeste.jpg',
      mirrorX: true,
      caption: 'Visão lateral da Cadeira Inferior Leste — Estádio Mineirão',
      distanceNote: 'Anel inferior curvo oposto próximo ao palco',
    },
    'cadeira-inf-sul': {
      image: '/images/venue-mineirao-interior.jpg',
      caption: 'Visão frontal da Cadeira Inferior Sul — Estádio Mineirão',
      distanceNote: 'Panorama amplo das arquibancadas ao palco',
    },
    'cadeira-sup-oeste': {
      image: '/images/venue-mineirao-interior.jpg',
      mirrorX: true,
      caption: 'Visão elevada da Cadeira Superior Oeste — Estádio Mineirão',
      distanceNote: 'Anel superior coberto com acústica limpa',
    },
    'cadeira-sup-sul': {
      image: '/images/venue-mineirao-interior.jpg',
      caption: 'Panorama da Cadeira Superior Sul — Estádio Mineirão',
      distanceNote: 'Vista completa da esplanada circular iluminada',
    },
    'camarote-vip': {
      image: '/images/pov-mineirao-camarote.jpg',
      caption: 'Visão do Camarote VIP Lounge — Estádio Mineirão',
      distanceNote: 'Camarote envidraçado elevado com serviço exclusivo',
    },
  },
  nilton: {
    'pista-premium': {
      image: '/images/pov-nilton-pista-premium.jpg',
      caption: 'Visão frontal da Pista Premium — Estádio Nilton Santos',
      distanceNote: 'Grade frontal sob os arcos brancos monumentais',
    },
    pista: {
      image: '/images/pov-nilton-pista.jpg',
      caption: 'Visão do gramado na Pista — Estádio Nilton Santos',
      distanceNote: 'Enquadramento aberto do palco e fogos sob os arcos',
    },
    'cadeira-inf-oeste': {
      image: '/images/pov-nilton-inf-oeste.jpg',
      caption: 'Visão lateral da Cadeira Inferior Oeste — Estádio Nilton Santos',
      distanceNote: 'Anel inferior curvo sob o arco oeste',
    },
    'cadeira-inf-leste': {
      image: '/images/pov-nilton-inf-oeste.jpg',
      mirrorX: true,
      caption: 'Visão lateral da Cadeira Inferior Leste — Estádio Nilton Santos',
      distanceNote: 'Anel inferior curvo sob o arco leste',
    },
    'cadeira-inf-sul': {
      image: '/images/venue-nilton-santos-interior.jpg',
      caption: 'Visão frontal da Cadeira Inferior Sul — Estádio Nilton Santos',
      distanceNote: 'Simetria perfeita dos arcos e do palco',
    },
    'cadeira-sup-oeste': {
      image: '/images/venue-nilton-santos-interior.jpg',
      mirrorX: true,
      caption: 'Visão elevada da Cadeira Superior Oeste — Estádio Nilton Santos',
      distanceNote: 'Panorama completo do Engenhão em noite de show',
    },
    'cadeira-sup-sul': {
      image: '/images/venue-nilton-santos-interior.jpg',
      caption: 'Panorama da Cadeira Superior Sul — Estádio Nilton Santos',
      distanceNote: 'Vista ampla dos dois arcos iluminados e palco',
    },
    'camarote-vip': {
      image: '/images/pov-nilton-camarote.jpg',
      caption: 'Visão exclusiva do Camarote VIP — Estádio Nilton Santos',
      distanceNote: 'Box envidraçado elevado com visão privilegiada',
    },
  },
  interlagos: {
    'pista-premium': {
      image: '/images/pov-interlagos-pista-premium.jpg',
      caption: 'Visão da grade na Pista Premium — Autódromo de Interlagos',
      distanceNote: 'Frente do palco principal do festival',
    },
    pista: {
      image: '/images/hero-lollapalooza.jpg',
      caption: 'Visão da Pista geral — Autódromo de Interlagos',
      distanceNote: 'Gramado principal diante dos telões do festival',
    },
    'cadeira-inf-oeste': {
      image: '/images/hero-lollapalooza.jpg',
      mirrorX: true,
      caption: 'Visão lateral oeste — Autódromo de Interlagos',
      distanceNote: 'Encosta elevada com vista panorâmica do palco',
    },
    'cadeira-inf-leste': {
      image: '/images/hero-lollapalooza.jpg',
      caption: 'Visão lateral leste — Autódromo de Interlagos',
      distanceNote: 'Encosta leste próxima às áreas de experiência',
    },
    'cadeira-inf-sul': {
      image: '/images/venue-interlagos.jpg',
      caption: 'Visão central elevada — Autódromo de Interlagos',
      distanceNote: 'Anfiteatro natural com vista de todo o festival',
    },
    'cadeira-sup-oeste': {
      image: '/images/venue-interlagos.jpg',
      mirrorX: true,
      caption: 'Panorama superior oeste — Autódromo de Interlagos',
      distanceNote: 'Vista ampla do palco e roda-gigante iluminada',
    },
    'cadeira-sup-sul': {
      image: '/images/venue-interlagos.jpg',
      caption: 'Panorama superior central — Autódromo de Interlagos',
      distanceNote: 'Enquadramento total das pistas e palcos',
    },
    'camarote-vip': {
      image: '/images/pov-interlagos-camarote.jpg',
      caption: 'Visão do Lounge VIP Deck — Autódromo de Interlagos',
      distanceNote: 'Deck elevado com vista para palco e roda-gigante',
    },
  },
  farmasi: {
    'pista-premium': {
      image: '/images/pov-farmasi-pista-premium.jpg',
      caption: 'Visão frontal da arena — Farmasi Arena',
      distanceNote: 'A poucos metros do palco principal e telões',
    },
    pista: {
      image: '/images/hero-iem-rio.jpg',
      caption: 'Visão central da plateia — Farmasi Arena',
      distanceNote: 'Arena coberta com visão ampla do palco e jumbotron',
    },
    'cadeira-inf-oeste': {
      image: '/images/hero-iem-rio.jpg',
      mirrorX: true,
      caption: 'Visão lateral Inferior Oeste — Farmasi Arena',
      distanceNote: 'Arquibancada inferior muito próxima à ação',
    },
    'cadeira-inf-leste': {
      image: '/images/hero-iem-rio.jpg',
      caption: 'Visão lateral Inferior Leste — Farmasi Arena',
      distanceNote: 'Arquibancada inferior leste com acústica imersiva',
    },
    'cadeira-inf-sul': {
      image: '/images/hero-iem-rio.jpg',
      caption: 'Visão frontal Inferior Sul — Farmasi Arena',
      distanceNote: 'Enquadramento central dos telões flutuantes',
    },
    'cadeira-sup-oeste': {
      image: '/images/hero-iem-rio.jpg',
      mirrorX: true,
      caption: 'Visão elevada Superior Oeste — Farmasi Arena',
      distanceNote: 'Anel superior panorâmico climatizado',
    },
    'cadeira-sup-sul': {
      image: '/images/hero-iem-rio.jpg',
      caption: 'Visão elevada Superior Sul — Farmasi Arena',
      distanceNote: 'Panorama completo da arena fechada',
    },
    'camarote-vip': {
      image: '/images/pov-farmasi-camarote.jpg',
      caption: 'Visão da Suíte VIP — Farmasi Arena',
      distanceNote: 'Camarote privativo envidraçado elevado',
    },
  },
};

export function getSectorRealView(venueId: string, sectorId: string): SectorRealView {
  const venueMap = VIEWS_BY_VENUE[venueId] ?? VIEWS_BY_VENUE.morumbis;
  return (
    venueMap[sectorId] ?? {
      image: '/images/venue-morumbis-interior.jpg',
      caption: 'Visão panorâmica em dia de show',
      distanceNote: 'Simulação realista do setor',
    }
  );
}
