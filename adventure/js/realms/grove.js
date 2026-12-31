// THE GROVE, where everything starts. A little planet of terraces: the old tree on its hill at the top, a pond under a waterfall, blossoms, a tower of stone,
// old pillars, a hill with a hollow in it, and at the far end the place where the world tore off.
// Places are [metres from the tree, degrees around it]: 0 is where one starts and looks, 90 is to the left of that, 180 behind the tree
import { V, noise, step, clamp, mix } from '../world/field.js';
import { Terrace, edge } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { meadow, shade } from '../world/meadow.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt, atan2 } = Math, RAD = PI / 180;
export const GR = 22, HOME = V(10, 92, 16), T = new Terrace(GR);
export const at = (s, lo, h = 0) => T.dir(s, lo).multiplyScalar(GR + h);
export const gat = (la, lo, r = 1) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r);
// one step up is 1.5: a small jump. Two steps are 3: the great jump. Four steps nobody can jump
export const ONE = 1.5;
export const GS = {  start: [10.4, -4], camp: [9.4, 74], pond: [26.5, -44], isle: [28.2, -45], orchard: [30, 72], stairs: [36, 140], ruin: [31, -128], hill: [45, -8], end: [GR * PI, 0], edge: [56, -8], fall: [16.2, -44], north: [27, 184] };
// ---------- THE HILL OF THE TREE
export const crown = T.land([0, 0], 2 * ONE, [[0, 13.2], [28, 12], [52, 12.8], [80, 12.6], [115, 11.4], [150, 12.4], [185, 12.8], [215, 11.6], [245, 12.6], [275, 11.8], [300, 13.6], [316, 15.8], [332, 13.8]], { name: 'crown' });
const root = T.land([0, 0], 3 * ONE, [[0, 5.9], [40, 6.4], [80, 5.7], [120, 6.9], [160, 7.2], [200, 6.5], [240, 7.2], [280, 6.7], [316, 5.2], [340, 5.8]], { name: 'root' });
T.ramp(root, [[4.7, 88], [5.4, 98], [7.2, 114], [9.6, 134]], 2 * ONE, 1.15, { name: 'up' });
T.ramp(crown, [[11, -12], [21.5, -18], [23, -18.6]], 0, 1.9, { name: 'south' });
T.ramp(crown, [[10.8, 68], [20.4, 71]], 0, 1.9, { name: 'east' });
T.ramp(crown, [[10.6, 196], [22.4, 200]], 0, 1.9, { name: 'north' });
// ---------- THE POND: a waterfall behind, stones to hop on, an island with a bell
export const POOLS = [{ d: T.dir(...GS.pond), r: 9.4, high: -0.42, name: 'pond' }, { d: T.dir(...GS.end), r: 10.6, high: -3.3, name: 'end' }];
export const STONES = [[25.6, -24.6, 0.25, 1.1], [28.6, -28.6, 0.6, 1.05], [30.6, -34.8, 0.95, 1.05]].map(([s, lo, h, r]) => { T.land([s, lo], h, r, { wild: 0.05, rough: 0.4 }); return { d: T.dir(s, lo), r, h }; });
T.land(GS.isle, ONE, [[0, 2.5], [60, 2.7], [120, 2.3], [180, 2.6], [240, 2.9], [300, 2.4]], { name: 'isle' });
// ---------- THE BLOSSOMS: two broad steps
const low = T.land(GS.orchard, ONE, [[0, 7.4], [40, 7], [80, 7.8], [125, 7], [160, 5.6], [195, 5.4], [230, 7.2], [270, 8.2], [315, 7]], { name: 'orchard' });
const upper = T.land([29, 84], 2 * ONE, [[0, 4.4], [50, 3.6], [100, 3.7], [150, 4], [200, 3.7], [250, 4.4], [310, 4.8]], { name: 'orchard2' });
T.ramp(low, [[27, 71.4], [20.2, 71]], 0, 1.7); T.ramp(upper, [[30, 82.5], [31.8, 81], [32.9, 77], [32.9, 70], [32.6, 62]], ONE, 1.35); T.ramp(low, [[35.4, 83], [35.2, 101]], 0, 1.7);
// ---------- THE GIANT'S STAIRS: two broad steps, then three pillars around the tower
T.land([36, 140], ONE, [[0, 8], [45, 7.4], [90, 8.2], [135, 7.6], [180, 7.2], [225, 7.8], [270, 8.4], [315, 7.4]], { name: 'stairs1' });
T.land([36.4, 141.5], 2 * ONE, [[0, 6], [45, 5.6], [90, 5.8], [135, 5.8], [180, 5.4], [225, 5.4], [270, 5.4], [315, 5.8]], { name: 'stairs2' });
export const TOWER = [36.6, 142.5]; T.land(TOWER, 6 * ONE, [[0, 2.3], [60, 2.5], [120, 2.2], [180, 2.4], [240, 2.5], [300, 2.2]], { name: 'tower', under: 0.06 });
const tf = T.frame(...TOWER), around = (a, r) => { const d = T.near(tf, cos(a * RAD) * r, sin(a * RAD) * r); return [Math.acos(d.y) * GR, atan2(d.x, d.z) / RAD]; };
export const PILLARS = [[205, 4.3, 3], [138, 4.4, 4], [70, 4.4, 5]].map(([a, r, h]) => { const p = around(a, r); T.land(p, h * ONE, 1.2, { wild: 0.05, rough: 0.4, under: 0.07 }); return { at: p, h: h * ONE }; });
// ---------- THE OLD STONES
const old = T.land(GS.ruin, ONE, [[0, 7], [45, 6.6], [90, 7.2], [135, 7], [180, 6.4], [225, 6.8], [270, 7.3], [315, 6.7]], { name: 'ruin', rough: 0.5 });
T.ramp(old, [[28, -136], [26, -141.5], [22.6, -152]], 0, 1.7); T.ramp(old, [[34.4, -121.8], [42, -112.4]], 0, 1.6);
// ---------- THE HOLLOW HILL
T.land(GS.hill, 4 * ONE, [[0, 7.4], [40, 7.8], [80, 7.4], [120, 7.8], [160, 7.5], [200, 7.6], [240, 7.2], [280, 7.8], [320, 7.2]], { name: 'hill' });
T.land([44.9, 14.4], 3 * ONE, 1.9, { wild: 0.12 }); T.land([41, 18.4], 2 * ONE, 2.1, { wild: 0.12 }); T.land([36.8, 17.6], ONE, 2.2, { wild: 0.12 });
// ---------- THE EDGE: the land was torn off here
T.land(GS.end, -4.9, [[0, 10.6], [30, 10.1], [60, 10.9], [95, 10.3], [130, 11], [165, 10.5], [200, 10.2], [235, 11], [270, 10.2], [300, 10.8], [330, 10.2]], { name: 'bowl', cut: true, under: 0.1 });
T.ramp({ top: 0, sd: (u, v) => Math.acos(clamp(v, -1, 1)) * -GR + 58.2 < 0 ? 1 : -1 }, [[56.6, 146], [59.4, 160], [61.2, 178], [62.3, 198], [62.9, 220]], -4.6, 1.5, { name: 'out' });
// a flat step high over the open land, for whoever looks for it
T.land([45.5, 96], 2 * ONE, 3, { wild: 0.14, name: 'look' }); T.land([44, -62], ONE, 3.6, { wild: 0.14, name: 'fern' }); T.land([46.6, -66], 2 * ONE, 2.1, { wild: 0.1, name: 'fern2' });
// small rises in the open meadows between the landmarks, so that every side of the ball has something to climb
T.land([45.1, -160], ONE, 4.8, { wild: 0.1, name: 'rise1' }); T.land([45.9, -158], 2 * ONE, 2.8, { wild: 0.12, name: 'rise1b' }); T.land([31, -93.5], ONE, 3.3, { wild: 0.12, name: 'rise2' }); T.land([19.4, 114], ONE, 3.6, { wild: 0.12, name: 'rise4' }); T.land([49.3, 163], ONE, 2.9, { wild: 0.12, name: 'rise5' });
// ---------- WHAT FLOATS: islands over the bowl, and one by the old stones. [metres from the tree, degrees, how high the top is, how wide]
const E = GR * PI; export const ISLES = [[E - 7.9, 22, 0.4, 1.4], [E - 7.1, 59, 1.05, 1.35], [E - 6.3, 98, 1.7, 1.3], [E - 5.7, 139, 2.35, 1.3], [E, 0, 3, 3], [E - 6.4, -72, 1.6, 1.1], [E - 7.6, -112, 0.8, 1.05]].map(([s, lo, top, r]) => ({ s, lo, d: T.dir(s, lo), top: GR + top, r }));
export const FLOAT = [[26.2, -107, 3, 1.35], [23.4, -98, 4.5, 1.3], [21.2, -86, 5.6, 1.9]].map(([s, lo, top, r]) => ({ s, lo, d: T.dir(s, lo), top: GR + top, r }));
const ALL = [...ISLES, ...FLOAT], taper = (deep, r) => r * (1 - 0.16 * deep - 0.84 * deep ** 2.6) + 0.02; for (const q of ALL) T.afloat({ at: [q.s, q.lo], r: q.r, top: q.top - GR, prof: y => taper(clamp(y / (q.r * 1.7)), q.r) - q.r });
const isles = (x, y, z, l) => { let best = 9; for (const q of ALL) { const c = x * q.d.x + y * q.d.y + z * q.d.z; if (c < 8) continue; const v = c - q.top + (l * l - c * c) / (2 * GR), w = sqrt(max(0, l * l - c * c)); if (w > q.r + 4 || v > 4) { best = min(best, max(w - q.r, v)); continue; } const deep = clamp(-v / (q.r * 1.7)), r = taper(deep, q.r); best = min(best, edge((w - r) * 0.8, max(v, (-v - q.r * 1.72) * 0.8), 0.1)); } return best; };
// ---------- THE HOLLOW in the hill: a way in, a round room with a hole in its roof, a way out; and a niche behind the waterfall
const seg = (x, y, z, a, b) => { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, k = clamp(((x - a.x) * X + (y - a.y) * Y + (z - a.z) * Z) / (X * X + Y * Y + Z * Z)); return hypot(x - a.x - X * k, y - a.y - Y * k, z - a.z - Z * k); };
const TA = at(34.6, -8, 1.25), TM = at(45, -8, 1.3), TB = at(55.4, -8, 1.25), ROOM = at(45, -8, 1.7), SKY = at(45, -8, 9), NA = at(17, -44, 0.95), NB = at(12.6, -44, 0.95);
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const hollow = (x, y, z) => { const r = hypot(x - ROOM.x, y - ROOM.y, z - ROOM.z); if (r > 15) return r - 13; return min(smin(min(seg(x, y, z, TA, TM), seg(x, y, z, TM, TB)) - 1.75, r - 4.1, 0.8), seg(x, y, z, ROOM, SKY) - 1.15); };
const flue = (x, y, z) => seg(x, y, z, ROOM, SKY);
const niche = (x, y, z) => seg(x, y, z, NA, NB) - 1.45;
// the brook: a shallow bed from the roots to the edge, where it falls into the pond
export const BROOK = [[6.1, -44], [9, -47], [12, -42], [14.6, -44], [17.6, -44]].map(q => at(q[0], q[1], 2 * ONE + 1.72)); const brook = (x, y, z) => { let b = 9; for (let i = 0; i < 4; i++) b = min(b, seg(x, y, z, BROOK[i], BROOK[i + 1])); return b - 2.2; };
T.afloat({ at: GS.hill, r: 1.36, top: 4 * ONE, cut: true, deep: 0.62, prof: y => 0.02 - 0.5 * y }); // the rim of the hole in the roof
// ---------- THE OPEN LAND between it all: nearly flat, with soft swells one never slips on; two bowls hold the water
const FOOT = T.dir(19, -44); export const base = (u, v, w) => { let h = 0.16 * noise(u * 3.2 + 4, v * 3.2, w * 3.2) + 0.05 * noise(u * 8, v * 8 + 3, w * 8); { const p = POOLS[0].d, a = Math.acos(clamp(p.x * u + p.y * v + p.z * w, -1, 1)) * GR; if (a < 13) { const b = Math.acos(clamp(FOOT.x * u + FOOT.y * v + FOOT.z * w, -1, 1)) * GR, e = min(a - 8.6, b - 4.4) + 0.7 * noise(u * 6, v * 6 + 2, w * 6); h = h * step(0, 3, e) - 2 * (1 - step(-4.6, 1.6, e)); } } return h; };
export const home = {
  at: HOME, reach: 32, cell: 0.4, wide: 0.9, stretch: 1.5,
  pull: (x, y, z) => hypot(x, y, z) - GR,
  far(x, y, z) {
    const l = hypot(x, y, z) || 1e-6; if (l > GR + 13) return l - GR - 9.4; if (l < GR - 9) return l - GR + 7; const u = x / l, v = y / l, w = z / l;
    const ground = base(u, v, w); let d = T.far(u, v, w, l, ground); if (d < 3) { const t = hollow(x, y, z); if (t < 3) d = edge(d, min(-t, l - GR - ground), l > GR + 4.6 && flue(x, y, z) < 3 ? 0.4 : 0.16); const n = niche(x, y, z); if (n < 3) d = edge(d, min(-n, l - GR + 0.62), 0.16); if (v > 0.6) { const b = brook(x, y, z); if (b < 3) d = edge(d, -b, 0.12); } } if (v < -0.7 || v > 0.2) d = min(d, isles(x, y, z, l)); return d;
  },
};
// ---------- THE WAYS: they lead from one landmark to the next, and round again
export const WAYS = [
  [[4.2, 86], [5.4, 100], [7.2, 114], [9.6, 134], [10.6, 112], GS.camp], [GS.camp, [10.2, 36], GS.start], [GS.start, [11, -12], [21.5, -18], [24, -19]], [[24, -19], [29, -13], [36, -9], [45, -8], GS.edge], [[23.4, -18.6], [24.6, -23.6]],
  [GS.camp, [10.8, 68], [21, 71], [27, 71.4], [29.4, 66], [32.6, 63], [32.9, 70], [32.9, 77], [31.8, 81], [29.4, 84]], [[32.6, 63], [35.4, 65.6], [36.3, 74], [35.8, 84], [35.2, 101], [35, 112], [34.4, 118]],
  [[35.3, 102.5], [38, 97], [41, 86], [49.6, 52], [55, 24], [56, 6], GS.edge], [GS.camp, [10.4, 112], [10.2, 160], [10.6, 196], [21.4, 200], [24.4, 206]], [[24.4, 206], [26, 180], [28.6, 162]], [[24.4, 206], [23, 209], [26, 218.5], [28, 224], [31, 232], [34.4, 238.2], [42, 247.6], [45, 262], [50, 282], [53.4, 316], [55, 338], GS.edge],
];
const bend = l => { const o = []; for (let i = 0; i < l.length - 1; i++) { const a = T.dir(...l[i]), b = T.dir(...l[i + 1]), n = Math.ceil(a.angleTo(b) / 0.12); for (let j = 0; j < n; j++) o.push([a.clone().lerp(b, j / n).normalize(), a.clone().lerp(b, (j + 1) / n).normalize()]); } return o; }, SEGS = WAYS.flatMap(bend), A = V(), U = V();
export const wayFar = u => { let best = 0.2; for (const [a, b] of SEGS) { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, x = u.x - a.x, y = u.y - a.y, z = u.z - a.z; if (x * x + y * y + z * z > 0.25) continue; const k = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)), d = (x - X * k) ** 2 + (y - Y * k) ** 2 + (z - Z * k) ** 2; if (d < best) best = d; } return sqrt(best) * GR; };
const away = (u, q) => Math.acos(clamp(A.copy(u).dot(T.dir(...q)), -1, 1)) * GR;
export const inHill = (x, y, z) => hollow(x, y, z);
// which land it is
export const landAt = p => { const l = p.length(); U.copy(p).multiplyScalar(1 / l); const wob = noise(U.x * 5, U.y * 5, U.z * 5) * 1.2; return { pink: 1 - step(7.2, 9.4, away(U, GS.orchard) + wob), pond: away(U, GS.pond) + wob * 0.4, stairs: away(U, GS.stairs), ruin: away(U, GS.ruin), dark: away(U, GS.hill) < 7.6 ? 1 - step(0.2, 0.9, hollow(p.x, p.y, p.z)) : 0, creek: brook(p.x, p.y, p.z), end: GR * PI - Math.acos(clamp(U.y, -1, 1)) * GR, wood: 0, way: wayFar(U), high: l - GR, tree: Math.acos(clamp(U.y, -1, 1)) * GR, hill: away(U, GS.hill) }; };
home.paint = p => {
  const z = landAt(p), isle = z.end < 11 && isles(p.x, p.y, p.z, p.length()) < 0.3, plaza = min(away(U, GS.camp) - 1.7, away(U, GS.start) - 1.1), over = z.hill < 8 && z.high > 2 && z.dark < 0.5;
  const way = isle || over || (z.end < 11 ? 1 : 0) ? 0 : clamp(1.05 - max(0, min(z.way, plaza + 0.75)) * 0.62), sand = isle ? 0 : max(z.high > 1.9 && z.high < 2.97 && z.creek < 0.2 ? 1 : 0, (1 - step(-0.05, 0.42, z.high + 0.18)) * (z.pond < 13 ? 1 : 0), z.end < 12.5 && z.high < -1 ? 1 : 0);
  return [way, sand, -z.pink, z.dark * (1 - step(4.4, 5.5, z.high))];
};
// how it is drawn: its own ground, and the skin of the cliffs over it
home.look = () => { const m = meadow(); return { ground: m.ground, dress: g => shade(g, home.far), skin: () => [skins(T, home.far, { open: (x, y, z) => min(flue(x, y, z) < 2.4 && hypot(x, y, z) > GR + 3.4 ? 9 : hollow(x, y, z), niche(x, y, z), y > 9 ? brook(x, y, z) : 9), base }), m.skin] }; };
export const onGrove = p => p.distanceTo(HOME) < 38;
