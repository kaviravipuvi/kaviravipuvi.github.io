import { C, chart, plot, trace, seg, dot, text, label, arrow, rect, span, clamp } from '../lib/fig.js';
/** Runge-Kutta 4 for a list of numbers. */
export function rk(f, y, t0, t1, n) {
  const out = [[t0, ...y]], h = (t1 - t0) / n; let t = t0;
  const add = (a, b, k) => a.map((x, i) => x + b[i] * k);
  for (let i = 0; i < n; i++) { const a = f(y, t), b = f(add(y, a, h / 2), t + h / 2), c = f(add(y, b, h / 2), t + h / 2), d = f(add(y, c, h), t + h); y = y.map((x, j) => x + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t += h; out.push([t, ...y]); }
  return out;
}
const KINDS = {
  'First order, linear': ['dy/dt = −0.5 y', (y) => [-0.5 * y[0]], [[4], [2.5], [1], [-1], [-3]], 'Tea cooling, a drug leaving the blood. Every solution dies away.'],
  'First order, nonlinear (quadratic)': ['dy/dt = y − y²⁄4', (y) => [y[0] - (y[0] * y[0]) / 4], [[0.05], [0.4], [1.5], [6]], 'Growth with a limit. Two resting points: 0 and 4.'],
  'Second order, linear': ['d²y/dt² = −y', (y) => [y[1], -y[0]], [[4, 0], [2, 0], [0, 1]], 'A mass on a spring. Bigger swings take exactly as long as small ones.'],
  'Second order, nonlinear': ['d²y/dt² = −sin y', (y) => [y[1], -Math.sin(y[0])], [[3.05, 0], [2, 0], [0.5, 0]], 'A real pendulum. Big swings take longer than small ones.'],
  'Third order, linear': ['d³y/dt³ = −0.1', (y) => [y[1], y[2], -0.1], [[-4, 0, 1], [0, 0, 0.5], [2, 1, 0]], 'Jerk: how suddenly a lift or train changes its push.'],
};
export const kinds = { t: 'Same letters, very different behaviour', h: 350, s: [['k', 'Kind', Object.keys(KINDS)]], l: (C) => [['Solutions from different starting points', C.main, 'line'], ['Where each one starts', C.gold]],
  draw({ k }) {
    const [eq, f, starts, why] = KINDS[k], c = chart({ h: 350, x: [0, 14], y: [-6, 6], xl: 'Time', yl: 'y', xt: [0, 4, 8, 12], yt: [-6, -3, 0, 3, 6] }); let g = '';
    for (const s of starts) { const p = rk(f, s, 0, 14, 280), cut = p.findIndex((q) => Math.abs(q[1]) > 6.2); g += trace((cut > 0 ? p.slice(0, cut) : p).map((q) => [c.X(q[0]), c.Y(clamp(q[1], -6.2, 6.2))]), C.main, 2.5) + dot(c.X(0), c.Y(s[0]), 5, C.gold); }
    return [c.base + g + text(582, 22, eq, 'text-anchor="end" style="font-size:19px" class="axis"'), why];
  } };
export const logistic = { t: 'Yeast in a jar', h: 340, s: [['r', 'Growth rate', 0.1, 1.2, 0.05, 0.55, ' per hour'], ['K', 'Room in the jar', 200, 800, 10, 660, ''], ['y0', 'Yeast at the start', 5, 780, 5, 10]],
  l: (C) => [['With limited room', C.main, 'line'], ['If it had endless room', C.red, 'dash'], ['The limit', C.gold, 'dash']],
  draw({ r, K, y0 }) {
    const c = chart({ h: 340, x: [0, 20], y: [0, 840], xl: 'Hours', yl: 'Amount of yeast', xt: [0, 5, 10, 15, 20], yt: [0, 200, 400, 600, 800] }), f = (t) => K / (1 + (K / y0 - 1) * Math.exp(-r * t)), e = Math.min(20, Math.log(840 / y0) / r), half = Math.log(K / y0 - 1) / r;
    return [c.base + seg(c.X(0), c.Y(K), c.X(20), c.Y(K), C.gold, 2, 'stroke-dasharray="6 5"') + plot(c, (t) => y0 * Math.exp(r * t), 0, e, C.red, 2, 'stroke-dasharray="6 4"') + plot(c, f, 0, 20, C.main) + (half > 0 && half < 20 ? dot(c.X(half), c.Y(K / 2), 7, C.main) : ''), y0 > K ? 'Too crowded: it shrinks back to the limit.' : `Fastest growth is at half full, after ${half.toFixed(1)} hours. After that every hour adds less.`];
  } };
export const spring = { t: 'A car after a speed bump', h: 340, s: [['z', 'Damping', 0, 2, 0.05, 0.15], ['w', 'Spring stiffness', 1, 6, 0.5, 3]],
  l: (C) => [['Height of the car body', C.main, 'line'], ['Resting height', C.grey, 'line'], ['How fast the bounce shrinks', C.gold, 'dash']],
  draw({ z, w }) {
    const c = chart({ h: 340, x: [0, 8], y: [-10, 10], xl: 'Seconds', yl: 'Height (cm)', xt: [0, 2, 4, 6, 8], yt: [-10, -5, 0, 5, 10] }), p = rk((y) => [y[1], -2 * z * w * y[1] - w * w * y[0]], [10, 0], 0, 8, 800);
    return [c.base + seg(c.X(0), c.Y(0), c.X(8), c.Y(0), C.grey, 1.5) + (z < 1 && z > 0 ? plot(c, (t) => 10 * Math.exp(-z * w * t), 0, 8, C.gold, 1.5, 'stroke-dasharray="5 5"') + plot(c, (t) => -10 * Math.exp(-z * w * t), 0, 8, C.gold, 1.5, 'stroke-dasharray="5 5"') : '') + trace(p.map((q) => [c.X(q[0]), c.Y(q[1])]), C.main), `Damping ratio ${z.toFixed(2)}: ${z === 0 ? 'it bounces for ever' : z < 0.95 ? 'it bounces and dies away' : z <= 1.05 ? 'critical, the fastest return without a bounce' : 'too stiff, it crawls back'}.`];
  } };
export const hunt = { t: 'Hares and lynx', h: 340, s: [['h0', 'Hares at the start', 10, 60, 1, 30], ['t', 'Years', 0, 40, 0.2, 0]],
  l: (C) => [['Hares (thousands)', C.main, 'line'], ['Lynx (thousands)', C.red, 'line'], ['Now', C.gold]],
  draw({ h0, t }) {
    const p = rk(([h, l]) => [0.55 * h - 0.028 * h * l, -0.84 * l + 0.026 * h * l], [h0, 8], 0, 40, 1600), k = Math.min(1600, Math.round(t * 40)), q = p[k], T = Math.max(...p.map((s) => s[1])) * 1.12, L = Math.max(...p.map((s) => s[2])) * 1.12;
    const X = (x) => 44 + (x / 40) * 270, Y = (y) => 290 - (y / T) * 240, A = (h) => 372 + (h / T) * 215, B = (l) => 290 - (l / L) * 240;
    return [seg(44, 290, 314, 290, C.grey) + seg(372, 290, 590, 290, C.grey) + seg(372, 290, 372, 50, C.grey) + text(44, 34, 'Over time', 'class="axis"') + text(372, 34, 'Against each other', 'class="axis"') + label(180, 314, 'Years, 0 to 40', C.muted) + label(480, 314, 'Hares', C.muted) + text(380, 62, 'Lynx') +
      trace(p.map((s) => [X(s[0]), Y(s[1])]), C.main, 1.5, 'opacity=".25"') + trace(p.map((s) => [X(s[0]), Y(s[2])]), C.red, 1.5, 'opacity=".25"') + trace(p.slice(0, k + 1).map((s) => [X(s[0]), Y(s[1])]), C.main) + trace(p.slice(0, k + 1).map((s) => [X(s[0]), Y(s[2])]), C.red) + trace(p.map((s) => [A(s[1]), B(s[2])]), C.pale, 2) + trace(p.slice(0, k + 1).map((s) => [A(s[1]), B(s[2])]), C.main, 2.5) + dot(X(q[0]), Y(q[1]), 5, C.gold) + dot(A(q[1]), B(q[2]), 7, C.gold) + dot(A(0.84 / 0.026), B(0.55 / 0.028), 5, C.ink) + label(A(0.84 / 0.026) + 34, B(0.55 / 0.028) + 5, 'balance', C.muted, 13),
      `Year ${t.toFixed(0)}: ${q[1].toFixed(0)} thousand hares, ${q[2].toFixed(0)} thousand lynx. The loop closes, so the story repeats.`];
  } };
let memo = {};
const lorenz = (d) => (memo[d] ??= rk(([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z], [1 + d, 1, 20], 0, 30, 6000));
export const butterfly = { t: 'Two forecasts that start almost the same', h: 340, s: [['e', 'Gap at the start', ['0.001', '0.0001', '0.00001']], ['t', 'Time', 0, 30, 0.1, 0]],
  l: (C) => [['First start', C.main, 'line'], ['Second start', C.red, 'line']],
  draw({ e, t }) {
    const a = lorenz(0), b = lorenz(+e), k = Math.round(t * 200), X = (x) => 40 + (t ? x / 30 : 0) * 545, Y = (x) => 215 - x * 5; let far = a.findIndex((p, i) => Math.abs(p[1] - b[i][1]) > 5);
    const line = (p, c, w, o) => trace(p.filter((_, i) => i % 4 === 0 && i <= k).map((q) => [40 + (q[0] / 30) * 545, 170 - q[1] * 6]), c, w, o);
    return [seg(40, 170, 585, 170, C.line, 1.5) + text(4, 22, 'East-west flow of air', 'class="axis"') + label(312, 325, 'Time, 0 to 30', C.muted) + line(a, C.main, 2.5, '') + line(b, C.red, 2.5, 'opacity=".75"') + (k > far && far > 0 ? seg(40 + (far / 6000) * 545, 40, 40 + (far / 6000) * 545, 300, C.gold, 2, 'stroke-dasharray="5 5"') + text(46 + (far / 6000) * 545, 48, 'they part here', 'class="axis"') : ''),
      `With a gap of ${e} they stay together until about time ${(far / 200).toFixed(0)}. Measuring ten times better only buys a little more.`];
  } };
export const poles = { t: 'Where the pole sits tells you what happens', h: 340, s: [['a', 'Left or right', -2, 0.6, 0.05, -0.5], ['b', 'Up from the middle', 0, 6, 0.1, 3]],
  l: (C) => [['Poles', C.red], ['Response after a kick', C.main, 'line']],
  draw({ a, b }) {
    const X = (x) => 190 + x * 75, Y = (y) => 170 - y * 21, c = (t) => 320 + (t / 8) * 265, R = (y) => 170 - clamp(y, -1.45, 1.45) * 90;
    return [rect(20, 35, 170, 270, C.main, 'opacity=".08"') + seg(20, 170, 262, 170, C.grey) + seg(190, 35, 190, 305, C.grey) + label(100, 56, 'dies away', C.main) + label(230, 56, 'grows', C.red) + text(4, 22, 'Map of poles', 'class="axis"') + [b, -b].map((y) => dot(X(a), Y(y), 8, C.red)).join('') + seg(320, 170, 585, 170, C.grey) + text(320, 22, 'What you see over time', 'class="axis"') + trace(span(0, 8, 400).map((t) => [c(t), R(Math.exp(a * t) * Math.cos(b * t))]), C.main) + label(450, 325, 'Seconds, 0 to 8', C.muted), `Pole at ${a.toFixed(2)} ± ${b.toFixed(1)}i: ${Math.abs(a) < 0.02 ? 'it never settles' : a < 0 ? `it fades in about ${(4 / -a).toFixed(1)} s` : 'it blows up'}${b ? `, swinging every ${(2 * Math.PI / b).toFixed(1)} s` : ', with no swing'}.`];
  } };
export const solvers = { t: 'Stepping through y′ = −4y', h: 340, s: [['h', 'Step size', 0.05, 0.6, 0.01, 0.1, ' s']],
  l: (C) => [['True answer', C.grey, 'line'], ['Euler: one slope per step', C.red, 'line'], ['Runge-Kutta: four slopes per step', C.main, 'line']],
  draw({ h }) {
    const c = chart({ h: 340, x: [0, 3], y: [-1.6, 1.6], xl: 'Time (s)', yl: 'y', xt: [0, 1, 2, 3], yt: [-1, 0, 1] }), go = (f) => { let y = 1; const p = [[0, 1]]; for (let t = h; t <= 3.001; t += h) { y *= f; p.push([t, y]); } return p; }, z = -4 * h, draw = (p, col) => trace(p.map(([t, y]) => [c.X(t), c.Y(clamp(y, -1.6, 1.6))]), col, 2.5) + p.map(([t, y]) => dot(c.X(t), c.Y(clamp(y, -1.6, 1.6)), 4, col)).join('');
    return [c.base + plot(c, (t) => Math.exp(-4 * t), 0, 3, C.grey, 5) + draw(go(1 + z), C.red) + draw(go(1 + z + z * z / 2 + z ** 3 / 6 + z ** 4 / 24), C.main), `Each Euler step multiplies y by ${(1 + z).toFixed(2)}. ${h > 0.5 ? 'That is below −1, so the error grows every step.' : h > 0.25 ? 'Negative, so it jumps across zero.' : 'It follows the curve.'}`];
  } };
export const rod = { t: 'A metal rod, heated in the middle', h: 340, s: [['t', 'Time', 0, 60, 0.5, 0, ' s'], ['a', 'How well it conducts', 0.3, 3, 0.1, 1]],
  l: (C) => [['Temperature now', C.main, 'line'], ['At the start', C.grey, 'dash']],
  draw({ t, a }) {
    const u = (x) => { let s = 0; for (let n = 1; n < 60; n++) { const b = (2 / (n * Math.PI)) * (Math.cos(n * Math.PI * 0.35) - Math.cos(n * Math.PI * 0.65)); s += b * Math.sin(n * Math.PI * x) * Math.exp(-((n * Math.PI) ** 2) * a * t * 0.0022); } return clamp(s, 0, 1) * 100; };
    const c = chart({ h: 340, b: 92, x: [0, 100], y: [0, 110], xl: '', yl: 'Temperature (°C)', xt: [0, 25, 50, 75, 100], yt: [0, 50, 100] }); let bar = '';
    for (let i = 0; i < 50; i++) { const v = t < 0.3 ? (i >= 17 && i < 33 ? 100 : 0) : u((i + 0.5) / 50); bar += rect(c.X(i * 2), 284, 10.8, 22, `color-mix(in srgb, ${C.red} ${v.toFixed(0)}%, #dfe6ea)`); }
    const start = [[0, 0], [35, 0], [35, 100], [65, 100], [65, 0], [100, 0]].map(([x, y]) => [c.X(x), c.Y(y)]);
    return [c.base + trace(start, C.grey, 2, 'stroke-dasharray="5 5"') + (t < 0.3 ? trace(start, C.main) : plot(c, (x) => u(x / 100), 0, 100, C.main)) + bar + label(320, 332, 'Position along the rod (cm)', C.ink, 14), t < 0.3 ? 'Sharp edges. Heat is about to rush across them.' : `The middle is at ${u(0.5).toFixed(0)} °C. Corners vanish first, broad shapes last.`];
  } };
