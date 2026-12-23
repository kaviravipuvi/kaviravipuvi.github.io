import { C, chart, plot, trace, seg, dot, text, label, rect, span, clamp } from '../lib/fig.js';
import { rk } from './odes.js';
/* Control engineering and energy markets. The pure functions are exported so that numbers in the lessons can be checked. */

export const gain = (f, z, f0 = 1.2) => { const u = f / f0, re = 1 - u * u, im = 2 * z * u; return [1 / Math.hypot(re, im), -Math.atan2(im, re)]; };
export const response = { t: 'A car body on a wavy road', h: 340, s: [['f', 'Waves per second', 0.2, 4, 0.05, 0.3], ['z', 'Damping', 0.05, 1, 0.05, 0.2]],
  l: (C) => [['Road', C.grey, 'line'], ['Car body', C.main, 'line'], ['This road', C.gold]],
  draw({ f, z }) {
    const [g, p] = gain(f, z), Y = (y) => 175 - clamp(y, -5.5, 5.5) * 22, X = (t) => 20 + (t / 4) * 270, ts = span(0, 4, 300), A = (q) => 345 + (q / 4) * 240, B = (q) => 290 - (Math.min(q, 5.5) / 5.5) * 225;
    return [text(20, 28, 'Over 4 seconds', 'class="axis"') + text(345, 28, 'Body movement ÷ road movement', 'class="axis"') + trace(ts.map((t) => [X(t), Y(Math.sin(2 * Math.PI * f * t))]), C.grey, 2.5) + trace(ts.map((t) => [X(t), Y(g * Math.sin(2 * Math.PI * f * t + p))]), C.main) +
      [0, 1, 2, 3, 4, 5].map((q) => seg(345, B(q), 585, B(q), C.line, 1) + text(328, B(q) + 5, q)).join('') + [0, 1, 2, 3, 4].map((q) => label(A(q), 309, q, C.muted, 13)).join('') + label(465, 330, 'Waves per second', C.muted) + trace(span(0.02, 4, 300).map((q) => [A(q), B(gain(q, z)[0])]), C.main) + dot(A(f), B(g), 8, C.gold),
      `At ${f.toFixed(2)} waves a second the body moves ${g.toFixed(1)} times as much as the road, ${Math.round((-p * 180) / Math.PI)}° late.`];
  } };

export const balance = { t: 'Balancing a broom, seen as a map', h: 350, s: [['a', 'Push back against the lean', 0, 30, 0.5, 0], ['b', 'Push back against the speed', 0, 12, 0.5, 0]],
  l: (C) => [['Paths from different starts', C.main, 'line'], ['Start', C.gold], ['Upright and still', C.ink]],
  draw({ a, b }) {
    const c = chart({ h: 350, x: [-1, 1], y: [-3, 3], xl: 'Lean (radians)', yl: 'Speed of the lean', xt: [-1, -0.5, 0, 0.5, 1], yt: [-3, 0, 3] }); let g = '';
    for (const s of [[0.6, 0], [-0.6, 0], [0.2, 2], [-0.2, -2], [0.8, -2.4], [-0.8, 2.4]]) { const p = rk(([x, v]) => [v, 10 * x - a * x - b * v], s, 0, 5, 1000), k = p.findIndex((q) => Math.abs(q[1]) > 1 || Math.abs(q[2]) > 3); g += trace((k > 0 ? p.slice(0, k) : p).map((q) => [c.X(q[1]), c.Y(q[2])]), C.main, 2.2) + dot(c.X(s[0]), c.Y(s[1]), 5, C.gold); }
    const d = (b * b) / 4 - (a - 10), im = d < 0 ? Math.sqrt(-d) : 0, re = -b / 2 + (d > 0 ? Math.sqrt(d) : 0), re2 = -b / 2 - (d > 0 ? Math.sqrt(d) : 0), f = (x) => x.toFixed(1).replace('-', '−');
    return [c.base + g + dot(c.X(0), c.Y(0), 6, C.ink), `Eigenvalues ${im ? `${f(re)} ± ${im.toFixed(1)}i` : `${f(re)} and ${f(re2)}`}: ${re > 0.01 ? 'at least one is positive, so it falls' : re > -0.01 ? 'it swings or drifts for ever' : im ? 'it spirals into balance' : 'it glides into balance'}.`];
  } };

const noise = (() => { let s = 7; const u = () => ((s = (s * 48271) % 2147483647) / 2147483647); return Array.from({ length: 200 }, () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u())); })();
export function track(r, lost) {
  const out = []; let x = 0, v = 12, m = [0, 10], P = [[100, 0], [0, 25]], sum = 0, raw = 0, n = 0; const q = 0.6;
  for (let k = 0; k <= 60; k++) {
    if (k) { v += k > 32 && k < 42 ? -0.8 : 0.1 * noise[k + 100]; x += v; m = [m[0] + m[1], m[1]]; P = [[P[0][0] + 2 * P[0][1] + P[1][1] + q / 3, P[0][1] + P[1][1] + q / 2], [0, P[1][1] + q]]; P[1][0] = P[0][1]; }
    const z = x + 15 * noise[k], gone = lost && k >= 20 && k < 32; let K = 0;
    if (!gone) { const S = P[0][0] + r * r; K = P[0][0] / S; const L = P[0][1] / S, e = z - m[0]; m = [m[0] + K * e, m[1] + L * e]; P = [[(1 - K) * P[0][0], (1 - K) * P[0][1]], [0, P[1][1] - L * P[0][1]]]; P[1][0] = P[0][1]; }
    if (k > 5 && !gone) { sum += (m[0] - x) ** 2; raw += (z - x) ** 2; n++; }
    out.push({ k, x, z: gone ? null : z, m: m[0], s: Math.sqrt(P[0][0]), K });
  }
  return { out, err: Math.sqrt(sum / n), raw: Math.sqrt(raw / n) };
}
export const kalman = { t: 'Where is the car?', h: 350, s: [['k', 'Seconds driven', 0, 60, 1, 0], ['r', 'How noisy we believe GPS is', 1, 80, 1, 15, ' m'], ['g', 'Tunnel', ['no', 'yes']]],
  l: (C) => [['True position', C.grey, 'line'], ['GPS reading', C.gold], ['Our estimate', C.main, 'line'], ['95% range', C.main, 'box']],
  draw({ k, r, g }) {
    const T = track(r, g === 'yes'), d = (q) => q, c = chart({ h: 350, x: [0, 60], y: [-60, 60], xl: 'Seconds', yl: 'Metres ahead of or behind the true car', xt: [0, 15, 30, 45, 60], yt: [-60, -30, 0, 30, 60] }), p = T.out.filter((q) => q.k <= k), now = p.at(-1), Y = (y) => c.Y(clamp(y, -60, 60));
    const band = [...p.map((q) => [c.X(q.k), Y(q.m - q.x + 2 * q.s)]), ...p.slice().reverse().map((q) => [c.X(q.k), Y(q.m - q.x - 2 * q.s)])];
    return [(g === 'yes' ? rect(c.X(20), c.Y(60), c.X(32) - c.X(20), c.Y(-60) - c.Y(60), C.pale, 'opacity=".55"') + label(c.X(26), c.Y(52), 'tunnel', C.muted) : '') + c.base + `<polygon points="${band.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${C.main}" opacity=".16"/>` + seg(c.X(0), c.Y(0), c.X(60), c.Y(0), C.grey, 2) + p.filter((q) => q.z !== null).map((q) => dot(c.X(q.k), Y(q.z - q.x), 3.5, C.gold)).join('') + trace(p.map((q) => [c.X(q.k), Y(q.m - q.x)]), C.main) + dot(c.X(now.k), Y(now.m - now.x), 6, C.main),
      k < 60 ? `The estimate gives the newest reading a weight of ${Math.round(now.K * 100)}%. It believes it is right within ±${(2 * now.s).toFixed(0)} m.` : `Typical error: GPS alone ${T.raw.toFixed(0)} m, filter ${T.err.toFixed(0)} m.`];
  } };

export function park(lr) { const r = 10 ** lr, k1 = 1 / Math.sqrt(r), k2 = Math.sqrt(2 * k1), p = rk(([x, v]) => [v, -k1 * x - k2 * v], [10, 0], 0, 12, 1200), u = p.map((q) => -k1 * q[1] - k2 * q[2]); return { k1, k2, p, u, peak: Math.max(...u.map(Math.abs)), settle: 12 * (1 - [...p].reverse().findIndex((q) => Math.abs(q[1]) > 0.5) / 1200) }; }
export const effort = { t: 'Parking a trolley 10 metres away', h: 340, s: [['r', 'Price of force (power of ten)', -2, 2, 0.1, 0]],
  l: (C) => [['Distance left', C.main, 'line'], ['Force', C.gold, 'line']],
  draw({ r }) {
    const s = park(r), X = (t) => 44 + (t / 12) * 545, Y = (y) => 85 - y * 6 + 40, U = (u) => 235 - (u / s.peak) * 55;
    return [text(4, 22, 'Distance left (m)', 'class="axis"') + seg(44, Y(0), 589, Y(0), C.line, 1.5) + text(16, Y(10) + 5, '10') + text(24, Y(0) + 5, '0') + trace(s.p.map((q) => [X(q[0]), Y(q[1])]), C.main) + text(4, 168, 'Force', 'class="axis"') + seg(44, 235, 589, 235, C.line, 1.5) + trace(s.p.map((q, i) => [X(q[0]), U(s.u[i])]), C.gold) + text(60, 285, `strongest force ${s.peak < 3 ? s.peak.toFixed(1) : s.peak.toFixed(0)} N`, 'class="axis"') + [0, 4, 8, 12].map((t) => label(X(t), 312, t, C.muted, 13)).join('') + label(316, 332, 'Seconds', C.muted),
      `Best gains: ${s.k1.toFixed(2)} on distance, ${s.k2.toFixed(2)} on speed. ${s.settle > 11.9 ? 'It is not there after 12 seconds.' : `It arrives after ${s.settle.toFixed(1)} s.`}`];
  } };

/* One day of electricity. GW and € per MWh. */
const HOURS = span(0, 23, 23), need = [46, 44, 43, 43, 44, 48, 55, 62, 65, 65, 64, 64, 63, 62, 61, 61, 62, 66, 70, 71, 67, 60, 54, 49], sun = HOURS.map((h) => Math.max(0, Math.sin(((h - 5.5) / 13) * Math.PI)) ** 1.3);
export const priceAt = (rest) => (rest < 5 ? -20 + (rest < -10 ? -30 : rest * 2) : rest < 15 ? 8 + rest : rest < 40 ? 25 + rest * 1.1 : rest < 55 ? 69 + (rest - 40) * 3 : 114 + (rest - 55) * 14);
export function day(S, w = 0, b = 0) {
  const rest = need.map((d, i) => d - 12 - S * sun[i]), P = rest.map(priceAt), Q = rest.map((r) => priceAt(r - w)); let best = [0, 0, 0];
  if (b) for (let i = 0; i + b <= 24; i++) for (let j = i + b; j + b <= 24; j++) { const m = P.slice(j, j + b).reduce((s, x) => s + x, 0) * 0.88 - P.slice(i, i + b).reduce((s, x) => s + x, 0); if (m > best[0]) best = [m, i, j]; }
  return { rest, P, Q, best };
}
export const auction = { t: 'Tomorrow’s 24 prices', h: 345, s: [['S', 'Solar power at noon', 0, 60, 1, 10, ' GW'], ['w', 'More wind than forecast', -8, 8, 0.5, 0, ' GW'], ['b', 'Battery: hours of storage', 0, 4, 1, 0]],
  l: (C) => [['Price fixed the day before', C.main, 'box'], ['Price on the day', C.red, 'line'], ['Battery buys', C.blue, 'box'], ['Battery sells', C.gold, 'box']],
  draw({ S, w, b }) {
    const D = day(S, w, Math.round(b)), c = chart({ h: 345, x: [0, 24], y: [-60, 200], xl: 'Hour of the day', yl: '€ per MWh', xt: [0, 6, 12, 18, 24], yt: [-50, 0, 50, 100, 150, 200] }), Y = (p) => c.Y(clamp(p, -60, 200)), [m, i, j] = D.best, n = Math.round(b);
    return [c.base + seg(c.X(0), c.Y(0), c.X(24), c.Y(0), C.grey, 1.5) + D.P.map((p, h) => rect(c.X(h) + 1.5, Math.min(Y(p), c.Y(0)), c.X(1) - c.X(0) - 3, Math.abs(Y(p) - c.Y(0)), n && m && h >= i && h < i + n ? C.blue : n && m && h >= j && h < j + n ? C.gold : C.main)).join('') + (Math.abs(w) > 0.2 ? trace(D.Q.flatMap((p, h) => [[c.X(h), Y(p)], [c.X(h + 1), Y(p)]]), C.red, 2.5) : ''),
      n ? `A battery of 1 MW earns €${Math.round(m)} today: it buys from ${i}:00 and sells from ${j}:00.` : Math.abs(w) > 0.2 ? `${Math.abs(w).toFixed(1)} GW ${w > 0 ? 'more' : 'less'} wind than planned moves the 19:00 price from €${Math.round(D.P[19])} to €${Math.round(D.Q[19])}.` : `Cheapest hour ${Math.min(...D.P) < 0 ? '−' : ''}€${Math.abs(Math.round(Math.min(...D.P)))}, dearest €${Math.round(Math.max(...D.P))}.`];
  } };

export function swing(H, loss, fast) {
  const S = 40, dt = 0.02, out = []; let f = 0, R = 0, B = 0, A = 0, low = 0, at = 0;
  for (let t = 0; t <= 120; t += dt) {
    const P = clamp(-f * 15, 0, 3), F = fast ? clamp(-f * 10, 0, 2) : 0; R += ((P - R) / 6) * dt; B += ((F - B) / 0.3) * dt; if (t > 25) A = Math.min(loss, A + (-f * 0.35) * dt);
    f += (((R + B + A - loss) / S - 0.03 * f) * 50) / (2 * H) * dt; if (f < low) { low = f; at = t; } out.push([t, 50 + f, R + B, A]);
  }
  return { out, low: 50 + low, at, rate: (loss / S) * 50 / (2 * H) };
}
export const frequency = { t: 'A power plant suddenly drops out', h: 345, s: [['x', 'Power lost', 0.5, 3, 0.1, 1.5, ' GW'], ['H', 'Spinning mass (inertia)', 1, 8, 0.5, 6, ' s'], ['q', 'Batteries that react at once', ['no', 'yes']]],
  l: (C) => [['Frequency', C.main, 'line'], ['Lowest point', C.gold], ['Customers are cut off', C.red, 'dash']],
  draw({ x, H, q }) {
    const r = swing(H, x, q === 'yes'), c = chart({ h: 345, x: [0, 120], y: [48.6, 50.2], xl: 'Seconds after the loss', yl: 'Hertz', xt: [0, 30, 60, 90, 120], yt: [48.6, 49, 49.4, 49.8, 50.2] });
    return [c.base + seg(c.X(0), c.Y(50), c.X(120), c.Y(50), C.grey, 1.5) + seg(c.X(0), c.Y(49), c.X(120), c.Y(49), C.red, 2, 'stroke-dasharray="6 5"') + trace(r.out.filter((_, i) => i % 8 === 0).map((p) => [c.X(p[0]), c.Y(Math.max(48.6, p[1]))]), C.main) + dot(c.X(r.at), c.Y(Math.max(48.6, r.low)), 7, C.gold),
      `It falls ${r.rate.toFixed(2)} hertz in the first second and reaches ${r.low.toFixed(2)} after ${r.at.toFixed(0)} s. ${r.low < 49 ? 'Below 49: whole districts go dark.' : 'Nobody notices.'}`];
  } };
