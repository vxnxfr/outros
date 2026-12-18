import { Barbeiro, Servico } from './types';

/**
 * Mapeamento de imagens em miniatura para os serviços da Barbearia Val
 */
export function getServiceImage(nomeOuCategoria: string): string {
  const norm = (nomeOuCategoria || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (norm.includes('pezinho') || norm.includes('acabamento')) {
    return '/images/servico-pezinho.jpg';
  }
  if (norm.includes('corte + barba') || norm.includes('corte e barba') || norm.includes('combo')) {
    return '/images/servico-corte-barba.jpg';
  }
  if (norm.includes('barba')) {
    return '/images/servico-barba.jpg';
  }
  if (norm.includes('infantil') || norm.includes('crianca') || norm.includes('kids')) {
    return '/images/servico-infantil.jpg';
  }
  if (norm.includes('luzes') || norm.includes('mechas') || norm.includes('reflexo')) {
    return '/images/servico-luzes.jpg';
  }
  if (norm.includes('platinado') || norm.includes('nevou') || norm.includes('branco')) {
    return '/images/servico-platinado.jpg';
  }
  if (norm.includes('progressiva') || norm.includes('alisamento')) {
    return '/images/servico-progressiva.jpg';
  }
  if (norm.includes('relaxamento') || norm.includes('ondas') || norm.includes('cachos')) {
    return '/images/servico-relaxamento.jpg';
  }

  return '/images/servico-corte.jpg';
}

export interface ServiceEditorialMeta {
  toolSrc: string;
  toolAlt: string;
  subtitulo: string;
  indicacaoBarbeiro: 'val' | 'heitor' | 'ambos';
}

/**
 * Metadados autorais para o cardápio editorial: associa cada serviço
 * da Barbearia Val a sua ferramenta de ofício e descrição clássica.
 */
export function getServiceEditorialMeta(nome: string, categoria?: string): ServiceEditorialMeta {
  const norm = `${nome} ${categoria || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (norm.includes('pezinho') || norm.includes('acabamento')) {
    return {
      toolSrc: '/images/ferramentas/navalha.webp',
      toolAlt: 'Navalha clássica de acabamento',
      subtitulo: 'Contorno de nuca, orelhas e costeletas alinhado na navalha entre um corte e outro.',
      indicacaoBarbeiro: 'ambos',
    };
  }

  if (norm.includes('corte + barba') || norm.includes('corte e barba') || norm.includes('combo')) {
    return {
      toolSrc: '/images/ferramentas/aparador.webp',
      toolAlt: 'Aparador profissional de precisão',
      subtitulo: 'Ritual completo: corte tradicional ou degradê somado à barboterapia na mesma cadeira.',
      indicacaoBarbeiro: 'ambos',
    };
  }

  if (norm.includes('barba')) {
    return {
      toolSrc: '/images/ferramentas/pincel.webp',
      toolAlt: 'Pincel clássico de barbearia',
      subtitulo: 'Toalha quente aromática, espuma cremosa no pincel e desenho limpo na navalha.',
      indicacaoBarbeiro: 'val',
    };
  }

  if (norm.includes('platinado')) {
    return {
      toolSrc: '/images/ferramentas/pincel.webp',
      toolAlt: 'Pincel técnico para colorimetria',
      subtitulo: 'Descoloração global controlada, matização perolada e corte completo com acabamento.',
      indicacaoBarbeiro: 'heitor',
    };
  }

  if (norm.includes('luzes') || norm.includes('mechas')) {
    return {
      toolSrc: '/images/ferramentas/pente.webp',
      toolAlt: 'Pente fino de separação e mechas',
      subtitulo: 'Reflexos ou luzes com abertura limpa de tom e corte personalizado na sequência.',
      indicacaoBarbeiro: 'heitor',
    };
  }

  if (norm.includes('progressiva') || norm.includes('relaxamento')) {
    return {
      toolSrc: '/images/ferramentas/pente.webp',
      toolAlt: 'Pente profissional de alinhamento',
      subtitulo: 'Controle de volume, alinhamento dos fios e redução de frizz com produtos de linha.',
      indicacaoBarbeiro: 'heitor',
    };
  }

  if (norm.includes('infantil') || norm.includes('crianca')) {
    return {
      toolSrc: '/images/ferramentas/tesoura.webp',
      toolAlt: 'Tesoura profissional fio laser',
      subtitulo: 'Atendimento paciente em clima familiar para pequenos cavalheiros saírem no estilo.',
      indicacaoBarbeiro: 'val',
    };
  }

  return {
    toolSrc: '/images/ferramentas/maquina.webp',
    toolAlt: 'Máquina de corte clássica',
    subtitulo: 'Do social clássico na tesoura ao degradê navalhado limpo, finalizado sem pressa.',
    indicacaoBarbeiro: 'ambos',
  };
}

/**
 * Fallback espelhado exatamente no database/seed.sql caso o SQL Server
 * esteja temporariamente offline durante SSR/build.
 */
export const SERVICOS_PADRAO_VAL: Servico[] = [
  { id: 1, nome: 'Corte Masculino', categoria: 'Cortes', preco: 40, duracao_min: 60, ativo: true },
  { id: 2, nome: 'Barba', categoria: 'Barba', preco: 40, duracao_min: 30, ativo: true },
  { id: 3, nome: 'Corte + Barba', categoria: 'Combos', preco: 65, duracao_min: 90, ativo: true },
  { id: 4, nome: 'Corte Infantil', categoria: 'Cortes', preco: 35, duracao_min: 60, ativo: true },
  { id: 5, nome: 'Pézinho', categoria: 'Acabamento', preco: 20, duracao_min: 20, ativo: true },
  { id: 6, nome: 'Corte + Luzes', categoria: 'Química', preco: 130, duracao_min: 90, ativo: true },
  { id: 7, nome: 'Corte + Progressiva', categoria: 'Química', preco: 80, duracao_min: 90, ativo: true },
  { id: 8, nome: 'Corte + Relaxamento', categoria: 'Química', preco: 65, duracao_min: 60, ativo: true },
  { id: 9, nome: 'Corte + Platinado', categoria: 'Química', preco: 160, duracao_min: 120, ativo: true },
  { id: 10, nome: 'Relaxamento', categoria: 'Química', preco: 35, duracao_min: 60, ativo: true },
];

export const BARBEIROS_PADRAO_VAL: Barbeiro[] = [
  {
    id: 1,
    nome: 'Val',
    foto_url: '/images/barbeiro-val.jpg',
    bio: 'Mestre Barbeiro fundador, especialista em cortes clássicos e barboterapia.',
    ativo: true,
  },
  {
    id: 2,
    nome: 'Heitor',
    foto_url: '/images/barbeiro-heitor.jpg',
    bio: 'Barbeiro especialista em degradês modernos, barba alinhada e químicas.',
    ativo: true,
  },
];
