// Combine the progress of two devices. Nothing here touches the browser or the network.
import type { Entry } from './progress';
const DAY = 86400000;
export interface Progress {
  tough: Record<string, Entry>;
  review: Record<string, { gap: number; due: number }>;
  learned: Record<string, { on: boolean; t: number }>;
  last: { id: string; t: number } | null;
}
export const empty = (): Progress => ({ tough: {}, review: {}, learned: {}, last: null });

const each = <T>(a: Record<string, T> = {}, b: Record<string, T> = {}, newer: (x: T, y: T) => boolean) => {
  const out: Record<string, T> = { ...a };
  for (const [k, y] of Object.entries(b)) if (!Object.hasOwn(out, k) || newer(y, out[k])) out[k] = y;
  return Object.fromEntries(Object.entries(out).sort(([p], [q]) => (p < q ? -1 : 1)));
};
/** For each item, keep the newer version. The order of the two devices does not matter. */
export const merge = (a: Progress, b: Progress): Progress => {
  const text = (x: unknown) => JSON.stringify(x);
  // Decide equal times by content, so that both devices reach the same result.
  const by = <T>(...keys: ((x: T) => number | string)[]) => (x: T, y: T) => { for (const k of keys) if (k(x) !== k(y)) return k(x) > k(y); return text(x) > text(y); };
  return {
    tough: each(a.tough, b.tough, by<Entry>((x) => x.day, (x) => x.tries)),
    review: each(a.review, b.review, by<{ gap: number; due: number }>((x) => x.due - x.gap * DAY)),
    learned: each(a.learned, b.learned, by<{ on: boolean; t: number }>((x) => x.t, (x) => +x.on)),
    last: !a.last ? b.last : !b.last ? a.last : b.last.t > a.last.t || (b.last.t === a.last.t && b.last.id > a.last.id) ? b.last : a.last,
  };
};
