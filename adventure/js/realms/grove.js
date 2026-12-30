// THE GROVE, where everything starts. A whole little planet: the old tree on top, its roots all around, and at the far end the place where the world tore off
import { V, join, meet, noise, step, clamp, mix } from '../world/field.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt, atan2 } = Math;
export const GR = 19, HOME = V(10, 92, 16);
export const gat = (la, lo, r = 1) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r);
const lift = (la, lo, r, h, s = 0.8) => ({ d: gat(la, lo), r, h, s });
// ---------- WHAT LIES WHERE: [latitude, longitude]. The tree stands at the top, one starts at its foot
export const GS = { start: [1.08, 0], camp: [1.17, 1.25], pond: [0.42, -0.78], orchard: [0.32, 1.05], stairs: [0.1, 2.55], ruin: [0.2, -2.25], tunnel: [-0.34, -0.1], edge: [-0.98, 1.2], end: [-PI / 2, 0], arch: [0.02, -1.28] };
const LIFTS = [
  lift(PI / 2, 0, 6.6, 1.2, 0.3),                                                                       // the hill of the tree
  lift(...GS.pond, 7.6, -1.9, 0.5), lift(...GS.pond, 1.9, 2.75, 0.72),                                  // the pond and its island
  lift(0.32, 1.0, 7.5, 1.7, 0.25), lift(-0.02, 1.32, 5, 1.3, 0.25), lift(0.62, 1.42, 4.2, 1.2, 0.3),    // the hills of the orchard
  lift(0.08, 2.55, 6.6, 2.3, 0.86), lift(0.11, 2.62, 4.7, 2.25, 0.86), lift(0.14, 2.69, 2.7, 2.2, 0.84), lift(0.34, 2.28, 1.5, 1.2, 0.8), // the giant's stairs
  lift(...GS.ruin, 6.4, 0.9, 0.78),                                                                     // the old stones
  lift(-0.32, -0.56, 5.6, 2.5, 0.4), lift(-0.35, -0.1, 6.4, 4.5, 0.45), lift(-0.3, 0.36, 5.2, 2.2, 0.4),   // the ridge with the tunnel
  lift(-0.55, 2.4, 5, 1.8, 0.35), lift(-0.5, -1.35, 5.4, 1.9, 0.3), lift(-0.75, -2.35, 3.6, 2.2, 0.7), lift(0.62, 2.9, 3.6, 1.1, 0.5), lift(-0.2, -1.95, 3, 1.4, 0.7), lift(0.55, -1.5, 3, 1.0, 0.6),
  lift(-PI / 2, 0, 10.6, -4.6, 0.36),                                                                   // the bowl where the land was torn off
];
// stepping stones over the pond
export const STONES = [[0.7, -0.5], [0.6, -0.57], [0.51, -0.66]].map(q => ({ d: gat(...q), r: 0.92, h: 1.95, s: 0.84 })); LIFTS.push(...STONES);
// the roots: three go all the way round to the far end, the others end near the tree. [longitude, how far down, how wide, how high]
const ROOTS = [[1.8, -1.35, 0.85, 0.72], [-3.05, -1.3, 0.8, 0.7], [-1.68, -1.35, 0.85, 0.72], [0.62, 0.86, 0.8, 0.8], [-0.62, 0.95, 0.75, 0.75], [2.45, 0.7, 0.8, 0.8], [-2.4, 0.75, 0.8, 0.8]];
const WU = V(); const rootAt = (u, v, w) => { const la = Math.asin(clamp(v, -1, 1)), lo = atan2(u, w), c = cos(la); let best = 0; for (const [l, end, wide, high] of ROOTS) { if (la < end - 0.05) continue; let e = lo - l; e -= Math.round(e / (2 * PI)) * 2 * PI; if ((abs(e) - 0.16) * max(c, 0.12) * GR > wide * 1.3) continue; let d = lo - (l + 0.1 * sin(la * 7 + l * 3) + 0.05 * sin(la * 15 + l)); d -= Math.round(d / (2 * PI)) * 2 * PI; const far = abs(d) * max(c, 0.12) * GR, thin = mix(0.42, 1, step(end, 1.3, la)), k = 1 - step(0.12, 1, far / (wide * thin * 1.5)); best = max(best, k * high * thin * step(end - 0.05, end + 0.12, la) * (1 + 0.6 * step(1.1, 1.4, la))); } return best > 0.05 ? best * (0.42 + 0.58 * step(0.9, 2.3, wayFar(WU.set(u, v, w)))) : best; };
const rise = (x, y, z) => { let h = 0; for (const q of LIFTS) { const c = q.d.x * x + q.d.y * y + q.d.z * z; if (c < 0.7) continue; const a = sqrt(max(0, 2 - 2 * c)) * GR / q.r; if (a > 1.2) continue; const s = q.s * 0.9, rough = q.r < 1.2 ? 0 : 1; h += q.h * (1 - step(s, 1.08, a + rough * (0.09 * sin(x * 13 + y * 9) + 0.06 * sin(z * 15 + y * 11 + 1) + 0.03 * sin(x * 31 + z * 27)))); } return h; };
// the islands over the bowl: [distance from the middle, longitude, how high the top lies, how wide]
export const ISLES = [[9.2, 1.2, 0.35, 1.5], [7.3, 1.52, 1.05, 1.25], [6.3, 1.98, 1.8, 1.15], [5.6, 2.52, 2.6, 1.2], [4.5, 3.15, 3.3, 1.1], [0, 0, 3.9, 2.9], [6.9, -0.6, 2.2, 1.0], [7.9, -2.0, 1.4, 0.9]].map(([w, lo, top, r]) => { const la = -PI / 2 + w / GR; return { la, lo, d: gat(la, lo), top: GR + top, r }; });
const isles = (x, y, z, l) => { let best = 9; for (const q of ISLES) { const c = x * q.d.x + y * q.d.y + z * q.d.z; if (c < 8) continue; const v = c - q.top, w = sqrt(max(0, l * l - c * c)), an = atan2(x - q.d.x * c, z - q.d.z * c), deep = clamp(-v / (q.r * 1.75)), r = q.r * (1 + 0.1 * sin(an * 3 + q.lo) + 0.05 * sin(an * 7) * (1 - deep)) * (sqrt(max(0, 1 - deep * deep * 0.96)) * (1 - 0.3 * deep) + 0.07 * noise(x * 1.1, y * 1.1, z * 1.1) * step(0.05, 0.3, deep) * 2); best = min(best, meet(v + 0.05 * w * w / q.r + 0.12 * noise(x * 0.9, y * 0.9, z * 0.9), max((w - r) * 0.72, (-v - q.r * 1.75) * 0.8), 0.4)); } return best; };
// the tunnel: from the wood side under the ridge to the other side
const TA = gat(0.02, -0.06, GR + 1.55), TM = gat(-0.34, -0.12, GR + 1.45), TB = gat(-0.72, -0.08, GR + 1.55);
const seg = (x, y, z, a, b) => { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, k = clamp(((x - a.x) * X + (y - a.y) * Y + (z - a.z) * Z) / (X * X + Y * Y + Z * Z)); return hypot(x - a.x - X * k, y - a.y - Y * k, z - a.z - Z * k); };
const tunnel = (x, y, z) => min(seg(x, y, z, TA, TM), seg(x, y, z, TM, TB));
// a bow of rock over the way to the old stones
const AR = (() => { const u = gat(...GS.arch), t = gat(GS.arch[0], GS.arch[1] + PI / 2).setY(0).normalize(), side = V().crossVectors(u, V(0.25, 1, 0.1)).normalize(), z = V().crossVectors(u, side).normalize(); return { u, side, z, t, at: u.clone().multiplyScalar(GR - 0.2) }; })();
const bow = (x, y, z) => { const a = x - AR.at.x, b = y - AR.at.y, c = z - AR.at.z; if (a * a + b * b + c * c > 60) return 9; const h = a * AR.u.x + b * AR.u.y + c * AR.u.z, s = a * AR.side.x + b * AR.side.y + c * AR.side.z, w = a * AR.z.x + b * AR.z.y + c * AR.z.z, an = atan2(h, s); return hypot(hypot(s * 0.95, h * 0.84) - 3.25, w * 0.82) - 0.86 - 0.24 * sin(an * 5 + 1) * 0.6 - 0.18 * noise(x * 0.9, y * 0.9, z * 0.9); };
// the two waters: where, how far the shore, how high the water stands. The ground around them never lies lower than that
export const POOLS = [{ d: gat(...GS.pond), r: 6.7, high: -0.72 }, { d: gat(...GS.end), r: 6.9, high: -2.95 }];
const rim = (h, u, v, w) => { for (const q of POOLS) { const c = q.d.x * u + q.d.y * v + q.d.z * w; if (c < 0.7) continue; const e = sqrt(max(0, 2 - 2 * c)) * GR - q.r + noise(u * 5, v * 5 + 2, w * 5) * 0.6; if (e < -1.2 || e > 4.5) continue; const f = q.high + 0.3 - 3 * (1 - step(-1.2, 0.5, e)) - 3 * step(1.2, 4.5, e), k = clamp(0.5 + (h - f) / 1.2); h = mix(f, h, k) + 0.6 * k * (1 - k); } return h; };
export const home = {
  at: HOME, reach: 27, cell: 0.35, wide: 0.9, stretch: 1.15,
  pull: (x, y, z) => hypot(x, y, z) - GR,
  far(x, y, z) {
    const l = hypot(x, y, z) || 1e-6; if (l > GR + 12) return l - GR - 9.2; if (l < GR - 8) return l - GR + 7; const u = x / l, v = y / l, w = z / l;
    const calm = 1 - 0.75 * step(0.93, 0.985, v), h = rim(rise(u, v, w) + rootAt(u, v, w) + (noise(u * 2.6 + 4, v * 2.6, w * 2.6) * 0.95 + noise(u * 7.5, v * 7.5 + 3, w * 7.5) * 0.26) * calm, u, v, w);
    let d = (l - GR - h) * 0.78; const b = bow(x, y, z); if (b < 3) d = join(d, b, 0.9); const t = tunnel(x, y, z); if (t < 4) d = meet(d, 1.95 + 0.16 * noise(x * 0.8, y * 0.8, z * 0.8) - t, 0.7); if (v < -0.75) d = min(d, isles(x, y, z, l)); return d;
  },
};
// ---------- THE WAYS
const WAYS = [
  [GS.start, [0.95, -0.22], [0.82, -0.4]], [GS.start, [1.06, 0.45], [0.86, 0.72], [0.55, 0.9], [0.32, 1.05], [0.18, 1.5], [0.12, 1.95], [0.1, 2.2]],
  [[0.18, 1.5], [-0.15, 1.62], [-0.5, 1.5], [-0.8, 1.3], GS.edge], [GS.start, [1.2, -0.6], [1.02, -1.15], [0.72, -1.4], [0.42, -1.75], [0.25, -2.0]], [[0.42, -1.75], [0.2, -1.42], GS.arch, [-0.2, -1.1], [-0.6, -0.8], [-0.86, -0.3]],
  [GS.start, [0.75, 0.08], [0.4, 0.02], [0.05, -0.05], [-0.34, -0.11], [-0.72, -0.07], [-0.92, 0.35], GS.edge], [[0.1, 2.2], [0.34, 2.1], [0.75, 2.4], [1.12, 2.0], GS.camp],
];
const bend = l => { const o = []; for (let i = 0; i < l.length - 1; i++) { const a = gat(...l[i]), b = gat(...l[i + 1]), n = Math.ceil(a.angleTo(b) / 0.16); for (let j = 0; j < n; j++) o.push([a.clone().lerp(b, j / n).normalize(), a.clone().lerp(b, (j + 1) / n).normalize()]); } return o; }, SEGS = WAYS.flatMap(bend), T = V(), U = V();
export const wayFar = u => { let best = 81; for (const [a, b] of SEGS) { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, x = u.x - a.x, y = u.y - a.y, z = u.z - a.z; if (x * x + y * y + z * z > 0.2) continue; const k = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)), d = (x - X * k) ** 2 + (y - Y * k) ** 2 + (z - Z * k) ** 2; if (d < best) best = d; } return sqrt(best) * GR; };
const away = (u, q) => T.copy(u).sub(gat(...q)).length() * GR;
// which land it is: pink under the blossom trees, sand at the water, stone on the stairs, old meadow at the ruins, dark in the tunnel
export const landAt = p => { const l = p.length(); U.copy(p).multiplyScalar(1 / l); const wob = noise(U.x * 5, U.y * 5, U.z * 5) * 1.8; return { pink: 1 - step(6.2, 8.4, away(U, GS.orchard) + wob), pond: away(U, GS.pond) + wob * 0.5, stairs: away(U, [0.11, 2.6]), ruin: away(U, GS.ruin) + wob, dark: 1 - step(2.0, 2.7, tunnel(p.x, p.y, p.z)), end: (Math.asin(clamp(U.y, -1, 1)) + PI / 2) * GR, wood: rootAt(U.x, U.y, U.z), way: wayFar(U) }; };
// paving lies only on the ground one walks on: never on roots, on the bow of rock, on the roof of the tunnel or on the islands. Dark is only what has a roof
home.paint = p => {
  const z = landAt(p), l = p.length(), isle = z.end < 10.4 && isles(p.x, p.y, p.z, l) < 0.35, tun = tunnel(p.x, p.y, p.z), roof = rise(U.x, U.y, U.z), over = bow(p.x, p.y, p.z) < 0.4 || (tun > 2.12 && tun < 6 && l > GR + 2.1), plaza = min(away(U, GS.start) - 2.0, away(U, GS.camp) - 2.1, away(U, GS.edge) - 1.4), wood = step(0.05, 0.13, z.wood);
  const way = isle || over ? 0 : clamp(1.04 - min(z.way, max(0, plaza + 0.8)) * 0.62) * (1 - wood), sand = max(1 - step(6.6, 8.3, z.pond), isle ? 0 : 1 - step(5.8, 7.6, z.end));
  return [way, wood > 0.03 ? -wood : sand * (z.pond < 2.2 ? 0 : 1), isle ? 0 : -z.pink, z.dark * step(2.9, 3.5, roof)];
};
export const onGrove = p => p.distanceTo(HOME) < 34;
