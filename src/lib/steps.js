// Step through a short program: highlight the line that runs, explain it, and draw the state.
export const MONO = 'font-family="ui-monospace, SFMono-Regular, Consolas, monospace"';
/** steps: [{ line, say, ... }]. draw(step, index) gets the open step. Buttons: data-go="next", "back", "start". */
export function stepper(el, steps, draw) {
  let i = 0; const all = () => (typeof steps === 'function' ? steps() : steps), b = (g) => el.querySelector(`[data-go="${g}"]`);
  const show = () => {
    const list = all(), s = list[i];
    el.querySelectorAll('.codepane li').forEach((li, n) => { li.classList.toggle('now', n + 1 === s.line); li.classList.toggle('dim', !!s.skip?.includes(n + 1)); });
    b('back').disabled = i === 0; b('next').disabled = i === list.length - 1;
    draw(s, i, list); el.querySelector('[data-says]').textContent = `Step ${i + 1} of ${list.length}. ${s.say}`;
  };
  b('next').addEventListener('click', () => { if (i < all().length - 1) i++; show(); });
  b('back').addEventListener('click', () => { if (i) i--; show(); });
  b('start').addEventListener('click', () => { i = 0; show(); });
  show();
  return { restart: () => { i = 0; show(); } };
}
