import { marca } from '../data/marca.js';
import { looks, precoConjunto, reais } from '../data/looks.js';
import { $, esc, MAIS, MENOS, SETA_DIR, SETA_ESQ, CHECK, X } from '../dom.js';
import { assinar, ler, alterarQtd, removerItem, registrarPedido, fecharCheckout } from '../estado.js';
import { pausarLenis } from '../motion/lenis.js';
import {
  buscarCep,
  calcularFrete,
  validarCupom,
  validarCpf,
  validarLuhn,
  validarValidadeCartao,
  processarPedido,
  qrCodeSvgDeterministico,
} from '../services/checkout.js';
import { totalSacola } from './painel.js';

export function montarCheckout(raiz) {
  let etapa = 0; // 0 Sacola, 1 Entrega, 2 Pagamento, 3 Confirmação
  let cupom = null;
  let cupomMsg = '';
  let freteId = 'padrao';
  let metodoPag = 'pix';
  let parcelas = '1';
  let carregandoCep = false;
  let erroGeral = '';
  let pedidoFinal = null;
  let enviando = false;

  const formDados = {
    nome: '',
    email: '',
    cpf: '',
    telefone: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: '',
    cartaoNum: '',
    cartaoNome: '',
    cartaoVal: '',
    cartaoCvv: '',
  };

  function calcValores(s) {
    const sub = totalSacola(s);
    const descCupom = cupom?.tipo === 'percentual' ? Math.round(sub * cupom.valor * 100) / 100 : 0;
    const fretes = calcularFrete({ subtotal: sub - descCupom, cupom, cep: formDados.cep });
    const freteAtual = fretes.find(f => f.id === freteId) || fretes[0];
    const base = Math.max(0, sub - descCupom) + freteAtual.valor;
    const descPix = metodoPag === 'pix' ? Math.round(Math.max(0, sub - descCupom) * 0.05 * 100) / 100 : 0;
    const total = Math.max(0, base - descPix);
    return { sub, descCupom, fretes, freteAtual, descPix, total };
  }

  function render() {
    const s = ler();
    raiz.classList.toggle('is-aberto', s.checkoutAberto);
    raiz.setAttribute('aria-hidden', String(!s.checkoutAberto));
    pausarLenis(s.checkoutAberto);
    if (!s.checkoutAberto) return;

    const vals = calcValores(s);

    const etapasHTML = marca.checkout.etapas
      .map(
        (nome, i) => `
      <span class="chk-passo ${i === etapa ? 'is-ativo' : ''} ${i < etapa ? 'is-feito' : ''}">
        <i>0${i + 1}</i><span>${esc(nome)}</span>
      </span>`,
      )
      .join('');

    let corpoHTML = '';

    if (etapa === 0) {
      const lista = s.sacola.length
        ? s.sacola
            .map((item) => {
              const l = looks.find(x => x.id === item.look);
              const conj = item.tipo === 'conjunto';
              const p = conj ? l.pecas[0] : l.pecas[item.n - 1];
              const preco = conj ? precoConjunto(l) : p.preco;
              return `
              <li class="chk-item">
                <img class="chk-item-img" src="${p.foto}" alt="" />
                <div class="chk-item-info">
                  <p class="chk-item-nome">${esc(conj ? `Look ${l.nome}` : p.nome)}</p>
                  <p class="chk-item-meta">${esc(conj ? 'Look completo (−10%)' : l.nome)} · Tam. <strong>${esc(item.tamanho)}</strong></p>
                  <button class="chk-remover" type="button" data-chk-rem="${esc(item.chave)}">Remover</button>
                </div>
                <div class="chk-item-dir">
                  <div class="sacola-qtd-ctrl">
                    <button class="qtd-btn" type="button" data-chk-qtd="-1" data-chave="${esc(item.chave)}">${MENOS}</button>
                    <span class="qtd-num">${item.qtd}</span>
                    <button class="qtd-btn" type="button" data-chk-qtd="1" data-chave="${esc(item.chave)}">${MAIS}</button>
                  </div>
                  <p class="chk-item-preco">${reais(preco * item.qtd)}</p>
                </div>
              </li>`;
            })
            .join('')
        : '<li class="chk-vazio">Sua sacola está vazia. Adicione peças na loja para continuar.</li>';

      corpoHTML = `
        <div class="chk-col">
          <h3 class="chk-sub">Itens do pedido</h3>
          <ul class="chk-lista">${lista}</ul>
          <div class="chk-cupom">
            <label class="chk-label" for="chk-cupom-input">Cupom promocional</label>
            <div class="chk-cupom-linha">
              <input id="chk-cupom-input" class="chk-input" type="text" placeholder="Ex: ESTRATO10 ou FRETEGRATIS" value="${esc(cupom?.codigo || '')}" data-cupom-input />
              <button class="botao-secundario" type="button" data-aplicar-cupom>Aplicar</button>
            </div>
            <p class="chk-dica">${esc(cupomMsg || marca.checkout.cuponsDica)}</p>
          </div>
        </div>`;
    } else if (etapa === 1) {
      corpoHTML = `
        <div class="chk-col">
          <h3 class="chk-sub">Dados pessoais</h3>
          <div class="chk-grid-2">
            <label class="chk-field"><span>Nome completo *</span><input class="chk-input" data-bind="nome" value="${esc(formDados.nome)}" placeholder="Seu nome" maxlength="100" /></label>
            <label class="chk-field"><span>E-mail *</span><input class="chk-input" type="email" data-bind="email" value="${esc(formDados.email)}" placeholder="voce@email.com" maxlength="120" /></label>
            <label class="chk-field"><span>CPF *</span><input class="chk-input" data-bind="cpf" value="${esc(formDados.cpf)}" placeholder="000.000.000-00" maxlength="14" /></label>
            <label class="chk-field"><span>WhatsApp / Telefone *</span><input class="chk-input" data-bind="telefone" value="${esc(formDados.telefone)}" placeholder="(11) 99999-9999" maxlength="15" /></label>
          </div>

          <h3 class="chk-sub">Endereço de entrega</h3>
          <div class="chk-grid-cep">
            <label class="chk-field"><span>CEP *</span><input class="chk-input" data-bind="cep" value="${esc(formDados.cep)}" placeholder="00000-000" maxlength="9" /></label>
            <button class="botao-secundario chk-cep-btn" type="button" data-buscar-cep>${carregandoCep ? 'Buscando...' : 'Buscar CEP'}</button>
          </div>
          <div class="chk-grid-2">
            <label class="chk-field chk-span-2"><span>Rua / Avenida *</span><input class="chk-input" data-bind="rua" value="${esc(formDados.rua)}" maxlength="120" /></label>
            <label class="chk-field"><span>Número *</span><input class="chk-input" data-bind="numero" value="${esc(formDados.numero)}" maxlength="20" /></label>
            <label class="chk-field"><span>Complemento</span><input class="chk-input" data-bind="complemento" value="${esc(formDados.complemento)}" placeholder="Apto, bloco" maxlength="60" /></label>
            <label class="chk-field"><span>Bairro *</span><input class="chk-input" data-bind="bairro" value="${esc(formDados.bairro)}" maxlength="80" /></label>
            <label class="chk-field"><span>Cidade / UF *</span>
              <div class="chk-cidade-uf">
                <input class="chk-input" data-bind="cidade" value="${esc(formDados.cidade)}" placeholder="Cidade" maxlength="80" />
                <input class="chk-input chk-uf" data-bind="uf" value="${esc(formDados.uf)}" placeholder="UF" maxlength="2" />
              </div>
            </label>
          </div>

          <h3 class="chk-sub">Modalidade de frete</h3>
          <div class="chk-fretes">
            ${vals.fretes
              .map(
                f => `
              <label class="chk-frete-opt ${f.id === freteId ? 'is-ativo' : ''}">
                <input type="radio" name="frete" value="${f.id}" ${f.id === freteId ? 'checked' : ''} data-frete />
                <div>
                  <strong>${esc(f.nome)}</strong>
                  <span>${esc(f.prazo)}</span>
                </div>
                <span class="chk-frete-val">${f.valor === 0 ? 'Grátis' : reais(f.valor)}</span>
              </label>`,
              )
              .join('')}
          </div>
        </div>`;
    } else if (etapa === 2) {
      const pagCorpo =
        metodoPag === 'pix'
          ? `<div class="chk-pag-box">
               <p class="chk-pag-destaque">5% de desconto aplicado automaticamente no Pix.</p>
               <p>Ao confirmar, geramos o QR Code e o código Copia e Cola instantaneamente. Aprovação imediata e envio priorizado.</p>
             </div>`
          : metodoPag === 'cartao'
            ? `<div class="chk-grid-2">
                 <label class="chk-field chk-span-2"><span>Número do cartão *</span><input class="chk-input" data-bind="cartaoNum" value="${esc(formDados.cartaoNum)}" placeholder="0000 0000 0000 0000" maxlength="19" inputmode="numeric" /></label>
                 <label class="chk-field chk-span-2"><span>Nome impresso no cartão *</span><input class="chk-input" data-bind="cartaoNome" value="${esc(formDados.cartaoNome)}" placeholder="COMO NO CARTÃO" maxlength="60" /></label>
                 <label class="chk-field"><span>Validade *</span><input class="chk-input" data-bind="cartaoVal" value="${esc(formDados.cartaoVal)}" placeholder="MM/AA" maxlength="5" inputmode="numeric" /></label>
                 <label class="chk-field"><span>CVV *</span><input class="chk-input" type="password" data-bind="cartaoCvv" value="${esc(formDados.cartaoCvv)}" placeholder="123" maxlength="4" autocomplete="off" inputmode="numeric" /></label>
                 <label class="chk-field chk-span-2"><span>Parcelamento</span>
                   <select class="chk-input" data-parcelas>
                     ${[1, 2, 3, 4, 5, 6]
                       .map(n => `<option value="${n}" ${String(n) === parcelas ? 'selected' : ''}>${n}× de ${reais(vals.total / n)} sem juros</option>`)
                       .join('')}
                   </select>
                 </label>
               </div>`
            : `<div class="chk-pag-box">
                 <p class="chk-pag-destaque">Boleto bancário com vencimento em 3 dias úteis.</p>
                 <p>A compensação ocorre em até 1 dia útil após o pagamento e seu pedido entra imediatamente em separação.</p>
               </div>`;

      corpoHTML = `
        <div class="chk-col">
          <h3 class="chk-sub">Forma de pagamento</h3>
          <div class="chk-tabs">
            <button class="chk-tab ${metodoPag === 'pix' ? 'is-ativo' : ''}" type="button" data-pag-metodo="pix">Pix (−5%)</button>
            <button class="chk-tab ${metodoPag === 'cartao' ? 'is-ativo' : ''}" type="button" data-pag-metodo="cartao">Cartão de Crédito</button>
            <button class="chk-tab ${metodoPag === 'boleto' ? 'is-ativo' : ''}" type="button" data-pag-metodo="boleto">Boleto</button>
          </div>
          ${pagCorpo}
        </div>`;
    } else if (etapa === 3 && pedidoFinal) {
      const p = pedidoFinal;
      const detalhePag =
        p.pagamento.metodo === 'pix'
          ? `<div class="chk-pix-conf">
               ${qrCodeSvgDeterministico(p.numero)}
               <div class="chk-pix-codigo">
                 <p><strong>Pix Copia e Cola</strong></p>
                 <code data-copiar-alvo>${esc(p.pixCopiaCola)}</code>
                 <button class="botao-secundario" type="button" data-copiar>Copiar código Pix</button>
               </div>
             </div>`
          : p.pagamento.metodo === 'boleto'
            ? `<div class="chk-pix-codigo">
                 <p><strong>Linha digitável do boleto</strong></p>
                 <code data-copiar-alvo>${esc(p.boletoLinha)}</code>
                 <button class="botao-secundario" type="button" data-copiar>Copiar linha digitável</button>
               </div>`
            : `<p class="chk-pag-destaque">Pagamento aprovado no cartão final ${esc(p.pagamento.finalCartao)} em ${p.pagamento.parcelas}× sem juros.</p>`;

      corpoHTML = `
        <div class="chk-confirmacao">
          <span class="chk-ok-badge">${CHECK} Pedido confirmado</span>
          <h3 class="chk-ok-num">#${esc(p.numero)}</h3>
          <p class="chk-ok-frase">Obrigado, ${esc(p.cliente.nome)}. Enviamos os detalhes para <strong>${esc(p.cliente.email)}</strong>.</p>
          ${detalhePag}
          <div class="chk-ok-resumo">
            <p><strong>Entrega:</strong> ${esc(p.endereco.rua)}, ${esc(p.endereco.numero)} — ${esc(p.endereco.cidade)}/${esc(p.endereco.uf)} (${esc(p.frete.prazo)})</p>
            <p><strong>Total pago:</strong> ${reais(p.total)}</p>
          </div>
          <button class="botao" type="button" data-chk-fechar><span>Voltar para a loja</span>${SETA_DIR}</button>
        </div>`;
    }

    const resumoLateral =
      etapa < 3
        ? `
      <aside class="chk-resumo">
        <h3 class="chk-sub">Resumo</h3>
        <dl class="chk-totais">
          <div><dt>Subtotal</dt><dd>${reais(vals.sub)}</dd></div>
          ${vals.descCupom > 0 ? `<div class="is-desconto"><dt>Cupom (${esc(cupom.codigo)})</dt><dd>− ${reais(vals.descCupom)}</dd></div>` : ''}
          <div><dt>Frete (${esc(vals.freteAtual.nome)})</dt><dd>${vals.freteAtual.valor === 0 ? 'Grátis' : reais(vals.freteAtual.valor)}</dd></div>
          ${vals.descPix > 0 ? `<div class="is-desconto"><dt>Desconto Pix (5%)</dt><dd>− ${reais(vals.descPix)}</dd></div>` : ''}
          <div class="is-total"><dt>Total</dt><dd>${reais(vals.total)}</dd></div>
        </dl>
        ${erroGeral ? `<p class="chk-erro" role="alert">${esc(erroGeral)}</p>` : ''}
        <div class="chk-nav-botoes">
          ${etapa > 0 ? `<button class="botao-secundario" type="button" data-voltar-etapa>${SETA_ESQ} Voltar</button>` : ''}
          ${
            etapa < 2
              ? `<button class="botao" type="button" data-avancar-etapa ${s.sacola.length === 0 ? 'disabled' : ''}><span>Continuar</span>${SETA_DIR}</button>`
              : `<button class="botao botao--acento" type="button" data-confirmar-pedido ${enviando ? 'disabled' : ''}><span>${enviando ? 'Processando...' : 'Confirmar pedido'}</span>${SETA_DIR}</button>`
          }
        </div>
      </aside>`
        : '';

    raiz.innerHTML = `
      <div class="chk-caixa" role="dialog" aria-modal="true" aria-label="${esc(marca.checkout.titulo)}" data-lenis-prevent>
        <header class="chk-cabeca">
          <div>
            <p class="chk-marca">${esc(marca.nome)} · Checkout direto</p>
            <h2 class="chk-titulo">${esc(marca.checkout.titulo)}</h2>
          </div>
          <button class="icone-redondo" type="button" data-chk-fechar aria-label="Fechar checkout">${X}</button>
        </header>
        <div class="chk-passos">${etapasHTML}</div>
        <div class="chk-corpo ${etapa === 3 ? 'is-unico' : ''}">
          ${corpoHTML}
          ${resumoLateral}
        </div>
      </div>`;
  }

  assinar((s, antes) => {
    if (s.checkoutAberto && !antes.checkoutAberto) {
      etapa = 0;
      erroGeral = '';
      pedidoFinal = null;
    }
    if (s.checkoutAberto || antes.checkoutAberto) render();
  });

  raiz.addEventListener('input', (e) => {
    const bind = e.target.dataset.bind;
    if (!bind) return;
    let v = e.target.value;
    if (bind === 'cep') {
      v = v.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
      e.target.value = v;
    } else if (bind === 'cpf') {
      v = v
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      e.target.value = v;
    } else if (bind === 'cartaoNum') {
      v = v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      e.target.value = v;
    } else if (bind === 'cartaoVal') {
      v = v.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(\d)/, '$1/$2');
      e.target.value = v;
    } else if (bind === 'uf') {
      v = v.toUpperCase().slice(0, 2);
      e.target.value = v;
    }
    formDados[bind] = v;
  });

  raiz.addEventListener('change', (e) => {
    if (e.target.matches('[data-frete]')) {
      freteId = e.target.value;
      render();
    } else if (e.target.matches('[data-parcelas]')) {
      parcelas = e.target.value;
    }
  });

  raiz.addEventListener('click', async (e) => {
    if (e.target === raiz || e.target.closest('[data-chk-fechar]')) {
      fecharCheckout();
      return;
    }

    const qtdBtn = e.target.closest('[data-chk-qtd]');
    if (qtdBtn) {
      alterarQtd(qtdBtn.dataset.chave, Number(qtdBtn.dataset.chkQtd));
      return;
    }

    const remBtn = e.target.closest('[data-chk-rem]');
    if (remBtn) {
      removerItem(remBtn.dataset.chkRem);
      return;
    }

    if (e.target.closest('[data-aplicar-cupom]')) {
      const val = $('[data-cupom-input]', raiz)?.value;
      const res = validarCupom(val);
      if (res.valido) {
        cupom = res;
        cupomMsg = `Cupom ${res.codigo} aplicado: ${res.rotulo}.`;
      } else {
        cupom = null;
        cupomMsg = res.erro;
      }
      render();
      return;
    }

    if (e.target.closest('[data-buscar-cep]')) {
      erroGeral = '';
      carregandoCep = true;
      render();
      try {
        const end = await buscarCep(formDados.cep);
        Object.assign(formDados, end);
      } catch (err) {
        erroGeral = err.message || 'Erro ao buscar CEP. Preencha manualmente.';
      } finally {
        carregandoCep = false;
        render();
      }
      return;
    }

    const metodoBtn = e.target.closest('[data-pag-metodo]');
    if (metodoBtn) {
      metodoPag = metodoBtn.dataset.pagMetodo;
      erroGeral = '';
      render();
      return;
    }

    if (e.target.closest('[data-voltar-etapa]')) {
      erroGeral = '';
      etapa = Math.max(0, etapa - 1);
      render();
      return;
    }

    if (e.target.closest('[data-avancar-etapa]')) {
      erroGeral = '';
      if (etapa === 0) {
        if (!ler().sacola.length) {
          erroGeral = 'Adicione pelo menos uma peça à sacola.';
          render();
          return;
        }
        etapa = 1;
        render();
        return;
      }
      if (etapa === 1) {
        const obrigatorios = ['nome', 'email', 'cpf', 'telefone', 'cep', 'rua', 'numero', 'bairro', 'cidade', 'uf'];
        const faltando = obrigatorios.find(k => !String(formDados[k] || '').trim());
        if (faltando) {
          erroGeral = 'Preencha todos os campos obrigatórios (*) para continuar.';
          render();
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formDados.email)) {
          erroGeral = 'Confira o endereço de e-mail informado.';
          render();
          return;
        }
        if (!validarCpf(formDados.cpf)) {
          erroGeral = 'CPF inválido. Confira os dígitos informados.';
          render();
          return;
        }
        if (formDados.telefone.replace(/\D/g, '').length < 10) {
          erroGeral = 'Informe um telefone com DDD válido.';
          render();
          return;
        }
        etapa = 2;
        render();
      }
      return;
    }

    if (e.target.closest('[data-confirmar-pedido]')) {
      erroGeral = '';
      if (metodoPag === 'cartao') {
        if (!validarLuhn(formDados.cartaoNum)) {
          erroGeral = 'Número de cartão inválido. Confira os dígitos.';
          render();
          return;
        }
        if (!formDados.cartaoNome.trim()) {
          erroGeral = 'Informe o nome impresso no cartão.';
          render();
          return;
        }
        if (!validarValidadeCartao(formDados.cartaoVal)) {
          erroGeral = 'Data de validade inválida ou cartão vencido (MM/AA).';
          render();
          return;
        }
        if (formDados.cartaoCvv.replace(/\D/g, '').length < 3) {
          erroGeral = 'CVV inválido.';
          render();
          return;
        }
      }
      enviando = true;
      render();
      const s = ler();
      const vals = calcValores(s);
      try {
        pedidoFinal = await processarPedido({
          itens: s.sacola,
          subtotal: vals.sub,
          descontoCupom: vals.descCupom,
          descontoPix: vals.descPix,
          frete: vals.freteAtual,
          total: vals.total,
          cliente: { nome: formDados.nome, email: formDados.email, cpf: formDados.cpf, telefone: formDados.telefone },
          endereco: {
            cep: formDados.cep,
            rua: formDados.rua,
            numero: formDados.numero,
            complemento: formDados.complemento,
            bairro: formDados.bairro,
            cidade: formDados.cidade,
            uf: formDados.uf,
          },
          pagamento: {
            metodo: metodoPag,
            parcelas: metodoPag === 'cartao' ? Number(parcelas) : 1,
            finalCartao: metodoPag === 'cartao' ? formDados.cartaoNum.replace(/\D/g, '').slice(-4) : null,
          },
        });
        // Zera dados sensíveis de cartão da memória imediatamente após processar
        formDados.cartaoNum = '';
        formDados.cartaoNome = '';
        formDados.cartaoVal = '';
        formDados.cartaoCvv = '';
        registrarPedido(pedidoFinal);
        etapa = 3;
      } catch (err) {
        erroGeral = err.message || 'Não foi possível concluir o pedido.';
      } finally {
        enviando = false;
        render();
      }
      return;
    }

    const copiarBtn = e.target.closest('[data-copiar]');
    if (copiarBtn) {
      const txt = $('[data-copiar-alvo]', raiz)?.textContent || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      copiarBtn.textContent = 'Copiado!';
      setTimeout(() => {
        copiarBtn.textContent = metodoPag === 'pix' ? 'Copiar código Pix' : 'Copiar linha digitável';
      }, 1600);
    }
  });
}
