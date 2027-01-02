// THE THIRD REALM: THE ROLLING RING. A ring of ash and stone that turns itself inside out, over and over, like a ring of smoke. What was outside comes to lie inside, where the last fire can see it, and goes out again.
// Every slice across it turns as one stiff piece around the middle of the tube. So all that stands on it can be carried by one small sum (see roll), and so can the picture (see ROLL).
// Every spot is told by two numbers that turn along with the ground. t: how far round the ring, 0 to 3 (one third for each zone). u: metres around the tube, 0 lies outside when the turn is 0
import * as THREE from 'three';
import { V, noise, step, clamp, mix, mesh } from '../world/field.js';
import { Steps } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { shade } from '../world/meadow.js';
const { sin, cos, PI, hypot, abs, min, max, floor, sqrt, atan2, round } = Math, TAU = 2 * PI;
export const AT = V(-3000, 0, 0), RAD = 62, TUBE = 17.5, KU = 1.5, ROUND = TAU * TUBE, LONG = TAU * RAD, ZONE = LONG / 3;
// ---------- THE TURN
export const turn = { a: 0, c: 1, s: 0 }; export const setTurn = a => { a = ((a % TAU) + TAU) % TAU; turn.a = a; turn.c = cos(a); turn.s = sin(a); };
// carries a place (or, with dir, a direction) that belongs to the slice at the angle f along by the turn c, s. In place, in the world
export const carry = (v, sf, cf, c, s, dir) => { let x = v.x, y = v.y, z = v.z; if (!dir) { x -= AT.x; y -= AT.y; z -= AT.z; } const r = x * sf + z * cf, q = x * cf - z * sf, r0 = dir ? r : r - RAD, r1 = r0 * c - y * s, y1 = r0 * s + y * c, R = dir ? r1 : r1 + RAD; x = R * sf + q * cf; z = R * cf - q * sf; v.set(x, y1, z); if (!dir) v.add(AT); return v; };
// the same for the drawing. at: a place next to the middle of the realm (not of the world)
export const ROLL = `uniform vec2 turn_; vec3 roll_(vec3 p, vec2 f) { float r = p.x * f.x + p.z * f.y - ${RAD.toFixed(1)}, q = p.x * f.y - p.z * f.x, r1 = r * turn_.x - p.y * turn_.y + ${RAD.toFixed(1)}; return vec3(r1 * f.x + q * f.y, (r) * turn_.y + p.y * turn_.x, r1 * f.y - q * f.x); }
  vec3 rollDir_(vec3 p, vec2 f) { float r = p.x * f.x + p.z * f.y, q = p.x * f.y - p.z * f.x, r1 = r * turn_.x - p.y * turn_.y; return vec3(r1 * f.x + q * f.y, r * turn_.y + p.y * turn_.x, r1 * f.y - q * f.x); }`;
export const turnU = { value: new THREE.Vector2(1, 0) };
// ---------- PLACES
const wrapU = u => u - ROUND * round(u / ROUND), wrapM = m => m - LONG * round(m / LONG), wrapT = t => ((t % 3) + 3) % 3;
export const metres = t => t * ZONE;
// { p, up, ahead }: where a spot is right now. still: where it was before anything turned
export const place = (t, u = 0, high = 0, still) => { const f = t * TAU / 3, a = u / TUBE + (still ? 0 : turn.a), sf = sin(f), cf = cos(f), ca = cos(a), sa = sin(a), R = RAD + ca * (TUBE + high); return { p: V(R * sf, sa * (TUBE + high), R * cf).add(AT), up: V(ca * sf, sa, ca * cf), ahead: V(cf, 0, -sf) }; };
export const whereIs = p => { const x = p.x - AT.x, y = p.y - AT.y, z = p.z - AT.z, r = hypot(x, z) - RAD, f = atan2(x, z), a = atan2(y, r); return { t: wrapT(f / TAU * 3), u: wrapU((a - turn.a) * TUBE), h: hypot(r, y) - TUBE, a }; }; // a: where it is on the tube as one sees it. 0 outside, +-PI inside, where the fire is
export const inRing = p => p.x < -2500;
// how much a place sees of the fire: 1 inside, 0 outside
export const warmAt = a => 0.5 - 0.5 * cos(a);

// ---------- WHAT LIES WHERE. The way winds once around the tube while it goes once round the ring
export const wayAt = t => ROUND * t / 3 + 5.2 * sin(t * TAU / 3 * 4) + 2.4 * sin(t * TAU / 3 * 9 + 1);
export const by = (t, o) => [t, wrapU(wayAt(t) + o * KU)]; // o: how far beside the way, in steps of one and a half metres
export const S = { land: by(0.08, 0), home: by(0.045, -4.6), bowl: by(0.2, 4.6), vent1: by(0.72, -5), hill: by(0.335, 12.6), first: by(0.9, 0), lake: by(1.4, 18.5), spire: by(1.12, -9), second: by(1.86, 0), stone: by(2.06, 6.5), up: by(2.1, 2.8), moat: by(2.42, -17.5), dock: by(2.42, -3.2), pit: by(2.2, 11), third: by(2.8, 0), leap: by(0.32, -6), leap2: by(1.72, 6), low: by(1.62, -13), out: by(2.93, 5), lone: by(0.97, 21), anvil: by(0.88, -14.5), forge: by(2.79, 3.5), bones: by(1.66, 17), glass: by(1.9, -10.5), mid: by(2.42, -7.2), iron: by(1.18, 5.5) };
export const LAKE = { m: metres(S.lake[0]), u: S.lake[1], r: 21, in: 4.4, deep: 2, high: -0.35 }, MOAT = { m: metres(S.moat[0]), u: S.moat[1], r: 23, in: 7.2, deep: 2, high: -0.35 }, LONE = { m: metres(S.lone[0]), u: S.lone[1], r: 13, in: 3.1, deep: 1.8, high: -0.35 };
// small pools: fire at first, warm springs later
export const POOLS = [[0.36, 7, 2.6], [0.55, -11, 3.4], [0.62, 14, 2.4], [0.14, -14, 3], [1.04, 6, 2.2], [1.24, -14, 3.4], [1.78, 14, 3.2], [2.0, 19, 3], [2.1, -19, 2.6], [2.66, 9, 3], [2.72, -10, 2.4], [2.9, -16, 3.2], [2.33, 25, 3.2], [0.3, 27, 3.4]].map(([t, o, r]) => ({ m: metres(t), u: wrapU(wayAt(t) + o * KU), r: r * 1.5, deep: 1, high: -0.22, t }));
// ---------- TERRACES (js/world/terrace.js): [metres along the ring, metres around the tube]
const ONE = 1.5; export const T = new Steps((x, y, h, o) => { const f = x / RAD, a = y / TUBE, R = RAD + cos(a) * (TUBE + h); return o.set(R * sin(f), sin(a) * (TUBE + h), R * cos(f)); }, { long: LONG, round: ROUND });
const oval = (a_, b_, w = 0.06, a = a_ * KU, b = b_ * KU) => Array.from({ length: 10 }, (_, i) => { const e = i * PI / 5, r = 1 / hypot(cos(e) / a, sin(e) / b); return [i * 36, r * (1 + w * sin(i * 2.7 + a * 3))]; }), b_ = (t, o) => [metres(t), wrapU(wayAt(t) + o * KU)], step_ = (t, o, a, b, up = 1) => T.land(b_(t, o), up * ONE, oval(a, b));
{ // ash: the hill with the chest, two long steps, a tower on the way to the first vent
  const h = step_(0.33, 12, 5, 4.2); step_(0.335, 12.6, 3, 2.4, 2); void h;  step_(0.62, 5.9, 3.6, 2.6); step_(0.88, -14.5, 5.4, 4.6, 2); T.land(b_(0.452, -5.4), 7 * ONE, oval(1.9, 3.6, 0.1), { name: 'gate1', under: 0.05 }); T.land(b_(0.452, 5.2), 7 * ONE, oval(1.9, 3.3, 0.1), { name: 'gate2', under: 0.05 }); step_(0.775, -11.6, 2.6, 2.2); step_(0.02, 16, 5.4, 4.4); step_(0.5, 26, 5.6, 4.6); step_(0.51, 26.6, 3.2, 2.8, 2);
  // the lake: the spire, three steps high
  const p = step_(1.12, -9.2, 5.6, 4.2); step_(1.112, -9.6, 3.6, 2.9, 2); T.land(b_(1.105, -10), 11 * ONE, oval(1.9, 1.7, 0.05), { name: 'spire', under: 0.05 }); T.land(b_(1.9, -11.2), 7 * ONE, oval(4, 3.2), { name: 'glass' }); T.land(b_(1.904, -11.6), 8 * ONE, oval(2, 1.7)); T.ramp(p, [b_(1.125, -7), b_(1.16, -5.2), b_(1.215, -2.6)], 0, 1.35); step_(1.2, 9, 3.2, 2.8); step_(1.96, -18, 6, 4.8); step_(1.97, -18.6, 3.4, 2.9, 2); step_(1.6, 27, 6.2, 5); step_(1.59, 27.8, 3.4, 3, 2);
  // the bridge: the great square is a stage of its own, with a ramp on either side
  step_(2.0, 11.6, 3.4, 2.6); step_(2.55, 5.9, 3.4, 2.6); step_(2.62, 17.6, 6.6, 4.4); step_(2.62, 17.6, 3.8, 2.7, 2); step_(2.86, 26, 6, 5); step_(2.87, 26.6, 3.4, 2.9, 2);
  const q = step_(2.8, 0, 8.4, 7.4); T.ramp(q, [b_(2.76, 0), b_(2.72, 0), b_(2.65, 0)], 0, 1.7); T.ramp(q, [b_(2.84, 0), b_(2.88, 0), b_(2.95, 0)], 0, 1.7);
  // the crater: a wall of stone one can run round on, open at one side, and a hole in the middle
  const c = [metres(S.pit[0]), S.pit[1]]; T.bank(Array.from({ length: 23 }, (_, i) => { const a = -2.0 + 5.2 * i / 22; return [c[0] + cos(a) * 7.8, c[1] + sin(a) * 7.8]; }), 2 * ONE, 1.2); T.land([metres(S.mid[0]), S.mid[1]], ONE * 0.5, 2.1, { wild: 0.1, name: 'mid' }); T.land(c, -ONE, 4.4, { cut: true, wild: 0.04 }); }
// spring mushrooms beside the high places
export const CAPS = [[...b_(0.575, 10.4), '#ffa64f', '#ffe2b4'], [...b_(1.035, -9.6), '#ff7f5f', '#ffd8c0'], [...b_(2.72, 17.4), '#ff9f3f', '#fff0c0'], [...b_(0.95, -13), '#ff7f9f', '#ffd0dc']];
const pad = (q, r_, soft = 1.6, r = r_ * 1.4) => ({ m: metres(q[0]), u: q[1], r, soft }); export const TALKS = { ash: by(0.13, 3.2), ember: by(0.27, 1.8), lake: by(1.21, 3.4), dock: by(2.34, -2.6), end: by(2.665, 3), iron: by(1.14, 3), anvil: by(0.86, -11.3), bones: by(1.62, 13.5), lone: by(0.93, 9.5), forge: by(2.74, 2.4), glass: by(1.87, -6) };
const PADS = [pad(S.land, 2.8), pad(S.home, 1.4), pad(S.bowl, 1.7), pad(S.vent1, 2.2), pad(S.hill, 1.2, 0.5), pad(S.first, 3.2), pad(S.spire, 1.1, 0.5), pad(S.second, 3.2), pad(S.stone, 1.3), pad(S.up, 1.4), pad(S.third, 6.2, 1.6), pad(S.leap, 1.4), pad(S.leap2, 1.4), pad(S.low, 1.3), pad(S.out, 1.4), pad(S.iron, 1.5), pad(S.dock, 1.6), ...Object.values(TALKS).map(q => pad(q, 1.1))];
const SIDE = [[S.home, by(0.08, -1)], [S.bowl, by(0.2, 0)], [S.vent1, by(0.7, 0)], [S.hill, by(0.44, 1)], [by(1.4, 0), by(1.4, 4.2)], [S.spire, by(1.14, -1)], [S.stone, by(2.05, 0)], [S.dock, by(2.42, 0)], [S.pit, by(2.18, 0)], [S.leap, by(0.33, 0)], [S.leap2, by(1.71, 0)], [S.out, by(2.92, 0)]].map(([a, b]) => ({ m: metres(a[0]), u: a[1], M: metres(b[0]) - metres(a[0]), U: wrapU(b[1] - a[1]) }));
// what may matter at a spot: everything is sorted into slices of 4 metres once
const CUT = 63, slices = (l, reach) => { const o = Array.from({ length: CUT }, () => []); for (const q of l) for (let i = 0; i < CUT; i++) if (abs(wrapM((i + 0.5) / CUT * LONG - q.m)) < reach(q) + LONG / CUT) o[i].push(q); return o; }, slot = m => { const i = floor(m / LONG * CUT) % CUT; return i < 0 ? i + CUT : i; };
export const wayFar = (m, u) => { let d = 99; for (const k of [-1, 0, 1]) { const t = (m + k * LONG) / ZONE; d = min(d, abs(wrapU(u - wayAt(t)))); } d *= 0.94; for (const q of SIDE) { const x = wrapM(m - q.m), y = wrapU(u - q.u), k = clamp((x * q.M + y * q.U) / (q.M * q.M + q.U * q.U)); d = min(d, hypot(x - q.M * k, y - q.U * k)); } return d; };
// flat distance between two spots
export const apart = (m, u, q) => hypot(wrapM(m - q.m), wrapU(u - q.u));
let PAD_, POOL_, LAKE_; const hills = (m, u, x, y, z) => noise(x * 0.07, y * 0.07, z * 0.07) * 0.2 + noise(x * 0.26, y * 0.26 + 3, z * 0.26) * 0.06;
const ground = (m, u, x, y, z) => { let h = hills(m, u, x, y, z);
  const at_ = slot(m); for (const q of (PAD_ ??= slices(PADS, q => q.r + q.soft))[at_]) { const a = wrapM(m - q.m); if (abs(a) > q.r + q.soft) continue; const e = hypot(a, wrapU(u - q.u)); if (e > q.r + q.soft) continue; q.h ??= level(q); h = mix(h, q.h, 1 - step(q.r, q.r + q.soft, e)); }
  for (const q of (POOL_ ??= slices(POOLS, q => q.r + 3.2))[at_]) { const e = apart(m, u, q) - q.r + noise(x * 0.5, y * 0.5, z * 0.5) * 0.5; if (e < 2.6) { const b = e < 0 ? q.high + 0.03 - q.deep * step(0, 1, -e / 1.5) : q.high + 0.03 + 0.34 * step(0, 0.9, e); h = mix(b, h, step(0.8, 2.6, e)); } }
  for (const q of (LAKE_ ??= slices([LAKE, MOAT, LONE], q => q.r + 4))[at_]) { const l = apart(m, u, q), e = l - q.r + noise(x * 0.3, y * 0.3, z * 0.3) * 0.7, i = q.in + noise(x * 0.7, y * 0.7, z * 0.7) * 0.25 - l; if (e < 3.2) { let b = e < 0 ? q.high + 0.03 - q.deep * step(0, 1, -e / 1.8) : q.high + 0.03 + 0.42 * step(0, 0.9, e); if (i > -1.6) b = mix(b, 0.42, step(-1.1, 0.1, i)); h = mix(b, h, step(1.0, 3.2, e)); } } return h; };
const still = (m, u, o) => { const f = m / RAD, a = u / TUBE, R = RAD + cos(a) * TUBE; o[0] = R * sin(f); o[1] = sin(a) * TUBE; o[2] = R * cos(f); return o; }, O3 = [0, 0, 0], level = q => { let s = 0; for (const [a, b] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { still(q.m + a * q.r, q.u + b * q.r, O3); s += hills(q.m + a * q.r, q.u + b * q.r, O3[0], O3[1], O3[2]); } return s / 5; };
// for the drawing: all heights, worked out once
const HM = 1100, HU = 310; let high_ = null; const quick = (m, u) => { if (!high_) { high_ = new Float32Array(HM * HU); for (let i = 0; i < HM; i++) for (let j = 0; j < HU; j++) { const a = i / HM * LONG, b = (j / HU - 0.5) * ROUND; still(a, b, O3); high_[i * HU + j] = ground(a, b, O3[0], O3[1], O3[2]); } } let x = m / LONG * HM, y = (u / ROUND + 0.5) * HU; const i = floor(x), j = floor(y); x -= i; y -= j; const i0 = ((i % HM) + HM) % HM * HU, i1 = ((i + 1) % HM + HM) % HM * HU, j0 = ((j % HU) + HU) % HU, j1 = (j0 + 1) % HU; return (high_[i0 + j0] * (1 - x) + high_[i1 + j0] * x) * (1 - y) + (high_[i0 + j1] * (1 - x) + high_[i1 + j1] * x) * y; };
// ---------- THE SHAPE. dr, y: next to the middle of the tube, before the turn
const TOP = 17.5, flat_ = (m, dr, y, table) => { const l = hypot(dr, y), d0 = l - TUBE; if (d0 > TOP + 2.5) return (d0 - TOP) * 0.8; if (d0 < -3.5) return d0; const a = atan2(y, dr), u = a * TUBE, f = m / RAD, R = RAD + dr * TUBE / l; return T.far(m, u, d0, table ? quick(m, u) : ground(m, u, R * sin(f), y * TUBE / l, R * cos(f))) * 0.76; };
export const base = (m, u) => { still(m, u, O3); return ground(m, u, O3[0], O3[1], O3[2]); };
export const body = { at: AT, reach: 98, wide: 0.9, ring: true,
  far(x, y, z) { const r = hypot(x, z) - RAD; return flat_(atan2(x, z) * RAD, r * turn.c + y * turn.s, y * turn.c - r * turn.s); },
  pull(x, y, z) { return hypot(hypot(x, z) - RAD, y) - TUBE; },
  lean(x, y, z, o) { const l = hypot(x, z) || 1e-6, r = l - RAD, q = hypot(r, y) || 1e-6; return o.set(r / q * x / l, y / q, r / q * z / l); } };
// ---------- HOW THE GROUND LOOKS: [way, ash, -, -]. zone: which third
export const lakeFar = (m, u) => { let d = 99; for (const q of POOLS) d = min(d, apart(m, u, q) - q.r); for (const q of [LAKE, MOAT, LONE]) { const l = apart(m, u, q); d = min(d, max(l - q.r, q.in - l)); } return d; };
const paintAt = (m, u, h) => { const w = wayFar(m, u), plaza = min(apart(m, u, { m: metres(S.land[0]), u: S.land[1] }) - 2.2, apart(m, u, { m: metres(S.third[0]), u: S.third[1] }) - 7.5, apart(m, u, { m: metres(S.vent1[0]), u: S.vent1[1] }) - 1.4), f = min(w, max(0, plaza + 0.8)), l = lakeFar(m, u); return [clamp(1 - f * 0.46) * step(0.3, 1.4, l), max(0, 1 - step(0.4, 1.8, l)), 0, 0]; void h; };
export function pieces(paint, skin, depth) {
  const n = 9, out = [], len = LONG / n; for (let i = 0; i < n; i++) { const mid = (i + 0.5) * len, b = { at: V(), reach: 37, cell: 0.6, wide: 0.9, stretch: 1.3, far: (x, y, z) => flat_(x + mid, z, y, true), pull: (x, y, z) => hypot(z, y) - TUBE }, g = shade(mesh(b), b.far), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.up, mat = g.attributes.mat, Z = new Float32Array(P.count), I = g.index.array, keep = [];
    for (let j = 0; j < I.length; j += 3) { const x = (P.getX(I[j]) + P.getX(I[j + 1]) + P.getX(I[j + 2])) / 3; if (abs(x) <= len / 2 + 0.28) keep.push(I[j], I[j + 1], I[j + 2]); }
    for (let j = 0; j < P.count; j++) { const m = P.getX(j) + mid, y = P.getY(j), dr = P.getZ(j), f = m / RAD, sf = sin(f), cf = cos(f), k = (RAD + dr) / RAD; P.setXYZ(j, (RAD + dr) * sf, y, (RAD + dr) * cf); for (const A of [N, U]) { const a = A.getX(j) / k, b_ = A.getY(j), c = A.getZ(j), l = hypot(a, b_, c) || 1; A.setXYZ(j, (c * sf + a * cf) / l, b_ / l, (c * cf - a * sf) / l); } const u = atan2(y, dr) * TUBE; mat.setXYZW(j, ...paintAt(m, u, hypot(dr, y) - TUBE)); Z[j] = ((m / ZONE) % 3 + 3) % 3; }
    g.setIndex(keep); g.setAttribute('zone', new THREE.BufferAttribute(Z, 1)); const f = mid / RAD; g.boundingSphere = new THREE.Sphere(V(RAD * sin(f), 0, RAD * cos(f)), 46); g.boundingBox = null; const x = new THREE.Mesh(g, paint); x.customDepthMaterial = depth; x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x); }
  { // the skin of the cliffs, as it lies when nothing has turned
    const zone = m => ((m / ZONE) % 3 + 3) % 3, g = skins(T, (x, y, z) => flat_(atan2(x, z) * RAD, hypot(x, z) - RAD, y, true), { base: quick, tone: (_, p) => [0, max(0, 1 - step(0.2, 1.6, lakeFar(p.x, p.y))), 0, 0], extra: { name: 'zone', size: 1, of: (_, p) => [zone(p.x)] } }), P = g.attributes.position, I = g.index.array, part = Array.from({ length: n }, () => []); for (let j = 0; j < I.length; j += 3) { let f = atan2(P.getX(I[j]), P.getZ(I[j])) / TAU; if (f < 0) f += 1; part[min(n - 1, floor(f * n))].push(I[j], I[j + 1], I[j + 2]); }
    part.forEach((l, i) => { if (!l.length) return; const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(l); const f = (i + 0.5) * len / RAD; h.boundingSphere = new THREE.Sphere(V(RAD * sin(f), 0, RAD * cos(f)), 46); const x = new THREE.Mesh(h, skin); x.customDepthMaterial = depth; x.position.copy(AT); x.castShadow = x.receiveShadow = true; out.push(x); }); } high_ = null; return out;
}
// a lake lies on the ground as it bends
export function lakeShape(q, n = 52, k = 13) { const P = [], C = [], I = []; for (let i = 0; i <= k; i++) for (let j = 0; j < n; j++) { const r = i / k * (q.r + 0.9), a = j / n * TAU, m = q.m + cos(a) * r, u = q.u + sin(a) * r, p = place(m / ZONE, u, q.high, true).p.sub(AT); P.push(p.x, p.y, p.z); C.push(cos(a) * r, sin(a) * r, m / ZONE); } for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, a + n, b, b, a + n, b + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('lie', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const f = q.m / RAD; g.boundingSphere = new THREE.Sphere(V(RAD * sin(f), 0, RAD * cos(f)), 34); return g; }
void floor; void sqrt;
