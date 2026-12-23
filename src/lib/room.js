// A toy room for the reinforcement learning chapter. All numbers are invented.
export const HOURS = 24;
export const T_MIN = 18;
export const T_MAX = 34;
const N_T = T_MAX - T_MIN + 1;

export const price = (h) => (h >= 17 && h <= 20 ? 12 : 4);
const isHot = (h) => h >= 9 && h <= 20;

export function step(h, t, cool) {
  let next = t + (isHot(h) ? 1 : 0) - (cool ? 2 : 0);
  next = Math.max(T_MIN, Math.min(T_MAX, next));
  const energy = cool ? price(h) : 0;
  const discomfort = 8 * (Math.max(0, next - 26) + Math.max(0, 22 - next));
  return { next, energy, discomfort, reward: -energy - discomfort };
}

const idx = (h, t, a) => (h * N_T + (t - T_MIN)) * 2 + a;
export const newQ = () => new Float64Array(HOURS * N_T * 2);
const best = (q, h, t) => (q[idx(h, t, 1)] > q[idx(h, t, 0)] ? 1 : 0);

export function train(q, days, gamma, { alpha = 0.1, epsilon = 0.2, random = Math.random } = {}) {
  for (let d = 0; d < days; d++) {
    let t = 22 + Math.floor(random() * 6);
    for (let h = 0; h < HOURS; h++) {
      const a = random() < epsilon ? (random() < 0.5 ? 0 : 1) : best(q, h, t);
      const { next, reward } = step(h, t, a);
      const future = h + 1 < HOURS ? Math.max(q[idx(h + 1, next, 0)], q[idx(h + 1, next, 1)]) : 0;
      const i = idx(h, t, a);
      q[i] += alpha * (reward + gamma * future - q[i]);
      t = next;
    }
  }
}

export function run(policy, start = 24) {
  let t = start;
  const out = { temps: [], cooling: [], energy: 0, discomfort: 0 };
  for (let h = 0; h < HOURS; h++) {
    const a = policy(h, t);
    const s = step(h, t, a);
    out.cooling.push(a);
    out.temps.push(s.next);
    out.energy += s.energy;
    out.discomfort += s.discomfort;
    t = s.next;
  }
  return out;
}

export const thermostat = (h, t) => (t >= 26 ? 1 : 0);
export const greedy = (q) => (h, t) => best(q, h, t);
