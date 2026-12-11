import gsap from 'gsap';
import { CASOS, PERFIL, PILARES_ESTRATEGIA } from '../data/gisele.js';

/**
 * Interações da página: filtro real com contador, modal navegável (anterior/próximo),
 * comparador com botões rápidos, cinco pilares interativos, sanfona, impressão e contato.
 */
export function initInterface({ getEcosystemScene, direcao, scroller } = {}) {
  // 1. Filtro real de projetos + busca + contador amigável
  const abas = document.querySelectorAll('.aba[data-filtro]');
  const cards = Array.from(document.querySelectorAll('.caso-card'));
  const buscaInput = document.getElementById('casos-busca-input');
  const limparBtn = document.getElementById('casos-limpar');
  const resetBtn = document.getElementById('casos-reset');
  const verTodosBtn = document.getElementById('casos-ver-todos');
  const contadorEl = document.getElementById('casos-contador');
  const vazioBox = document.getElementById('casos-vazio');

  let activeFilter = 'todos';

  function applyCaseFilter(animate = false) {
    const query = (buscaInput?.value || '').trim().toLowerCase();
    if (limparBtn) limparBtn.hidden = query.length === 0;

    const shown = [];
    cards.forEach((card) => {
      const cat = card.dataset.tipo || '';
      const haystack = `${card.dataset.busca || ''} ${card.textContent || ''}`.toLowerCase();
      const matchesTab = activeFilter === 'todos' || cat === activeFilter;
      const matchesSearch = query === '' || haystack.includes(query);
      const show = matchesTab && matchesSearch;
      card.classList.toggle('is-hidden', !show);
      if (show) shown.push(card);
    });

    if (animate && shown.length > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(
        shown,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: 'power3.out', clearProps: 'transform' },
      );
    }

    if (vazioBox) vazioBox.classList.toggle('is-visible', shown.length === 0);
    if (contadorEl) {
      contadorEl.textContent =
        shown.length === 0
          ? 'Nenhum projeto encontrado'
          : `Mostrando ${shown.length} de ${cards.length} ${shown.length === 1 ? 'projeto' : 'projetos'}`;
    }
    if (verTodosBtn) {
      verTodosBtn.hidden = activeFilter === 'todos' && query === '';
    }
  }

  function resetCaseFilters() {
    activeFilter = 'todos';
    if (buscaInput) buscaInput.value = '';
    abas.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === 'todos')));
    applyCaseFilter(true);
  }

  abas.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filtro || 'todos';
      abas.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      applyCaseFilter(true);
    });
  });

  buscaInput?.addEventListener('input', () => applyCaseFilter(false));
  limparBtn?.addEventListener('click', () => {
    if (buscaInput) buscaInput.value = '';
    applyCaseFilter(true);
    buscaInput?.focus();
  });
  resetBtn?.addEventListener('click', resetCaseFilters);
  verTodosBtn?.addEventListener('click', resetCaseFilters);

  // 2. Modal navegável (cenário, atuação, entregas + anterior/próximo)
  const mainEl = document.getElementById('conteudo-principal');
  const navEl = document.getElementById('nav');
  const modal = document.getElementById('caso-modal');
  const modalCaixa = modal?.querySelector('.modal__caixa');
  const modalFechar = document.getElementById('modal-fechar');
  const modalEtiqueta = document.getElementById('modal-etiqueta');
  const modalLogo = document.getElementById('modal-logo');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalCargo = document.getElementById('modal-cargo');
  const modalLocal = document.getElementById('modal-local');
  const modalImg = document.getElementById('modal-img');
  const modalCenario = document.getElementById('modal-cenario');
  const modalAtuacao = document.getElementById('modal-atuacao');
  const modalEntregas = document.getElementById('modal-entregas');
  const modalTags = document.getElementById('modal-tags');
  const modalContato = document.getElementById('modal-contato');
  const modalPrev = document.getElementById('modal-prev');
  const modalNext = document.getElementById('modal-next');
  const modalPos = document.getElementById('modal-pos');
  let lastTrigger = null;
  let currentCaseIdx = 0;

  function renderTextList(container, items) {
    if (!container) return;
    const nodes = items.map((txt) => {
      const li = document.createElement('li');
      li.textContent = txt;
      return li;
    });
    container.replaceChildren(...nodes);
  }

  function renderModalCase(idx) {
    const safeIdx = ((idx % CASOS.length) + CASOS.length) % CASOS.length;
    currentCaseIdx = safeIdx;
    const item = CASOS[safeIdx];
    if (!item) return;

    if (modalEtiqueta) modalEtiqueta.textContent = `${item.numero} · ${item.etiqueta} · ${item.periodo}`;
    if (modalLogo) {
      modalLogo.src = item.logo;
      modalLogo.width = item.logoWidth || 160;
      modalLogo.height = item.logoHeight || 40;
      modalLogo.alt = `Logotipo ${item.titulo}`;
    }
    if (modalTitulo) modalTitulo.textContent = item.titulo;
    if (modalCargo) modalCargo.textContent = item.cargo;
    if (modalLocal) modalLocal.textContent = item.local || '';
    if (modalImg) {
      modalImg.src = item.imagem;
      modalImg.alt = item.alt;
    }
    if (modalCenario) modalCenario.textContent = item.cenario;
    if (modalAtuacao) modalAtuacao.textContent = item.atuacao;
    renderTextList(modalEntregas, item.entregas);
    renderTextList(modalTags, item.tags);
    if (modalPos) {
      modalPos.textContent = `Projeto ${safeIdx + 1} de ${CASOS.length}`;
    }
    if (modalCaixa) {
      modalCaixa.scrollTop = 0;
    }
  }

  function setPageInert(isInert) {
    if (mainEl && 'inert' in mainEl) mainEl.inert = isInert;
    if (navEl && 'inert' in navEl) navEl.inert = isInert;
  }

  function openModal(caseId, trigger) {
    const idx = CASOS.findIndex((c) => c.id === caseId);
    if (idx < 0 || !modal) return;
    lastTrigger = trigger || null;
    renderModalCase(idx);
    modal.hidden = false;
    setPageInert(true);
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    scroller?.stop?.();
    modalFechar?.focus();
  }

  function closeModal({ restoreFocus = true } = {}) {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    setPageInert(false);
    document.body.style.overflow = '';
    scroller?.start?.();
    if (restoreFocus) lastTrigger?.focus();
  }

  cards.forEach((card) => {
    const btn = card.querySelector('[data-abrir-caso]');
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-abrir-caso]')) return;
      openModal(card.dataset.caso, btn || card);
    });
    btn?.addEventListener('click', () => openModal(btn.dataset.abrirCaso, btn));
  });

  modalPrev?.addEventListener('click', () => renderModalCase(currentCaseIdx - 1));
  modalNext?.addEventListener('click', () => renderModalCase(currentCaseIdx + 1));
  modalContato?.addEventListener('click', () => {
    closeModal({ restoreFocus: false });
    scroller?.scrollTo?.('#contato');
    setTimeout(() => document.getElementById('brief-nome')?.focus({ preventScroll: true }), 420);
  });
  modalFechar?.addEventListener('click', () => closeModal());
  modal?.querySelectorAll('[data-modal-fechar]').forEach((el) => el.addEventListener('click', () => closeModal()));

  window.addEventListener('keydown', (e) => {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderModalCase(currentCaseIdx - 1);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderModalCase(currentCaseIdx + 1);
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // 3. Faixa de competências (clonagem para loop contínuo)
  const trilho = document.getElementById('comp-trilho');
  const janela = document.getElementById('comp-janela');
  const pausaBtn = document.getElementById('comp-pausa');
  const gradeBtn = document.getElementById('comp-grade');

  if (trilho) {
    const originais = Array.from(trilho.children);
    originais.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute('data-clone', '1');
      clone.setAttribute('aria-hidden', 'true');
      trilho.appendChild(clone);
    });
  }

  pausaBtn?.addEventListener('click', () => {
    const paused = janela?.classList.toggle('is-paused');
    pausaBtn.setAttribute('aria-pressed', String(Boolean(paused)));
    pausaBtn.textContent = paused ? 'Retomar faixa' : 'Pausar faixa';
  });

  gradeBtn?.addEventListener('click', () => {
    const isGrid = janela?.classList.toggle('is-grid');
    gradeBtn.setAttribute('aria-expanded', String(Boolean(isGrid)));
    gradeBtn.textContent = isGrid ? 'Recolher lista' : 'Ver lista completa (12)';
  });

  // 4. Comparador arrastável + botões de atalho diretos
  const comparador = document.getElementById('comparador');
  const alca = document.getElementById('comparador-alca');
  const presetBtns = document.querySelectorAll('[data-comp-preset]');
  const splitState = { val: 50 };
  let dragging = false;

  function syncPresetButtons(pct) {
    presetBtns.forEach((b) => {
      const target = Number(b.dataset.compPreset);
      const isMatch = Math.abs(pct - target) < 12;
      b.setAttribute('aria-pressed', String(isMatch));
    });
  }

  function setSplit(pct) {
    splitState.val = Math.max(5, Math.min(95, pct));
    comparador?.style.setProperty('--split', `${splitState.val}%`);
    alca?.setAttribute('aria-valuenow', String(Math.round(splitState.val)));
    syncPresetButtons(splitState.val);
  }

  function setSplitAnimated(targetPct) {
    gsap.to(splitState, {
      val: targetPct,
      duration: 0.55,
      ease: 'power3.out',
      onUpdate: () => {
        comparador?.style.setProperty('--split', `${splitState.val}%`);
        alca?.setAttribute('aria-valuenow', String(Math.round(splitState.val)));
      },
      onComplete: () => syncPresetButtons(targetPct),
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setSplitAnimated(Number(btn.dataset.compPreset));
    });
  });

  function updateFromPointer(clientX) {
    if (!comparador) return;
    const rect = comparador.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(pct);
  }

  comparador?.addEventListener('pointerdown', (e) => {
    dragging = true;
    comparador.setPointerCapture?.(e.pointerId);
    updateFromPointer(e.clientX);
  });

  comparador?.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromPointer(e.clientX);
  });

  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  alca?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit(splitState.val - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit(splitState.val + 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(95);
    }
  });

  // 5. Cinco Pilares da Atuação (abas + rótulos flutuantes + botões anterior/próximo + fallback)
  const ecoPalco = document.querySelector('.ecossistema__palco');
  const ecoLabels = document.getElementById('eco-labels');
  const ecoDica = document.querySelector('.ecossistema__dica');
  const pilaresNav = document.getElementById('pilares-nav');
  const pilarBtns = document.querySelectorAll('.pilar-btn[data-pilar]');
  const ecoPins = document.querySelectorAll('.eco-label[data-pilar-pin]');
  const pilarDetalhe = document.getElementById('pilar-detalhe');
  const pilarIndice = document.getElementById('pilar-indice');
  const pilarTitulo = document.getElementById('pilar-titulo');
  const pilarSub = document.getElementById('pilar-sub');
  const pilarDesc = document.getElementById('pilar-desc');
  const pilarTags = document.getElementById('pilar-tags');
  let activePillarIdx = 0;

  function updatePillarUI(index) {
    const safe = ((index % PILARES_ESTRATEGIA.length) + PILARES_ESTRATEGIA.length) % PILARES_ESTRATEGIA.length;
    activePillarIdx = safe;
    const pilar = PILARES_ESTRATEGIA[safe];
    if (!pilar) return;

    pilarBtns.forEach((b) => {
      const active = Number(b.dataset.pilar) === safe;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    ecoPins.forEach((pin) => {
      pin.classList.toggle('is-active', Number(pin.dataset.pilarPin) === safe);
    });

    if (pilarDetalhe) pilarDetalhe.setAttribute('aria-labelledby', `tab-pilar-${safe}`);
    if (pilarIndice) pilarIndice.textContent = `PILAR ${pilar.indice} / 05`;
    if (pilarTitulo) pilarTitulo.textContent = pilar.titulo;
    if (pilarSub) pilarSub.textContent = pilar.subtitulo;
    if (pilarDesc) pilarDesc.textContent = pilar.descricao;
    renderTextList(pilarTags, pilar.entregaveis);
  }

  function selectPillar(index) {
    const safe = ((index % PILARES_ESTRATEGIA.length) + PILARES_ESTRATEGIA.length) % PILARES_ESTRATEGIA.length;
    updatePillarUI(safe);
    getEcosystemScene?.()?.focusNode(safe);
  }

  pilarBtns.forEach((btn) => btn.addEventListener('click', () => selectPillar(Number(btn.dataset.pilar))));
  pilaresNav?.addEventListener('keydown', (e) => {
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = activePillarIdx + 1;
    else if (e.key === 'ArrowLeft') nextIdx = activePillarIdx - 1;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = PILARES_ESTRATEGIA.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    selectPillar(nextIdx);
    const wrapped = ((nextIdx % PILARES_ESTRATEGIA.length) + PILARES_ESTRATEGIA.length) % PILARES_ESTRATEGIA.length;
    document.getElementById(`tab-pilar-${wrapped}`)?.focus();
  });
  ecoPins.forEach((pin) => pin.addEventListener('click', () => selectPillar(Number(pin.dataset.pilarPin))));
  document.getElementById('pilar-prev')?.addEventListener('click', () => selectPillar(activePillarIdx - 1));
  document.getElementById('pilar-next')?.addEventListener('click', () => selectPillar(activePillarIdx + 1));

  function updateEcoPinsPosition(coords) {
    if (!coords?.length) return;
    ecoLabels?.classList.add('is-ready');
    ecoPins.forEach((pin, idx) => {
      const c = coords[idx];
      if (!c) return;
      pin.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  }

  function enableEcoFallback() {
    ecoPalco?.classList.add('is-fallback');
    ecoLabels?.classList.add('is-ready');
    if (ecoDica) ecoDica.textContent = 'Clique em um pilar para explorar';
  }

  // 6. Sanfona de Trajetória (1 item aberto por vez)
  const sanfonaItems = document.querySelectorAll('.sanfona__item');
  sanfonaItems.forEach((item) => {
    const btn = item.querySelector('.sanfona__gatilho');
    const sinal = item.querySelector('.sanfona__sinal');
    btn?.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      sanfonaItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.sanfona__gatilho')?.setAttribute('aria-expanded', 'false');
        const s = other.querySelector('.sanfona__sinal');
        if (s) s.textContent = '+';
      });

      if (!wasOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        if (sinal) sinal.textContent = '−';
      }
    });
  });

  // 7. Contato: Imprimir currículo + Copiar E-mail + WhatsApp + Mailto + Copiar + Replay
  document.getElementById('btn-imprimir')?.addEventListener('click', () => {
    window.print();
  });

  const copiarEmailBtn = document.getElementById('copiar-email');
  copiarEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PERFIL.email);
      copiarEmailBtn.textContent = 'Copiado!';
      setTimeout(() => {
        copiarEmailBtn.textContent = 'Copiar';
      }, 2000);
    } catch {
      copiarEmailBtn.textContent = PERFIL.email;
    }
  });

  const form = document.getElementById('brief-form');
  const feedback = document.getElementById('brief-feedback');
  const briefNome = document.getElementById('brief-nome');
  const briefEmail = document.getElementById('brief-email');
  const briefMensagem = document.getElementById('brief-mensagem');
  const briefCopiar = document.getElementById('brief-copiar');
  const briefWhatsapp = document.getElementById('brief-whatsapp');

  [briefNome, briefEmail, briefMensagem].forEach((field) => {
    field?.addEventListener('input', () => {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      if (feedback?.classList.contains('is-error')) {
        feedback.textContent = '';
        feedback.classList.remove('is-error');
      }
    });
  });

  function setFormStatus(msg, isError = false) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.classList.toggle('is-error', isError);
  }

  function validateForm() {
    if (!form) return { valid: false, texto: '' };
    const nome = (briefNome?.value || '').trim();
    const email = (briefEmail?.value || '').trim();
    const mensagem = (briefMensagem?.value || '').trim();

    let firstInvalid = null;
    const checks = [
      { el: briefNome, ok: nome.length >= 2 },
      { el: briefEmail, ok: email.length > 0 && (briefEmail?.checkValidity?.() ?? email.includes('@')) },
      { el: briefMensagem, ok: mensagem.length >= 5 },
    ];

    checks.forEach(({ el, ok }) => {
      if (!el) return;
      el.classList.toggle('is-invalid', !ok);
      if (!ok) {
        el.setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = el;
      } else {
        el.removeAttribute('aria-invalid');
      }
    });

    if (firstInvalid) {
      const msg =
        firstInvalid === briefEmail && email.length > 0
          ? 'Informe um endereço de e-mail válido para retorno.'
          : 'Preencha seu nome, um e-mail válido e a mensagem antes de continuar.';
      setFormStatus(msg, true);
      firstInvalid.focus();
      return { valid: false, texto: '' };
    }

    const texto = `Olá Gisele,\n\nNome/Empresa: ${nome}\nE-mail de retorno: ${email}\n\nMensagem:\n${mensagem}`;
    return { valid: true, texto };
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const { valid, texto } = validateForm();
    if (!valid) return;
    const assunto = encodeURIComponent('Contato via Portfólio · Gisele Rocha');
    const body = encodeURIComponent(texto);
    window.location.href = `mailto:${PERFIL.email}?subject=${assunto}&body=${body}`;
    setFormStatus('Cliente de e-mail acionado com sua mensagem.', false);
  });

  briefWhatsapp?.addEventListener('click', () => {
    const { valid, texto } = validateForm();
    if (!valid) return;
    const url = `${PERFIL.whatsappUrl}?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setFormStatus('Conversa aberta no WhatsApp com a sua mensagem.', false);
  });

  briefCopiar?.addEventListener('click', async () => {
    const { valid, texto } = validateForm();
    if (!valid) return;
    try {
      await navigator.clipboard.writeText(texto);
      setFormStatus('Texto da mensagem copiado para a área de transferência.', false);
    } catch {
      setFormStatus(`Envie diretamente para ${PERFIL.email}`, false);
    }
  });

  document.getElementById('replay-card-btn')?.addEventListener('click', () => {
    direcao?.replay();
  });

  // 8. Micro-magnetismo sutil em CTAs primários
  if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.hero__botao, .replay-card__play').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  return { updatePillarUI, updateEcoPinsPosition, enableEcoFallback };
}
