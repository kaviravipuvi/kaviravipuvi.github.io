import { C, SET, chart, plot, trace, seg, dot, text, label, arrow, rect, box, span, clamp } from '../lib/fig.js';
import { rng } from '../lib/models.js';
import K from '../data/karate.json';

const P = K.pos.map(([x, y]) => [30 + x * 540, 30 + y * 280]);
const NB = P.map((_, i) => K.edges.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a)));
const lines = (o = () => [C.pale, 1.3]) => K.edges.map(([a, b]) => { const [c, w] = o(a, b); return c ? seg(P[a][0], P[a][1], P[b][0], P[b][1], c, w) : ''; }).join('');
const nodes = (fill, r = () => 8, num = false) => P.map(([x, y], i) => dot(x, y, r(i), fill(i), `stroke="${C.panel}" stroke-width="1.5"`) + (num && r(i) >= 10 ? label(x, y + 4.5, i + 1, '#fff', 12) : '')).join('');
const hops = (s) => { const d = Array(34).fill(99); d[s] = 0; const q = [s]; while (q.length) { const u = q.shift(); for (const v of NB[u]) if (d[v] === 99) { d[v] = d[u] + 1; q.push(v); } } return d; };
const mix = (v) => (v >= 0 ? `color-mix(in srgb, ${C.main} ${Math.min(100, v * 100).toFixed(0)}%, #e6e6e1)` : `color-mix(in srgb, ${C.gold} ${Math.min(100, -v * 100).toFixed(0)}%, #e6e6e1)`);
const ring = (n, cx, cy, r, a0 = -Math.PI / 2) => span(0, n - 1, n - 1).map((i) => [cx + r * Math.cos(a0 + (2 * Math.PI * i) / n), cy + r * Math.sin(a0 + (2 * Math.PI * i) / n)]);

export const club = { t: 'A karate club of 34 people', h: 345, s: [['v', 'Colour by', ['friendships', 'number of friends', 'the split', 'distance from the teacher']]],
  l: (C) => [['A person', C.main], ['A friendship outside the club', C.pale, 'line']],
  draw({ v }) {
    const d = hops(0); const f = { friendships: () => C.main, 'number of friends': (i) => `color-mix(in srgb, ${C.main} ${Math.min(100, 12 + NB[i].length * 6)}%, #e6e6e1)`, 'the split': (i) => (K.club[i] ? C.gold : C.main), 'distance from the teacher': (i) => [C.ink, C.main, '#7fae97', '#d3ded7'][d[i]] }[v];
    const says = { friendships: '34 people and 78 friendships. 1 is the teacher, 34 the club president.', 'number of friends': 'The teacher (1) has 16 friends, the president (34) has 17. Most people have fewer than 5.', 'the split': 'After an argument the club broke in two. The friendships almost predict who went where.', 'distance from the teacher': 'Nobody is more than 3 steps from the teacher.' }[v];
    return [lines() + nodes(f, (i) => (v === 'number of friends' ? 5 + NB[i].length * 0.8 : i === 0 || i === 33 ? 13 : 8)) + label(P[0][0], P[0][1] + 5, 1, '#fff', 13) + label(P[33][0], P[33][1] + 5, 34, '#fff', 13), says];
  } };

export const walk = { t: 'A random walk through the club', h: 345, s: [['mood', 'The walker prefers', ['no preference', 'staying close', 'moving away']], ['n', 'Steps', 0, 60, 1, 0]],
  l: (C) => [['Start', C.ink], ['Visited (bigger means more often)', C.main], ['Last few steps', C.gold, 'line']],
  draw({ mood, n }) {
    const r = rng(11), [p, q] = { 'no preference': [1, 1], 'staying close': [0.25, 4], 'moving away': [4, 0.25] }[mood], w = [16]; let prev = -1;
    for (let k = 0; k < n; k++) { const u = w[w.length - 1], ws = NB[u].map((v) => (prev < 0 ? 1 : v === prev ? 1 / p : NB[prev].includes(v) ? 1 : 1 / q)); let x = r() * ws.reduce((a, b) => a + b, 0), i = 0; while ((x -= ws[i]) > 0) i++; prev = u; w.push(NB[u][i]); }
    const c = P.map((_, i) => w.filter((x) => x === i).length), seen = c.filter(Boolean).length;
    let g = ''; for (let i = Math.max(1, w.length - 6); i < w.length; i++) g += seg(...P[w[i - 1]], ...P[w[i]], C.gold, 4);
    return [lines() + g + nodes((i) => (i === 16 ? C.ink : c[i] ? C.main : C.pale), (i) => (c[i] ? Math.min(20, 7 + c[i] * 1.5) : 6)), `${Math.round(n)} steps, ${seen} different people seen. ${mood === 'staying close' ? 'A close-up of one corner: good for spotting roles.' : mood === 'moving away' ? 'It explores, and learns the wider community.' : ''}`];
  } };

export const reach = { t: 'How far one person can hear', h: 345, s: [['k', 'Layers', 0, 5, 1, 0]],
  l: (C) => [['The person we describe', C.ink], ['Heard so far', C.main], ['Newest layer', C.gold], ['Not heard yet', C.pale]],
  draw({ k }) { k = Math.round(k); const d = hops(16), n = d.filter((x) => x <= k).length; return [lines((a, b) => (Math.max(d[a], d[b]) <= k ? [C.main, 1.8] : [C.pale, 1.2])) + nodes((i) => (i === 16 ? C.ink : d[i] === k ? C.gold : d[i] < k ? C.main : C.pale), (i) => (i === 16 ? 12 : 8)), `After ${k} layer${k === 1 ? '' : 's'} this person’s numbers contain ${n} of 34 people.`]; } };

const FEAT = K.club.map((_, i) => (i === 0 ? 1 : i === 33 ? -1 : 0));
export const smooth = { t: 'Passing messages again and again', h: 345, s: [['k', 'Layers', 0, 30, 1, 0], ['skip', 'Keep part of the start', 0, 0.5, 0.05, 0]],
  l: (C) => [['Like the teacher', C.main], ['Like the president', C.gold], ['No idea', '#e6e6e1']],
  draw({ k, skip }) {
    let x = FEAT.slice(); for (let t = 0; t < k; t++) x = x.map((_, i) => (1 - skip) * ([i, ...NB[i]].reduce((s, j) => s + x[j], 0) / (NB[i].length + 1)) + skip * FEAT[i]);
    const m = Math.max(...x.map(Math.abs)) || 1, ok = x.filter((v, i) => (v < 0) === !!K.club[i]).length, gap = Math.max(...x) - Math.min(...x);
    return [lines() + nodes((i) => mix(k < 1 ? x[i] : clamp(x[i] * 3.2, -1, 1)), (i) => (i === 0 || i === 33 ? 13 : 9)), `After ${Math.round(k)} layers the largest difference between two people is ${gap.toFixed(3)}. ${k > 15 && skip < 0.05 ? 'Everybody sounds the same: over-smoothing.' : k > 1 ? `The sign already sorts ${ok} of 34 into the right group.` : 'Only two people know anything.'}`];
  } };

const kind = (i) => ((i * 37) % 78 < 47 ? 0 : (i * 37) % 78 < 62 ? 1 : 2);
const NEG = [[4, 23], [11, 26], [16, 30], [12, 29], [21, 24], [17, 32]].map(([a, b]) => [a, b]);
export const links = { t: 'Hiding friendships to test the model', h: 345, s: [['v', 'Stage', ['the whole graph', 'training', 'validation', 'test']]],
  l: (C) => [['Messages travel here', C.main, 'line'], ['The model must guess these', C.gold, 'line'], ['Fake pairs, to say no to', C.red, 'dash'], ['Hidden: do not touch', C.pale, 'dash']],
  draw({ v }) {
    let i = 0; const g = K.edges.map(([a, b]) => { const j = i++, k = kind(j), sup = k === 0 && j % 4 === 0; let c = C.main, w = 1.8, o = '';
      if (v === 'training') { if (k) [c, o] = [C.pale, 'stroke-dasharray="3 4"']; else if (sup) [c, w] = [C.gold, 4]; }
      if (v === 'validation') { if (k === 1) [c, w] = [C.gold, 4]; if (k === 2) [c, o] = [C.pale, 'stroke-dasharray="3 4"']; }
      if (v === 'test' && k === 2) [c, w] = [C.gold, 4];
      return seg(...P[a], ...P[b], c, w, o); }).join('');
    const neg = v === 'the whole graph' ? '' : NEG.map(([a, b]) => seg(...P[a], ...P[b], C.red, 2.5, 'stroke-dasharray="6 5"')).join('');
    return [g + neg + nodes(() => C.ink, () => 6), { 'the whole graph': 'All 78 friendships. If the model sees an edge, guessing it is no test.', training: 'Some training edges carry messages. Others are hidden from them and must be guessed.', validation: 'Now training edges all carry messages, and new edges must be guessed.', test: 'Validation edges may now carry messages too. The last edges are guessed once.' }[v]];
  } };

const PAIRS = { 'one ring or two triangles': [[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]]], 'a path or a star': [[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]]] };
export const wl = { t: 'Can you tell these two graphs apart?', h: 340, s: [['pair', 'Graphs', Object.keys(PAIRS)], ['k', 'Rounds', 0, 3, 1, 0], ['cyc', 'Tell each node its triangles', ['no', 'yes']]],
  l: () => [['Same colour means "looks the same from here"', C.main]],
  draw({ pair, k, cyc }) {
    k = Math.round(k); const G = PAIRS[pair], n = 6, nb = G.map((E) => span(0, 5, 5).map((i) => E.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a)))), tri = nb.map((N) => N.map((s) => s.reduce((t, a) => t + s.filter((b) => b > a && N[a].includes(b)).length, 0)));
    let col = tri.map((t) => t.map((x) => (cyc === 'yes' ? x : 0))); const names = () => { const m = new Map(); return (x) => { if (!m.has(x)) m.set(x, m.size); return m.get(x); }; };
    let f = names(); col = col.map((c) => c.map((x) => f(String(x)))); for (let t = 0; t < k; t++) { f = names(); col = col.map((c, g) => c.map((x, i) => f(x + '|' + nb[g][i].map((j) => c[j]).sort().join()))); }
    let s = ''; G.forEach((E, g) => { const two = pair.startsWith('one') && g === 1, pts = two ? [...ring(3, 375, 160, 48), ...ring(3, 515, 160, 48)] : pair.startsWith('a p') && g === 1 ? [[450, 160], ...ring(5, 450, 160, 95)] : pair.startsWith('a p') ? span(0, 5, 5).map((i) => [30 + i * 46, 160 + (i % 2 ? 28 : -28)]) : ring(6, 145, 160, 88); s += E.map(([a, b]) => seg(...pts[a], ...pts[b], C.grey, 3)).join('') + pts.map(([x, y], i) => dot(x, y, 17, SET[col[g][i] % 5]) + label(x, y + 5, col[g][i] + 1, '#fff', 14)).join(''); });
    const h = col.map((c) => c.slice().sort().join()), same = h[0] === h[1];
    return [s + seg(300, 40, 300, 285, C.line, 1.5) + label(300, 325, same ? 'Colours match: cannot tell them apart' : 'Different colours: they are different graphs', same ? C.red : C.main, 17), same ? 'Every node has seen the same things as its twin in the other graph.' : 'The counts of colours differ, so the graphs cannot be the same.'];
  } };

export const waves = { t: 'The natural vibrations of the club', h: 345, s: [['k', 'Which vibration', 1, 8, 1, 1]],
  l: (C) => [['Positive', C.main], ['Near zero', '#e6e6e1'], ['Negative', C.gold]],
  draw({ k }) { k = Math.round(k); const e = K.eig[k - 1], s = e[0] < 0 ? -1 : 1, ch = K.edges.filter(([a, b]) => e[a] * e[b] < 0).length; return [lines((a, b) => (e[a] * e[b] < 0 ? [C.red, 1.6] : [C.pale, 1.3])) + nodes((i) => mix(e[i] * s), () => 10), `Eigenvalue ${K.val[k - 1].toFixed(2)}. ${ch} of 78 friendships join opposite signs (red). ${k === 1 ? 'The slowest vibration nearly finds the two groups.' : k > 5 ? 'Fast vibrations pick out small details.' : ''}`]; } };

export const bias = { t: 'Who does this person listen to?', h: 345, s: [['b', 'Preference for close people', 0, 2.5, 0.1, 0]],
  l: (C) => [['The listener', C.ink], ['Attention (thicker means more)', C.main, 'line'], ['Real friendships', C.pale, 'line']],
  draw({ b }) { const s = 16, d = hops(s), w = d.map((x, i) => (i === s ? 0 : Math.exp(-b * x))), t = w.reduce((a, x) => a + x, 0), near = NB[s].reduce((a, i) => a + w[i], 0) / t; return [lines() + w.map((x, i) => (x / t > 0.004 ? seg(...P[s], ...P[i], C.main, Math.max(0.6, (x / t) * 34), 'opacity=".55"') : '')).join('') + nodes((i) => (i === s ? C.ink : C.main), (i) => (i === s ? 12 : 7)), `${(near * 100).toFixed(0)}% of the attention goes to direct friends. ${b < 0.05 ? 'The graph is ignored completely: everyone is one step away.' : b > 2 ? 'This is almost an ordinary graph network.' : 'It listens to everyone, but knows who is close.'}`]; } };

const SHOP = [['Asha', 0, 60, 80], ['Ravi', 0, 60, 170], ['Meera', 0, 60, 260], ['Phone', 1, 235, 60], ['Case', 1, 235, 145], ['Tent', 1, 235, 225], ['Stove', 1, 235, 300], ['Zed', 2, 400, 90], ['Hike', 2, 400, 250], ['Tech', 3, 540, 100], ['Outdoor', 3, 540, 250]];
const REL = { bought: [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6]], 'made by': [[3, 7], [4, 7], [5, 8], [6, 8]], 'belongs to': [[3, 9], [4, 9], [5, 10], [6, 10]], 'is friends with': [[0, 1], [1, 2]] };
export const shop = { t: 'A shop as a graph with many kinds of things', h: 345, s: [['r', 'Follow the link', ['all of them', ...Object.keys(REL)]]],
  l: (C) => [['Customer', C.main], ['Product', C.gold], ['Brand', C.blue], ['Category', C.purple]],
  draw({ r }) {
    const all = r === 'all of them', col = Object.fromEntries(Object.keys(REL).map((k, i) => [k, [C.main, C.blue, C.purple, C.red][i]]));
    let g = ''; for (const k in REL) for (const [a, b] of REL[k]) { const on = all || k === r, [, , x1, y1] = SHOP[a], [, , x2, y2] = SHOP[b]; g += k === 'belongs to' ? `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + (y1 < 200 ? 45 : -25)} ${x2} ${y2}" fill="none" stroke="${on ? col[k] : C.line}" stroke-width="${on ? 3 : 1.5}"/>` : seg(x1, y1, x2, y2, on ? col[k] : C.line, on ? 3 : 1.5); }
    return [g + SHOP.map(([n, t, x, y]) => dot(x, y, 22, [C.main, C.gold, C.blue, C.purple][t]) + label(x, y + 38, n, C.ink, 13)).join(''), all ? '4 kinds of nodes and 4 kinds of links. Treat them all the same and you lose the meaning.' : `The link "${r}" gets its own weights: one matrix W for this relation only.`];
  } };

const CITY = [['India', 90, 250, 'Delhi'], ['Japan', 190, 285, 'Tokyo'], ['France', 120, 180, 'Paris'], ['Kenya', 235, 215, 'Nairobi']], RV = [255, -118], OFF = [[4, 5], [-8, -4], [3, -8], [2, 7]];
export const transe = { t: 'A relation is a step through space', h: 340, s: [['a', 'Turn the step', -60, 60, 1, 45, '°'], ['m', 'Length of the step', 0.4, 1.4, 0.02, 0.6]],
  l: (C) => [['Country', C.main], ['City', C.gold], ['The step "has capital"', C.red, 'line']],
  draw({ a, m }) {
    const t = (a * Math.PI) / 180, dx = m * (RV[0] * Math.cos(t) - RV[1] * Math.sin(t)), dy = m * (RV[0] * Math.sin(t) + RV[1] * Math.cos(t)); let e = 0, ok = 0; const T = CITY.map(([, x, y], i) => [x + RV[0] + OFF[i][0], y + RV[1] + OFF[i][1]]);
    const g = CITY.map(([n, x, y, c], i) => { const d = T.map(([u, v]) => Math.hypot(x + dx - u, y + dy - v)); e += d[i] / 4; ok += d.indexOf(Math.min(...d)) === i; return arrow(x, y, x + dx, y + dy, C.red, 2.5) + dot(x, y, 9, C.main) + label(x, y + 25, n) + dot(...T[i], 9, C.gold) + label(T[i][0], T[i][1] - 15, c); }).join('');
    return [g, `${ok} of 4 capitals are the nearest city. Average miss: ${e.toFixed(0)}. ${ok === 4 && e < 14 ? 'One single arrow now holds the fact for all four.' : 'Turn and stretch the arrow until it lands on the cities.'}`];
  } };

const BUY = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [4, 5]];
export const taste = { t: 'Who else could Asha learn from?', h: 340, s: [['k', 'Layers', 0, 5, 1, 0]],
  l: (C) => [['Asha', C.ink], ['Other customers', C.main], ['Films', C.gold], ['Reached now', C.red, 'ring']],
  draw({ k }) {
    k = Math.round(k); const U = ['Asha', 'Ravi', 'Meera', 'Omar', 'Lena'], F = ['Alien', 'Dune', 'Arrival', 'Amélie', 'Roma', 'Coco'], du = [0, 2, 4, 6, 8], df = [1, 1, 3, 5, 7, 9], up = (i) => [130, 40 + i * 66], fp = (i) => [460, 30 + i * 56];
    const g = BUY.map(([u, f]) => seg(...up(u), ...fp(f), Math.max(du[u], df[f]) <= k ? C.main : C.pale, Math.max(du[u], df[f]) <= k ? 3.5 : 1.5)).join('');
    const n = (p, d, c, s, a) => dot(...p, 14, d <= k ? c : C.pale) + (d === k && k ? `<circle cx="${p[0]}" cy="${p[1]}" r="19" fill="none" stroke="${C.red}" stroke-width="3"/>` : '') + text(p[0] + (a === 'end' ? -28 : 28), p[1] + 5, s, `text-anchor="${a}" class="axis"`);
    return [g + U.map((s, i) => n(up(i), du[i], i ? C.main : C.ink, s, 'end')).join('') + F.map((s, i) => n(fp(i), df[i], C.gold, s, 'start')).join(''), ['Only Asha herself.', 'Films she watched.', 'People who share a film with her.', 'Films those people watched: Arrival is the natural suggestion.', 'People one step further. Taste gets thin.', 'Amélie appears, a weaker guess.'][k]];
  } };

const EV = [['Order 1', 0, 0, 3], ['Order 2', 0, 1, 8], ['Order 3', 1, 1, 12], ['Order 4', 1, 2, 19], ['Order 5', 0, 2, 25]];
export const shopdb = { t: 'Three tables become one graph', h: 340, s: [['t', 'Day of the prediction', 0, 30, 1, 30]],
  l: (C) => [['Customer row', C.main], ['Order row', C.gold], ['Product row', C.blue], ['In the future: hidden', C.pale]],
  draw({ t }) {
    const cu = [[100, 110], [100, 240]], pr = [[500, 70], [500, 170], [500, 270]], on = EV.filter((e) => e[3] <= t).length;
    let g = label(100, 28, 'Customers', C.muted) + label(300, 28, 'Orders', C.muted) + label(500, 28, 'Products', C.muted);
    EV.forEach(([, c, p, d], i) => { const y = 60 + i * 58, ok = d <= t; g += seg(...cu[c], 300, y, ok ? C.main : C.line, ok ? 2.5 : 1.5) + seg(300, y, ...pr[p], ok ? C.blue : C.line, ok ? 2.5 : 1.5); });
    EV.forEach(([n, , , d], i) => { const y = 60 + i * 58, ok = d <= t; g += box(252, y - 17, 96, 34, `day ${d}`, ok ? C.gold : '#ecece7', ok ? '#fff' : C.grey, 14); });
    return [g + cu.map((p, i) => dot(...p, 24, C.main) + label(p[0], p[1] + 5, ['Asha', 'Ravi'][i], '#fff', 13)).join('') + pr.map((p, i) => dot(...p, 24, C.blue) + label(p[0], p[1] + 5, ['Tent', 'Rope', 'Lamp'][i], '#fff', 13)).join(''), `Predicting on day ${Math.round(t)}: ${on} of 5 orders may be used. Later rows would leak the answer.`];
  } };

export const route = { t: 'From customer to product, through the order', h: 340, s: [['v', 'Message passing', ['ordinary', 'direct route']], ['k', 'Layer', 0, 2, 1, 0]],
  l: (C) => [['Customer', C.main], ['Order: only a link, no own story', C.gold], ['Product', C.blue], ['Message', C.red, 'line']],
  draw({ v, k }) {
    k = Math.round(k); const cu = [80, 170], or = [[290, 70], [290, 170], [290, 270]], pr = [[510, 70], [510, 170], [510, 270]], n = v === 'ordinary'; let g = '';
    or.forEach((o, i) => { g += seg(...cu, ...o, C.pale, 2) + seg(...o, ...pr[i], C.pale, 2); if (n && k >= 1) g += arrow(pr[i][0] - 22, pr[i][1], o[0] + 24, o[1], C.red, 3) + arrow(cu[0] + 24, cu[1] + (i - 1) * 12, o[0] - 24, o[1], '#dba79a', 3); if (n && k >= 2) g += arrow(o[0] - 24, o[1] + 9, cu[0] + 28, cu[1] + (i - 1) * 16 + 8, C.red, 3); if (!n && k >= 1) g += `<path d="M${pr[i][0] - 22} ${pr[i][1] - 8}Q${o[0]} ${o[1] - 44} ${cu[0] + 26} ${cu[1] + (i - 1) * 14}" fill="none" stroke="${C.red}" stroke-width="4"/>`; });
    return [g + dot(...cu, 24, C.main) + label(cu[0], cu[1] + 44, 'Asha') + or.map((p) => dot(...p, 18, C.gold)).join('') + pr.map((p, i) => dot(...p, 22, C.blue) + label(p[0] + 50, p[1] + 5, ['Tent', 'Rope', 'Lamp'][i])).join(''), n ? ['Orders sit in between.', 'Layer 1: each order mixes the product with Asha’s own message, which will come straight back to her.', 'Layer 2: only now does Asha hear about products, mixed with an echo of herself.'][k] : k ? 'One layer: the product and the order are combined on the way and reach Asha directly.' : 'Same database, different way of sending.'];
  } };

export const shots = { t: 'Learning a new task from a few examples', h: 340, s: [['n', 'Examples per class', 1, 12, 1, 1], ['x', 'The question: left to right', 0, 10, 0.1, 4.2]],
  l: (C) => [['Class A examples', C.main], ['Class B examples', C.gold], ['Average of the class', C.ink, 'ring'], ['The question', C.red]],
  draw({ n, x }) {
    n = Math.round(n); const r = rng(29), G = () => r() + r() + r() - 1.5, pt = (cx, cy) => [cx + G() * 1.7, cy + G() * 1.7], A = [], B = []; for (let i = 0; i < 12; i++) { A.push(pt(3.1, 3.4)); B.push(pt(6.9, 2.6)); }
    const X = (v) => 40 + v * 52, Y = (v) => 300 - v * 45, m = (L) => [0, 1].map((j) => L.slice(0, n).reduce((s, p) => s + p[j], 0) / n), a = m(A), b = m(B), q = [x, 3], d = [a, b].map((p) => Math.hypot(p[0] - q[0], p[1] - q[1])), pa = 1 / (1 + Math.exp(d[0] - d[1])), off = (Math.hypot(a[0] - 3.1, a[1] - 3.4) + Math.hypot(b[0] - 6.9, b[1] - 2.6)) / 2;
    const L = (P, c) => P.slice(0, n).map((p) => dot(X(p[0]), Y(p[1]), 7, c)).join(''), R = (p, c) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="14" fill="none" stroke="${C.ink}" stroke-width="3"/>` + dot(X(p[0]), Y(p[1]), 6, c);
    return [rect(20, 20, 560, 300, '#fff', `stroke="${C.line}"`) + seg(X(q[0]), Y(q[1]), X(a[0]), Y(a[1]), C.main, 2, 'stroke-dasharray="5 5"') + seg(X(q[0]), Y(q[1]), X(b[0]), Y(b[1]), C.gold, 2, 'stroke-dasharray="5 5"') + L(A, C.main) + L(B, C.gold) + R(a, C.main) + R(b, C.gold) + dot(X(q[0]), Y(q[1]), 10, C.red), `Answer: ${pa > 0.5 ? 'A' : 'B'}, ${(Math.max(pa, 1 - pa) * 100).toFixed(0)}% sure. The averages are off by ${off.toFixed(2)}. No weights were changed.`];
  } };

const KG = { Films: ['directed', 'acted in', 'won', 'set in'], Hospital: ['prescribed', 'treated', 'cured by', 'admitted to'] }, RW = [[0, 1, 3], [0, 2, 1], [1, 2, 2], [1, 3, 3], [0, 3, 1]];
export const relgraph = { t: 'Relations that share people are neighbours', h: 340, s: [['g', 'Knowledge graph', Object.keys(KG)], ['k', 'Hide the names', ['no', 'yes']]],
  l: (C) => [['A relation', C.main], ['How often two relations share a thing', C.gold, 'line']],
  draw({ g, k }) { const p = [[150, 80], [420, 90], [160, 255], [430, 265]]; return [RW.map(([a, b, w]) => seg(...p[a], ...p[b], C.gold, w * 3.5) + label(p[a][0] * 0.7 + p[b][0] * 0.3 + 14, p[a][1] * 0.7 + p[b][1] * 0.3 - 8, w, C.muted, 15)).join('') + p.map((q, i) => dot(...q, 34, C.main) + (k === 'yes' ? label(q[0], q[1] + 6, '?', '#fff', 20) : label(q[0], q[1] + (i < 2 ? -44 : 56), KG[g][i], C.ink, 15))).join(''), k === 'yes' ? 'Without names, the two graphs are the same picture. A model that only sees this can work on both.' : `The relation "${KG[g][1]}" shares many things with "${KG[g][0]}" and "${KG[g][3]}".`]; } };

export const makedb = { t: 'Inventing a database', h: 340, s: [['n', 'Tables', 2, 8, 1, 4], ['seed', 'Another one', 1, 30, 1, 1], ['stage', 'Stage', ['tables', 'rows and links', 'values']]],
  l: (C) => [['A table', C.main, 'box'], ['Foreign key: points to', C.gold, 'line'], ['A column', C.pale, 'box']],
  draw({ n, seed, stage }) {
    n = Math.round(n); const r = rng(seed * 97 + n), lv = Array(n).fill(0), E = []; for (let i = 1; i < n; i++) { const m = 1 + (r() < 0.4 && i > 1); const S = new Set(); for (let q = 0; S.size < m && q < 60; q++) { const j = Math.floor(r() * i); if (lv[j] < 3) S.add(j); } for (const j of S) { E.push([i, j]); lv[i] = Math.max(lv[i], Math.min(3, lv[j] + 1)); } }
    const by = [0, 1, 2, 3].map((l) => lv.map((x, i) => [x, i]).filter(([x]) => x === l).map(([, i]) => i)), p = lv.map((l, i) => [30 + l * 146, 40 + ((by[l].indexOf(i) + 0.5) * 270) / by[l].length - 28]), cols = lv.map(() => 2 + Math.floor(r() * 4)), rows = lv.map((l) => Math.round(10 ** (1.3 + l * 0.7 + r() * 0.7)));
    let g = E.map(([a, b]) => arrow(p[a][0], p[a][1] + 28, p[b][0] + 104, p[b][1] + 28, C.gold, 2.5)).join('');
    p.forEach(([x, y], i) => { g += rect(x, y, 104, 56, '#fff', `rx="6" stroke="${C.main}" stroke-width="2"`) + label(x + 52, y + 21, stage === 'tables' ? `table ${i + 1}` : `${rows[i].toLocaleString('en')} rows`, C.ink, 13); for (let c = 0; c < cols[i]; c++) g += rect(x + 12 + c * 17, y + 31, 13, 14, stage === 'values' ? SET[Math.floor(r() * 5)] : C.pale); });
    return [g, { tables: 'First a schema: which table points to which. No loops.', 'rows and links': 'Then rows, and which row points to which. Some rows get many links, most get few.', values: 'Then values, where a column may depend on its parents, also in another table.' }[stage]];
  } };

const TR = [['Marie Curie', 70, 170], ['Pierre Curie', 215, 80], ['Radium', 215, 262], ['Sorbonne', 380, 80], ['Paris', 520, 170], ['Warsaw', 70, 300], ['Polonium', 380, 262]], TE = [[0, 1, 'married'], [1, 3, 'taught at'], [3, 4, 'is in'], [0, 2, 'discovered'], [0, 5, 'born in'], [0, 6, 'discovered']];
export const askgraph = { t: '“In which city did Marie Curie’s husband teach?”', h: 345, s: [['k', 'Links followed', 0, 3, 1, 0]],
  l: (C) => [['Named in the question', C.ink], ['Path to the answer', C.main, 'line'], ['Not needed', C.pale, 'line']],
  draw({ k }) { k = Math.round(k); const path = [0, 1, 2]; return [TE.map(([a, b, r], i) => { const on = path.includes(i) && i < k, A = TR[a], B = TR[b]; return seg(A[1], A[2], B[1], B[2], on ? C.main : C.line, on ? 5 : 2) + label((A[1] + B[1]) / 2, (A[2] + B[2]) / 2 - 7, r, on ? C.main : C.grey, 13); }).join('') + TR.map(([n, x, y], i) => { const on = i === 0 || [1, 3, 4].slice(0, k).includes(i); return dot(x, y, i === 4 && k === 3 ? 20 : 14, i === 0 ? C.ink : on ? C.main : C.pale) + label(x, y + 33, n, C.ink, 14); }).join(''), ['Find the name from the question in the graph.', 'married → Pierre Curie. No single document needs to say all of this.', 'taught at → the Sorbonne.', 'is in → Paris. Three facts, chained. Only these go to the language model.'][k]]; } };

const LAD = span(0, 9, 9).flatMap((i) => (i < 5 ? [[i, i + 5], ...(i < 4 ? [[i, i + 1], [i + 5, i + 6]] : [])] : []));
export const build = { t: 'Growing a graph one node at a time', h: 340, s: [['order', 'Order of the nodes', ['breadth-first', 'random']], ['k', 'Nodes so far', 1, 10, 1, 1]],
  l: (C) => [['Already there', C.main], ['New node', C.gold], ['A link: yes', C.main, 'box'], ['No link', C.pale, 'box']],
  draw({ order, k }) {
    k = Math.round(k); const O = order === 'random' ? [7, 0, 4, 9, 2, 5, 3, 8, 1, 6] : [0, 1, 5, 2, 6, 3, 7, 4, 8, 9], at = (i) => [45 + (i % 5) * 58, i < 5 ? 105 : 215], has = (a, b) => LAD.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), S = O.slice(0, k); let g = '', far = 0;
    for (const [a, b] of LAD) if (S.includes(a) && S.includes(b)) g += seg(...at(a), ...at(b), C.main, 3); span(0, 9, 9).forEach((i) => { const j = S.indexOf(i); g += dot(...at(i), 15, j < 0 ? '#ecece7' : j === k - 1 ? C.gold : C.main) + (j < 0 ? '' : label(at(i)[0], at(i)[1] + 5, j + 1, '#fff', 13)); });
    for (let r = 0; r < 10; r++) for (let c = 0; c < r; c++) { const y = has(O[r], O[c]); if (y) far = Math.max(far, r - c); g += rect(345 + c * 23, 52 + r * 23, 20, 20, r < k ? (y ? C.main : C.pale) : '#f3f3ef', r === k - 1 ? `stroke="${C.gold}" stroke-width="2"` : ''); }
    return [g + label(160, 26, 'The graph so far') + label(455, 26, 'Links to earlier nodes, row by row'), `Node ${k} answers ${k - 1} yes-or-no questions. In this order a link never looks back more than ${far} nodes.`];
  } };
