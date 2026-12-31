import type { FlowPreset } from '../data/journey';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface PointerField {
  /** Normalised x (0–1). */
  x: number;
  /** Normalised y (0–1). */
  y: number;
  /** 0–1 presence of the pointer. */
  force: number;
  /** Canvas aspect ratio (width / height), so the field stays round. */
  aspect: number;
}

export interface StrandSeed {
  phase: number;
  tilt: number;
  weight: number;
}

/** A fixed point in the flow so the first painted frame is deterministic. */
export const THROUGHLINE_TIME0 = 3.4;

/** Vertical gain applied when mapping normalised y to pixels. */
export const VERTICAL_GAIN = 0.74;

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = Math.min(1, Math.max(0, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

export function rgba(c: RGB, a = 1): string {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
}

function hash(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** Deterministic per-strand values (phase, asymmetry, weight). */
export function strandSeed(i: number): StrandSeed {
  return {
    phase: hash(i + 1.37) * Math.PI * 2,
    tilt: hash(i * 1.93 + 7.1) * 2 - 1,
    weight: hash(i * 2.71 + 13.7),
  };
}

/**
 * Vertical position of strand `v` (−1…1) at horizontal position `x` (0…1).
 * Shared by the animated canvas and the build-time SVG fallback.
 */
export function strandY(
  x: number,
  v: number,
  seed: StrandSeed,
  t: number,
  p: FlowPreset,
  pointer?: PointerField,
): number {
  const edge = Math.pow(Math.max(0, Math.sin(Math.PI * x)), 0.62);
  const spread = p.spread * (0.2 + 0.8 * edge);
  const base = 0.5 + v * spread;

  const drift =
    Math.sin(
      x * Math.PI * 2 * p.freq * (0.6 + 0.28 * seed.tilt) +
        t * p.speed * (0.65 + 0.6 * seed.weight) +
        seed.phase,
    ) *
    0.075 *
    p.amp *
    (0.35 + 0.65 * edge);

  const weave =
    Math.sin(
      x * Math.PI * (2.2 + p.weave * 1.8) +
        v * (2.1 + p.weave * 2.4) +
        t * p.speed * 0.55 +
        seed.phase * 0.35,
    ) *
    0.062 *
    p.amp *
    p.weave *
    edge;

  const fine =
    Math.sin(x * Math.PI * 2 * p.freq * 2.4 - t * p.speed * 0.9 + seed.weight * 9.1) *
    0.016 *
    p.amp;

  let y = base + drift + weave + fine;

  if (pointer && pointer.force > 0.001) {
    const dx = (x - pointer.x) * pointer.aspect;
    const dy = y - pointer.y;
    const influence = Math.exp(-(dx * dx + dy * dy) / (2 * 0.15 * 0.15));
    const dir = dy / (Math.abs(dy) + 0.035);
    y += dir * influence * pointer.force * 0.1 * (0.35 + 0.65 * edge);
  }

  return y;
}

export interface PacketSeed {
  strand: number;
  offset: number;
  rate: number;
  length: number;
}

/** Deterministic packet (bright travelling pulse) parameters. */
export function packetSeed(k: number, strands: number): PacketSeed {
  return {
    strand: Math.floor(hash(k * 3.17 + 0.5) * strands),
    offset: hash(k * 5.41 + 2.9),
    rate: 0.055 + hash(k * 7.73 + 4.1) * 0.085,
    length: 0.035 + hash(k * 9.13 + 6.3) * 0.06,
  };
}

export interface FallbackPath {
  d: string;
  opacity: number;
  width: number;
  bright: boolean;
}

export interface FallbackDrawing {
  paths: FallbackPath[];
  packets: { d: string; cx: number; cy: number }[];
  width: number;
  height: number;
}

/**
 * Static SVG drawing of a flow preset, rendered at build time so the hero
 * still has its illustration when JavaScript is unavailable.
 */
export function buildFallback(
  p: FlowPreset,
  color: string,
  count = 40,
  t = THROUGHLINE_TIME0,
  width = 600,
  height = 420,
): FallbackDrawing {
  const rgb = hexToRgb(color);
  const toX = (x: number) => Math.round(x * width * 10) / 10;
  const toY = (y: number) => Math.round((0.5 + (y - 0.5) * VERTICAL_GAIN) * height * 10) / 10;

  const paths: FallbackPath[] = [];
  const steps = 42;

  for (let i = 0; i < count; i++) {
    const v = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    const seed = strandSeed(i);
    let d = '';
    for (let s = 0; s <= steps; s++) {
      const x = s / steps;
      const y = strandY(x, v, seed, t, p);
      d += `${s === 0 ? 'M' : 'L'}${toX(x)} ${toY(y)} `;
    }
    paths.push({
      d: d.trim(),
      opacity: 0.1 + seed.weight * 0.26,
      width: 0.8 + seed.weight * 0.7,
      bright: false,
    });
  }

  // A few brighter accent strands, matching the canvas treatment.
  for (let i = 0; i < count; i += 9) {
    const v = (i / (count - 1)) * 2 - 1;
    const seed = strandSeed(i);
    let d = '';
    for (let s = 0; s <= steps; s++) {
      const x = s / steps;
      const y = strandY(x, v, seed, t, p);
      d += `${s === 0 ? 'M' : 'L'}${toX(x)} ${toY(y)} `;
    }
    paths.push({ d: d.trim(), opacity: 0.5, width: 1.4, bright: true });
  }

  const light = mixRgb(rgb, { r: 255, g: 255, b: 255 }, 0.6);
  const packets: FallbackDrawing['packets'] = [];
  for (let k = 0; k < Math.min(p.pulses, 8); k++) {
    const packet = packetSeed(k + 3, count);
    const seed = strandSeed(packet.strand);
    const v = (packet.strand / (count - 1)) * 2 - 1;
    const head = (packet.offset + t * packet.rate) % 1;
    const n = 7;
    let d = '';
    for (let s = 0; s <= n; s++) {
      const x = head - packet.length + (packet.length * s) / n;
      if (x < 0) continue;
      const y = strandY(x, v, seed, t, p);
      d += `${d === '' ? 'M' : 'L'}${toX(x)} ${toY(y)} `;
    }
    if (d === '') continue;
    const hy = strandY(head, v, seed, t, p);
    packets.push({
      d: d.trim(),
      cx: toX(head),
      cy: toY(hy),
    });
  }

  return { paths, packets, width, height };
}

export function fallbackColorBright(color: string): string {
  const light = mixRgb(hexToRgb(color), { r: 255, g: 255, b: 255 }, 0.6);
  return rgba(light, 1);
}
