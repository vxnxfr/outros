import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './sections/checkout.css';

const UNIT_PRICE_CENTS = 59000;
const PIX_DISCOUNT_RATE = 0.05;
const MIN_QTY = 1;
const MAX_QTY = 5;

const state = {
  qty: 1,
  step: 1,
  payMethod: 'pix',
  isSubmitting: false,
  orderPlaced: false,
};

const formatBRL = (cents) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const onlyDigits = (v) => String(v || '').replace(/\D+/g, '');

function isValidCpf(raw) {
  const digits = onlyDigits(raw);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
  let d1 = (sum * 10) % 11;
  if (d1 === 10) d1 = 0;
  if (d1 !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i);
  let d2 = (sum * 10) % 11;
  if (d2 === 10) d2 = 0;
  return d2 === Number(digits[10]);
}

function isValidExpiry(raw) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(raw || '').trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

function maskCpf(v) {
  const d = onlyDigits(v).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

function maskPhone(v) {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 10) {
    return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
  }
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
}

function maskCep(v) {
  const d = onlyDigits(v).slice(0, 8);
  return d.replace(/^(\d{5})(\d)/, '$1-$2');
}

function maskCardNumber(v) {
  const d = onlyDigits(v).slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function maskExpiry(v) {
  const d = onlyDigits(v).slice(0, 4);
  return d.replace(/^(\d{2})(\d)/, '$1/$2');
}

function computeTotals() {
  const subtotalCents = UNIT_PRICE_CENTS * state.qty;
  const discountCents =
    state.payMethod === 'pix' ? Math.round(subtotalCents * PIX_DISCOUNT_RATE) : 0;
  const totalCents = subtotalCents - discountCents;
  return { subtotalCents, discountCents, totalCents };
}

function updateSummary() {
  const { subtotalCents, discountCents, totalCents } = computeTotals();
  const qtyEl = document.querySelector('[data-qty-value]');
  const minusBtn = document.querySelector('[data-qty-minus]');
  const plusBtn = document.querySelector('[data-qty-plus]');
  const sumQty = document.querySelector('[data-summary-qty]');
  const sumSub = document.querySelector('[data-summary-subtotal]');
  const discRow = document.querySelector('[data-summary-discount-row]');
  const discEl = document.querySelector('[data-summary-discount]');
  const totalEl = document.querySelector('[data-summary-total]');
  const subEl = document.querySelector('[data-summary-sub]');
  const submitBtn = document.querySelector('[data-submit-order]');
  const installmentsEl = document.getElementById('installments');

  if (qtyEl) qtyEl.textContent = String(state.qty);
  if (minusBtn) minusBtn.disabled = state.qty <= MIN_QTY;
  if (plusBtn) plusBtn.disabled = state.qty >= MAX_QTY;
  if (sumQty) sumQty.textContent = String(state.qty);
  if (sumSub) sumSub.textContent = formatBRL(subtotalCents);

  if (discRow && discEl) {
    discRow.hidden = discountCents === 0;
    discEl.textContent = `− ${formatBRL(discountCents)}`;
  }

  if (totalEl) totalEl.textContent = formatBRL(totalCents);
  if (subEl) {
    subEl.textContent =
      state.payMethod === 'pix'
        ? `À vista no PIX (economia de ${formatBRL(discountCents)})`
        : `Ou em até 6× de ${formatBRL(Math.round(subtotalCents / 6))} sem juros`;
  }

  if (submitBtn && !state.isSubmitting) {
    submitBtn.textContent = `Finalizar pedido — ${formatBRL(totalCents)} →`;
  }

  if (installmentsEl) {
    const prev = installmentsEl.value || '1';
    installmentsEl.innerHTML = '';
    for (let i = 1; i <= 6; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      const part = Math.round(subtotalCents / i);
      opt.textContent = `${i}× de ${formatBRL(part)} sem juros`;
      installmentsEl.appendChild(opt);
    }
    installmentsEl.value = prev;
  }
}

function showStep(step) {
  state.step = step;
  document.querySelectorAll('[data-step]').forEach((el) => {
    const match = el.dataset.step === String(step);
    el.hidden = !match;
    el.classList.toggle('is-active', match);
  });

  document.querySelectorAll('[data-step-indicator]').forEach((ind) => {
    const n = Number(ind.dataset.stepIndicator);
    ind.classList.toggle('is-active', step !== 'done' && n === Number(step));
    ind.classList.toggle('is-done', step === 'done' || n < Number(step));
  });
}

function setFieldError(name, message) {
  const input = document.querySelector(`[name="${name}"]`);
  const err = document.querySelector(`[data-err-for="${name}"]`);
  if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (err) err.textContent = message || '';
  return !message;
}

function validateStep1() {
  const fullName = document.getElementById('fullName')?.value.trim() || '';
  const email = document.getElementById('email')?.value.trim() || '';
  const cpf = document.getElementById('cpf')?.value || '';
  const phone = onlyDigits(document.getElementById('phone')?.value);

  const okName = setFieldError(
    'fullName',
    fullName.split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Informe nome e sobrenome.'
  );
  const okEmail = setFieldError(
    'email',
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Informe um e-mail válido.'
  );
  const okCpf = setFieldError('cpf', isValidCpf(cpf) ? '' : 'Informe um CPF válido.');
  const okPhone = setFieldError(
    'phone',
    phone.length >= 10 && phone.length <= 11 ? '' : 'Informe um celular com DDD.'
  );

  return okName && okEmail && okCpf && okPhone;
}

function validateStep2() {
  const cep = onlyDigits(document.getElementById('cep')?.value);
  const st = (document.getElementById('state')?.value || '').trim().toUpperCase();
  const street = (document.getElementById('street')?.value || '').trim();
  const number = (document.getElementById('number')?.value || '').trim();
  const neighborhood = (document.getElementById('neighborhood')?.value || '').trim();
  const city = (document.getElementById('city')?.value || '').trim();

  const okCep = setFieldError('cep', cep.length === 8 ? '' : 'Informe o CEP com 8 dígitos.');
  const okState = setFieldError('state', /^[A-Z]{2}$/.test(st) ? '' : 'UF inválida.');
  const okStreet = setFieldError('street', street.length >= 3 ? '' : 'Informe a rua ou avenida.');
  const okNumber = setFieldError('number', number.length >= 1 ? '' : 'Informe o número.');
  const okNeigh = setFieldError('neighborhood', neighborhood.length >= 2 ? '' : 'Informe o bairro.');
  const okCity = setFieldError('city', city.length >= 2 ? '' : 'Informe a cidade.');

  return okCep && okState && okStreet && okNumber && okNeigh && okCity;
}

function validateStep3() {
  if (state.payMethod === 'pix') return true;
  const cardDigits = onlyDigits(document.getElementById('cardNumber')?.value);
  const holder = (document.getElementById('cardHolder')?.value || '').trim();
  const expiry = document.getElementById('cardExpiry')?.value || '';
  const cvv = onlyDigits(document.getElementById('cardCvv')?.value);

  const okNum = setFieldError(
    'cardNumber',
    cardDigits.length === 16 ? '' : 'Informe os 16 dígitos do cartão.'
  );
  const okHolder = setFieldError(
    'cardHolder',
    holder.split(/\s+/).filter(Boolean).length >= 2 ? '' : 'Informe o nome completo no cartão.'
  );
  const okExp = setFieldError(
    'cardExpiry',
    isValidExpiry(expiry) ? '' : 'Validade inválida ou expirada.'
  );
  const okCvv = setFieldError(
    'cardCvv',
    cvv.length >= 3 && cvv.length <= 4 ? '' : 'CVV de 3 ou 4 dígitos.'
  );

  return okNum && okHolder && okExp && okCvv;
}

function buildQrSvg(seed) {
  const size = 21;
  let cells = '';
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        dark =
          lr === 0 ||
          lr === 6 ||
          lc === 0 ||
          lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        dark = (hash >>> 3) % 2 === 0;
      }
      if (dark) {
        cells += `<rect x="${c}" y="${r}" width="1" height="1" fill="#04060a"/>`;
      }
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${cells}</svg>`;
}

function completeOrder() {
  if (state.isSubmitting || state.orderPlaced) return;
  if (!validateStep1() || !validateStep2() || !validateStep3()) return;

  state.isSubmitting = true;
  const submitBtn = document.querySelector('[data-submit-order]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processando reserva...';
  }

  setTimeout(() => {
    state.orderPlaced = true;
    state.isSubmitting = false;

    const { totalCents } = computeTotals();
    const codeSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const orderCode = `#FAM-2026-${codeSuffix}`;
    const bottleNum = String(Math.floor(42 + Math.random() * 240)).padStart(3, '0');

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const street = document.getElementById('street').value.trim();
    const number = document.getElementById('number').value.trim();
    const complement = document.getElementById('complement').value.trim();
    const neighborhood = document.getElementById('neighborhood').value.trim();
    const city = document.getElementById('city').value.trim();
    const st = document.getElementById('state').value.trim().toUpperCase();
    const cep = document.getElementById('cep').value.trim();

    document.querySelector('[data-order-code]').textContent = orderCode;
    document.querySelector('[data-order-bottle]').textContent = `FRASCO Nº ${bottleNum} / 300`;
    document.querySelector('[data-order-total]').textContent = formatBRL(totalCents);
    document.querySelector('[data-order-recipient]').textContent = `${fullName} · ${email}`;
    document.querySelector('[data-order-address]').textContent = `${street}, ${number}${
      complement ? ` (${complement})` : ''
    } — ${neighborhood}, ${city}/${st} · CEP ${cep}`;

    const pixPanel = document.querySelector('[data-done-pix]');
    const cardPanel = document.querySelector('[data-done-card]');

    if (state.payMethod === 'pix') {
      const pixPayload = `00020126580014BR.GOV.BCB.PIX0136famous-lote01-${codeSuffix}@famous.com.br5204000053039865406${(
        totalCents / 100
      ).toFixed(2)}5802BR5916FAMOUS PERFUMARIA6008CURITIBA62110507FAM${codeSuffix}6304A9F2`;
      document.querySelector('[data-pix-qr]').innerHTML = buildQrSvg(pixPayload);
      document.querySelector('[data-pix-code]').textContent = pixPayload;
      pixPanel.hidden = false;
      cardPanel.hidden = true;
    } else {
      const cardDigits = onlyDigits(document.getElementById('cardNumber').value);
      const installments = document.getElementById('installments').value || '1';
      const partVal = formatBRL(Math.round(totalCents / Number(installments)));
      document.querySelector('[data-order-card-summary]').textContent =
        `Cartão final ${cardDigits.slice(-4)} · ${installments}× de ${partVal} sem juros`;
      pixPanel.hidden = true;
      cardPanel.hidden = false;
    }

    showStep('done');
  }, 220);
}

function init() {
  // 8K bottle detail zoom toggle
  const inspectFrame = document.querySelector('[data-inspect-frame]');
  const inspectBtn = document.querySelector('[data-inspect-toggle]');
  inspectBtn?.addEventListener('click', () => {
    const zoomed = inspectFrame.classList.toggle('is-zoomed');
    inspectBtn.setAttribute('aria-pressed', String(zoomed));
    inspectBtn.textContent = zoomed ? 'Reduzir visualização −' : 'Ampliar detalhe 8K +';
  });

  // Quantity controls
  document.querySelector('[data-qty-minus]')?.addEventListener('click', () => {
    if (state.qty > MIN_QTY) {
      state.qty--;
      updateSummary();
    }
  });

  document.querySelector('[data-qty-plus]')?.addEventListener('click', () => {
    if (state.qty < MAX_QTY) {
      state.qty++;
      updateSummary();
    }
  });

  // Input masks + optional non-blocking ViaCEP autofill
  document.getElementById('cpf')?.addEventListener('input', (e) => {
    e.target.value = maskCpf(e.target.value);
    setFieldError('cpf', '');
  });

  document.getElementById('phone')?.addEventListener('input', (e) => {
    e.target.value = maskPhone(e.target.value);
    setFieldError('phone', '');
  });

  document.getElementById('state')?.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2);
    setFieldError('state', '');
  });

  document.getElementById('cep')?.addEventListener('input', async (e) => {
    e.target.value = maskCep(e.target.value);
    setFieldError('cep', '');
    const digits = onlyDigits(e.target.value);
    if (digits.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
          signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.erro) return;
        const fillIfEmpty = (id, val) => {
          const el = document.getElementById(id);
          if (el && !el.value.trim() && val) el.value = val;
        };
        fillIfEmpty('street', data.logradouro);
        fillIfEmpty('neighborhood', data.bairro);
        fillIfEmpty('city', data.localidade);
        fillIfEmpty('state', data.uf);
      } catch {
        // Non-blocking: manual address entry always works offline
      }
    }
  });

  document.getElementById('cardNumber')?.addEventListener('input', (e) => {
    e.target.value = maskCardNumber(e.target.value);
    setFieldError('cardNumber', '');
  });

  document.getElementById('cardExpiry')?.addEventListener('input', (e) => {
    e.target.value = maskExpiry(e.target.value);
    setFieldError('cardExpiry', '');
  });

  document.getElementById('cardCvv')?.addEventListener('input', (e) => {
    e.target.value = onlyDigits(e.target.value).slice(0, 4);
    setFieldError('cardCvv', '');
  });

  // Payment tabs
  document.querySelectorAll('[data-pay-method]').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.payMethod = tab.dataset.payMethod;
      document.querySelectorAll('[data-pay-method]').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-pay-panel]').forEach((p) => {
        const active = p.dataset.payPanel === state.payMethod;
        p.hidden = !active;
        p.classList.toggle('is-active', active);
      });
      updateSummary();
    });
  });

  // Step navigation
  document.querySelector('[data-step="1"]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateStep1()) showStep(2);
  });

  document.querySelector('[data-step="2"]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateStep2()) showStep(3);
  });

  document.querySelector('[data-step="3"]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    completeOrder();
  });

  document.querySelectorAll('[data-prev-step]').forEach((btn) => {
    btn.addEventListener('click', () => showStep(Number(btn.dataset.prevStep)));
  });

  // Copy PIX code & Print
  document.querySelector('[data-copy-pix]')?.addEventListener('click', async (e) => {
    const code = document.querySelector('[data-pix-code]')?.textContent || '';
    try {
      await navigator.clipboard.writeText(code);
      e.target.textContent = 'Código PIX copiado ✓';
    } catch {
      e.target.textContent = 'Selecione e copie acima';
    }
  });

  document.querySelector('[data-print-order]')?.addEventListener('click', () => {
    window.print();
  });

  updateSummary();
  showStep(1);
}

init();
