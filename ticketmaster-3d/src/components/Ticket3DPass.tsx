import { useState, type MouseEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { CartItem } from '../types/ticketmaster';

interface Ticket3DPassProps {
  item: CartItem;
  buyerName: string;
  orderCode: string;
}

function MiniQRCode({ seed }: { seed: string }) {
  const cells = 11;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: { x: number; y: number }[] = [];
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const inCorner =
        (x < 3 && y < 3) || (x >= cells - 3 && y < 3) || (x < 3 && y >= cells - 3);
      if (inCorner) {
        const isBorder = x === 0 || y === 0 || x === 2 || y === 2 || x === cells - 1 || y === cells - 1 || x === cells - 3 || y === cells - 3;
        const isCenter = (x === 1 && y === 1) || (x === cells - 2 && y === 1) || (x === 1 && y === cells - 2);
        if (isBorder || isCenter) rects.push({ x, y });
      } else {
        hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
        if ((hash & 1) === 1) rects.push({ x, y });
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${cells} ${cells}`} className="qr-box" aria-label="QR Code Quentro">
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={0.94} height={0.94} fill="#070b16" rx={0.12} />
      ))}
    </svg>
  );
}

export function Ticket3DPass({ item, buyerName, orderCode }: Ticket3DPassProps) {
  const [rot, setRot] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setRot({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const onLeave = () => setRot({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div className="ticket-pass-stage">
      <div
        className="ticket-pass-3d"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          transform: `rotateX(${rot.rx.toFixed(1)}deg) rotateY(${rot.ry.toFixed(1)}deg)`,
        }}
      >
        <div
          className="ticket-pass-holo"
          style={{
            background: `radial-gradient(circle at ${rot.gx}% ${rot.gy}%, rgba(0,229,255,0.28), rgba(245,183,49,0.14) 36%, transparent 66%)`,
          }}
        />
        <div className="ticket-pass-hero">
          <img src={item.eventImage} alt={item.eventTitle} />
        </div>
        <div className="ticket-pass-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="pill pill-cyan">Quentro Digital</span>
            <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--tm-gold)' }}>
              {orderCode}
            </span>
          </div>

          <div>
            <h3 className="display" style={{ margin: 0, fontSize: '1.85rem', lineHeight: 1 }}>
              {item.eventTitle}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {item.venueName} · {item.dateLabel}
            </p>
          </div>

          <div className="ticket-pass-grid">
            <div>
              <small>Setor</small>
              <strong style={{ color: item.sectorColor }}>{item.sectorName}</strong>
            </div>
            <div>
              <small>{item.sectorKind === 'seated' ? 'Assento' : 'Modalidade'}</small>
              <strong>
                {item.sectorKind === 'seated'
                  ? item.seatLabel?.split('·').slice(1).join('·').trim() ?? 'Numerado'
                  : 'Pista · Lugar Livre'}
              </strong>
            </div>
            <div>
              <small>Portão</small>
              <strong>{item.gate}</strong>
            </div>
            <div>
              <small>Ingresso</small>
              <strong>
                {item.quantity}x {item.tierLabel.split('(')[0].trim()}
              </strong>
            </div>
          </div>

          <div className="ticket-qr-row">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6ee7b7', fontSize: '0.78rem', fontWeight: 700 }}>
                <ShieldCheck size={16} /> Ingresso verificado
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Titular: {buyerName || 'Fã Ticketmaster'}
                <br />
                Passe o mouse para ver o selo de segurança.
              </p>
            </div>
            <MiniQRCode seed={`${orderCode}-${item.id}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
