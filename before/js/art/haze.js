// Soft noise in a small picture that repeats without a seam: r: large clouds, g: finer clouds, b: cells (for light on water), a: fine grain
import * as THREE from 'three';
let tex = null;
export function haze() {
  if (tex) return tex; const S = 256, D = new Uint8Array(S * S * 4), R = n => { const a = new Float32Array(n * n); let s = n * 7919 + 3; for (let i = 0; i < a.length; i++) { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; a[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } return a; }, grids = {}; for (const n of [4, 8, 16, 32, 64, 128]) grids[n] = R(n);
  const val = (n, x, y) => { const g = grids[n], u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => g[(r % n) * n + p % n]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  const fbm = (list, x, y) => { let s = 0, w = 0, k = 1; for (const n of list) { s += val(n, x, y) * k; w += k; k *= 0.52; } return s / w; }, N = 9, px = R(9), py = R(16);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = (y * S + x) * 4; D[o] = Math.min(255, Math.max(0, (fbm([4, 8, 16, 32, 64], x, y) - 0.5) * 2 * 255 + 128)); D[o + 1] = Math.min(255, Math.max(0, (fbm([16, 32, 64, 128], x, y) - 0.5) * 1.9 * 255 + 128));
    const u = x / S * N, v = y / S * N, i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = (i + a + N) % N, q = (j + b + N) % N, k = q * N + p, dx = i + a + 0.15 + px[k] * 0.7 - u, dy = j + b + 0.15 + py[k] * 0.7 - v, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } D[o + 2] = Math.min(255, (d2 - d1) * 255); D[o + 3] = val(128, x, y) * 255;
  }
  tex = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; return tex;
}
