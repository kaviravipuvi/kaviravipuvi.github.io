import { C, SET, chart, plot, trace, seg, dot, text, label, arrow, rect, box, span, clamp } from '../lib/fig.js';
import { rng, gauss, normal } from '../lib/models.js';
export const cdf = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = normal(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? 1 - p : p; };
export const bs = (S, K, r, s, T) => { if (T <= 0 || s <= 0) return { c: Math.max(0, S - K), d: +(S > K), g: 0 }; const a = (Math.log(S / K) + (r + (s * s) / 2) * T) / (s * Math.sqrt(T)), b = a - s * Math.sqrt(T); return { c: S * cdf(a) - K * Math.exp(-r * T) * cdf(b), d: cdf(a), g: normal(a) / (S * s * Math.sqrt(T)) }; };
const f2 = (x) => x.toFixed(2);

const ASK = [[100.1, 200], [100.2, 300], [100.3, 500], [100.4, 400], [100.5, 700]], BID = [[100, 250], [99.9, 350], [99.8, 450], [99.7, 600], [99.6, 500]];
export const book = { t: 'The order book of one share', h: 345, s: [['q', 'You buy right now', 0, 1500, 50, 0, ' shares']],
  l: (C) => [['Waiting to buy (bids)', C.main, 'box'], ['Waiting to sell (asks)', C.gold, 'box'], ['Taken by your order', C.red, 'box']],
  draw({ q }) {
    let left = q, cost = 0, last = 100.1, g = label(300, 24, 'Price', C.muted) + label(150, 24, 'Buyers', C.muted) + label(450, 24, 'Sellers', C.muted);
    ASK.forEach(([p, n], i) => { const t = Math.min(left, n); left -= t; cost += t * p; if (t) last = p; const y = 160 - i * 29; g += rect(345, y, n * 0.29, 23, C.gold) + rect(345, y, t * 0.29, 23, C.red) + label(300, y + 17, f2(p)) + text(352 + n * 0.29, y + 17, n); });
    BID.forEach(([p, n], i) => { const y = 196 + i * 29; g += rect(255 - n * 0.29, y, n * 0.29, 23, C.main) + label(300, y + 17, f2(p)) + text(247 - n * 0.29, y + 17, n, 'text-anchor="end"'); });
    return [g + seg(60, 190, 540, 190, C.grey, 1.5, 'stroke-dasharray="5 5"'), q ? `You pay ${(cost / q).toFixed(3)} on average. The last share cost ${f2(last)}. That is ${((cost / q - 100.05) * 100).toFixed(1)} paise above the middle.` : 'Best buyer: 100.00. Best seller: 100.10. The gap of 10 paise is the spread.'];
  } };

export const curve = { t: 'Interest for every length of time', h: 340, s: [['a', 'Short rate', 1, 9, 0.1, 5, '%'], ['b', 'Long rate', 1, 9, 0.1, 7, '%']],
  l: (C) => [['Yield: rate from today', C.main, 'line'], ['Forward: rate for one year, starting then', C.gold, 'line']],
  draw({ a, b }) {
    const y = (t) => b + (a - b) * Math.exp(-t / 4), F = (t) => ((1 + y(t + 1) / 100) ** (t + 1) / (1 + y(t) / 100) ** t - 1) * 100, c = chart({ h: 340, x: [0, 10], y: [0, 10], xl: 'Years from today', yl: 'Interest rate (% per year)', xt: [0, 2, 4, 6, 8, 10], yt: [0, 2, 4, 6, 8, 10] });
    return [c.base + plot(c, F, 0, 9, C.gold) + plot(c, y, 0, 10, C.main), `1 year pays ${f2(y(1))}%, 2 years ${f2(y(2))}%. So the market locks in ${f2(F(1))}% for the second year. ${a > b + 0.2 ? 'Upside down: the market expects cuts.' : a < b - 0.2 ? 'The forward sits above, since it pulls the average up.' : 'Flat.'}`];
  } };

export const carry = { t: 'Gold today, or gold in a year', h: 330, s: [['F', 'Price agreed today for next year', 90, 125, 0.5, 112], ['r', 'Interest rate', 0, 12, 0.5, 7, '%']],
  l: (C) => [['You receive', C.main, 'line'], ['You pay', C.red, 'line']],
  draw({ F, r }) {
    const fair = 100 * (1 + r / 100), up = F > fair, p = Math.abs(F - fair), row = (x, s, a, col, y) => box(x, y, 210, 44, s, col === 'g' ? C.main : C.red, '#fff', 15);
    const now = up ? [['Borrow 100', 'g'], ['Buy gold for 100', 'r']] : [['Sell gold for 100', 'g'], ['Lend the 100', 'r']], then = up ? [[`Hand over gold, get ${F.toFixed(1)}`, 'g'], [`Pay back ${fair.toFixed(1)}`, 'r']] : [[`Get back ${fair.toFixed(1)}`, 'g'], [`Buy gold for ${F.toFixed(1)}`, 'r']];
    return [label(145, 34, 'Today', C.ink, 17) + label(450, 34, 'In one year', C.ink, 17) + now.map(([s, c], i) => row(40, s, 0, c, 60 + i * 60)).join('') + then.map(([s, c], i) => row(345, s, 0, c, 60 + i * 60)).join('') + arrow(265, 112, 330, 112, C.muted, 2) + label(145, 215, 'Net today: 0', C.ink, 17) + label(450, 215, `Certain profit: ${p.toFixed(1)}`, p < 0.3 ? C.muted : C.gold, 19) + label(300, 285, p < 0.3 ? 'No free money: this is the fair price' : `Fair price: ${fair.toFixed(1)}`, C.ink, 18), p < 0.3 ? 'Nobody can profit without risk. This is how every forward is priced.' : `Everyone would do this trade until the price reaches ${fair.toFixed(1)}. Opinions about gold do not matter.`];
  } };

export const payoff = { t: 'What an option pays on its last day', h: 340, s: [['kind', 'You hold', ['a call', 'a put', 'share plus put', 'call and put']], ['K', 'Strike', 80, 120, 1, 100], ['p', 'Price you paid', 0, 20, 0.5, 8]],
  l: (C) => [['Your profit', C.main, 'line'], ['Just owning the share', C.grey, 'dash'], ['Break-even', C.gold]],
  draw({ kind, K, p }) {
    const c = chart({ h: 340, x: [60, 140], y: [-45, 45], xl: 'Share price on the last day (bought at 100)', yl: 'Profit', xt: [60, 80, 100, 120, 140], yt: [-40, -20, 0, 20, 40] });
    const f = { 'a call': (s) => Math.max(0, s - K) - p, 'a put': (s) => Math.max(0, K - s) - p, 'share plus put': (s) => s - 100 + Math.max(0, K - s) - p, 'call and put': (s) => Math.abs(s - K) - 2 * p }[kind], be = []; for (let s = 60; s < 140; s += 0.05) if (f(s) * f(s + 0.05) <= 0 && f(s) !== f(s + 0.05)) be.push(s);
    let lo = Infinity; for (let s = 60; s <= 140; s++) lo = Math.min(lo, f(s));
    return [c.base + seg(c.X(60), c.Y(0), c.X(140), c.Y(0), C.grey, 1.5) + plot(c, (s) => s - 100, 60, 140, C.grey, 2, 'stroke-dasharray="6 5"') + plot(c, (s) => clamp(f(s), -45, 45), 60, 140, C.main) + be.slice(0, 2).map((s) => dot(c.X(s), c.Y(0), 7, C.gold)).join(''), `The most you can lose here is ${Math.abs(lo).toFixed(0)}. ${{ 'a call': 'You win if the price rises enough.', 'a put': 'You win if the price falls enough.', 'share plus put': 'An insured share: a floor below, open above.', 'call and put': 'A bet on movement, in either direction.' }[kind]}`];
  } };

export const tree = { t: 'One step, two possible worlds', h: 345, s: [['u', 'Price if it rises', 102, 150, 1, 120], ['d', 'Price if it falls', 60, 98, 1, 90], ['p', 'Your guess: chance of a rise', 5, 95, 5, 60, '%']],
  l: (C) => [['Share', C.main], ['Option to buy at 100', C.gold], ['Copy: some shares and a loan', C.blue]],
  draw({ u, d, p }) {
    const cu = Math.max(0, u - 100), D = cu / (u - d), B = -D * d, price = D * 100 + B, q = (100 - d) / (u - d), n = (x, y, a, b, c) => rect(x, y, 165, 74, '#fff', `rx="8" stroke="${C.line}" stroke-width="1.5"`) + text(x + 14, y + 22, `share ${a.toFixed(0)}`, `style="fill:${C.main}" class="axis"`) + text(x + 14, y + 43, `option ${b.toFixed(1)}`, `style="fill:${C.gold}" class="axis"`) + text(x + 14, y + 64, `copy ${c.toFixed(1)}`, `style="fill:${C.blue}" class="axis"`);
    return [seg(195, 150, 395, 70, C.grey, 2) + seg(195, 170, 395, 245, C.grey, 2) + n(30, 122, 100, price, price) + n(395, 32, u, cu, D * u + B) + n(395, 212, d, 0, D * d + B) + label(300, 325, `Copy: ${D.toFixed(2)} shares, borrow ${(-B).toFixed(1)}. Cost: ${price.toFixed(2)}`, C.ink, 17), `Your ${p}% changes nothing. The option costs ${price.toFixed(2)}, as if the chance of a rise were ${(q * 100).toFixed(0)}%.`];
  } };

const paths = {};
const wiener = (seed, n = 512) => (paths[seed] ??= (() => { const r = rng(seed), w = [0]; for (let i = 0; i < n; i++) w.push(w[i] + gauss(r) / Math.sqrt(n)); return w; })());
export const brown = { t: 'A walk that never stops shaking', h: 345, s: [['m', 'Paths', 1, 60, 1, 1], ['mu', 'Drift', -1.5, 1.5, 0.1, 0], ['s', 'Volatility', 0.1, 1.2, 0.05, 1]],
  l: (C) => [['Paths', C.main, 'line'], ['Two thirds end up inside', C.gold, 'dash']],
  draw({ m, mu, s }) {
    const c = chart({ h: 345, x: [0, 1], y: [-3, 3], xl: 'Time', yl: 'Position', xt: [0, 0.25, 0.5, 0.75, 1], yt: [-2, 0, 2] }); let g = '', sq = 0;
    for (let k = 1; k <= m; k++) { const w = wiener(k), P = []; for (let i = 0; i <= 512; i += m > 8 ? 4 : 1) P.push([c.X(i / 512), c.Y(clamp(mu * (i / 512) + s * w[i], -3, 3))]); g += trace(P, C.main, m > 5 ? 1.1 : 2, m > 5 ? 'opacity=".5"' : ''); }
    const w = wiener(1); for (let i = 1; i <= 512; i++) sq += (s * (w[i] - w[i - 1])) ** 2;
    return [c.base + g + plot(c, (t) => clamp(mu * t + s * Math.sqrt(t), -3, 3), 0, 1, C.gold, 2.5, 'stroke-dasharray="6 5"') + plot(c, (t) => clamp(mu * t - s * Math.sqrt(t), -3, 3), 0, 1, C.gold, 2.5, 'stroke-dasharray="6 5"'), `The band widens like the square root of time. Squared steps of the first path add up to ${f2(sq)}, close to σ² = ${f2(s * s)}, on every path.`];
  } };

export const greeks = { t: 'A call option before its last day', h: 340, s: [['S', 'Share price', 60, 140, 1, 100], ['v', 'Volatility', 5, 60, 1, 20, '%'], ['T', 'Time left', 0, 1, 0.02, 1, ' years']],
  l: (C) => [['Value now', C.main, 'line'], ['Value on the last day', C.grey, 'dash'], ['Slope: how many shares to hold', C.gold, 'line']],
  draw({ S, v, T }) {
    const c = chart({ h: 340, x: [60, 140], y: [0, 48], xl: 'Share price (strike 100, interest 5%)', yl: 'Option value', xt: [60, 80, 100, 120, 140], yt: [0, 10, 20, 30, 40] }), o = bs(S, 100, 0.05, v / 100, T), tl = (x) => o.c + o.d * (x - S), a = Math.max(60, S - 14), b = Math.min(140, S + 14);
    return [c.base + plot(c, (s) => Math.max(0, s - 100), 60, 140, C.grey, 2.5, 'stroke-dasharray="6 5"') + plot(c, (s) => bs(s, 100, 0.05, v / 100, T).c, 60, 140, C.main) + (tl(a) > -4 ? seg(c.X(a), c.Y(Math.max(0, tl(a))), c.X(b), c.Y(tl(b)), C.gold, 4) : '') + dot(c.X(S), c.Y(o.c), 8, C.ink), `Worth ${f2(o.c)}. Delta ${f2(o.d)}: if the share rises by 1, the option rises by about ${f2(o.d)}. Gamma ${o.g.toFixed(3)}.`];
  } };

export const hedge = { t: 'Selling an option and staying calm', h: 345, s: [['n', 'Hedge how often in the year', 1, 250, 1, 4, ' times'], ['real', 'Volatility that really happens', 5, 50, 1, 20, '%'], ['seed', 'Another year', 1, 40, 1, 3]],
  l: (C) => [['Results of 300 years with hedging', C.main, 'box'], ['Without hedging', C.pale, 'box'], ['No profit, no loss', C.ink, 'line']],
  draw({ n, real, seed }) {
    n = Math.round(n); const r = rng(seed * 13), s = 0.2, p0 = bs(100, 100, 0.05, s, 1).c, H = [], U = [], v = real / 100;
    for (let k = 0; k < 300; k++) { let S = 100, d = bs(S, 100, 0.05, s, 1).d, cash = p0 - d * S; const dt = 1 / n; for (let i = 1; i <= n; i++) { S *= Math.exp((0.08 - (v * v) / 2) * dt + v * Math.sqrt(dt) * gauss(r)); cash *= Math.exp(0.05 * dt); if (i < n) { const e = bs(S, 100, 0.05, s, 1 - i * dt).d; cash -= (e - d) * S; d = e; } } const pay = Math.max(0, S - 100); H.push(cash + d * S - pay); U.push(p0 * Math.exp(0.05) - pay); }
    const c = chart({ h: 345, x: [-40, 20], y: [0, 150], xl: 'Profit or loss of the seller', yl: 'Number of years', xt: [-40, -30, -20, -10, 0, 10, 20], yt: [0, 50, 100, 150] }), bar = (A, col, o) => { const b = Array(40).fill(0); A.forEach((x) => { b[clamp(Math.floor((x + 40) / 1.5), 0, 39)]++; }); return b.map((k, i) => (k ? rect(c.X(-40 + i * 1.5), c.Y(Math.min(150, k)), 12, c.Y(0) - c.Y(Math.min(150, k)), col, o) : '')).join(''); }, m = H.reduce((a, b) => a + b, 0) / 300, sd = Math.sqrt(H.reduce((a, b) => a + (b - m) ** 2, 0) / 300);
    return [c.base + bar(U, C.pale, '') + bar(H, C.main, 'opacity=".8"') + seg(c.X(0), 38, c.X(0), c.Y(0), C.ink, 2), `Hedged result: ${f2(m)} on average, give or take ${f2(sd)}. ${real > 23 ? 'The market moved more than you charged for. You lose.' : real < 17 ? 'It moved less than you charged for. You win.' : n > 60 ? 'Nearly no risk is left.' : 'Hedge more often to narrow it.'}`];
  } };

const garch = (seed, a, b) => { const r = rng(seed), w = 1 - a - b, x = []; let v = 1; for (let i = 0; i < 500; i++) { const e = Math.sqrt(v) * gauss(r); x.push([e, Math.sqrt(v)]); v = w + a * e * e + b * v; } return x; };
export const calm = { t: 'Quiet weeks and wild weeks', h: 345, s: [['a', 'Reaction to yesterday’s shock', 0, 0.3, 0.01, 0.18], ['b', 'Memory', 0, 0.95, 0.01, 0.8], ['seed', 'Another market', 1, 30, 1, 5]],
  l: (C) => [['Return each day', C.main, 'line'], ['Volatility the model expects', C.gold, 'line']],
  draw({ a, b, seed }) {
    const bb = a < 0.005 ? 0 : Math.min(b, 0.985 - a), x = garch(seed, a, bb), c = chart({ h: 345, x: [0, 500], y: [-6, 6], xl: 'Trading days', yl: 'Return (% a day)', xt: [0, 100, 200, 300, 400, 500], yt: [-4, 0, 4] }), k = x.reduce((s, [e]) => s + e ** 4, 0) / 500 / (x.reduce((s, [e]) => s + e * e, 0) / 500) ** 2;
    return [c.base + x.map(([e], i) => seg(c.X(i).toFixed(1), c.Y(0), c.X(i).toFixed(1), c.Y(clamp(e, -6, 6)).toFixed(1), C.main, 1)).join('') + trace(x.map(([, s], i) => [c.X(i), c.Y(clamp(2 * s, 0, 6))]), C.gold, 2) + trace(x.map(([, s], i) => [c.X(i), c.Y(clamp(-2 * s, -6, 0))]), C.gold, 2), `α = ${f2(a)}, β = ${f2(bb)}. Tails: kurtosis ${k.toFixed(1)} against 3 for a bell curve. The gold band is two standard deviations.`];
  } };

const t3 = (x) => { const s = Math.sqrt(3); return s * (2 / (Math.PI * s)) / (1 + x * x) ** 2; };
export const tail = { t: 'How bad can one day get?', h: 340, s: [['a', 'Confidence', 90, 99.5, 0.5, 95, '%'], ['shape', 'Shape of the returns', ['bell curve', 'fat tails']]],
  l: (C) => [['Chance of each result', C.main, 'line'], ['The worst days', C.red, 'box'], ['Value at risk', C.gold, 'line']],
  draw({ a, shape }) {
    const f = shape === 'bell curve' ? (x) => normal(x) : t3; let s = 0, x = -400, e = 0; const p = 1 - a / 100, h = 0.004; while (s < p) { s += f(x) * h; e += x * f(x) * h; x += h; }
    const c = chart({ h: 340, x: [-9, 6], y: [0, 0.45], xl: 'Result of one day (%, volatility 1.5%)', yl: 'Likely', xt: [-9, -6, -3, 0, 3, 6], yt: [] }), v = x * 1.5, F = (y) => f(y / 1.5) / 1.5 * 1.0; let area = `M${c.X(-9)} ${c.Y(0)}`; for (let y = -9; y <= v; y += 0.05) area += `L${c.X(y).toFixed(1)} ${c.Y(F(y)).toFixed(1)}`; area += `L${c.X(v)} ${c.Y(0)}Z`;
    return [c.base + `<path d="${area}" fill="${C.red}" opacity=".75"/>` + plot(c, F, -9, 6, C.main) + seg(c.X(v), 60, c.X(v), c.Y(0), C.gold, 3) + label(c.X(v), 52, `−${(-v).toFixed(1)}%`, C.ink, 17), `On ${a}% of days you lose less than ${(-v).toFixed(2)}%. On the other days you lose ${((-e / p) * 1.5).toFixed(2)}% on average (expected shortfall).`];
  } };

export const frontier = { t: 'Mixing two investments', h: 340, s: [['w', 'Share in the risky one', 0, 100, 1, 0, '%'], ['r', 'Correlation', -1, 1, 0.05, 0.1]],
  l: (C) => [['All mixtures', C.main, 'line'], ['Your mixture', C.ink], ['Lowest risk', C.gold], ['Best with cash at 5%', C.red, 'line']],
  draw({ w, r }) {
    const A = [8, 12], B = [14, 24], P = (x) => [Math.sqrt(Math.max(0, (x * B[1]) ** 2 + ((1 - x) * A[1]) ** 2 + 2 * x * (1 - x) * r * A[1] * B[1])), x * B[0] + (1 - x) * A[0]], c = chart({ h: 340, x: [0, 28], y: [4, 16], xl: 'Risk (volatility, %)', yl: 'Expected return (% a year)', xt: [0, 5, 10, 15, 20, 25], yt: [4, 6, 8, 10, 12, 14, 16] });
    const X = span(0, 1, 200), pts = X.map(P), lo = pts.reduce((a, b) => (b[0] < a[0] ? b : a)), sh = pts.reduce((a, b) => ((b[1] - 5) / Math.max(b[0], 0.3) > (a[1] - 5) / Math.max(a[0], 0.3) ? b : a)), m = P(w / 100), k = (sh[1] - 5) / Math.max(sh[0], 0.3), e = Math.min(28, 11 / k);
    return [c.base + seg(c.X(0), c.Y(5), c.X(e), c.Y(5 + k * e), C.red, 2) + trace(pts.map(([a, b]) => [c.X(a), c.Y(b)]), C.main, 4) + dot(c.X(12), c.Y(8), 6, C.main) + dot(c.X(24), c.Y(14), 6, C.main) + text(c.X(12) + 10, c.Y(8) + 16, 'bonds') + text(c.X(24) - 4, c.Y(14) - 10, 'shares', 'text-anchor="end"') + dot(c.X(lo[0]), c.Y(lo[1]), 8, C.gold) + dot(c.X(m[0]), c.Y(m[1]), 8, C.ink), `Risk ${m[0].toFixed(1)}%, return ${m[1].toFixed(1)}%. The safest mixture has a risk of ${lo[0].toFixed(1)}%, ${lo[0] < 11.95 ? 'less than either one alone' : 'no better than bonds alone'}.`];
  } };

export const beta = { t: 'One share against the whole market', h: 340, s: [['b', 'Beta', 0, 2, 0.05, 1.3], ['a', 'Alpha', -1, 1, 0.05, 0, '% a month'], ['e', 'Own story of the company', 0, 6, 0.25, 3, '%']],
  l: (C) => [['One month', C.main], ['Fitted line: its slope is beta', C.gold, 'line']],
  draw({ b, a, e }) {
    const r = rng(8), c = chart({ h: 340, x: [-12, 12], y: [-20, 20], xl: 'Market return (%)', yl: 'Share return (%)', xt: [-10, -5, 0, 5, 10], yt: [-20, -10, 0, 10, 20] }), p = span(0, 71, 71).map(() => { const m = 0.7 + 4.2 * gauss(r); return [m, a + b * m + e * gauss(r)]; }), R = (b * 4.2) ** 2 / Math.max(1e-9, (b * 4.2) ** 2 + e * e);
    return [c.base + seg(c.X(0), 38, c.X(0), c.Y(-20), C.line) + seg(c.X(-12), c.Y(0), c.X(12), c.Y(0), C.line) + p.map(([x, y]) => dot(c.X(clamp(x, -12, 12)), c.Y(clamp(y, -20, 20)), 4.5, C.main, 'opacity=".75"')).join('') + plot(c, (x) => clamp(a + b * x, -20, 20), -12, 12, C.gold, 3.5), `When the market falls 10%, expect about ${(a - 10 * b).toFixed(0)}%. ${(R * 100).toFixed(0)}% of its risk comes from the market. The rest can be diversified away.`];
  } };

export const revert = { t: 'A price that gets pulled home', h: 345, s: [['k', 'Pull towards normal', 0, 3, 0.1, 1], ['s', 'Daily shaking', 0.2, 2, 0.1, 0.8], ['j', 'Price spikes', 0, 8, 1, 0, ' a year']],
  l: (C) => [['Price', C.main, 'line'], ['Normal level', C.gold, 'dash'], ['Expected path from here', C.red, 'line']],
  draw({ k, s, j }) {
    const r = rng(21), c = chart({ h: 345, x: [0, 4], y: [0, 160], xl: 'Years', yl: 'Price', xt: [0, 1, 2, 3, 4], yt: [0, 50, 100, 150] }), dt = 1 / 130; let x = 95, J = 0; const P = [];
    for (let i = 0; i <= 520; i++) { P.push([c.X(i * dt), c.Y(clamp(x + J, 2, 158))]); x += k * (50 - x) * dt + s * 22 * Math.sqrt(dt) * gauss(r); const u = r(); J *= 0.72; if (u < j * dt) J += 75; }
    return [c.base + seg(c.X(0), c.Y(50), c.X(4), c.Y(50), C.gold, 2, 'stroke-dasharray="6 5"') + trace(P, C.main, 1.6) + plot(c, (t) => 50 + 45 * Math.exp(-k * t), 0, 4, C.red, 2.5), k < 0.05 ? 'No pull: a random walk. It may wander anywhere, like a share price.' : `Half of any gap is gone after ${(Math.log(2) / k).toFixed(2)} years. ${j ? 'Spikes come suddenly and fade fast, as with electricity.' : ''}`];
  } };

export const rates = { t: 'Many possible futures for the interest rate', h: 345, s: [['k', 'Pull towards normal', 0.05, 2, 0.05, 0.5], ['s', 'Volatility', 0.2, 2.5, 0.1, 1, '%'], ['r0', 'Rate today', 0, 10, 0.25, 2, '%']],
  l: (C) => [['Possible paths', C.main, 'line'], ['Average', C.red, 'line'], ['Two thirds of paths', C.gold, 'dash']],
  draw({ k, s, r0 }) {
    const c = chart({ h: 345, x: [0, 10], y: [-4, 14], xl: 'Years', yl: 'Short-term interest rate (%)', xt: [0, 2, 4, 6, 8, 10], yt: [-4, 0, 4, 8, 12] }); let g = ''; for (let m = 1; m <= 25; m++) { const w = wiener(m), P = []; let x = r0; for (let i = 0; i <= 512; i++) { if (i % 6 === 0) P.push([c.X((i / 512) * 10), c.Y(clamp(x, -4, 14))]); if (i < 512) x += k * (6 - x) * (10 / 512) + s * Math.sqrt(10) * (w[i + 1] - w[i]); } g += trace(P, C.main, 1, 'opacity=".4"'); }
    const M = (t) => 6 + (r0 - 6) * Math.exp(-k * t), S = (t) => s * Math.sqrt((1 - Math.exp(-2 * k * t)) / (2 * k));
    return [c.base + g + plot(c, M, 0, 10, C.red, 3) + plot(c, (t) => clamp(M(t) + S(t), -4, 14), 0, 10, C.gold, 2.5, 'stroke-dasharray="6 5"') + plot(c, (t) => clamp(M(t) - S(t), -4, 14), 0, 10, C.gold, 2.5, 'stroke-dasharray="6 5"'), `In 10 years: ${M(10).toFixed(1)}% on average, give or take ${S(10).toFixed(1)}. The band stops growing, because the pull limits it.`];
  } };

export const exposure = { t: 'What does the other side owe you?', h: 345, s: [['m', 'Average', -3, 3, 0.1, 0], ['s', 'Volatility', 0.5, 4, 0.1, 2], ['c', 'Collateral called above', 0.5, 10, 0.5, 10]],
  l: (C) => [['Value of the contract to you', C.main, 'line'], ['Average amount at risk', C.red, 'line'], ['Collateral limit', C.gold, 'dash']],
  draw({ m, s, c: lim }) {
    const c = chart({ h: 345, x: [0, 5], y: [-10, 10], xl: 'Years', yl: 'Value (₹ crore)', xt: [0, 1, 2, 3, 4, 5], yt: [-10, -5, 0, 5, 10] }), V = (k, i) => { const t = (i / 512) * 5; return (m * t * 0.6 + s * Math.sqrt(5) * wiener(k)[i]) * (1 - t / 5) * 1.6; }; let g = ''; for (let k = 1; k <= 40; k++) { const P = []; for (let i = 0; i <= 512; i += 8) P.push([c.X((i / 512) * 5), c.Y(clamp(V(k, i), -10, 10))]); g += trace(P, C.main, 1, 'opacity=".35"'); }
    const E = []; let top = 0; for (let i = 0; i <= 512; i += 8) { let a = 0; for (let k = 1; k <= 60; k++) a += clamp(V(k, i), 0, lim) / 60; top = Math.max(top, a); E.push([c.X((i / 512) * 5), c.Y(a)]); }
    return [c.base + g + seg(c.X(0), c.Y(0), c.X(5), c.Y(0), C.grey, 1.5) + (lim < 10 ? seg(c.X(0), c.Y(lim), c.X(5), c.Y(lim), C.gold, 2.5, 'stroke-dasharray="6 5"') : '') + trace(E, C.red, 4), `At the worst moment you have ${f2(top)} crore at risk on average. You only lose if they fail while they owe you.`];
  } };

export const slice = { t: 'Selling 1 million shares in one day', h: 340, s: [['k', 'Hurry', 0.1, 6, 0.1, 0.1]],
  l: (C) => [['Shares still to sell', C.main, 'line'], ['Even pace', C.grey, 'dash'], ['Speed of selling', C.gold, 'box']],
  draw({ k }) {
    const f = (t) => Math.sinh(k * (1 - t)) / Math.sinh(k), c = chart({ h: 340, x: [0, 6], y: [0, 1], xl: 'Hours', yl: 'Million shares left', xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 0.5, 1] }); let g = '', imp = 0, risk = 0; for (let i = 0; i < 24; i++) { const v = f(i / 24) - f((i + 1) / 24); imp += v * v * 24; risk += f((i + 0.5) / 24) ** 2 / 24; g += rect(c.X(i / 4) + 2, c.Y(v * 4), 18, c.Y(0) - c.Y(v * 4), C.gold, 'opacity=".5"'); }
    return [c.base + g + seg(c.X(0), c.Y(1), c.X(6), c.Y(0), C.grey, 2, 'stroke-dasharray="6 5"') + plot(c, (t) => f(t / 6), 0, 6, C.main, 4), `Cost of pushing the price: ${imp.toFixed(2)} times the least possible. Risk while waiting: ${((risk / 0.3333) * 100).toFixed(0)}% of the even pace.`];
  } };

const LUCK = 29;
export const luck = { t: 'The best of many useless strategies', h: 345, s: [['n', 'Strategies you tried', 1, 200, 1, 1]],
  l: (C) => [['Each strategy: pure coin flips', C.pale, 'line'], ['The best one so far', C.main, 'line'], ['The same one, afterwards', C.red, 'line']],
  draw({ n }) {
    n = Math.round(n); const c = chart({ h: 345, x: [0, 6], y: [-60, 90], xl: 'Years', yl: 'Total profit (%)', xt: [0, 1, 2, 3, 4, 5, 6], yt: [-50, 0, 50] }), R = []; for (let k = 1; k <= n; k++) { const r = rng(k * LUCK + 3), p = [0]; for (let i = 0; i < 144; i++) p.push(p[i] + 10 * Math.sqrt(1 / 24) * gauss(r) * 1.0); R.push(p); }
    const best = R.reduce((a, b) => (b[72] > a[72] ? b : a)), L = (p, a, b, col, w, o) => trace(p.slice(a, b + 1).map((y, i) => [c.X((i + a) / 24), c.Y(clamp(y, -60, 90))]), col, w, o), sr = best[72] / 3 / 10;
    return [c.base + R.slice(0, 60).map((p) => L(p, 0, 72, C.pale, 1, '')).join('') + L(best, 0, 72, C.main, 3.5, '') + L(best, 72, 144, C.red, 3.5, '') + seg(c.X(3), 38, c.X(3), c.Y(-60), C.gold, 2, 'stroke-dasharray="6 5"') + label(c.X(1.5), 54, 'back-test', C.muted) + label(c.X(4.5), 54, 'real money', C.muted), `Best of ${n}: Sharpe ratio ${f2(sr)} in the back-test. Afterwards: ${f2((best[144] - best[72]) / 3 / 10)}. The true value is 0 for all of them.`];
  } };

export const loans = { t: 'One deposit travels through the banks', h: 345, s: [['k', 'Rounds of lending', 0, 12, 1, 0], ['r', 'Each bank keeps back', 5, 50, 5, 20, '%']],
  l: (C) => [['Deposits', C.main, 'box'], ['Kept back', C.gold, 'box']],
  draw({ k, r }) {
    k = Math.round(k); const c = chart({ h: 345, x: [0, 13], y: [0, 100], xl: 'Bank after bank', yl: 'New deposit (₹)', xt: [], yt: [0, 25, 50, 75, 100] }); let d = 100, t = 0, g = ''; for (let i = 0; i <= k; i++) { t += d; g += rect(c.X(i) + 5, c.Y(d), 32, c.Y(0) - c.Y(d), C.main) + rect(c.X(i) + 5, c.Y((d * r) / 100), 32, c.Y(0) - c.Y((d * r) / 100), C.gold); d *= 1 - r / 100; }
    return [c.base + g, `₹100 of cash has become ₹${t.toFixed(0)} of deposits. The limit would be ₹${(10000 / r).toFixed(0)}.`];
  } };

export const run = { t: 'One hundred savers, one bank', h: 345, s: [['p', 'Savers who panic at the start', 0, 60, 1, 5, '%'], ['c', 'Cash the bank holds', 5, 100, 1, 20, '%'], ['ins', 'Deposit insurance', ['no', 'yes']]],
  l: (C) => [['Calm', C.main], ['Wants the money now', C.red], ['Cash in the bank', C.gold, 'box']],
  draw({ p, c, ins }) {
    const tol = span(0, 99, 99).map((i) => ((i * 61) % 100) / 100), base = (x) => (ins === 'yes' ? 1.4 : 0.35 + 0.9 * x + (c - 20) / 100); let q = p / 100, h = [q]; for (let t = 0; t < 30; t++) { const n = tol.filter((x, i) => i < p || q > base(x) * (0.25 + c / 130)).length / 100; if (n <= q) break; q = n; h.push(q); }
    let g = ''; for (let i = 0; i < 100; i++) { const x = 40 + (i % 10) * 32, y = 40 + Math.floor(i / 10) * 27; g += dot(x, y, 9, i < p || tol[i] * 0 + (q > base(tol[i]) * (0.25 + c / 130) && i >= p) ? C.red : C.main); }
    const bad = q * 100 > c; return [g + rect(430, 40, 90, 243, '#eeeeea') + rect(430, 283 - 2.43 * Math.min(100, c), 90, 2.43 * Math.min(100, c), C.gold) + seg(418, 283 - 243 * q, 532, 283 - 243 * q, C.red, 4) + label(475, 312, 'cash', C.muted) + text(536, 283 - 243 * q + 5, 'wanted', 'class="axis"'), `${(q * 100).toFixed(0)} of 100 want their money. The bank has cash for ${c}. ${bad ? 'It fails, although its loans are good.' : 'It survives.'}`];
  } };
