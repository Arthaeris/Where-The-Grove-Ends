// THE FIRST REALM: a planet with a second world on the inside of its crust, the grove as a little world of its own, and a hidden moon
import { home } from './grove.js';
import { V, join, meet, noise, step, clamp, mix } from '../world/field.js';
const { sin, cos, PI, hypot, abs, min, max, acos, sqrt } = Math;
export const at = (la, lo, r = 1) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r);
// everything lies at angles, so the whole world grows with these. BIG: how much wider hills and waters are than in the first version
const BIG = 1.05; export const R = 17.85, IN = 12.8, MID = 15.33, HALF = 2.5;
// ---------- THE SHAPE
export const HOLES = [[0.2, 1.62], [-0.72, -0.75], [-0.42, 2.95]].map(q => ({ d: at(...q), r: 3.1 }));
// what rises and sinks. d: where, r: how wide in units, h: how high (below 0: a basin), s: how steep the edge is (0 a dome, 1 a cliff)
const lift = (la, lo, r, h, s = 0.8) => ({ d: at(la, lo), r: r * BIG, h: h * BIG, s });
export const OUT = [
  lift(0.52, 0.62, 3.9, 2.7, 0.86), lift(0.74, 0.86, 2.0, 1.35, 0.8),                     // the plateau of the golden tiles, and the step up to it
  lift(0.12, -2.45, 7.6, 2.2, 0.35), lift(0.12, -2.45, 4.6, 2.3, 0.8), lift(0.12, -2.45, 2.3, 2.2, 0.8), lift(0.3, -2.1, 1.9, 1.6, 0.8), // the snow mountain in three steps
  lift(-0.55, 1.95, 2.0, 2.4, 0.9), lift(-0.3, 2.3, 1.5, 3.4, 0.9), lift(-0.78, 2.45, 2.4, 1.5, 0.85), // red rocks
  lift(-0.1, -0.05, 2.6, 1.2, 0.4), lift(-0.2, 0.65, 2.2, 1.5, 0.75), lift(0.2, -0.5, 1.8, 1.0, 0.5), lift(-1.15, 0.6, 3.2, 1.6, 0.8), // the wood below
];
export const INNER = [
  lift(0.62, 0.25, 3.7, 1.0, 0.85),                                                         // the round place of the singing crystals
  lift(0.85, -1.9, 3.1, 1.9, 0.85), lift(0.55, -1.55, 1.7, 1.0, 0.8),                      // the seat of the legend, with a step
  lift(-0.55, 0.9, 1.7, 2.6, 0.9), lift(-0.3, 0.45, 1.3, 1.5, 0.85), lift(-0.1, 2.35, 2.0, 2.2, 0.85), lift(0.25, 2.9, 1.5, 3.0, 0.9), lift(-1.1, 2.0, 2.4, 1.2, 0.8), lift(0.1, -2.6, 1.6, 2.4, 0.9),
];
// waters. d: where, r: how far the shore is from the middle, high: how high the water stands over the ground level, deep: how deep it gets. The ground around is shaped to hold them
const pool = (la, lo, r, high, deep) => ({ d: at(la, lo), r: r * BIG, high, deep });
export const POOLS = { lake: pool(0.72, -1.0, 4.3, 0.1, 1.15), oasis: pool(-0.02, 2.42, 2.6, 0.1, 0.8), pool: pool(-0.35, -1.55, 3.0, 0.1, 0.95) };
export const shoreFar = (q, x, y, z, r) => { const c = q.d.x * x + q.d.y * y + q.d.z * z; return c < 0.7 ? 99 : sqrt(max(0, 2 - 2 * c)) * r - q.r + noise(x * 5 + 3, y * 5, z * 5) * 0.55; };
// a bowl, a flat shore a little above the water, and then softly over into the land as it is
const hold = (h, q, x, y, z, r) => { const e = shoreFar(q, x, y, z, r); if (e > 3.8) return h; const b = e < 0 ? q.high + 0.02 - q.deep * step(0, 1, -e / (q.r * 0.62)) : q.high + 0.02 + 0.3 * step(0, 1.3, e); return mix(b, h, step(0.7, 3.8, e)); };
const rise = (l, x, y, z, r) => { let h = 0; for (const q of l) { const c = q.d.x * x + q.d.y * y + q.d.z * z; if (c < 0.6) continue; const a = sqrt(max(0, 2 - 2 * c)) * r / q.r; if (a > 1.2) continue; const s = q.s * 0.9, k = 1 - step(s, 1.08, a + 0.09 * sin(x * 13 + y * 9) + 0.07 * sin(z * 15 + y * 11 + 1) + 0.03 * sin(x * 31 + z * 27)); h = q.h > 0 ? h + q.h * k : h + q.h * k; } return h; };
// firm places for whatever stands somewhere for good: the ground there is as level as a table. pit: a hollow in the middle, as wide as the ball
const pad = (la, lo, r, soft = 1, pit = 0) => ({ d: at(la, lo), r, soft, pit });
export const PADS = {
  out: [pad(0.52, 0.62, 3.35, 0.9), pad(0.02, 0.32, 1.7), pad(1.02, 0.3, 1.2), pad(1.12, -0.7, 1.3), pad(0.62, -2.45, 1.3), pad(0.42, -1.62, 1.2), pad(0.3, -1.5, 0.9), pad(0.12, -2.45, 1.25, 0.6), pad(-0.3, 2.3, 0.95, 0.5)],
  in: [pad(0.62, 0.25, 3.2), pad(0.85, -1.9, 2.1), pad(-0.95, 0.35, 2.0, 1.2, 0.62), pad(-1.1, 0.1, 0.8), pad(0.8, 0.42, 0.8), pad(-0.1, 1.95, 1.2), pad(0.3, -0.9, 1.2), pad(0.25, 2.9, 1.0, 0.5), pad(0.36, -2.28, 2.5)],
};
const level = (list, base, h, x, y, z, r) => { for (const q of list) { const c = q.d.x * x + q.d.y * y + q.d.z * z; if (c < 0.92) continue; const e = sqrt(max(0, 2 - 2 * c)) * r; if (e > q.r + q.soft) continue; if (q.h === undefined) { const a = V(q.d.y, q.d.z, q.d.x).cross(q.d).normalize(), b = a.clone().cross(q.d); let n = 0; for (let i = 0; i < 7; i++) { const w = i * 1.047, s = i ? (q.r * 0.45) / r : 0, u = q.d.clone().addScaledVector(a, cos(w) * s).addScaledVector(b, sin(w) * s).normalize(); n += base(u.x, u.y, u.z); } q.h = n / 7; } h = mix(h, q.h, 1 - step(q.r, q.r + q.soft, e)); if (q.pit && e < 1.5) h -= q.pit * (1 - step(0.45, 1.3, e)); } return h; };
// the way of the ball: a shallow run in the ground that leads it to the hole and on to its bowl. Nobody explains it, but one can feel it
export const RUNS = { out: [[0.02, 0.32], [-0.16, 0.12], [-0.38, -0.12], [-0.53, -0.42]], in: [[-0.86, -0.5], [-0.93, -0.2], [-0.95, 0.35]] };
const run = (l) => l.slice(1).map((q, i) => [at(...l[i]), at(...q)]), RO = run(RUNS.out), RI = run(RUNS.in);
export const runFar = (l, x, y, z, r) => { let best = 9; for (const [a, b] of l === 'in' ? RI : RO) { if (a.x * x + a.y * y + a.z * z < 0.8 && b.x * x + b.y * y + b.z * z < 0.8) continue; const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, k = clamp(((x - a.x) * X + (y - a.y) * Y + (z - a.z) * Z) / (X * X + Y * Y + Z * Z)), d = hypot(x - a.x - X * k, y - a.y - Y * k, z - a.z - Z * k) * r; if (d < best) best = d; } return best; };
const rut = (l, h, x, y, z, r) => { const d = runFar(l, x, y, z, r); return d > 2.4 ? h : h - 0.34 * (1 - step(0.5, 2.4, d)); };
const inHole = (x, y, z) => { let k = -9; for (const h of HOLES) { const c = x * h.d.x + y * h.d.y + z * h.d.z; if (c <= 0) continue; const w = sqrt(max(0, x * x + y * y + z * z - c * c)); k = max(k, h.r - w); } return k; };
const shell = (x, y, z, up, down, l) => { const d = max(l - (R + up), (IN - down) - l); return d; };
const outside = (u, v, w) => hold(hold(rise(OUT, u, v, w, R) + noise(u * 3.1, v * 3.1, w * 3.1) * 0.75 + noise(u * 8.5, v * 8.5, w * 8.5) * 0.2, POOLS.lake, u, v, w, R), POOLS.oasis, u, v, w, R), inside = (u, v, w) => hold(rise(INNER, u, v, w, IN) + noise(u * 3.4 + 9, v * 3.4, w * 3.4) * 0.65 + noise(u * 8 + 3, v * 8, w * 8) * 0.18, POOLS.pool, u, v, w, IN);
const cut = (d, x, y, z) => { const h = inHole(x, y, z); return h < -4 ? d : meet(d, h, 2.6); };
const planet = {
  at: V(0, 0, 0), reach: 27, cell: 0.36, wide: 0.9, stretch: 1.15,
  pull(x, y, z) { const l = hypot(x, y, z); return cut(max(l - R, IN - l), x, y, z); },
  far(x, y, z) {
    const l = hypot(x, y, z) || 1e-6, u = x / l, v = y / l, w = z / l; if (l > R + 11) return l - R - 8.4; /* far out: only roughly, but never less than the highest top. It was too low once, and one could stand on the air */ if (l < 5.5) return IN - 4.2 - l;
    const near = step(1.2, 3.2, -inHole(x, y, z)); if (l > MID) { const h = rut('out', level(PADS.out, outside, outside(u, v, w), u, v, w, R), u, v, w, R) * near; return cut((l - R - h) * 0.8, x, y, z); }
    const h = level(PADS.in, inside, rut('in', inside(u, v, w), u, v, w, IN), u, v, w, IN) * near; return cut((IN - h - l) * 0.8, x, y, z);
  },
};
const moon = { at: V(-31, 12, 10), reach: 6, cell: 0.26, wide: 0.5, stretch: 1.5, far(x, y, z) { const l = hypot(x, y, z) || 1e-6, u = x / l, v = y / l, w = z / l; let d = l - 3.3 - noise(u * 3, v * 3, w * 3) * 0.16; for (const [a, b, c, s] of [[0.6, 0.5, 0.6, 1.0], [-0.7, 0.2, 0.7, 0.8], [0.1, -0.9, 0.4, 1.1], [-0.2, 0.3, -0.95, 1.2]]) d = meet(d, s - hypot(x - a * 3.6, y - b * 3.6, z - c * 3.6), 0.5); return d * 0.85; } };

// ---------- WHAT LIES WHERE
export const S = {
  land: [0.98, 0.1], tiles: [0.52, 0.62], lake: [0.72, -1.0], snow: [0.12, -2.45], peak: [0.12, -2.45], ball: [-0.02, 0.2], wood: [-0.35, 0.15], desert: [-0.42, 2.25], h0: [0.2, 1.62], h1: [-0.72, -0.75], h2: [-0.42, 2.95],
};
export const IS = { tune: [0.62, 0.25], seat: [0.85, -1.9], pool: [-0.35, -1.55], socket: [-0.95, 0.35], h0: [0.2, 1.62], h1: [-0.72, -0.75], h2: [-0.42, 2.95], mid: [-0.15, 1.55] };
// ways: lines from place to place along the ground
const WAYS = [[[0.98, 0.1], [0.78, 0.5], [0.74, 0.86]], [[0.98, 0.1], [0.98, -0.55], [0.62, -0.55], [0.3, -0.25], [-0.02, 0.2]], [[0.74, 0.86], [0.55, 1.25], [0.42, 1.55]], [[0.62, -0.55], [0.35, -1.15], [0.3, -1.75], [0.3, -2.1]], [[-0.02, 0.2], [-0.35, -0.1], [-0.52, -0.45]], [[-0.02, 0.2], [0.02, 0.9], [0.1, 1.4]], [[0.02, 1.8], [-0.2, 2.05], [-0.42, 2.25], [-0.38, 2.65]]],
  INWAYS = [[[0.42, 1.5], [0.6, 0.95], [0.62, 0.55]], [[0.0, 1.75], [-0.2, 1.4], [-0.6, 1.3], [-0.95, 0.9], [-0.95, 0.35]], [[-0.95, 0.35], [-0.9, -0.3], [-0.8, -0.45]], [[0.62, 0.0], [0.5, -0.6], [0.35, -1.15], [0.55, -1.55]], [[-0.5, -0.95], [-0.05, -1.05], [0.35, -1.15]], [[-0.35, 2.7], [-0.15, 2.0], [0.0, 1.85]], [[0.35, -1.15], [0.36, -1.7], [0.36, -2.28]]];
const segs = l => l.flatMap(w => w.slice(1).map((q, i) => [at(...w[i]), at(...q)])), SO = segs(WAYS), SI = segs(INWAYS), T = V(), T2 = V();
const wayFar = (l, u, r) => { let best = 9; for (const [a, b] of l) { T.copy(b).sub(a); const k = clamp(T2.copy(u).sub(a).dot(T) / T.lengthSq()); const d = hypot(a.x + T.x * k - u.x, a.y + T.y * k - u.y, a.z + T.z * k - u.z) * r; if (d < best) best = d; } return best; };
export const nearWay = (p, inside) => wayFar(inside ? SI : SO, p.clone().normalize(), inside ? IN : R);
export const isIn = p => p.length() < MID;
const away = (u, q, r = R) => u.distanceTo(at(...q)) * r;
export const landOf = u => ({ dry: 1 - step(5.6, 8.4, away(u, S.desert)), snow: 1 - step(6.2, 8.6, away(u, S.snow)) });
const U = V();
planet.paint = (p, n, up) => { const l = p.length(); U.copy(p).multiplyScalar(1 / l); const inside = 1 - step(MID - 1.3, MID + 1.3, l), z = landOf(U), w = inside > 0.5 ? wayFar(SI, U, IN) : wayFar(SO, U, R), plaza = inside > 0.5 ? min(away(U, IS.tune, IN) - 2.5, away(U, IS.seat, IN) - 1.9, away(U, IS.socket, IN) - 1.5) : min(away(U, S.tiles) - 2.7, away(U, S.land) - 1.7); const f = min(w, max(0, plaza + 0.8)); const shore = inside > 0.5 ? 9 : min(shoreFar(POOLS.lake, U.x, U.y, U.z, R), shoreFar(POOLS.oasis, U.x, U.y, U.z, R)); return [clamp(1.0 - f * 0.62) * step(0.3, 1.2, shore), max(z.dry, 1 - step(0.6, 1.5, shore)), z.snow, inside]; };
moon.paint = () => [0, 1, 0.0, 0];
export const BODIES = [planet, home, moon];
export { planet, home, moon };
export const hum = { name: 'Hollow world' };
