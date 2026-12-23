// Shared helpers for interactive figures. Figures sit on a dark panel.
const bright = getComputedStyle(document.body).getPropertyValue('--bright').trim() || '#6fe3a8';
// "main" is the bright colour of the subject the page belongs to.
// Older lessons draw on a dark panel, story lessons draw on paper.
const paper = document.body.dataset.fig === 'light';
const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
export const C = paper ? { main: accent, gold: '#b87d0b', ink: '#1a1f21', muted: '#5e6763', line: '#e3e0d6', red: '#c0482e', blue: '#2456a6', purple: '#6a3fa0', grey: '#a3a9a1', panel: '#fbfaf6' } : { main: bright, gold: '#f5bd4f', ink: '#eef3ef', muted: '#a9b8b1', line: '#3d4b4f', red: '#ff7566', blue: '#7db4ff', purple: '#c6a5ff', grey: '#7f8d88', panel: '#11191c' };
export const SET = [C.main, C.gold, C.blue, C.red, C.purple];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run setup on every copy of a figure. */
export const figure = (name, setup) =>
  document.querySelectorAll(`[data-fig="${name}"]`).forEach((el) => setup(el, (s) => el.querySelector(s)));

/** Follow the scroll: fn gets the `do` settings of the step being read. */
export const story = (el, fn) => el.addEventListener('step', (e) => fn(e.detail));
/** Run fn(0..1, eased) over ms. Starting a new one on the same key stops the old one. */
const running = {};
export function glide(key, ms, fn) {
  const me = (running[key] = {}), t0 = performance.now();
  if (calm) return fn(1);
  const tick = (t) => { if (running[key] !== me) return; const q = Math.max(0, Math.min(1, (t - t0) / ms)); fn(q * q * (3 - 2 * q)); if (q < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/** Read every input with data-k, keep its <output> in step, and call back on change. */
export function controls(el, onChange) {
  const v = {};
  const inputs = [...el.querySelectorAll('[data-k]')];
  const read = (i) => {
    v[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.tagName === 'SELECT' ? i.value : +i.value;
    const out = i.closest('label')?.querySelector('output');
    if (out) out.textContent = (+i.value).toFixed(+(i.dataset.dp || 0)) + (i.dataset.unit || '');
  };
  const set = (k, val) => { const i = inputs.find((x) => x.dataset.k === k); i.value = val; read(i); };
  inputs.forEach((i) => { read(i); i.addEventListener('input', () => { read(i); onChange(i.dataset.k); }); });
  return [v, set];
}

/** Call fn(seconds) every frame, only while the figure is on screen. */
export function whileVisible(el, fn) {
  let on = false, last = 0;
  const tick = (t) => {
    if (!on) return;
    fn(Math.min(0.05, (t - last) / 1000));
    last = t;
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    const was = on;
    on = e.isIntersecting;
    if (on && !was) { last = performance.now(); requestAnimationFrame(tick); }
  }).observe(el);
}

/** Drag anything in the svg that has data-drag. move(id, x, y) gets svg coordinates. */
export function draggable(svg, move) {
  let id = null;
  const at = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('[data-drag]');
    if (!h) return;
    id = h.dataset.drag;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => { if (id !== null) { const p = at(e); move(id, p.x, p.y); } });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { id = null; });
}

export const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
export const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" font-size="14" fill="${C.muted}" ${o}>${s}</text>`;
export const dot = (x, y, r, fill, o = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" ${o}/>`;
export const seg = (x1, y1, x2, y2, col, w = 2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${o}/>`;
/** A round handle with a larger invisible area, so it is easy to grab on a phone. */
export const grip = (id, x, y, col, r = 9) => `<g data-drag="${id}" class="grab"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${C.panel}" stroke-width="2"/></g>`;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Axes with ticks and names. Returns x and y scales, and the drawing of the axes. */
export function chart({ w = 600, h = 360, x, y, xl, yl, xt = [], yt = [], l = 58, b = 58, t = 38, r = 18, fx = String, fy = String }) {
  const X = (v) => l + ((v - x[0]) / (x[1] - x[0])) * (w - l - r), Y = (v) => h - b - ((v - y[0]) / (y[1] - y[0])) * (h - b - t);
  let base = yt.map((v) => seg(l, Y(v), w - r, Y(v), C.line, 1) + text(l - 9, Y(v) + 5, fy(v), 'text-anchor="end"')).join('');
  base += xt.map((v) => text(X(v), h - b + 21, fx(v), `text-anchor="${v === x[1] && fx(v).length > 4 ? 'end' : 'middle'}"`)).join('') + seg(l, h - b, w - r, h - b, C.grey, 1.5);
  base += text((l + w - r) / 2, h - 8, xl, 'text-anchor="middle" class="axis"') + text(4, 18, yl, 'class="axis"');
  return { X, Y, base };
}
/** Fill the legend. items: [name, colour, 'dot' | 'line' | 'dash' | 'box' | 'ring'] */
export function legend(el, items) {
  el.querySelector('[data-legend]').innerHTML = items.map(([name, col, kind = 'dot']) => {
    const m = { dot: dot(12, 8, 6, col), ring: dot(12, 8, 5, C.panel, `stroke="${col}" stroke-width="3"`), line: seg(0, 8, 24, 8, col, 4), dash: seg(0, 8, 24, 8, col, 3, 'stroke-dasharray="6 4"'), box: `<rect x="3" y="1" width="18" height="14" fill="${col}"/>` }[kind];
    return `<li><svg viewBox="0 0 24 16" aria-hidden="true">${m}</svg>${name}</li>`;
  }).join('');
}
