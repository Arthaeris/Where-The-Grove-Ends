// THE LONG VALLEY, where all friends live. It lies on the little moon: the warm spring at the upper end, and a river that runs past one land after the other.
// It is short on the first evening. Every element whose first friend moves in adds a land, on the left and on the right bank in turn, and the river runs on
import { V, noise, step, clamp, mix } from '../world/field.js';
import { Steps } from '../world/terrace.js';
import { skins } from '../world/skin.js';
const { sin, hypot, abs, min, max } = Math;
export const VAL = V(0, 640, 0), LONG = 13.2, FIRST = 7, HEAD = -10, POOL = 4.6;
// ---------- WHAT KIND OF NATURE. g: the ground [way, dry or root, snow or petals, night]; big, mid, low: plants; rest: where one sleeps
export const LANDS = {
  nature: { name: 'The green wood', g: [0, 0, 0, 0], big: ['puff', 'petal', 'puff'], mid: ['tuffet', 'log', 'pebble', 'fern'], low: ['daisy', 'clover', 'grass'], rest: 'nest', c: ['#a87a42', '#e8c284'], glow: '#fff0a8' },
  fire: { name: 'The ember slope', g: [0, 1, 0, 0], big: ['pillar'], mid: ['redstone', 'drybush', 'sandrock'], low: ['drybush', 'emberbloom'], rest: 'nest', c: ['#7a4a3a', '#c07850'], glow: '#ff9a40' },
  frost: { name: 'The snowy bank', g: [0, 0, 1, 0], big: ['snowpuff', 'snowdrop', 'snowpuff'], mid: ['snowtuft', 'snowstone', 'icespike'], low: ['drift'], rest: 'nest', c: ['#a8c8e4', '#ffffff'], glow: '#d8f4ff' },
  dusk: { name: 'The dusk wood', g: [0, 0, 0, 1], big: ['duskpuff', 'duskdrop', 'duskpuff'], mid: ['dusktuft', 'duskstone', 'curlfern'], low: ['glowgrass', 'glowflower'], rest: 'burrow', c: ['#4a3a8a', '#7a62c8'], glow: '#b8a0ff' },
  water: { name: 'The lily pond', g: [0, 0.5, 0, 0], big: ['puff', 'reed', 'petal'], mid: ['reed', 'coral', 'pebble', 'shell'], low: ['shell', 'grass'], rest: 'nest', c: ['#5a8a4a', '#a8d080'], glow: '#a8ecff' },
  echo: { name: 'The blossom bank', g: [0, 0, -1, 0], big: ['petal', 'petal', 'petal'], mid: ['tuffet', 'log', 'fern'], low: ['bell', 'tulip', 'grass'], rest: 'nest', c: ['#b87a8a', '#ffd0de'], glow: '#ffd0e8' },
  light: { name: 'The sunny meadow', g: [0, 0, 0, 0], big: ['goldpuff', 'puff', 'goldpuff'], mid: ['tuffet', 'pebble'], low: ['starflower', 'daisy', 'grass'], rest: 'nest', c: ['#c89a30', '#fff0a8'], glow: '#ffeaa0' },
  crystal: { name: 'The crystal bank', g: [0, 0, 0, 1], big: ['crystal', 'duskpuff'], mid: ['geode', 'crystal', 'duskstone'], low: ['glowgrass'], rest: 'burrow', c: ['#6a3a9a', '#b070e0'], glow: '#f0a8ff' },
  earth: { name: 'The stone garden', g: [0, 1, 0, 0], big: ['pillar', 'cactus'], mid: ['redstone', 'barrel', 'redstone'], low: ['drybush'], rest: 'burrow', c: ['#a87848', '#d8b07a'], glow: '#ffd8a0' },
  dream: { name: 'The cloud beds', g: [0, 0, 0, 1], big: ['rosepuff', 'lanternplant', 'rosepuff'], mid: ['dusktuft', 'curlfern'], low: ['moonbell', 'glowflower', 'glowgrass'], rest: 'cloud', c: ['#d8ccff', '#ffffff'], glow: '#d8c8ff' },
  air: { name: 'The windy hill', g: [0, 0, 0, 0], big: ['drop', 'drop', 'puff'], mid: ['pebble', 'tuffet', 'fern'], low: ['tallgrass', 'daisy', 'grass'], rest: 'cloud', c: ['#dcebf8', '#ffffff'], glow: '#ffffff' },
  spore: { name: 'The mushroom wood', g: [0, 0, 0, 1], big: ['giantshroom', 'giantshroom', 'duskpuff'], mid: ['capling', 'log', 'dusktuft'], low: ['shroom', 'glowgrass'], rest: 'nest', c: ['#8a4a2c', '#f0a070'], glow: '#ffb890' },
  spark: { name: 'The glowing reeds', g: [0, 0, 0, 0], big: ['lanternplant', 'drop', 'puff'], mid: ['tuffet', 'lanternplant', 'pebble'], low: ['tallgrass', 'starflower', 'grass'], rest: 'nest', c: ['#b8901c', '#fff080'], glow: '#fff060' },
};
// ---------- THE SHAPE, in the valley's own numbers: x across, z down the river, 0 at the spring. The river runs between two walks; every land is a terrace of its own beside them, with a ramp that opens towards whoever comes from the spring
const { max: max_, cos, PI } = Math, ONE = 1.5;
export const wide = z => 16.6 * (1 + 0.06 * sin(z * 0.17 + 1)), bed = z => sin(z * 0.115 + 0.35) * 3.0 * clamp((z - 1) / 14), rise = z => -max(0, z - 3) * 0.1;
export const V_ = { lands: [], len: 0, ponds: [], T: null };
export const lengthOf = n => FIRST + Math.max(1, Math.ceil(n / 2)) * LONG + 4.5;
// where the land with number i lies: { side, z0, z1 }
export const placeOf = i => ({ side: i % 2 ? 1 : -1, z0: FIRST + Math.floor(i / 2) * LONG, z1: FIRST + (Math.floor(i / 2) + 1) * LONG });
// two lands do not meet in a line: for some metres one runs out into the other, in tongues and single patches. blend: between which two rows, and how much of the second
const blend = (x, z) => { const c = (z + noise(x * 0.16, 4, z * 0.16) * 3.4 + noise(x * 0.42, 9, z * 0.42) * 1.5 - FIRST) / LONG, k = Math.round(c); return [k - 1, k, step(-4.2, 4.2, (c - k) * LONG)]; }, number = (row, s) => { const i = row * 2 + s; return row < 0 || i >= V_.lands.length ? -1 : i; };
export const landAt = (x, z) => { const [a, b, t] = blend(x, z); return number(t > 0.5 ? b : a, x < bed(z) ? 0 : 1); };
// how much of land i there is at a place, 0 to 1
export const share = (x, z, i) => { const [a, b, t] = blend(x, z), s = x < bed(z) ? 0 : 1; return number(a, s) === i ? 1 - t : number(b, s) === i ? t : 0; };
const NONE = [0, 0, 0, 0]; export const soil = (x, z) => { const [a, b, t] = blend(x, z), s = x < bed(z) ? 0 : 1, i = number(a, s), j = number(b, s), A = i < 0 ? NONE : LANDS[V_.lands[i]].g, B = j < 0 ? NONE : LANDS[V_.lands[j]].g; return [0, mix(A[1] >= 1 ? 1 : 0, B[1] >= 1 ? 1 : 0, t), mix(max(0, A[2]), max(0, B[2]), t), mix(A[3], B[3], t), mix(max(0, -A[2]), max(0, -B[2]), t)]; };
// its middle, and how far it reaches: e is the distance from the river
const WALK = 5.5, span = i => { const o = placeOf(i), z = (o.z0 + o.z1) / 2, hi = wide(z) - 1.7 - bed(z) * o.side; return { z, side: o.side, lo: WALK, hi, e: (WALK + hi) / 2, a: (hi - WALK) / 2, x: e => bed(z) + o.side * e }; };
export const middle = i => { const q = span(i), x = q.x(q.e - 0.2); return { x, z: q.z, y: high(x, q.z), side: q.side }; };
const oval = (a, b, w = 0.05) => Array.from({ length: 10 }, (_, i) => { const e = i * PI / 5, r = 1 / hypot(cos(e) / a, sin(e) / b); return [i * 36, r * (1 + w * sin(i * 2.7 + a * 3))]; });
const terraces = () => {
  const T = new Steps((z, x, h, o) => o.set(x, rise(z) + h, z)); // what is told here lies on the falling ground, so all of it leans a little with the river
  T.land([-6.7, -9.6], ONE, oval(2.9, 4.4)); T.land([-6.6, 9.8], ONE, oval(3, 4.6)); T.land([-7.2, 11], 2 * ONE, oval(1.9, 2.5));
  V_.lands.forEach((e, i) => { const q = span(i), z = q.z, up = (dz, e, b, a, n) => T.land([z + dz, q.x(e)], n * ONE, oval(b, a));
    if (e === 'water') { up(-4.7, q.e + 0.6, 1.7, q.a * 0.72, 1); up(4.8, q.e + 0.4, 1.6, q.a * 0.78, 1); return; }
    const l = up(0, q.e, 5.7, q.a, 1), far_ = q.hi - q.a * 0.52; if (e === 'air') { up(1.2, far_, 3.9, q.a * 0.52, 2); up(2.0, far_ + 0.5, 2.1, q.a * 0.32, 3); } else if (e === 'earth' || e === 'crystal') { up(-3, far_ + 0.2, 2.0, q.a * 0.46, 2); up(3, far_ + 0.2, 1.9, q.a * 0.46, 2); } else if (e === 'fire' || e === 'frost' || i % 3 === 2) up(3.3, far_, 2.1, q.a * 0.5, 2); else up(-2.8 + (i % 2) * 5.6, far_, 2.4, q.a * 0.48, 2);
    T.ramp(l, [[z - 4.0, q.x(q.e - 0.6)], [z - 6.2, bed(z - 6.2) + q.side * (WALK + 1.1)], [z - 8.7, bed(z - 8.7) + q.side * (WALK - 1.4)]], 0, 1.1); }); return T; };
const base = (z, x) => { const e = x - bed(z), l = abs(e); let y = (noise(x * 0.13, 3, z * 0.13) * 0.16 + noise(x * 0.4, 7, z * 0.4) * 0.05) * step(2.5, 6, l); y -= 0.85 * (1 - step(1.0, 2.5, l)) * step(1, 5, z); const q = hypot(x, z); y = mix(y, -0.05 - rise(z), (1 - step(POOL + 1.0, POOL + 3.4, q)) * (z > 0 ? max(step(2.0, 2.9, l), 1 - step(POOL - 1.2, POOL + 0.4, z)) : 1)); y -= 1.45 * (1 - step(POOL - 1.4, POOL + 0.1, q));
  for (const p of V_.ponds) { const d = hypot(x - p.x, z - p.z); if (d < 4) y = mix(-0.5 * (1 - step(1.6, 2.7, d)) - 0.05, y, step(2.8, 4, d)); } return y; };
export const high = (x, z) => rise(z) + V_.T.height(z, x, base(z, x));
export const far = (x, y, z) => {
  const nz = noise(x * 0.14, y * 0.14, z * 0.14) * 2.2, w = wide(z), top = V_.T.far(z, x, y - rise(z), base(z, x)), body = hypot(max(0, abs(x) - w + 4), max(0, HEAD - z + 4, z - V_.len + 4)) - 4 + nz * 0.25, mid = (HEAD + V_.len) / 2, a = x / w, b = (z - mid) / (V_.len - mid), under = -(y - rise(z)) - 6.2 + (a * a + b * b) * 3 + nz;
  return max(top, body, under) * 0.9;
};
export const onRamp = (x, z) => { let d = 9; for (const q of V_.T.slice(z)) if (q.kind === 'ramp') d = min(d, q.sd(z, x)); return d; };
// [way, dry (sand, desert), snow (below 0: petals), night]
export const paint = (x, y, z, ny) => { const l = abs(x - bed(z)), q = hypot(x, z); if (y < rise(z) - 1.6) return [0, 0, 0, 1]; const g = soil(x, z), low = y < rise(z) + 0.4; let way = max(1.12 - abs(l - 3.7) * 0.75 + noise(x * 0.4, 2, z * 0.4) * 0.12, 0) * step(4.5, 6.5, z), sand = max(z > 2 ? 1 - step(2.0, 2.9, l) : 0, 1 - step(POOL + 0.3, POOL + 1.0, q)); way = max(way, (1.1 - abs(q - POOL - 1.9) * 0.75) * (1 - step(4.5, 6.5, z))); if (!low) way = 0; for (const p of V_.ponds) sand = max(sand, 1 - step(2.7, 3.5, hypot(x - p.x, z - p.z))); way = max(way, 1 - step(-0.6, 0.35, onRamp(x, z))) * (1 - sand); void ny;
  return [way, max(sand, g[1]), g[2] - (g[2] > 0.3 ? 0 : 0.62 * g[4] * step(0.0, 0.45, noise(x * 0.3, 8, z * 0.3) + 0.12)), g[3]]; };
// the ground is made in pieces, so that a long valley needs no more memory at once than a short one
const CELL = 0.33, STEP = 99 * CELL, HALF = 18.6;
export function pieces() { const out = []; for (let i = 0; i === 0 || HEAD + 13 + (i - 1) * STEP + 17.5 < V_.len + 3; i++) { const oz = HEAD + 13 + i * STEP, oy = Math.round(rise(oz) / CELL) * CELL + 1.5; out.push({ at: V(0, oy, oz).add(VAL), oy, oz, reach: HALF, cell: CELL, wide: 0.9, valley: true, pull: (x, y) => y, far: (x, y, z) => far(x, y + oy, z + oz), paint: (p, n) => paint(p.x, p.y + oy, p.z + oz, n.y) }); } return out; }
// the skin of the cliffs, in lengths of 26 metres
export function skin() { const g = skins(V_.T, far, { base, tone: p => { const q = soil(p.x, p.z); return [q[2], q[1], q[3], 0]; } }), P = g.attributes.position, I = g.index.array, part = new Map(); for (let j = 0; j < I.length; j += 3) { const k = Math.floor((P.getZ(I[j]) + 12) / 26); if (!part.has(k)) part.set(k, []); part.get(k).push(I[j], I[j + 1], I[j + 2]); } return [...part.values()].map(l => { const h = g.clone(), b = V(), s = l.map(i => i); h.setIndex(s); let lo = 1e9, hi = -1e9; for (const i of l) { b.fromBufferAttribute(P, i); lo = min(lo, b.z); hi = max(hi, b.z); } const c = V(0, rise((lo + hi) / 2), (lo + hi) / 2); h.boundingSphere.center.copy(c); h.boundingSphere.radius = 19 + (hi - lo) / 2; return h; }); }
export const setLands = l => { V_.lands = l; V_.len = lengthOf(l.length); V_.ponds = l.flatMap((e, i) => { if (e !== 'water') return []; const q = span(i), x = q.x(q.e); return [{ x, z: q.z, y: rise(q.z) }]; }); V_.T = terraces(); };
export const inValley = p => p.y > VAL.y - 60; void max_;
