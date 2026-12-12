import { Block, parseProgram } from './gcode';

export type MotionKind = 'rapid' | 'feed' | 'arcCw' | 'arcCcw' | 'dwell';

export type Segment = {
  kind: MotionKind;
  from: { x: number; z: number };
  to: { x: number; z: number };
  center?: { x: number; z: number };
  radius?: number;
  feed: number;
  speed: number;
  spindleOn: boolean;
  blockIndex: number;
  duration: number;
};

export type MachineState = {
  x: number;
  z: number;
  f: number;
  s: number;
  abs: boolean;
  diameterMode: boolean;
  feedPerRev: boolean;
  css: boolean;
  spindleDir: 0 | 1 | -1;
  tool: number;
  offset: number;
  modal: string[];
  running: boolean;
  finished: boolean;
  blockIndex: number;
  time: number;
  alarm?: string;
};

export type Workpiece = {
  type: 'solid' | 'tube';
  length: number;
  diameter: number;
  clampedLength: number;
  wall: number;
  color: string;
};

/** Work zero (the X/Z cross) relative to the blank.
 *  x: diameter shift from the spindle centerline.
 *  z: shift from the free face, positive away from the chuck.
 *  0,0 puts the cross on the center of the face. */
export type WorkOffset = { x: number; z: number };

/** Chuck body behind the tail of the blank. Makes L1 = length + 22, as in the reference screen. */
export const CHUCK_BODY = 22;

export type PartLayout = {
  length: number;
  clamped: number;
  stick: number;
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  faceZ: number;
  centerY: number;
  jawFaceZ: number;
  tailZ: number;
  diameter: number;
};

/** Places the blank in the chuck and the G54 cross in work coordinates (cross at 0,0). */
export function partLayout(wp: Workpiece, g54: WorkOffset): PartLayout {
  const length = Math.max(1, wp.length);
  const clamped = Math.min(Math.max(0, wp.clampedLength), length);
  const stick = length - clamped;
  const faceZ = -g54.z;
  const centerY = -g54.x / 2;
  return {
    length,
    clamped,
    stick,
    l1: length + CHUCK_BODY,
    l2: clamped,
    l3: stick,
    l4: clamped,
    faceZ,
    centerY,
    jawFaceZ: faceZ - stick,
    tailZ: faceZ - length,
    diameter: Math.max(1, wp.diameter),
  };
}

export function toolFromT(value: number): number {
  const n = value >= 100 ? Math.floor(value / 100) : Math.round(value);
  return Math.max(1, Math.min(12, n || 1));
}

export type ToolDef = {
  position: number;
  type: 'external' | 'internal' | 'na';
  process: 'turning' | 'facing' | 'grooving' | 'threading';
  insert: string;
  inscribed: number;
  noseR: number;
  lz: number;
  lx: number;
  r: number;
  angle: number;
  orient: number;
};

const HOME = { x: 421.277, z: 521.63 };

export function defaultWorkpiece(): Workpiece {
  return {
    type: 'solid',
    length: 100,
    diameter: 40,
    clampedLength: 40,
    wall: 0,
    color: '#9aa3ad',
  };
}

export function defaultTools(): ToolDef[] {
  return Array.from({ length: 12 }, (_, i) =>
    i === 0
      ? {
          position: 1,
          type: 'external',
          process: 'turning',
          insert: 'C 80°',
          inscribed: 7.94,
          noseR: 0.1,
          lz: 30,
          lx: 71.5,
          r: 0.1,
          angle: 50,
          orient: 8,
        }
      : {
          position: i + 1,
          type: 'na',
          process: 'turning',
          insert: '—',
          inscribed: 0,
          noseR: 0,
          lz: 0,
          lx: 0,
          r: 0,
          angle: 0,
          orient: 0,
        }
  );
}

function word(block: Block, letter: string): number | undefined {
  return block.words.find((w) => w.letter === letter)?.value;
}

function wordsG(block: Block): number[] {
  return block.words.filter((w) => w.letter === 'G').map((w) => w.value);
}

function wordsM(block: Block): number[] {
  return block.words.filter((w) => w.letter === 'M').map((w) => w.value);
}

function distXZ(a: { x: number; z: number }, b: { x: number; z: number }) {
  const dx = (b.x - a.x) / 2;
  const dz = b.z - a.z;
  return Math.hypot(dx, dz);
}

function moveDuration(len: number, feed: number, feedPerRev: boolean, rpm: number, rapid: boolean) {
  if (rapid) return Math.max(0.05, len / 8000) * 60;
  const fmmMin = feedPerRev ? feed * Math.max(rpm, 1) : Math.max(feed, 1);
  return Math.max(0.04, (len / fmmMin) * 60);
}

export function compileProgram(
  source: string,
  wp: Workpiece,
  opt?: { system?: 'A' | 'B' | 'C'; inch?: boolean }
): { segments: Segment[]; alarm?: string } {
  const blocks = parseProgram(source);
  const system = opt?.system ?? 'C';
  let inch = !!opt?.inch;
  const mm = (v: number) => (inch ? v * 25.4 : v);
  let x = HOME.x;
  let z = HOME.z;
  let abs = true;
  let f = 0.2;
  let s = 0;
  let css = false;
  let feedPerRev = true;
  let spindle: 0 | 1 | -1 = 0;
  const segments: Segment[] = [];
  let i = 0;

  const addLinear = (nx: number, nz: number, rapid: boolean, blockIndex: number) => {
    const from = { x, z };
    const to = { x: nx, z: nz };
    const len = distXZ(from, to);
    if (len < 1e-6) {
      x = nx;
      z = nz;
      return;
    }
    const rpm = css ? (s * 1000) / Math.max(Math.PI * Math.max(nx, 1), 1) : s;
    segments.push({
      kind: rapid ? 'rapid' : 'feed',
      from,
      to,
      feed: f,
      speed: s,
      spindleOn: spindle !== 0,
      blockIndex,
      duration: moveDuration(len, f, feedPerRev, rpm, rapid),
    });
    x = nx;
    z = nz;
  };

  const resolveXZ = (block: Block) => {
    const X = word(block, 'X');
    const Z = word(block, 'Z');
    const U = word(block, 'U');
    const W = word(block, 'W');
    let nx = x;
    let nz = z;
    if (X !== undefined) nx = abs ? mm(X) : x + mm(X);
    if (Z !== undefined) nz = abs ? mm(Z) : z + mm(Z);
    if (U !== undefined) nx = x + mm(U);
    if (W !== undefined) nz = z + mm(W);
    return { nx, nz, has: X !== undefined || Z !== undefined || U !== undefined || W !== undefined };
  };

  while (i < blocks.length) {
    const block = blocks[i];
    const gs = wordsG(block);
    const ms = wordsM(block);
    if (gs.includes(20)) inch = true;
    if (gs.includes(21)) inch = false;
    if (word(block, 'F') !== undefined) f = mm(word(block, 'F')!);
    if (word(block, 'S') !== undefined) s = word(block, 'S')!;
    if (system === 'A') {
      abs = true;
      if (gs.includes(98)) feedPerRev = false;
      if (gs.includes(99)) feedPerRev = true;
    } else {
      if (gs.includes(90)) abs = true;
      if (gs.includes(91)) abs = false;
      if (gs.includes(94)) feedPerRev = false;
      if (gs.includes(95)) feedPerRev = true;
      if (system === 'C' && gs.includes(98)) feedPerRev = false;
      if (system === 'C' && gs.includes(99)) feedPerRev = true;
    }
    if (gs.includes(96)) css = true;
    if (gs.includes(97)) css = false;
    if (ms.includes(3)) spindle = 1;
    if (ms.includes(4)) spindle = -1;
    if (ms.includes(5)) spindle = 0;
    if (ms.includes(30) || ms.includes(2)) break;

    if (gs.includes(28)) {
      addLinear(HOME.x, HOME.z, true, block.index);
      i += 1;
      continue;
    }

    // G73 pattern repeat (simplified: run P-Q profile once after approach)
    if (gs.includes(73) && word(block, 'P') !== undefined && word(block, 'Q') !== undefined) {
      const p = word(block, 'P')!;
      const q = word(block, 'Q')!;
      const start = blocks.findIndex((b) => b.n === p);
      const end = blocks.findIndex((b) => b.n === q);
      if (start >= 0 && end >= start) {
        const passes = 4;
        for (let pass = 1; pass <= passes; pass++) {
          const t = pass / passes;
          for (let k = start; k <= end; k++) {
            const b = blocks[k];
            const r = resolveXZ(b);
            if (!r.has) continue;
            const nx = x + (r.nx - x) * t + (1 - t) * 4;
            const nz = r.nz;
            addLinear(nx, nz, wordsG(b).includes(0), b.index);
          }
        }
      }
      i += 1;
      continue;
    }

    const motion = gs.find((g) => g === 0 || g === 1 || g === 2 || g === 3);
    const r = resolveXZ(block);
    if (motion === 0 || (motion === undefined && r.has && !gs.length)) {
      if (r.has) addLinear(r.nx, r.nz, true, block.index);
    } else if (motion === 1) {
      if (r.has) addLinear(r.nx, r.nz, false, block.index);
    } else if (motion === 2 || motion === 3) {
      if (r.has) {
        const from = { x, z };
        const to = { x: r.nx, z: r.nz };
        const Rword = word(block, 'R');
        const R = Rword === undefined ? undefined : mm(Rword);
        const I = mm(word(block, 'I') ?? 0);
        const K = mm(word(block, 'K') ?? 0);
        let cx: number;
        let cz: number;
        let rad: number;
        if (R !== undefined) {
          const chord = distXZ(from, to);
          const h = Math.sqrt(Math.max(R * R - (chord / 2) ** 2, 0));
          const mx = (from.x + to.x) / 2;
          const mz = (from.z + to.z) / 2;
          const dx = (to.z - from.z) / (chord || 1);
          const dz = -(to.x - from.x) / 2 / (chord || 1);
          const sign = motion === 2 ? 1 : -1;
          cx = mx + dx * h * sign;
          cz = mz + dz * h * sign * 2;
          rad = Math.abs(R);
        } else {
          cx = from.x / 2 + I;
          cz = from.z + K;
          rad = Math.hypot(from.x / 2 - cx, from.z - cz);
        }
        const len = Math.max(rad * 0.8, distXZ(from, to));
        const rpm = css ? (s * 1000) / Math.max(Math.PI * Math.max(r.nx, 1), 1) : s;
        segments.push({
          kind: motion === 2 ? 'arcCw' : 'arcCcw',
          from,
          to,
          center: { x: cx * 2, z: cz },
          radius: rad,
          feed: f,
          speed: s,
          spindleOn: spindle !== 0,
          blockIndex: block.index,
          duration: moveDuration(len, f, feedPerRev, rpm, false),
        });
        x = r.nx;
        z = r.nz;
      }
    }
    i += 1;
  }

  void wp;
  return { segments };
}

export function interpolate(seg: Segment, t: number): { x: number; z: number } {
  const u = Math.min(1, Math.max(0, t));
  if (seg.kind === 'arcCw' || seg.kind === 'arcCcw') {
    const cx = (seg.center?.x ?? (seg.from.x + seg.to.x) / 2) / 2;
    const cz = seg.center?.z ?? (seg.from.z + seg.to.z) / 2;
    const a0 = Math.atan2(seg.from.x / 2 - cx, seg.from.z - cz);
    const a1 = Math.atan2(seg.to.x / 2 - cx, seg.to.z - cz);
    let da = a1 - a0;
    if (seg.kind === 'arcCw' && da > 0) da -= Math.PI * 2;
    if (seg.kind === 'arcCcw' && da < 0) da += Math.PI * 2;
    const a = a0 + da * u;
    const rad = seg.radius ?? Math.hypot(seg.from.x / 2 - cx, seg.from.z - cz);
    return { x: (cx + Math.sin(a) * rad) * 2, z: cz + Math.cos(a) * rad };
  }
  return {
    x: seg.from.x + (seg.to.x - seg.from.x) * u,
    z: seg.from.z + (seg.to.z - seg.from.z) * u,
  };
}

export function sampleArc(seg: Segment, steps = 16): { x: number; z: number }[] {
  return Array.from({ length: steps + 1 }, (_, i) => interpolate(seg, i / steps));
}

export { HOME };
