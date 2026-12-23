// Progress on tough questions. Saved only in this browser.
export type Result = 'solved' | 'hints' | 'missed';
export interface Entry { result: Result; hints: number; tries: number; day: string }
const KEY = 'tough-v1';
export const load = (): Record<string, Entry> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
export const save = (all: Record<string, Entry>) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} };
export function record(id: string, result: Result, hints: number) {
  const all = load();
  all[id] = { result, hints, tries: (all[id]?.tries ?? 0) + 1, day: new Date().toISOString().slice(0, 10) };
  save(all);
}
const words: Record<Result, string> = { solved: 'Solved alone', hints: 'Needed help', missed: 'Not solved yet' };
export const label = (e: Entry) => words[e.result] + (e.hints ? `, ${e.hints} ${e.hints === 1 ? 'hint' : 'hints'}` : '') + (e.tries > 1 ? `, ${e.tries} tries` : '');
/** Everything this site stores, as one file, so it can move to another device. */
export const backup = () => JSON.stringify(Object.fromEntries(['tough-v1', 'review-v1', 'learned'].map((k) => [k, JSON.parse(localStorage.getItem(k) || 'null')])), null, 1);
export function restore(text: string) {
  const all = JSON.parse(text);
  if (!all || typeof all !== 'object' || !('tough-v1' in all)) throw new Error('not a backup');
  for (const k of ['tough-v1', 'review-v1', 'learned']) if (all[k]) localStorage.setItem(k, JSON.stringify(all[k]));
}
