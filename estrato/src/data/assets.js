// Controle central de imagens da ESTRATO.
// Quando gerar as fotos reais no Google Flow e salvá-las em public/looks e public/loja,
// troque USAR_FOTOS_REAIS para true.

export const USAR_FOTOS_REAIS = true;

const base = import.meta.env?.BASE_URL || './';

export const assetUrl = {
  lookRecorte: (id, larg = 1024) =>
    USAR_FOTOS_REAIS
      ? `${base}looks/${id}/recorte-${larg}.webp`
      : `${base}placeholders/looks/${id}.svg`,

  lookProduto: (id, n) =>
    USAR_FOTOS_REAIS
      ? `${base}looks/${id}/produto-${n}.webp`
      : `${base}placeholders/pecas/${id}-${n}.svg`,

  pecaCard: (chave) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/pecas/${chave}.webp`
      : `${base}placeholders/pecas/${chave}.svg`,

  pecaLargo: (chave) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/pecas/${chave}-largo.webp`
      : `${base}placeholders/pecas/${chave}-largo.svg`,

  araraFoto: (chave, lado) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/arara/${chave}-${lado}.webp`
      : `${base}placeholders/arara/${chave}-${lado}.svg`,

  movimentoDesktop: (id, larg = 1920) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/movimento/${id}-${larg}.webp`
      : `${base}placeholders/movimento/${id}.svg`,

  movimentoCelular: (id) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/movimento/${id}-celular.webp`
      : `${base}placeholders/movimento/${id}-celular.svg`,

  ruaDesktop: (id, larg = 1920) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/rua/${id}-${larg}.webp`
      : `${base}placeholders/rua/${id}.svg`,

  ruaRetrato: (id) =>
    USAR_FOTOS_REAIS
      ? `${base}loja/rua/${id}-retrato.webp`
      : `${base}placeholders/rua/${id}-retrato.svg`,
};
