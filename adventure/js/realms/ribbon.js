// THE SECOND REALM: AN ENDLESS RIBBON. It is turned over once before its end meets its beginning, so it has only one side and only one edge.
// Whoever goes round once stands below the place where they began; after twice round they are back. Four seasons lie along the way, one after the other.
// Every spot is told by two numbers. t: how far along, 0 to 4 (0 spring, 1 summer, 2 autumn, 3 winter; t and t + 2 lie back to back). u: metres to the side
import * as THREE from 'three';
import { V, meet, noise, step, clamp, mix, mesh } from '../world/field.js';
import { Steps } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { shade } from '../world/meadow.js';
const { sin, cos, PI, hypot, abs, min, max, floor, sqrt, atan2, round } = Math, TAU = 2 * PI;
export const AT = V(3000, 0, 0), THICK = 2.6, HEART = 5.2, KU = 1.5; // KU: a step to the side is that many metres. Places are told in the same numbers as when the ribbon was smaller
// ---------- THE LINE IN THE MIDDLE, and how the ribbon lies around it. Worked out once, then looked up
const N = 2880, C_ = new Float64Array((N + 1) * 13), [cx, tx, nx, bx, sx] = [0, 3, 6, 9, 12];
const line = (a, o) => { const r = 1.6 * (41 + 5 * sin(2 * a + 0.9) + 2 * sin(3 * a)), y = 1.6 * (11 * sin(2 * a) + 3.5 * sin(a + 1)); return o.set(sin(a) * r, y, cos(a) * r); };
{ const p = V(), q = V(), t = V(), n = V(), b = V(), Y = V(0, 1, 0); let s = 0; for (let i = 0; i <= N; i++) { const a = i / N * TAU, w = a / 2 + 0.42 * sin(a) - 0.12 * sin(2 * a); line(a, p); line(a + 1e-4, q); line(a - 1e-4, t); t.subVectors(q, t).normalize(); n.copy(Y).addScaledVector(t, -t.y).normalize(); b.crossVectors(t, n); const c = cos(w), d = sin(w); q.copy(n).multiplyScalar(c).addScaledVector(b, d); n.crossVectors(t, q); if (i) s += hypot(p.x - C_[(i - 1) * 13], p.y - C_[(i - 1) * 13 + 1], p.z - C_[(i - 1) * 13 + 2]); C_.set([p.x, p.y, p.z, t.x, t.y, t.z, q.x, q.y, q.z, n.x, n.y, n.z, s], i * 13); } }
export const LONG = C_[N * 13 + sx];
const F = new Float64Array(13); // the frame at a: middle, along, up, side, length so far
const frame = a => { const x = a / TAU * N, i = min(N - 1, floor(x)), k = x - i, o = i * 13; for (let j = 0; j < 13; j++) F[j] = C_[o + j] + (C_[o + 13 + j] - C_[o + j]) * k; return F; };
// from metres back to the angle
const A_ = new Float64Array(1441); { let i = 0; for (let j = 0; j <= 1440; j++) { const s = j / 1440 * LONG; while (i < N - 1 && C_[(i + 1) * 13 + sx] < s) i++; const s0 = C_[i * 13 + sx], s1 = C_[(i + 1) * 13 + sx]; A_[j] = (i + clamp((s - s0) / (s1 - s0))) / N * TAU; } }
const angle = s => { const x = clamp(s / LONG) * 1440, i = min(1439, floor(x)); return A_[i] + (A_[i + 1] - A_[i]) * (x - i); };
// how far the one edge is from the middle. a runs to 4 PI, as the edge goes round twice
export const wide = a => 8.3 + 0.75 * sin(a * 1.5) + 0.45 * sin(a * 3.5 + 1);
const W_ = a => wide(a) * KU; // in metres
// a point in the world -> L: a the angle, v to the side, h above the middle (below 0: on the other face)
const L = { a: 0, v: 0, h: 0, s: 0 };
const locate = (x, y, z) => { let a = atan2(x, z); if (a < 0) a += TAU; for (let i = 0; i < 5; i++) { frame(a); const d = ((x - F[0]) * F[3] + (y - F[1]) * F[4] + (z - F[2]) * F[5]); if (abs(d) < 0.002) break; a += clamp(d / 70, -0.25, 0.25); if (a < 0) a += TAU; else if (a >= TAU) a -= TAU; } frame(a); const X = x - F[0], Y = y - F[1], Z = z - F[2]; L.a = a; L.s = F[sx]; L.h = X * F[6] + Y * F[7] + Z * F[8]; L.v = X * F[9] + Y * F[10] + Z * F[11]; return L; };
// metres along both faces for a t, and back
export const metres = t => { t = ((t % 4) + 4) % 4; const two = t >= 2, a = (two ? t - 2 : t) * PI, x = a / TAU * N, i = min(N - 1, floor(x)); return mix(C_[i * 13 + sx], C_[(i + 1) * 13 + sx], x - i) + (two ? LONG : 0); };
// and from metres along both faces to t
export const metresBack = m => { const all = 2 * LONG; m = ((m % all) + all) % all; const two = m >= LONG; return angle(two ? m - LONG : m) / PI + (two ? 2 : 0); };
const along = (m, m0) => { let d = m - m0; const all = 2 * LONG; d -= all * round(d / all); return d; };
// { p, up, ahead } for a place told by t and u. high: how far above the calm ground
export const place = (t, u = 0, high = 0) => { t = ((t % 4) + 4) % 4; const s = t >= 2 ? -1 : 1; frame((s < 0 ? t - 2 : t) * PI); return { p: V(F[0], F[1], F[2]).addScaledVector(V(F[9], F[10], F[11]), u * KU * s).addScaledVector(V(F[6], F[7], F[8]), s * (THICK + high)).add(AT), up: V(F[6], F[7], F[8]).multiplyScalar(s), ahead: V(F[3], F[4], F[5]) }; };
export const spot = (t, u = 0, high = 7) => place(t, u, high).p;
// which spot a point of the world is over: { t, u, h }
export const whereIs = p => { const l = locate(p.x - AT.x, p.y - AT.y, p.z - AT.z), s = l.h < 0 ? -1 : 1; return { t: l.a / PI + (s < 0 ? 2 : 0), u: l.v * s / KU, h: abs(l.h) - THICK }; };

// ---------- WHAT LIES WHERE
export const HOLES = [[0.58, 1], [1.17, -1.5], [1.86, 0.5]].map(([t, u]) => ({ t, u, r: 4.6, s: metres(t) }));
export const S = { land: [0.1, 0], home: [0.045, -4.2], plates: [0.4, -2.6], hill: [0.8, 4.9], leap: [0.93, -4.6], first: [1.0, 1.2], pond: [1.36, 3.4], canon: [1.6, -0.6], high: [1.775, -4.6], note: [2.1, 1.2], maze: [2.77, 0], turn: [1.955, 0.6], l0: [3.21, -2.4], l1: [3.322, 3.6], l2: [3.228, 4.4], l3: [3.295, -5.0], bud: [3.385, -3.4], second: [2.975, 0.8], leap2: [3.07, 4.8], stage: [3.5, 0], stone: [3.7, -6.2], up: [3.775, -0.6], peak: [3.727, 4.7] };
// the way: it never ends. And small ways that leave it
const wave_ = t => 2.6 * sin(t * PI * 1.5) + 1.1 * sin(t * PI * 2.5 + 1), ROUND = HOLES.flatMap(h => [[h.t, h.u], [h.t + 2, -h.u]]).map(([t, u]) => { const s = wave_(t) < u ? -1 : 1, to = u + s * 4.4; return [t, abs(to) < 6.2 ? to : u - s * 4.4]; });
// it goes round every hole, and never over one
export const wayAt = t => { t = ((t % 4) + 4) % 4; let u = wave_(t); for (const [t0, to] of ROUND) { const d = (t - t0) * LONG / 2 / 8.4; if (abs(d) < 3) u = mix(u, to, Math.exp(-d * d)); } return u; };
// ---------- TERRACES (js/world/terrace.js), told in metres along both faces and metres to the side
const ONE = 1.5, q_ = (t, u) => [metres(t), u * KU], at = (q, r) => ({ m: metres(q[0]), u: q[1] * KU, r }); export const T = new Steps((x, y, h, o) => { x = ((x % (2 * LONG)) + 2 * LONG) % (2 * LONG); const two = x >= LONG, s = two ? -1 : 1; frame(angle(two ? x - LONG : x)); return o.set(F[0] + F[9] * y * s + F[6] * s * (THICK + h), F[1] + F[10] * y * s + F[7] * s * (THICK + h), F[2] + F[11] * y * s + F[8] * s * (THICK + h)); }, { long: 2 * LONG });
const oval = (a_, b_, w = 0.06, a = a_ * KU, b = b_ * KU) => Array.from({ length: 10 }, (_, i) => { const e = i * PI / 5, r = 1 / hypot(cos(e) / a, sin(e) / b); return [i * 36, r * (1 + w * sin(i * 2.7 + a * 3))]; });
export const HIGH = 6 * ONE, FALLS = [1.245, 5.3], NEST = [2.52, 4.7], HIVE = [2.36, -5.3], HIVE2 = [2.392, -5.5], ICY = [3.295, -5.0], COURT = [2.94, -4.9];
{ // spring: garden steps, and the table with the nine and seven stones, too high for any jump
  T.land(q_(0.4, -2.9), HIGH, oval(4.3, 3.5, 0.04), { name: 'plates' }); T.land(q_(0.235, -4.6), ONE, oval(3.4, 2.4)); T.land(q_(0.31, -5.6), 2 * ONE, oval(2.6, 1.9)); const h1 = T.land(q_(0.79, 4.5), 2 * ONE, oval(5.4, 3.2), { name: 'hill' }); T.land(q_(0.8, 4.9), 4 * ONE, oval(3, 2.1)); T.ramp(h1, [q_(0.775, 3.7), q_(0.745, 3.1), q_(0.69, 2.1)], 0, 1.9); T.land(q_(0.69, -4.9), ONE, oval(4, 2.3)); T.land(q_(0.7, -5.4), 2 * ONE, oval(2.2, 1.5));
  // summer: a garden in the sun, and a rock with a waterfall
  T.land(q_(1.1, 5), 2 * ONE, oval(3.6, 2.4)); const h2 = T.land(q_(1.765, -4.2), 2 * ONE, oval(6, 3.4), { name: 'high' }); T.land(q_(1.775, -4.6), 4 * ONE, oval(3.4, 2.3)); T.ramp(h2, [q_(1.745, -3.2), q_(1.71, -1.3), q_(1.688, -0.2)], 0, 1.9); T.land(q_(1.44, -5.2), 2 * ONE, oval(3.4, 2)); T.land(q_(...FALLS), 8 * ONE, oval(2.6, 2.1, 0.05), { name: 'falls', under: 0.06 });
  // autumn: the nest of the lost note stands on a tower, and behind it a second one, far higher
  T.land(q_(2.3, 5.2), ONE, oval(3.4, 2)); T.land(q_(...HIVE), HIGH, oval(2.3, 1.8), { name: 'hive', under: 0.06 }); T.land(q_(...HIVE2), 12 * ONE, oval(1.7, 1.45, 0.05), { name: 'hive2', under: 0.04 }); T.land(q_(...NEST), 7 * ONE, oval(2.3, 1.9, 0.05), { name: 'nest', under: 0.07 }); T.land(q_(2.655, 5.1), ONE, oval(3.4, 2.1)); T.land(q_(2.2, 4.9), 2 * ONE, oval(2, 1.5));
  // winter: the stage is a step of its own, with a ramp on either side; behind it the peak
  const st = T.land(q_(3.5, 0), ONE, oval(8.6, 7), { name: 'stage' }); T.ramp(st, [q_(3.46, wayAt(3.46)), q_(3.43, wayAt(3.43)), q_(3.392, wayAt(3.392))], 0, 2.2); T.ramp(st, [q_(3.54, wayAt(3.54)), q_(3.57, wayAt(3.57)), q_(3.608, wayAt(3.608))], 0, 2.2);
  const p1 = T.land(q_(3.715, 4), 2 * ONE, oval(6, 3.6), { name: 'peak1' }); T.land(q_(3.722, 4.4), 4 * ONE, oval(4, 2.7)); T.land(q_(3.727, 4.7), 6 * ONE, oval(2.1, 1.7)); T.ramp(p1, [q_(3.69, 2.8), q_(3.655, 1.2), q_(3.63, 0.1)], 0, 1.9); T.land(q_(3.94, 4.7), ONE, oval(4.2, 2.4)); T.land(q_(...ICY), HIGH, oval(2.2, 1.9, 0.05), { name: 'icy', under: 0.05 });
  // a ring of rock without a door, right behind the maze
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; T.land([metres(COURT[0]) + cos(a) * 4.7, COURT[1] * KU + sin(a) * 4.1], (6 + (i % 2) * 0.6) * ONE, 2.2, { wild: 0.1, name: 'court', under: 0.06 }); } }
// spring mushrooms: a quick way up beside the three high places, one for each season that has one
export const CAPS = [[metres(0.8) + 11.4, 3.6, '#ff7f9f', '#ffd0dc'], [metres(1.775) + 11, -4.4, '#ffa64f', '#ffe2b4'], [metres(3.727) + 11, 4.4, '#8f7fff', '#dcd4ff']];
export const POND = { ...at(S.pond, 5.6), high: -0.3, deep: 1.3 };
const SIDE = [[S.home, [0.09, 1]], [[3.36, 0.2], S.bud], [[0.345, 2], [0.358, -2.6]], [[0.688, 0.2], [0.745, 3.1]], [[0.745, 3.1], [0.8, 4.6]], [[0.9, -2], S.leap], [[1.55, 1], S.canon], [[1.68, 0.6], [1.71, -1.3]], [[1.71, -1.3], [1.77, -4.2]], [[2.5, 0], [2.487, 3.6]], [[3.05, 3], S.leap2], [[3.7, -3.6], S.stone], [[3.77, -2.8], S.up], [[3.62, -1.6], [3.655, 1.2]], [[3.655, 1.2], [3.71, 3.8]]].map(([a, b]) => ({ a: { m: metres(a[0]), u: a[1] * KU }, b: { m: metres(b[0]), u: b[1] * KU } }));
// THE MAZE OF LEAVES: walls across and along, in metres from its middle. One can see over them from the top, but not from below
const Zm = metres(S.maze[0]); export const MAZE = { m: Zm, long: 23.2, walls: [ // [x0, u0, x1, u1]
  [-13, -7, -13, -1.6], [-13, 1.6, -13, 7], [13, -7, 13, -2.2], [13, 1.0, 13, 7],
  [-9, -4.4, -9, 4.0], [-9, 4.0, -4.5, 4.0], [-9, -4.4, -5.5, -4.4], [-4.5, 0.6, -4.5, 4.0], [-5.2, -1.2, -1, -1.2], [-1, -1.2, -1, -6.4], [-0.8, 2.4, -0.8, 6.8], [-0.8, 2.4, 3.6, 2.4], [2.6, -3.6, 2.6, -0.6], [2.6, -0.6, 6.4, -0.6], [2.6, -3.6, 8.8, -3.6], [6.4, -0.6, 6.4, 4.4], [9.6, -3.4, 9.6, 3.0], [6.4, 4.4, 9.6, 4.4], [5.2, -6.6, 5.2, -5.4]].map(([a, b, c, d]) => [a * 1.6, b, c * 1.6, d]) };
{ // walls that meet become one
  const W = MAZE.walls.map(w => [[w[0], w[1]], [w[2], w[3]]]), same = (a, b) => hypot(a[0] - b[0], a[1] - b[1]) < 0.01; for (let on = true; on;) { on = false; for (let i = 0; i < W.length && !on; i++) for (let j = i + 1; j < W.length && !on; j++) { const a = W[i], b = W[j]; let l = null; if (same(a.at(-1), b[0])) l = [...a, ...b.slice(1)]; else if (same(a.at(-1), b.at(-1))) l = [...a, ...b.slice(0, -1).reverse()]; else if (same(a[0], b[0])) l = [...a.slice(1).reverse(), ...b]; else if (same(a[0], b.at(-1))) l = [...b, ...a.slice(1)]; if (l) { W[i] = l; W.splice(j, 1); on = true; } } }
  for (const l of W) T.bank(l.map(([x, u]) => [Zm + x, u * KU]), 7.4, 0.85, { under: 0.02 }); }
// the open land between it all is nearly level
const ground = (m, u) => { let h = 0.14 * noise(m * 0.13, u * 0.13, 3) + 0.05 * noise(m * 0.36, u * 0.36, 9); h *= step(0, 6, abs(along(m, 0))); const e = hypot(along(m, POND.m), u - POND.u) - POND.r + noise(m * 0.4, u * 0.4, 5) * 0.5; if (e < 2.4) h = mix(POND.high - POND.deep, h, step(-2.6, 1.5, e)); return h; };
const inHole = (s, v, h) => { let k = -9; for (const q of HOLES) { let d = s - q.s; k = max(k, q.r - hypot(d, v - q.u * KU)); } return k; }; // the holes all begin on the first round, so v is u there
// ---------- THE SHAPE, flat: s metres along the middle, h above it, v to the side
const TOP = 20;
const calm = (a, h, v) => { const e = (v > 0 ? W_(a) : W_(a + TAU)) - THICK; return hypot(max(abs(v) - e, 0), h) - THICK; };
const shape_ = (s, a, h, v) => { const d0 = calm(a, h, v); if (d0 > TOP + 2.5) return (d0 - TOP) * 0.8; const hole = inHole(s, v, h); let d = d0; if (d0 > -1.6) { const two = h < 0, m = s + (two ? LONG : 0), u = two ? -v : v, e = v > 0 ? W_(a) : W_(a + TAU), k = (1 - step(e - 2.5, e - 0.8, abs(v))) * step(1.0, 3.0, -hole); d = T.far(m, u, d0, k > 0 ? ground(m, u) * k : 0); } d *= 0.8; return hole < -4 ? d : meet(d, hole, 2.6); };
const pull_ = (s, a, h, v) => { const d = calm(a, h, v), k = inHole(s, v, h); return k < -4 ? d : meet(d, k, 2.6); };
// past the end the ribbon goes on at its beginning, turned over
const wrap = (f, s, h, v) => { if (s < 0) return f(s + LONG, angle(s + LONG), -h, -v); if (s >= LONG) return f(s - LONG, angle(s - LONG), -h, -v); return f(s, angle(s), h, v); };
// THE HEART of the song: a small round world in the middle of it all. The harp stands on it
const heart = (x, y, z) => { const l = hypot(x, y, z) || 1e-6; return l - HEART - noise(x / l * 2.6, y / l * 2.6 + 4, z / l * 2.6) * 0.12; };
export const body = {
  at: AT, reach: 106, wide: 0.9, ribbon: true,
  far(x, y, z) { const c = hypot(x, y, z); if (c < 26) return heart(x, y, z) * 0.9; const l = locate(x, y, z); return min(shape_(l.s, l.a, l.h, l.v), (c - HEART - 0.2)); },
  pull(x, y, z) { const c = hypot(x, y, z); if (c < 26) return c - HEART; const l = locate(x, y, z); return min(pull_(l.s, l.a, l.h, l.v), c - HEART); },
};
export const inRibbon = p => p.x > 2500;
// ---------- HOW THE GROUND LOOKS: [way, leaves, snow (below 0: petals), night]
const near = (t, a, b, soft) => step(a - soft, a + soft, t) * (1 - step(b - soft, b + soft, t));
export const wayFar = (m, u, t) => way_(m, u * KU, t); const way_ = (m, u, t) => { let d = abs(u - wayAt(t) * KU) * 0.93; if (abs(along(m, MAZE.m)) < MAZE.long - 0.5) d = 9; for (const { a, b } of SIDE) { const X = along(b.m, a.m), x = along(m, a.m), Y = b.u - a.u, k = clamp((x * X + (u - a.u) * Y) / (X * X + Y * Y)); d = min(d, hypot(x - X * k, u - a.u - Y * k)); } return d; };
export const paintAt = (t, u, m, h) => { const q = t + (noise(m * 0.13, u * 0.2, 1) * 0.03), w = way_(m, u, t), plaza = min(hypot(along(m, metres(S.land[0])), u - S.land[1] * KU) - 2.4, hypot(along(m, metres(S.stage[0])), u - S.stage[1] * KU) - 9, hypot(along(m, metres(S.canon[0])), u - S.canon[1] * KU) - 2.2), f = min(w, max(0, plaza + 0.8)), shore = hypot(along(m, POND.m), u - POND.u) - POND.r, fall = near(q, 2, 3, 0.02), snow = near(q, 3, 4, 0.02), petal = near(q, -1, 1, 0.02) + near(q, 4, 5, 0.02); return [max(clamp(1.05 - f * 0.48) * step(-0.2, 0.7, shore) * (h > 0.2 && abs(u) > 11.4 ? 0 : 1), 1 - step(0.2, 1.3, shore)), fall, snow > 0.02 ? snow * 0.96 : -petal * 0.62 * step(0.05, 0.5, noise(m * 0.23, u * 0.23, 31)), 0]; };
// ---------- THE MESH: made flat, piece by piece, and then bent into the ribbon
const CELL = 0.54;
export function pieces(paint, skin) {
  const n = 17, out = [], len = LONG / n, reach = 23, q = V(), v3 = V();
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * len, b = { at: V(), reach, cell: CELL, wide: 0.9, stretch: 1.25, far: (x, y, z) => wrap(shape_, x + mid, y, z), pull: (x, y, z) => wrap(pull_, x + mid, y, z) }, g = shade(mesh(b), b.far), P = g.attributes.position, M = g.attributes.normal, U = g.attributes.up, TT = new Float32Array(P.count), mat = g.attributes.mat, I = g.index.array, keep = [];
    for (let j = 0; j < I.length; j += 3) { const x = (P.getX(I[j]) + P.getX(I[j + 1]) + P.getX(I[j + 2])) / 3; if (abs(x) <= len / 2 + CELL * 0.55) keep.push(I[j], I[j + 1], I[j + 2]); }
    for (let j = 0; j < P.count; j++) {
      let s = P.getX(j) + mid, h = P.getY(j), v = P.getZ(j), f = 1; if (s < 0) { s += LONG; f = -1; } else if (s >= LONG) { s -= LONG; f = -1; } h *= f; v *= f; const a = angle(s); frame(a); const X = F[0] + F[6] * h + F[9] * v, Y = F[1] + F[7] * h + F[10] * v, Z = F[2] + F[8] * h + F[11] * v; P.setXYZ(j, X, Y, Z);
      // the ground along the ribbon is stretched or squeezed a little, and turned. The normals have to follow
      const e = 0.01, F0 = F.slice(), a1 = angle(min(LONG, s + e)), a0 = angle(max(0, s - e)), d = V(); frame(a1); d.set(F[0] + F[6] * h + F[9] * v, F[1] + F[7] * h + F[10] * v, F[2] + F[8] * h + F[11] * v); frame(a0); d.sub(v3.set(F[0] + F[6] * h + F[9] * v, F[1] + F[7] * h + F[10] * v, F[2] + F[8] * h + F[11] * v)).multiplyScalar(1 / (min(LONG, s + e) - max(0, s - e)));
      const dT = d.x * F0[3] + d.y * F0[4] + d.z * F0[5], dN = d.x * F0[6] + d.y * F0[7] + d.z * F0[8], dB = d.x * F0[9] + d.y * F0[10] + d.z * F0[11]; for (const A of [M, U]) { const x = A.getX(j) * f * f, y = A.getY(j) * f, z = A.getZ(j) * f, w = (x - dN * y - dB * z) / dT; q.set(F0[3] * w + F0[6] * y + F0[9] * z, F0[4] * w + F0[7] * y + F0[10] * z, F0[5] * w + F0[8] * y + F0[11] * z).normalize(); A.setXYZ(j, q.x, q.y, q.z); }
      const two = h < 0, t = a / PI + (two ? 2 : 0), u = two ? -v : v, m = s + (two ? LONG : 0); TT[j] = t; const c = paintAt(t, u, m, abs(h) - THICK); mat.setXYZW(j, ...c);
    }
    // the season is told per corner. Where a triangle reaches over the edge, both faces meet: there it takes the one of its first corner
    g.setIndex(keep); g.setAttribute('season', new THREE.BufferAttribute(TT, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); const x = new THREE.Mesh(g, paint); x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x);
  }
  { // the skin of the cliffs
    const tone = (_, p) => { const x = metresBack(p.x); return [near(x, 3, 4, 0.02), near(x, 2, 3, 0.02), 0, 0]; }, far = (x, y, z) => body.far(x, y, z), g = skins(T, far, { base: (x, y) => ground(x, y), tone, extra: { name: 'season', size: 1, of: (_, p) => [metresBack(p.x)] } }), P = g.attributes.position, I = g.index.array, part = Array.from({ length: n }, () => []); for (let j = 0; j < I.length; j += 3) { const l = locate(P.getX(I[j]), P.getY(I[j]), P.getZ(I[j])); part[min(n - 1, floor(l.s / LONG * n))].push(I[j], I[j + 1], I[j + 2]); }
    for (const l of part) { if (!l.length) continue; const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(l); const b = new THREE.Box3(), v = V(); for (const i of l) b.expandByPoint(v.fromBufferAttribute(P, i)); h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const x = new THREE.Mesh(h, skin); x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x); } }
  const g = shade(mesh({ at: V(), reach: 6.9, cell: 0.36, wide: 0.5, stretch: 1.5, far: heart, paint: p => [0, 0, -0.5, 0] }), heart), TT = new Float32Array(g.attributes.position.count).fill(0.5); g.setAttribute('season', new THREE.BufferAttribute(TT, 1)); const x = new THREE.Mesh(g, paint); x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x); return out;
}
// the one edge: a runs to 4 PI. out: how far outside of it
export const edge = (a, out = 0, high = 0) => { a = ((a % (2 * TAU)) + 2 * TAU) % (2 * TAU); const s = a >= TAU ? -1 : 1, e = W_(a) + out; frame(s < 0 ? a - TAU : a); const b = V(F[9], F[10], F[11]).multiplyScalar(s); return { p: V(F[0], F[1], F[2]).addScaledVector(b, e).addScaledVector(V(F[6], F[7], F[8]), high * s).add(AT), up: b, ahead: V(F[3], F[4], F[5]) }; };
void sqrt;
