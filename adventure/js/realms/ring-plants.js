// WHAT GROWS ON THE ROLLING RING. Three plantings in one: what is burnt (gone when the zone has cooled), what comes up instead, and stone, which stays. Where a charred tree stands, a new one stands later
import { KINDS } from '../art/flora.js';
import { ROUND, LONG, T, ZONE, base, lakeFar, metres, place, wayAt, wayFar } from './ring.js';
import { Greens } from './greens.js';
const { floor, max, round } = Math, wrapU = u => u - ROUND * round(u / ROUND);
const LAND = [
  { tree: ['fallpuff', 'goldpuff', 'puff'], slim: 'falldrop', stone: ['basaltlow', 'glassrock', 'basaltlow'], low: ['falltuft', 'tuffet'], small: ['emberbloom', 'poppy', 'fern'] },
  { tree: ['puff', 'goldpuff', 'puff'], slim: 'drop', stone: ['basalt', 'basaltlow', 'basaltlow'], low: ['tuffet', 'falltuft'], small: ['daisy', 'emberbloom', 'starflower'] },
  { tree: ['petal', 'rosepuff', 'fallpuff'], slim: 'falldrop', stone: ['glassrock', 'basaltlow', 'glassrock'], low: ['falltuft', 'tuffet'], small: ['tulip', 'emberbloom', 'poppy'] },
];
export function sow(w, F, { burnt, fresh, stone }, keep, rnd) {
  const g = new Greens(w, F, keep, { seed: 29, flora: fresh[0] }), Z = m => floor((((m / ZONE) % 3) + 3) % 3), at = { m: 0 };
  const spot = (m, u) => { u = wrapU(u); const t = m / ZONE, h = T.height(m, u, base(m, u)), q = place(t, u, h + 0.9), b = F.below(q.p, q.up, 3); return b && { p: b.p, up: q.up, n: F.normal(b.p), m, u, t }; };
  const solid = (k, d, z) => { const K = KINDS[k], r = (K.radius ?? 0) * z; if (r > 0) w.solid({ p: d.p.clone(), up: d.up.clone(), r, high: (K.top ?? K.high ?? 2) * z, top: K.stand ?? K.high < 2.2 }); };
  const fits = (d, r) => d && d.n.dot(d.up) > 0.94 && lakeFar(d.m, d.u) > r + 0.5 && keep.every(q => q.p.distanceTo(d.p) > q.r + r) && g.feet.every(q => q.p.distanceTo(d.p) > (q.r + r) * 1.1 + 0.4) && wayFar(d.m, d.u) > r + 0.9;
  const stand = (kind, k, m, u, z) => { const d = spot(m, u), r = max(0.35, (KINDS[k].radius ?? 0) * z), i = Z(m); if (!fits(d, r)) return false; g.feet.push({ p: d.p.clone(), r }); const o = { size: z, turn: rnd() * 6.283 }; if (kind === 'tree') { burnt[i].add('charred', d.p, d.up, { ...o, size: z * 0.95 }); fresh[i].add(k, d.p, d.up, o); solid(k, d, z); } else if (kind === 'stone') { stone[i].add(k, d.p, d.up, o); solid(k, d, z); } else fresh[i].add(k, d.p, d.up, o); return true; };
  const pick = l => l[floor(rnd() * l.length)], group = (m, u, side) => { const L = LAND[Z(m)], slim = rnd() < 0.28, rock = rnd() < 0.3; if (rock) { if (stand('stone', pick(L.stone), m, u, 0.95 + rnd() * 0.3)) { stand('stone', 'basaltlow', m + 1.5, u + rnd() - 0.5, 0.8); stand('low', pick(L.low), m - 1.3, u + rnd() - 0.5, 0.9); } return; } if (!stand('tree', slim ? L.slim : pick(L.tree), m, u, 0.95 + rnd() * 0.25)) return; if (rnd() < 0.65) stand('tree', slim ? L.slim : pick(L.tree), m + 1.7 + rnd() * 0.7, u + (rnd() - 0.5) * 2.2, 0.76 + rnd() * 0.15); stand('low', pick(L.low), m - 1.3 - rnd() * 0.6, u + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 0.25); if (rnd() < 0.35) stand('stone', 'basaltlow', m + 0.5, u - side * 1.9, 0.7); };
  // beside the way, now left, now right; farther off in wide rows
  let side = 1; for (let m = 3; m < LONG - 3; m += 7.5 + rnd() * 3.5) { side = -side; group(m, wayAt(m / ZONE) + side * (4.2 + rnd() * 1.6), side); }
  for (let o = 12, j = 0; o < ROUND - 10; o += 9, j++) for (let m = 2 + (j % 2) * 6; m < LONG - 3; m += 12 + rnd() * 5) group(m, wayAt(m / ZONE) + o + (rnd() - 0.5) * 4, 1);
  const some = (n, f) => { for (let i = 0; i < n; i++) { const m = rnd() * LONG, u = (rnd() - 0.5) * ROUND, d = spot(m, u); if (!d || d.n.dot(d.up) < 0.93) continue; at.m = m; if (f(d) === false) return; } };
  g.fl = { add: (k, p, n, o) => fresh[Z(at.m)].add(k, p, n, o) };
  g.flowers(some, 120, d => { const a = wayFar(d.m, d.u); return a < 1.3 || lakeFar(d.m, d.u) < 1.6 ? null : LAND[Z(d.m)].small; }, { wide: 0.7 });
  g.grass(some, 3200, (d, foot) => (wayFar(d.m, d.u) < 0.95 || lakeFar(d.m, d.u) < 1 ? null : foot && rnd() < 0.12 ? 'tallgrass' : 'grass'), 0.035);
  // cinders where it is still hot
  let n = 0; some(4000, d => { if (n > 420) return false; if (wayFar(d.m, d.u) < 1 || lakeFar(d.m, d.u) < 0.6 || g.lies(d.p, 0.6)) return; n++; burnt[Z(d.m)].add(rnd() < 0.8 ? 'cinder' : 'drybush', d.p, d.n, { size: 0.7 + rnd() * 0.5, turn: rnd() * 6.283 }); });
}
void metres;
