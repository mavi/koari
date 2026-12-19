"use strict";
// Işıyan Lilyum: ASCII harflerle canlı çizilen animasyon.
// Sürükle: buketi döndür. Tekerlek / iki parmak: yakınlaştır. Çift tıklama: yakınlaştırmayı sıfırla.
// Boşluk: duraklat, R: baştan başlat.

const WIDTH = 1080, HEIGHT = 1920, FPS = 30;
// Harf boyutu (1080 genişlikte piksel). 8 orijinal yoğunluk; yavaş cihaz bir sonrakine geçer.
const QUALITY = [8, 10, 12, 15], BUDGET = 20;            // BUDGET: bir kare için en fazla ms
const INTRO = 4, LOOP = 11, SEED = 11;
const BACKGROUND = [4, 2, 3];
const TAU = Math.PI * 2, HALF = HEIGHT / WIDTH / 2, STEPS = 240;
const LR = 0.30, LG = 0.59, LB = 0.11;
const FILL_HEAD = 1.4, GLOW_BREATH = 0.08, BREATH = 0.04, SWAY = 5, ROLL = 1.2, NOD = 2;
const SPARKLE_TIMES = [3.0, 3.7], SPARKLES = 300, GLITTER = 140;
const FONT = 'Consolas, Menlo, "DejaVu Sans Mono", "Roboto Mono", "Courier New", monospace';

const LILIES = [
  { at: [0.53, 0.59, 0.00], axis: [0.03, 0.62, 0.78], size: 0.52, spin: 8, times: [1.6, 3.5],
    anther: [[104, 20, 50], [178, 52, 88]], stamen: [0.03, 0.74, 0.67] },
  { at: [0.29, 1.13, 0.06], axis: [-0.50, 0.42, 0.75], size: 0.49, spin: 22, times: [1.0, 3.0],
    anther: [[150, 78, 34], [232, 150, 72]], stamen: [-0.40, 0.55, 0.73] },
];
const OPEN_PROFILE = [[24, 44, 64, 84, 106, 132], [28, 50, 70, 92, 116, 142]];
const CLOSED_PROFILE = [24, 14, 4, -4, -10, -15];
const STEMS = [
  [[[0.54, 0.66], [0.56, 0.98], [0.60, 1.38], [0.61, 1.84]], 0.010],
  [[[0.33, 1.17], [0.44, 1.36], [0.56, 1.58], [0.59, 1.84]], 0.009],
  [[[0.69, 1.31], [0.68, 1.47], [0.65, 1.64], [0.62, 1.84]], 0.008],
];
const LEAVES = [
  [[[0.55, 0.84], [0.68, 0.76], [0.82, 0.71], [0.95, 0.62]], 0.034, 60, -0.02],
  [[[0.58, 1.34], [0.72, 1.24], [0.85, 1.16], [0.97, 1.03]], 0.030, -50, 0.02],
  [[[0.56, 1.50], [0.43, 1.43], [0.30, 1.37], [0.17, 1.24]], 0.030, 40, 0.03],
  [[[0.60, 1.64], [0.68, 1.50], [0.78, 1.42], [0.90, 1.36]], 0.024, -30, 0.04],
];
const FIBERS = 120, FIBER_ROOT = [0.60, 1.84], BUD_BASE = [0.69, 1.31, 0.03];
const FIBER_TARGETS = [[0.53, 0.64], [0.33, 1.17], [0.69, 1.31], [0.93, 0.63], [0.96, 1.04], [0.12, 1.30],
  [0.10, 0.92], [0.88, 0.90], [0.42, 0.82], [0.82, 1.38], [0.58, 0.75], [0.45, 1.05], [0.25, 1.42], [0.75, 1.02]];
const FIBER_COLORS = [[214, 240, 180], [255, 238, 204], [255, 214, 168], [255, 192, 212]];
const FIBER_CHANCE = [0.35, 0.65, 0.85, 1];
const STEM_COLOR = [186, 228, 160], PETAL_RIM = [255, 228, 242];
const FILAMENT_COLOR = [255, 230, 222], PISTIL_COLOR = [252, 238, 220], STIGMA_COLOR = [246, 214, 206];
const SMOKE_COPPER = [218, 110, 132], SMOKE_ROSE = [240, 136, 182], SMOKE_CREST = [255, 214, 232];
const SPARK_COLOR = [255, 250, 255], NEON_GLOW = [255, 105, 170];
const KIND_GLOW = [0.22, 0.65, 0.50, 0.55, 0.45, 0.20, 2.2, 0.5];
const PETAL = 1, GREEN = 2, FILAMENT = 3, ANTHER = 4, STIGMA = 5, SPARK = 6, PISTIL = 7; // 0: duman
const RAMPS = [" .,:;~", ".,:;+*#", ".,:;+*", ".:+*", ".:;+*", ".:+*", ".+*", "=+*"];
const CHARS = [...new Set(" " + RAMPS.join(""))];          // CHARS[0] boşluk
const RAMP_INDEX = RAMPS.map(r => [...r].map(c => CHARS.indexOf(c)));

// ---- Matematik ----
const { sin, cos, exp, floor, round, abs, min, max, sqrt, PI } = Math;
const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
const smooth = (lo, hi, x) => { x = clamp((x - lo) / (hi - lo), 0, 1); return x * x * (3 - 2 * x); };
const sq = x => x * x;
const pow10 = x => { const x2 = x * x, x4 = x2 * x2; return x4 * x4 * x2; };
const rad = d => d * PI / 180;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => mul(a, 1 / max(norm(a), 1e-9));
const world = (x, y, z = 0) => [x - 0.5, HALF - y, z];
// Matrisler 3 satır; noktalar satır vektörü: p @ M
const apply = (p, m) => [0, 1, 2].map(j => p[0] * m[0][j] + p[1] * m[1][j] + p[2] * m[2][j]);
const matmul = (a, b) => a.map(row => apply(row, b));
const transpose = m => [0, 1, 2].map(i => [m[0][i], m[1][i], m[2][i]]);
const LIGHT_DIR = unit([-0.30, 0.60, 0.74]);

function rotation(axis, angle) {
  const [x, y, z] = unit(axis), c = cos(angle), s = sin(angle), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s],
          [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
          [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
}
function flowerFrame(axis, spin) {
  axis = unit(axis);
  const side = unit(cross(axis, [0, 0, 1])), front = cross(side, axis), c = cos(spin), s = sin(spin);
  return [add(mul(side, c), mul(front, s)), axis, sub(mul(front, c), mul(side, s))];
}
function makeRng(seed) {                                   // mulberry32
  const next = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    uniform: (a, b) => a + (b - a) * next(),
    normal: (m, s) => m + s * sqrt(-2 * Math.log(1 - next())) * cos(TAU * next()),
    int: (a, b) => a + floor(next() * (b - a)),
  };
}
function hash(i, j, seed) {
  const h = sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
  return h - floor(h);
}
function fbm(x, y, octaves, seed) {
  let total = 0, amp = 0.5, sum = 0;
  for (let k = 0; k < octaves; k++) {
    const xi = floor(x), yi = floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, seed + k), b = hash(xi + 1, yi, seed + k);
    const c = hash(xi, yi + 1, seed + k), d = hash(xi + 1, yi + 1, seed + k);
    const top = a + (b - a) * fx, bottom = c + (d - c) * fx;
    total += amp * (top + (bottom - top) * fy);
    sum += amp; x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; amp *= 0.5;
  }
  return total / sum;
}
function bezier(p, n) {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), q = 1 - t, w = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
    return [0, 1, 2].map(j => w[0] * p[0][j] + w[1] * p[1][j] + w[2] * p[2][j] + w[3] * p[3][j]);
  });
}
function gradient(path) {
  const n = path.length;
  return path.map((_, i) => i === 0 ? sub(path[1], path[0]) : i === n - 1 ? sub(path[i], path[i - 1])
    : mul(sub(path[i + 1], path[i - 1]), 0.5));
}
// n x m noktalı yüzeyde her noktanın kapladığı alan
function sheetArea(pos, n, m) {
  const area = new Float32Array(n * m), at = (i, j) => { const k = 3 * (i * m + j); return [pos[k], pos[k + 1], pos[k + 2]]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const i0 = max(i - 1, 0), i1 = min(i + 1, n - 1), j0 = max(j - 1, 0), j1 = min(j + 1, m - 1);
    area[i * m + j] = norm(cross(mul(sub(at(i1, j), at(i0, j)), 1 / (i1 - i0)), mul(sub(at(i, j1), at(i, j0)), 1 / (j1 - j0))));
  }
  return area;
}
function tube(path, radius, around) {
  const pos = [], nrm = [], area = [];
  gradient(path).forEach((g, i) => {
    const t = unit(g), side = unit(cross(t, abs(t[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), up = cross(t, side), r = radius(i);
    for (let k = 0; k < around; k++) {
      const a = TAU * k / around, ring = add(mul(side, cos(a)), mul(up, sin(a)));
      pos.push(...add(path[i], mul(ring, r))); nrm.push(...ring); area.push(norm(g) * r * TAU / around);
    }
  });
  return { pos, nrm, area };
}

// Kutu bulanıklığı (kenar dışı sıfır), kanallar iç içe
function boxBlur(src, dst, w, h, r, horizontal, ch = 3) {
  const k = 1 / (2 * r + 1), row = w * ch;
  if (horizontal) {
    for (let y = 0; y < h; y++) for (let c = 0; c < ch; c++) {
      const base = y * row + c;
      let sum = 0;
      for (let i = 0; i < r && i < w; i++) sum += src[base + i * ch];
      for (let i = 0; i < w; i++) {
        if (i + r < w) sum += src[base + (i + r) * ch];
        dst[base + i * ch] = sum * k;
        if (i >= r) sum -= src[base + (i - r) * ch];
      }
    }
    return;
  }
  const sum = new Float64Array(row);                       // sütun toplamları: bellek sırayla okunur
  for (let y = 0; y < r && y < h; y++) for (let x = 0, o = y * row; x < row; x++) sum[x] += src[o + x];
  for (let y = 0; y < h; y++) {
    if (y + r < h) for (let x = 0, o = (y + r) * row; x < row; x++) sum[x] += src[o + x];
    for (let x = 0, o = y * row; x < row; x++) dst[o + x] = sum[x] * k;
    if (y >= r) for (let x = 0, o = (y - r) * row; x < row; x++) sum[x] -= src[o + x];
  }
}
function softGlow(src, a, b, w, h, r, ch = 3) {            // sonuç b'de
  boxBlur(src, a, w, h, r, false, ch); boxBlur(a, b, w, h, r, true, ch);
  boxBlur(b, a, w, h, r, false, ch); boxBlur(a, b, w, h, r, true, ch);
}

// ---- Geometri ----
function petalColor(s, v) {
  const a = abs(v);
  const deep = exp(-sq((a - 0.45) / 0.26)) * smooth(0.12, 0.45, s) * smooth(1.0, 0.65, s);
  const midrib = exp(-sq(v / 0.07)) * smooth(0.95, 0.30, s), throat = smooth(0.30, 0.04, s);
  const rim = max(smooth(0.93, 1, a), smooth(0.96, 1, s));
  const vein = (0.5 + 0.5 * cos(PI * 7 * v + 2.5 * s * Math.sign(v))) ** 12 * smooth(0.08, 0.30, s) * smooth(0.98, 0.70, s);
  let color = mix([242, 98, 162], [208, 46, 124], 0.75 * deep);
  color = mix(color, [255, 196, 218], max(0.6 * midrib, 0.7 * vein));
  color = mix(mix(color, [255, 232, 224], throat), PETAL_RIM, rim);
  return mul(color, 0.53 * (0.75 + 0.5 * smooth(0.2, 0.9, a)) + rim + 0.5 * midrib + 0.30 * throat + 0.45 * vein);
}

class Lily {
  constructor(spec, rng, detail, cellArea) {
    this.center = world(...spec.at); this.size = spec.size; this.times = spec.times; this.antherColors = spec.anther;
    this.frame = flowerFrame(spec.axis, rad(spec.spin));
    this.offset = rng.uniform(0, TAU);
    this.nodAxis = [cos(this.offset), 0, sin(this.offset)];
    const n = max(16, round(132 * detail)), m = max(16, round(40 * detail)), count = 6 * n * m;
    this.count = count;
    this.key = new Uint16Array(count);
    for (const name of ["cosPhi", "sinPhi", "across", "lift", "s", "shimmer"]) this[name] = new Float32Array(count);
    this.paint = new Float32Array(3 * count);
    this.pos = new Float32Array(3 * count);
    let p = 0;
    for (let k = 0; k < 6; k++) {
      const kind = k % 2, width = kind ? 0.23 : 0.31, wave0 = rng.uniform(0, TAU), phi = TAU * k / 6 + rng.uniform(-0.06, 0.06);
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++, p++) {
        const s = i / (n - 1), v = -1 + 2 * j / (m - 1);
        const shape = max(sin(PI * (0.07 + 0.93 * s) ** 0.95), 0) ** 0.8;
        this.lift[p] = (0.17 * v * v - 0.055 * exp(-sq(v / 0.16))) * shape * width / 0.29
          + 0.05 * sin(17 * s + wave0 + 1.2 * Math.sign(v)) * abs(v) ** 2.5 * shape;
        this.key[p] = kind * (STEPS + 1) + round(s * STEPS);
        this.cosPhi[p] = cos(phi); this.sinPhi[p] = sin(phi);
        this.across[p] = v * shape * width; this.s[p] = s;
        this.shimmer[p] = TAU * 4 * fbm(s * 5 + 3.1 * k, v * 2.2 + 7 * k, 3, 50 + k);
        this.paint.set(petalColor(s, v), 3 * p);
      }
    }
    this.local(1);
    this.area = new Float32Array(count);
    for (let k = 0; k < 6; k++) this.area.set(sheetArea(this.pos.subarray(3 * k * n * m), n, m), k * n * m);
    for (let i = 0; i < 3 * count; i++) this.paint[i] *= this.area[floor(i / 3)] / cellArea;
    this.stamens(rng, unit(this.frame.map(r => r[0] * spec.stamen[0] + r[1] * spec.stamen[1] + r[2] * spec.stamen[2])), cellArea);
  }
  stamens(rng, up, cellArea) {
    const side = unit(cross(up, [0, 0, 1])), ahead = cross(up, side);
    const linePos = [], linePaint = [], pos = [], nrm = [], kind = [];
    for (let k = 0; k < 7; k++) {
      const pistil = k === 6, angle = TAU * (k + 0.5) / 6 + rng.uniform(-0.15, 0.15);
      const out = add(mul(side, cos(angle)), mul(ahead, sin(angle)));
      const reach = pistil ? 0.84 : 0.70 * rng.uniform(0.92, 1.05), spread = pistil ? 0.10 : 0.24 * rng.uniform(0.85, 1.1);
      const path = bezier([mul(up, 0.05), add(mul(up, reach * 0.4), mul(out, 0.17 * spread)),
        add(mul(up, reach * 0.8), mul(out, 0.38 * spread)), add(mul(up, reach), mul(out, spread))], 48);
      const line = tube(path, i => pistil ? 0.016 + 0.006 * i / 47 : 0.012 - 0.004 * i / 47, 10);
      linePos.push(...line.pos);
      for (const a of line.area) linePaint.push(...mul(pistil ? PISTIL_COLOR : FILAMENT_COLOR, 2.4 * a * this.size ** 2 / cellArea));
      for (const q of path.slice(4)) { pos.push(...q); nrm.push(0, 0, 0); kind.push(pistil ? PISTIL : FILAMENT); }
      const tip = path[47];
      if (pistil) {
        for (let i = 0; i < 700; i++) {
          const b = unit([rng.normal(0, 1), rng.normal(0, 1), rng.normal(0, 1)]), lobe = 1 + 0.22 * cos(3 * Math.atan2(b[2], b[0]));
          pos.push(tip[0] + b[0] * 0.040 * lobe, tip[1] + b[1] * 0.026 * lobe, tip[2] + b[2] * 0.040 * lobe);
          nrm.push(...b); kind.push(STIGMA);
        }
      } else {
        const tangent = unit(sub(tip, path[42])), along = i => -1 + 2 * i / 17;
        const bar = Array.from({ length: 18 }, (_, i) => add(add(tip, mul(tangent, 0.065 * along(i))), mul(out, 0.015 * along(i) ** 2)));
        const t = tube(bar, i => 0.016 * sqrt(clamp(1.15 - along(i) ** 2, 0, 1)), 12);
        pos.push(...t.pos); nrm.push(...t.nrm);
        for (let i = 0; i < t.area.length; i++) kind.push(ANTHER);
      }
    }
    this.linePos = new Float32Array(linePos); this.linePaint = new Float32Array(linePaint);
    this.antherPos = new Float32Array(pos); this.antherNrm = new Float32Array(nrm); this.antherKind = new Uint8Array(kind);
  }
  local(bloom) {                                           // taç yaprakların açıklığa göre yerel konumu
    const S = new Float32Array(2 * (STEPS + 1)), C = S.slice(), R = S.slice(), H = S.slice();
    for (let kind = 0, q = 0; kind < 2; kind++) {
      let r = 0, h = 0;
      for (let i = 0; i <= STEPS; i++, q++) {
        const f = i / STEPS * 5, a = min(floor(f), 4), t = f - a, o = OPEN_PROFILE[kind];
        const closed = CLOSED_PROFILE[a] + (CLOSED_PROFILE[a + 1] - CLOSED_PROFILE[a]) * t;
        const theta = rad(closed + (o[a] + (o[a + 1] - o[a]) * t - closed) * bloom);
        S[q] = sin(theta); C[q] = cos(theta);
        R[q] = 0.05 + (r += S[q]) / STEPS; H[q] = (h += C[q]) / STEPS;
      }
    }
    const spread = 0.55 + 0.45 * bloom, { pos, key, lift, across, cosPhi, sinPhi, size } = this;
    for (let i = 0, p = 0; i < this.count; i++, p += 3) {
      const k = key[i], radial = R[k] - lift[i] * C[k], a = across[i] * spread;
      pos[p] = (radial * cosPhi[i] - a * sinPhi[i]) * size;
      pos[p + 1] = (H[k] + lift[i] * S[k]) * size;
      pos[p + 2] = (radial * sinPhi[i] + a * cosPhi[i]) * size;
    }
    return pos;
  }
  state(t, phase) {
    const [t0, t1] = this.times, span = t1 - t0;
    return { fill: (t - t0) / span * 1.25,
      bloom: smooth(t0 + 0.25 * span, t1, t) * (1 - 0.5 * BREATH * (1 - cos(phase + this.offset))),
      glow: 1 + GLOW_BREATH * sin(phase + this.offset) };
  }
}

function makeBud(rng, detail, cellArea) {
  const n = round(130 * detail), m = round(110 * detail), frame = flowerFrame([0.36, 0.90, 0.25], 0), offset = rng.uniform(0, TAU);
  const pos = new Float32Array(3 * n * m), paint = new Float32Array(3 * n * m), S = new Float32Array(n * m);
  for (let i = 0, p = 0; i < n; i++) for (let j = 0; j < m; j++, p++) {
    const s = i / (n - 1), a = TAU * j / m, twist = a + rad(50) * s;
    const r = 0.098 * max(max(sin(PI * s ** 1.6), 0) ** 0.7 * (1 + 0.08 * cos(3 * twist)), 0.14 * (1 - s));
    pos.set(apply([r * cos(a), s * 0.56, r * sin(a)], frame), 3 * p);
    S[p] = s;
    const seam = exp(-(1 + cos(3 * twist)) / 0.05);
    let color = mix([214, 74, 136], [238, 120, 164], smooth(0.25, 0.85, s));
    color = mix(mix(color, PETAL_RIM, max(seam, smooth(0.88, 1, s))), STEM_COLOR, smooth(0.14, 0.03, s));
    paint.set(mul(color, 0.65 * (1 + 1.4 * seam + 0.8 * smooth(0.86, 1, s))), 3 * p);
  }
  const area = sheetArea(pos, n, m);
  for (let i = 0; i < paint.length; i++) paint[i] *= area[floor(i / 3)] / cellArea;
  return { base: world(...BUD_BASE), offset, nodAxis: [cos(offset), 0, sin(offset)], pos, paint, s: S, area };
}

function makeGreenery(rng, detail, cellArea) {
  const pos = [], paint = [], U = [], start = [], length = [];
  const put = (p, color, area, u, t0, len) => {
    pos.push(p[0], p[1], p[2]);
    const k = area / cellArea; paint.push(color[0] * k, color[1] * k, color[2] * k);
    U.push(u); start.push(t0); length.push(len);
  };
  // Sapın üst ucu çiçeğin tabanına (üç boyutta) bağlanır; yoksa buket döndürülünce sap çiçekten ayrık görünür.
  const tops = [LILIES[0].at, LILIES[1].at, BUD_BASE];
  STEMS.forEach(([points, radius], k) => {
    const around = max(10, round(22 * detail)), n = round(220 * detail);
    const path = bezier(points.map(([x, y], i) => i ? world(x, y, -0.04) : world(...tops[k])), n);
    const t = tube(path, () => radius, around), color = mul(STEM_COLOR, 0.45);
    t.area.forEach((a, i) => put(t.pos.slice(3 * i, 3 * i + 3), color, a, 1 - floor(i / around) / (n - 1), 0, 1.4));
  });
  for (const [points, width, twist, depth] of LEAVES) {
    const n = round(140 * detail), m = max(8, round(16 * detail)), path = bezier(points.map(([x, y]) => world(x, y, depth)), n);
    const grid = new Float32Array(3 * n * m);
    gradient(path).forEach((g, i) => {
      const s = i / (n - 1), t = unit(g), side0 = unit(cross(t, [0, 0, 1])), normal0 = cross(t, side0), turn = rad(twist) * s;
      const side = add(mul(side0, cos(turn)), mul(normal0, sin(turn))), normal = sub(mul(normal0, cos(turn)), mul(side0, sin(turn)));
      const half = width * max(sin(PI * s ** 0.8), 0) ** 0.7;
      for (let j = 0; j < m; j++) {
        const across = (-1 + 2 * j / (m - 1)) * half;
        grid.set(add(add(path[i], mul(side, across)), mul(normal, 0.25 * abs(across))), 3 * (i * m + j));
      }
    });
    const area = sheetArea(grid, n, m);
    for (let i = 0; i < n * m; i++) {
      const v = -1 + 2 * (i % m) / (m - 1), rim = smooth(0.70, 1, abs(v));
      const color = mul(mix([160, 214, 146], [236, 255, 224], rim), 0.60 * (1 + 1.6 * rim + 0.6 * exp(-sq(v / 0.12))));
      put(grid.subarray(3 * i, 3 * i + 3), color, area[i], floor(i / m) / (n - 1), 0.9, 1.0);
    }
  }
  for (let f = 0; f < FIBERS; f++) {
    const n = round(260 * detail), aim = FIBER_TARGETS[f % FIBER_TARGETS.length];
    const tx = aim[0] + rng.normal(0, 0.035), ty = aim[1] + rng.normal(0, 0.035), rx = FIBER_ROOT[0] + rng.normal(0, 0.018), ry = FIBER_ROOT[1];
    const z = rng.uniform(-0.06, 0.06);
    let path = bezier([world(rx, ry, z), world(rx + rng.normal(0, 0.05), ry - rng.uniform(0.25, 0.5), z),
      world(tx + rng.normal(0, 0.10), ty + rng.uniform(0.08, 0.3), z), world(tx, ty, z)], n);
    const amp = rng.uniform(0.008, 0.035), freq = rng.uniform(1, 2.6), shift = rng.uniform(0, TAU);
    path = gradient(path).map((g, i) => {
      const u = i / (n - 1), t = unit(g), w = amp * sin(TAU * freq * u + shift) * sin(PI * u);
      return add(path[i], [-t[1] * w, t[0] * w, 0]);
    });
    const strength = 1.1 * rng.uniform(0.15, 1) ** 1.6, pick = rng.next(), color = FIBER_COLORS[FIBER_CHANCE.findIndex(c => pick < c)];
    const t0 = rng.uniform(0, 1.2), len = rng.uniform(0.9, 1.6);
    gradient(path).forEach((g, i) => {
      const u = i / (n - 1);
      put(path[i], mul(color, strength * smooth(1, 0.75, u) * smooth(0, 0.1, u)), norm(g) * 0.0045, u, t0, len);
    });
  }
  return { pos: new Float32Array(pos), paint: new Float32Array(paint), u: new Float32Array(U),
    start: new Float32Array(start), length: new Float32Array(length) };
}

// ---- Sahne ----
class Scene {
  constructor(width, cols, rows, cw, ch) {
    this.cols = cols; this.rows = rows; this.count = cols * rows;
    this.ux = cw / width; this.uy = ch / width;
    // Izgara 9:16 sahneden büyük olabilir: fazlalık yanlara eşit, yukarıya tamamen eklenir (saplar altta kesildiği için).
    this.ox = (cols * this.ux - 1) / 2; this.oy = rows * this.uy - 2 * HALF;
    const n = this.count, cellArea = this.ux * this.uy, rng = makeRng(SEED);
    const detail = clamp(sqrt(3.5e-5 / cellArea), 0.45, 1.5);
    this.pivot = world(...FIBER_ROOT);
    this.lilies = LILIES.map(spec => new Lily(spec, rng, detail, cellArea));
    this.bud = makeBud(rng, detail, cellArea);
    this.green = makeGreenery(rng, detail, cellArea);
    this.light = new Float32Array(3 * n); this.tmp = new Float32Array(3 * n); this.soft = new Float32Array(3 * n);
    this.color = new Float32Array(3 * n); this.emit = new Float32Array(3 * n);
    this.groups = new Float32Array(4 * n); this.kind = new Uint8Array(n);
    this.topZ = new Float32Array(n); this.topIndex = new Int32Array(n); this.hits = new Uint16Array(n);
    this.makeSmoke();
    this.sparkles = this.lilies.map((lily, i) => {
      const list = [];
      for (let k = 0; k < SPARKLES; k++) if (i === 0 || rng.next() < 0.5) list.push({ index: rng.int(0, lily.count), star: k });
      return list;
    });
    this.stars = Array.from({ length: SPARKLES }, () => ({ rate: rng.int(1, 4), offset: rng.uniform(0, TAU), start: rng.uniform(...SPARKLE_TIMES) }));
    const home = [...this.lilies.map(l => l.center), this.bud.base];
    this.glitter = Array.from({ length: GLITTER }, () => ({
      pos: add(home[rng.int(0, 3)], [rng.normal(0, 0.22), rng.normal(0, 0.264), rng.normal(0, 0.066)]),
      rate: rng.int(1, 4), offset: rng.uniform(0, TAU), start: rng.uniform(...SPARKLE_TIMES) }));
  }
  cell(x, y) {
    const col = floor((0.5 + x + this.ox) / this.ux), row = floor((HALF - y + this.oy) / this.uy);
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows ? row * this.cols + col : -1;
  }
  aura() {
    const n = this.count, light = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n);
    const gather = (pos, area, frame, at) => {
      for (let i = 0; i < area.length; i++) {
        let p = [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
        if (frame) p = apply(p, frame);
        const c = this.cell(p[0] + at[0], p[1] + at[1]);
        if (c >= 0) light[c] += area[i];
      }
    };
    for (const l of this.lilies) gather(l.local(1), l.area, l.frame, l.center);
    gather(this.bud.pos, this.bud.area, null, this.bud.base);
    softGlow(light, a, b, this.cols, this.rows, max(2, round(0.13 / this.ux)), 1);
    const scene = b.filter((_, i) => {                     // parlaklık ölçüsü yalnızca 9:16 sahneden alınır
      const x = (i % this.cols + 0.5) * this.ux - this.ox, y = (floor(i / this.cols) + 0.5) * this.uy - this.oy;
      return x >= 0 && x <= 1 && y >= 0 && y <= 2 * HALF;
    }).sort();
    const top = scene[floor(0.995 * (scene.length - 1))];
    return b.map(x => sqrt(clamp(x / top, 0, 1)));
  }
  makeSmoke() {
    const n = this.count, aura = this.aura(), f = () => new Float32Array(n);
    const s = this.smoke = { n0: f(), n1: f(), q1: f(), q2: f(), r0: f(), r1: f(), strength: f(), delay: f(), luma: f(),
      color: new Float32Array(3 * n), light: new Float32Array(3 * n) };
    for (let i = 0; i < n; i++) {
      const x = (i % this.cols + 0.5) * this.ux - this.ox, y = (floor(i / this.cols) + 0.5) * this.uy - this.oy;
      const w1 = fbm(x * 1.6, y * 1.6, 4, 21), w2 = fbm(x * 1.6 + 5.2, y * 1.6 + 1.3, 4, 23);
      s.n0[i] = TAU * 4 * fbm(x * 1.8 + 1.4 * w1, y * 0.7 + 1.2 * w2, 5, 25);
      s.n1[i] = TAU * 12 * fbm(x * 2.4 + 1.6 * w2, y * 0.55 - 0.8 * w1, 4, 29);
      s.q1[i] = fbm(x * 2, y * 2, 3, 31) - 0.5; s.q2[i] = fbm(x * 2 + 3.3, y * 2, 3, 37) - 0.5;
      s.r0[i] = TAU * 2 * fbm(x * 3 + 2 * w2, y * 2.4, 3, 45); s.r1[i] = TAU * 2 * fbm(x * 3.6, y * 3 + 2 * w1, 3, 47);
      const density = smooth(0.18, 0.58, fbm(x * 1.1 + 0.6 * w1, y * 0.8, 4, 41));
      s.strength[i] = 430 * density * (1.8 * aura[i] ** 0.8 * smooth(1.95, 1.40, y) + 0.40 * smooth(0.50, 0, y));
      s.color.set(mul(mix(SMOKE_COPPER, SMOKE_ROSE, smooth(0.35, 0.65, fbm(x * 2 + 9, y * 2, 3, 43))), 1 / 255), 3 * i);
      s.delay[i] = 1.2 * clamp((HALF * 2 - y) / (HALF * 2), 0, 1);
    }
  }
  // Duman yavaş aktığı için her karede satırların yarısı yenilenir; zaman sıçrarsa hepsi.
  drawSmoke(t, phase) {
    const { n0, n1, q1, q2, r0, r1, strength, delay, color, light, luma } = this.smoke, { cols, rows, groups } = this;
    const c = cos(phase), s = sin(phase), crest = mul(SMOKE_CREST, 1 / 255);
    const all = !(abs(t - this.smokeTime) < 0.2), odd = this.smokeOdd = !this.smokeOdd;
    this.smokeTime = t;
    for (let row = all || !odd ? 0 : 1; row < rows; row += all ? 1 : 2) {
      for (let i = row * cols, p = 3 * i, end = i + cols; i < end; i++, p += 3) {
        let k = strength[i];
        if (k > 0 && t < 2.5) k *= smooth(0, 1, t - 0.3 - delay[i]);
        if (k <= 0) { light[p] = light[p + 1] = light[p + 2] = luma[i] = 0; continue; }
        const gateA = smooth(0.25, 0.95, 0.5 + 0.5 * cos(r0[i] + phase)), gateB = smooth(0.25, 0.95, 0.5 + 0.5 * cos(r1[i] - phase));
        const wave = 0.5 + 0.5 * cos(n0[i] + 1.2 * (q1[i] * c + q2[i] * s) - phase);
        const veil = (0.5 + 0.5 * gateA) * smooth(0.50, 0.95, wave), edge = (0.3 + 0.7 * gateA) * exp(-sq((wave - 0.55) / 0.07));
        const wisp = (0.2 + 0.8 * veil) * gateB * pow10(0.5 + 0.5 * cos(n1[i] + 0.8 * (q2[i] * c - q1[i] * s) - 2 * phase));
        k *= 0.45 * veil + 0.9 * edge + 0.8 * wisp + 0.03;
        const m = min(0.8 * (edge + wisp), 0.6);
        light[p] = (color[p] + (crest[0] - color[p]) * m) * k;
        light[p + 1] = (color[p + 1] + (crest[1] - color[p + 1]) * m) * k;
        light[p + 2] = (color[p + 2] + (crest[2] - color[p + 2]) * m) * k;
        luma[i] = LR * light[p] + LG * light[p + 1] + LB * light[p + 2];
      }
    }
    this.light.set(light);
    groups.fill(0);
    for (let i = 0; i < this.count; i++) groups[4 * i] = luma[i];
  }
  // Noktaları döndürüp ışıklarını düştükleri harf hücresine ekler
  splat(pos, paint, m, at, group, scale, shade) {
    const { light, groups, cols, rows } = this, ix = 1 / this.ux, iy = 1 / this.uy, flat = typeof shade === "number";
    const left = 0.5 + this.ox + at[0], top = HALF + this.oy - at[1];
    const a = m[0][0] * scale, b = m[1][0] * scale, c = m[2][0] * scale, d = m[0][1] * scale, e = m[1][1] * scale, f = m[2][1] * scale;
    for (let i = 0, p = 0; p < pos.length; i++, p += 3) {
      const x = pos[p], y = pos[p + 1], z = pos[p + 2];
      const col = floor((left + x * a + y * b + z * c) * ix), row = floor((top - x * d - y * e - z * f) * iy);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
      const k = flat ? shade : shade[i], cell = row * cols + col, q = 3 * cell;
      const R = paint[p] * k, G = paint[p + 1] * k, B = paint[p + 2] * k;
      light[q] += R; light[q + 1] += G; light[q + 2] += B;
      groups[4 * cell + group] += LR * R + LG * G + LB * B;
    }
  }
  render(t) {
    const phase = TAU * (t - INTRO) / LOOP, { pivot, color, kind, emit } = this;
    // Rüzgâr salınımı sap dibinden, sürükleme dönüşü (yaw, pitch) ekranın orta ekseninden uygulanır.
    const sway = transpose(matmul(rotation([0, 0, 1], rad(ROLL) * sin(phase + 0.9)), rotation([0, 1, 0], rad(SWAY) * sin(phase))));
    const user = transpose(matmul(rotation([1, 0, 0], pitch), rotation([0, 1, 0], yaw)));
    const turn = matmul(sway, user), axis = [0, pivot[1], 0];
    const shift = add(apply(sub(sub(pivot, apply(pivot, sway)), axis), user), axis);
    const place = at => add(apply(at, turn), shift);
    const nod = (axis, angle) => transpose(rotation(axis, rad(NOD) * sin(angle)));
    this.drawSmoke(t, phase);

    const g = this.green;
    let shade = 1;
    if (t < INTRO) {
      shade = this.greenShade ||= new Float32Array(g.u.length);
      for (let i = 0; i < shade.length; i++) {
        const front = (t - g.start[i]) / g.length[i] * 1.15, u = g.u[i];
        shade[i] = smooth(u, u + 0.08, front) + 2 * FILL_HEAD * exp(-sq((front - u - 0.05) / 0.04));
      }
    }
    this.splat(g.pos, g.paint, turn, shift, GREEN, 1, shade);

    const bud = this.bud, budFill = (t - 1.3) / 1.5 * 1.2;
    if (budFill > 0) {
      const glow = 1 + GLOW_BREATH * sin(phase + bud.offset);
      shade = budFill < 1.5 ? bud.s.map(s => glow * (smooth(s, s + 0.12, budFill) + FILL_HEAD * exp(-sq((budFill - s - 0.06) / 0.06)))) : glow;
      this.splat(bud.pos, bud.paint, matmul(nod(bud.nodAxis, phase + bud.offset), turn), place(bud.base), PETAL, 1, shade);
    }

    const opaque = [], sparks = [];
    let bloomSum = 0, glowSum = 0;
    this.lilies.forEach((lily, n) => {
      const { fill, bloom, glow } = lily.state(t, phase);
      bloomSum += bloom; glowSum += glow * clamp(fill, 0, 1);
      if (fill <= 0) return;
      const m = matmul(matmul(lily.frame, nod(lily.nodAxis, phase + 2 * lily.offset)), turn), at = place(lily.center), pos = lily.local(bloom);
      const base = glow * (0.30 + 0.70 * bloom * bloom), lit = lily.lit ||= new Float32Array(lily.count);
      for (let i = 0; i < lit.length; i++) {
        lit[i] = base * (1 + 1.3 * pow10(0.5 + 0.5 * cos(lily.shimmer[i] - phase)));
        if (fill < 1.6) { const s = lily.s[i]; lit[i] *= smooth(s, s + 0.15, fill) + FILL_HEAD * exp(-sq((fill - s - 0.08) / 0.07)); }
      }
      this.splat(pos, lily.paint, m, at, PETAL, 1, lit);
      const scale = (0.35 + 0.65 * bloom) * lily.size;
      this.splat(lily.linePos, lily.linePaint, m, at, FILAMENT, scale, clamp(fill - 0.2, 0, 1) * glow);
      if (bloom > 0.55) opaque.push([lily, scale, m, at, smooth(0.55, 0.9, bloom)]);
      for (const { index, star } of this.sparkles[n]) {
        const p = apply(pos.subarray(3 * index, 3 * index + 3), m), s = this.stars[star];
        sparks.push([p[0] + at[0], p[1] + at[1], smooth(0.6, 1, 0.5 + 0.5 * sin(s.rate * phase + s.offset)) * smooth(s.start, s.start + 0.3, t)]);
      }
    });

    this.tone();
    for (const args of opaque) this.anthers(...args);
    for (const [x, y, twinkle] of sparks) this.star(x, y, twinkle);
    for (const s of this.glitter) this.star(s.pos[0] + 0.012 * sin(phase + s.offset), s.pos[1] + 0.012 * cos(phase + 2 * s.offset),
      smooth(0.55, 1, 0.5 + 0.5 * sin(s.rate * phase + s.offset)) * smooth(s.start, s.start + 0.3, t));

    for (let i = 0, p = 0; i < this.count; i++, p += 3) {
      const luma = (LR * color[p] + LG * color[p + 1] + LB * color[p + 2]) / 255, k = KIND_GLOW[kind[i]];
      for (let c = 0; c < 3; c++) emit[p + c] = k * (0.55 * color[p + c] + 0.45 * NEON_GLOW[c] * luma);
    }
    return { bloom: bloomSum / 2, glow: min(glowSum / 2, 1) };
  }
  tone() {
    const { light, tmp, soft, color, groups, kind } = this;
    boxBlur(light, tmp, this.cols, this.rows, 1, false); boxBlur(tmp, soft, this.cols, this.rows, 1, true);
    for (let i = 0, p = 0; i < this.count; i++, p += 3) {
      const r = light[p] + 0.6 * (soft[p] - light[p]), g = light[p + 1] + 0.6 * (soft[p + 1] - light[p + 1]), b = light[p + 2] + 0.6 * (soft[p + 2] - light[p + 2]);
      const luma = LR * r + LG * g + LB * b, shown = 255 * (1 - exp(-luma / 255)), k = shown / max(luma, 1e-3), w = 0.85 * smooth(520, 1800, luma);
      color[p] = clamp(r * k + (shown - r * k) * w, 0, 255);
      color[p + 1] = clamp(g * k + (shown - g * k) * w, 0, 255);
      color[p + 2] = clamp(b * k + (shown - b * k) * w, 0, 255);
      let best = 0;
      for (let q = 1; q < 4; q++) if (groups[4 * i + q] > groups[4 * i + best]) best = q;
      kind[i] = best;
    }
  }
  anthers(lily, scale, m, at, fade) {                      // her hücrede en öndeki nokta görünür
    const { antherPos: pos, antherNrm: nrm, antherKind: part } = lily, { topZ, topIndex, hits, color, kind } = this, cells = [];
    hits.fill(0);
    for (let i = 0; i < part.length; i++) {
      const p = apply(pos.subarray(3 * i, 3 * i + 3), m), c = this.cell(p[0] * scale + at[0], p[1] * scale + at[1]);
      if (c < 0) continue;
      if (!hits[c]++) { cells.push(c); topZ[c] = -Infinity; }
      if (p[2] >= topZ[c]) { topZ[c] = p[2]; topIndex[c] = i; }
    }
    if (!cells.length) return;
    const usual = max(1, cells.map(c => hits[c]).sort((a, b) => a - b)[floor(0.7 * (cells.length - 1))]);
    for (const c of cells) {
      const i = topIndex[c], type = part[i], n = apply(nrm.subarray(3 * i, 3 * i + 3), m), q = 3 * c;
      const lit = 0.25 + 0.75 * clamp(n[0] * LIGHT_DIR[0] + n[1] * LIGHT_DIR[1] + n[2] * LIGHT_DIR[2], 0, 1);
      let shade = type === STIGMA ? mul(STIGMA_COLOR, 0.55 + 0.45 * lit) : type === FILAMENT ? FILAMENT_COLOR
        : type === PISTIL ? PISTIL_COLOR : mix(lily.antherColors[0], lily.antherColors[1], lit);
      if (type === ANTHER) {
        const under = LR * color[q] + LG * color[q + 1] + LB * color[q + 2];
        shade = mul(shade, clamp(0.6 * under / max(LR * shade[0] + LG * shade[1] + LB * shade[2], 1), 1, 2.2));
      }
      const alpha = fade * (type === ANTHER || type === STIGMA ? 0.9 * clamp(hits[c] / usual, 0.3, 1) : 1);
      for (let k = 0; k < 3; k++) color[q + k] += alpha * (min(shade[k], 255) - color[q + k]);
      if (alpha > 0.35) kind[c] = type;
    }
  }
  star(x, y, twinkle) {
    if (twinkle <= 0.05) return;
    const cell = this.cell(x, y);
    if (cell < 0) return;
    const { cols, rows, color, kind } = this, col = cell % cols, row = floor(cell / cols);
    const spark = LR * SPARK_COLOR[0] + LG * SPARK_COLOR[1] + LB * SPARK_COLOR[2];
    const dot = (dx, dy, k) => {
      if (col + dx < 0 || col + dx >= cols || row + dy < 0 || row + dy >= rows) return;
      const c = cell + dy * cols + dx, q = 3 * c;
      if (spark * k <= LR * color[q] + LG * color[q + 1] + LB * color[q + 2]) return;
      for (let i = 0; i < 3; i++) color[q + i] = max(color[q + i], SPARK_COLOR[i] * k);
      kind[c] = SPARK;
    };
    dot(0, 0, twinkle);
    for (const r of [1, 2]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(dx * r, dy * r, twinkle * 0.7 ** r);
  }
}

// ---- Ekrana çizim: harf atlası + ışıma (WebGL) ----
const canvas = document.getElementById("canvas"), hud = document.getElementById("hud");
const gl = canvas.getContext("webgl", { alpha: false, antialias: false });

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
// view.xy: görünen bölgenin sol üst köşesi (piksel), view.z: yakınlaştırma. Shader metni yalnızca ASCII olmalı.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D cells, glow, atlas;
uniform vec2 grid, cell, glowSize, texel;
uniform vec3 view;
uniform float chars;
void main() {
  vec2 px = vec2(gl_FragCoord.x, grid.y * cell.y - gl_FragCoord.y) / view.z + view.xy;
  vec2 g = px / cell, at = floor(g), inside = clamp(g - at, texel, 1.0 - texel);
  vec4 c = texture2D(cells, (at + 0.5) / grid);
  float ch = floor(c.a * 255.0 + 0.5);
  float ink = texture2D(atlas, vec2((ch + inside.x) / chars, inside.y)).r;
  float fill = ch < 0.5 ? 0.0 : 0.45 + 0.55 * ink;
  gl_FragColor = vec4(max(texture2D(glow, px / glowSize).rgb, c.rgb * fill), 1.0);
}`;
let program;
function initGL() {
  program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  ["cells", "glow", "atlas"].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const filter = name === "cells" ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
  });
}

class Painter {
  constructor(unit, charSize, w, h) {                      // unit: sahne genişliğinin pikseli; w, h: ekran pikseli
    const size = max(7, round(charSize * unit / WIDTH)), ctx = document.createElement("canvas").getContext("2d");
    const font = `bold ${size}px ${FONT}`;
    ctx.font = font;
    const cw = max(1, round(ctx.measureText("0").width)), ch = max(1, round(size * 0.95));
    const cols = this.cols = Math.ceil(w / cw), rows = this.rows = Math.ceil(h / ch), n = cols * rows;
    canvas.width = cols * cw; canvas.height = rows * ch;
    this.scene = new Scene(unit, cols, rows, cw, ch);
    this.cells = new Uint8Array(4 * n);
    this.hw = cols >> 1; this.hh = rows >> 1;                // ışıma yarı çözünürlükte hesaplanır
    this.glow = new Uint8Array(4 * this.hw * this.hh);
    [this.half, this.ha, this.hb, this.wide] = Array.from({ length: 4 }, () => new Float32Array(3 * this.hw * this.hh));

    this.ctx = ctx; this.size = size; this.cw = cw; this.ch = ch;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(gl.getUniformLocation(program, "grid"), cols, rows);
    gl.uniform2f(gl.getUniformLocation(program, "cell"), cw, ch);
    gl.uniform2f(gl.getUniformLocation(program, "glowSize"), 2 * this.hw * cw, 2 * this.hh * ch);
    gl.uniform1f(gl.getUniformLocation(program, "chars"), CHARS.length);
    this.viewAt = gl.getUniformLocation(program, "view"); this.texelAt = gl.getUniformLocation(program, "texel");
    this.makeAtlas(view.zoom);
  }
  // Harf atlası yakınlaştırma oranında çizilir; böylece büyütünce harfler net kalır.
  makeAtlas(zoom) {
    const { ctx, cw, ch } = this, aw = max(1, round(cw * zoom)), ah = max(1, round(ch * zoom));
    ctx.canvas.width = CHARS.length * aw; ctx.canvas.height = ah;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, ctx.canvas.width, ah);
    ctx.font = `bold ${this.size * zoom}px ${FONT}`; ctx.fillStyle = "#fff"; ctx.textBaseline = "middle";
    CHARS.forEach((c, i) => {
      ctx.save(); ctx.beginPath(); ctx.rect(i * aw, 0, aw, ah); ctx.clip(); ctx.fillText(c, i * aw, ah / 2); ctx.restore();
    });
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ctx.canvas);
    gl.uniform2f(this.texelAt, 0.5 / aw, 0.5 / ah);         // komşu harfe taşmamak için yarım piksel pay
    this.atlasZoom = zoom;
  }
  draw(t) {
    const { scene, cells, cols, rows, hw, hh } = this, { bloom, glow } = scene.render(t), { color, kind } = scene;
    let letters = 0;
    for (let i = 0, p = 0, q = 0; i < scene.count; i++, p += 3, q += 4) {
      const r = min(color[p] * 1.1, 255), g = min(color[p + 1] * 1.1, 255), b = min(color[p + 2] * 1.1, 255);
      const light = LR * r + LG * g + LB * b, ramp = RAMP_INDEX[kind[i]];
      const char = light < 7 ? 0 : ramp[floor(min(light / 255, 0.999) * ramp.length)];
      if (char) letters++;
      cells[q] = r; cells[q + 1] = g; cells[q + 2] = b; cells[q + 3] = char;
    }
    this.makeGlow(scene.emit);
    if (this.atlasZoom !== view.zoom) this.makeAtlas(view.zoom);
    gl.uniform3f(this.viewAt, view.x, view.y, view.zoom);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, cells);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, hw, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const pct = x => `${round(x * 100)}%`.padStart(4);
    hud.textContent = `bloom ${pct(bloom)}   glow ${pct(glow)}\nletters ${letters.toLocaleString("en-US")}`;
  }
  makeGlow(emit) {
    const { cols, hw, hh, half, wide, ha, hb, glow } = this;
    for (let y = 0, o = 0; y < hh; y++) for (let x = 0; x < hw; x++) for (let c = 0; c < 3; c++, o++) {
      const p = 3 * (2 * y * cols + 2 * x) + c;
      half[o] = (emit[p] + emit[p + 3] + emit[p + 3 * cols] + emit[p + 3 * cols + 3]) / 4;
    }
    boxBlur(half, ha, hw, hh, 1, false); boxBlur(ha, hb, hw, hh, 1, true);   // dar hale
    for (let i = 0; i < wide.length; i++) wide[i] = 0.40 * hb[i];
    softGlow(half, ha, hb, hw, hh, 3); for (let i = 0; i < wide.length; i++) wide[i] += 0.36 * hb[i];
    softGlow(half, ha, hb, hw, hh, 11); for (let i = 0; i < wide.length; i++) wide[i] += 0.24 * hb[i];
    for (let i = 0, p = 0, q = 0; i < hw * hh; i++, p += 3, q += 4) {
      glow[q] = min(BACKGROUND[0] + wide[p], 255); glow[q + 1] = min(BACKGROUND[1] + wide[p + 1], 255);
      glow[q + 2] = min(BACKGROUND[2] + wide[p + 2], 255); glow[q + 3] = 255;
    }
  }
}

// ---- Döngü ----
let painter, built, level = 0, seconds = 0, paused = false, last = 0, resizeTimer;
let yaw = 0, pitch = 0, spin = 0, lastYaw = 0, dragging = false, grabX = 0, grabY = 0;   // sürüklemeyle verilen dönüş (radyan)
const MAX_PITCH = 0.35, MAX_SPIN = 6;                     // eğim sınırı (radyan), en fazla dönüş hızı (radyan/sn)
const view = { x: 0, y: 0, zoom: 1 }, MAX_ZOOM = 6;       // x, y: görünen bölgenin sol üst köşesi (tuval pikseli)
const fingers = new Map();                                // ekrandaki parmaklar: kimlik -> tuval pikseli
let dirty = false;                                        // duraklatılmışken görünüm değiştiyse yeniden çiz
// (cx, cy) tuval pikseli parmağın altında kalacak şekilde büyütür; dx, dy iki parmakla kaydırmadır.
function zoomAt(cx, cy, factor, dx = 0, dy = 0) {
  const z = clamp(view.zoom * factor, 1, MAX_ZOOM);
  view.x = clamp(view.x + (cx - dx) / view.zoom - cx / z, 0, canvas.width * (1 - 1 / z));
  view.y = clamp(view.y + (cy - dy) / view.zoom - cy / z, 0, canvas.height * (1 - 1 / z));
  view.zoom = z; dirty = true;
}
function resetView() { view.x = view.y = 0; view.zoom = 1; dirty = true; }
function canvasPoint(e) {
  const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
  return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
}
function layout(force) {
  const dpr = window.devicePixelRatio || 1, w = round(innerWidth * dpr), h = round(innerHeight * dpr);   // gerçek piksel: net harf
  const unit = max(160, min(w, h * WIDTH / HEIGHT)), key = [w, h, level].join("/");
  if (force === true || key !== built) { resetView(); painter = new Painter(unit, QUALITY[level], w, h); built = key; }
  canvas.style.width = `${canvas.width / dpr}px`; canvas.style.height = `${canvas.height / dpr}px`;
  hud.style.fontSize = `${max(9, 25 * unit / dpr / WIDTH)}px`;
  hud.style.left = hud.style.bottom = `${56 * unit / dpr / WIDTH}px`;
  painter.draw(seconds);
}
// En pahalı anı (tam açmış çiçek) ölçer; kare bütçeyi aşıyorsa harfleri büyütüp yükü azaltır.
function tune() {
  let cost = Infinity;
  for (let i = 0; i < 5; i++) { const t = performance.now(); painter.draw(9); cost = min(cost, performance.now() - t); }
  const fits = QUALITY.findIndex(q => cost * sq(QUALITY[level] / q) <= BUDGET);
  level = fits < 0 ? QUALITY.length - 1 : fits;
}
function frame(now) {
  requestAnimationFrame(frame);
  const fps = fingers.size || abs(spin) > 0.01 ? 60 : FPS; // dokunurken ve dönerken daha akıcı
  if (now - last < 1000 / fps - 4) return;
  const dt = min((now - last) / 1000, 0.1);
  last = now;
  if (dragging) spin += 0.3 * (clamp((yaw - lastYaw) / dt, -MAX_SPIN, MAX_SPIN) - spin);   // yumuşatılmış hız
  else { yaw += spin * dt; spin *= exp(-3 * dt); }         // bırakınca hızı sönerek dönmeye devam eder
  lastYaw = yaw;
  const still = !dragging && abs(spin) < 0.01;
  if (paused && still && !dirty) return;
  dirty = false;
  if (!paused) seconds += dt;
  painter.draw(seconds);
}
function start() {
  initGL(); layout(true); tune(); layout();
  addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 200); });
  addEventListener("keydown", e => {
    if (e.code === "Space") { e.preventDefault(); paused = !paused; }
    if (e.code === "KeyR") { seconds = yaw = pitch = spin = 0; paused = false; resetView(); }
  });
  canvas.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    fingers.set(e.pointerId, canvasPoint(e));
    dragging = fingers.size === 1; grabX = e.clientX; grabY = e.clientY;   // tek parmak döndürür, iki parmak yakınlaştırır
    try { canvas.setPointerCapture(e.pointerId); } catch {}   // yakalanamazsa da sürükleme çalışır
  });
  canvas.addEventListener("pointermove", e => {
    if (!fingers.has(e.pointerId)) return;
    const before = [...fingers.values()];
    fingers.set(e.pointerId, canvasPoint(e));
    if (fingers.size === 2) {
      const now = [...fingers.values()];
      const mid = p => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], gap = p => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      const m0 = mid(before), m1 = mid(now);
      zoomAt(m1[0], m1[1], gap(now) / max(gap(before), 1), m1[0] - m0[0], m1[1] - m0[1]);
    } else if (dragging) {
      const k = 1.4 / min(innerWidth, innerHeight * WIDTH / HEIGHT);   // sahne genişliği kadar sürükleme = 80 derece
      yaw += (e.clientX - grabX) * k;
      pitch = clamp(pitch + (e.clientY - grabY) * k, -MAX_PITCH, MAX_PITCH);
      grabX = e.clientX; grabY = e.clientY;
    }
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, e => { fingers.delete(e.pointerId); dragging = false; });
  }
  addEventListener("blur", () => { fingers.clear(); dragging = false; });
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    const [x, y] = canvasPoint(e), delta = e.deltaY * (e.deltaMode ? 33 : 1);   // satır birimi -> piksel
    zoomAt(x, y, exp(-delta * (e.ctrlKey ? 0.01 : 0.0015)));                   // ctrlKey: dokunmatik yüzeyde iki parmak
  }, { passive: false });
  canvas.addEventListener("dblclick", resetView);
  canvas.addEventListener("webglcontextlost", e => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { initGL(); layout(true); });
  requestAnimationFrame(frame);
}
try {
  if (!gl) throw new Error("WebGL yok");
  start();
} catch (err) {
  console.error(err);
  hud.textContent = "Bu animasyon bu tarayıcıda açılamadı (WebGL gerekli).";
  hud.style.position = "static";
}
