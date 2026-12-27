// Progress of the reader. Saved in this browser, and in the reader's account after signing in (src/lib/sync.ts).
import { empty, type Progress } from './merge';
export type Result = 'solved' | 'hints' | 'missed';
export interface Entry { result: Result; hints: number; tries: number; day: string }
const KEY = 'tough-v1';
const get = (k: string, none: any) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? none; } catch { return none; } };
const put = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
/** Tell the sync that something has changed. */
const changed = () => { put('sync-dirty', 1); dispatchEvent(new Event('progress-changed')); };

export const load = (): Record<string, Entry> => get(KEY, {});
export const save = (all: Record<string, Entry>) => { put(KEY, all); changed(); };
export function record(id: string, result: Result, hints: number) {
  const all = load();
  all[id] = { result, hints, tries: (all[id]?.tries ?? 0) + 1, day: new Date().toISOString().slice(0, 10) };
  save(all);
}
const words: Record<Result, string> = { solved: 'Solved alone', hints: 'Needed help', missed: 'Not solved yet' };
export const label = (e: Entry) => words[e.result] + (e.hints ? `, ${e.hints} ${e.hints === 1 ? 'hint' : 'hints'}` : '') + (e.tries > 1 ? `, ${e.tries} tries` : '');

export const loadReview = (): Progress['review'] => get('review-v1', {});
export const saveReview = (all: Progress['review']) => { put('review-v1', all); changed(); };

export const loadLearned = (): string[] => get('learned', []);
export function setLearned(id: string, on: boolean) {
  put('learned', on ? [...new Set([...loadLearned(), id])] : loadLearned().filter((x) => x !== id));
  put('learned-when', { ...get('learned-when', {}), [id]: { on, t: Date.now() } });
  changed();
}
export const setLast = (id: string) => { put('last', { id, t: Date.now() }); changed(); };

/** Everything as one object, and back. A tick from before the times were stored counts as very old. */
export const readAll = (): Progress => {
  const when = get('learned-when', {});
  return { tough: load(), review: loadReview(), learned: { ...Object.fromEntries(loadLearned().map((id) => [id, { on: true, t: 0 }])), ...when }, last: get('last', null) };
};
export function writeAll(p: Progress) {
  put(KEY, p.tough); put('review-v1', p.review); put('learned-when', p.learned); put('last', p.last);
  put('learned', Object.keys(p.learned).filter((id) => p.learned[id].on));
  dispatchEvent(new Event('progress-synced'));
}
export const clearAll = () => writeAll(empty());

/** Everything this site stores, as one file. */
export const backup = () => JSON.stringify(Object.fromEntries(['tough-v1', 'review-v1', 'learned', 'learned-when', 'last'].map((k) => [k, get(k, null)])), null, 1);
export function restore(text: string) {
  const all = JSON.parse(text);
  if (!all || typeof all !== 'object' || !('tough-v1' in all)) throw new Error('not a backup');
  for (const k of ['tough-v1', 'review-v1', 'learned', 'learned-when', 'last']) if (all[k]) put(k, all[k]);
  changed();
}
