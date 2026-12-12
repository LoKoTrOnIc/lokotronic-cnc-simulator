import { interpolate, Segment, Workpiece } from './latheSim';

/** Radii along Z from face (index 0 = Z=0) toward chuck (negative Z). */
export function makeStock(wp: Workpiece, step = 0.5): { step: number; radii: number[] } {
  const n = Math.ceil(wp.length / step) + 1;
  const r = wp.diameter / 2;
  return { step, radii: Array.from({ length: n }, () => r) };
}

export function applyCut(
  stock: { step: number; radii: number[] },
  from: { x: number; z: number },
  to: { x: number; z: number },
  spindleOn: boolean
) {
  if (!spindleOn) return;
  const z0 = Math.min(from.z, to.z);
  const z1 = Math.max(from.z, to.z);
  const i0 = Math.max(0, Math.floor((-z1) / stock.step) - 1);
  const i1 = Math.min(stock.radii.length - 1, Math.ceil((-z0) / stock.step) + 1);
  for (let i = i0; i <= i1; i++) {
    const z = -i * stock.step;
    const t = Math.abs(to.z - from.z) < 1e-6 ? 0 : (z - from.z) / (to.z - from.z);
    const clamped = Math.min(1, Math.max(0, t));
    const xDia = from.x + (to.x - from.x) * clamped;
    const toolR = Math.max(0, xDia / 2);
    if (toolR < stock.radii[i]) stock.radii[i] = toolR;
  }
}

export function cutSegment(stock: { step: number; radii: number[] }, seg: Segment) {
  if (!seg.spindleOn || seg.kind === 'rapid') return;
  const steps = seg.kind.startsWith('arc') ? 12 : 4;
  let prev = seg.from;
  for (let i = 1; i <= steps; i++) {
    const p = interpolate(seg, i / steps);
    applyCut(stock, prev, p, true);
    prev = p;
  }
}

export function profilePath(
  stock: { step: number; radii: number[] },
  wp: Workpiece
): string {
  const pts: string[] = [];
  pts.push(`M 0 ${wp.diameter / 2}`);
  stock.radii.forEach((r, i) => {
    const z = -i * stock.step;
    pts.push(`L ${z} ${r}`);
  });
  const zEnd = -(stock.radii.length - 1) * stock.step;
  pts.push(`L ${zEnd} 0`);
  for (let i = stock.radii.length - 1; i >= 0; i--) {
    const z = -i * stock.step;
    pts.push(`L ${z} ${-stock.radii[i]}`);
  }
  pts.push('Z');
  return pts.join(' ');
}
