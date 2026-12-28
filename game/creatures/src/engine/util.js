/* Project Wonder — engine/util.js
   Small shared helpers: maths, deterministic randomness and noise, colours. No game logic lives here. */
import * as THREE from '../../lib/three.min.js?v=0.186.0';   // a path, not the import map name: this file also runs in workers

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
// frame-rate independent smoothing: move a fraction of the way each second
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
// the shortest way round from angle a to angle b
export const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// Seeded random numbers: the same seed always gives the same sequence (worlds look the same every visit).
export function rng(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// a stable random number in 0..1 for a grid cell (and an optional salt)
export function hash2(x, z, salt = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(salt | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// smooth value noise and a few layers of it
export function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
export function fbm(x, z) {
  return noise(x, z) * 0.6 + noise(x * 2.1 + 7, z * 2.1 - 3) * 0.3 + noise(x * 4.3 - 11, z * 4.3 + 5) * 0.1;
}
export const pick = (arr, r) => arr[Math.floor(r() * arr.length) % arr.length];

// Colours: hex strings in, cached THREE.Color out (THREE converts sRGB hex to linear for us).
const colCache = new Map();
export function col(hex) {
  let c = colCache.get(hex);
  if (!c) { c = new THREE.Color(hex); colCache.set(hex, c); }
  return c;
}
export function shade(hex, k) {
  return '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
}
