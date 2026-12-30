/* Project Wonder — creatures/sculpt.js
   How creatures are made. Each form is described as a few soft shapes (ellipsoids and tapered capsules)
   that are melted together with a "smooth union": where an ear meets a head, or a leg meets a body, the
   surfaces flow into each other with a small fillet, like clay. There are no seams and no gaps.

   The shapes form a signed distance field. It is turned into one smooth mesh (surface nets, then every
   vertex is pulled exactly onto the surface, with normals taken from the field). Colours are painted
   into the vertices: each shape has a colour, and "paint" shapes recolour a region (a belly, ear tips,
   socks) without changing the form. Every vertex is also bound to bones (body, head, ears, legs, tail…),
   weighted by how close it is to the shapes of each bone, so the whole creature bends smoothly as one
   skin: it is a single skinned mesh and costs one draw call. Eyes, cheeks, noses and mouths are small
   pieces that are placed onto the surface (found by marching through the field) and merged in too.

   Glowing parts (a tail flame, wing spots, antennae) carry an "emit" value: they light themselves and
   shine through the bloom, more so at night. */
import { enrich } from './rig.js';
import * as THREE from '../../lib/three.min.js?v=0.186.0';   // a path, not the import map name: this file also runs in a worker

import { addPiece, matOf } from './pieces.js';

// ----- shapes -----
// ell: an ellipsoid. cap: a capsule from a to b that tapers from radius r1 to r2.
// Options: b = bone, k = how softly it melts into what came before, paint = recolour only,
// sub = carve away, soft = paint edge width, rot = [x,y,z] rotation, scl = [x,y,z] squash (around o),
// emit = glow strength, w = how far its bone influence reaches, m = material (see pieces.js),
// c2 = second colour: along a capsule from a to b, or along gd (default: up) for the others; gr:[from,to] where it changes.
// Paint can have a pattern: pat:'stripe' (axis, freq, duty, warp), 'spot' (freq, size), 'ring' (rosettes), and rough:amount for a ragged edge.
export const ell = (c, x, y, z, rx, ry, rz, o = {}) => ({ t: 0, c, p: [x, y, z], r: [rx, ry, rz], ...o });
export const cap = (c, a, b, r1, r2 = r1, o = {}) => ({ t: 1, c, pa: a, pb: b, r1, r2, ...o });
// tor: a ring (around the y axis before rot) with ring radius R and tube radius r.
// box: a rounded box with half sizes hx, hy, hz and edge rounding rr (stone plates).
// shard: a six-sided crystal from a to b, radius r, with a pointed tip at b.
export const tor = (c, x, y, z, R, r, o = {}) => ({ t: 2, c, p: [x, y, z], R, rt: r, ...o });
export const box = (c, x, y, z, hx, hy, hz, rr = 0.02, o = {}) => ({ t: 3, c, p: [x, y, z], h: [hx, hy, hz], rr, ...o });
export const shard = (c, a, b, r, o = {}) => ({ t: 4, c, pa: a, pb: b, r1: r, ...o });
// a flat oval from a to b (a leaf, a fin, a petal, a feather), w wide and th thick, its flat side facing n
export const leaf = (c, a, b, w, th, n = [0, 1, 0], o = {}) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d);
  return ell(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, len / 2, th, { axes: [d, n], ...o });
};
// left/right twins: fn(side) is called with -1 and +1
export const both = (fn) => [fn(-1), fn(1)].flat();

const col3 = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

function compile(prim, bones) {
  const P = { ...prim, col: col3(prim.c || '#ff00ff'), emitV: prim.emit || 0, bi: bones.indexOf(prim.b || 'body') };
  if (P.bi < 0) P.bi = 0;
  P.k = prim.k ?? 0.04; P.mt = prim.m !== undefined ? matOf(prim.m) : null; P.col2 = prim.c2 ? col3(prim.c2) : null;
  let cx, cy, cz, R;
  if (P.t === 0) {
    const [px, py, pz] = P.p, [rx, ry, rz] = P.r, rmin = Math.min(rx, ry, rz);
    P.f = (x, y, z) => {
      const ex = (x - px) / rx, ey = (y - py) / ry, ez = (z - pz) / rz;
      const k0 = Math.sqrt(ex * ex + ey * ey + ez * ez);
      const k1 = Math.sqrt(ex * ex / (rx * rx) + ey * ey / (ry * ry) + ez * ez / (rz * rz));
      return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -rmin;
    };
    [cx, cy, cz] = P.p; R = Math.max(rx, ry, rz);
  } else if (P.t === 2) {
    const [px, py, pz] = P.p, Rr = P.R, rt = P.rt;
    P.f = (x, y, z) => { const dx = x - px, dz = z - pz, q = Math.sqrt(dx * dx + dz * dz) - Rr, dy = y - py; return Math.sqrt(q * q + dy * dy) - rt; };
    [cx, cy, cz] = P.p; R = Rr + rt;
  } else if (P.t === 3) {
    const [px, py, pz] = P.p, rr = P.rr, hx = P.h[0] - rr, hy = P.h[1] - rr, hz = P.h[2] - rr;
    P.f = (x, y, z) => {
      const qx = Math.abs(x - px) - hx, qy = Math.abs(y - py) - hy, qz = Math.abs(z - pz) - hz;
      const mx = Math.max(qx, 0), my = Math.max(qy, 0), mz = Math.max(qz, 0);
      return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, qy, qz), 0) - rr;
    };
    [cx, cy, cz] = P.p; R = Math.hypot(...P.h);
  } else if (P.t === 4) {
    // a hexagonal prism along a→b with a pointed tip
    const A = new THREE.Vector3(...P.pa), Bv = new THREE.Vector3(...P.pb), r = P.r1;
    const ax = Bv.clone().sub(A), len = ax.length(); ax.normalize();
    const ux = new THREE.Vector3(Math.abs(ax.y) < 0.9 ? 0 : 1, Math.abs(ax.y) < 0.9 ? 1 : 0, 0).cross(ax).normalize(), uz = new THREE.Vector3().crossVectors(ax, ux);
    const tip = r * 1.5, inv = 1 / Math.hypot(1, tip / r);
    P.f = (x, y, z) => {
      const dx = x - A.x, dy = y - A.y, dz = z - A.z;
      const h = dx * ax.x + dy * ax.y + dz * ax.z, u = Math.abs(dx * ux.x + dy * ux.y + dz * ux.z), w = Math.abs(dx * uz.x + dy * uz.y + dz * uz.z);
      const hex = Math.max(u * 0.866025 + w * 0.5, w);
      return Math.max(hex - r, -h, (h - len + hex * tip / r) * inv);
    };
    cx = (A.x + Bv.x) / 2; cy = (A.y + Bv.y) / 2; cz = (A.z + Bv.z) / 2; R = len / 2 + r * 1.2;
  } else {
    const [ax, ay, az] = P.pa, [bx, by, bz] = P.pb, r1 = P.r1, r2 = P.r2;
    const bax = bx - ax, bay = by - ay, baz = bz - az;
    const l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
    P.f = (x, y, z) => {
      const pax = x - ax, pay = y - ay, paz = z - az;
      const yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
      const xx = pax * l2 - bax * yy, xy = pay * l2 - bay * yy, xz = paz * l2 - baz * yy;
      const x2 = xx * xx + xy * xy + xz * xz, y2 = yy * yy * l2, z2 = zz * zz * l2;
      const k = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
      if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
      return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
    };
    cx = (ax + bx) / 2; cy = (ay + by) / 2; cz = (az + bz) / 2; R = Math.sqrt(l2) / 2 + Math.max(r1, r2);
  }
  // optional rotation / squash around an origin
  if (prim.rot || prim.scl || prim.axes) {
    const o = prim.o || (P.p || P.pa);
    let m;
    if (prim.axes) {
      // turn the shape so its own y axis points along axes[0], with its flat side (z) facing axes[1]
      const Y = new THREE.Vector3(...prim.axes[0]).normalize(), Z0 = new THREE.Vector3(...prim.axes[1]);
      const X = new THREE.Vector3().crossVectors(Y, Z0).normalize(), Z = new THREE.Vector3().crossVectors(X, Y);
      m = new THREE.Matrix4().makeBasis(X, Y, Z);
    } else m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(prim.rot || [0, 0, 0])));
    const e = m.elements; // column-major; inverse rotation = transpose
    const s = prim.scl || [1, 1, 1], smin = Math.min(...s), f0 = P.f;
    const [ox, oy, oz] = o;
    P.f = (x, y, z) => {
      const dx = x - ox, dy = y - oy, dz = z - oz;
      const qx = (e[0] * dx + e[1] * dy + e[2] * dz) / s[0];
      const qy = (e[4] * dx + e[5] * dy + e[6] * dz) / s[1];
      const qz = (e[8] * dx + e[9] * dy + e[10] * dz) / s[2];
      return f0(ox + qx, oy + qy, oz + qz) * smin;
    };
    const v = new THREE.Vector3((cx - ox) * s[0], (cy - oy) * s[1], (cz - oz) * s[2]).applyMatrix4(m);
    cx = ox + v.x; cy = oy + v.y; cz = oz + v.z; R *= Math.max(...s);
  }
  P.bc = [cx, cy, cz]; P.br = R;
  if (P.col2) {
    let A, D;
    if (P.t === 1 || P.t === 4) { A = P.pa; D = [P.pb[0] - A[0], P.pb[1] - A[1], P.pb[2] - A[2]]; }
    else { const g = prim.gd || [0, 1, 0], l = Math.hypot(...g), e = P.r ? Math.hypot(g[0] / l * P.r[0], g[1] / l * P.r[1], g[2] / l * P.r[2]) : R; A = [cx - g[0] / l * e, cy - g[1] / l * e, cz - g[2] / l * e]; D = g.map((v) => v / l * 2 * e); }
    const l2 = D[0] * D[0] + D[1] * D[1] + D[2] * D[2] || 1, [g0, g1] = prim.gr || [0, 1];
    P.gt = (x, y, z) => { const t = ((x - A[0]) * D[0] + (y - A[1]) * D[1] + (z - A[2]) * D[2]) / l2, q = Math.min(1, Math.max(0, (t - g0) / (g1 - g0))); return q * q * (3 - 2 * q); };
  }
  return P;
}

// ----- small noises for markings -----
const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
}
function cellular(x, y, z) {   // distance to the nearest of scattered points
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let b = 9;
  for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let d = -1; d < 2; d++) {
    const p = i + a, q = j + c, r = k + d, dx = p + 0.2 + 0.6 * h3(p, q, r) - x, dy = q + 0.2 + 0.6 * h3(q + 57, r, p) - y, dz = r + 0.2 + 0.6 * h3(r, p + 91, q) - z, e = dx * dx + dy * dy + dz * dz; if (e < b) b = e;
  }
  return Math.sqrt(b);
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function pattern(s, x, y, z) {   // 0..1: how much of the paint lands here
  const sx = s.mirror === false ? x : Math.abs(x);   // markings are the same on both sides
  if (s.pat === 'stripe') { const a = s.axis || [0, 0, 1], w = (noise3(sx * 5 + 3, y * 5, z * 5) - 0.5) * (s.warp ?? 0.5), q = (sx * a[0] + y * a[1] + z * a[2]) * (s.freq || 6) + w, d = Math.abs(q - Math.round(q)) * 2, u = s.duty ?? 0.45; return 1 - ss(u - 0.1, u + 0.1, d); }
  const f = s.freq || 6, d = cellular(sx * f, y * f, z * f), r = s.size ?? 0.34;
  if (s.pat === 'spot') return 1 - ss(r - 0.05, r + 0.05, d);
  if (s.pat === 'ring') return (1 - ss(r - 0.05, r + 0.05, d)) * ss(r * 0.45, r * 0.6, d);
  return 1;
}

// ----- the field -----
function makeField(prims) {
  const shapes = prims.filter((p) => !p.paint);
  const n = shapes.length;
  const dist = (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < n; i++) {
      const s = shapes[i];
      const dx = x - s.bc[0], dy = y - s.bc[1], dz = z - s.bc[2];
      const lb = Math.sqrt(dx * dx + dy * dy + dz * dz) - s.br;   // the shape is at least this far away
      const k = s.k;
      if (s.sub) {
        if (lb > k) continue;
        const di = -s.f(x, y, z), h = Math.max(k - Math.abs(d - di), 0) / k;
        d = Math.max(d, di) + h * h * k * 0.25;
      } else {
        if (lb - d > k) continue;
        const di = s.f(x, y, z), h = Math.max(k - Math.abs(d - di), 0) / k;
        d = Math.min(d, di) - h * h * k * 0.25;
      }
    }
    return d;
  };
  return { shapes, dist };
}

// colour, glow and bone weights at a point on the surface
function shadeAt(prims, nb, x, y, z, out) {
  let d = 1e9, r = 1, g = 0, b = 1, em = 0;
  const w = out.w; w.fill(0); const m = out.m; m.fill(0);
  for (const s of prims) {
    if (s.paint) {
      let di = s.f(x, y, z); const soft = s.soft ?? 0.012;
      if (di > soft + (s.rough || 0)) continue;
      if (s.rough) di += (noise3(Math.abs(x) * 22, y * 22, z * 22) - 0.5) * 2 * s.rough;
      const t = Math.min(1, Math.max(0, (soft - di) / (2 * soft)));
      let a = t * t * (3 - 2 * t) * (s.op ?? 1);
      if (a > 0 && s.pat) a *= pattern(s, x, y, z);
      if (a > 0) {
        let c = s.col; if (s.gt) { const q = s.gt(x, y, z); c = [c[0] + (s.col2[0] - c[0]) * q, c[1] + (s.col2[1] - c[1]) * q, c[2] + (s.col2[2] - c[2]) * q]; }
        r += (c[0] - r) * a; g += (c[1] - g) * a; b += (c[2] - b) * a; em += (s.emitV - em) * a;
        if (s.mt) for (let i = 0; i < 8; i++) m[i] += (s.mt[i] - m[i]) * a;
      }
      continue;
    }
    const di = s.f(x, y, z);
    if (s.sub) continue;
    // bone influence: strong inside and near the shape, fading with distance
    const reach = s.w ?? 0.05;
    w[s.bi] += Math.exp(-Math.max(di, 0) / reach) * (s.wt ?? 1);
    // colour follows the smooth union, with a crisper blend than the shape itself
    const kc = Math.max(0.004, s.k * 0.35);
    const h = Math.min(1, Math.max(0, 0.5 + 0.5 * (di - d) / kc));   // weight of what came before
    if (h < 1) {
      let c = s.col; if (s.gt) { const q = s.gt(x, y, z); c = [c[0] + (s.col2[0] - c[0]) * q, c[1] + (s.col2[1] - c[1]) * q, c[2] + (s.col2[2] - c[2]) * q]; }
      r = c[0] + (r - c[0]) * h; g = c[1] + (g - c[1]) * h; b = c[2] + (b - c[2]) * h;
      const mt = s.mt || out.base; for (let i = 0; i < 8; i++) m[i] = mt[i] + (m[i] - mt[i]) * h;
    }
    em = s.emitV + (em - s.emitV) * h;
    d = Math.min(d, di);
  }
  out.c[0] = r; out.c[1] = g; out.c[2] = b; out.e = em;
  // keep the 4 strongest bones
  const idx = [0, 1, 2, 3], wt = [0, 0, 0, 0];
  for (let i = 0; i < nb; i++) {
    const v = w[i];
    let m = 0; for (let j = 1; j < 4; j++) if (wt[j] < wt[m]) m = j;
    if (v > wt[m]) { wt[m] = v; idx[m] = i; }
  }
  const sum = wt[0] + wt[1] + wt[2] + wt[3] || 1;
  for (let j = 0; j < 4; j++) { out.si[j] = idx[j]; out.sw[j] = wt[j] / sum; }
}

// ----- meshing: surface nets -----
function polygonize(dist, min, max, step) {
  const nx = Math.ceil((max[0] - min[0]) / step) + 1, ny = Math.ceil((max[1] - min[1]) / step) + 1, nz = Math.ceil((max[2] - min[2]) / step) + 1;
  const V = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k);
  // coarse pass first: blocks of 4x4x4 samples far from the surface are filled without sampling each point
  const B = 4, reach = step * B * 0.9;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const d = dist(min[0] + (bi + B / 2) * step, min[1] + (bj + B / 2) * step, min[2] + (bk + B / 2) * step);
    const far = Math.abs(d) > reach + step;
    for (let k = bk; k < Math.min(nz, bk + B); k++) for (let j = bj; j < Math.min(ny, bj + B); j++) for (let i = bi; i < Math.min(nx, bi + B); i++)
      V[at(i, j, k)] = far ? d : dist(min[0] + i * step, min[1] + j * step, min[2] + k * step);
  }
  const cx = nx - 1, cy = ny - 1;
  const cell = new Int32Array(cx * cy * (nz - 1)).fill(-1);
  const cat = (i, j, k) => i + cx * (j + cy * k);
  const pos = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      const v = V[at(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
      cv[c] = v; if (v < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t;
      sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
      sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
      n++;
    }
    cell[cat(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / n) * step, min[1] + (j + sy / n) * step, min[2] + (k + sz / n) * step);
  }
  const idx = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, d, c, a, c, b); else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = V[at(i, j, k)] < 0;
    // edge along x: cells around it in (y, z)
    if (i < nx - 1 && v0 !== (V[at(i + 1, j, k)] < 0))
      quad(cell[cat(i, j - 1, k - 1)], cell[cat(i, j, k - 1)], cell[cat(i, j, k)], cell[cat(i, j - 1, k)], !v0);
    if (j < ny - 1 && v0 !== (V[at(i, j + 1, k)] < 0))
      quad(cell[cat(i - 1, j, k - 1)], cell[cat(i - 1, j, k)], cell[cat(i, j, k)], cell[cat(i, j, k - 1)], !v0);
    if (k < nz - 1 && v0 !== (V[at(i, j, k + 1)] < 0))
      quad(cell[cat(i - 1, j - 1, k)], cell[cat(i, j - 1, k)], cell[cat(i, j, k)], cell[cat(i - 1, j, k)], !v0);
  }
  return { pos, idx };
}

function grad(dist, x, y, z, e = 0.0015) {
  const gx = dist(x + e, y, z) - dist(x - e, y, z);
  const gy = dist(x, y + e, z) - dist(x, y - e, z);
  const gz = dist(x, y, z + e) - dist(x, y, z - e);
  const l = Math.hypot(gx, gy, gz) || 1;
  return [gx / l, gy / l, gz / l];
}

// march from a point inside the shape along a direction to the surface: { p, n }
function surfaceHit(dist, from, dir) {
  const l = Math.hypot(...dir); const d = dir.map((v) => v / l);
  let a = 0, b = 0;
  for (let t = 0; t < 3; t += 0.004) { if (dist(from[0] + d[0] * t, from[1] + d[1] * t, from[2] + d[2] * t) > 0) { b = t; break; } a = t; }
  for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (dist(from[0] + d[0] * m, from[1] + d[1] * m, from[2] + d[2] * m) > 0) b = m; else a = m; }
  const p = [from[0] + d[0] * b, from[1] + d[1] * b, from[2] + d[2] * b];
  return { p, n: grad(dist, ...p) };
}

// ----- decals: eyes, cheeks, noses, mouths, sitting on the surface -----
const sphereGeo = { hi: new THREE.SphereGeometry(1, 18, 13), lo: new THREE.SphereGeometry(1, 7, 5), tiny: new THREE.SphereGeometry(1, 6, 4) };
// a frame on the surface: z = normal, y = "up" along the surface, x = right
function frame(n, upHint = [0, 1, 0]) {
  const N = new THREE.Vector3(...n);
  let U = new THREE.Vector3(...upHint).addScaledVector(N, -N.dot(new THREE.Vector3(...upHint)));
  if (U.lengthSq() < 1e-6) U.set(0, 0, 1).addScaledVector(N, -N.z);
  U.normalize();
  const X = new THREE.Vector3().crossVectors(U, N).normalize();
  return new THREE.Matrix4().makeBasis(X, U, N);
}

// the parts list that ends up merged: each piece is a geometry already placed, with colour, glow and bone
function pushGeo(list, g, matrix, color, emit, bone) {
  const G = g.index ? g.toNonIndexed() : g.clone();
  G.applyMatrix4(matrix);
  list.push({ G, c: col3(color), e: emit, bone });
}

function lidGeo(cut, lod) {
  const g = (lod ? sphereGeo.lo : sphereGeo.hi).clone(), P = g.attributes.position, N = g.attributes.normal, R = Math.sqrt(Math.max(0, 1 - cut * cut));
  for (let i = 0; i < P.count; i++) if (P.getY(i) < cut) {
    const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z), k = r > R ? R / r : 1, edge = P.getY(i) > cut - 0.22;
    P.setXYZ(i, x * (edge && r > 0.001 ? R / r : k), cut, z * (edge && r > 0.001 ? R / r : k)); if (!edge) N.setXYZ(i, 0, -1, 0);
  }
  return g;
}

function buildDecals(decals, field, bones, lod) {
  const out = [], extraBones = [];
  const sg = lod ? sphereGeo.lo : sphereGeo.hi;
  for (const D of decals) {
    let bone = D.b || 'head';
    const hit = surfaceHit(field.dist, D.at, D.dir);
    if (D.own) { if (!extraBones.some((b) => b.name === D.own)) extraBones.push({ name: D.own, parent: bone, p: hit.p, rest: D.rest ?? 1 }); bone = D.own; }   // brows and mouths that can move
    const F = frame(hit.n, D.up);
    const place = (u, v, depth, sx, sy, sz, color, emit, b, rz = 0, geo = sg) => {
      const m = new THREE.Matrix4().makeTranslation(hit.p[0], hit.p[1], hit.p[2]).multiply(F)
        .multiply(new THREE.Matrix4().makeTranslation(u, v, depth)).multiply(new THREE.Matrix4().makeRotationZ(rz))
        .multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
      pushGeo(out, geo, m, color, emit, b);
    };
    // a line drawn on the surface (mouths, closed eyes, brows): every point is placed onto the skin
    const line = (pts, t, color, b, emit = 0) => {
      const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
      F.extractBasis(X, Y, Z);
      const ps = pts.map(([u, v]) => {
        const start = new THREE.Vector3(...hit.p).addScaledVector(X, u).addScaledVector(Y, v).addScaledVector(Z, 0.06);
        const h2 = surfaceHit(field.dist, [start.x - Z.x * 0.2, start.y - Z.y * 0.2, start.z - Z.z * 0.2], [Z.x, Z.y, Z.z]);
        return new THREE.Vector3(...h2.p);
      });
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), lod ? 8 : Math.max(12, ps.length * 3), t, 4, false);
      pushGeo(out, tube, new THREE.Matrix4(), color, emit, b);
      for (const q of [ps[0], ps[ps.length - 1]]) pushGeo(out, sphereGeo.tiny, new THREE.Matrix4().makeTranslation(q.x, q.y, q.z).multiply(new THREE.Matrix4().makeScale(t, t, t)), color, emit, b);
    };
    if (D.kind === 'eye') {
      // eyes get their own bone, to blink. Styles: gloss (big and shiny), bead (small and dark), slit (cat or
      // goat pupils), ring (owl: a coloured ring round a pupil), glow (a lit eye, no pupil), arc (closed, content).
      // lid: how far an upper lid comes down (0..1), in lidC; tilt slants it (angry > 0, worried < 0).
      const s = D.size, eb = (D.name || 'eye') + extraBones.length, side = D.side || 1, style = D.style || 'gloss';
      extraBones.push({ name: eb, parent: bone, p: hit.p, rest: D.rest ?? 1 });
      const rx = s * (D.wide || 0.78), ry = s, rz = s * 0.42, sl = (D.slant || 0) * side;
      const shine = (k = 1) => {
        place(-s * 0.26 * side, s * 0.36, rz * 0.55, s * 0.3 * k, s * 0.32 * k, s * 0.12, '#ffffff', 1.1, eb, 0, sphereGeo.lo);
        if (k > 0.7) place(s * 0.26 * side, -s * 0.38, rz * 0.6, s * 0.13, s * 0.13, s * 0.07, '#ffffff', 1.0, eb, 0, sphereGeo.tiny);
      };
      if (style === 'gloss') {
        place(0, 0, -rz * 0.35, rx, ry, rz, D.c || '#231a2e', 0, eb, sl);
        if (D.iris) place(0, -s * 0.3, rz * 0.45, rx * 0.62, ry * 0.42, rz * 0.3, D.iris, 0.15, eb, sl);
        shine();
      } else if (style === 'bead') {
        place(0, 0, -rz * 0.3, rx, ry, rz, D.c || '#1e1626', 0, eb, sl);
        place(-s * 0.25 * side, s * 0.3, rz * 0.55, s * 0.22, s * 0.22, s * 0.1, '#ffffff', 1.0, eb, 0, sphereGeo.tiny);
      } else if (style === 'slit') {
        place(0, 0, -rz * 0.35, rx * 1.08, ry * 1.06, rz, D.c || '#231a2e', 0, eb, sl);
        place(0, 0, -rz * 0.05, rx * 0.94, ry * 0.92, rz * 0.9, D.iris || '#ffc83a', 0.25, eb, sl);
        if (D.slit === 'h') place(0, 0, rz * 0.35, rx * 0.62, ry * 0.2, rz * 0.62, D.pupil || '#1a1220', 0, eb, sl);
        else place(0, 0, rz * 0.35, rx * 0.2, ry * 0.78, rz * 0.62, D.pupil || '#1a1220', 0, eb, sl);
        shine(0.7);
      } else if (style === 'ring') {
        place(0, 0, -rz * 0.35, rx * 1.06, ry * 1.06, rz, D.c || '#1e1626', 0, eb, sl);
        place(0, 0, -rz * 0.02, rx * 0.88, ry * 0.88, rz * 0.9, D.iris || '#ffc94a', 0.3, eb);
        place(0, 0, rz * 0.32, rx * 0.46, ry * 0.46, rz * 0.5, D.pupil || '#1a1220', 0, eb);
        shine(0.8);
      } else if (style === 'glow') {
        place(0, 0, -rz * 0.3, rx, ry, rz, D.iris || '#bff0ff', D.emit ?? 1.6, eb, sl);
        place(0, s * 0.05, rz * 0.3, rx * 0.5, ry * 0.5, rz * 0.4, '#ffffff', 2, eb, sl);
      } else if (style === 'jewel') {
        // a big storybook eye: dark rim, a deep iris that lights up below, a pupil and two highlights; lash = colour of the upper lash line
        place(0, 0, -rz * 0.35, rx * 1.08, ry * 1.06, rz, D.c || '#1d1430', 0, eb, sl);
        place(0, -s * 0.03, -rz * 0.02, rx * 0.92, ry * 0.9, rz * 0.85, D.iris || '#6a4ad0', 0.05, eb, sl);
        place(0, -s * 0.36, rz * 0.3, rx * 0.62, ry * 0.44, rz * 0.56, D.iris2 || '#c9b4ff', 0.3, eb, sl);
        place(0, s * 0.04, rz * 0.3, rx * (D.pw || 0.46), ry * 0.52, rz * 0.62, D.pupil || '#120c1e', 0, eb, sl);
        place(-s * 0.26 * side, s * 0.38, rz * 0.72, s * 0.27, s * 0.29, s * 0.12, '#ffffff', 1.0, eb, 0, sphereGeo.lo);
        place(s * 0.25 * side, -s * 0.36, rz * 0.78, s * 0.12, s * 0.12, s * 0.07, '#ffffff', 0.9, eb, 0, sphereGeo.tiny);
      } else if (style === 'beast') {
        // a hunter's eye: pale sclera, a small iris turned to the front, for proud or fierce faces (use with lid + tilt)
        place(0, 0, -rz * 0.35, rx * 1.1, ry * 1.08, rz, D.c || '#1d1430', 0, eb, sl);
        place(0, 0, -rz * 0.04, rx * 0.95, ry * 0.9, rz * 0.86, D.white || '#fdf6e6', 0.05, eb, sl);
        place(-s * 0.16 * side, 0, rz * 0.26, rx * 0.56, ry * 0.68, rz * 0.6, D.iris || '#ffb020', 0.35, eb, sl);
        place(-s * 0.2 * side, 0, rz * 0.5, rx * 0.22, ry * 0.5, rz * 0.5, D.pupil || '#120c1e', 0, eb, sl);
        place(-s * 0.36 * side, s * 0.3, rz * 0.82, s * 0.15, s * 0.15, s * 0.08, '#ffffff', 1.0, eb, 0, sphereGeo.tiny);
      } else if (style === 'human') {
        // a person's eye: a dark lash rim, white, a round iris lit from below, a pupil, two lights. gaze: how far it looks inwards
        const ri = s * (D.ir || 0.66), g = -(D.gaze ?? 0.06) * s * side;
        place(0, s * 0.03, -rz * 0.42, rx * 1.07, ry * 1.02, rz, D.c || '#2a1a24', 0, eb, sl);
        place(0, -s * 0.02, -rz * 0.12, rx, ry * 0.94, rz * 0.92, D.white || '#fbf6f0', D.whiteE || 0.06, eb, sl);
        place(g, 0, rz * 0.42, ri, ri * 1.08, rz * 0.42, D.rim || '#241a30', 0, eb);
        place(g, -s * 0.03, rz * 0.5, ri * 0.92, ri * 0.98, rz * 0.4, D.iris || '#6a86b8', D.irisE ?? 0.06, eb);
        place(g, -ri * 0.42, rz * 0.62, ri * 0.62, ri * 0.42, rz * 0.34, D.iris2 || '#b8d4f4', D.irisE ?? 0.12, eb);
        place(g, s * 0.02, rz * 0.66, ri * 0.42 * (D.pw || 1), ri * 0.48, rz * 0.34, D.pupil || '#140e1c', 0, eb);
        place(g - s * 0.2, s * 0.26, rz * 0.94, s * 0.17, s * 0.19, s * 0.08, '#ffffff', 1.0, eb, 0, sphereGeo.lo);
        place(g + s * 0.2, -s * 0.24, rz * 0.94, s * 0.08, s * 0.08, s * 0.05, '#ffffff', 0.8, eb, 0, sphereGeo.tiny);
        // the lash line: a dark shell that shows as an edge under the lid, and small flicks at the outer corner
        const li = D.lid || 0.08, tl = (D.tilt || 0) * side;
        place(0, 0, -rz * 0.1, rx * 1.13, ry * 1.12, rz * 1.24, D.lashC || '#22141e', 0, eb, tl, lidGeo(1 - 2 * (li + (D.lashT || 0.07)), lod));
        if (D.flick && !lod) for (let i = 0; i < 2; i++) { const y0 = (1 - 2 * li) * ry * (0.92 - i * 0.55); line([[side * rx * (0.93 + i * 0.1), y0], [side * rx * (1.12 + i * 0.06), y0 + s * 0.06], [side * rx * (1.3 + i * 0.02), y0 + s * (0.2 - i * 0.04)]], s * 0.045, D.lashC || '#22141e', eb); }
      } else if (style === 'arc') {
        const k = D.arc ?? 1, pts = [];
        for (let i = 0; i <= 8; i++) { const u = (i / 8 * 2 - 1); pts.push([u * rx, (1 - u * u) * ry * 0.45 * k - ry * 0.1 * k]); }
        line(pts, D.t || s * 0.14, D.c || '#2a1e34', eb);
      }
      if (D.lash) line(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.98 - i / 8 * 0.96) , q = side > 0 ? 1 : 1; return [Math.cos(a) * rx * 1.12 + (i === (side > 0 ? 8 : 0) ? side * s * (D.wing ?? 0.3) : 0), Math.sin(a) * ry * 1.04 + (i === (side > 0 ? 8 : 0) ? s * 0.16 : 0)]; }), s * (D.lashT || 0.085), D.lash, eb);
      if (D.lid) {
        // a shell round the eyeball, cut straight below: it follows the eye's own curve and ends in a clean edge
        place(0, 0, -rz * 0.12, rx * 1.2, ry * 1.18, rz * 1.26, D.lidC || '#888', 0, eb, (D.tilt || 0) * side, lidGeo(1 - 2 * D.lid, lod));
      }
    } else if (D.kind === 'spot') {
      // a flat oval on the surface (cheeks, noses, markings, fangs), half sunk in so it never floats
      const [sx, sy, sz] = D.r;
      place(D.u || 0, D.v || 0, -sz * 0.35 + (D.lift || 0), sx, sy, sz, D.c, D.emit || 0, bone, D.rz || 0, D.small ? sphereGeo.lo : sg);
    } else if (D.kind === 'line') {
      line(D.pts, D.t || 0.011, D.c || '#3a2a40', bone, D.emit || 0);
    } else if (D.kind === 'patch') {
      // a panel of cloth laid on the body: rows = [[v, u left, u right], …] from top to bottom, every point put onto the surface
      const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); (D.flat ? frame(D.dir, D.up) : F).extractBasis(X, Y, Z);
      const nr = D.rows.length - 1, nu = lod ? nr : Math.max(nr, D.nu || 8), nv = lod ? 2 : (D.nv || 4), P = [], I = [], lift = D.lift ?? 0.004;
      for (let i = 0; i <= nu; i++) { const t = i / nu * nr, k = Math.min(nr - 1, Math.floor(t)), f = t - k, A = D.rows[k], B = D.rows[k + 1];
        for (let j = 0; j <= nv; j++) { const v = A[0] + (B[0] - A[0]) * f, l = A[1] + (B[1] - A[1]) * f, r = A[2] + (B[2] - A[2]) * f, u = l + (r - l) * j / nv, q = new THREE.Vector3(...(D.flat ? D.at : hit.p)).addScaledVector(X, u).addScaledVector(Y, v); if (!D.flat) q.addScaledVector(Z, -0.14); const h2 = surfaceHit(field.dist, [q.x, q.y, q.z], [Z.x, Z.y, Z.z]), e = i === 0 || i === nu || j === 0 || j === nv ? -0.004 : lift; P.push(h2.p[0] + h2.n[0] * e, h2.p[1] + h2.n[1] * e, h2.p[2] + h2.n[2] * e); } }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; I.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); pushGeo(out, g, new THREE.Matrix4(), D.c, D.emit || 0, bone);
    } else if (D.kind === 'smile') {
      const pts = [], n = 9, w = D.w, curve = D.curve ?? 0.5;
      for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1) * w; pts.push([u, (u * u / (w * w) - 1) * w * curve]); }
      line(pts, D.t || 0.011, D.c || '#3a2a40', bone);
    }
  }
  return { pieces: out, extraBones };
}

// ----- the creature material: a soft toon ramp, a gentle rim light, and self-glow -----
const ramp = (() => {
  const d = new Uint8Array([88, 92, 150, 165, 222, 240, 255, 255]);
  const t = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();
export const CREATURE_UNIFORMS = { uGlow: { value: 1 }, uRim: { value: 0.28 }, uCT: { value: 0 }, uLift: { value: 0 } };
let material = null;
export function creatureMaterial() {
  if (material) return material;
  material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  material.onBeforeCompile = (s) => {
    s.uniforms.uGlow = CREATURE_UNIFORMS.uGlow; s.uniforms.uRim = CREATURE_UNIFORMS.uRim; s.uniforms.uLift = CREATURE_UNIFORMS.uLift; s.uniforms.uCT = CREATURE_UNIFORMS.uCT;
    s.vertexShader = 'attribute float emit; attribute vec4 surfA; attribute vec4 surfB; attribute float ao;\nvarying float vEmit; varying vec4 vSA; varying vec4 vSB; varying float vAO; varying vec3 vRest;\n'
      + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEmit = emit; vSA = surfA; vSB = surfB; vAO = ao; vRest = position;');
    s.fragmentShader = `uniform float uGlow; uniform float uRim; uniform float uCT; uniform float uLift; varying float vEmit; varying vec4 vSA; varying vec4 vSB; varying float vAO; varying vec3 vRest;
      float ch3(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.27, 0.43)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float cn3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(ch3(i), ch3(i + vec3(1,0,0)), f.x), mix(ch3(i + vec3(0,1,0)), ch3(i + vec3(1,1,0)), f.x), f.y), mix(mix(ch3(i + vec3(0,0,1)), ch3(i + vec3(1,0,1)), f.x), mix(ch3(i + vec3(0,1,1)), ch3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      vec2 cworl(vec3 x) { vec3 i = floor(x), f = fract(x); float a = 9.0, b = 9.0; for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int l = -1; l < 2; l++) { vec3 g = vec3(float(l), float(j), float(k)), o = g + 0.5 + 0.32 * (vec3(ch3(i + g), ch3(i + g + 7.0), ch3(i + g + 13.0)) - 0.5) * 2.0 - f; float d = dot(o, o); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(vec2(a, b)); }
      ` + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 k = vNormal; if (dot(k, k) < 1e-8) normal = normalize(vViewPosition + vec3(1e-5)); } vec3 vN0 = normal;   // (where two sides cancel each other there is no direction)
      { vec3 bx = dFdx(-vViewPosition), by = dFdy(-vViewPosition), r1 = cross(by, normal), r2 = cross(normal, bx); float bd = dot(bx, r1), bk = 1.0 - smoothstep(7.0, 15.0, length(vViewPosition));   // relief: scales bulge, stone is rough, fur lies in strands
        vec3 bg = sign(bd) * (dFdx(cBump) * r1 + dFdy(cBump) * r2) * bk; if (abs(bd) > 1e-12) { vec3 bn = abs(bd) * normal - bg; float bl = dot(bn, bn); if (bl > 1e-24) normal = bn / sqrt(bl); } }
      { float fl = max(vSA.z * 0.75, vSB.x * 0.35); if (fl > 0.02) { vec3 fn = cross(dFdx(vViewPosition), dFdy(vViewPosition)); float ln = dot(fn, fn); if (ln > 1e-24) { fn /= sqrt(ln); normal = normalize(mix(normal, fn * sign(dot(fn, normal) + 1e-5), fl * 0.55)); } } }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 cBase = diffuseColor.rgb; float cBump = 0.0; float aoK = vAO; float cDist = length(vViewPosition), cNear = 1.0 - smoothstep(9.0, 26.0, cDist);
      if (cNear > 0.01) {
        if (vSA.x > 0.02) { float n = cn3(vRest * vec3(46.0, 15.0, 46.0) + cn3(vRest * 9.0) * 3.0) * 0.6 + cn3(vRest * vec3(95.0, 30.0, 95.0)) * 0.4; diffuseColor.rgb *= 1.0 + (n - 0.5) * 0.42 * vSA.x * cNear; cBump += n * 0.0055 * vSA.x; }
        if (vSA.y > 0.02) { vec2 w = cworl(vRest * vec3(17.0, 21.0, 17.0)); float e = smoothstep(0.02, 0.22, w.y - w.x); diffuseColor.rgb *= mix(1.0, mix(0.68, 1.1 - w.x * 0.22, e), vSA.y * cNear); cBump += e * (0.85 - w.x * 0.9) * 0.011 * vSA.y; }
        if (vSA.z > 0.02) { float n = cn3(vRest * 6.0) * 0.5 + cn3(vRest * 17.0) * 0.32 + cn3(vRest * 48.0) * 0.18; float cr = abs(cn3(vRest * 5.0 + 4.0) - 0.5); diffuseColor.rgb *= mix(1.0, (0.78 + n * 0.48) * mix(0.66, 1.0, max(smoothstep(0.0, 0.03, cr), smoothstep(0.56, 0.44, cn3(vRest * 3.1 + 9.0)))), vSA.z * cNear); cBump += (n * 0.022 + smoothstep(0.0, 0.035, cr) * 0.006) * vSA.z; }
        if (vSB.w > 0.02) { float n = cn3(vRest * 5.0 + vec3(0.0, uCT * 0.12, 0.0)) * 0.6 + cn3(vRest * 12.0) * 0.4; diffuseColor.rgb *= mix(1.0, 0.86 + n * 0.28, vSB.w); }
      }
      diffuseColor.rgb = mix(diffuseColor.rgb * diffuseColor.rgb * vec3(0.72, 0.62, 0.86), diffuseColor.rgb, aoK);`)
      .replace('#include <opaque_fragment>', `
      vec3 cV = normalize(vViewPosition); float cNV = clamp(dot(normalize(normal), cV), 0.0, 1.0);
      float fres = pow(1.0 - cNV, 2.6), calm = 1.0 - min(vEmit, 1.0);
      vec3 rimCol = mix(diffuseColor.rgb, vec3(1.0, 0.96, 0.9), 0.5);
      outgoingLight += rimCol * fres * uRim * calm * (1.0 + vSA.x * 0.7 + vSB.w * 0.8) * aoK;
      vec3 cH = normalize(cV + normalize((viewMatrix * vec4(0.45, 0.8, 0.4, 0.0)).xyz)); float cS = max(dot(normalize(normal), cH), 0.0);
      float cLum = clamp(dot(outgoingLight, vec3(0.4)) * 1.6, 0.12, 1.0);
      outgoingLight += vec3(1.0, 0.98, 0.94) * vSA.w * (smoothstep(0.955, 0.985, cS) * 0.5 + pow(cS, 14.0) * 0.16) * cLum;
      if (vSB.x > 0.02) { vec3 r = reflect(-cV, normalize(normal)); float band = smoothstep(0.35, 0.65, fract(r.y * 1.4 + r.x * 0.7)); float sp = step(0.985, ch3(floor(vRest * 34.0) + floor(r * 5.0)));
        outgoingLight = mix(outgoingLight, outgoingLight * (0.86 + band * 0.26) + diffuseColor.rgb * (0.12 + fres * 0.9) + vec3(sp * 0.6 * cLum), vSB.x); }
      if (vSB.z > 0.02) { vec3 ir = 0.5 + 0.5 * cos(6.2831 * (cNV * 1.1 + vRest.y * 0.7 + vec3(0.0, 0.33, 0.67))); outgoingLight = mix(outgoingLight, outgoingLight * (0.62 + ir * 0.8) + ir * fres * 0.35 * cLum, vSB.z * 0.75); }
      if (vSB.y > 0.02) { vec3 q = vRest * 16.0, ci = floor(q); vec3 co = fract(q) - 0.5 - (vec3(ch3(ci), ch3(ci + 3.0), ch3(ci + 9.0)) - 0.5) * 0.6; float on = step(0.72, ch3(ci + 21.0)), tw = 0.6 + 0.4 * sin(uCT * 2.0 + ch3(ci) * 40.0);
        float st = on * smoothstep(0.16, 0.0, length(co)) * tw; float nb = cn3(vRest * 3.2 + vec3(0.0, uCT * 0.05, 0.0)); vec3 ne = mix(vec3(0.24, 0.12, 0.62), vec3(0.1, 0.42, 0.75), cn3(vRest * 2.1 + 5.0));
        outgoingLight += vSB.y * (vec3(0.95, 0.93, 1.0) * st * 1.5 + ne * smoothstep(0.45, 0.85, nb) * 0.45 + ne * fres * 0.5); }
      { uvec3 cb = floatBitsToUint(outgoingLight) & 0x7f800000u; if (cb.x == 0x7f800000u || cb.y == 0x7f800000u || cb.z == 0x7f800000u) outgoingLight = diffuseColor.rgb * 0.7; }
      outgoingLight = min(outgoingLight, vec3(0.98));
      outgoingLight += cBase * (vEmit * uGlow + uLift * (0.55 + 0.45 * vAO));
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'creature4';
  return material;
}

// ----- building a form -----
// spec: { bones: { name: { p: [x,y,z], parent } }, prims: [...], decals: [...], step }
// Returns a "kit": geometry (hi and lo detail) plus the bone layout; instances are cheap to make from it.
export function sculpt(spec, lod = 0) {
  const t0 = performance.now();
  const boneNames = ['root', ...Object.keys(spec.bones)];
  const all = spec.prims.flat(9).filter(Boolean), pieces = all.filter((p) => p.piece), prims = all.filter((p) => !p.piece).map((p) => compile(p, boneNames));
  const field = makeField(prims);
  // bounds
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const s of field.shapes) if (!s.sub) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], s.bc[a] - s.br); max[a] = Math.max(max[a], s.bc[a] + s.br); }
  const size = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const step = (spec.step || Math.min(0.04, Math.max(0.013, size / 52))) * (lod ? 2 : 1);
  for (let a = 0; a < 3; a++) { min[a] -= step * 2; max[a] += step * 2; }
  const { pos, idx } = polygonize(field.dist, min, max, step);
  // pull every vertex onto the true surface, take the normal from the field
  const nv = pos.length / 3;
  const nor = new Float32Array(nv * 3);
  for (let v = 0; v < nv; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    for (let it = 0; it < 2; it++) {
      const d = field.dist(x, y, z); if (Math.abs(d) < 1e-5) break;
      const g = grad(field.dist, x, y, z);
      x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
    }
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    const g = grad(field.dist, x, y, z);
    nor[v * 3] = g[0]; nor[v * 3 + 1] = g[1]; nor[v * 3 + 2] = g[2];
  }
  // decals and the bones they add (eyes blink on their own bone)
  const dec = buildDecals((spec.decals || []).flat(9).filter(Boolean), field, boneNames, lod);
  const allBones = [...boneNames, ...dec.extraBones.map((b) => b.name)];
  // gather everything into one geometry
  const P = [], N = [], C = [], EM = [], SI = [], SW = [], SF = [], I = [];
  const sh = { w: new Float32Array(allBones.length), c: [0, 0, 0], e: 0, si: [0, 0, 0, 0], sw: [0, 0, 0, 0], m: new Float32Array(8), base: matOf(spec.mat) };
  for (let v = 0; v < nv; v++) {
    shadeAt(prims, boneNames.length, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], sh);
    P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]);
    C.push(...sh.c); EM.push(sh.e); SI.push(...sh.si); SW.push(...sh.sw); SF.push(...sh.m);
  }
  // split each quad along its shorter diagonal for a cleaner surface
  for (let q = 0; q < idx.length; q += 6) {
    const a = idx[q], b = idx[q + 1], c = idx[q + 2], d = idx[q + 5];
    const dd = (i, j) => (P[i * 3] - P[j * 3]) ** 2 + (P[i * 3 + 1] - P[j * 3 + 1]) ** 2 + (P[i * 3 + 2] - P[j * 3 + 2]) ** 2;
    if (dd(a, c) <= dd(b, d)) I.push(a, b, c, a, c, d); else I.push(a, b, d, b, c, d);
  }
  for (const pc of dec.pieces) {
    const g = pc.G, PA = g.attributes.position, NA = g.attributes.normal, o = P.length / 3;
    const bi = allBones.indexOf(pc.bone);
    for (let i = 0; i < PA.count; i++) {
      P.push(PA.getX(i), PA.getY(i), PA.getZ(i)); N.push(NA.getX(i), NA.getY(i), NA.getZ(i));
      C.push(...pc.c); EM.push(pc.e); SI.push(Math.max(0, bi), 0, 0, 0); SW.push(1, 0, 0, 0); SF.push(0, 0, 0, 0.6, 0, 0, 0, 0);
      I.push(o + i);
    }
  }
  const pb = P.length / 3; for (const q of pieces) addPiece(q, lod, allBones, { P, N, C, EM, SI, SW, SF, I });
  // soft shadows in the folds: how close is the rest of the body, looking outwards from each point?
  const AO = new Float32Array(P.length / 3).fill(1), hs = size * 0.03;
  for (let v = 0; v < AO.length; v++) {
    if (v >= nv && v < pb) continue;   // eyes and mouths stay clean
    let o = 0, k = 1; const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], a = N[v * 3], b = N[v * 3 + 1], c = N[v * 3 + 2];
    for (let i = 1; i <= 4; i++) { const h = hs * i * 1.3, d = field.dist(x + a * h, y + b * h, z + c * h); o += Math.max(0, h - d) / h * k; k *= 0.75; }
    if (v >= pb) o *= 0.6;
    AO[v] = Math.max(0.35, 1 - o * 0.42) * (0.86 + 0.14 * Math.min(1, Math.max(0, (y - min[1]) / (size * 0.35))));
  }
  for (let v = pb; v < AO.length; v++) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], P[v * 3 + a] - step * 2); max[a] = Math.max(max[a], P[v * 3 + a] + step * 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const n8 = AO.length, S1 = new Uint8Array(n8 * 4), S2 = new Uint8Array(n8 * 4), q8 = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  for (let v = 0; v < n8; v++) { for (let k = 0; k < 4; k++) { S1[v * 4 + k] = q8(SF[v * 8 + k]); S2[v * 4 + k] = q8(SF[v * 8 + 4 + k]); } }
  geo.setAttribute('surfA', new THREE.BufferAttribute(S1, 4, true)); geo.setAttribute('surfB', new THREE.BufferAttribute(S2, 4, true));
  geo.setAttribute('ao', new THREE.BufferAttribute(Uint8Array.from(AO, q8), 1, true));
  geo.setAttribute('emit', new THREE.Float32BufferAttribute(EM, 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  geo.setIndex(I);
  geo.computeBoundingSphere();
  // the bone layout (rest positions in creature space)
  const layout = [{ name: 'root', p: [0, 0, 0], parent: null }];
  for (const [name, b] of Object.entries(spec.bones)) layout.push({ name, p: b.p, parent: b.parent || 'root', mo: b.mo });
  for (const b of dec.extraBones) layout.push({ name: b.name, p: b.p, parent: b.parent, rest: b.rest });
  if (!lod) { enrich({ pos: geo.attributes.position.array, si: geo.attributes.skinIndex.array, sw: geo.attributes.skinWeight.array, layout }); }
  // how far it reaches from its middle, wings and tail included
  const pa = geo.attributes.position; let reach2 = 0; for (let i = 0; i < pa.count; i++) reach2 = Math.max(reach2, pa.getX(i) ** 2 + pa.getZ(i) ** 2);
  return { geo, layout, ms: performance.now() - t0, tris: I.length / 3, height: max[1] - step * 2, radius: Math.sqrt(reach2) };
}

// make a living instance from a kit: a skinned mesh with its own bones
export function instance(kit) {
  const bones = {}, list = [];
  for (const L of kit.layout) {
    const b = new THREE.Bone(); b.name = L.name;
    const par = L.parent ? kit.layout.find((q) => q.name === L.parent) : null;
    b.position.set(L.p[0] - (par ? par.p[0] : 0), L.p[1] - (par ? par.p[1] : 0), L.p[2] - (par ? par.p[2] : 0));
    b.userData.rest = b.position.clone(); b.userData.at = new THREE.Vector3(...L.p);
    b.userData.restScale = L.rest ?? 1; b.userData.mo = L.mo;
    bones[L.name] = b; list.push(b);
  }
  for (const L of kit.layout) if (L.parent) bones[L.parent].add(bones[L.name]);   // (joints that were added later come last in the list, but have children of their own)
  bones.root.userData.rig = kit.layout[0].rig;
  const mesh = new THREE.SkinnedMesh(kit.geo, creatureMaterial());
  mesh.add(bones.root);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(list));
  mesh.castShadow = true;
  mesh.frustumCulled = false;   // the creature system culls by distance itself
  return { mesh, bones, eyes: list.filter((b) => /^eye/.test(b.name)) };
}
