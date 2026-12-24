// Check src/lib/dist.js against values computed with SciPy.   node scripts/check_dist.mjs
import * as d from '../src/lib/dist.js';
const rows = [
  [d.normCdf(1.5), 0.9331927987311419], [d.normCdf(-3.25), 0.0005770250423907659], [d.zOf(0.975), 1.959963984540054],
  [d.tCdf(2.72, 14), 0.9917032579], [d.tOf(0.975, 21), 2.0796138447276626], [d.tOf(0.975, 1), 12.706204736432095],
  [d.chiCdf(3.84, 1), 0.9499564787], [d.chiCdf(11.07, 5), 0.9499903814], [d.fCdf(19.6, 3, 20), 0.9999964004], [d.fCdf(3.1, 3, 20), 0.9500754670], [d.betaCdf(0.3, 8, 4), 0.0042908940],
];
let bad = 0; rows.forEach(([a, b], i) => { if (Math.abs(a - b) > 2e-4 * Math.max(1, Math.abs(b))) { bad++; console.log('row', i, a, b); } });
console.log(bad ? 'FAILED' : 'dist.js ok'); process.exit(bad ? 1 : 0);
