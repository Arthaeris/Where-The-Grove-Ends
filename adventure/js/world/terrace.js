// TERRACES: flat land and clear cliffs, on whatever a world is made of. Ground is either gentle enough to walk on, or a wall that leans out at the top: nothing in between.
// Every piece is a flat top with an outline. From the outline comes the wall one bumps into (the field), the edge of grass and the rock face (skin.js).
// Terrace: on a ball (or inside one: sign -1). Steps: on a sheet that is told by two numbers in metres, bent into anything (a ribbon, a ring, a valley)
import { V, noise, clamp, mix } from './field.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt, ceil, floor } = Math, RAD = PI / 180;
// a sharp corner with a tiny round, so that nobody hangs on it
export const edge = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
export const UNDER = 0.13; // how far a wall draws back below its edge, for each unit down
// AN OUTLINE: shape is a list of [degrees, metres] around the middle, or a radius. Gives the smooth line and how far every point is from it (below 0 inside; 1.8 and more: far away)
export function outline(shape, o, a0, b0) {
  const own = Array.isArray(shape) ? shape : Array.from({ length: 10 }, (_, i) => [i * 36, shape * (1 + (o.wild ?? 0.08) * sin(i * 2.7 + b0) + (o.wild ?? 0.08) * 0.6 * sin(i * 4.4 + a0))]), n = own.length, pts = [];
  const p = i => { const [a, r] = own[(i % n + n) % n]; return [cos(a * RAD) * r, sin(a * RAD) * r]; }, long = own.reduce((s, q) => s + q[1], 0) / n * 2 * PI, per = max(4, ceil(long / 0.24 / n));
  for (let i = 0; i < n; i++) { const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); for (let j = 0; j < per; j++) { const t = j / per, h = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); pts.push([h(0), h(1)]); } }
  if ((o.rough ?? 1) > 0) for (const q of pts) { const r = hypot(...q), e = (0.2 * noise(q[0] * 0.55 + b0, q[1] * 0.55, a0) + 0.08 * noise(q[0] * 1.6, q[1] * 1.6 + 7, a0)) * (o.rough ?? 1) * min(1, r / 3); q[0] *= 1 + e / r; q[1] *= 1 + e / r; }
  const far = max(...pts.map(q => hypot(...q))), side = far + 1.8, c = 0.25, N = ceil(side * 2 / c) + 2, G = new Float32Array(N * N), m = pts.length;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * c - side, y = j * c - side; let best = 1e9, inside = false; for (let k = 0, l = m - 1; k < m; l = k++) { const A = pts[l], B = pts[k], ux = B[0] - A[0], uy = B[1] - A[1], wx = x - A[0], wy = y - A[1], t = clamp((wx * ux + wy * uy) / (ux * ux + uy * uy + 1e-12)); best = min(best, (wx - ux * t) ** 2 + (wy - uy * t) ** 2); if ((A[1] > y) !== (B[1] > y) && x < (B[0] - A[0]) * (y - A[1]) / (B[1] - A[1]) + A[0]) inside = !inside; } G[j * N + i] = inside ? -sqrt(best) : sqrt(best); }
  return { pts, far, side, sd(X, Z) { const a = (X + side) / c, b = (Z + side) / c, i = floor(a), j = floor(b); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 1.8; const q = j * N + i, fx = a - i, fy = b - j; return mix(mix(G[q], G[q + 1], fx), mix(G[q + N], G[q + N + 1], fx), fy); } };
}
// the heights along a ramp: level until just behind the edge of the land above, then evenly down
const fall = (P, len, land, low, out, where) => { const f = P.findIndex(out), L = len.at(-1) - 0.7; P.forEach((p, i) => { p.h = i <= f ? land.top : mix(land.top, low, clamp((len[i] - len[f]) / (L - len[f]))); }); if ((land.top - low) / (L - len[f]) > 0.52 || f < 0) console.warn('steep ramp', where, ((land.top - low) / (L - len[f])).toFixed(2)); };
const wall = (s, k, under, top, h, soft) => edge((s * k + under * max(0, top - h)) * 0.98, (h - top) * 0.94, soft);

export class Terrace {
  // R: radius of the ball. sign: 1 outside on it, -1 inside. Places are [metres from the pole, degrees around it]
  constructor(R, sign = 1) { this.R = R; this.sign = sign; this.list = []; this.cuts = []; }
  dir(s, lo) { const a = s / this.R, l = lo * RAD; return V(sin(a) * sin(l), cos(a), sin(a) * cos(l)); }
  frame(s, lo) { const d = this.dir(s, lo), a = s / this.R, l = lo * RAD; return { d, x: V(cos(a) * sin(l), -sin(a), cos(a) * cos(l)), z: V(cos(l), 0, -sin(l)) }; } // x: away from the pole, z: where the degrees grow
  // a point near a place: x metres away from the pole, z metres sideways
  near(f, x, z) { const r = hypot(x, z), a = r / this.R; if (r < 1e-6) return f.d.clone(); return f.d.clone().multiplyScalar(cos(a)).addScaledVector(f.x, sin(a) * x / r).addScaledVector(f.z, sin(a) * z / r); }
  // LAND: shape is a list of [degrees, metres] around the middle (0: away from the pole, 90: where the degrees grow), or a radius
  land(at, top, shape, o = {}) {
    const f = this.frame(...at), R = this.R, u_ = outline(shape, o, at[0], at[1]), side = u_.side, reach = cos(min(PI, side / R));
    const sd = (u, v, w) => { const k = u * f.d.x + v * f.d.y + w * f.d.z; if (k < reach) return 1.8 + max(0, sqrt(max(0, 2 - 2 * k)) * R - side); const X = u * f.x.x + v * f.x.y + w * f.x.z, Z = u * f.z.x + v * f.z.y + w * f.z.z, s = X * X + Z * Z, g = R * (1 + s * (1 / 6 + s * (0.075 + s * 0.0446))); return u_.sd(X * g, Z * g); };
    const it = { kind: 'land', name: o.name, mid: f.d, most: reach, f, top, sd, under: o.under ?? UNDER, cut: !!o.cut, at, far: u_.far, high: () => top, line: u_.pts.map(q => ({ d: this.near(f, ...q) })), closed: true, soft: o.soft ?? 0.1 }; (o.cut ? this.cuts : this.list).push(it); return it;
  }
  // A RAMP: [[metres, degrees], ...] from the land above down to its foot, wide metres to each side
  ramp(land, way, low, wide, o = {}) {
    const R = this.R, P = [], len = [0]; for (let i = 0; i < way.length - 1; i++) { const a = way[i], b = way[i + 1], A = this.dir(a[0], a[1]), B = this.dir(b[0], b[1]), n = max(1, ceil(A.angleTo(B) * R / 0.35)); for (let j = 0; j < n + (i === way.length - 2 ? 1 : 0); j++) P.push({ d: A.clone().lerp(B, j / n).normalize(), h: low }); }
    for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].d.distanceTo(P[i - 1].d) * R); fall(P, len, land, low, p => land.sd(p.d.x, p.d.y, p.d.z) > 0.12, way[0]);
    const mid = P[floor(P.length / 2)].d, an = max(...P.map(p => p.d.angleTo(mid))) + (wide + 1.8) / R, most = cos(an); let H = 0;
    const sd = (u, v, w) => { const c = u * mid.x + v * mid.y + w * mid.z; if (c < most) return 1.8 + max(0, sqrt(max(0, 2 - 2 * c)) - an) * R; let best = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i].d, b = P[i + 1].d, X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, x = u - a.x, y = v - a.y, z = w - a.z, k = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)), d = (x - X * k) ** 2 + (y - Y * k) ** 2 + (z - Z * k) ** 2; if (d < best) { best = d; H = mix(P[i].h, P[i + 1].h, k); } } return sqrt(best) * R - wide; };
    const side = s => P.map((p, i) => { const a = P[max(0, i - 1)].d, b = P[min(P.length - 1, i + 1)].d, t = V().subVectors(b, a), o = V().crossVectors(p.d, t).normalize(); return { d: p.d.clone().addScaledVector(o, s * wide / R).normalize(), h: p.h }; });
    const it = { kind: 'ramp', name: o.name, sd, under: UNDER, high: () => H, lines: [side(1), side(-1).reverse()], soft: 0.1, mid, most }; this.list.push(it); return it;
  }
  // what floats: only its skin is made here. prof(y): how far out the rock is, y below the edge
  afloat({ at, r, top, prof, cut = false, deep = r * 1.72 }) { const f = this.frame(...at), n = 40, sd = (u, v, w) => Math.acos(clamp(u * f.d.x + v * f.d.y + w * f.d.z, -1, 1)) * this.R - r; (this.floats ??= []).push({ sd, top, prof, cut, deep, closed: true, under: 0, line: Array.from({ length: n }, (_, i) => { const a = -i / n * 2 * PI; return { d: this.near(f, cos(a) * r, sin(a) * r) }; }) }); }
  // how far a point is from all of it. base: how high the open land lies there. l: distance from the middle
  far(u, v, w, l, base) {
    const h = (l - this.R) * this.sign, k = l / this.R; let d = (h - base) * 0.92; for (const c of this.cuts) { const s = c.sd(u, v, w); if (s < 1.7) d = edge(d, -edge(s * k - c.under * max(0, -h), c.top - h, 0.1), 0.1); }
    for (const q of this.about(u, v, w)) { if (d < 1.8 && u * q.mid.x + v * q.mid.y + w * q.mid.z < q.most) continue; const s = q.sd(u, v, w); if (s >= 1.8 && d < 1.8) continue; const e = wall(s, k, q.under, q.high(), h, q.soft); if (e < d) d = e; } return min(d, 6);
  }
  // only what lies within 7 metres counts: sorted once into a grid of directions
  about(u, v, w) { const N = 14, i = (floor((u + 1) * N) + 40 * (floor((v + 1) * N) + 40 * floor((w + 1) * N))); let l = (this.grid ??= new Map()).get(i); if (!l) { const x = (floor((u + 1) * N) + 0.5) / N - 1, y = (floor((v + 1) * N) + 0.5) / N - 1, z = (floor((w + 1) * N) + 0.5) / N - 1, n = hypot(x, y, z) || 1, slack = 0.88 / N * 1.1 + 7 / this.R; l = this.list.filter(q => Math.acos(clamp((x * q.mid.x + y * q.mid.y + z * q.mid.z) / n, -1, 1)) < Math.acos(clamp(q.most, -1, 1)) + slack); this.grid.set(i, l); } return l; }
  // how high one stands there, from above (floats left out)
  height(u, v, w, base) { let h = base; for (const c of this.cuts) if (c.sd(u, v, w) < 0) h = min(h, c.top); for (const q of this.about(u, v, w)) if (u * q.mid.x + v * q.mid.y + w * q.mid.z >= q.most && q.sd(u, v, w) < 0) h = max(h, q.high()); return h; }
  // ---------- for the skin: where a point beside the line is, and which way is out and up there
  sit(p, out, h, o) { return o.copy(p.d).addScaledVector(p.o, out / this.R).normalize().multiplyScalar(this.R + h * this.sign); }
  gap(a, b) { return a.d.distanceTo(b.d) * this.R; }
  blend(a, b, k) { return { d: a.d.clone().lerp(b.d, k).normalize() }; }
  out(p, a, b, q) { const t = V().subVectors(b.d, a.d); p.o = V().crossVectors(p.d, t).normalize(); t.copy(p.d).addScaledVector(p.o, 0.3 / this.R).normalize(); if (q.sd(t.x, t.y, t.z) < 0 !== !!q.cut) p.o.negate(); p.O = p.o; p.U = this.sign > 0 ? p.d : p.d.clone().negate(); }
  base(p, base) { return base(p.d.x, p.d.y, p.d.z); }
}

// ON A SHEET. Places are [x, y] in metres. to(x, y, h, out): the point in the world. long: after how many metres x begins again (0: never); turned: then y counts the other way
export class Steps {
  constructor(to, { long = 0, round = 0 } = {}) { this.to = to; this.long = long; this.round = round; this.list = []; this.cuts = []; }
  dx(d) { return this.long ? d - this.long * Math.round(d / this.long) : d; } dy(d) { return this.round ? d - this.round * Math.round(d / this.round) : d; }
  // LAND: shape is a list of [degrees, metres] around the middle (0: along x, 90: along y), or a radius
  land(at, top, shape, o = {}) {
    const u_ = outline(shape, o, at[0] * 0.37, at[1]), side = u_.side, sd = (x, y) => { const X = this.dx(x - at[0]), Y = this.dy(y - at[1]); if (abs(X) > side || abs(Y) > side) return 1.8 + max(0, hypot(X, Y) - side * 1.42); return u_.sd(X, Y); };
    const it = { kind: 'land', name: o.name, top, sd, x: at[0], y: at[1], reach: side, under: o.under ?? UNDER, cut: !!o.cut, at, far: u_.far, high: () => top, line: u_.pts.map(q => ({ x: at[0] + q[0], y: at[1] + q[1] })), closed: true, soft: o.soft ?? 0.1 }; (o.cut ? this.cuts : this.list).push(it); return it;
  }
  ramp(land, way, low, wide, o = {}) {
    const P = [], len = [0]; for (let i = 0; i < way.length - 1; i++) { const a = way[i], X = this.dx(way[i + 1][0] - a[0]), Y = this.dy(way[i + 1][1] - a[1]), n = max(1, ceil(hypot(X, Y) / 0.35)), x0 = P.length ? P.at(-1).ex : a[0], y0 = P.length ? P.at(-1).ey : a[1]; for (let j = 0; j < n + (i === way.length - 2 ? 1 : 0); j++) P.push({ x: x0 + X * j / n, y: y0 + Y * j / n, ex: x0 + X, ey: y0 + Y, h: low }); }
    for (let i = 1; i < P.length; i++) len.push(len[i - 1] + hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y)); fall(P, len, land, low, p => land.sd(p.x, p.y) > 0.12, way[0]);
    const m = P[floor(P.length / 2)], reach = max(...P.map(p => hypot(p.x - m.x, p.y - m.y))) + wide + 1.8; let H = 0;
    const sd = (x, y) => { const X0 = this.dx(x - m.x), Y0 = this.dy(y - m.y), l = hypot(X0, Y0); if (l > reach) return 1.8 + l - reach; const px = X0 + m.x, py = Y0 + m.y; let best = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], X = b.x - a.x, Y = b.y - a.y, k = clamp(((px - a.x) * X + (py - a.y) * Y) / (X * X + Y * Y)), d = (px - a.x - X * k) ** 2 + (py - a.y - Y * k) ** 2; if (d < best) { best = d; H = mix(a.h, b.h, k); } } return sqrt(best) - wide; };
    const side = s => P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], X = b.x - a.x, Y = b.y - a.y, l = hypot(X, Y); return { x: p.x - Y / l * s * wide, y: p.y + X / l * s * wide, h: p.h }; });
    const it = { kind: 'ramp', name: o.name, sd, x: m.x, y: m.y, reach, under: UNDER, high: () => H, lines: [side(1), side(-1).reverse()], soft: 0.1 }; this.list.push(it); return it;
  }
  // A BANK: a wall of one height along a line
  bank(way, top, wide, o = {}) {
    const P = way.map(q => ({ x: q[0], y: q[1] })), m = { x: way.reduce((s, q) => s + q[0], 0) / way.length, y: way.reduce((s, q) => s + q[1], 0) / way.length }, reach = max(...P.map(p => hypot(p.x - m.x, p.y - m.y))) + wide + 1.8, sd = (x, y) => { const px = this.dx(x - m.x) + m.x, py = this.dy(y - m.y) + m.y; let best = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], X = b.x - a.x, Y = b.y - a.y, k = clamp(((px - a.x) * X + (py - a.y) * Y) / (X * X + Y * Y)); best = min(best, (px - a.x - X * k) ** 2 + (py - a.y - Y * k) ** 2); } const d = sqrt(best) - wide; return d > 1.8 ? d : d + 0.07 * noise(px * 0.9, py * 0.9, 3); };
    // round it goes: one side, the end, the other side, the other end
    const line = [], n = P.length, side = (i, s) => { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], X = b.x - a.x, Y = b.y - a.y, l = hypot(X, Y), c = i > 0 && i < n - 1 ? 1 / max(0.6, Math.sqrt((1 + ((P[i].x - a.x) * (b.x - P[i].x) + (P[i].y - a.y) * (b.y - P[i].y)) / (hypot(P[i].x - a.x, P[i].y - a.y) * hypot(b.x - P[i].x, b.y - P[i].y))) / 2)) : 1; line.push({ x: P[i].x - Y / l * s * wide * c, y: P[i].y + X / l * s * wide * c }); }, cap = (i, j) => { const X = P[i].x - P[j].x, Y = P[i].y - P[j].y, a = Math.atan2(Y, X); for (let k = 1; k < 6; k++) line.push({ x: P[i].x + cos(a + PI / 2 - k * PI / 6) * wide, y: P[i].y + sin(a + PI / 2 - k * PI / 6) * wide }); };
    for (let i = 0; i < n; i++) side(i, 1); cap(n - 1, n - 2); for (let i = n - 1; i >= 0; i--) side(i, -1); cap(0, 1); const it = { kind: 'bank', name: o.name, top, sd, x: m.x, y: m.y, reach, under: o.under ?? 0.06, high: () => top, line, closed: true, soft: 0.1 }; this.list.push(it); return it;
  }
  // what may matter at x is sorted into slices once, so that a long world costs no more than a short one
  slice(x) { if (!this.long) { const n = this.sorted ??= new Map(), i = floor(x / 6); let l = n.get(i); if (!l) { n.set(i, l = this.list.filter(q => abs(q.x - (i + 0.5) * 6) < q.reach + 5)); } return l; } const N = this.N ??= ceil(this.long / 6), w = this.long / N; this.sorted ??= Array.from({ length: N }, (_, i) => this.list.filter(q => abs(this.dx(q.x - (i + 0.5) * w)) < q.reach + w * 0.5 + 2)); return this.sorted[((floor(x / w) % N) + N) % N]; }
  far(x, y, h, base) {
    let d = (h - base) * 0.92; for (const c of this.cuts) { const s = c.sd(x, y); if (s < 1.7) d = edge(d, -edge(s - c.under * max(0, -h), c.top - h, 0.1), 0.1); }
    for (const q of this.slice(x)) { if (d < 1.8 && (abs(this.dx(x - q.x)) > q.reach || abs(this.dy(y - q.y)) > q.reach)) continue; const s = q.sd(x, y); if (s >= 1.8 && d < 1.8) continue; const e = wall(s, 1, q.under, q.high(), h, q.soft); if (e < d) d = e; } return d;
  }
  height(x, y, base) { let h = base; for (const c of this.cuts) if (c.sd(x, y) < 0) h = min(h, c.top); for (const q of this.slice(x)) if (q.sd(x, y) < 0) h = max(h, q.high()); return h; }
  // ---------- for the skin
  sit(p, out, h, o) { return this.to(p.x + p.ox * out, p.y + p.oy * out, h, o); }
  gap(a, b) { return hypot(this.dx(a.x - b.x), this.dy(a.y - b.y)); }
  blend(a, b, k) { return { x: a.x + this.dx(b.x - a.x) * k, y: a.y + this.dy(b.y - a.y) * k }; }
  out(p, a, b, q) { const X = this.dx(b.x - a.x), Y = this.dy(b.y - a.y), l = hypot(X, Y) || 1; p.ox = Y / l; p.oy = -X / l; if (q.sd(p.x + p.ox * 0.3, p.y + p.oy * 0.3) < 0 !== !!q.cut) { p.ox *= -1; p.oy *= -1; } const c = this.to(p.x, p.y, 0, V()); p.O = this.to(p.x + p.ox * 0.05, p.y + p.oy * 0.05, 0, V()).sub(c).normalize(); p.U = this.to(p.x, p.y, 0.05, V()).sub(c).normalize(); }
  base(p, base) { return base(p.x, p.y); }
}
