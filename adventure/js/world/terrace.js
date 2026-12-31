// TERRACES: a small planet of flat land and clear cliffs. Ground is either gentle enough to walk on, or a wall that leans out at the top: nothing in between.
// Every piece is a flat top with an outline. From the outline comes the wall one bumps into (the field), the edge of grass and the rock face (skin.js)
import { V, noise, clamp, mix } from './field.js';
const { sin, cos, PI, hypot, abs, min, max, sqrt, acos, ceil, floor } = Math, RAD = PI / 180;
// a sharp corner with a tiny round, so that nobody hangs on it
export const edge = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
export const UNDER = 0.13; // how far a wall draws back below its edge, for each unit down
export class Terrace {
  // R: radius of the planet. Places are [metres from the pole, degrees around it]
  constructor(R) { this.R = R; this.list = []; this.cuts = []; }
  dir(s, lo) { const a = s / this.R, l = lo * RAD; return V(sin(a) * sin(l), cos(a), sin(a) * cos(l)); }
  frame(s, lo) { const d = this.dir(s, lo), a = s / this.R, l = lo * RAD; return { d, x: V(cos(a) * sin(l), -sin(a), cos(a) * cos(l)), z: V(cos(l), 0, -sin(l)) }; } // x: away from the pole, z: where the degrees grow
  // a point near a place: x metres away from the pole, z metres sideways
  near(f, x, z) { const r = hypot(x, z), a = r / this.R; if (r < 1e-6) return f.d.clone(); return f.d.clone().multiplyScalar(cos(a)).addScaledVector(f.x, sin(a) * x / r).addScaledVector(f.z, sin(a) * z / r); }
  // LAND: shape is a list of [degrees, metres] around the middle (0: away from the pole, 90: where the degrees grow), or a radius
  land(at, top, shape, o = {}) {
    const f = this.frame(...at), R = this.R, own = Array.isArray(shape) ? shape : Array.from({ length: 10 }, (_, i) => [i * 36, shape * (1 + (o.wild ?? 0.08) * sin(i * 2.7 + at[1]) + (o.wild ?? 0.08) * 0.6 * sin(i * 4.4 + at[0]))]), n = own.length, pts = [];
    // a smooth closed line through the points
    const p = i => { const [a, r] = own[(i % n + n) % n]; return [cos(a * RAD) * r, sin(a * RAD) * r]; }, long = own.reduce((s, q) => s + q[1], 0) / n * 2 * PI, per = max(4, ceil(long / 0.24 / n));
    for (let i = 0; i < n; i++) { const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); for (let j = 0; j < per; j++) { const t = j / per, h = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); pts.push([h(0), h(1)]); } }
    if ((o.rough ?? 1) > 0) for (const q of pts) { const r = hypot(...q), e = (0.2 * noise(q[0] * 0.55 + at[1], q[1] * 0.55, at[0]) + 0.08 * noise(q[0] * 1.6, q[1] * 1.6 + 7, at[0])) * (o.rough ?? 1) * min(1, r / 3); q[0] *= 1 + e / r; q[1] *= 1 + e / r; }
    const far = max(...pts.map(q => hypot(...q))), side = far + 1.8, c = 0.25, N = ceil(side * 2 / c) + 2, G = new Float32Array(N * N), m = pts.length;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * c - side, y = j * c - side; let best = 1e9, inside = false; for (let k = 0, l = m - 1; k < m; l = k++) { const A = pts[l], B = pts[k], ux = B[0] - A[0], uy = B[1] - A[1], wx = x - A[0], wy = y - A[1], t = clamp((wx * ux + wy * uy) / (ux * ux + uy * uy + 1e-12)); best = min(best, (wx - ux * t) ** 2 + (wy - uy * t) ** 2); if ((A[1] > y) !== (B[1] > y) && x < (B[0] - A[0]) * (y - A[1]) / (B[1] - A[1]) + A[0]) inside = !inside; } G[j * N + i] = inside ? -sqrt(best) : sqrt(best); }
    const reach = cos(min(PI, side / R)), sd = (u, v, w) => { const k = u * f.d.x + v * f.d.y + w * f.d.z; if (k < reach) return 1.8 + max(0, sqrt(max(0, 2 - 2 * k)) * R - side); const X = u * f.x.x + v * f.x.y + w * f.x.z, Z = u * f.z.x + v * f.z.y + w * f.z.z, s = X * X + Z * Z, g = R * (1 + s * (1 / 6 + s * (0.075 + s * 0.0446))), a = (X * g + side) / c, b = (Z * g + side) / c, i = floor(a), j = floor(b); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 1.8; const q = j * N + i, fx = a - i, fy = b - j; return mix(mix(G[q], G[q + 1], fx), mix(G[q + N], G[q + N + 1], fx), fy); };
    const it = { kind: 'land', name: o.name, mid: f.d, most: reach, f, top, sd, under: o.under ?? UNDER, cut: !!o.cut, at, far, high: () => top, line: pts.map(q => this.near(f, ...q)), closed: true, ...o.more, soft: o.soft ?? 0.1, bare: o.bare }; (o.cut ? this.cuts : this.list).push(it); return it;
  }
  // A RAMP: [[metres, degrees], ...] from the land above down to its foot, wide metres to each side. It is level until just behind the edge of that land, then falls evenly
  ramp(land, way, low, wide, o = {}) {
    const R = this.R, P = []; for (let i = 0; i < way.length - 1; i++) { const a = way[i], b = way[i + 1], A = this.dir(a[0], a[1]), B = this.dir(b[0], b[1]), n = max(1, ceil(A.angleTo(B) * R / 0.35)); for (let j = 0; j < n + (i === way.length - 2 ? 1 : 0); j++) P.push({ d: A.clone().lerp(B, j / n).normalize(), h: low }); }
    { const f = P.findIndex(p => land.sd(p.d.x, p.d.y, p.d.z) > 0.12), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].d.distanceTo(P[i - 1].d) * R); const L = len.at(-1) - 0.7; P.forEach((p, i) => { p.h = i <= f ? land.top : mix(land.top, low, clamp((len[i] - len[f]) / (L - len[f]))); }); if ((land.top - low) / (L - len[f]) > 0.52) console.warn('steep ramp', way[0], ((land.top - low) / (L - len[f])).toFixed(2)); }
    const mid = P[floor(P.length / 2)].d, an = max(...P.map(p => p.d.angleTo(mid))) + (wide + 1.8) / R, most = cos(an); let H = 0;
    const sd = (u, v, w) => { const c = u * mid.x + v * mid.y + w * mid.z; if (c < most) return 1.8 + max(0, sqrt(max(0, 2 - 2 * c)) - an) * R; let best = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i].d, b = P[i + 1].d, X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, x = u - a.x, y = v - a.y, z = w - a.z, k = clamp((x * X + y * Y + z * Z) / (X * X + Y * Y + Z * Z)), d = (x - X * k) ** 2 + (y - Y * k) ** 2 + (z - Z * k) ** 2; if (d < best) { best = d; H = mix(P[i].h, P[i + 1].h, k); } } return sqrt(best) * R - wide; };
    const side = s => P.map((p, i) => { const a = P[max(0, i - 1)].d, b = P[min(P.length - 1, i + 1)].d, t = V().subVectors(b, a), o = V().crossVectors(p.d, t).normalize(); return { d: p.d.clone().addScaledVector(o, s * wide / R).normalize(), h: p.h }; }), L = side(1), M = side(-1).reverse();
    const it = { kind: 'ramp', name: o.name, sd, under: UNDER, high: () => H, lines: [L, M], soft: 0.1, bare: o.bare, mid, most }; this.list.push(it); return it;
  }
  // what floats: only its skin is made here. prof(y): how far out the rock is, y below the edge
  afloat({ at, r, top, prof, cut = false, deep = r * 1.72 }) { const f = this.frame(...at), n = 40, sd = (u, v, w) => Math.acos(clamp(u * f.d.x + v * f.d.y + w * f.d.z, -1, 1)) * this.R - r; (this.floats ??= []).push({ sd, top, prof, cut, deep, closed: true, under: 0, line: Array.from({ length: n }, (_, i) => { const a = -i / n * 2 * PI; return this.near(f, cos(a) * r, sin(a) * r); }) }); }
  // how far a point is from all of it. base(u, v, w): how high the open land lies. l: distance from the middle
  far(u, v, w, l, base) {
    const h = l - this.R, k = l / this.R; let d = (h - base) * 0.92; for (const c of this.cuts) { const s = c.sd(u, v, w); if (s < 1.7) d = edge(d, -edge(s * k - c.under * max(0, -h), c.top - h, 0.1), 0.1); }
    for (const q of this.list) { if (d < 1.8 && u * q.mid.x + v * q.mid.y + w * q.mid.z < q.most) continue; const s = q.sd(u, v, w); if (s >= 1.8 && d < 1.8) continue; const top = q.high(), e = edge((s * k + q.under * max(0, top - h)) * 0.98, (h - top) * 0.94, q.soft); if (e < d) d = e; } return d;
  }
}
