import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface Card3DProps {
  children: ReactNode;
  className?: string;
}

/**
 * Tilt 3D reativo ao ponteiro com reflexo especular (inspirado em barbearia-val/Card3D.tsx)
 */
export function Card3D({ children, className = '' }: Card3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState('radial-gradient(circle at 50% 50%, rgba(0,229,255,0.16), transparent 60%)');

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    const rx = (0.5 - py) * 9;
    const ry = (px - 0.5) * 11;
    setTransform(`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`);
    setGlare(
      `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(0, 229, 255, 0.2), transparent 58%)`,
    );
  };

  const onLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg)');
  };

  return (
    <div className={`card-3d-wrap ${className}`}>
      <div
        ref={ref}
        className="card-3d-inner"
        style={{ transform }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <div className="card-3d-glare" style={{ background: glare }} />
        {children}
      </div>
    </div>
  );
}
