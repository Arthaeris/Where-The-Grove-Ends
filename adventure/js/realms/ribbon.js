// THE SECOND REALM: AN ENDLESS RIBBON. It is turned over once before its end meets its beginning, so it has only one side and only one edge.
// Whoever goes round once stands below the place where they began; after twice round they are back. Four seasons lie along the way, one after the other.
// Every spot is told by two numbers. t: how far along, 0 to 4 (0 spring, 1 summer, 2 autumn, 3 winter; t and t + 2 lie back to back). u: metres to the side
import * as THREE from 'three';
import { V, join, meet, noise, step, clamp, mix, mesh } from '../world/field.js';
const { sin, cos, PI, hypot, abs, min, max, floor, sqrt, atan2, round } = Math, TAU = 2 * PI;
export const AT = V(3000, 0, 0), THICK = 2.1, HEART = 3.3;
// ---------- THE LINE IN THE MIDDLE, and how the ribbon lies around it. Worked out once, then looked up
const N = 2880, C_ = new Float64Array((N + 1) * 13), [cx, tx, nx, bx, sx] = [0, 3, 6, 9, 12];
const line = (a, o) => { const r = 41 + 5 * sin(2 * a + 0.9) + 2 * sin(3 * a), y = 11 * sin(2 * a) + 3.5 * sin(a + 1); return o.set(sin(a) * r, y, cos(a) * r); };
{ const p = V(), q = V(), t = V(), n = V(), b = V(), Y = V(0, 1, 0); let s = 0; for (let i = 0; i <= N; i++) { const a = i / N * TAU, w = a / 2 + 0.42 * sin(a) - 0.12 * sin(2 * a); line(a, p); line(a + 1e-4, q); line(a - 1e-4, t); t.subVectors(q, t).normalize(); n.copy(Y).addScaledVector(t, -t.y).normalize(); b.crossVectors(t, n); const c = cos(w), d = sin(w); q.copy(n).multiplyScalar(c).addScaledVector(b, d); n.crossVectors(t, q); if (i) s += hypot(p.x - C_[(i - 1) * 13], p.y - C_[(i - 1) * 13 + 1], p.z - C_[(i - 1) * 13 + 2]); C_.set([p.x, p.y, p.z, t.x, t.y, t.z, q.x, q.y, q.z, n.x, n.y, n.z, s], i * 13); } }
export const LONG = C_[N * 13 + sx];
const F = new Float64Array(13); // the frame at a: middle, along, up, side, length so far
const frame = a => { const x = a / TAU * N, i = min(N - 1, floor(x)), k = x - i, o = i * 13; for (let j = 0; j < 13; j++) F[j] = C_[o + j] + (C_[o + 13 + j] - C_[o + j]) * k; return F; };
// from metres back to the angle
const A_ = new Float64Array(1441); { let i = 0; for (let j = 0; j <= 1440; j++) { const s = j / 1440 * LONG; while (i < N - 1 && C_[(i + 1) * 13 + sx] < s) i++; const s0 = C_[i * 13 + sx], s1 = C_[(i + 1) * 13 + sx]; A_[j] = (i + clamp((s - s0) / (s1 - s0))) / N * TAU; } }
const angle = s => { const x = clamp(s / LONG) * 1440, i = min(1439, floor(x)); return A_[i] + (A_[i + 1] - A_[i]) * (x - i); };
// how far the one edge is from the middle. a runs to 4 PI, as the edge goes round twice
export const wide = a => 8.3 + 0.75 * sin(a * 1.5) + 0.45 * sin(a * 3.5 + 1);
// a point in the world -> L: a the angle, v to the side, h above the middle (below 0: on the other face)
const L = { a: 0, v: 0, h: 0, s: 0 };
const locate = (x, y, z) => { let a = atan2(x, z); if (a < 0) a += TAU; for (let i = 0; i < 5; i++) { frame(a); const d = ((x - F[0]) * F[3] + (y - F[1]) * F[4] + (z - F[2]) * F[5]); if (abs(d) < 0.002) break; a += clamp(d / 44, -0.25, 0.25); if (a < 0) a += TAU; else if (a >= TAU) a -= TAU; } frame(a); const X = x - F[0], Y = y - F[1], Z = z - F[2]; L.a = a; L.s = F[sx]; L.h = X * F[6] + Y * F[7] + Z * F[8]; L.v = X * F[9] + Y * F[10] + Z * F[11]; return L; };
// metres along both faces for a t, and back
export const metres = t => { t = ((t % 4) + 4) % 4; const two = t >= 2, a = (two ? t - 2 : t) * PI, x = a / TAU * N, i = min(N - 1, floor(x)); return mix(C_[i * 13 + sx], C_[(i + 1) * 13 + sx], x - i) + (two ? LONG : 0); };
const along = (m, m0) => { let d = m - m0; const all = 2 * LONG; d -= all * round(d / all); return d; };
// { p, up, ahead } for a place told by t and u. high: how far above the calm ground
export const place = (t, u = 0, high = 0) => { t = ((t % 4) + 4) % 4; const s = t >= 2 ? -1 : 1; frame((s < 0 ? t - 2 : t) * PI); return { p: V(F[0], F[1], F[2]).addScaledVector(V(F[9], F[10], F[11]), u * s).addScaledVector(V(F[6], F[7], F[8]), s * (THICK + high)).add(AT), up: V(F[6], F[7], F[8]).multiplyScalar(s), ahead: V(F[3], F[4], F[5]) }; };
export const spot = (t, u = 0, high = 7) => place(t, u, high).p;
// which spot a point of the world is over: { t, u, h }
export const whereIs = p => { const l = locate(p.x - AT.x, p.y - AT.y, p.z - AT.z), s = l.h < 0 ? -1 : 1; return { t: l.a / PI + (s < 0 ? 2 : 0), u: l.v * s, h: abs(l.h) - THICK }; };

// ---------- WHAT LIES WHERE
export const HOLES = [[0.58, 1], [1.17, -1.5], [1.86, 0.5]].map(([t, u]) => ({ t, u, r: 3.0, s: metres(t) }));
export const S = { land: [0.1, 0], home: [0.045, -4.2], plates: [0.4, -2.6], hill: [0.79, 4.2], leap: [0.93, -4.6], first: [1.0, 1.2], pond: [1.36, 3.4], canon: [1.6, -0.6], high: [1.76, -4.4], note: [2.1, 1.2], maze: [2.77, 0], turn: [1.955, 0.6], l0: [3.21, -2.4], l1: [3.322, 3.6], l2: [3.228, 4.4], l3: [3.295, -2.2], bud: [3.385, -3.4], second: [2.95, 0.8], leap2: [3.07, 4.8], stage: [3.5, 0], stone: [3.7, 4.6], up: [3.735, 1.6], peak: [3.71, -4.4] };
const at = (q, r, h, s = 0.8) => ({ m: metres(q[0]), u: q[1], r, h, s });
const LIFTS = [ // hills with a flat top (s near 1: steep), all in metres
  at([0.24, 5.2], 3.4, 1.7, 0.5), at([0.3, -5.6], 2.6, 1.2, 0.5), at([0.79, 4.4], 4.4, 1.7, 0.86), at([0.795, 4.6], 2.6, 1.7, 0.86), at([0.7, -4.8], 3.4, 1.5, 0.45),
  at([1.1, 5.2], 3.2, 1.9, 0.7), at([1.76, -4.4], 4.6, 2.0, 0.88), at([1.775, -4.6], 2.7, 1.9, 0.88), at([1.705, -5.2], 1.7, 1.0, 0.85), at([1.5, 5.6], 2.6, 1.3, 0.45),
  at([2.24, -5], 3.4, 1.9, 0.6), at([2.33, 5.6], 2.4, 2.4, 0.86), at([2.66, 5.4], 2.3, 1.6, 0.7),
  at([3.325, -6.0], 2.5, 1.8, 0.75), at([3.5, 0], 8.4, 0.75, 0.9), at([3.71, -4.4], 4.8, 2.0, 0.84), at([3.715, -4.7], 3.0, 2.0, 0.86), at([3.72, -4.9], 1.6, 1.7, 0.86), at([3.655, -3.6], 1.6, 1.1, 0.85), at([3.94, 4.6], 3.4, 1.5, 0.45),
];
const pad = (q, r, soft = 1.1) => ({ m: metres(q[0]), u: q[1], r, soft });
const PADS = [pad(S.land, 2.4), pad(S.home, 1.3), pad(S.plates, 3.4), pad([S.plates[0] + 2, -S.plates[1]], 3.4), pad(S.hill, 1.1, 0.5), pad(S.leap, 1.3), pad(S.first, 2.8), pad(S.canon, 2.0), pad([1.52, -5], 1.0), pad([1.55, 4.4], 1.0), pad([1.67, 3.8], 1.0), pad([1.665, -1.2], 1.0), pad(S.high, 1.2, 0.5), pad(S.note, 1.7), pad(S.second, 2.8), pad(S.turn, 2.8), pad(S.l0, 0.9), pad(S.l1, 0.9), pad(S.l2, 0.9), pad(S.l3, 0.9), pad(S.bud, 1.5), pad(S.leap2, 1.3), pad(S.stage, 6.4, 1.4), pad(S.stone, 1.2), pad(S.up, 1.3), pad(S.peak, 1.0, 0.4), pad([0.17, 2.4], 1.1), pad([1.27, -3.4], 1.1), pad([2.52, 4.6], 1.1), pad([3.36, 0.6], 1.1), pad([3.42, 5.6], 1.2)];
export const POND = { ...at(S.pond, 3.5, 0), high: 0.12, deep: 1.05 };
// the way: it never ends. And small ways that leave it
export const wayAt = t => 2.6 * sin(t * PI * 1.5) + 1.1 * sin(t * PI * 2.5 + 1);
const SIDE = [[S.home, [0.09, 1]], [[3.36, 0.2], S.bud], [[0.345, 2], S.plates], [[0.72, -1], S.hill], [[0.9, -2], S.leap], [[1.55, 1], S.canon], [[1.7, 1], [1.72, -2.4]], [[2.35, 0], [2.4, 2.6]], [[3.05, 3], S.leap2], [[3.66, 1], S.stone], [[3.69, 0], [3.655, -2.6]]].map(([a, b]) => ({ a: { m: metres(a[0]), u: a[1] }, b: { m: metres(b[0]), u: b[1] } }));
// THE MAZE OF LEAVES: walls across and along, in metres from its middle. One can see over them from the top, but not from below
const Zm = metres(S.maze[0]); export const MAZE = { m: Zm, long: 14.5, walls: [ // [x0, u0, x1, u1]
  [-13, -7, -13, -1.6], [-13, 1.6, -13, 7], [13, -7, 13, -2.2], [13, 1.0, 13, 7],
  [-9, -4.4, -9, 4.0], [-9, 4.0, -4.5, 4.0], [-9, -4.4, -5.5, -4.4], [-4.5, 0.6, -4.5, 4.0], [-5.2, -1.2, -1, -1.2], [-1, -1.2, -1, -6.4], [-0.8, 2.4, -0.8, 6.8], [-0.8, 2.4, 3.6, 2.4], [2.6, -3.6, 2.6, -0.6], [2.6, -0.6, 6.4, -0.6], [2.6, -3.6, 8.8, -3.6], [6.4, -0.6, 6.4, 4.4], [9.6, -3.4, 9.6, 3.0], [6.4, 4.4, 9.6, 4.4], [5.2, -6.6, 5.2, -5.4]] };
const wallFar = (x, u) => { let b = 9; for (const [x0, y0, x1, y1] of MAZE.walls) { const X = x1 - x0, Y = y1 - y0, k = clamp(((x - x0) * X + (u - y0) * Y) / (X * X + Y * Y)), d = hypot(x - x0 - X * k, u - y0 - Y * k); if (d < b) b = d; } return b; };
const lay = (m, u, m0) => { const t = m / LONG; void t; let h = noise(m * 0.17, u * 0.17, 3) * 0.7 + noise(m * 0.47, u * 0.47, 9) * 0.2; for (const q of LIFTS) { const x = along(m, q.m); if (abs(x) > q.r * 1.25) continue; const d = hypot(x, u - q.u) / q.r; if (d > 1.25) continue; h += q.h * (1 - step(q.s * 0.9, 1.1, d + 0.07 * sin(x * 1.1 + u * 0.8) + 0.05 * sin(u * 1.7 - x * 0.6 + 1))); } return h; };
const ground = (m, u) => { let h = lay(m, u); { const e = hypot(along(m, POND.m), u - POND.u) - POND.r + noise(m * 0.4, u * 0.4, 5) * 0.5; if (e < 3.4) { const b = e < 0 ? POND.high + 0.02 - POND.deep * step(0, 1, -e / 2.3) : POND.high + 0.02 + 0.25 * step(0, 1.2, e); h = mix(b, h, step(0.7, 3.4, e)); } }
  for (const q of PADS) { const x = along(m, q.m); if (abs(x) > q.r + q.soft) continue; const e = hypot(x, u - q.u); if (e > q.r + q.soft) continue; q.h ??= (lay(q.m, q.u) + lay(q.m + q.r * 0.5, q.u) + lay(q.m - q.r * 0.5, q.u) + lay(q.m, q.u + q.r * 0.5) + lay(q.m, q.u - q.r * 0.5)) / 5; h = mix(h, q.h, 1 - step(q.r, q.r + q.soft, e)); }
  { const x = along(m, MAZE.m); if (abs(x) < MAZE.long + 2) { h *= step(MAZE.long - 1, MAZE.long + 2, abs(x)); } } return h; };
// the walls stand on the ground as bodies of their own, so that one can lean against them
const walls = (m, u, h) => { const x = along(m, MAZE.m); if (abs(x) > MAZE.long + 1) return 9; const d = wallFar(x, u) + noise(m * 0.7, u * 0.7, h * 0.5) * 0.16, a = d - 0.18, b = h - 2.05; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 0.42; };
const inHole = (s, v, h) => { let k = -9; for (const q of HOLES) { let d = s - q.s; k = max(k, q.r - hypot(d, v - q.u)); } return k; }; // the holes all begin on the first round, so v is u there
// ---------- THE SHAPE, flat: s metres along the middle, h above it, v to the side
const TOP = 7.4;
const calm = (a, h, v) => { const e = (v > 0 ? wide(a) : wide(a + TAU)) - THICK; return hypot(max(abs(v) - e, 0), h) - THICK; };
const shape_ = (s, a, h, v) => { const d0 = calm(a, h, v); if (d0 > TOP + 2.5) return (d0 - TOP) * 0.8; const hole = inHole(s, v, h); let d = d0; if (d0 > -1.6) { const two = h < 0, m = s + (two ? LONG : 0), u = two ? -v : v, e = v > 0 ? wide(a) : wide(a + TAU), k = (1 - step(e - 2.5, e - 0.8, abs(v))) * step(1.0, 3.0, -hole); if (k > 0) d = d0 - ground(m, u) * k; const w = walls(m, u, d0); if (w < 3) d = join(d, w / 0.8, 0.5); } d *= 0.8; return hole < -4 ? d : meet(d, hole, 2.6); };
const pull_ = (s, a, h, v) => { const d = calm(a, h, v), k = inHole(s, v, h); return k < -4 ? d : meet(d, k, 2.6); };
// past the end the ribbon goes on at its beginning, turned over
const wrap = (f, s, h, v) => { if (s < 0) return f(s + LONG, angle(s + LONG), -h, -v); if (s >= LONG) return f(s - LONG, angle(s - LONG), -h, -v); return f(s, angle(s), h, v); };
// THE HEART of the song: a small round world in the middle of it all. The harp stands on it
const heart = (x, y, z) => { const l = hypot(x, y, z) || 1e-6; return l - HEART - noise(x / l * 2.6, y / l * 2.6 + 4, z / l * 2.6) * 0.12; };
export const body = {
  at: AT, reach: 62, wide: 0.9, ribbon: true,
  far(x, y, z) { const c = hypot(x, y, z); if (c < 16) return heart(x, y, z) * 0.9; const l = locate(x, y, z); return min(shape_(l.s, l.a, l.h, l.v), (c - HEART - 0.2)); },
  pull(x, y, z) { const c = hypot(x, y, z); if (c < 16) return c - HEART; const l = locate(x, y, z); return min(pull_(l.s, l.a, l.h, l.v), c - HEART); },
};
export const inRibbon = p => p.x > 2500;
// ---------- HOW THE GROUND LOOKS: [way, leaves, snow (below 0: petals), night]
const near = (t, a, b, soft) => step(a - soft, a + soft, t) * (1 - step(b - soft, b + soft, t));
export const wayFar = (m, u, t) => { let d = abs(u - wayAt(t)) * 0.93; if (abs(along(m, MAZE.m)) < MAZE.long - 0.5) d = 9; for (const { a, b } of SIDE) { const X = along(b.m, a.m), x = along(m, a.m), Y = b.u - a.u, k = clamp((x * X + (u - a.u) * Y) / (X * X + Y * Y)); d = min(d, hypot(x - X * k, u - a.u - Y * k)); } return d; };
export const paintAt = (t, u, m, h) => { const q = t + (noise(m * 0.13, u * 0.2, 1) * 0.03), w = wayFar(m, u, t), plaza = min(hypot(along(m, metres(S.land[0])), u - S.land[1]) - 1.8, hypot(along(m, metres(S.stage[0])), u - S.stage[1]) - 6.0, hypot(along(m, metres(S.canon[0])), u - S.canon[1]) - 1.5), f = min(w, max(0, plaza + 0.8)), shore = hypot(along(m, POND.m), u - POND.u) - POND.r, fall = near(q, 2, 3, 0.02), snow = near(q, 3, 4, 0.02), petal = near(q, -1, 1, 0.02) + near(q, 4, 5, 0.02); return [clamp(1 - f * 0.62) * step(0.2, 1.1, shore) * (h > 0.2 && abs(u) > 7.6 ? 0 : 1), max(fall, 1 - step(0.5, 1.3, shore)), snow > 0.02 ? snow * 0.96 : -petal * 0.62, 0]; };
// ---------- THE MESH: made flat, piece by piece, and then bent into the ribbon
const CELL = 0.4;
export function pieces(paint) {
  const n = 14, out = [], len = LONG / n, reach = 13.2, q = V(), v3 = V();
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * len, b = { at: V(), reach, cell: CELL, wide: 0.9, stretch: 1.25, far: (x, y, z) => wrap(shape_, x + mid, y, z), pull: (x, y, z) => wrap(pull_, x + mid, y, z) }, g = mesh(b), P = g.attributes.position, M = g.attributes.normal, U = g.attributes.up, T = new Float32Array(P.count), mat = g.attributes.mat, I = g.index.array, keep = [];
    for (let j = 0; j < I.length; j += 3) { const x = (P.getX(I[j]) + P.getX(I[j + 1]) + P.getX(I[j + 2])) / 3; if (abs(x) <= len / 2 + CELL * 0.55) keep.push(I[j], I[j + 1], I[j + 2]); }
    for (let j = 0; j < P.count; j++) {
      let s = P.getX(j) + mid, h = P.getY(j), v = P.getZ(j), f = 1; if (s < 0) { s += LONG; f = -1; } else if (s >= LONG) { s -= LONG; f = -1; } h *= f; v *= f; const a = angle(s); frame(a); const X = F[0] + F[6] * h + F[9] * v, Y = F[1] + F[7] * h + F[10] * v, Z = F[2] + F[8] * h + F[11] * v; P.setXYZ(j, X, Y, Z);
      // the ground along the ribbon is stretched or squeezed a little, and turned. The normals have to follow
      const e = 0.01, F0 = F.slice(), a1 = angle(min(LONG, s + e)), a0 = angle(max(0, s - e)), d = V(); frame(a1); d.set(F[0] + F[6] * h + F[9] * v, F[1] + F[7] * h + F[10] * v, F[2] + F[8] * h + F[11] * v); frame(a0); d.sub(v3.set(F[0] + F[6] * h + F[9] * v, F[1] + F[7] * h + F[10] * v, F[2] + F[8] * h + F[11] * v)).multiplyScalar(1 / (min(LONG, s + e) - max(0, s - e)));
      const dT = d.x * F0[3] + d.y * F0[4] + d.z * F0[5], dN = d.x * F0[6] + d.y * F0[7] + d.z * F0[8], dB = d.x * F0[9] + d.y * F0[10] + d.z * F0[11]; for (const A of [M, U]) { const x = A.getX(j) * f * f, y = A.getY(j) * f, z = A.getZ(j) * f, w = (x - dN * y - dB * z) / dT; q.set(F0[3] * w + F0[6] * y + F0[9] * z, F0[4] * w + F0[7] * y + F0[10] * z, F0[5] * w + F0[8] * y + F0[11] * z).normalize(); A.setXYZ(j, q.x, q.y, q.z); }
      const two = h < 0, t = a / PI + (two ? 2 : 0), u = two ? -v : v, m = s + (two ? LONG : 0); T[j] = t; const c = paintAt(t, u, m, abs(h) - THICK); mat.setXYZW(j, ...c);
    }
    // the season is told per corner. Where a triangle reaches over the edge, both faces meet: there it takes the one of its first corner
    g.setIndex(keep); g.setAttribute('season', new THREE.BufferAttribute(T, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); const x = new THREE.Mesh(g, paint); x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x);
  }
  const g = mesh({ at: V(), reach: 4.4, cell: 0.26, wide: 0.5, stretch: 1.5, far: heart, paint: p => [0, 0, -0.5, 0] }), T = new Float32Array(g.attributes.position.count).fill(0.5); g.setAttribute('season', new THREE.BufferAttribute(T, 1)); const x = new THREE.Mesh(g, paint); x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x); return out;
}
// the one edge: a runs to 4 PI. out: how far outside of it
export const edge = (a, out = 0, high = 0) => { a = ((a % (2 * TAU)) + 2 * TAU) % (2 * TAU); const s = a >= TAU ? -1 : 1, e = wide(a) + out; frame(s < 0 ? a - TAU : a); const b = V(F[9], F[10], F[11]).multiplyScalar(s); return { p: V(F[0], F[1], F[2]).addScaledVector(b, e).addScaledVector(V(F[6], F[7], F[8]), high * s).add(AT), up: b, ahead: V(F[3], F[4], F[5]) }; };
void join; void sqrt;
