// THE LONG VALLEY, where all friends live. It lies on the little moon: the warm spring at the upper end, and a river that runs past one land after the other.
// It is short on the first evening. Every element whose first friend moves in adds a land, on the left and on the right bank in turn, and the river runs on
import { V, noise, step, clamp, mix } from '../world/field.js';
const { sin, hypot, abs, min, max } = Math;
export const VAL = V(0, 640, 0), LONG = 13.2, FIRST = 7, HEAD = -10, POOL = 4.6;
// ---------- WHAT KIND OF NATURE. g: the ground [way, dry or root, snow or petals, night]; big, mid, low: plants; rest: where one sleeps
export const LANDS = {
  nature: { name: 'The green wood', g: [0, 0, 0, 0], big: ['tree', 'tree', 'blossom'], mid: ['bush', 'berrybush', 'log', 'fern'], low: ['grass', 'grass', 'daisy', 'clover'], rest: 'nest', c: ['#a87a42', '#e8c284'], glow: '#fff0a8' },
  fire: { name: 'The ember slope', g: [0, 1, 0, 0], big: ['pillar'], mid: ['sandrock', 'drybush', 'sandrock'], low: ['drybush'], rest: 'nest', c: ['#7a4a3a', '#c07850'], glow: '#ff9a40' },
  frost: { name: 'The snowy bank', g: [0, 0, 1, 0], big: ['pine', 'pine', 'icespike'], mid: ['frostbush', 'icespike', 'drift'], low: ['drift'], rest: 'nest', c: ['#a8c8e4', '#ffffff'], glow: '#d8f4ff' },
  dusk: { name: 'The dusk wood', g: [0, 0, 0, 1], big: ['giantshroom'], mid: ['curlfern', 'moonrock', 'curlfern'], low: ['glowgrass'], rest: 'burrow', c: ['#4a3a8a', '#7a62c8'], glow: '#b8a0ff' },
  water: { name: 'The lily pond', g: [0, 0.5, 0, 0], big: ['reed'], mid: ['reed', 'fern', 'coral', 'shell'], low: ['shell', 'grass'], rest: 'nest', c: ['#5a8a4a', '#a8d080'], glow: '#a8ecff' },
  echo: { name: 'The blossom bank', g: [0, 0, -1, 0], big: ['blossom', 'blossom'], mid: ['bush', 'fern', 'log'], low: ['bell', 'grass', 'tulip'], rest: 'nest', c: ['#b87a8a', '#ffd0de'], glow: '#ffd0e8' },
  light: { name: 'The sunny meadow', g: [0, 0, 0, 0], big: ['poplar', 'tree'], mid: ['bush', 'boulder'], low: ['starflower', 'daisy', 'grass', 'starflower'], rest: 'nest', c: ['#c89a30', '#fff0a8'], glow: '#ffeaa0' },
  crystal: { name: 'The crystal bank', g: [0, 0, 0, 1], big: ['crystal'], mid: ['geode', 'crystal', 'moonrock'], low: ['glowgrass'], rest: 'burrow', c: ['#6a3a9a', '#b070e0'], glow: '#f0a8ff' },
  earth: { name: 'The stone garden', g: [0, 1, 0, 0], big: ['pillar', 'cactus'], mid: ['boulder', 'sandrock', 'barrel', 'boulder'], low: ['drybush'], rest: 'burrow', c: ['#a87848', '#d8b07a'], glow: '#ffd8a0' },
  dream: { name: 'The cloud beds', g: [0, 0, 0, 1], big: ['lanternplant', 'giantshroom'], mid: ['curlfern', 'lanternplant'], low: ['moonbell', 'glowflower', 'glowgrass'], rest: 'cloud', c: ['#d8ccff', '#ffffff'], glow: '#d8c8ff' },
  air: { name: 'The windy hill', g: [0, 0, 0, 0], big: ['poplar', 'poplar'], mid: ['boulder', 'boulder', 'fern'], low: ['tallgrass', 'daisy', 'grass'], rest: 'cloud', c: ['#dcebf8', '#ffffff'], glow: '#ffffff' },
  spore: { name: 'The mushroom wood', g: [0, 0, 0, 1], big: ['giantshroom', 'giantshroom'], mid: ['shroom', 'log', 'shroom'], low: ['shroom', 'glowgrass'], rest: 'nest', c: ['#8a4a2c', '#f0a070'], glow: '#ffb890' },
  spark: { name: 'The glowing reeds', g: [0, 0, 0, 0], big: ['lanternplant', 'column'], mid: ['bush', 'lanternplant', 'boulder'], low: ['tallgrass', 'grass'], rest: 'nest', c: ['#b8901c', '#fff080'], glow: '#fff060' },
};
// ---------- THE SHAPE, in the valley's own numbers: x across, z down the river, 0 at the spring
export const wide = z => 15.5 * (1 + 0.12 * sin(z * 0.17 + 1)), bed = z => sin(z * 0.115 + 0.35) * 4.8 * clamp((z - 1) / 14), rise = z => -max(0, z - 3) * 0.1;
export const V_ = { lands: [], len: 0, ponds: [] };
export const lengthOf = n => FIRST + Math.max(1, Math.ceil(n / 2)) * LONG + 1.5;
// where the land with number i lies: { side, z0, z1 }
export const placeOf = i => ({ side: i % 2 ? 1 : -1, z0: FIRST + Math.floor(i / 2) * LONG, z1: FIRST + (Math.floor(i / 2) + 1) * LONG });
export const landAt = (x, z) => { const q = z + noise(x * 0.15, 4, z * 0.15) * 2.4; if (q < FIRST - 1) return -1; const i = Math.floor(Math.max(0, q - FIRST) / LONG) * 2 + (x < bed(z) ? 0 : 1); return i < V_.lands.length ? i : -1; };
export const high = (x, z) => { const y = slope(x, z); for (const q of V_.ponds) { const l = hypot(x - q.x, z - q.z); if (l < 5) return mix(q.y - 0.5 * (1 - step(1.6, 2.6, l)), y, step(3.0, 5, l)); } return y; };
const slope = (x, z) => {
  const e = x - bed(z), l = abs(e), calm = step(2.5, 6, l); let y = rise(z) + 1.95 * step(2.4, 8, l) + 3.4 * step(9, 15.5, l) + noise(x * 0.13, 3, z * 0.13) * 1.1 * calm + noise(x * 0.4, 7, z * 0.4) * 0.22 * calm;
  y -= 0.85 * (1 - step(1.0, 2.6, l)) * step(1, 5, z); const q = hypot(x, z); y = mix(y, -0.05 + noise(x * 0.5, 1, z * 0.5) * 0.12, 1 - step(POOL + 1.4, POOL + 4.4, q)); return y - 1.45 * (1 - step(POOL - 1.4, POOL + 0.1, q)) + 3.2 * step(4.5, 9.5, -z) * step(2, 7, hypot(x * 0.7, z));
};
export const far = (x, y, z) => {
  const nz = noise(x * 0.14, y * 0.14, z * 0.14) * 2.2, w = wide(z), top = y - high(x, z), body = hypot(max(0, abs(x) - w + 4), max(0, HEAD - z + 4, z - V_.len + 4)) - 4 + nz * 0.6, mid = (HEAD + V_.len) / 2, a = x / w, b = (z - mid) / (V_.len - mid), under = -(y - rise(z)) - 6.2 + (a * a + b * b) * 3 + nz;
  return max(top * 0.68, body, under) * 0.8;
};
export const paint = (x, y, z, ny) => { const l = abs(x - bed(z)); if (y < rise(z) - 2.1 || ny < 0.4) return [0, 0, 0, 1]; if (hypot(x, z) < POOL + 1.2 || (l < 2.6 && z > 2)) return [0, 1, 0, 0]; const i = landAt(x, z); return i < 0 ? [0, 0, 0, 0] : LANDS[V_.lands[i]].g; };
// the ground is made in pieces, so that a long valley needs no more memory at once than a short one
const CELL = 0.33, STEP = 99 * CELL, HALF = 18.6;
export function pieces() { const out = []; for (let i = 0; i === 0 || HEAD + 13 + (i - 1) * STEP + 17.5 < V_.len + 3; i++) { const oz = HEAD + 13 + i * STEP, oy = Math.round(rise(oz) / CELL) * CELL + 1.5; out.push({ at: V(0, oy, oz).add(VAL), reach: HALF, cell: CELL, wide: 0.9, valley: true, pull: (x, y) => y, far: (x, y, z) => far(x, y + oy, z + oz), paint: (p, n) => paint(p.x, p.y + oy, p.z + oz, n.y) }); } return out; }
export const setLands = l => { V_.lands = l; V_.len = lengthOf(l.length); V_.ponds = l.flatMap((e, i) => { if (e !== 'water') return []; const o = placeOf(i), z = (o.z0 + o.z1) / 2, x = bed(z) + o.side * 8.6; return [{ x, z, y: slope(x, z) }]; }); };
export const inValley = p => p.y > VAL.y - 60;
