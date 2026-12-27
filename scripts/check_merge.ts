// Tests for merging the progress of two devices:  node --experimental-strip-types scripts/check_merge.ts
import assert from 'node:assert/strict';
import { merge, empty, type Progress } from '../src/lib/merge.ts';
const DAY = 86400000, of = (p: Partial<Progress>): Progress => ({ ...empty(), ...p });
// Different items from two devices are all kept.
let m = merge(of({ learned: { a: { on: true, t: 1 } } }), of({ learned: { b: { on: true, t: 2 } } }));
assert.deepEqual(Object.keys(m.learned), ['a', 'b']);
// A later "undo" wins over an earlier tick, and an old tick does not come back.
m = merge(of({ learned: { a: { on: false, t: 5 } } }), of({ learned: { a: { on: true, t: 0 } } }));
assert.equal(m.learned.a.on, false);
// The later answer to a question wins, also if it was worse.
m = merge(of({ tough: { q: { result: 'solved', hints: 0, tries: 1, day: '2026-12-01' } } }), of({ tough: { q: { result: 'missed', hints: 2, tries: 2, day: '2026-12-02' } } }));
assert.equal(m.tough.q.result, 'missed');
// A question missed today is due tomorrow, although the other device had planned it for next month.
m = merge(of({ review: { q: { gap: 30, due: 40 * DAY } } }), of({ review: { q: { gap: 1, due: 21 * DAY } } }));
assert.equal(m.review.q.gap, 1);
// Random devices: the order and repeated merging make no difference, and no item is lost.
let s = 7; const r = (n: number) => (s = (s * 48271) % 2147483647) % n;
const some = (): Progress => { const p = empty(); for (let i = 0; i < 6; i++) { p.learned['l' + r(8)] = { on: !!r(2), t: r(4) }; p.review['r' + r(8)] = { gap: 1 + r(3), due: r(6) * DAY }; p.tough['t' + r(8)] = { result: (['solved', 'hints', 'missed'] as const)[r(3)], hints: r(3), tries: 1 + r(3), day: '2026-12-0' + (1 + r(3)) }; } p.last = r(3) ? { id: 'l' + r(5), t: r(4) } : null; return p; };
const j = (p: Progress) => JSON.stringify(p);
for (let i = 0; i < 5000; i++) {
  const [a, b, c] = [some(), some(), some()], ab = merge(a, b);
  assert.equal(j(ab), j(merge(b, a))); assert.equal(j(merge(ab, c)), j(merge(a, merge(b, c)))); assert.equal(j(merge(ab, b)), j(ab));
  assert.equal(Object.keys(ab.tough).length, new Set([...Object.keys(a.tough), ...Object.keys(b.tough)]).size);
}
console.log('merge: ok');
