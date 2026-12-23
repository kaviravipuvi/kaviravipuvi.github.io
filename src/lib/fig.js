// Shared helpers for interactive figures.
export const C = { green: '#1b5f41', deep: '#134731', gold: '#b88c29', brown: '#6b4f0f', ink: '#161b1d', muted: '#5d665f', line: '#d9d8d0', red: '#a8452f', blue: '#2b6590', purple: '#6b4c8a' };
export const SET = [C.green, C.gold, C.blue, C.red, C.purple];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run setup on every copy of a figure. */
export const figure = (name, setup) =>
  document.querySelectorAll(`[data-fig="${name}"]`).forEach((el) => setup(el, (s) => el.querySelector(s)));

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
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
