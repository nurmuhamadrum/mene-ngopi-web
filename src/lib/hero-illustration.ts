/**
 * Pure, deterministic geometry for the homepage poster hero illustration.
 * Every number is rounded so the server render and the first client render
 * produce identical SVG markup (no hydration mismatch).
 */

export type Pt = readonly [number, number];
export type Cubic = readonly [Pt, Pt, Pt, Pt];

export interface CenterlineSample {
  x: number;
  y: number;
  /** unit tangent */
  tx: number;
  ty: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function cubicAt(c: Cubic, t: number) {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const d = 3 * mt * t * t;
  const e = t * t * t;
  return {
    x: a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0],
    y: a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1],
    dx:
      3 * mt * mt * (c[1][0] - c[0][0]) +
      6 * mt * t * (c[2][0] - c[1][0]) +
      3 * t * t * (c[3][0] - c[2][0]),
    dy:
      3 * mt * mt * (c[1][1] - c[0][1]) +
      6 * mt * t * (c[2][1] - c[1][1]) +
      3 * t * t * (c[3][1] - c[2][1]),
  };
}

/** Samples a chain of cubic Béziers into `perSegment` points per segment (+ the final end point). */
export function sampleCubicPath(segments: readonly Cubic[], perSegment = 18): CenterlineSample[] {
  const out: CenterlineSample[] = [];
  segments.forEach((seg, si) => {
    const last = si === segments.length - 1;
    const count = last ? perSegment + 1 : perSegment;
    for (let i = 0; i < count; i++) {
      const p = cubicAt(seg, i / perSegment);
      const len = Math.hypot(p.dx, p.dy) || 1;
      out.push({ x: p.x, y: p.y, tx: p.dx / len, ty: p.dy / len });
    }
  });
  return out;
}

export interface RibbonOptions {
  /** wave phase; increasing it makes the wave travel upward along the ribbon */
  phase: number;
  /** max horizontal sway (px) reached at the top of the ribbon */
  amplitude: number;
  /** number of wave crests along the ribbon */
  waveCount: number;
  /** widest point of the ribbon (px) */
  maxWidth: number;
  /** width at the very tips (px) */
  tipWidth?: number;
}

/**
 * Builds a filled, tapered steam ribbon (thin where it leaves the cup, fuller in
 * the middle, pointed at the top) around a sampled centreline.
 */
export function steamRibbonPath(samples: CenterlineSample[], opts: RibbonOptions): string {
  const { phase, amplitude, waveCount, maxWidth, tipWidth = 0.6 } = opts;
  const n = samples.length;
  const left: string[] = [];
  const right: string[] = [];

  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const s = samples[i];
    const sway = amplitude * Math.pow(t, 1.15) * Math.sin(2 * Math.PI * (waveCount * t - phase));
    const half =
      (tipWidth + (maxWidth - tipWidth) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85)) / 2;
    const nx = -s.ty;
    const ny = s.tx;
    left.push(`${r1(s.x + sway + nx * half)} ${r1(s.y + ny * half)}`);
    right.push(`${r1(s.x + sway - nx * half)} ${r1(s.y - ny * half)}`);
  }

  return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
}

/* ── Croissant ─────────────────────────────────────────────────────────── */

export interface CroissantBand {
  id: string;
  d: string;
  /** centroid, used for the slightly enlarged tuck shadow */
  cx: number;
  cy: number;
  /** gradient axis: outer (light) → inner (dark) */
  g1: Pt;
  g2: Pt;
  highlight: string;
  sheen: string;
  laminations: string[];
}

const ARC_CY = 60;
const ARC_R = 56;
const SQUASH = 0.8; // 3/4 top-down perspective
const BOUNDS = [-24, 6, 36, 68, 112, 144, 174, 204];

function thickness(theta: number) {
  if (theta <= BOUNDS[0] || theta >= BOUNDS[BOUNDS.length - 1]) return 3;
  const d = Math.min(1, Math.abs(theta - 90) / 114);
  return 8 + 68 * (1 - Math.pow(d, 1.3));
}

function polar(thetaDeg: number, r: number): Pt {
  const a = (thetaDeg * Math.PI) / 180;
  return [r1(Math.cos(a) * r), r1((ARC_CY - Math.sin(a) * r) * SQUASH)];
}

const p = (pt: Pt) => `${pt[0]} ${pt[1]}`;

function band(a: number, b: number, idx: number): CroissantBand {
  const ov = 2;
  const isFirst = idx === 0;
  const isLast = idx === BOUNDS.length - 2;
  const Ta = thickness(a);
  const Tb = thickness(b);
  const m = (a + b) / 2;
  const Tm = thickness(m);
  const puff = Tm * 0.17;
  const bulA = isFirst ? 2 : 10;
  const bulB = isLast ? 2 : 10;
  const R = ARC_R;
  const span = b - a;

  const inA = polar(a - ov, R - Ta / 2);
  const outA = polar(a - ov, R + Ta / 2);
  const outB = polar(b + ov, R + Tb / 2);
  const inB = polar(b + ov, R - Tb / 2);

  const d = [
    `M${p(inA)}`,
    `C${p(polar(a - ov - bulA, R - Ta / 4))}, ${p(polar(a - ov - bulA, R + Ta / 4))}, ${p(outA)}`,
    `C${p(polar(a + span * 0.28, R + Tm / 2 + puff))}, ${p(polar(a + span * 0.72, R + Tm / 2 + puff))}, ${p(outB)}`,
    `C${p(polar(b + ov + bulB, R + Tb / 4))}, ${p(polar(b + ov + bulB, R - Tb / 4))}, ${p(inB)}`,
    `C${p(polar(b - span * 0.28, R - Tm / 2 - puff * 0.4))}, ${p(polar(a + span * 0.28, R - Tm / 2 - puff * 0.4))}, ${p(inA)}`,
    "Z",
  ].join(" ");

  const ha = a + span * 0.2;
  const hb = b - span * 0.22;
  const hr1 = R + Tm * 0.06;
  const hr2 = R + Tm * 0.36;
  const highlight = [
    `M${p(polar(ha, hr1))}`,
    `Q${p(polar(ha - 4, (hr1 + hr2) / 2))} ${p(polar(ha, hr2))}`,
    `Q${p(polar(m, hr2 + Tm * 0.07))} ${p(polar(hb, hr2))}`,
    `Q${p(polar(hb + 3, (hr1 + hr2) / 2))} ${p(polar(hb, hr1))}`,
    `Q${p(polar(m, hr1 - Tm * 0.04))} ${p(polar(ha, hr1))}`,
    "Z",
  ].join(" ");

  const sheen = `M${p(polar(a + span * 0.3, R + Tm * 0.27))} Q${p(polar(m, R + Tm * 0.37))} ${p(polar(b - span * 0.36, R + Tm * 0.26))}`;

  const laminations = [a + span * 0.3, b - span * 0.24].map(
    (th) =>
      `M${p(polar(th, R - Tm * 0.36))} Q${p(polar(th + 2.5, R))} ${p(polar(th, R + Tm * 0.3))}`
  );

  const c = polar(m, R);
  return {
    id: `band-${idx}`,
    d,
    cx: c[0],
    cy: c[1],
    g1: polar(m, R + Tm / 2),
    g2: polar(m, R - Tm / 2),
    highlight,
    sheen,
    laminations,
  };
}

/** Seven laminated bands, ordered tips → centre so the fat middle roll sits on top. */
export function croissantBands(): CroissantBand[] {
  const bands = BOUNDS.slice(0, -1).map((a, i) => band(a, BOUNDS[i + 1], i));
  const order = [0, 6, 1, 5, 2, 4, 3];
  return order.map((i) => bands[i]);
}
