// Identidade, textos e símbolos SVG exclusivos da marca ESTRATO.
export const marca = {
  nome: 'ESTRATO',
  subtituloMarca: 'Camadas de vestir',

  // Três camadas horizontais deslocadas ("estratos"): concreto, tecido e sombra.
  logo: {
    viewBox: '0 0 120 48',
    d: 'M16 6H116V16H16ZM8 19H104V29H8ZM0 32H92V42H0Z',
  },

  rodape: {
    viewBox: '0 0 1200 180',
    d: 'M160 20H1200V62H160ZM80 74H1100V116H80ZM0 128H980V170H0Z',
  },

  titulo: 'Entre o corpo e a cidade',
  apoio: {
    mouse: 'Quatro looks autorais, peça por peça. Clique no modelo do centro.',
    toque: 'Quatro looks autorais, peça por peça. Toque no modelo do centro.',
  },

  foco: {
    sobretitulo: (n, total) => `${n} / ${total}`,
    legenda: 'TOQUE OU PASSE NOS PONTOS PARA VER A PEÇA',
    fechar: 'Fechar o look',
  },

  painel: {
    titulo: 'Peças do look',
    rotulos: ['Parte superior', 'Parte inferior', 'Calçado'],
    adicionar: 'Adicionar à sacola',
    fechoTitulo: 'Leve o look completo',
    fechoFrase: '10% de desconto no conjunto',
    botao: 'Adicionar look completo',
    botaoFeito: 'Look na sacola',
  },

  sacola: {
    titulo: 'Sua sacola',
    vazia: 'Sua sacola está vazia. Escolha um tamanho e toque no + de qualquer peça.',
    total: 'Subtotal',
    pecas: n => (n === 1 ? '1 peça' : `${n} peças`),
    conjunto: 'Look completo (−10%)',
    voltar: 'Continuar comprando',
    finalizar: 'Finalizar compra',
    remover: 'Remover da sacola',
  },

  checkout: {
    titulo: 'Finalizar pedido',
    etapas: ['Sacola', 'Entrega', 'Pagamento', 'Confirmação'],
    cuponsDica: 'Cupons ativos: ESTRATO10 (10% off) · FRETEGRATIS',
  },

  nav: [
    { rotulo: 'Provador', acao: 'looks' },
    { rotulo: 'Ateliê', acao: 'arara' },
    { rotulo: 'Vitrine', acao: 'vitrine' },
    { rotulo: 'Editorial', acao: 'editorial' },
  ],

  cursor: { ver: 'INSPECIONAR', arrastar: 'DESLIZAR' },
  trilho: { anterior: 'Look anterior', proximo: 'Próximo look', pausar: 'Pausar', tocar: 'Tocar' },

  loja: {
    manifesto: [
      { logo: true },
      ' Desenhamos roupa como quem sobrepõe ',
      { sublinhado: 'camadas de pedra e tecido' },
      ': concreto quente, algodão pesado, corte amplo que deixa o vento passar entre o corpo e o edifício. Tecido que sustenta o dia na praça, atravessa o viaduto e entra na galeria sem pedir licença.',
    ],

    arara: {
      titulo: 'Direto do ateliê',
      frase: 'As quatro peças de cima em detalhe. Arraste na barra, vire para ver as costas e escolha o seu tamanho.',
      fraseToque: 'As quatro peças de cima em detalhe. Arraste na barra, toque para virar e toque de novo para abrir.',
      lista: 'Peças do ateliê',
      dica: 'Setas para navegar pelas peças, Enter para abrir',
      frente: 'Ver frente',
      costas: 'Ver costas',
      girar: 'Arraste para os lados para inspecionar frente e costas.',
      adicionar: 'Adicionar à sacola',
      adicionado: 'Adicionado',
      verNoLook: 'Ver no provador',
      fechar: 'Devolver ao ateliê',
      doLook: nome => `Look ${nome}`,
    },

    categorias: {
      rotulo: '(01) — Acervo',
      frase: 'Seis categorias e doze peças essenciais, todas vestidas nos looks do provador. Escolha uma para filtrar a vitrine.',
      lista: 'Categorias da loja',
    },

    vitrine: {
      titulo: 'Pronto para sair',
      frase: 'Seleção completa com envio imediato de São Paulo para todo o Brasil. Frete grátis acima de R$ 700.',
      filtros: 'Filtrar vitrine',
      anterior: 'Peças anteriores',
      proximo: 'Próximas peças',
      adicionar: 'Adicionar à sacola',
      adicionado: 'Na sacola',
      verNoLook: 'Ver no provador',
      doLook: nome => `Look ${nome}`,
    },

    rua: {
      titulo: 'Em escala urbana',
      frase: 'As peças nos espaços de concreto, pedra e luz natural que deram forma à coleção. Toque num ponto para comprar.',
      anterior: 'Cena anterior',
      proximo: 'Próxima cena',
      adicionado: 'Adicionado',
    },

    rodape: {
      titulo: 'Próximo lote?\nVocê entra antes.',
      frase: 'Avisamos apenas quando uma nova tiragem chega ao ateliê.',
      campo: 'Seu melhor e-mail',
      botao: 'Entrar na lista',
      feito: 'Confirmado. Você receberá o próximo aviso.',
      erro: 'Digite um e-mail válido para continuar.',
      colunas: [
        { titulo: 'Coleção', links: ['Provador', 'Ateliê', 'Vitrine', 'Lookbook'] },
        { titulo: 'Atendimento', links: ['Envio e Prazos', 'Trocas em 30 dias', 'Guia de Medidas', 'Fale com o Ateliê'] },
        { titulo: 'Canais', links: ['Instagram', 'TikTok', 'Editorial', 'São Paulo — SP'] },
      ],
      legal: '© 2026 ESTRATO Ateliê · Streetwear Autoral Brasileiro',
      assinatura: 'Camadas de vestir',
      topo: 'Voltar ao topo',
    },
  },
};
