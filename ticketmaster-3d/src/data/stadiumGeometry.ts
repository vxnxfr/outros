export type BowlStyle = 'oval' | 'arena';

/**
 * Convenção angular da maquete contínua 360° do estádio:
 * - theta = 0 rad (0°): Sul (de frente para o palco em z = -17)
 * - theta = -π/2 (-90°): Oeste (lateral esquerda)
 * - theta = +π/2 (+90°): Leste (lateral direita)
 * - theta = ±π (±180°): Norte (atrás do palco)
 */
export function getStadiumBaseRadii(bowlStyle: BowlStyle) {
  return bowlStyle === 'arena'
    ? { rxBase: 14.6, rzBase: 16.6, power: 0.72 }
    : { rxBase: 15.6, rzBase: 18.0, power: 1.0 };
}

export function getStadiumPoint(
  thetaRad: number,
  radialOffset: number,
  bowlStyle: BowlStyle,
): [number, number] {
  const { rxBase, rzBase, power } = getStadiumBaseRadii(bowlStyle);
  const rx = rxBase + radialOffset;
  const rz = rzBase + radialOffset;
  const s = Math.sin(thetaRad);
  const c = Math.cos(thetaRad);
  const x = Math.sign(s) * Math.pow(Math.abs(s), power) * rx;
  const z = Math.sign(c) * Math.pow(Math.abs(c), power) * rz;
  return [x, z];
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Retorna ângulo Y (em radianos) para uma cadeira ou câmera olhar para o centro/palco.
 */
export function getInwardYaw(x: number, z: number, targetX = 0, targetZ = -4): number {
  return Math.atan2(targetX - x, targetZ - z);
}
