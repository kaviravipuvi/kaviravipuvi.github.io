// The small models behind the interactive figures. No drawing here, only maths.
import { HOURS, T_MIN, T_MAX, step } from './room.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/* ---------- Straight line and gradient descent ---------- */
export const mse = (pts, w, b) => pts.reduce((s, p) => s + (w * p.x + b - p.y) ** 2, 0) / pts.length;
export function descend(pts, w, b, rate) {
  let gw = 0, gb = 0;
  for (const p of pts) {
    const e = w * p.x + b - p.y;
    gw += (2 * e * p.x) / pts.length;
    gb += (2 * e) / pts.length;
  }
  return [w - rate * gw, b - rate * gb];
}
export function bestLine(pts) {
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const w = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / (pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) || 1e-9);
  return [w, my - w * mx];
}

/* ---------- k-means ---------- */
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const assign = (pts, centres) => pts.map((p) => centres.reduce((m, c, i) => (d2(p, c) < d2(p, centres[m]) ? i : m), 0));
export const recentre = (pts, labels, centres) =>
  centres.map((c, i) => {
    const mine = pts.filter((_, j) => labels[j] === i);
    if (!mine.length) return c;
    return { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length };
  });
export const spread = (pts, labels, centres) => pts.reduce((s, p, i) => s + d2(p, centres[labels[i]]), 0) / pts.length;

/* ---------- Regression trees, bagging, boosting (one input) ---------- */
export const truth = (x) => 4.6 + 2.2 * Math.sin(1.337 * (x - 2.15)) + 0.15 * x; // a day of electricity demand, squeezed onto 0 to 10
export function curveData(n, seed, noise = 1.1) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r() * 10;
    return { x, y: truth(x) + noise * gauss(r) };
  }).sort((a, b) => a.x - b.x);
}
export function fitTree(data, depth, minLeaf = 1) {
  const s = [...data].sort((a, b) => a.x - b.x);
  const mean = s.reduce((t, p) => t + p.y, 0) / s.length;
  if (depth === 0 || s.length < 2 * minLeaf) return { v: mean };
  let total = 0;
  for (const p of s) total += p.y;
  let left = 0, best = -Infinity, cut = -1;
  for (let i = 1; i < s.length; i++) {
    left += s[i - 1].y;
    if (s[i].x === s[i - 1].x || i < minLeaf || s.length - i < minLeaf) continue;
    const gain = (left * left) / i + (total - left) ** 2 / (s.length - i);
    if (gain > best) { best = gain; cut = i; }
  }
  if (cut < 0) return { v: mean };
  return { at: (s[cut].x + s[cut - 1].x) / 2, l: fitTree(s.slice(0, cut), depth - 1, minLeaf), r: fitTree(s.slice(cut), depth - 1, minLeaf) };
}
export const askTree = (t, x) => { while (t.at !== undefined) t = x < t.at ? t.l : t.r; return t.v; };
export const GRID = Array.from({ length: 201 }, (_, i) => i / 20);
export const errorOnTruth = (ys) => Math.sqrt(ys.reduce((s, y, i) => s + (y - truth(GRID[i])) ** 2, 0) / ys.length);

export function bag(data, count, seed, depth = 6) {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const sample = data.map(() => data[Math.floor(r() * data.length)]);
    const t = fitTree(sample, depth);
    return GRID.map((x) => askTree(t, x));
  });
}
export const average = (curves) => GRID.map((_, i) => curves.reduce((s, c) => s + c[i], 0) / curves.length);

export function boost(data, rounds, rate) {
  const mean = data.reduce((s, p) => s + p.y, 0) / data.length;
  let left = data.map((p) => ({ x: p.x, y: p.y - mean }));
  let curve = GRID.map(() => mean);
  const steps = [{ curve, left }];
  for (let k = 0; k < rounds; k++) {
    const t = fitTree(left, 1);
    left = left.map((p) => ({ x: p.x, y: p.y - rate * askTree(t, p.x) }));
    curve = curve.map((y, i) => y + rate * askTree(t, GRID[i]));
    steps.push({ curve, left });
  }
  return steps;
}

/* ---------- A small neural network: 2 inputs, one hidden layer, 1 output ---------- */
export function shapeData(kind, seed = 3, n = 160) {
  const r = rng(seed);
  const out = [];
  while (out.length < n) {
    const x = r() * 2 - 1, y = r() * 2 - 1;
    if (kind === 'line') { const m = y - 0.6 * x; if (Math.abs(m) > 0.08) out.push({ x, y, c: m > 0 ? 1 : 0 }); }
    if (kind === 'ring') { const d = Math.hypot(x, y); if (d < 0.5) out.push({ x, y, c: 1 }); else if (d > 0.65 && d < 1) out.push({ x, y, c: 0 }); }
    if (kind === 'checks') { if (Math.abs(x) > 0.08 && Math.abs(y) > 0.08) out.push({ x, y, c: x * y > 0 ? 1 : 0 }); }
  }
  return out;
}
export class Net {
  constructor(h, seed) {
    const r = rng(seed);
    this.h = h;
    this.p = Float64Array.from({ length: 4 * h + 1 }, () => gauss(r) * 0.8); // per hidden unit: wx, wy, bias, out; then output bias
    this.m = new Float64Array(this.p.length);
    this.v = new Float64Array(this.p.length);
    this.t = 0;
  }
  out(x, y, a) {
    let z = this.p[4 * this.h];
    for (let i = 0; i < this.h; i++) {
      const q = Math.tanh(this.p[4 * i] * x + this.p[4 * i + 1] * y + this.p[4 * i + 2]);
      if (a) a[i] = q;
      z += this.p[4 * i + 3] * q;
    }
    return 1 / (1 + Math.exp(-z));
  }
  learn(data, rate = 0.03) {
    const g = new Float64Array(this.p.length), a = new Float64Array(this.h);
    for (const d of data) {
      const e = (this.out(d.x, d.y, a) - d.c) / data.length;
      for (let i = 0; i < this.h; i++) {
        const back = e * this.p[4 * i + 3] * (1 - a[i] * a[i]);
        g[4 * i] += back * d.x; g[4 * i + 1] += back * d.y; g[4 * i + 2] += back; g[4 * i + 3] += e * a[i];
      }
      g[4 * this.h] += e;
    }
    this.t++;
    for (let i = 0; i < g.length; i++) {
      this.m[i] = 0.9 * this.m[i] + 0.1 * g[i];
      this.v[i] = 0.999 * this.v[i] + 0.001 * g[i] * g[i];
      this.p[i] -= (rate * this.m[i] / (1 - 0.9 ** this.t)) / (Math.sqrt(this.v[i] / (1 - 0.999 ** this.t)) + 1e-8);
    }
  }
  score(data) { return data.filter((d) => (this.out(d.x, d.y) > 0.5 ? 1 : 0) === d.c).length / data.length; }
}

/* ---------- Drone height, controlled by PID ---------- */
export const newDrone = () => ({ y: 0, v: 0, sum: 0, P: 0, I: 0, D: 0, u: 0 });
export function fly(s, target, k, dt = 0.01) {
  const e = target - s.y;
  s.P = k.p * e;
  s.D = -k.d * s.v;
  const want = s.P + k.i * s.sum + s.D;
  // Stop collecting error while the motors are already at a limit.
  if ((want < 25 || e < 0) && (want > 0 || e > 0)) s.sum += e * dt;
  s.I = k.i * s.sum;
  s.u = Math.max(0, Math.min(25, s.P + s.I + s.D));
  s.v += (s.u - 9.8 - 0.5 * s.v) * dt;
  s.y += s.v * dt;
  if (s.y < 0) { s.y = 0; s.v = Math.max(0, s.v); }
  if (s.y > 11) { s.y = 11; s.v = Math.min(0, s.v); }
  return s;
}

/* ---------- Model predictive control for the toy room ---------- */
export function plan(hour, temp, horizon) {
  const end = Math.min(HOURS, hour + horizon);
  const memo = new Map();
  const look = (h, t) => {
    if (h === end) return { cost: 0, a: 0 };
    const key = h * 100 + t;
    if (memo.has(key)) return memo.get(key);
    const c = [0, 1].map((a) => { const s = step(h, t, a); return s.energy + s.discomfort + look(h + 1, s.next).cost; });
    const r = c[1] < c[0] ? { cost: c[1], a: 1 } : { cost: c[0], a: 0 };
    memo.set(key, r);
    return r;
  };
  const temps = [], actions = [];
  let t = temp;
  for (let h = hour; h < end; h++) { const a = look(h, t).a; actions.push(a); t = step(h, t, a).next; temps.push(t); }
  return { temps, actions };
}
// The real room, which can be hotter than the controller's model believes.
export function reality(h, t, a, surprise) {
  const s = step(h, t, a);
  if (!surprise || h < 13 || h > 15) return s;
  const next = Math.max(T_MIN, Math.min(T_MAX, s.next + 1));
  const discomfort = 8 * (Math.max(0, next - 26) + Math.max(0, 22 - next));
  return { next, energy: s.energy, discomfort };
}

/* ---------- Bonds ---------- */
export function bond(y, years, coupon = 70, face = 1000) {
  const flows = Array.from({ length: years }, (_, i) => {
    const pay = coupon + (i === years - 1 ? face : 0);
    return { pay, now: pay / (1 + y) ** (i + 1) };
  });
  const price = flows.reduce((s, f) => s + f.now, 0);
  const duration = flows.reduce((s, f, i) => s + (i + 1) * f.now, 0) / price / (1 + y);
  return { flows, price, duration };
}

/* ---------- Polynomial fit, for overfitting ---------- */
const basis = (x, d) => { const u = x / 5 - 1, b = [1, u]; for (let k = 2; k <= d; k++) b.push(2 * u * b[k - 1] - b[k - 2]); return b.slice(0, d + 1); };
export function fitPoly(pts, d) {
  const n = d + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const p of pts) { const b = basis(p.x, d); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += b[i] * b[j]; A[i][n] += b[i] * p.y; } }
  for (let i = 0; i < n; i++) A[i][i] += 1e-9;
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; }
  }
  const w = A.map((r, i) => r[n] / r[i]);
  return (x) => basis(x, d).reduce((s, b, i) => s + b * w[i], 0);
}
export const rmse = (f, pts) => Math.sqrt(pts.reduce((s, p) => s + (f(p.x) - p.y) ** 2, 0) / pts.length);

/* ---------- Classification tree on two inputs, any number of classes. data: [[a, b, class], ...] ---------- */
const counts = (d, n) => { const c = new Array(n).fill(0); for (const q of d) c[q[2]]++; return c; };
const gini = (c) => { const n = c.reduce((a, b) => a + b, 0); return n ? n - c.reduce((s, k) => s + k * k, 0) / n : 0; };
export function classTree(data, depth, box, classes = 3) {
  const c = counts(data, classes), top = c.indexOf(Math.max(...c)), node = { box, n: data.length, top, right: c[top] };
  if (!depth || c[top] === data.length) return node;
  let best = gini(c) - 1e-9, cut = null;
  for (const k of [0, 1]) {
    const s = [...data].sort((a, b) => a[k] - b[k]), l = new Array(classes).fill(0);
    for (let i = 1; i < s.length; i++) {
      l[s[i - 1][2]]++;
      if (s[i][k] === s[i - 1][k]) continue;
      const g = gini(l) + gini(c.map((v, j) => v - l[j]));
      if (g < best) { best = g; cut = { k, at: (s[i][k] + s[i - 1][k]) / 2 }; }
    }
  }
  if (!cut) return node;
  const { k, at } = cut, L = [...box], R = [...box]; // box: [a0, b0, a1, b1]
  L[k + 2] = at; R[k] = at;
  return { ...node, k, at, l: classTree(data.filter((d) => d[k] < at), depth - 1, L, classes), r: classTree(data.filter((d) => d[k] >= at), depth - 1, R, classes) };
}
/* ---------- Probability and statistics ---------- */
const lnFact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
export const binom = (k, n, p) => (p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
export const poisson = (k, m) => Math.exp(k * Math.log(m) - m - lnFact(k));
export const normal = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
/** Two-sided p-value for k heads in n flips of a fair coin. */
export const coinP = (k, n) => { const d = Math.abs(k - n / 2); let s = 0; for (let i = 0; i <= n; i++) if (Math.abs(i - n / 2) >= d - 1e-9) s += binom(i, n, 0.5); return Math.min(1, s); };
/** Of 1,000 people: who is ill, and who gets a positive test? */
export function screening(ill, catches, falseAlarm, total = 1000) {
  const sick = Math.round(total * ill), hit = Math.round(sick * catches), wrong = Math.round((total - sick) * falseAlarm);
  return { sick, hit, missed: sick - hit, wrong, positive: hit + wrong, chance: hit + wrong ? hit / (hit + wrong) : 0 };
}
export const sources = {
  dice: { mean: 3.5, sd: Math.sqrt(35 / 12), draw: (r) => 1 + Math.floor(r() * 6), range: [1, 6] },
  skewed: { mean: 2, sd: 2, draw: (r) => -2 * Math.log(1 - r()), range: [0, 8] },
  humps: { mean: 5, sd: Math.sqrt(9.25), draw: (r) => (r() < 0.5 ? 2 : 8) + 0.5 * gauss(r), range: [0, 10] },
};
/** z value for a two-sided confidence level, by bisection. */
export function zFor(level) {
  const cdf = (z) => { let s = 0; const n = 400; for (let i = 0; i < n; i++) s += normal(((i + 0.5) / n) * z) * (z / n); return 2 * s; };
  let a = 0, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (cdf(m) < level) a = m; else b = m; } return (a + b) / 2;
}
export function pearson(p) {
  const n = p.length, mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n;
  let a = 0, b = 0, c = 0; for (const q of p) { a += (q.x - mx) * (q.y - my); b += (q.x - mx) ** 2; c += (q.y - my) ** 2; }
  return a / Math.sqrt(b * c);
}
/** Share of the total spread kept when points are flattened onto a line at angle t. */
export function kept(p, t) {
  const n = p.length, mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n;
  let on = 0, all = 0; for (const q of p) { const x = q.x - mx, y = q.y - my; on += (x * Math.cos(t) + y * Math.sin(t)) ** 2; all += x * x + y * y; }
  return on / all;
}
export function bestAngle(p) {
  const n = p.length, mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n;
  let a = 0, b = 0, c = 0; for (const q of p) { const x = q.x - mx, y = q.y - my; a += x * x; b += x * y; c += y * y; }
  return 0.5 * Math.atan2(2 * b, a - c);
}

/* ---------- Matrices ---------- */
/** Real eigenvalues and directions of [[a, b], [c, d]]. */
export function eigen(a, b, c, d) {
  const t = a + d, D = a * d - b * c, q = (t * t) / 4 - D;
  if (q < -1e-9) return [];
  const s = Math.sqrt(Math.max(0, q));
  return [t / 2 + s, t / 2 - s].map((l) => {
    const v = Math.hypot(b, l - a) > 1e-6 ? [b, l - a] : Math.hypot(l - d, c) > 1e-6 ? [l - d, c] : null;
    const n = v && Math.hypot(...v);
    return { l, v: v && [v[0] / n, v[1] / n] };
  });
}

/* ---------- Logistic regression (one input) ---------- */
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export const logLoss = (p, w, b) => -p.reduce((s, q) => { const h = Math.min(1 - 1e-9, Math.max(1e-9, sigmoid(w * (q.x - 5) + b))); return s + (q.c ? Math.log(h) : Math.log(1 - h)); }, 0) / p.length;
export function logStep(p, w, b, rate = 0.3) {
  let gw = 0, gb = 0; for (const q of p) { const e = sigmoid(w * (q.x - 5) + b) - q.c; gw += (e * (q.x - 5)) / p.length; gb += e / p.length; }
  return [w - rate * gw, b - rate * gb];
}

/* ---------- Convolution ---------- */
export const convolve = (img, k) => {
  const n = img.length;
  return Array.from({ length: n - 2 }, (_, y) => Array.from({ length: n - 2 }, (_, x) => { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += k[j][i] * img[y + j][x + i]; return s; }));
};
