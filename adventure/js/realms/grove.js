// THE GROVE, where everything starts. A little planet of terraces: the old tree on its hill at the top, a pond under a waterfall, blossoms, a tower of stone,
// old pillars, a hill with a hollow in it, and at the far end the place where the world tore off.
// Places are [metres from the tree, degrees around it]: 0 is where one starts and looks, 90 is to the left of that, 180 behind the tree
import { V, noise, step, clamp, mix } from '../world/field.js';
import { Terrace, edge } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { meadow, shade } from '../world/meadow.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt, atan2 } = Math, RAD = PI / 180;
export const GR = 38, HOME = V(16, 152, 28), T = new Terrace(GR);
export const at = (s, lo, h = 0) => T.dir(s, lo).multiplyScalar(GR + h);
export const gat = (la, lo, r = 1) => V(cos(la) * sin(lo) * r, sin(la) * r, cos(la) * cos(lo) * r);
// one step up is 1.5: a small jump. Three steps are the great jump, and four are the very most. Six steps (9 m) nobody can jump: there one needs a friend
export const ONE = 1.5;
export const GS = { start: [18, -4], camp: [16, 74], pond: [46, -44], isle: [49, -42], spring: [50.5, -56.5], orchard: [52, 72], stairs: [62, 140], ruin: [54, -128], hill: [78, -8], end: [GR * PI, 0], edge: [99, -8], fall: [28, -44], north: [47, 184], marsh: [76, 42], shelf: [84, 98], plateau: [88, 214], wood: [74, -92], glade: [88, -78] };
const big = (k, l) => l.map(([a, r]) => [a, r * k]);
// ---------- THE HILL OF THE TREE
export const crown = T.land([0, 0], 3 * ONE, big(1.684, [[0, 13.2], [28, 12], [52, 12.8], [80, 12.6], [115, 11.4], [150, 12.4], [185, 12.8], [215, 11.6], [245, 12.6], [275, 11.8], [300, 13.6], [316, 15.8], [332, 13.8]]), { name: 'crown' });
const root = T.land([0, 0], 4 * ONE, big(1.5, [[0, 5.9], [40, 6.4], [80, 5.7], [120, 6.9], [160, 7.2], [200, 6.5], [240, 7.2], [280, 6.7], [316, 5.2], [340, 5.8]]), { name: 'root' });
T.ramp(root, [[7, 88], [8.2, 98], [11.4, 114], [15, 132]], 3 * ONE, 1.5, { name: 'up' });
T.ramp(crown, [[18.5, -12], [35, -18], [39, -18.6]], 0, 2.5, { name: 'south' }); T.ramp(crown, [[18, 68], [34, 71]], 0, 2.5, { name: 'east' }); T.ramp(crown, [[18, 196], [38, 200]], 0, 2.5, { name: 'north' });
// ---------- THE POND: a waterfall behind, and an island so high that only water itself can lift one up there
export const POOLS = [{ d: T.dir(...GS.pond), r: 16.4, high: -0.42, name: 'pond' }, { d: T.dir(...GS.end), r: 18.4, high: -5.2, name: 'end' }];
export const STONES = [[46.5, -69, 0.3, 1.5], [49.2, -64, 0.6, 1.4], [35.5, -30.5, 0.35, 1.4], [37.5, -37, 0.5, 1.3], [41.5, -41.5, 0.6, 1.3]].map(([s, lo, h, r]) => { T.land([s, lo], h, r, { wild: 0.05, rough: 0.4 }); return { d: T.dir(s, lo), r, h }; });
T.land(GS.spring, 0.75, 2.7, { wild: 0.08, name: 'spring' }); T.land(GS.isle, 7 * ONE, big(1.5, [[0, 2.5], [60, 2.7], [120, 2.3], [180, 2.6], [240, 2.9], [300, 2.4]]), { name: 'isle', under: 0.08 });
// ---------- THE BLOSSOMS: three broad steps
const low = T.land(GS.orchard, ONE, big(1.66, [[0, 7.4], [40, 7], [80, 7.8], [125, 7], [160, 5.6], [195, 5.4], [230, 7.2], [270, 8.2], [315, 7]]), { name: 'orchard' });
const upper = T.land([50.4, 84], 2 * ONE, big(1.7, [[0, 4.4], [50, 3.6], [100, 3.7], [150, 4], [200, 3.7], [250, 4.4], [310, 4.8]]), { name: 'orchard2' }); T.land([51, 88], 3 * ONE, 3.6, { wild: 0.14, name: 'orchard3' });
T.ramp(low, [[46, 71.4], [35, 71]], 0, 2.2); T.ramp(upper, [[51, 79], [55, 75], [57, 68], [56, 60]], ONE, 1.7); T.ramp(low, [[61, 83], [61, 101]], 0, 2.2);
// ---------- THE GIANT'S STAIRS: two broad steps, a first pillar that is far too high, and from there three more around the tower
T.land([62, 140], ONE, big(1.95, [[0, 8], [45, 7.4], [90, 8.2], [135, 7.6], [180, 7.2], [225, 7.8], [270, 8.4], [315, 7.4]]), { name: 'stairs1' });
T.land([62.6, 141.5], 2 * ONE, big(2.05, [[0, 6], [45, 5.6], [90, 5.8], [135, 5.8], [180, 5.6], [225, 5.9], [270, 5.4], [315, 5.8]]), { name: 'stairs2' });
export const TOWER = [63, 142.5]; T.land(TOWER, 12 * ONE, big(1.55, [[0, 2.3], [60, 2.5], [120, 2.2], [180, 2.4], [240, 2.5], [300, 2.2]]), { name: 'tower', under: 0.03 });
const tf = T.frame(...TOWER); export const around = (a, r) => { const d = T.near(tf, cos(a * RAD) * r, sin(a * RAD) * r); return [Math.acos(d.y) * GR, atan2(d.x, d.z) / RAD]; };
export const PILLARS = [[205, 7.4, 8, 2.4], [138, 7.4, 9, 1.6], [68, 7.4, 10, 1.6], [0, 7.2, 11, 1.6]].map(([a, r, h, wide]) => { const p = around(a, r); T.land(p, h * ONE, wide, { wild: 0.05, rough: 0.4, under: 0.035 }); return { at: p, h: h * ONE, a, r, wide }; });
// ---------- THE OLD STONES
const old = T.land(GS.ruin, ONE, big(1.6, [[0, 7], [45, 6.6], [90, 7.2], [135, 7], [180, 6.4], [225, 6.8], [270, 7.3], [315, 6.7]]), { name: 'ruin', rough: 0.5 });
T.ramp(old, [[48, -136], [45, -143], [39, -153]], 0, 2.1); T.ramp(old, [[60, -121.8], [74, -112.4]], 0, 2);
// ---------- THE HOLLOW HILL: its garden on the roof cannot be reached from outside
T.land(GS.hill, 8 * ONE, big(1.62, [[0, 7.4], [40, 7.8], [80, 7.4], [120, 7.8], [160, 7.5], [200, 7.6], [240, 7.2], [280, 7.8], [320, 7.2]]), { name: 'hill', under: 0.1 });
// ---------- THE EDGE: the land was torn off here
T.land(GS.end, -7, big(1.74, [[0, 10.6], [30, 10.1], [60, 10.9], [95, 10.3], [130, 11], [165, 10.5], [200, 10.2], [235, 11], [270, 10.2], [300, 10.8], [330, 10.2]]), { name: 'bowl', cut: true, under: 0.1 });
T.ramp({ top: 0, sd: (u, v) => Math.acos(clamp(v, -1, 1)) * -GR + 100.6 < 0 ? 1 : -1 }, [[97.6, 146], [102.4, 160], [105.6, 178], [107.6, 198], [108.6, 222]], -6.7, 2.1, { name: 'out' });
// ---------- THE WIDE LAND, where it is worth to look around. The marsh: low tussocks between pools
for (const [s, lo, r] of [[72, 36, 2.6], [77.5, 40, 2.2], [80, 46, 2.8], [74, 48.5, 2.2], [69.5, 44, 1.9]]) T.land([s, lo], 0.75, r, { wild: 0.14, rough: 0.6 });
// the high shelf: a broad table of rock, and no way up that one can see
T.land(GS.shelf, 7 * ONE, big(1, [[0, 10], [40, 11.5], [85, 10.4], [130, 11.8], [175, 10.2], [220, 12], [265, 10.6], [315, 11.4]]), { name: 'shelf' }); T.land([85, 101], 8 * ONE, 4.6, { wild: 0.12, name: 'shelf2' }); T.land([72, 91], ONE, 3.6, { wild: 0.14 });
// the torn plateau in the far north
const torn = T.land(GS.plateau, 8 * ONE, big(1, [[0, 11], [35, 14], [80, 18], [120, 13.5], [165, 11.4], [205, 13], [260, 19], [310, 13]]), { name: 'plateau' }); T.land([86, 205], 9 * ONE, 5.2, { wild: 0.14, name: 'plateau2' }); void torn;
// the deep wood: banks and hollows, and a glade that one only finds when one goes round all of it
T.land([70, -97], ONE, big(1, [[0, 9], [60, 7], [120, 8.4], [180, 9.6], [240, 7.4], [300, 8.8]]), { name: 'wood1' }); T.land([72, -101], 2 * ONE, 4.6, { wild: 0.14 }); { const g = T.frame(...GS.glade); for (const [a, h] of [[0, 6], [45, 7], [90, 6], [135, 7], [180, 6], [225, 7], [270, 6]]) { const d = T.near(g, cos(a * RAD) * 9.4, sin(a * RAD) * 9.4); T.land([Math.acos(d.y) * GR, atan2(d.x, d.z) / RAD], h * ONE, 4.1, { wild: 0.16, name: 'glade' }); } }
// small rises in the open meadows, so that every side of the ball has something to climb
T.land([78, -160], ONE, 7.4, { wild: 0.1, name: 'rise1' }); T.land([79.4, -158], 2 * ONE, 4.6, { wild: 0.12, name: 'rise1b' }); T.land([52, -93.5], ONE, 5, { wild: 0.12, name: 'rise2' }); T.land([34, 116], ONE, 5.4, { wild: 0.12, name: 'rise4' }); T.land([60, 172], ONE, 4.8, { wild: 0.12, name: 'rise5' }); T.land([46, 30], ONE, 5.6, { wild: 0.14, name: 'rise6' }); T.land([47.5, 27], 2 * ONE, 3, { wild: 0.14 }); T.land([66, 15], ONE, 4.4, { wild: 0.14, name: 'rise7' }); T.land([66, -36], ONE, 5.4, { wild: 0.14, name: 'fern' }); T.land([68, -39], 2 * ONE, 3.2, { wild: 0.1 });
// ---------- WHAT FLOATS: islands over the bowl, and one by the old stones. [metres from the tree, degrees, how high the top is, how wide]
const E = GR * PI; export const ISLES = [[E - 13.6, 20, 0.2, 2], [E - 12.6, 57, 1.5, 1.8], [E - 11.4, 97, 3, 1.8], [E - 10.4, 139, 4.4, 1.9], [E, 0, 5.4, 4.6], [E - 11.4, -72, 2.6, 1.7], [E - 13.2, -112, 1.1, 1.6]].map(([s, lo, top, r]) => ({ s, lo, d: T.dir(s, lo), top: GR + top, r }));
export const FLOAT = [[46, -107, 3.6, 2], [41.5, -98, 6.4, 1.9], [38, -87, 9, 2.8], [66, -112, 17, 4.2], [60.5, -104.5, 19, 2], [88, 180, 21, 3.6]].map(([s, lo, top, r]) => ({ s, lo, d: T.dir(s, lo), top: GR + top, r }));
const ALL = [...ISLES, ...FLOAT], taper = (deep, r) => r * (1 - 0.16 * deep - 0.84 * deep ** 2.6) + 0.02; for (const q of ALL) T.afloat({ at: [q.s, q.lo], r: q.r, top: q.top - GR, prof: y => taper(clamp(y / (q.r * 1.7)), q.r) - q.r });
const isles = (x, y, z, l) => { let best = 9; for (const q of ALL) { const c = x * q.d.x + y * q.d.y + z * q.d.z; if (c < 14) continue; const v = c - q.top + (l * l - c * c) / (2 * GR), w = sqrt(max(0, l * l - c * c)); if (w > q.r + 4 || v > 4) { best = min(best, max(w - q.r, v)); continue; } const deep = clamp(-v / (q.r * 1.7)), r = taper(deep, q.r); best = min(best, edge((w - r) * 0.8, max(v, (-v - q.r * 1.72) * 0.8), 0.1)); } return best; };
// ---------- THE HOLLOW in the hill: a way in, a round room with a hole in its roof, a way out; and a niche behind the waterfall
const seg = (x, y, z, a, b) => { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, k = clamp(((x - a.x) * X + (y - a.y) * Y + (z - a.z) * Z) / (X * X + Y * Y + Z * Z)); return hypot(x - a.x - X * k, y - a.y - Y * k, z - a.z - Z * k); };
const TA = at(61, -8, 1.9), TM = at(78, -8, 2), TB = at(95, -8, 1.9), ROOM = at(78, -8, 3), SKY = at(78, -8, 15), NA = at(27.6, -44, 1.25), NB = at(20.6, -44, 1.25);
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const hollow = (x, y, z) => { const r = hypot(x - ROOM.x, y - ROOM.y, z - ROOM.z); if (r > 24) return r - 21; return min(smin(min(seg(x, y, z, TA, TM), seg(x, y, z, TM, TB)) - 2.5, r - 7, 1.2), seg(x, y, z, ROOM, SKY) - 2); };
const flue = (x, y, z) => seg(x, y, z, ROOM, SKY);
const niche = (x, y, z) => seg(x, y, z, NA, NB) - 1.9;
// the brook: a shallow bed from the roots to the edge, where it falls into the pond
export const BROOK = [[9.6, -44], [15, -47], [20, -42], [24.4, -44], [28.6, -44]].map(q => at(q[0], q[1], 3 * ONE + 1.72)); const brook = (x, y, z) => { let b = 9; for (let i = 0; i < 4; i++) b = min(b, seg(x, y, z, BROOK[i], BROOK[i + 1])); return b - 2.2; };
T.afloat({ at: GS.hill, r: 2.2, top: 8 * ONE, cut: true, deep: 0.62, prof: y => 0.02 - 0.5 * y }); // the rim of the hole in the roof
// ---------- THE OPEN LAND between it all: nearly flat, with soft swells one never slips on; two bowls hold the water
const FOOT = T.dir(31, -44); export const base = (u, v, w) => { let h = 0.16 * noise(u * 5.5 + 4, v * 5.5, w * 5.5) + 0.05 * noise(u * 14, v * 14 + 3, w * 14); { const p = POOLS[0].d, a = Math.acos(clamp(p.x * u + p.y * v + p.z * w, -1, 1)) * GR; if (a < 22) { const b = Math.acos(clamp(FOOT.x * u + FOOT.y * v + FOOT.z * w, -1, 1)) * GR, e = min(a - 15.4, b - 6) + 0.9 * noise(u * 9, v * 9 + 2, w * 9); h = h * step(0, 3, e) - 2.3 * (1 - step(-5.4, 1.6, e)); } } return h; };
export const home = {
  at: HOME, reach: 62, cell: 0.5, ball: GR - 2.6, wide: 0.9, stretch: 1.5,
  pull: (x, y, z) => hypot(x, y, z) - GR,
  far(x, y, z) {
    const l = hypot(x, y, z) || 1e-6; if (l > GR + 25) return l - GR - 22; if (l < GR - 12) return l - GR + 9.6; const u = x / l, v = y / l, w = z / l;
    const ground = base(u, v, w); let d = T.far(u, v, w, l, ground); if (d < 3) { const t = hollow(x, y, z); if (t < 3) d = edge(d, min(-t, l - GR - ground), l > GR + 9.6 && flue(x, y, z) < 4 ? 0.4 : 0.16); const n = niche(x, y, z); if (n < 3) d = edge(d, min(-n, l - GR + 0.62), 0.16); if (v > 0.6) { const b = brook(x, y, z); if (b < 3) d = edge(d, -b, 0.12); } } if (v < -0.72 || v > -0.72 && l > GR + 1) d = min(d, isles(x, y, z, l)); return d;
  },
};
// ---------- THE WAYS: they lead from one landmark to the next, and round again
export const WAYS = [
  [[7, 86], [8.2, 100], [11.4, 114], [15, 132], [18.3, 112], GS.camp], [GS.camp, [17.6, 36], GS.start], [GS.start, [18.5, -12], [35, -18], [40, -19]], [[40, -19], [50, -14], [62, -9], [78, -8], GS.edge], [[40, -19], [36.5, -27]], [[37, -19], [52, -24], [62, -45], [60, -62], [50, -71], [46.5, -71]],
  [GS.camp, [18, 68], [36, 71], [46, 71.4], [50, 66], [56, 60], [57, 68], [55, 75], [51, 79]], [[56, 60], [60, 66], [62, 74], [61, 84], [61, 101], [60, 112], [57, 124], [52, 134]], [[61, 103], [68, 94], [72, 84], [74, 66], [76, 52], [70, 30], [70, 10], [62, -6]],
  [GS.camp, [17.4, 112], [17.2, 160], [18, 196], [37, 200], [42, 206]], [[42, 206], [45, 180], [49, 162], [52, 152]], [[42, 206], [40, 209], [45, 218.5], [48, 224]], [[45, 180], [62, 182], [72, 190], [75, 205]], [[60, 238], [73, 247], [70, 262], [62, 274], [56, 285], [58, 298], [60, 300]], [[75, 205], [74, 225], [73, 247]],
];
const bend = l => { const o = []; for (let i = 0; i < l.length - 1; i++) { const a = T.dir(...l[i]), b = T.dir(...l[i + 1]), n = Math.ceil(a.angleTo(b) / 0.12); for (let j = 0; j < n; j++) o.push([a.clone().lerp(b, j / n).normalize(), a.clone().lerp(b, (j + 1) / n).normalize()]); } return o; }, SEGS = WAYS.flatMap(bend), A = V(), U = V();
export const wayFar = u => { let best = 0.2; for (const [a, b] of SEGS) { const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, x = u.x - a.x, y = u.y - a.y, z = u.z - a.z; if (x * x + y * y + z * z > 0.25) continue; const k = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)), d = (x - X * k) ** 2 + (y - Y * k) ** 2 + (z - Z * k) ** 2; if (d < best) best = d; } return sqrt(best) * GR; };
const away = (u, q) => Math.acos(clamp(A.copy(u).dot(T.dir(...q)), -1, 1)) * GR;
export const inHill = (x, y, z) => hollow(x, y, z);
// which land it is
export const landAt = p => { const l = p.length(); U.copy(p).multiplyScalar(1 / l); const wob = noise(U.x * 5, U.y * 5, U.z * 5) * 1.2; return { pink: 1 - step(12.6, 16.4, away(U, GS.orchard) + wob), pond: away(U, GS.pond) + wob * 0.4, stairs: away(U, GS.stairs), ruin: away(U, GS.ruin), dark: away(U, GS.hill) < 12.6 ? 1 - step(0.2, 0.9, hollow(p.x, p.y, p.z)) : 0, creek: brook(p.x, p.y, p.z), end: GR * PI - Math.acos(clamp(U.y, -1, 1)) * GR, wood: min(away(U, GS.wood), away(U, GS.glade) + 4), marsh: away(U, GS.marsh), shelf: away(U, GS.shelf), plateau: away(U, GS.plateau), way: wayFar(U), high: l - GR, tree: Math.acos(clamp(U.y, -1, 1)) * GR, hill: away(U, GS.hill) }; };
home.paint = p => {
  const z = landAt(p), isle = z.end < 19 && isles(p.x, p.y, p.z, p.length()) < 0.3, plaza = min(away(U, GS.camp) - 1.7, away(U, GS.start) - 1.1), over = z.hill < 13 && z.high > 4 && z.dark < 0.5;
  const way = isle || over || (z.end < 19 ? 1 : 0) ? 0 : clamp(1.05 - max(0, min(z.way, plaza + 0.75)) * 0.46), sand = isle ? 0 : max(z.high > 3.4 && z.high < 4.47 && z.creek < 0.2 ? 1 : 0, (1 - step(-0.05, 0.42, z.high + 0.18)) * (z.pond < 22 ? 1 : 0), z.end < 21 && z.high < -1 ? 1 : 0);
  return [way, sand, -z.pink, z.dark * (1 - step(9.4, 10.6, z.high))];
};
// how it is drawn: its own ground, and the skin of the cliffs over it
home.look = () => { const m = meadow(); return { ground: m.ground, dress: g => shade(g, home.far), skin: () => [skins(T, home.far, { open: (x, y, z) => min(flue(x, y, z) < 2.4 && hypot(x, y, z) > GR + 9 ? 9 : hollow(x, y, z), niche(x, y, z), y > 9 ? brook(x, y, z) : 9), base }), m.skin] }; };
export const onGrove = p => p.distanceTo(HOME) < 76;
