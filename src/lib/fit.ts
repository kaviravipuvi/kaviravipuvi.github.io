// Shrink an equation that is wider than its box, so that nothing is cut off on a phone.
export const fit = () => document.querySelectorAll<HTMLElement>('.katex-display').forEach((e) => {
  e.style.fontSize = '';
  const k = e.clientWidth / e.scrollWidth;
  if (e.clientWidth && k < 1) e.style.fontSize = `${Math.max(0.6, k * 0.985)}em`;
});
/** Keep all equations fitted: now, after the fonts have loaded, and whenever the window changes. */
export const keepFit = () => { fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit); };
