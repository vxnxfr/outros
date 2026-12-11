// Camada de serviço de checkout da ESTRATO com validação estrita e proteções anti-abuso.
// Em produção, conecte processarPedido() a um endpoint HTTPS com Stripe Checkout / Mercado Pago.

const CUPONS = {
  ESTRATO10: { tipo: 'percentual', valor: 0.1, rotulo: '10% off na coleção' },
  FRETEGRATIS: { tipo: 'frete', valor: 0, rotulo: 'Frete grátis' },
};

const JANELA_CUPOM_MS = 60_000;
const MAX_TENTATIVAS_CUPOM = 6;
let tentativasCupom = [];
let ultimoEnvioPedido = 0;

export function validarCpf(cpfBruto) {
  const cpf = String(cpfBruto || '').replace(/\D/g, '');
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let dv1 = (soma * 10) % 11;
  if (dv1 === 10) dv1 = 0;
  if (dv1 !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  let dv2 = (soma * 10) % 11;
  if (dv2 === 10) dv2 = 0;
  return dv2 === Number(cpf[10]);
}

export function validarLuhn(numeroBruto) {
  const digits = String(numeroBruto || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let soma = 0;
  let dobrar = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (dobrar) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    soma += n;
    dobrar = !dobrar;
  }
  return soma % 10 === 0;
}

export function validarValidadeCartao(mmAa) {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(mmAa || '').trim());
  if (!m) return false;
  const mes = Number(m[1]);
  const ano = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  const agora = new Date();
  const anoAtual = agora.getFullYear();
  const mesAtual = agora.getMonth() + 1;
  return ano > anoAtual || (ano === anoAtual && mes >= mesAtual);
}

export function validarCupom(codigo, agora = Date.now()) {
  tentativasCupom = tentativasCupom.filter(ts => agora - ts < JANELA_CUPOM_MS);
  if (tentativasCupom.length >= MAX_TENTATIVAS_CUPOM) {
    return {
      valido: false,
      bloqueado: true,
      erro: 'Muitas tentativas de cupom. Aguarde 1 minuto antes de tentar novamente.',
    };
  }
  tentativasCupom.push(agora);

  const norm = String(codigo || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
  if (!norm) return { valido: false, erro: 'Digite um cupom.' };
  const regra = Object.hasOwn(CUPONS, norm) ? CUPONS[norm] : null;
  if (!regra) return { valido: false, erro: 'Cupom não encontrado. Experimente ESTRATO10 ou FRETEGRATIS.' };
  return { valido: true, codigo: norm, ...regra };
}

export function resetarRateLimitCupom() {
  tentativasCupom = [];
}

const limparTextoApi = (v, max = 120) =>
  String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);

export async function buscarCep(cepBruto) {
  const digits = String(cepBruto || '').replace(/\D/g, '');
  if (!/^\d{8}$/.test(digits)) {
    throw new Error('CEP inválido. Informe 8 dígitos.');
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const resp = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: ctrl.signal,
      referrerPolicy: 'no-referrer',
    });
    if (!resp.ok) throw new Error('Não foi possível consultar o CEP.');
    const data = await resp.json();
    if (data.erro) throw new Error('CEP não encontrado.');
    return {
      cep: digits.replace(/(\d{5})(\d{3})/, '$1-$2'),
      rua: limparTextoApi(data.logradouro, 120),
      bairro: limparTextoApi(data.bairro, 80),
      cidade: limparTextoApi(data.localidade, 80),
      uf: limparTextoApi(data.uf, 2).toUpperCase(),
    };
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Tempo esgotado ao consultar o CEP. Preencha manualmente.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function calcularFrete({ subtotal, cupom, cep }) {
  const freteGratis = subtotal >= 700 || cupom?.tipo === 'frete';
  const regiaoSP = String(cep || '').replace(/\D/g, '').startsWith('0');
  const valorPadrao = freteGratis ? 0 : regiaoSP ? 18.9 : 24.9;
  const valorExpresso = regiaoSP ? 29.9 : 42.9;

  return [
    {
      id: 'padrao',
      nome: 'Envio Padrão',
      prazo: regiaoSP ? '2–3 dias úteis' : '4–6 dias úteis',
      valor: valorPadrao,
    },
    {
      id: 'expresso',
      nome: 'Envio Expresso',
      prazo: regiaoSP ? '1 dia útil' : '2–3 dias úteis',
      valor: valorExpresso,
    },
  ];
}

export function gerarCodigoPix(numeroPedido, total) {
  const valor = Number(total).toFixed(2);
  return `00020126580014BR.GOV.BCB.PIX0136pagamentos@estrato-atelie.com.br520400005303986540${valor.length}${valor}5802BR5913ESTRATO SP6009SAO PAULO62140510${numeroPedido}6304A1F9`;
}

export function gerarLinhaDigitavel(numeroPedido) {
  const num = numeroPedido.replace(/\D/g, '').padStart(6, '0');
  return `34191.79001 01043.510047 91020.150008 7 ${num}00004890`;
}

export function qrCodeSvgDeterministico(semente) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < semente.length; i++) {
    hash ^= semente.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const finder = (ox, oy) => {
    rects.push(`<rect x="${ox}" y="${oy}" width="7" height="7" fill="#181715"/>`);
    rects.push(`<rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" fill="#FAF7F0"/>`);
    rects.push(`<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#181715"/>`);
  };
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder =
        (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
      if (inFinder) continue;
      hash ^= (x * 31 + y * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 3) & 1) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#181715"/>`);
      }
    }
  }
  return `<svg class="pix-qr" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges" aria-label="QR Code Pix">${rects.join('')}</svg>`;
}

export async function processarPedido({ itens, subtotal, descontoCupom, descontoPix, frete, total, cliente, endereco, pagamento }) {
  const agora = Date.now();
  if (agora - ultimoEnvioPedido < 2000) {
    throw new Error('Aguarde alguns segundos antes de enviar novamente.');
  }
  ultimoEnvioPedido = agora;

  await new Promise(r => setTimeout(r, 420));

  const rand = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(rand);
  } else {
    rand[0] = Math.floor(Math.random() * 900000);
  }
  const numero = `EST-${String(100000 + (rand[0] % 900000))}`;

  return {
    numero,
    criadoEm: new Date().toISOString(),
    itens,
    subtotal,
    descontoCupom,
    descontoPix,
    frete,
    total,
    cliente: {
      nome: limparTextoApi(cliente.nome, 100),
      email: limparTextoApi(cliente.email, 120),
    },
    endereco: {
      cep: limparTextoApi(endereco.cep, 10),
      rua: limparTextoApi(endereco.rua, 120),
      numero: limparTextoApi(endereco.numero, 20),
      complemento: limparTextoApi(endereco.complemento, 60),
      bairro: limparTextoApi(endereco.bairro, 80),
      cidade: limparTextoApi(endereco.cidade, 80),
      uf: limparTextoApi(endereco.uf, 2),
    },
    pagamento: {
      metodo: pagamento.metodo,
      parcelas: pagamento.parcelas,
      finalCartao: pagamento.finalCartao,
    },
    pixCopiaCola: pagamento.metodo === 'pix' ? gerarCodigoPix(numero, total) : null,
    boletoLinha: pagamento.metodo === 'boleto' ? gerarLinhaDigitavel(numero) : null,
  };
}
