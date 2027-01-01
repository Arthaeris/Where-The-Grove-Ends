// THE ANTI-GROVE: an endless flat plane with two sides and holes in it. Like on a hollow planet one walks over the edge of a hole and stands on the other side.
// The light side is empty and bright, a void. Darkness has leaked out of the holes and drawn a way from one to the next. Whenever a realm is freed, the light wins a little:
// the darkness goes back through the hole, and the realm grows into the land that it stands for, on both sides of the plane. In the end the void is full of colourful lands
import * as THREE from 'three';
import { V, step, clamp, mix, meet, join } from '../world/field.js';
import { haze } from '../art/haze.js';
const { sin, cos, PI, min, max, hypot, abs, exp, floor } = Math;
export const AT = V(0, -4000, 0), THICK = 2.5, RING = 4.4, EDGE = 8.2;
// side: where the guardian stands, 1 light, -1 dark. One begins in the light and has to cross over more and more
// base: how strong the wild ones are right by the hole, in the light. Between two holes it goes evenly from one to the other (wildAt)
const S = 1.45, hole = (x, z, name, o = {}) => ({ x: x * S, z: z * S, name, open: 0, f: 0, r: 0, ...o });
export const HOLES = [
  hole(0, 0, 'The hollow world', { short: 'Hollow world', base: 9 }),
  hole(40, -30, 'The ribbon', { side: 1, who: 'Annuroboros', lv: 19, base: 13, title: 'Keeper of the seasons', realm: true }),
  hole(34, -84, 'The ring', { side: 1, who: 'Calderagon', lv: 24, base: 17, title: 'Keeper of the last fire', realm: true }),
  hole(-30, -52, 'The snow', { side: -1, who: 'Boreowl', lv: 26, base: 15, title: 'Keeper of the snow' }),
  hole(-78, -30, 'The reef', { side: 1, who: 'Abyssaline', lv: 29, base: 24, title: 'Keeper of the reef' }),
  hole(-58, -108, 'The storm', { side: -1, who: 'Galvanaga', lv: 32, base: 21, title: 'Keeper of the storm' }),
  hole(92, -108, 'The cube', { side: -1, who: 'Ancestree', lv: 37, base: 25, title: 'Keeper of the cube' }),
]; HOLES.forEach((h, i) => { h.i = i; });
export const WAYS = [[0, 1, 16, -26], [1, 2, 52, -58], [0, 3, -8, -34], [3, 4, -52, -58], [3, 5, -26, -84], [2, 6, 64, -112]].map(([a, b, x, z]) => { const A = HOLES[a], B = HOLES[b], l = [], n = 6; for (let i = 0; i <= n; i++) { const t = i / n; l.push([(1 - t) ** 2 * A.x + 2 * t * (1 - t) * x * S + t * t * B.x, (1 - t) ** 2 * A.z + 2 * t * (1 - t) * z * S + t * t * B.z]); } return { a: A, b: B, l, n }; });
export const inAnti = p => p.y < -3000;

// ---------- THE LANDS. What a realm stands for grows around its hole: c two colours of the ground and one that shines, way: how one walks there. big, low: what grows; dim: the same by night, on the dark side
export const REACH = 47, DARK = 0.7, LAND = [
  { el: 'nature', c: ['#58b046', '#98dc5c', '#ffd65a'], way: '#f6e0b0', big: ['puff', 'petal', 'puff', 'drop', 'tuffet', 'berrybush'], low: ['grass', 'grass', 'grass', 'daisy', 'poppy', 'clover', 'fern'], dim: ['lanternplant', 'duskpuff', 'glowgrass', 'moonbell', 'glowgrass', 'starflower'], who: ['Budcub', 'Mossling', 'Glimmoth', 'Foalight', 'Fernlet', 'Whiffle'] },
  { el: 'nature', c: ['#e0709f', '#ffbcd4', '#86d058'], way: '#fff0d8', big: ['petal', 'puff', 'fallpuff', 'drop', 'snowpuff', 'tuffet'], low: ['tulip', 'poppy', 'daisy', 'shroom', 'grass', 'starflower'], dim: ['petal', 'starflower', 'moonbell', 'glowflower'], mark: 'ribbon', who: ['Trillet', 'Squeakit', 'Tamarimba', 'Carillion', 'Dozzybee', 'Carouselle'] },
  { el: 'fire', c: ['#6cb046', '#dc9050', '#ffd05a'], way: '#c0a8b0', big: ['basalt', 'fallpuff', 'goldpuff', 'falltuft', 'basaltlow'], low: ['emberbloom', 'grass', 'emberbloom', 'fern', 'poppy', 'grass'], dim: ['glassrock', 'crystalgold', 'emberbloom', 'basaltlow'], mark: 'ring', who: ['Emberkit', 'Lavalamb', 'Ashlet', 'Kilnub', 'Magmadillo', 'Pebblin'] },
  { el: 'frost', c: ['#c8def2', '#f2f8ff', '#8fd8ff'], way: '#b8c8e4', big: ['snowpuff', 'snowdrop', 'snowpuff', 'snowtuft', 'snowstone'], low: ['drift', 'snowtuft', 'drift', 'drift', 'drift', 'icespike'], dim: ['icespike', 'snowdrop', 'drift', 'crystal'], mark: 'spike', who: ['Flurribun', 'Icicub', 'Narwee', 'Ermyst', 'Frostitch'] },
  { el: 'water', c: ['#168e9c', '#f2d79c', '#ff8a68'], way: '#fff0c8', big: ['coral', 'coral', 'reed', 'coral'], low: ['shell', 'coral', 'reed', 'shell'], dim: ['coral', 'shell', 'glowflower', 'coral'], mark: 'shell', who: ['Jellumi', 'Crabernacle', 'Puddlepip', 'Tadpool', 'Dribblub'] },
  { el: 'spark', c: ['#352c86', '#6f58d0', '#ffd23a'], way: '#b8a8f0', big: ['crystalgold', 'duskpuff', 'crystalgold', 'duskdrop', 'duskstone'], low: ['curlfern', 'glowgrass', 'starflower', 'glowgrass'], dim: ['crystalgold', 'glowgrass', 'starflower', 'broken'], mark: 'rod', who: ['Fizzkit', 'Sparrowatt', 'Zibble', 'Whirligig', 'Breezel', 'Arcstag'] },
  { el: 'nature', c: ['#48aa58', '#a0de68', '#58b4ea'], way: '#d8d2b0', big: ['tuffet', 'puff', 'tuffet', 'drop'], low: ['grass', 'clover', 'grass', 'daisy', 'clover'], dim: ['crystal', 'curlfern', 'glowgrass', 'clover'], mark: 'cube', who: ['Mantiflora', 'Cactot', 'Budcub', 'Tadpool', 'Dribblub', 'Fernlet'] },
];
// A land starts small around its hole (h.r metres) and grows whenever another realm is freed. So those that were freed first reach the farthest out.
// Every spot belongs to the hole it is nearest to: a land never grows over what a realm that is not free yet holds, and never over a way that is still dark.
// landAt: how deep one stands in a land: { i: which, e: metres from its border, below 0 outside, d: how far from the hole }. On the dark side they are smaller
const swing = (x, z, i) => 5.5 * sin(x * 0.07 + i * 2) * cos(z * 0.06 - i) + 2.4 * sin(x * 0.19 + z * 0.13 + i), DD = new Float64Array(7), DB = new Float64Array(7); // DD: to each hole. DB: the same with the ground bent, so that borders between lands run in curves
export const owner = (x, z) => { let i = 0; const X = x + 11 * sin(z * 0.052 + 1) + 5 * sin(z * 0.13 + x * 0.04), Z = z + 11 * sin(x * 0.047 + 2) + 5 * sin(x * 0.12 - z * 0.05); for (const h of HOLES) { DD[h.i] = hypot(x - h.x, z - h.z) - swing(x, z, h.i); DB[h.i] = hypot(X - h.x, Z - h.z); if (DB[h.i] < DB[i]) i = h.i; } return i; };
export const landAt = (x, z, s = 1) => { const i = owner(x, z), k = s > 0 ? 1 : DARK, d = DD[i], r = HOLES[i].r * k; if (r < 0.01) return { i, e: -99, d }; let e = r - d; if (e > -12) { for (const h of HOLES) if (h.i !== i) e = min(e, (DB[h.i] - DB[i]) * 0.5 + 3 * max(0, h.r * k - DD[h.i])); e = min(e, off(x, z) + 60 * bright(x, z)); } return { i, e, d }; };
// for what always stays: how far from the border to the next land
export const cellAt = (x, z) => { const i = owner(x, z); let gap = 99; for (const h of HOLES) if (h.i !== i) gap = min(gap, (DB[h.i] - DB[i]) * 0.5); return { i, d: DD[i], gap }; };
// how strong the wild ones are: it rises evenly along the way from hole to hole, and with every metre away from it, for ever. On the dark side they are half as strong again
export const RISE = 0.25, wildAt = (x, z, s = 1) => { let n = 1e-9, b = 0, c0 = 1e9; const l = []; for (const w of WAYS) for (let i = 0; i < w.n; i++) { const [c, t] = seg(x, z, w.l[i], w.l[i + 1]); l.push([c, mix(w.a.base, w.b.base, (i + t) / w.n)]); c0 = min(c0, c); } for (const [c, v] of l) { const k = exp((c0 - c) * 0.12); n += k; b += v * k; } return (b / n + RISE * max(0, off(x, z))) * (s > 0 ? 1 : 1.5); };

// ---------- THE SHAPE: a slab. Where a hole is open, its edge is round, and up turns over it
const slab = (x, y, z) => { let d = abs(y) - THICK; for (const h of HOLES) { if (h.open < 0.03) continue; const c = hypot(x - h.x, z - h.z); if (c < RING + 7) d = meet(d, RING * h.open - c, 2.7); } return d; };
// the cliffs on both sides (anti-cliffs.js puts them here)
export const cliffs = { day: null, dark: null, groups: [], caps: [] };
export const body = { at: AT, reach: 3000, anti: true, wide: 0.9, far: (x, y, z) => { const d = slab(x, y, z) * 0.95, h = abs(y) - THICK, T = y > 0 ? cliffs.day : cliffs.dark; if (!T || h > 8 || h < -1) return d; const l = T.slice(x); if (!l.length) return d; return min(d, T.far(x, z, h, -9)); }, pull: slab,
  // up, worked out evenly to all sides, so that one goes straight over an edge
  lean(x, y, z, o) { const e = 0.8; o.set(slab(x + e, y, z) - slab(x - e, y, z), slab(x, y + e, z) - slab(x, y - e, z), slab(x, y, z + e) - slab(x, y, z - e)); return o.lengthSq() > 1e-6 ? o.normalize() : o.set(0, y < 0 ? -1 : 1, 0); } };

// ---------- THE WAY, the same on both sides. dark(x, z): how far from its edge, below 0 on it. bright(x, z): how much the light has won there, 0 to 1
const seg = (x, z, a, b) => { const X = b[0] - a[0], Z = b[1] - a[1], t = clamp(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z)); return [hypot(x - a[0] - X * t, z - a[1] - Z * t), t]; };
const trail = (x, z) => { let d = 99; for (const h of HOLES) d = join(d, hypot(x - h.x, z - h.z) - 13.5, 7); for (const w of WAYS) for (let i = 0; i < w.n; i++) d = join(d, seg(x, z, w.l[i], w.l[i + 1])[0] - 4.7, 6); return d + 1.7 * sin(x * 0.23 + sin(z * 0.17) * 1.7) * cos(z * 0.2 + 1); };
const won = (x, z) => { let s = 0, n = 1e-6; for (const h of HOLES) { const c = hypot(x - h.x, z - h.z), k = exp(-max(0, c - 13.5) * 0.55); s += k * step(0, 3, h.f * 19 - c); n += k; } for (const w of WAYS) for (let i = 0; i < w.n; i++) { const [c, t] = seg(x, z, w.l[i], w.l[i + 1]); if (c > 22) continue; const u = (i + t) / w.n, A = w.a.f, B = w.b.f, k = exp(-max(0, c - 4.7) * 0.55) * 0.7; s += k * max(step(0, 0.07, A * (0.52 + 0.52 * B) - u), step(0, 0.07, B * (0.52 + 0.52 * A) - (1 - u))); n += k; } return clamp(s / n); };
// both are kept in a picture of one metre per dot, for the ground and for whoever wants to know quickly
const N = 384, WIDE = 384, X0 = 10 * S - WIDE / 2, Z0 = -54 * S - WIDE / 2, D = new Float32Array(N * N), L = new Float32Array(N * N), half = new Uint16Array(N * N * 2), h16 = THREE.DataUtils.toHalfFloat;
export const map = new THREE.DataTexture(half, N, N, THREE.RGFormat, THREE.HalfFloatType); map.magFilter = map.minFilter = THREE.LinearFilter; map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
let made = false; export const survey = (x0 = -1e9, x1 = 1e9, z0 = -1e9, z1 = 1e9) => { const m = WIDE / N; for (let j = 0; j < N; j++) { const z = Z0 + (j + 0.5) * m; if (made && (z < z0 || z > z1)) continue; for (let i = 0; i < N; i++) { const x = X0 + (i + 0.5) * m, q = j * N + i; if (!made) { D[q] = trail(x, z); half[q * 2] = h16(D[q]); } else if (x < x0 || x > x1) continue; if (D[q] < 14) { const k = won(x, z); if (k !== L[q] || !made) { L[q] = k; half[q * 2 + 1] = h16(k); } } } } made = true; map.needsUpdate = true; };
const read = (a, x, z, out) => { const u = (x - X0) / WIDE * N - 0.5, v = (z - Z0) / WIDE * N - 0.5; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return out; const i = floor(u), j = floor(v), s = u - i, t = v - j, q = j * N + i; return (a[q] * (1 - s) + a[q + 1] * s) * (1 - t) + (a[q + N] * (1 - s) + a[q + N + 1] * s) * t; };
// outside the picture one is simply far away: the distance to its border is added
export const off = (x, z) => { const cx = clamp(x, X0 + 2, X0 + WIDE - 2), cz = clamp(z, Z0 + 2, Z0 + WIDE - 2); return read(D, cx, cz, 60) + hypot(x - cx, z - cz); }, bright = (x, z) => read(L, x, z, 0);
export const nearest = (x, z) => { for (let i = 0; i < 40; i++) { const d = off(x, z); if (d < -2) break; const e = 1.5, gx = off(x + e, z) - off(x - e, z), gz = off(x, z + e) - off(x, z - e), n = hypot(gx, gz) || 1; x -= gx / n * max(0.6, (d + 2.4) * 0.8); z -= gz / n * max(0.6, (d + 2.4) * 0.8); } return V(x, 0, z); };

// ---------- THE GROUND, painted. Everything happens in here: paper, ink, grass, black water, light
export const NOISE = `float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); } float fb(vec2 p) { return ns(p) * 0.55 + ns(p * 2.1 + 7.0) * 0.28 + ns(p * 4.3 + 3.0) * 0.17; }
  float stars(vec2 p, float size) { vec2 i = floor(p), f = fract(p) - 0.5; float h = hash(i); vec2 o = vec2(hash(i + 3.1), hash(i + 7.7)) - 0.5; float d = length(f - o * 0.7); return smoothstep(size, 0.0, d) * step(0.72, h) * (0.5 + 0.5 * sin(h * 80.0 + t * 1.5)); }`;
// the same soft noise, read from a small picture: much less work for a phone than to work it out for every dot
const QUICK = NOISE.replace(/float fb\(vec2 p\) \{.*?\}/, 'uniform sampler2D hz; float fb(vec2 p) { return 0.5 + (texture2D(hz, p * 0.0625).g - 0.5) * 0.66; }');
export function ground(U) {
  U.hz = { value: haze() };
  const make = rim => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec3 w, n, v; void main() { w = position; n = normal; vec4 p = modelMatrix * vec4(position, 1.0); v = p.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w, n, v; uniform float t, fogN, fogF; uniform vec3 holes[7], haze, me, c1[7], c2[7], c3[7], cw[7]; uniform float grown[7], fresh; uniform sampler2D map; ${QUICK}
  float swing(vec2 p, float i) { return 5.5 * sin(p.x * 0.07 + i * 2.0) * cos(p.y * 0.06 - i) + 2.4 * sin(p.x * 0.19 + p.y * 0.13 + i); }
  // each land has its own way to be drawn
  vec3 landOf(int i, vec2 p, vec2 mid, float close, out float shine) {
    int k_ = i == 2 ? 3 : i == 3 ? 4 : i == 4 ? 5 : i == 5 ? 6 : i == 6 ? 2 : i; /* the patterns kept their old numbers */ vec3 a = c1[i], b = c2[i], g = c3[i], c; float big = fb(p * 0.11 + float(i) * 3.7), fine = fb(p * vec2(4.6, 7.8)), spot = hash(floor(p * 2.4)), dotty = smoothstep(0.30, 0.12, length(fract(p * 2.4) - 0.5)) * close; shine = 0.0;
    if (k_ == 2) { vec2 q = p / 4.4, id = floor(q), f = abs(fract(q) - 0.5); float even = mod(id.x + id.y, 2.0), line = smoothstep(0.44, 0.49, max(f.x, f.y)), pool = step(0.88, hash(id + 5.0)); c = mix(a, b, even * 0.75 + 0.2 * big); c = mix(c, g * (0.85 + 0.4 * fb(p * 1.3 + t * 0.12)), pool); c *= (0.84 + 0.3 * fine) * (1.0 - 0.42 * line); }
    else if (k_ == 1) { float s = sin(p.x * 0.30 + sin(p.y * 0.19 + 1.0) * 2.3 + p.y * 0.16), q = fract((p.x * 0.030 + 0.028 * sin(p.y * 0.19 + 1.0) * 2.3 + p.y * 0.022)) * 4.0; int z = int(q); float e = smoothstep(0.9, 1.0, fract(q)); vec3 s0 = vec3(0.93, 0.52, 0.70), s1 = vec3(0.42, 0.76, 0.30), s2 = vec3(0.90, 0.52, 0.16), s3 = vec3(0.86, 0.92, 1.0); vec3 u0 = z == 0 ? s0 : z == 1 ? s1 : z == 2 ? s2 : s3, u1 = z == 0 ? s1 : z == 1 ? s2 : z == 2 ? s3 : s0; c = mix(u0, u1, e); c = c * c * 0.92; c *= 0.86 + 0.26 * fine; c = mix(c, vec3(1.0), step(0.9, spot) * dotty * 0.7); }
    else if (k_ == 3) { float r = length(p - mid) + big * 5.0, s = sin(r * 1.5) * 0.5 + 0.5; c = mix(a, b, smoothstep(0.15, 0.85, s * 0.6 + big * 0.5)); c = mix(c, g, smoothstep(0.86, 0.97, sin(r * 0.42) * 0.5 + 0.5) * 0.75); c *= 0.92 + 0.16 * fine; }
    else if (k_ == 4) { c = mix(a, b, smoothstep(0.3, 0.62, big)); c *= 0.93 + 0.1 * fine; shine = step(0.988, hash(floor(p * 6.0))) * close * (0.5 + 0.5 * sin(t * 2.0 + p.x * 3.0)); c = mix(c, g, smoothstep(0.62, 0.72, fb(p * 0.2 + 30.0)) * 0.55); }
    else if (k_ == 5) { float w_ = fb(p * 0.085 + 20.0), wet = smoothstep(0.47, 0.50, w_), n1 = fb(p * 0.7 + t * 0.10), n2 = fb(p * 0.95 - t * 0.08), net = pow(max(1.0 - abs(n1 - n2) * 2.4, 0.0), 5.0); c = mix(b * (0.9 + 0.18 * fine), a * (0.7 + 0.9 * net), wet); c = mix(c, vec3(1.0), smoothstep(0.02, 0.0, abs(w_ - 0.478)) * 0.8); c = mix(c, g, step(0.93, spot) * dotty * (1.0 - wet)); }
    else if (k_ == 6) { float n1 = fb(p * 0.33 + 3.0), n2 = fb(p * 0.36 + 11.0), vein = pow(max(1.0 - abs(n1 - n2) * 7.0, 0.0), 4.0); c = mix(a, b, smoothstep(0.35, 0.7, big)) * (0.82 + 0.34 * fine); shine = vein * (0.35 + 0.65 * smoothstep(0.55, 1.0, sin(t * 1.3 + big * 14.0))); c = mix(c, g, vein * 0.5); }
    else { c = mix(a, b, smoothstep(0.32, 0.68, big)) * (0.94 + 0.12 * fine); c = mix(c, mix(g, vec3(1.0, 0.55, 0.7), hash(floor(p * 2.4) + 4.0)), step(0.955, spot) * dotty * 0.9); }
    return c * 0.8; }
  void main() {
    vec2 p = w.xz; float far = length(v), hole = 99.0, open = 0.0; vec2 mid = vec2(0.0), heart = vec2(0.0); float deepL = -99.0, deepD = -99.0, dd[7], db[7], d1 = 1e4; int li = 0; vec2 bent = p + vec2(11.0 * sin(p.y * 0.052 + 1.0) + 5.0 * sin(p.y * 0.13 + p.x * 0.04), 11.0 * sin(p.x * 0.047 + 2.0) + 5.0 * sin(p.x * 0.12 - p.y * 0.05)); for (int i = 0; i < 7; i++) { float l = distance(p, holes[i].xy); dd[i] = l; db[i] = distance(bent, holes[i].xy); if (db[i] < d1) { d1 = db[i]; li = i; } if (l < hole) { hole = l; open = holes[i].z; mid = holes[i].xy; } }
    ${rim ? '' : `if (open > 0.02 && hole < ${EDGE.toFixed(1)}) discard;`}
    vec2 q = (p - vec2(${X0.toFixed(2)}, ${Z0.toFixed(2)})) / ${WIDE.toFixed(1)}, dl = texture2D(map, clamp(q, 0.006, 0.994)).rg; float D = dl.r + 60.0 * length(q - clamp(q, 0.0, 1.0));
    if (grown[li] > 0.01) { float own = d1; for (int i = 0; i < 7; i++) if (i == li) own = dd[i] - swing(p, float(li)); deepL = grown[li] - own; deepD = grown[li] * ${DARK.toFixed(2)} - own; if (deepL > -12.0) { for (int i = 0; i < 7; i++) if (i != li) { float g_ = (db[i] - d1) * 0.5; if (g_ > 12.0) continue; float o_ = dd[i] - swing(p, float(i)); deepL = min(deepL, g_ + 3.0 * max(0.0, grown[i] - o_)); deepD = min(deepD, g_ + 3.0 * max(0.0, grown[i] * ${DARK.toFixed(2)} - o_)); } float cut = D + 60.0 * dl.g; deepL = min(deepL, cut); deepD = min(deepD, cut); } }
    float side = smoothstep(-1.1, 1.1, w.y), wob = fb(p * 0.5 + vec2(t * 0.045, -t * 0.035)) - 0.5, ink = D + wob * 3.4 * smoothstep(-5.0, 0.5, D) + (fb(p * 1.7 - t * 0.02) - 0.5) * 1.2, lit = smoothstep(0.38, 0.62, dl.g + wob * 0.55 * smoothstep(0.0, 0.2, dl.g) * smoothstep(1.0, 0.8, dl.g)), front = dl.g * (1.0 - dl.g) * 4.0;
    vec3 look = v / max(far, 0.001), c = vec3(0.0); vec2 par = look.xz / max(abs(look.y), 0.14); float close = smoothstep(70.0, 18.0, far), rough_ = wob * 5.0 + (fb(p * 1.9) - 0.5) * 1.6, eL = deepL + rough_, eD = deepD + rough_; // what is hidden under a land, or cannot be seen from here, is not worked out
    vec3 night = vec3(0.03, 0.02, 0.09); if (side < 0.997 ? eD < 0.25 || ink < 0.0 : ink < 0.12 && lit < 1.0 && eL < 0.25) { float cloud = fb(p * 0.09 + par * 0.35 + 4.0), cl2 = fb(p * 0.21 - par * 0.6); night = mix(vec3(0.028, 0.016, 0.085), vec3(0.13, 0.06, 0.32), smoothstep(0.35, 0.8, cloud)) + vec3(0.02, 0.10, 0.17) * smoothstep(0.5, 0.85, cl2); night += vec3(0.8, 0.85, 1.4) * stars(p * 0.55 + par * 1.6, 0.10) * 1.2 + vec3(1.2, 0.9, 1.5) * stars(p * 0.23 + par * 1.1 + 9.0, 0.055) * 1.8; }
    if (side > 0.003) {
      vec3 up_ = vec3(0.0); float blades = fb(p * vec2(5.0, 9.0)); if (eL < 0.25) {
      // paper on which the grove was once drawn and rubbed out again
      float h = fb(p * 0.045) * 5.0 + fb(p * 0.16) * 0.8, line = abs(fract(h * 2.4) - 0.5), ln = 1.0 - smoothstep(0.0, 0.05 + far * 0.0012, line); vec3 paper = mix(vec3(0.40, 0.345, 0.32), vec3(0.56, 0.50, 0.45), fb(p * 0.07 + 2.0)) * (0.94 + 0.12 * fb(p * 2.6)) - vec3(0.10, 0.085, 0.05) * ln * smoothstep(140.0, 20.0, far); float strange = smoothstep(18.0, 110.0, D); paper *= mix(vec3(1.0), vec3(0.74, 0.62, 0.84), strange);
      // the darkness that leaked out
      vec3 inkSide = vec3(0.0), green = vec3(0.0); if (lit < 1.0) { inkSide = mix(paper, vec3(0.36, 0.30, 0.52), 0.6 * smoothstep(5.0, 0.0, ink)) * (1.0 - 0.25 * smoothstep(1.6, 0.0, ink)); float k = smoothstep(0.12, -0.12, ink); inkSide = mix(inkSide, night, k) + vec3(0.95, 0.5, 1.7) * smoothstep(0.55, 0.0, abs(ink + 0.28)) * k * 0.8 + vec3(0.25, 0.12, 0.6) * smoothstep(-3.5, 0.0, ink) * k * 0.45; }
      // and the grove that comes back once it is gone
      if (lit > 0.0) {       float g = fb(p * 0.3 + 1.0), petal = step(0.90, hash(floor(p * 2.6))) * smoothstep(0.32, 0.1, length(fract(p * 2.6) - 0.5)) * close; vec3 grass = mix(vec3(0.10, 0.36, 0.07), vec3(0.25, 0.56, 0.10), smoothstep(0.3, 0.7, g)) * (0.93 + 0.14 * blades), sand = mix(vec3(0.60, 0.41, 0.20), vec3(0.72, 0.56, 0.33), fb(p * 1.4)); grass = mix(grass, mix(vec3(0.95, 0.75, 0.25), vec3(0.95, 0.5, 0.65), hash(floor(p * 2.6) + 4.0)), petal * 0.9); grass = mix(grass, sand, 0.85 * smoothstep(-2.3, -3.1, ink + (blades - 0.5) * 1.5) * step(${EDGE.toFixed(1)}, hole + 3.0));
      float gk = smoothstep(0.35, -0.5, ink + (blades - 0.5) * 1.6); green = mix(paper * mix(vec3(1.0), vec3(1.06, 1.04, 0.86), smoothstep(4.0, 0.0, ink)), grass, gk); }
      up_ = mix(inkSide, green, lit) + vec3(1.3, 0.85, 1.9) * front * smoothstep(1.0, -1.0, ink) * 0.16; }
      { float sh, e = eL; if (e > -1.5) { vec3 L_ = landOf(li, p, holes[li].xy, close, sh); float trod = 0.88 * smoothstep(-1.7, -2.5, ink + (blades - 0.5) * 1.5); if (trod > 0.0) L_ = mix(L_, cw[li] * (0.44 + 0.22 * fb(p * 0.5) + 0.12 * fb(p * 3.4)), trod); L_ += c3[li] * sh * 1.3; L_ *= 1.0 - 0.22 * smoothstep(2.2, 0.2, e); float in2 = smoothstep(-0.25, 0.25, e); up_ = mix(up_ * mix(1.0, 0.8, smoothstep(-1.5, 0.0, e)), L_, in2); float grow_ = fresh; up_ += vec3(1.6, 1.2, 0.7) * smoothstep(1.3, 0.0, abs(e)) * grow_; } }
      c += up_ * side;
    }
    if (side < 0.997) {
      // still black water. One sees nothing there, until light has run in
      float ln = length(p - me.xz), rip = sin(ln * 3.0 - t * 4.0) * exp(-ln * 0.5); vec3 low = night * 0.26 + vec3(0.05, 0.035, 0.12) * max(rip, 0.0); float strange = smoothstep(18.0, 110.0, D); low = mix(low, low * vec3(1.25, 0.6, 0.8), strange * 0.8); low += vec3(0.16, 0.09, 0.40) * (smoothstep(0.55, 0.0, abs(ink)) + 0.10 * step(ink, 0.0)) * (1.0 - lit) * smoothstep(60.0, 12.0, far);
      if (lit > 0.0 || front > 0.0 || open > 0.0 && hole < 40.0) { float f1 = fb(p * 0.55 + vec2(t * 0.10, t * 0.05)), f2 = fb(p * 0.9 - vec2(t * 0.07, -t * 0.09)), net = pow(max(1.0 - abs(f1 - f2) * 2.2, 0.0), 6.0); vec3 gold = mix(vec3(0.95, 0.58, 0.24), vec3(1.25, 1.0, 0.68), f1); float k = smoothstep(0.25, -1.6, ink) * lit;
      low = mix(low, gold * (0.17 + 0.42 * net), k * 0.86) + gold * (smoothstep(0.30, 0.0, abs(ink)) * 0.75 + 0.16 * exp(-max(ink, 0.0) * 0.45) * step(0.0, ink)) * lit + gold * front * smoothstep(1.0, -1.0, ink) * 0.25; low += gold * 0.5 * exp(-max(hole - ${RING.toFixed(1)}, 0.0) * 0.4) * open; }
      { float sh, e = eD; if (e > -1.5) { vec3 L_ = landOf(li, p, holes[li].xy, close, sh) * vec3(0.30, 0.29, 0.46); L_ += c3[li] * (sh * 1.6 + 0.10 * pow(fb(p * 0.6 + t * 0.03), 2.0)); L_ = mix(L_, low, smoothstep(-1.2, -2.4, ink) * 0.72 * lit); L_ += c3[li] * smoothstep(1.1, 0.0, abs(e)) * 0.28; low = mix(low, L_, smoothstep(-0.25, 0.25, e)); float grow_ = fresh; low += vec3(1.6, 1.2, 0.7) * smoothstep(1.3, 0.0, abs(e)) * grow_; } }
      c += low * (1.0 - side);
    }
    ${rim ? `float s2 = abs(n.y); c *= 0.62 + 0.38 * s2; c += vec3(1.5, 1.0, 0.5) * smoothstep(0.16, 0.0, abs(w.y + 0.12 * sin(atan(p.y - mid.y, p.x - mid.x + 1e-5) * 9.0 + t))) * 0.9;` : `
    // a closed hole: the darkness turns in it, too thick to pass
    if (hole < ${(RING + 1.2).toFixed(1)}) { vec2 z = p - mid; float a = atan(z.y, z.x + 1e-5), s = sin(a * 3.0 + log(hole + 0.15) * 5.0 + t * 1.4) * 0.5 + 0.5, in_ = smoothstep(${RING.toFixed(1)}, ${(RING - 0.5).toFixed(1)}, hole); vec3 deep = mix(vec3(0.004, 0.0, 0.02), vec3(0.34, 0.13, 0.85), s * smoothstep(0.3, 3.6, hole)) * mix(0.3, 1.0, side); c = mix(c, deep, in_); c += vec3(1.3, 0.8, 2.2) * smoothstep(0.3, 0.0, abs(hole - ${RING.toFixed(1)})) * mix(0.25, 1.0, side); }`}
    c = mix(c, haze, smoothstep(fogN, fogF, far)); gl_FragColor = vec4(max(c, 0.0), 1.0);
  }` }); return { flat: make(false), rim: make(true) };
}
// the round edge of an open hole: found by walking towards the shape from its middle
export function rimShape() { const h = { x: 0, z: 0 }, f = (r, y) => { const d = abs(y) - THICK; return meet(d, RING - r, 2.7); }, l = [[EDGE + 0.05, THICK]]; for (let i = 0; i <= 26; i++) { const a = PI / 2 + i / 26 * PI, cx = RING + 2.4; let s = 0.2; for (let k = 0; k < 60; k++) { const d = -f(cx + cos(a) * s, sin(a) * s); if (d < 0.002) break; s += d * 0.8; } l.push([cx + cos(a) * s, sin(a) * s]); } l.push([EDGE + 0.05, -THICK]); void h; return new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 72); }
