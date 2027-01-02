// THE FIRST REALM: a planet with a second world on the inside of its crust, the grove as a little world of its own, and a hidden moon.
// Outside: blossom steps with the golden tiles, a lake, a mountain of snow, red mesas. Inside: a land of dusk around a sun that sleeps. Both are made of terraces (js/world/terrace.js)
import { home } from './grove.js';
import { V, meet, noise, step, clamp, mix } from '../world/field.js';
import { Terrace } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { meadow, shade } from '../world/meadow.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt } = Math, DEG = 180 / PI;
export const at = (la, lo, r = 1) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r);
// everything lies at angles. K: how much larger the world is than in its first version
export const R = 38, IN = 31, MID = 34.5, HALF = 3.5, K = R / 17, ONE = 1.5;
// ---------- THE SHAPE
export const HOLES = [[0.2, 1.62], [-0.72, -0.75], [-0.42, 2.95]].map(q => ({ d: at(...q), r: 5.6 }));
// O: the land outside, I: the one inside. They are told in metres from the pole and degrees around it; q turns [latitude, longitude] into that
export const O = new Terrace(R), I = new Terrace(IN, -1), qo = (la, lo) => [(PI / 2 - la) * R, lo * DEG], qi = (la, lo) => [(PI / 2 - la) * IN, lo * DEG];
const big = (k, l) => l.map(([a, r]) => [a, r * k]);
// ---- the blossom steps, with the golden tiles on top
const step1 = O.land(qo(0.72, 0.9), 2 * ONE, big(1.6, [[0, 3.4], [60, 3.6], [120, 3.1], [180, 2.8], [240, 3.2], [300, 3.5]]), { name: 'step' }), tiles = O.land(qo(0.5, 0.6), 4 * ONE, big(1.55, [[0, 5.2], [45, 5], [90, 5.3], [135, 5], [180, 5], [225, 5.3], [270, 5.6], [315, 5.4]]), { name: 'tiles' });
O.ramp(step1, [qo(0.76, 0.84), qo(0.88, 0.6), qo(0.93, 0.42)], 0, 2); O.ramp(tiles, [qo(0.5, 0.76), qo(0.5, 1.02), qo(0.42, 1.2), qo(0.3, 1.16)], 0, 2.1);
// ---- the mountain of snow: a broad foot, two steps, and a peak on walls of smooth rock
const snow1 = O.land(qo(0.12, -2.45), 2 * ONE, big(1.62, [[0, 9.6], [40, 9], [80, 9.8], [120, 9], [160, 8.8], [200, 9.6], [240, 9.2], [280, 10], [320, 9]]), { name: 'snow1' }), snow2 = O.land(qo(0.1, -2.47), 4 * ONE, big(1.62, [[0, 6.6], [50, 6], [100, 6.4], [150, 6.2], [200, 6.6], [250, 5.8], [300, 6.4]]), { name: 'snow2' });
O.land(qo(0.09, -2.5), 12 * ONE, big(1.75, [[0, 3.3], [60, 3.1], [120, 3.4], [180, 3], [240, 3.3], [300, 3.1]]), { name: 'peak', under: 0.05 }); O.land(qo(0.235, -2.34), 6 * ONE, 2.2, { wild: 0.1 });
O.ramp(snow1, [qo(0.25, -2.2), qo(0.32, -1.98), qo(0.33, -1.82)], 0, 2.1); O.ramp(snow2, [qo(-0.04, -2.36), qo(-0.17, -2.24), qo(-0.26, -2.08)], 2 * ONE, 1.9);
// ---- the red mesas: all four are too high to jump, but one can leap from one to the next
export const MESAS = [[qo(-0.56, 1.95), 7, 4.6], [qo(-0.35, 2.06), 8, 3.4], [qo(-0.25, 2.3), 9, 4], [qo(-0.42, 2.5), 8, 3.2]].map(([q, h, r]) => { O.land(q, h * ONE, r, { wild: 0.12, name: 'mesa' }); return { q, h: h * ONE, r }; });
O.land(qo(-0.66, 1.74), ONE, 2.8, { wild: 0.14 }); O.land(qo(-0.62, 2.44), 2 * ONE, 3.2, { wild: 0.14 }); O.land(qo(-1.02, 2.3), ONE, 5, { wild: 0.16 }); O.land(qo(-0.98, 2.36), 2 * ONE, 2.8, { wild: 0.14 });
// ---- the wood below: a low terrace, and a lookout
O.land(qo(-0.24, 0.74), ONE, 5.4, { wild: 0.14 }); O.land(qo(-0.22, 0.8), 2 * ONE, 3, { wild: 0.14 }); O.land(qo(-1.15, 0.6), ONE, big(1.6, [[0, 5], [60, 4.4], [120, 5.2], [180, 4.6], [240, 5], [300, 4.4]]), { name: 'low' }); O.land(qo(-1.2, 0.75), 4 * ONE, 4, { wild: 0.12, name: 'lookout' }); O.land(qo(-1.1, 0.5), 2 * ONE, 2.2, { wild: 0.12 });
// ---- small rises in the open meadows, so that every side of the ball has something to climb
for (const [la, lo, h, r] of [[-1.01, -2.92, 1, 8], [-0.98, -2.98, 2, 4.8], [1.18, 2.69, 1, 7], [1.2, 2.8, 2, 3.8], [0.24, 3.05, 1, 5.8], [0.28, 3.1, 2, 3], [1.0, -2.26, 1, 5.6], [0.97, -2.34, 2, 3], [0.6, 0.02, 1, 4.6], [0.57, 0.06, 2, 2.4], [-0.81, 1.33, 1, 4.6], [-0.48, -2.79, 1, 4.8], [-0.44, -2.72, 2, 2.6], [0.94, 1.6, 1, 4.6], [-0.76, -1.8, 1, 4.6], [0.5, 2.1, 1, 5], [0.53, 2.16, 2, 2.8], [0.05, -0.7, 1, 4.4], [-0.3, -1.45, 1, 5], [-0.27, -1.5, 2, 2.6], [1.25, 1.2, 1, 4.6]]) O.land(qo(la, lo), h * ONE, r, { wild: 0.12, name: 'rise' });
export const ISLET = qo(0.74, -0.98); O.land(ISLET, 1.2, 2.8, { wild: 0.1, name: 'islet' });
// ---- inside: the round place of the singing crystals, the seat on its smooth walls, and what stands around
const tune = I.land(qi(0.64, 0.27), ONE, big(1.6, [[0, 4.4], [45, 4.6], [90, 4.8], [135, 5.2], [180, 5.4], [225, 4.8], [270, 4.6], [315, 4.6]]), { name: 'tune' }); I.land(qi(0.8, -1.86), 2 * ONE, big(1.7, [[0, 5.6], [45, 5.2], [90, 5], [135, 4.6], [180, 4.8], [225, 5], [270, 5.2], [315, 5.6]]), { name: 'seat1' });
I.land(qi(0.85, -1.9), 8 * ONE, big(1.55, [[0, 3.7], [60, 3.6], [120, 3.8], [180, 3.6], [240, 3.7], [300, 3.8]]), { name: 'seat', under: 0.07 });
I.ramp(tune, [qi(0.64, 0.48), qi(0.62, 0.78), qi(0.6, 0.98)], 0, 2); I.ramp(tune, [qi(0.5, 0.2), qi(0.36, 0.16), qi(0.28, 0.14)], 0, 1.8);
for (const [la, lo, h, r] of [[-0.55, 0.92, 2, 3.8], [-0.35, 0.74, 1, 3], [-0.1, 2.42, 1, 4], [-1.12, 2, 1, 5], [-1.08, 2.1, 2, 2.8], [-0.72, -1.95, 1, 4.4], [-0.1, -0.3, 1, 4.4], [-0.06, -0.24, 2, 2.4], [0.95, 1.6, 1, 4.6], [0.5, 2.0, 1, 4.2]]) I.land(qi(la, lo), h * ONE, r, { wild: 0.14, name: 'in' });
// the staircase of slabs up to the nook
I.land(qi(0.25, 2.9), 6 * ONE, 3.4, { wild: 0.1, name: 'high' }); I.land(qi(0.1, 2.76), 4 * ONE, 2.4, { wild: 0.1 }); I.land(qi(0.05, 2.56), 2 * ONE, 2.2, { wild: 0.1 });
// a ring of rock without a door: the locked garden. And a pillar in the dark pool, where half a bridge ends
export const COURT = [0.06, -2.66]; for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) { const d = I.near(I.frame(...qi(...COURT)), Math.cos(a / DEG) * 5.6, Math.sin(a / DEG) * 5.6); I.land([Math.acos(d.y) * IN, Math.atan2(d.x, d.z) * DEG], (7 + (a % 2 ? 0.7 : 0)) * ONE, 2.7, { wild: 0.14, name: 'court', under: 0.07 }); }
export const PIER = [-0.35, -1.5]; I.land(qi(...PIER), 8 * ONE, 2.5, { wild: 0.08, name: 'pier', under: 0.05 });
// waters. d: where, r: how far the shore is from the middle, high: how high the water stands over the ground level, deep: how deep it gets
const pool = (la, lo, r, high, deep) => ({ d: at(la, lo), r, high, deep });
export const POOLS = { lake: pool(0.74, -1.0, 11, -0.35, 1.9), oasis: pool(-0.02, 2.62, 5, -0.32, 1.1), pool: pool(-0.35, -1.5, 8.4, -0.35, 1.5) };
export const shoreFar = (q, x, y, z, r) => { const c = q.d.x * x + q.d.y * y + q.d.z * z; return c < 0.6 ? 99 : sqrt(max(0, 2 - 2 * c)) * r - q.r + noise(x * 5 + 3, y * 5, z * 5) * 0.55; };
// a bowl with a soft beach
const hold = (h, q, x, y, z, r) => { const e = shoreFar(q, x, y, z, r); if (e > 3) return h; return mix(q.high - q.deep, h, step(-3.4, 1.7, e)); };
// the way of the ball: a shallow run in the ground that leads it to the hole and on to its bowl. Nobody explains it, but one can feel it
export const RUNS = { out: [[0.02, 0.32], [-0.16, 0.12], [-0.38, -0.12], [-0.53, -0.42]], in: [[-0.86, -0.5], [-0.93, -0.2], [-0.95, 0.35]] };
const run = (l) => l.slice(1).map((q, i) => [at(...l[i]), at(...q)]), RO = run(RUNS.out), RI = run(RUNS.in);
export const runFar = (l, x, y, z, r) => { let best = 9; for (const [a, b] of l === 'in' ? RI : RO) { if (a.x * x + a.y * y + a.z * z < 0.8 && b.x * x + b.y * y + b.z * z < 0.8) continue; const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, k = clamp(((x - a.x) * X + (y - a.y) * Y + (z - a.z) * Z) / (X * X + Y * Y + Z * Z)), d = hypot(x - a.x - X * k, y - a.y - Y * k, z - a.z - Z * k) * r; if (d < best) best = d; } return best; };
const rut = (l, h, x, y, z, r) => { const d = runFar(l, x, y, z, r); return d > 2.6 ? h : h - 0.36 * (1 - step(0.6, 2.6, d)); }, CUP = at(-0.95, 0.35);
const inHole = (x, y, z) => { let k = -9; for (const h of HOLES) { const c = x * h.d.x + y * h.d.y + z * h.d.z; if (c <= 0) continue; const w = sqrt(max(0, x * x + y * y + z * z - c * c)); k = max(k, h.r - w); } return k; };
// the open land between it all is nearly level
export const outside = (u, v, w) => hold(hold(rut('out', 0.17 * noise(u * 5.5, v * 5.5, w * 5.5) + 0.05 * noise(u * 14, v * 14, w * 14), u, v, w, R), POOLS.lake, u, v, w, R), POOLS.oasis, u, v, w, R), inside = (u, v, w) => { const e = (u - CUP.x) ** 2 + (v - CUP.y) ** 2 + (w - CUP.z) ** 2; return hold(rut('in', 0.16 * noise(u * 5 + 9, v * 5, w * 5) + 0.05 * noise(u * 12 + 3, v * 12, w * 12), u, v, w, IN), POOLS.pool, u, v, w, IN) - (e < 0.01 ? 0.62 * (1 - step(0.45, 1.3, sqrt(e) * IN)) : 0); };
const cut = (d, x, y, z) => { const h = inHole(x, y, z); return h < -4.6 ? d : meet(d, h, 3); };
const planet = {
  at: V(0, 0, 0), reach: 62, cell: 0.56, ball: R - 2.2, wide: 0.9, stretch: 1.5,
  pull(x, y, z) { const l = hypot(x, y, z); return cut(max(l - R, IN - l), x, y, z); },
  far(x, y, z) {
    const l = hypot(x, y, z) || 1e-6, u = x / l, v = y / l, w = z / l; if (l > R + 22) return l - R - 18.6; if (l < IN - 15) return IN - 12.4 - l;
    const near = step(1.0, 3, -inHole(x, y, z)); return cut(l > MID ? O.far(u, v, w, l, outside(u, v, w) * near) : I.far(u, v, w, l, inside(u, v, w) * near), x, y, z);
  },
};
const moon = { at: V(-31, 12, 10).multiplyScalar(K), reach: 6.6, cell: 0.28, wide: 0.5, stretch: 1.5, far(x, y, z) { const l = hypot(x, y, z) || 1e-6, u = x / l, v = y / l, w = z / l; let d = l - 3.9 - noise(u * 3, v * 3, w * 3) * 0.16; for (const [a, b, c, s] of [[0.6, 0.5, 0.6, 1.0], [-0.7, 0.2, 0.7, 0.8], [0.1, -0.9, 0.4, 1.1], [-0.2, 0.3, -0.95, 1.2]]) d = meet(d, s - hypot(x - a * 4.2, y - b * 4.2, z - c * 4.2), 0.5); return d * 0.85; } };

// ---------- WHAT LIES WHERE
export const S = {
  land: [0.98, 0.1], tiles: [0.52, 0.62], lake: [0.72, -1.0], snow: [0.12, -2.45], peak: [0.12, -2.45], ball: [-0.02, 0.2], wood: [-0.35, 0.15], desert: [-0.42, 2.25], h0: [0.2, 1.62], h1: [-0.72, -0.75], h2: [-0.42, 2.95],
};
export const IS = { tune: [0.62, 0.25], seat: [0.85, -1.9], pool: [-0.35, -1.55], socket: [-0.95, 0.35], h0: [0.2, 1.62], h1: [-0.72, -0.75], h2: [-0.42, 2.95], mid: [-0.15, 1.55] };
// ways: lines from place to place along the ground
export const WAYS = [[[0.98, 0.1], [0.94, 0.4], [0.88, 0.6], [0.74, 0.86]], [[0.98, 0.1], [0.98, -0.45], [0.62, -0.55], [0.3, -0.25], [-0.02, 0.2]], [[0.98, 0.1], [0.97, 0.8], [0.8, 1.2], [0.46, 1.2], [0.42, 1.5]], [[0.42, 1.5], [0.3, 1.3], [0.3, 1.16], [0.42, 1.2], [0.5, 1.02], [0.5, 0.75]], [[0.62, -0.55], [0.38, -1.15], [0.32, -1.75], [0.3, -1.98], [0.25, -2.2]], [[-0.02, 0.2], [-0.35, -0.1], [-0.52, -0.45]], [[-0.02, 0.2], [0.02, 0.9], [0.1, 1.4]], [[0.02, 1.8], [-0.24, 2.0], [-0.4, 2.16], [-0.66, 2.24], [-0.73, 2.5], [-0.62, 2.7], [-0.46, 2.76]], [[-0.02, 0.2], [-0.4, 0.42], [-0.8, 0.2], [-1.0, 0.24]]],
  INWAYS = [[[0.42, 1.5], [0.58, 1.1], [0.62, 0.78], [0.64, 0.45]], [[0.0, 1.75], [-0.2, 1.4], [-0.6, 1.3], [-0.95, 0.9], [-0.95, 0.35]], [[-0.95, 0.35], [-0.9, -0.3], [-0.8, -0.45]], [[0.36, 0.9], [0.3, 0.2], [0.46, -0.5], [0.46, -0.96], [0.42, -1.2], [0.46, -1.45]], [[0.58, 1.1], [0.36, 0.9]], [[-0.62, -1.05], [-0.4, -0.95], [-0.05, -1.0], [0.3, -1.2]], [[-0.35, 2.7], [-0.32, 2.2], [-0.14, 1.95], [0.0, 1.85]], [[0.3, -1.2], [0.18, -1.56], [0.26, -2.0], [0.2, -2.3]]];
const segs = l => l.flatMap(w => w.slice(1).flatMap((q, i) => { const a = at(...w[i]), b = at(...q), n = Math.max(1, Math.ceil(a.angleTo(b) / 0.12)), p = k => a.clone().lerp(b, k / n).normalize(); return Array.from({ length: n }, (_, k) => [p(k), p(k + 1)]); })), SO = segs(WAYS), SI = segs(INWAYS), T = V(), T2 = V();
const wayFar = (l, u, r) => { let best = 99; for (const [a, b] of l) { if (a.dot(u) < 0.8 && b.dot(u) < 0.8) continue; T.copy(b).sub(a); const k = clamp(T2.copy(u).sub(a).dot(T) / T.lengthSq()); const d = hypot(a.x + T.x * k - u.x, a.y + T.y * k - u.y, a.z + T.z * k - u.z) * r; if (d < best) best = d; } return best; };
export const nearWay = (p, inside) => wayFar(inside ? SI : SO, p.clone().normalize(), inside ? IN : R);
export const isIn = p => p.length() < MID;
const away = (u, q, r = R) => u.distanceTo(at(...q)) * r;
export const landOf = u => ({ dry: 1 - step(18, 23, away(u, S.desert)), snow: 1 - step(20.5, 25, away(u, S.snow)) });
const U = V();
planet.paint = (p, n, up) => { const l = p.length(); U.copy(p).multiplyScalar(1 / l); const inside = 1 - step(MID - 1.3, MID + 1.3, l), z = landOf(U), w = inside > 0.5 ? wayFar(SI, U, IN) : wayFar(SO, U, R), plaza = inside > 0.5 ? min(away(U, IS.tune, IN) - 4.4, away(U, IS.seat, IN) - 1.9, away(U, IS.socket, IN) - 1.5) : min(away(U, S.tiles) - 4, away(U, S.land) - 1.7); const f = min(w, max(0, plaza + 0.8)) * 0.78, top = inside > 0.5 ? 0 : O.height(U.x, U.y, U.z, 0), wet = top > 0.5 ? 9 : 0; const shore = inside > 0.5 ? 9 : wet + min(shoreFar(POOLS.lake, U.x, U.y, U.z, R), shoreFar(POOLS.oasis, U.x, U.y, U.z, R)); return [clamp(1.05 - f * 0.62) * step(-0.2, 0.7, shore), max(z.dry, 1 - step(0.4, 1.7, shore)), z.snow > 0.02 ? z.snow : -0.8 * (1 - step(8.5, 12, away(U, S.tiles) + noise(U.x * 6, U.y * 6, U.z * 6))), inside]; };
moon.paint = () => [0, 0, 1, 0];
// how it is drawn
const LOOK = {}, paint_ = () => LOOK.m ??= meadow({ earth: true, sand1: '#ffd9a0', sand2: '#f2ac72' }), tone = p => { U.copy(p).normalize(); if (p.length() < MID) return [0, 0, 1, 0]; const z = landOf(U); return [z.snow, z.dry, 0, 0]; };
planet.look = () => { const m = paint_(); return { ground: m.ground, dress: g => shade(g, planet.far), skin: () => [[skins(O, planet.far, { base: outside, tone }), skins(I, planet.far, { base: inside, tone })], m.skin] }; };
moon.look = () => { const m = paint_(); return { ground: m.ground, dress: g => shade(g, moon.far) }; };
export const BODIES = [planet, home, moon];
export { planet, home, moon };
export const hum = { name: 'Hollow world' };
void abs;
