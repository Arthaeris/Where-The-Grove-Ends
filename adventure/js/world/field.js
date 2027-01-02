// THE GROUND. A world is one or more bodies, each a function that tells how far a point is from its surface (below 0: inside the rock).
// From that comes everything: where one stands, which way is down, what one bumps into, and the mesh that is drawn
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { min, max, abs, sqrt, floor, hypot, ceil } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), step = (a, b, x) => (x = clamp((x - a) / (b - a)), x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
// smooth union, smooth cut
export const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, meet = (a, b, k) => -join(-a, -b, k);
const P = new Uint8Array(512); { let s = 1234567; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, l = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } for (let i = 0; i < 512; i++) P[i] = l[i & 255]; }
// soft noise, from -1 to 1
export function noise(x, y, z) {
  const X = floor(x), Y = floor(y), Z = floor(z); x -= X; y -= Y; z -= Z; const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), a = X & 255, b = Y & 255, c = Z & 255;
  const A = P[a] + b, B = P[(a + 1) & 255] + b, AA = P[A & 255] + c, AB = P[(A + 1) & 255] + c, BA = P[B & 255] + c, BB = P[(B + 1) & 255] + c, h = i => P[i & 255];
  return (mix(mix(mix(h(AA), h(BA), u), mix(h(AB), h(BB), u), v), mix(mix(h(AA + 1), h(BA + 1), u), mix(h(AB + 1), h(BB + 1), u), v), w)) / 127.5 - 1;
}
export function random(seed) { let s = (seed * 7919 + 13) % 2147483647 || 1; for (let i = 0; i < 5; i++) s = (s * 16807) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const E = 0.06;
export class Field {
  // bodies: { at, reach, far(x, y, z), pull(x, y, z), cell, paint }. pull is the calm shape that decides where down is; without it, far does
  constructor(bodies) { this.bodies = bodies; }
  body(p) { let best = this.bodies[0], top = Infinity; for (const b of this.bodies) { const d = hypot(p.x - b.at.x, p.y - b.at.y, p.z - b.at.z) - b.reach; if (d < top) { top = d; best = b; } } return best; }
  far(p, b = this.body(p)) { return b.far(p.x - b.at.x, p.y - b.at.y, p.z - b.at.z); }
  slope(p, out, f, b, e = E) { const x = p.x - b.at.x, y = p.y - b.at.y, z = p.z - b.at.z, a = f(x + e, y - e, z - e), c = f(x - e, y - e, z + e), d = f(x - e, y + e, z - e), g = f(x + e, y + e, z + e); out.set(a - c - d + g, -a - c + d + g, -a + c - d + g); const l = out.length(); return l > 1e-9 ? out.multiplyScalar(1 / l) : out.set(0, 1, 0); }
  // what is up at p. The calm shape is asked over a wide span, so that it turns gently over edges
  up(p, out = V(), b = this.body(p)) { if (b.lean) return b.lean(p.x - b.at.x, p.y - b.at.y, p.z - b.at.z, out); return this.slope(p, out, b.pull ?? b.far, b, b.wide ?? 0.5); }
  normal(p, out = V(), b = this.body(p)) { return this.slope(p, out, b.far, b); }
  // the ground nearest to p: { p, up, n }
  drop(p, o = V()) { const b = this.body(p), n = V(); o.copy(p); for (let i = 0; i < 30; i++) { const d = this.far(o, b); if (abs(d) < 0.004) break; this.slope(o, n, b.far, b); o.addScaledVector(n, -d * 0.9); } return { p: o, up: this.up(o, V(), b), n: this.normal(o, V(), b) }; }
  // straight down from p
  below(p, up, most = 12) { const b = this.body(p), o = p.clone(); let s = 0; for (let i = 0; i < 60 && s < most; i++) { const d = this.far(o, b); if (d < 0.01) return { p: o, far: s }; const k = max(0.03, d * 0.8); o.addScaledVector(up, -k); s += k; } return null; }
  // how far one can go from a along dir before rock comes nearer than wide
  clear(a, dir, most, wide = 0.3) { const o = V(); let s = 0.2; for (let i = 0; i < 40 && s < most; i++) { o.copy(a).addScaledVector(dir, s); const d = this.far(o); if (d < wide) return s; s += max(0.12, (d - wide) * 0.85); } return most; }
}

// ---------- THE MESH: naive surface nets. Only blocks near the surface are looked at
export function mesh(b) {
  const c = b.cell ?? 0.35, B = 6, n = ceil(b.reach * 2 / c / B) * B, o = -n * c / 2, N = n + 1, id = (i, j, k) => i + N * (j + N * k), f = b.far, live = [], half = B * c / 2 * sqrt(3) * (b.stretch ?? 1.4);
  // blocks that look near the surface, and from them on every neighbour the surface runs into. So no steep wall is ever missed
  const nb = n / B, gb = nb + 1, blocks = new Array(gb * gb * gb), B2 = B * B, B3 = B2 * B, spot = (i, j, k) => { const a = (i / B) | 0, b_ = (j / B) | 0, c_ = (k / B) | 0, q = a + gb * (b_ + gb * c_); return (blocks[q] ??= new Float32Array(B3).fill(1e3)); }, inner = (i, j, k) => i % B + B * (j % B) + B2 * (k % B), read = (i, j, k) => { const l = blocks[((i / B) | 0) + gb * (((j / B) | 0) + gb * ((k / B) | 0))]; return l ? l[inner(i, j, k)] : 1e3; }; // only what lies near the surface takes room
  const seen = new Uint8Array(nb * nb * nb), ask = [], want = (i, j, k) => { if (i < 0 || j < 0 || k < 0 || i >= nb || j >= nb || k >= nb) return; const q = i + nb * (j + nb * k); if (!seen[q]) { seen[q] = 1; ask.push([i, j, k]); } };
  for (let k = 0; k < nb; k++) for (let j = 0; j < nb; j++) for (let i = 0; i < nb; i++) if (abs(f(o + (i + 0.5) * B * c, o + (j + 0.5) * B * c, o + (k + 0.5) * B * c)) < half) want(i, j, k);
  while (ask.length) { const [bi, bj, bk] = ask.pop(), i = bi * B, j = bj * B, k = bk * B; live.push([i, j, k]); const lo = [0, 0, 0, 0, 0, 0], hi = [0, 0, 0, 0, 0, 0]; for (let z = 0; z <= B; z++) for (let y = 0; y <= B; y++) for (let x = 0; x <= B; x++) { const l_ = spot(i + x, j + y, k + z), q = inner(i + x, j + y, k + z); let v = l_[q]; if (v === 1e3) v = l_[q] = f(o + (i + x) * c, o + (j + y) * c, o + (k + z) * c); const l = v < 0 ? lo : hi; if (!x) l[0] = 1; if (x === B) l[1] = 1; if (!y) l[2] = 1; if (y === B) l[3] = 1; if (!z) l[4] = 1; if (z === B) l[5] = 1; }
    if (lo[0] && hi[0]) want(bi - 1, bj, bk); if (lo[1] && hi[1]) want(bi + 1, bj, bk); if (lo[2] && hi[2]) want(bi, bj - 1, bk); if (lo[3] && hi[3]) want(bi, bj + 1, bk); if (lo[4] && hi[4]) want(bi, bj, bk - 1); if (lo[5] && hi[5]) want(bi, bj, bk + 1); }
  const vert = new Map(), pos = [], tris = [], e8 = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ed = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], val = new Float32Array(8);
  const cellAt = (i, j, k) => { const key = id(i, j, k), had = vert.get(key); if (had !== undefined) return had; let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) val[q] = read(i + e8[q][0], j + e8[q][1], k + e8[q][2]); for (const [a, q] of ed) if (val[a] < 0 !== val[q] < 0 && val[a] < 999 && val[q] < 999) { const t = val[a] / (val[a] - val[q]), A = e8[a], Q = e8[q]; x += A[0] + (Q[0] - A[0]) * t; y += A[1] + (Q[1] - A[1]) * t; z += A[2] + (Q[2] - A[2]) * t; m++; } if (!m) { vert.set(key, -1); return -1; } pos.push(o + (i + x / m) * c, o + (j + y / m) * c, o + (k + z / m) * c); const r = pos.length / 3 - 1; vert.set(key, r); return r; };
  const quad = (out, a, q, w, e) => { if (min(a, q, w, e) >= 0) { if (out) tris.push(a, q, w, a, w, e); else tris.push(a, w, q, a, e, w); } };
  for (const [bi, bj, bk] of live) for (let z = 0; z < B; z++) for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const i = bi + x, j = bj + y, k = bk + z; if (!i || !j || !k) continue; const s = read(i, j, k) < 0, a = read(i + 1, j, k), q = read(i, j + 1, k), w = read(i, j, k + 1);
    if (a < 999 && s !== a < 0) quad(s, cellAt(i, j - 1, k - 1), cellAt(i, j, k - 1), cellAt(i, j, k), cellAt(i, j - 1, k)); if (q < 999 && s !== q < 0) quad(!s, cellAt(i - 1, j, k - 1), cellAt(i, j, k - 1), cellAt(i, j, k), cellAt(i - 1, j, k)); if (w < 999 && s !== w < 0) quad(s, cellAt(i - 1, j - 1, k), cellAt(i, j - 1, k), cellAt(i, j, k), cellAt(i - 1, j, k)); }
  // every corner onto the true surface, with its normal, what is up there, and what the ground is made of
  const FB = { ...b, at: V() }, F = new Field([FB]), nrm = new Float32Array(pos.length), up = new Float32Array(pos.length), mat = new Float32Array(pos.length / 3 * 4), p = V(), q = V(), u = V(), far = (x, y, z) => f(x, y, z);
  for (let i = 0; i < pos.length; i += 3) { p.set(pos[i], pos[i + 1], pos[i + 2]); F.slope(p, q, far, FB); p.addScaledVector(q, -f(p.x, p.y, p.z) * 0.9); F.slope(p, q, far, FB, c * 0.4); F.up(p, u, FB); p.toArray(pos, i); q.toArray(nrm, i); u.toArray(up, i); mat.set(b.paint?.(p, q, u) ?? [0, 0, 0, 0], i / 3 * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('up', new THREE.BufferAttribute(up, 3)); g.setAttribute('mat', new THREE.BufferAttribute(mat, 4)); g.setIndex(tris); g.computeBoundingSphere(); return g;
}
