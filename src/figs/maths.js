import { C, chart, plot, trace, seg, dot, text, label, arrow, rect, box, span, clamp } from '../lib/fig.js';

export const ball = { t: 'A ball thrown straight up', h: 340,
  s: [['v', 'Speed up', 4, 14, 0.5, 12, ' m/s'], ['t', 'Time', 0, 2.8, 0.01, 0, ' s']],
  l: (C) => [['Height of the ball', C.main, 'line'], ['Highest point', C.gold], ['It lands here', C.red]],
  draw({ v, t }) {
    const h = (x) => 1.5 + v * x - 4.9 * x * x, end = (v + Math.sqrt(v * v + 29.4)) / 9.8, top = v / 9.8;
    const c = chart({ h: 340, x: [0, 3.2], y: [0, 12], xl: 'Time (seconds)', yl: 'Height (metres)', xt: [0, 1, 2, 3], yt: [0, 3, 6, 9, 12] }), now = Math.min(t, end);
    return [c.base + plot(c, h, 0, end, C.main) + dot(c.X(top), c.Y(h(top)), 6, C.gold) + dot(c.X(end), c.Y(0), 6, C.red) + dot(c.X(now), c.Y(Math.max(0, h(now))), 10, C.ink),
      `It peaks at ${h(top).toFixed(1)} m after ${top.toFixed(2)} s and lands after ${end.toFixed(2)} s.`];
  } };

export const growth = { t: '₹1,00,000 growing every year', h: 340,
  s: [['r', 'Growth per year', 1, 15, 0.5, 7, '%'], ['view', 'Scale', ['ordinary', 'logarithmic']]],
  l: (C) => [['Your money', C.main, 'line'], ['Each time it doubles', C.gold]],
  draw({ r, view }) {
    const f = (t) => (1 + r / 100) ** t, log = view === 'logarithmic', d = Math.log(2) / Math.log(1 + r / 100);
    const top = log ? 3 : 16, g = (t) => (log ? Math.log10(f(t)) : Math.min(f(t), 16));
    const c = chart({ h: 340, x: [0, 40], y: [0, top], xl: 'Years', yl: 'Money (lakh rupees)', xt: [0, 10, 20, 30, 40], yt: log ? [0, 1, 2, 3] : [0, 4, 8, 12, 16], fy: (y) => (log ? `${10 ** y}` : `${y}`) });
    const end = log ? 40 : Math.min(40, Math.log(16) / Math.log(1 + r / 100));
    let dots = ''; for (let k = 1; k * d <= end + 1e-6; k++) dots += dot(c.X(k * d), c.Y(g(k * d)), 6, C.gold);
    return [c.base + plot(c, g, 0, end, C.main) + dots, `At ${r}% it doubles every ${d.toFixed(1)} years. The rule of 70 guesses ${(70 / r).toFixed(1)}. ${log ? 'On a log scale steady growth is a straight line.' : ''}`];
  } };

export const vectors = { t: 'How alike are two people?', h: 340,
  s: [['a', 'Turn Ravi', 0, 150, 1, 20, '°'], ['n', 'How strongly Ravi rates', 1, 5, 0.1, 4]],
  l: (C) => [['Asha', C.main, 'line'], ['Ravi', C.gold, 'line'], ['Ravi’s shadow on Asha', C.red, 'line']],
  draw({ a, n }) {
    const X = (x) => 300 + x * 50, Y = (y) => 290 - y * 50, b0 = 0.3, th = b0 + (a * Math.PI) / 180, A = [4 * Math.cos(b0), 4 * Math.sin(b0)], B = [n * Math.cos(th), n * Math.sin(th)];
    const cos = Math.cos((a * Math.PI) / 180), sh = n * cos, P = [sh * Math.cos(b0), sh * Math.sin(b0)];
    const g = seg(20, 290, 580, 290, C.line, 1.5) + seg(300, 20, 300, 325, C.line, 1.5) + text(585, 312, 'Likes action', 'text-anchor="end" class="axis"') + text(308, 26, 'Likes romance', 'class="axis"');
    return [g + seg(X(P[0]), Y(P[1]), X(B[0]), Y(B[1]), C.grey, 1.5, 'stroke-dasharray="4 4"') + seg(X(0), Y(0), X(P[0]), Y(P[1]), C.red, 8, 'opacity=".45"') + arrow(X(0), Y(0), X(A[0]), Y(A[1]), C.main, 4) + arrow(X(0), Y(0), X(B[0]), Y(B[1]), C.gold, 4) + label(X(A[0]) + 26, Y(A[1]) + 5, 'Asha', C.main) + label(X(B[0]), Y(B[1]) - 10, 'Ravi', C.gold),
      `Dot product 4 × ${n.toFixed(1)} × cos ${a}° = ${(4 * sh).toFixed(1)}. Cosine similarity ${cos.toFixed(2)}: ${cos > 0.7 ? 'similar taste' : cos > 0.2 ? 'some overlap' : cos > -0.2 ? 'nothing in common' : 'opposite taste'}.`];
  } };

const ROWS = [
  [[3, 2, 1, 39], [2, 3, 1, 34], [1, 2, 3, 26]],
  [[3, 2, 1, 39], [0, 5 / 3, 1 / 3, 8], [1, 2, 3, 26]],
  [[3, 2, 1, 39], [0, 5 / 3, 1 / 3, 8], [0, 4 / 3, 8 / 3, 13]],
  [[3, 2, 1, 39], [0, 5 / 3, 1 / 3, 8], [0, 0, 2.4, 6.6]],
  [[3, 2, 1, 39], [0, 5 / 3, 1 / 3, 8], [0, 0, 1, 2.75]],
  [[1, 0, 0, 9.25], [0, 1, 0, 4.25], [0, 0, 1, 2.75]],
];
const DID = ['The three facts, written as rows', 'Row 2 minus ⅔ of row 1', 'Row 3 minus ⅓ of row 1', 'Row 3 minus ⅘ of row 2: a staircase', 'Bottom row says it: poor grain gives 2.75', 'Put it back in, going up: every unknown is alone'];
const nice = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2));
export const echelon = { t: 'Three kinds of grain, three facts', h: 330, s: [['k', 'Step', 0, 5, 1, 0]],
  l: (C) => [['First number of its row (the pivot)', C.main, 'box'], ['Turned into zero', C.pale, 'box'], ['Total grain', C.gold, 'box']],
  draw({ k }) {
    k = Math.round(k); const M = ROWS[k]; let g = '';
    ['Good', 'Medium', 'Poor', 'Total'].forEach((s, j) => { g += label(120 + j * 120, 36, s, C.muted, 15); });
    M.forEach((r, i) => { const pv = r.findIndex((x) => x); r.forEach((x, j) => { const z = x === 0; g += box(72 + j * 120, 54 + i * 72, 96, 56, nice(x), j === 3 ? '#f4e6c3' : j === pv ? C.main : z ? '#eeeeea' : '#fff', j === pv && j < 3 ? '#fff' : z ? C.grey : C.ink, 21); }); });
    return [g + label(300, 305, DID[k], C.ink, 17), 'A bundle of good grain gives 9.25 measures, medium 4.25 and poor 2.75.'];
  } };

export const area = { t: 'What a matrix does to area', h: 350,
  s: [['a', 'Gold arrow: right', -2, 3, 0.1, 0], ['b', 'Gold arrow: up', -2, 3, 0.1, 1]],
  l: (C) => [['Where the first unit arrow goes', C.main, 'line'], ['Where the second goes', C.gold, 'line'], ['Area that was 1', C.blue, 'box']],
  draw({ a, b }) {
    const X = (x) => 210 + x * 62, Y = (y) => 235 - y * 62, p = [2, 1], d = p[0] * b - p[1] * a;
    let g = ''; for (let i = -3; i <= 6; i++) g += seg(X(i), 10, X(i), 340, C.line, 1); for (let i = -1; i <= 3; i++) g += seg(24, Y(i), 582, Y(i), C.line, 1);
    g += `<polygon points="${X(0)},${Y(0)} ${X(2)},${Y(1)} ${X(2 + a)},${Y(1 + b)} ${X(a)},${Y(b)}" fill="${d < 0 ? C.red : C.blue}" opacity=".25"/>` + arrow(X(0), Y(0), X(2), Y(1), C.main, 4) + arrow(X(0), Y(0), X(a), Y(b), C.gold, 4);
    return [g + label(X(1 + a / 2), Y(0.5 + b / 2) + 5, d.toFixed(1), C.ink, 20), `Determinant ${d.toFixed(1)}. ${Math.abs(d) < 0.05 ? 'Both arrows lie on one line. A whole plane is squashed flat, so it cannot be undone.' : d < 0 ? 'Negative: the plane has been turned over like a page.' : 'Every shape has its area multiplied by this.'}`];
  } };

export const shadow = { t: 'The closest you can get while staying on the line', h: 340, s: [['p', 'Slide along the line', 0, 6, 0.05, 1]],
  l: (C) => [['What we want to reach', C.ink], ['The line we must stay on', C.main, 'line'], ['Our point', C.gold], ['What is left over: the error', C.red, 'line']],
  draw({ p }) {
    const X = (x) => 60 + x * 80, Y = (y) => 300 - y * 72, u = [0.92, 0.392], T = [3, 3.2], best = T[0] * u[0] + T[1] * u[1], P = [p * u[0], p * u[1]], e = Math.hypot(T[0] - P[0], T[1] - P[1]), dp = u[0] * (T[0] - P[0]) + u[1] * (T[1] - P[1]);
    return [seg(X(0), Y(0), X(6.2 * u[0]), Y(6.2 * u[1]), C.main, 3) + arrow(X(0), Y(0), X(T[0]), Y(T[1]), C.ink, 3) + seg(X(P[0]), Y(P[1]), X(T[0]), Y(T[1]), C.red, 4) + dot(X(P[0]), Y(P[1]), 9, C.gold) + label(X(T[0]) + 10, Y(T[1]) - 12, 'target') + label(X((P[0] + T[0]) / 2) + 34, Y((P[1] + T[1]) / 2), e.toFixed(2), C.red, 17),
      `Error ${e.toFixed(2)}. ${Math.abs(p - best) < 0.04 ? 'Shortest possible, and it meets the line at a right angle.' : `Keep going ${dp > 0 ? 'right' : 'left'}: the error still leans along the line.`}`];
  } };

// A 40 by 40 picture: a moon over hills, with a house. SVD by one-sided Jacobi.
const N = 40; let svdParts;
const photo = () => span(0, N - 1, N - 1).map((y) => span(0, N - 1, N - 1).map((x) => {
  let v = 0.32 + 0.35 * (y / N);
  if (Math.hypot(x - 29, y - 9) < 5.4) v = 1;
  if (y > 25 + 4 * Math.sin(x / 6)) v = 0.22 + 0.05 * Math.sin(x);
  if (x > 7 && x < 18 && y > 19 && y < 33) v = 0.8;
  if (y > 11 && y <= 19 && Math.abs(x - 12.5) < (y - 10) * 0.85) v = 0.1;
  if (x > 10 && x < 14 && y > 25 && y < 33) v = 0.15;
  return v; }));
function svd() {
  if (svdParts) return svdParts;
  const A = photo(), U = span(0, N - 1, N - 1).map((j) => A.map((r) => r[j])), V = U.map((_, i) => U.map((_, j) => +(i === j)));
  for (let sweep = 0; sweep < 12; sweep++) for (let p = 0; p < N; p++) for (let q = p + 1; q < N; q++) {
    let a = 0, b = 0, c = 0; for (let i = 0; i < N; i++) { a += U[p][i] ** 2; b += U[q][i] ** 2; c += U[p][i] * U[q][i]; }
    if (Math.abs(c) < 1e-12) continue;
    const z = (b - a) / (2 * c), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), cs = 1 / Math.sqrt(1 + t * t), sn = cs * t;
    for (const M of [U, V]) for (let i = 0; i < N; i++) { const x = M[p][i], y = M[q][i]; M[p][i] = cs * x - sn * y; M[q][i] = sn * x + cs * y; }
  }
  const s = U.map((u, j) => ({ s: Math.hypot(...u), u, v: V.map((_, i) => V[j][i]) })).sort((a, b) => b.s - a.s);
  return (svdParts = { A, s, total: s.reduce((t, x) => t + x.s ** 2, 0) });
}
export const picture = { t: 'A 40 by 40 picture, rebuilt from simple layers', h: 330, s: [['k', 'Layers kept', 1, 20, 1, 1]],
  l: (C) => [['Strength of each layer we keep', C.main, 'box'], ['Layers thrown away', C.pale, 'box']],
  draw({ k }) {
    k = Math.round(k); const { A, s, total } = svd(), z = 6.6, g = [];
    const img = (f, x0) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = Math.round(255 * clamp(f(y, x), 0, 1)); g.push(`<rect x="${(x0 + x * z).toFixed(1)}" y="${(30 + y * z).toFixed(1)}" width="6.9" height="6.9" fill="rgb(${v},${v},${v})"/>`); } };
    img((y, x) => { let v = 0; for (let j = 0; j < k; j++) v += s[j].u[y] * s[j].v[x]; return v; }, 6);
    const kept = s.slice(0, k).reduce((t, x) => t + x.s ** 2, 0) / total, top = Math.log10(s[0].s * 100);
    s.slice(0, 20).forEach((x, i) => { const h = Math.max(1, (Math.log10(Math.max(x.s * 100, 1)) / top) * 200); g.push(rect(310 + i * 14, 250 - h, 11, h, i < k ? C.main : C.pale)); });
    g.push(label(138, 20, `${k} layer${k > 1 ? 's' : ''}`), label(450, 20, 'Strength of each layer (log scale)'), label(450, 272, '1st to 20th layer', C.muted));
    const store = k * 81; g.push(label(450, 306, `${store} numbers instead of 1,600`, C.ink, 17));
    return [g.join(''), `Keeping ${k} of 40 layers holds ${(kept * 100).toFixed(kept > 0.99 ? 2 : 1)}% of the energy with ${Math.round((store / 1600) * 100)}% of the numbers.`];
  } };

export const chain = { t: 'A small push, passed down a chain', h: 330, s: [['x', 'Temperature change', 0, 4, 0.1, 1, ' °C'], ['d', 'Extra push', 0, 1, 0.05, 0.5, ' °C']],
  l: (C) => [['Before', C.grey, 'line'], ['After the extra push', C.main, 'line'], ['The push at each stage', C.gold, 'line']],
  draw({ x, d }) {
    const u = (a) => 3 * a, y = (a) => (u(a) ** 2) / 2, L = [['Colder outside (°C)', x, x + d, 5], ['Extra heating (GW)', u(x), u(x + d), 15], ['Extra cost (₹ lakh)', y(x), y(x + d), 112.5]];
    let g = ''; L.forEach(([n, a, b, m], i) => { const X = 110 + i * 190, Y = (v) => 280 - (v / m) * 225; g += seg(X, 280, X, 45, C.line, 10, 'stroke-linecap="round"') + seg(X - 24, Y(a), X + 24, Y(a), C.grey, 4) + seg(X - 24, Y(b), X + 24, Y(b), C.main, 4) + arrow(X, Y(a), X, Y(b), C.gold, 5) + label(X, 310, n, C.ink, 15) + text(X + 32, Y(b) + 5, `+${(b - a).toFixed(1)}`, 'class="axis"'); if (i < 2) g += arrow(X + 78, 160, X + 112, 160, C.muted, 2) + label(X + 95, 145, i ? `× ${u(x).toFixed(1)}` : '× 3', C.ink, 17); });
    return [g, `Near ${x.toFixed(1)}°, one extra degree costs about 3 × ${u(x).toFixed(1)} = ${(9 * x).toFixed(1)} lakh. The slopes multiply.`];
  } };

const steep = 8;
export const descent = { t: 'Walking downhill in fog', h: 340, s: [['r', 'Step size', 0.02, 0.26, 0.01, 0.05], ['n', 'Steps taken', 0, 40, 1, 0]],
  l: (C) => [['Lines of equal height', C.pale, 'line'], ['Your path', C.main, 'line'], ['Lowest point', C.gold], ['Steepest way down', C.red, 'line']],
  draw({ r, n }) {
    const X = (x) => 300 + x * 62, Y = (y) => 165 - y * 62; let p = [-4, 1.6], pts = [p], g = '';
    for (const h of [0.6, 2, 4.5, 8, 12.5, 18]) g += `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${(Math.sqrt(2 * h) * 62).toFixed(1)}" ry="${(Math.sqrt((2 * h) / steep) * 62).toFixed(1)}" fill="none" stroke="${C.pale}" stroke-width="2"/>`;
    for (let i = 0; i < n; i++) { p = [p[0] - r * p[0], p[1] - r * steep * p[1]]; pts.push(p); }
    const S = pts.map(([a, b]) => [X(a), Y(clamp(b, -9, 9))]), q = S[S.length - 1], gr = [p[0], steep * p[1]], m = Math.hypot(...gr) || 1, len = Math.min(70, m * 12), H = (p[0] ** 2 + steep * p[1] ** 2) / 2;
    return [g + dot(X(0), Y(0), 7, C.gold) + trace(S, C.main, 2.5) + S.map((s) => dot(s[0], s[1], 3.5, C.main)).join('') + arrow(q[0], q[1], q[0] - (gr[0] / m) * len, q[1] + (gr[1] / m) * len, C.red, 3) + dot(q[0], q[1], 8, C.ink),
      `Height ${H > 1000 ? 'over 1,000' : H.toFixed(2)} after ${Math.round(n)} steps. ${r > 0.25 ? 'Each step overshoots by more than the last. It explodes.' : r > 0.17 ? 'It bounces from wall to wall of the valley.' : r < 0.04 ? 'Safe but slow.' : 'Good progress.'}`];
  } };

const speed = (t) => 6 + 5 * Math.sin(t * 0.9) + t * 0.6;
const dist = (t) => 6 * t + (5 / 0.9) * (1 - Math.cos(0.9 * t)) + 0.3 * t * t;
export const strips = { t: 'How far did the scooter go?', h: 340, s: [['n', 'Number of strips', 2, 60, 1, 4]],
  l: (C) => [['Speed', C.main, 'line'], ['Distance in one strip: speed × time', C.gold, 'box']],
  draw({ n }) {
    n = Math.round(n); const c = chart({ h: 340, x: [0, 8], y: [0, 16], xl: 'Time (seconds)', yl: 'Speed (metres per second)', xt: [0, 2, 4, 6, 8], yt: [0, 5, 10, 15] }); let s = 0, g = '';
    for (let i = 0; i < n; i++) { const w = 8 / n, v = speed(i * w); s += v * w; g += rect(c.X(i * w), c.Y(v), c.X(w) - c.X(0), c.Y(0) - c.Y(v), C.gold, `opacity=".4" stroke="${C.gold}"`); }
    return [c.base + g + plot(c, speed, 0, 8, C.main), `${n} strips add up to ${s.toFixed(1)} m. The true distance is ${dist(8).toFixed(1)} m. You are ${Math.abs(s - dist(8)).toFixed(1)} m off.`];
  } };

export const taylor = { t: 'Copying a wave with powers of x', h: 340, s: [['n', 'Highest power', 1, 13, 2, 1]],
  l: (C) => [['sin x', C.grey, 'line'], ['Our copy', C.main, 'line'], ['Where the copy is within 0.05', C.gold, 'box']],
  draw({ n }) {
    n = Math.round((n - 1) / 2) * 2 + 1; const c = chart({ h: 340, x: [-8, 8], y: [-2.5, 2.5], xl: 'x', yl: 'Height', xt: [-6, -3, 0, 3, 6], yt: [-2, -1, 0, 1, 2] });
    const f = (x) => { let s = 0, t = x; for (let k = 1; k <= n; k += 2) { s += t; t *= (-x * x) / ((k + 1) * (k + 2)); } return s; }; let ok = 0; while (ok < 8 && Math.abs(f(ok) - Math.sin(ok)) < 0.05) ok += 0.01;
    let e = 0; while (e < 8 && Math.abs(f(e)) <= 2.5) e += 0.02;
    return [c.base + rect(c.X(-ok), 38, c.X(ok) - c.X(-ok), 244, C.gold, 'opacity=".14"') + plot(c, Math.sin, -8, 8, C.grey, 4) + plot(c, f, -e, e, C.main) + dot(c.X(0), c.Y(0), 6, C.ink), `Powers up to ${n}: good out to x = ±${ok.toFixed(1)}. Every new term buys a wider stretch.`];
  } };

export const fence = { t: 'Biggest field from 40 metres of fence', h: 340, s: [['w', 'Width', 1, 19, 0.5, 3, ' m']],
  l: (C) => [['All fields that use 40 m', C.main, 'line'], ['Fields of equal area', C.pale, 'line'], ['Your field', C.gold]],
  draw({ w }) {
    const c = chart({ h: 340, x: [0, 20], y: [0, 20], xl: 'Width (m)', yl: 'Length (m)', xt: [0, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20] }), L = 20 - w, A = w * L; let g = '';
    for (const a of [36, 64, 100, 144]) g += plot(c, (x) => a / x, a / 20, 20, a === 100 ? C.grey : C.pale, 2) + text(c.X(20) - 4, c.Y(a / 20) - 6, `${a} m²`, 'text-anchor="end"');
    const G = Math.hypot(w, L);
    return [c.base + rect(c.X(0), c.Y(L), c.X(w) - c.X(0), c.Y(0) - c.Y(L), C.gold, 'opacity=".25"') + g + seg(c.X(0), c.Y(20), c.X(20), c.Y(0), C.main, 3) + arrow(c.X(w), c.Y(L), c.X(w) + (L / G) * 60, c.Y(L) - (w / G) * 60, C.red, 3) + dot(c.X(w), c.Y(L), 9, C.gold), `${w} × ${L} = ${A.toFixed(0)} m². ${w === 10 ? 'The area line only just touches the fence line. No move along the fence helps.' : 'The red arrow, uphill for area, still leans along the fence. Slide that way.'}`];
  } };
