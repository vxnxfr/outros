import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, QrCode, ShieldCheck, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types/ticketmaster';
import { formatBRL } from '../data/events';
import { Ticket3DPass } from './Ticket3DPass';

interface CheckoutModalProps {
  items: CartItem[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

type CheckoutStep = 'review' | 'buyer' | 'payment' | 'done';

export function CheckoutModal({
  items,
  onClose,
  onRemoveItem,
  onClearCart,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('review');
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [orderCode] = useState(() => `TM-${Math.floor(100000 + Math.random() * 899999)}`);
  const [confirmedItems, setConfirmedItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const totals = useMemo(() => {
    const active = step === 'done' ? confirmedItems : items;
    const base = active.reduce((acc, it) => acc + it.basePrice * it.quantity, 0);
    const fee = active.reduce((acc, it) => acc + it.fee * it.quantity, 0);
    const gross = base + fee;
    const pixDiscount = paymentMethod === 'pix' ? Math.round(base * 0.05 * 100) / 100 : 0;
    return { base, fee, gross, pixDiscount, final: gross - pixDiscount };
  }, [items, confirmedItems, step, paymentMethod]);

  const handleConfirm = () => {
    setConfirmedItems(items);
    onClearCart();
    setStep('done');
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Checkout Ticketmaster">
      <div className="modal-panel">
        <div className="modal-header">
          <h2>{step === 'done' ? 'Ingresso Digital Emitido!' : 'Seu Carrinho & Checkout'}</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="checkout-steps">
            <div className={`checkout-step ${step === 'review' ? 'is-active' : 'is-done'}`}>
              1. Revisão
            </div>
            <div
              className={`checkout-step ${
                step === 'buyer' ? 'is-active' : step === 'payment' || step === 'done' ? 'is-done' : ''
              }`}
            >
              2. Titular
            </div>
            <div
              className={`checkout-step ${
                step === 'payment' ? 'is-active' : step === 'done' ? 'is-done' : ''
              }`}
            >
              3. Pagamento
            </div>
            <div className={`checkout-step ${step === 'done' ? 'is-active' : ''}`}>
              4. Ingresso Digital
            </div>
          </div>

          {step === 'review' && (
            <>
              {items.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>
                  Seu carrinho está vazio. Abra um show para escolher seu setor ou assento na maquete do estádio.
                </p>
              ) : (
                <>
                  <div className="sector-list">
                    {items.map((it) => (
                      <div key={it.id} className="cart-item-row">
                        <div className="cart-item-info">
                          <strong>
                            {it.quantity}x {it.eventTitle} — {it.sectorName}
                          </strong>
                          <span>
                            {it.seatLabel ?? 'Pista em pé · Lugar livre'} · {it.tierLabel} · {it.gate}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <strong className="mono" style={{ fontSize: '0.88rem' }}>
                            {formatBRL((it.basePrice + it.fee) * it.quantity)}
                          </strong>
                          <button
                            type="button"
                            className="mini-btn"
                            aria-label="Remover item"
                            onClick={() => onRemoveItem(it.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      fontSize: '0.84rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Subtotal ingressos</span>
                      <span className="mono">{formatBRL(totals.base)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Taxa de serviço (20%)</span>
                      <span className="mono">{formatBRL(totals.fee)}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        paddingTop: 8,
                        borderTop: '1px solid var(--border-subtle)',
                        fontWeight: 700,
                        fontSize: '1rem',
                      }}
                    >
                      <span>Total</span>
                      <span className="mono" style={{ color: 'var(--tm-cyan)' }}>
                        {formatBRL(totals.gross)}
                      </span>
                    </div>
                  </div>

                  <button type="button" className="btn-primary" onClick={() => setStep('buyer')}>
                    Continuar para Identificação
                  </button>
                </>
              )}
            </>
          )}

          {step === 'buyer' && (
            <>
              <div className="form-grid">
                <div className="form-field full">
                  <label htmlFor="tm-name">Nome completo do titular</label>
                  <input
                    id="tm-name"
                    type="text"
                    placeholder="Ex.: Mariana Souza"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="tm-cpf">CPF</label>
                  <input
                    id="tm-cpf"
                    type="text"
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="tm-email">E-mail para envio Quentro</label>
                  <input
                    id="tm-email"
                    type="email"
                    placeholder="voce@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
                <button type="button" className="btn-ghost" onClick={() => setStep('review')}>
                  Voltar
                </button>
                <button type="button" className="btn-primary" onClick={() => setStep('payment')}>
                  Ir para Pagamento
                </button>
              </div>
            </>
          )}

          {step === 'payment' && (
            <>
              <div className="pay-option-grid">
                <button
                  type="button"
                  className={`pay-option ${paymentMethod === 'pix' ? 'is-active' : ''}`}
                  onClick={() => setPaymentMethod('pix')}
                >
                  <QrCode size={22} style={{ color: 'var(--tm-emerald)' }} />
                  <strong>Pix Instantâneo</strong>
                  <small style={{ color: '#6ee7b7' }}>5% OFF no valor dos ingressos</small>
                </button>
                <button
                  type="button"
                  className={`pay-option ${paymentMethod === 'card' ? 'is-active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <CreditCard size={22} style={{ color: 'var(--tm-cyan)' }} />
                  <strong>Cartão de Crédito</strong>
                  <small style={{ color: 'var(--text-muted)' }}>Até 3x sem juros</small>
                </button>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
                  <ShieldCheck size={18} style={{ color: '#6ee7b7' }} />
                  Total a pagar ({paymentMethod === 'pix' ? 'Pix' : 'Cartão'}):
                </span>
                <strong className="mono" style={{ fontSize: '1.18rem', color: '#fff' }}>
                  {formatBRL(totals.final)}
                </strong>
              </div>

              <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Ambiente demonstrativo: nenhuma cobrança real será efetuada. Ao confirmar, seu ingresso digital Quentro será gerado instantaneamente.
              </p>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
                <button type="button" className="btn-ghost" onClick={() => setStep('buyer')}>
                  Voltar
                </button>
                <button type="button" className="btn-primary" onClick={handleConfirm}>
                  <CheckCircle2 size={18} />
                  <span>Confirmar Pedido (Demo)</span>
                </button>
              </div>
            </>
          )}

          {step === 'done' && confirmedItems[0] && (
            <>
              <div style={{ textAlign: 'center' }}>
                <span className="pill pill-emerald">
                  <CheckCircle2 size={12} /> Reserva confirmada · {orderCode}
                </span>
                <p style={{ margin: '10px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Seu ingresso digital holográfico já está pronto no padrão Quentro.
                </p>
              </div>

              <Ticket3DPass
                item={confirmedItems[0]}
                buyerName={name || 'Fã Ticketmaster'}
                orderCode={orderCode}
              />

              {confirmedItems.length > 1 && (
                <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>
                  + {confirmedItems.length - 1} outro(s) item(ns) incluído(s) neste pedido ({orderCode}).
                </p>
              )}

              <button type="button" className="btn-primary" onClick={onClose}>
                Voltar para os eventos
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
