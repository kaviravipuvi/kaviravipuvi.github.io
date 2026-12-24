// Probability distributions for the statistics figures. Checked against SciPy by scripts/check_dist.mjs.
const G = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
export function lgamma(x) { let y = x, s = 1.000000000190015; const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5); for (const c of G) s += c / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
/** Regularised incomplete beta function I_x(a, b), by continued fraction. */
function ibeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - ibeta(1 - x, b, a);
  const front = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)), tiny = 1e-30;
  let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1) || tiny), h = d;
  for (let m = 1; m < 300; m++) {
    let q = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 / (1 + q * d || tiny); c = 1 + q / c || tiny; h *= d * c;
    q = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 / (1 + q * d || tiny); c = 1 + q / c || tiny; const k = d * c; h *= k;
    if (Math.abs(k - 1) < 1e-12) break;
  }
  return (front * h) / a;
}
/** Regularised lower incomplete gamma function P(a, x), by series. */
function igamma(a, x) { if (x <= 0) return 0; if (x > a + 60 * Math.sqrt(a) + 60) return 1; let t = 1 / a, s = t; for (let n = 1; n < 2000; n++) { t *= x / (a + n); s += t; if (t < s * 1e-14) break; } return Math.min(1, s * Math.exp(a * Math.log(x) - x - lgamma(a))); }
export const normPdf = (z, m = 0, s = 1) => Math.exp(-(((z - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
export const normCdf = (z, m = 0, s = 1) => { const q = (z - m) / s, p = igamma(0.5, (q * q) / 2); return q < 0 ? (1 - p) / 2 : (1 + p) / 2; };
export const tPdf = (t, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2)) / Math.sqrt(v * Math.PI) * (1 + (t * t) / v) ** (-(v + 1) / 2);
export const tCdf = (t, v) => { const p = ibeta(v / (v + t * t), v / 2, 0.5) / 2; return t > 0 ? 1 - p : p; };
export const chiPdf = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgamma(k / 2)));
export const chiCdf = (x, k) => igamma(k / 2, x / 2);
export const fPdf = (x, a, b) => (x <= 0 ? 0 : Math.exp(lgamma((a + b) / 2) - lgamma(a / 2) - lgamma(b / 2) + (a / 2) * Math.log(a / b) + (a / 2 - 1) * Math.log(x) - ((a + b) / 2) * Math.log(1 + (a * x) / b)));
export const fCdf = (x, a, b) => (x <= 0 ? 0 : ibeta((a * x) / (a * x + b), a / 2, b / 2));
export const betaPdf = (x, a, b) => (x <= 0 || x >= 1 ? 0 : Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)));
export const betaCdf = (x, a, b) => ibeta(x, a, b);
/** The value with probability p below it, for any rising cdf. */
export function quantile(cdf, p, a = -50, b = 50) { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (cdf(m) < p) a = m; else b = m; } return (a + b) / 2; }
export const zOf = (p) => quantile(normCdf, p, -9, 9);
export const tOf = (p, v) => quantile((t) => tCdf(t, v), p, -700, 700);
export const randn = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
/** Filled area under y = f(x) from a to b, on a chart. */
export const area = (c, f, a, b, col, o = 0.45) => { let p = `M${c.X(a).toFixed(1)} ${c.Y(0).toFixed(1)}`; for (let i = 0; i <= 90; i++) { const x = a + ((b - a) * i) / 90; p += `L${c.X(x).toFixed(1)} ${c.Y(f(x)).toFixed(1)}`; } return `<path d="${p}L${c.X(b).toFixed(1)} ${c.Y(0).toFixed(1)}Z" fill="${col}" fill-opacity="${o}"/>`; };
export const minus = (q) => String(q).replace('-', '−');
/** A p-value or small probability as people write it. */
export const pv = (p) => (p < 0.0001 ? 'less than 0.0001' : p < 0.01 ? p.toFixed(4) : p.toFixed(3));
