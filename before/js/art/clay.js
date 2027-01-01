// THE CLAY: shapes are modelled like clay (soft unions of round pieces), then turned into a mesh.
// That gives rounded, hand-made forms, true smooth normals, and shade in the corners taken from the form itself.
import * as THREE from 'three';

export const random = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// colours are lists of three linear numbers
const seen = new Map(), helper = new THREE.Color();
export const ink = c => { if (Array.isArray(c)) return c; let r = seen.get(c); if (!r) seen.set(c, r = helper.set(c).toArray()); return r; };
export const blend = (a, b, k) => { a = ink(a); b = ink(b); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
export const times = (a, k) => { a = ink(a); return Array.isArray(k) ? [a[0] * k[0], a[1] * k[1], a[2] * k[2]] : [a[0] * k, a[1] * k, a[2] * k]; };
// how a colour looks in the shade: darker, and a little cooler
export const shaded = (c, light) => { c = ink(c); const d = 1 - light; return [c[0] * (1 - d * 0.78), c[1] * (1 - d * 0.74), c[2] * (1 - d * 0.56)]; };

const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}

const E = new THREE.Euler(), Q = new THREE.Quaternion(), M = new THREE.Matrix4();
const turned = r => { if (!r) return null; M.makeRotationFromQuaternion(Q.setFromEuler(E.set(...r))); const e = M.elements; return [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]; };

export class Clay {
  constructor() { this.parts = []; this.rough = null; this.box_ = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; }
  reach(x, y, z, r) { const b = this.box_; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.min(b[2], z - r); b[3] = Math.max(b[3], x + r); b[4] = Math.max(b[4], y + r); b[5] = Math.max(b[5], z + r); }
  put(f, color, o, k) { this.parts.push({ f, color: typeof color === 'function' ? color : (c => () => c)(ink(color ?? '#888888')), k: o.k ?? k, cut: !!o.cut, glow: o.glow ?? 0 }); return this; }
  // a ball or an egg. r: one number or three. turn: Euler angles
  ball(c, r, color, o = {}) {
    const [a, b, d] = Array.isArray(r) ? r : [r, r, r], [cx, cy, cz] = c, m = turned(o.turn), low = Math.min(a, b, d); if (!o.cut) this.reach(cx, cy, cz, Math.max(a, b, d));
    if (a === b && b === d) return this.put((x, y, z) => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - a, color, o, a * 0.35);
    return this.put((x, y, z) => { x -= cx; y -= cy; z -= cz; if (m) { const u = m[0] * x + m[1] * y + m[2] * z, v = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = u; y = v; } const k0 = Math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / d) ** 2), k1 = Math.sqrt((x / a / a) ** 2 + (y / b / b) ** 2 + (z / d / d) ** 2); return k1 < 1e-6 ? -low : k0 * (k0 - 1) / k1; }, color, o, low * 0.35);
  }
  // a limb from a to b, r1 thick at a and r2 at b
  limb(a, b, r1, r2, color, o = {}) {
    const [ax, ay, az] = a, ux = b[0] - ax, uy = b[1] - ay, uz = b[2] - az, l = ux * ux + uy * uy + uz * uz; if (!o.cut) { this.reach(ax, ay, az, r1); this.reach(b[0], b[1], b[2], r2); }
    return this.put((x, y, z) => { x -= ax; y -= ay; z -= az; const t = clamp((x * ux + y * uy + z * uz) / l); return Math.sqrt((x - ux * t) ** 2 + (y - uy * t) ** 2 + (z - uz * t) ** 2) - r1 - (r2 - r1) * t; }, color, o, Math.min(r1, r2) * 0.6);
  }
  // a limb through many points. r(t): how thick
  vine(points, r, color, o = {}) { const n = points.length - 1; for (let i = 0; i < n; i++) this.limb(points[i], points[i + 1], r(i / n), r((i + 1) / n), color, { k: 0.02, ...o }); return this; }
  // a block with round edges. h: half sizes
  block(c, h, round, color, o = {}) {
    const [cx, cy, cz] = c, [a, b, d] = h.map(v => v - round), m = turned(o.turn); if (!o.cut) this.reach(cx, cy, cz, o.turn ? Math.hypot(...h) : Math.max(...h));
    return this.put((x, y, z) => { x -= cx; y -= cy; z -= cz; if (m) { const u = m[0] * x + m[1] * y + m[2] * z, v = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = u; y = v; } x = Math.abs(x) - a; y = Math.abs(y) - b; z = Math.abs(z) - d; const X = Math.max(x, 0), Y = Math.max(y, 0), Z = Math.max(z, 0); return Math.sqrt(X * X + Y * Y + Z * Z) + Math.min(Math.max(x, y, z), 0) - round; }, color, o, round * 0.6);
  }
  // a stone with n flat, softly rounded faces: a ball that planes were cut from
  stone(c, r, rnd, color, o = {}) {
    const [a, b, d] = Array.isArray(r) ? r : [r, r, r], [cx, cy, cz] = c, low = Math.min(a, b, d), n = o.faces ?? 11, F = [], soft = o.soft ?? 0.12; if (!o.cut) this.reach(cx, cy, cz, Math.max(a, b, d) * 1.05);
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), t = i * 2.4 + rnd() * 1.1; F.push([Math.cos(t) * q, y, Math.sin(t) * q, 0.76 + rnd() * 0.18]); }
    return this.put((x, y, z) => { x = (x - cx) / a; y = (y - cy) / b; z = (z - cz) / d; let s = Math.sqrt(x * x + y * y + z * z) - 1; for (const f of F) { const p = x * f[0] + y * f[1] + z * f[2] - f[3], h = Math.max(soft - Math.abs(s - p), 0) / soft; s = Math.max(s, p) + h * h * soft * 0.25; } return s * low; }, color, o, low * 0.15);
  }
  // any form of one's own; the reach must be told
  own(f, reach, color, o = {}) { if (!o.cut) { this.reach(reach[0], reach[1], reach[2], 0); this.reach(reach[3], reach[4], reach[5], 0); } return this.put(f, color, o, 0.05); }
  // uneven skin
  skin(amp, freq, amp2 = 0, freq2 = 0) { this.rough = amp2 ? (x, y, z) => noise(x * freq, y * freq, z * freq) * amp + noise(x * freq2, y * freq2, z * freq2) * amp2 : (x, y, z) => noise(x * freq, y * freq, z * freq) * amp; this.grow = amp + amp2; return this; }
  at(x, y, z) {
    let d = 1e9; for (const p of this.parts) { const v = p.f(x, y, z), k = p.k; if (p.cut) { const h = Math.max(k - Math.abs(-v - d), 0) / (k || 1); d = Math.max(d, -v) + h * h * k * 0.25; } else { const h = Math.max(k - Math.abs(v - d), 0) / (k || 1); d = Math.min(d, v) - h * h * k * 0.25; } }
    return this.rough ? d + this.rough(x, y, z) : d;
  }
  look(x, y, z, out) {
    let d = 1e9, r = 0, g = 0, b = 0, glow = 0; for (const p of this.parts) { const v = p.f(x, y, z), k = Math.max(p.k * 0.6, 0.004); let w; if (p.cut) { if (v > k * 0.5) continue; w = clamp(0.5 - v / k); if (!p.color) continue; } else { w = clamp(0.5 + 0.5 * (d - v) / k); d = Math.min(d, v); } if (w <= 0) continue; const c = p.color(x, y, z); r = mix(r, c[0], w); g = mix(g, c[1], w); b = mix(b, c[2], w); glow = mix(glow, p.glow, w); }
    out[0] = r; out[1] = g; out[2] = b; out[3] = glow; return out;
  }
  // -> { P, N, I }. cell: how fine. floor: nothing is made below
  mesh(cell, floor = -0.16) {
    const b = this.box_, g = (this.grow ?? 0) + cell * 1.5, x0 = b[0] - g, y0 = Math.max(b[1] - g, floor), z0 = b[2] - g, nx = Math.ceil((b[3] + g - x0) / cell) + 1, ny = Math.ceil((b[4] + g - y0) / cell) + 1, nz = Math.ceil((b[5] + g - z0) / cell) + 1, V = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [];
    // far from the form, whole blocks are skipped
    const S = 4; for (let k0 = 0; k0 < nz; k0 += S) for (let j0 = 0; j0 < ny; j0 += S) for (let i0 = 0; i0 < nx; i0 += S) {
      const m = this.at(x0 + (i0 + 1.5) * cell, y0 + (j0 + 1.5) * cell, z0 + (k0 + 1.5) * cell), far = Math.abs(m) > cell * 5.5 + (this.grow ?? 0) * 1.5;
      for (let k = k0; k < Math.min(k0 + S, nz); k++) for (let j = j0; j < Math.min(j0 + S, ny); j++) for (let i = i0; i < Math.min(i0 + S, nx); i++) V[(k * ny + j) * nx + i] = far ? m : this.at(x0 + i * cell, y0 + j * cell, z0 + k * cell);
    }
    const o = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c = (k * ny + j) * nx + i; let sx = 0, sy = 0, sz = 0, n = 0;
      for (let e = 0; e < 12; e++) { const a = V[c + o[EA[e]]], q = V[c + o[EB[e]]]; if (a < 0 === q < 0) continue; const t = a / (a - q), A = EA[e], B = EB[e]; sx += mix(A & 1, B & 1, t); sy += mix(A >> 1 & 1, B >> 1 & 1, t); sz += mix(A >> 2, B >> 2, t); n++; }
      if (!n) continue; id[c] = P.length / 3; P.push(x0 + (i + sx / n) * cell, y0 + (j + sy / n) * cell, z0 + (k + sz / n) * cell);
    }
    const e = cell * 0.35; for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 2; r++) {
      let x = P[i], y = P[i + 1], z = P[i + 2]; const d = this.at(x, y, z), a = this.at(x + e, y, z) - this.at(x - e, y, z), q = this.at(x, y + e, z) - this.at(x, y - e, z), c = this.at(x, y, z + e) - this.at(x, y, z - e), l = Math.hypot(a, q, c) || 1, s = clamp(d, -cell * 0.6, cell * 0.6);
      if (r) { N[i] = a / l; N[i + 1] = q / l; N[i + 2] = c / l; } else { P[i] = x - a / l * s; P[i + 1] = y - q / l * s; P[i + 2] = z - c / l * s; }
    }
    const quad = (a, b2, c, d, flip) => { if (a < 0 || b2 < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b2, a, d, c); else I.push(a, b2, c, a, c, d); }, X = 1, Y = nx, Z = nx * ny;
    for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const c = k * Z + j * Y + i, s = V[c] < 0;
      if (j > 0 && s !== V[c + X] < 0) quad(id[c - Y - Z], id[c - Z], id[c], id[c - Y], !s);
      if (s !== V[c + Y] < 0) quad(id[c - X - Z], id[c - X], id[c], id[c - Z], !s);
      if (j > 0 && s !== V[c + Z] < 0) quad(id[c - X - Y], id[c - Y], id[c], id[c - X], !s);
    }
    return { P, N, I };
  }
  // how much light reaches a point of the skin: 0 deep in a corner, 1 free
  open(x, y, z, nx, ny, nz, far) { let s = 0; for (let i = 1; i <= 3; i++) { const d = far * i / 3; s += clamp(this.at(x + nx * d, y + ny * d, z + nz * d) / d) / 3; } return s; }
}

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), nm = new THREE.Matrix3();
export const vec = p => p.isVector3 ? p : new THREE.Vector3(...p);

// A FORM: everything that makes up one plant or thing, in one mesh.
// tone: colour and how far a tint works. cap: what lies on top (moss, snow), with its own colour. aux: sway, flutter, glow, light that shines through
export class Form {
  constructor() { this.P = []; this.N = []; this.C = []; this.K = []; this.A = []; this.I = []; this.cap = null; }
  get size() { return this.P.length / 3; }
  dot(x, y, z, nx, ny, nz, c, tint = 0, flut = 0, glow = 0, through = 0, sway = 0) { this.P.push(x, y, z); this.N.push(nx, ny, nz); this.C.push(c[0], c[1], c[2], tint); const k = this.cap; if (k) this.K.push(k.c[0], k.c[1], k.c[2], k.a); else this.K.push(0, 0, 0, 0); this.A.push(sway, flut, glow, through); return this.size - 1; }
  // clay -> mesh. foot: how dark at the ground, up to which height. top: how much lighter at the top. shade: how strong the corners darken
  clay(m, cell, { tint = 0, glow = 1, through = 0, shade = 0.85, reach = cell * 5, foot = 0.4, rise = 0.5, top = 0.18, floor, paint } = {}) {
    const { P, N, I } = m.mesh(cell, floor), n0 = this.size, c = [0, 0, 0, 0], high = m.box_[4];
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], d = N[i + 2]; m.look(x, y, z, c); let l = 1 - shade * (1 - m.open(x, y, z, a, b, d, reach)); if (foot) l *= 1 - foot * (1 - step(-0.1, rise, y)); let q = shaded(c, clamp(l)); const h = 1 + top * (clamp(y / high) * 0.6 + b * 0.4) ; q = [q[0] * h, q[1] * h, q[2] * h]; if (paint) q = paint(q, x, y, z, a, b, d, l) ?? q; this.dot(x, y, z, a, b, d, q, tint, 0, c[3] * glow, through); }
    for (const i of I) this.I.push(n0 + i); return this;
  }
  // a blade, leaf or petal: starts at p, grows along dir, its face looks to n. wide(t), color(t, side), curl: bends towards -n (or +n)
  blade(p, dir, n, long, { wide = 0.2, shape = t => Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)), parts = 3, curl = 0.3, fold = 0, color, tint = 0, flut = 0, glow = 0, through = 0.5, sway = 0, face = null, facek = 0, round = 0 } = {}) {
    const d = v1.copy(vec(dir)).normalize(), side = v2.crossVectors(d, vec(n)).normalize(), up = v3.crossVectors(side, d).normalize(), n0 = this.size, [px, py, pz] = p.isVector3 ? [p.x, p.y, p.z] : p, col = typeof color === 'function' ? color : (c => () => c)(ink(color)); let x = px, y = py, z = pz, a = 0; const st = long / parts;
    for (let i = 0; i <= parts; i++) {
      const t = i / parts, w = wide * shape(t) * 0.5, last = i === parts, C = Math.cos(a), S = Math.sin(a), nx0 = up.x * C + d.x * S, ny0 = up.y * C + d.y * S, nz0 = up.z * C + d.z * S;
      const put = s => { let nx = nx0 + side.x * s * round, ny = ny0 + side.y * s * round, nz = nz0 + side.z * s * round; if (face) { nx = mix(nx, face[0], facek); ny = mix(ny, face[1], facek); nz = mix(nz, face[2], facek); } const l = Math.hypot(nx, ny, nz) || 1, f = Math.abs(s) * fold * w; return this.dot(x + side.x * w * s + nx0 * f, y + side.y * w * s + ny0 * f, z + side.z * w * s + nz0 * f, nx / l, ny / l, nz / l, col(t, s), tint, flut * (0.25 + 0.75 * t), typeof glow === 'function' ? glow(t, s) : glow, through, typeof sway === 'function' ? sway(t) : sway); };
      if (last && shape(1) < 0.05) put(0); else { put(-1); if (fold) put(0); put(1); }
      a += curl / parts; const c2 = Math.cos(a), s2 = Math.sin(a); x += (d.x * c2 - up.x * s2) * st; y += (d.y * c2 - up.y * s2) * st; z += (d.z * c2 - up.z * s2) * st;
    }
    const w = fold ? 3 : 2; for (let i = 0; i < parts; i++) { const a0 = n0 + i * w, b0 = a0 + w; if (i === parts - 1 && shape(1) < 0.05) { this.I.push(a0, a0 + 1, b0); if (fold) this.I.push(a0 + 1, a0 + 2, b0); } else for (let j = 0; j < w - 1; j++) this.I.push(a0 + j, a0 + j + 1, b0 + j, a0 + j + 1, b0 + j + 1, b0 + j); }
    return this;
  }
  // a round stalk or rope through points
  tube(points, r, sides, color, o = {}) {
    const pts = points.map(vec), n = pts.length, n0 = this.size, R = typeof r === 'function' ? r : () => r, col = typeof color === 'function' ? color : (c => () => c)(ink(color)), side = v4.set(1, 0, 0), dir = v1;
    for (let i = 0; i < n; i++) { dir.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); if (i === 0) side.set(Math.abs(dir.x) > 0.9 ? 0 : 1, 0, Math.abs(dir.x) > 0.9 ? 1 : 0); side.addScaledVector(dir, -side.dot(dir)).normalize(); v2.crossVectors(dir, side); const t = i / (n - 1), q = R(t), c = col(t); for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2, C = Math.cos(a), S = Math.sin(a), x = side.x * C + v2.x * S, y = side.y * C + v2.y * S, z = side.z * C + v2.z * S; this.dot(pts[i].x + x * q, pts[i].y + y * q, pts[i].z + z * q, x, y, z, c, o.tint ?? 0, 0, o.glow ?? 0, o.through ?? 0, typeof o.sway === 'function' ? o.sway(t) : o.sway ?? 0); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = n0 + i * sides + j, b = n0 + i * sides + (j + 1) % sides; this.I.push(a, b, a + sides, b, b + sides, a + sides); } return this;
  }
  // a cut end of wood: rings around the middle
  rings(c, n, r, cols, { sides = 18, uneven = 0.03, cup = 0 } = {}) { const N = vec(n).clone().normalize(), a = new THREE.Vector3(Math.abs(N.y) > 0.8 ? 1 : 0, Math.abs(N.y) > 0.8 ? 0 : 1, 0).cross(N).normalize(), b = new THREE.Vector3().crossVectors(N, a), n0 = this.size, R = cols.length - 1; this.dot(c[0], c[1], c[2], N.x, N.y, N.z, ink(cols[0])); for (let i = 1; i <= R; i++) for (let j = 0; j < sides; j++) { const t = j / sides * Math.PI * 2, q = i / R * r * (1 + uneven * (Math.sin(t * 3 + 1) + 0.6 * Math.sin(t * 5))), C = Math.cos(t) * q, S = Math.sin(t) * q, h = cup * (i / R) ** 3; this.dot(c[0] + a.x * C + b.x * S + N.x * h, c[1] + a.y * C + b.y * S + N.y * h, c[2] + a.z * C + b.z * S + N.z * h, N.x, N.y, N.z, ink(cols[i])); } for (let j = 0; j < sides; j++) { const k = (j + 1) % sides; this.I.push(n0, n0 + 1 + j, n0 + 1 + k); for (let i = 1; i < R; i++) { const p = n0 + 1 + (i - 1) * sides, q = p + sides; this.I.push(p + j, q + j, p + k, p + k, q + j, q + k); } } return this; }
  // a turned shape: profile is a list of [radius, height, colour or (angle, i) => colour, glow]. bend(x, y, z) -> [x, y, z] can put it out of true
  lathe(profile, sides, bend, { tint = 0, through = 0 } = {}) { const n0 = this.size, n = profile.length, q = new THREE.Vector3(); for (let i = 0; i < n; i++) { const [r, y, col, glow = 0] = profile[i], a = profile[Math.max(0, i - 1)], b = profile[Math.min(n - 1, i + 1)], p0 = profile[i][4] ? a : a, dr = b[0] - p0[0], dy = b[1] - p0[1], l = Math.hypot(dr, dy) || 1; for (let j = 0; j < sides; j++) { const t = j / sides * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), p = bend ? bend(C * r, y, S * r) : [C * r, y, S * r]; q.set(C * -dy, dr, S * -dy).multiplyScalar(1 / l); this.dot(p[0], p[1], p[2], q.x, q.y, q.z, typeof col === 'function' ? col(t, j) : ink(col), tint, 0, glow, through); } } for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, a = n0 + i * sides, b = a + sides; this.I.push(a + j, a + k, b + j, a + k, b + k, b + j); } return this; }
  // a crown of leaves: clumps [x, y, z, r, squash] make a soft body, and leaves lie on it like tiles
  crown(clumps, { low, mid, high, leaf = 0.34, wide = 0.75, n = 60, tint = 1, cell = 0.22, lift = 0.42, flut = 0.8, rnd, through = 0.7, core = 0.5, soft = 0.3, warm = null, foot = null, blunt = 0 }) {
    const m = new Clay(); for (const [x, y, z, r, q = 0.86] of clumps) m.ball([x, y, z], [r, r * q, r], mid, { k: r * soft }); let y0 = 1e9, y1 = -1e9; for (const c of clumps) { y0 = Math.min(y0, c[1] - c[3]); y1 = Math.max(y1, c[1] + c[3]); }
    // the colour of the light on a leaf: deep below and between the clumps, warm at the top
    const tone = (x, y, z, ny, extra) => { const h = clamp((y - y0) / (y1 - y0)), o = m.open(x, y, z, 0, 1, 0, 0.8) , k = clamp(0.1 + h * 0.5 + ny * 0.3 + o * 0.22 + extra); return k < 0.5 ? blend(low, mid, k * 2) : blend(mid, high, k * 2 - 1); };
    const { P, N, I } = m.mesh(cell, foot ?? -9), n0 = this.size; for (let i = 0; i < P.length; i += 3) { const c = shaded(tone(P[i], P[i + 1], P[i + 2], N[i + 1], -0.1), core); this.dot(P[i] - N[i] * leaf * 0.12, P[i + 1] - N[i + 1] * leaf * 0.12, P[i + 2] - N[i + 2] * leaf * 0.12, N[i], N[i + 1], N[i + 2], c, tint, 0, 0, through * 0.6); } for (const i of I) this.I.push(n0 + i);
    const round = t => t === 0 ? 0.45 : t < 0.5 ? 1 : t < 1 ? 0.86 + blunt * 0.1 : blunt * 0.42;
    let area = 0; for (const c of clumps) area += c[3] ** 2; const e = 0.03;
    for (const [cx, cy, cz, r, q = 0.86] of clumps) { const count = Math.max(8, Math.round(n * r * r / area)); for (let i = 0; i < count; i++) {
      const t = i * 2.39996 + rnd() * 0.5, Y = 1 - (i + 0.5) / count * 2, s = Math.sqrt(1 - Y * Y); let x = cx + Math.cos(t) * s * r, y = cy + Y * r * q, z = cz + Math.sin(t) * s * r, d = m.at(x, y, z); if (d < -r * 0.16) continue; let a = m.at(x + e, y, z) - m.at(x - e, y, z), b = m.at(x, y + e, z) - m.at(x, y - e, z), c = m.at(x, y, z + e) - m.at(x, y, z - e), l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; x -= a * d; y -= b * d; z -= c * d; if (foot !== null && y < foot + 0.04) continue;
      // leaves hang down along the body and lift their tips
      let dx = a * b, dy = b * b - 1, dz = c * b; const j = (rnd() - 0.5) * 0.9, k = Math.hypot(dx, dy, dz); if (k < 0.25) { const w = rnd() * 6.283; dx = Math.cos(w); dy = 0; dz = Math.sin(w); } else { dx /= k; dy /= k; dz /= k; const ux = dy * c - dz * b, uy = dz * a - dx * c, uz = dx * b - dy * a; dx += ux * j; dy += uy * j; dz += uz * j; }
      const f = lift * (0.7 + rnd() * 0.6), L = leaf * (0.8 + rnd() * 0.45), extra = (rnd() - 0.5) * 0.24, base = tone(x, y, z, b, extra), tip = tone(x, y, z, b, extra + 0.17), hot = warm && rnd() < warm.k ? warm.c : null, c0 = shaded(hot ? blend(base, hot, 0.7) : base, 0.62), c1 = hot ? blend(tip, hot, 0.8) : tip;
      this.blade([x - dx * L * 0.35 - a * 0.02, y - dy * L * 0.35 - b * 0.02, z - dz * L * 0.35 - c * 0.02], [dx + a * f, dy + b * f, dz + c * f], [a, b, c], L, { wide: L * wide, parts: 3, shape: round, curl: 0.6, color: t => t === 0 ? c0 : t < 0.5 ? blend(c0, c1, 0.45) : t < 1 ? blend(c0, c1, 0.85) : c1, tint, flut: flut * L, through, face: [a, b, c], facek: 0.8 });
    } } return this;
  }
  // copies a form into this one
  join(f, m4) { const n0 = this.size; nm.getNormalMatrix(m4); for (let i = 0; i < f.P.length; i += 3) { v1.set(f.P[i], f.P[i + 1], f.P[i + 2]).applyMatrix4(m4); v2.set(f.N[i], f.N[i + 1], f.N[i + 2]).applyMatrix3(nm).normalize(); this.P.push(v1.x, v1.y, v1.z); this.N.push(v2.x, v2.y, v2.z); } for (const k of ['C', 'K', 'A']) for (const v of f[k]) this[k].push(v); for (const i of f.I) this.I.push(n0 + i); return this; }
  // f(x, y, z) -> how far this point moves in the wind, in units
  sway(f) { for (let i = 0; i < this.size; i++) this.A[i * 4] = f(this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2]); return this; }
  each(f) { const c = [0, 0, 0]; for (let i = 0; i < this.size; i++) { const j = i * 4; c[0] = this.C[j]; c[1] = this.C[j + 1]; c[2] = this.C[j + 2]; const q = f(c, this.P[i * 3], this.P[i * 3 + 1], this.P[i * 3 + 2], this.N[i * 3], this.N[i * 3 + 1], this.N[i * 3 + 2]); if (q) { this.C[j] = q[0]; this.C[j + 1] = q[1]; this.C[j + 2] = q[2]; } } return this; }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.size, byte = (a, root) => { const b = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) { const v = clamp(a[i]); b[i] = Math.round((root && i % 4 < 3 ? Math.sqrt(v) : v) * 255); } return new THREE.BufferAttribute(b, 4, true); };
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('aTone', byte(this.C, true)); g.setAttribute('aCap', byte(this.K, true));
    // sway up to 1 unit, flutter up to 1, glow up to 4, through up to 1
    g.setAttribute('aAux', byte(this.A.map((v, i) => i % 4 === 2 ? v / 4 : v))); g.setIndex(n < 65536 ? new THREE.BufferAttribute(new Uint16Array(this.I), 1) : new THREE.BufferAttribute(new Uint32Array(this.I), 1)); g.computeBoundingSphere(); return g;
  }
}
