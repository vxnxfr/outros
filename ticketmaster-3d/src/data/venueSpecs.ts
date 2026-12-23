export interface VenueHotspot {
  id: string;
  number: number;
  title: string;
  description: string;
  position: [number, number, number];
  cameraYaw: number;
  cameraPitch: number;
  cameraDist: number;
}

export interface VenueArchitecturalSpec {
  venueId: string;
  officialName: string;
  architect: string;
  opened: string;
  areaOrDimensions: string;
  roof: string;
  capacity: string;
  summary: string;
  hasCutaway: boolean;
  hotspots: VenueHotspot[];
}

export const VENUE_SPECS: Record<string, VenueArchitecturalSpec> = {
  morumbis: {
    venueId: 'morumbis',
    officialName: 'Estádio Cícero Pompeu de Toledo',
    architect: 'João Batista Vilanova Artigas e Carlos Cascaldi',
    opened: '1960 (concluído em 1970 · Tombado CONPRESP)',
    areaOrDimensions: '112.904 m² construídos · Gramado FIFA 105×68m',
    roof: 'Bacia elipsoidal aberta em concreto armado aparente (3 anéis)',
    capacity: '72.000 (futebol) · 66.000 (shows)',
    summary:
      'Ícone da Escola Paulista Brutalista, o MorumBIS foi concebido como um monumento em concreto aparente aberto ao céu, com circulação fluida por rampas monumentais.',
    hasCutaway: false,
    hotspots: [
      {
        id: 'aneis',
        number: 1,
        title: 'Anéis Brutalistas em Concreto',
        description:
          'Três grandes anéis superpostos de concreto armado aparente estruturados por 44 pórticos radiais que distribuem as cargas sem revestimento artificial.',
        position: [-23.5, 9.5, 0],
        cameraYaw: -1.35,
        cameraPitch: 0.48,
        cameraDist: 68,
      },
      {
        id: 'rampas',
        number: 2,
        title: 'Rampas Monumentais',
        description:
          'Um dos marcos de Vilanova Artigas: amplas rampas externas helicoidais que escoam dezenas de milhares de pessoas entre os níveis com fluidez.',
        position: [-25, 6.2, 24],
        cameraYaw: -0.78,
        cameraPitch: 0.42,
        cameraDist: 66,
      },
      {
        id: 'bacia',
        number: 3,
        title: 'Bacia Elipsoidal Aberta ao Céu',
        description:
          'O projeto original não fecha o anel superior com cobertura integral, mantendo a relação direta com o céu aberto e luz natural.',
        position: [0, 13.8, -22],
        cameraYaw: 0.35,
        cameraPitch: 0.85,
        cameraDist: 70,
      },
      {
        id: 'gramado',
        number: 4,
        title: 'Gramado FIFA 105×68m',
        description:
          'Campo oficial cercado por pista perimetral e arquibancada tricolor em faixas vermelha, branca e preta.',
        position: [0, 1.5, 0],
        cameraYaw: 0.25,
        cameraPitch: 0.92,
        cameraDist: 56,
      },
    ],
  },
  nubank: {
    venueId: 'nubank',
    officialName: 'Allianz Parque (Nubank Parque)',
    architect: 'Edo Rocha Arquiteturas',
    opened: '2014 (modernização do Palestra Itália)',
    areaOrDimensions: '166.414 m² · 280 t de aço inox AISI 444',
    roof: '2.200 t de treliças metálicas termoacústicas (100% coberto)',
    capacity: '43.700 (futebol) · até 55.000 (shows)',
    summary:
      'Considerada a maior obra arquitetônica em aço inoxidável do Brasil, combina fachada trançada ventilada com cobertura termoacústica sem pilares internos.',
    hasCutaway: true,
    hotspots: [
      {
        id: 'inox',
        number: 1,
        title: 'Fachada Trançada em Aço Inox',
        description:
          'Cerca de 280 toneladas de lâminas perfuradas de aço inox AISI 444 entrelaçadas em padrão de cesto, permitindo ventilação cruzada e iluminação cênica.',
        position: [-22, 8.2, 10],
        cameraYaw: -1.1,
        cameraPitch: 0.36,
        cameraDist: 64,
      },
      {
        id: 'cobertura',
        number: 2,
        title: 'Cobertura Termoacústica',
        description:
          '2.200 toneladas de treliças tubulares cobrem 100% das cadeiras sem pilares internos, isolando o som de megashows. Use "Corte aberto" para olhar dentro.',
        position: [0, 15.8, -14],
        cameraYaw: 0.48,
        cameraPitch: 0.72,
        cameraDist: 68,
      },
      {
        id: 'ferradura',
        number: 3,
        title: 'Arquibancada Íngreme',
        description:
          'Layout modular em ferradura muito próximo ao campo, com capacidade para virar anfiteatro (12 mil), estádio (45 mil) ou megashow (55 mil).',
        position: [15, 6.2, 0],
        cameraYaw: 0.72,
        cameraPitch: 0.86,
        cameraDist: 56,
      },
      {
        id: 'gramado',
        number: 4,
        title: 'Piso Multiuso Central',
        description:
          'Gramado com padrão internacional preparado para receber grandes palcos e pista para até 55 mil pessoas.',
        position: [0, 1.5, 0],
        cameraYaw: 0.12,
        cameraPitch: 0.94,
        cameraDist: 52,
      },
    ],
  },
  mineirao: {
    venueId: 'mineirao',
    officialName: 'Estádio Gov. Magalhães Pinto (Mineirão)',
    architect: 'Eduardo Mendes Guimarães Jr. & Gaspar Garreto · BCMF (2014)',
    opened: '1965 · Revitalizado em 2013',
    areaOrDimensions: 'Esplanada elevada de 80.000 m² · Gramado 105×68m',
    roof: 'Membrana sintética branca + Usina Solar 9.500 m² (1,4 MW)',
    capacity: '62.000 lugares sentados',
    summary:
      'Patrimônio modernista de Belo Horizonte, preserva seus 88 pórticos ("costelas") de concreto sobre a grande Esplanada elevada integrada à Lagoa da Pampulha.',
    hasCutaway: true,
    hotspots: [
      {
        id: 'costelas',
        number: 1,
        title: '88 Costelas em Concreto',
        description:
          'Pórticos radiais em concreto aparente tombados pelo patrimônio histórico que formam a icônica silhueta curva do Mineirão.',
        position: [-23.2, 8.8, 4],
        cameraYaw: -1.3,
        cameraPitch: 0.36,
        cameraDist: 68,
      },
      {
        id: 'solar',
        number: 2,
        title: 'Usina Solar Fotovoltaica',
        description:
          'Mais de 9.500 m² de painéis fotovoltaicos sobre a laje da cobertura gerando cerca de 1,4 MW de energia limpa (equivalente a ~1.200 residências).',
        position: [12, 16.2, -16],
        cameraYaw: 0.65,
        cameraPitch: 0.9,
        cameraDist: 68,
      },
      {
        id: 'esplanada',
        number: 3,
        title: 'Esplanada de 80.000 m²',
        description:
          'Praça elevada que circunda todo o estádio, funcionando como área de dispersão, eventos culturais e integração com a Pampulha.',
        position: [0, 2.2, 30],
        cameraYaw: 0.12,
        cameraPitch: 0.44,
        cameraDist: 72,
      },
      {
        id: 'membrana',
        number: 4,
        title: 'Extensão em Membrana Branca',
        description:
          'Cobertura metálica estendida em membrana autolimpante clara para conforto térmico e proteção total contra chuva.',
        position: [-14, 15.6, 14],
        cameraYaw: -0.62,
        cameraPitch: 0.72,
        cameraDist: 66,
      },
    ],
  },
  nilton: {
    venueId: 'nilton',
    officialName: 'Estádio Olímpico Nilton Santos (Engenhão)',
    architect: 'Carlos Porto e Gilson Ramos dos Santos (ref. Niemeyer)',
    opened: '2007 · Reforço estrutural 2015 (Rio 2016)',
    areaOrDimensions: 'Estádio olímpico com pista oficial de atletismo',
    roof: '4 arcos metálicos em cruz (222m L/O e 165m N/S)',
    capacity: '46.800 (esportes) · até 60.000 (shows)',
    summary:
      'Inspirado em estudo histórico de Oscar Niemeyer, o Engenhão é coroado por quatro monumentais arcos metálicos atirantados que sustentam sua cobertura flutuante.',
    hasCutaway: true,
    hotspots: [
      {
        id: 'arcos-lo',
        number: 1,
        title: 'Arcos Principais de 222m',
        description:
          'Dois monumentais arcos tubulares treliçados com vão de aproximadamente 222 metros cruzando os setores Leste e Oeste.',
        position: [23.8, 22.0, 0],
        cameraYaw: 1.05,
        cameraPitch: 0.42,
        cameraDist: 74,
      },
      {
        id: 'arcos-ns',
        number: 2,
        title: 'Arcos Transversais de 165m',
        description:
          'Par de arcos Norte/Sul com vão de 165 metros que se cruza com os arcos maiores formando a cobertura atirantada do estádio.',
        position: [0, 18.8, -21],
        cameraYaw: 0.25,
        cameraPitch: 0.48,
        cameraDist: 72,
      },
      {
        id: 'pista-azul',
        number: 3,
        title: 'Pista Azul Olímpica',
        description:
          'Pista oficial de atletismo de padrão internacional (Jogos Rio 2016) circundando o campo de futebol.',
        position: [13.5, 1.2, 6],
        cameraYaw: 0.35,
        cameraPitch: 0.92,
        cameraDist: 56,
      },
      {
        id: 'cobertura',
        number: 4,
        title: 'Cobertura Atirantada',
        description:
          'Membrana suspensa por pendurais de aço ligados aos arcos. Use "Corte aberto" para enxergar as arquibancadas sem o teto.',
        position: [-18, 15.2, 10],
        cameraYaw: -0.78,
        cameraPitch: 0.72,
        cameraDist: 68,
      },
    ],
  },
  interlagos: {
    venueId: 'interlagos',
    officialName: 'Autódromo José Carlos Pace (Interlagos)',
    architect: 'Eng. Louis Romero Sanson (1940)',
    opened: '1940 · Circuito oficial de F1 e megafestivais',
    areaOrDimensions: '4.309 m de extensão · 15 curvas em relevo natural',
    roof: 'Complexo a céu aberto com "morrinhos" naturais',
    capacity: 'Até 100.000 pessoas por dia em festivais',
    summary:
      'Traçado lendário da Fórmula 1 moldado sobre os vales naturais da Zona Sul paulistana, transformado em cidade da música para festivais como Lollapalooza Brasil.',
    hasCutaway: false,
    hotspots: [
      {
        id: 'senna',
        number: 1,
        title: 'Reta dos Boxes & S do Senna',
        description:
          'A sequência mais famosa do autódromo brasileiro: reta principal seguida pelo "S" descendente com forte variação de relevo.',
        position: [-20, 3.8, -14],
        cameraYaw: -0.82,
        cameraPitch: 0.56,
        cameraDist: 74,
      },
      {
        id: 'lago',
        number: 2,
        title: 'Curva do Lago & Ferradura',
        description:
          'Trecho rápido na porção inferior do circuito passando pela Reta Oposta, Descida do Lago e Ferradura cercados por áreas verdes.',
        position: [18, 2.2, -16],
        cameraYaw: 0.85,
        cameraPitch: 0.58,
        cameraDist: 74,
      },
      {
        id: 'morrinhos',
        number: 3,
        title: 'Miolo & Arquibancadas Naturais',
        description:
          'Os aclives de grama ("morrinhos") no interior do circuito viram arquibancadas naturais com excelente visão dos palcos nos festivais.',
        position: [2, 3.6, 6],
        cameraYaw: 0.15,
        cameraPitch: 0.72,
        cameraDist: 62,
      },
      {
        id: 'roda',
        number: 4,
        title: 'Esplanada de Festivais',
        description:
          'Palco principal montado no grande gramado interno ao lado da tradicional roda-gigante iluminada.',
        position: [16, 8.5, 16],
        cameraYaw: 0.52,
        cameraPitch: 0.44,
        cameraDist: 66,
      },
    ],
  },
  farmasi: {
    venueId: 'farmasi',
    officialName: 'Farmasi Arena (Arena Olímpica do Rio)',
    architect: 'Carlos Porto e Paulo Casé',
    opened: '2007 (Pan-Americano & Olimpíadas Rio 2016)',
    areaOrDimensions: 'Quadra livre 40×60m (2.400 m²) · 4 níveis · 54 camarotes',
    roof: 'Cúpula metálica climatizada com vigas de rigging',
    capacity: 'Até 18.000 pessoas com arquibancadas retráteis 360°',
    summary:
      'Principal arena coberta multiuso do Brasil na Barra Olímpica, famosa pela acústica de ponta, 54 camarotes corporativos e arquibancadas retráteis em 360°.',
    hasCutaway: true,
    hotspots: [
      {
        id: 'cupula',
        number: 1,
        title: 'Cúpula Metálica & Rigging',
        description:
          'Teto totalmente fechado e climatizado preparado para cargas elevadas de som, luz e telões. Ative "Corte aberto" para ver o interior.',
        position: [0, 15.8, 0],
        cameraYaw: 0.45,
        cameraPitch: 0.76,
        cameraDist: 56,
      },
      {
        id: 'camarotes',
        number: 2,
        title: 'Nível 2 — 54 Camarotes',
        description:
          'Anel intermediário envidraçado abrigando 54 camarotes corporativos com visão privilegiada da quadra central.',
        position: [-18.5, 7.2, 4],
        cameraYaw: -1.1,
        cameraPitch: 0.36,
        cameraDist: 54,
      },
      {
        id: 'quadra',
        number: 3,
        title: 'Quadra Central 40×60m',
        description:
          'Vão livre de 2.400 m² no nível 0 capaz de receber basquete (NBA), UFC, shows internacionais e campeonatos mundiais de esports.',
        position: [0, 1.4, 0],
        cameraYaw: 0.25,
        cameraPitch: 0.9,
        cameraDist: 44,
      },
      {
        id: 'jumbotron',
        number: 4,
        title: 'Jumbotron Central 360°',
        description:
          'Placar/telão de quatro faces suspenso exatamente sobre o centro da quadra para visibilidade total das arquibancadas retráteis.',
        position: [0, 10.2, 0],
        cameraYaw: -0.45,
        cameraPitch: 0.62,
        cameraDist: 46,
      },
    ],
  },
};
