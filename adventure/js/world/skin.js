// THE SKIN OF THE CLIFFS: along every outline of a terrace runs an edge of grass that hangs over, and below it a face of rounded rocks. The field only knows the plain wall behind it
import * as THREE from 'three';
import { V, noise, step, mix, clamp } from './field.js';
const { max, min, abs, floor, ceil, round } = Math;
const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// across the edge: [how far out, how high, how the light falls on it (out, up)]
const LIP = [[-0.62, 0.0, 0, 1], [-0.3, 0.05, 0.05, 1], [-0.04, 0.075, 0.18, 1], [0.12, 0.035, 0.6, 0.85], [0.205, -0.07, 0.95, 0.5], [0.225, -0.22, 1, 0.3], [0.2, -0.62, 1, 0.22]];
// open(x, y, z): how far it is to a hole in the wall. base: how high the open land lies (for the edges of bowls). tone(p): what the land is made of [snow, dry, dusk, autumn].
// more(p, point): more numbers for every corner (extra: { name, size })
export function skins(T, far, { open = () => 9, base = () => 0, tone = null, extra = null, fine = 0.29 } = {}) {
  const pos = [], nor = [], S = [], C = [], TT = [], X = [], I = [], P = V(), O = V(), put = (p, out, h) => { T.sit(p, out, h, P); pos.push(P.x, P.y, P.z); if (tone) TT.push(...p.tone); if (extra) X.push(...p.extra); }, F = (p, out, h) => { T.sit(p, out, h, P); return far(P.x, P.y, P.z); };
  let id = 0; for (const q of [...T.list, ...T.cuts, ...(T.floats ?? [])]) for (const line of q.lines ?? [q.line]) {
    id++; const closed = !!q.closed, src = line.map(p => ({ ...p, h: p.h ?? (q.cut && !q.deep ? T.base(p, base) : q.top) })); if (closed) src.push(src[0]); const len = [0]; for (let i = 1; i < src.length; i++) len.push(len[i - 1] + T.gap(src[i], src[i - 1])); const L = len.at(-1), n = max(6, ceil(L / fine)), pts = [];
    for (let i = 0, k = 0; i <= n; i++) { const s = i / n * L; while (k < len.length - 2 && len[k + 1] < s) k++; const f = clamp((s - len[k]) / max(1e-6, len[k + 1] - len[k])); pts.push({ ...T.blend(src[k], src[k + 1], f), h: mix(src[k].h, src[k + 1].h, f), s }); }
    for (let i = 0; i <= n; i++) { const p = pts[i]; T.out(p, pts[closed ? (i - 1 + n) % n : max(0, i - 1)], pts[closed ? (i + 1) % n : min(n, i + 1)], q); if (tone) p.tone = tone(T.sit(p, 0, p.h, V()), p); if (extra) p.extra = extra.of(T.sit(p, 0, p.h, V()), p); }
    // how deep it goes down there, and whether something else covers the edge
    for (const p of pts) { if (q.prof) { p.low = p.h - q.deep + 0.35; p.k0 = 1; continue; } let v = p.h - 0.05, low = v; while (v > p.h - 13) { if (F(p, 0.55, v) < 0.03) break; low = v; v -= 0.16; } p.low = low; const free = F(p, 0.12, p.h + 0.22) > 0.1 && F(p, -0.35, p.h + 0.25) > 0.12; p.k0 = free ? step(0.5, 0.85, p.h - low) : 0; if (F(p, -0.1, p.h - 0.45) > 0.06) p.k0 = 0; }
    for (let i = 0; i <= n; i++) { let a = 0, m = 0; for (let j = -2; j <= 2; j++) { const x = closed ? (i + j + n * 2) % n : i + j; if (x < 0 || x > n) continue; const w = 3 - abs(j); a += min(1, pts[x].k0) * w; m += w; } pts[i].k = min(a / m, pts[i].k0 > 0 ? 1 : 0.4); }
    if (!pts.some(p => p.k > 0.02)) continue;
    const cells = max(3, round(L / 1.45)), at = []; for (let c = 0; c < cells; c++) at.push((c + (rnd(id, c) - 0.5) * 0.62) / cells * L); at.push(at[0] + L);
    for (const p of pts) { let c = at.findIndex((x, j) => p.s >= x && p.s < (at[j + 1] ?? 1e9)); let a, b; if (c < 0 || c >= cells) { a = at[cells - 1] - (p.s < at[0] ? L : 0); b = a + (at[cells] - at[cells - 1]); c = cells - 1; } else { a = at[c]; b = at[c + 1]; } p.c = c; p.t = (p.s - a) / (b - a) * 2 - 1; }
    // the edge of grass
    const B = pos.length / 3, W = LIP.length, tufts = round(L / 0.2) * 0.2 / L; for (const p of pts) for (const [out, up, no, nu] of LIP) { T.sit(p, 0, p.h, O); const wave = 0.05 * noise(O.x * 1.8, O.y * 1.8, O.z * 1.8), k = p.k; put(p, (out > 0 ? out + wave : out) * mix(0.3, 1, k), p.h + mix(-0.12, up, k)); O.copy(p.O).multiplyScalar(no * k).addScaledVector(p.U, nu).normalize().toArray(nor, nor.length); S.push(p.s * tufts, -up, 0, k); C.push(rnd(id), open(...pos.slice(-3)), 1, p.h - p.low); }
    for (let i = 0; i < n; i++) if (pts[i].k > 0.02 || pts[i + 1].k > 0.02) for (let j = 0; j < W - 1; j++) { const a = B + i * W + j, b = a + W; I.push(a, a + 1, b, a + 1, b + 1, b); }
    // the rock
    const deep = max(...pts.map(p => (p.k > 0.02 ? p.h - p.low : 0))); if (deep < 0.3) continue; const rows = max(3, ceil(deep / 0.36) + 1), B2 = pos.length / 3, own = [];
    for (const p of pts) { const D = max(0.3, p.h - p.low + 0.4); T.sit(p, 0, p.h, O); const nx = O.x * 1.18, ny = O.y * 1.18, nz = O.z * 1.18; for (let j = 0; j <= rows; j++) { const y = j / rows * D, layer = floor(y / 0.95 + rnd(id, p.c) * 0.8), r1 = rnd(id * 7 + p.c, 3), r2 = rnd(id * 7 + p.c, layer + 9), f = (y / 0.95 + rnd(id, p.c) * 0.8) - layer, shelf = min(1, min(f, 1 - f) * 5), round_ = 1 - abs(p.t) ** 3.2, foot = step(0.9, 0, D - 0.4 - y), out = (-0.03 + (0.16 + 0.17 * r1 + 0.1 * (r2 - 0.5)) * round_ * (0.82 + 0.18 * shelf) + foot * 0.12 + 0.05 * noise(nx + y, ny, nz + y * 1.4)) * step(0, 0.35, y + 0.12) * (q.prof ? 0.5 * step(0, 0.9, D - y) : 1) + (q.prof ? q.prof(y) : -q.under * y); put(p, out * p.k - (1 - p.k) * 0.25, p.h - 0.09 - y); own.push(p); S.push(open(...pos.slice(-3)), y, 1, p.k); C.push(r1, round_, r2, D - 0.4); } }
    const I2 = []; for (let i = 0; i < n; i++) if (pts[i].k > 0.02 || pts[i + 1].k > 0.02) for (let j = 0; j < rows; j++) { const a = B2 + i * (rows + 1) + j, b = a + rows + 1; I2.push(a, a + 1, b, a + 1, b + 1, b); }
    // which way round the triangles go depends on which way round the outline goes
    const cnt = pos.length / 3 - B2, N = new Float32Array(cnt * 3), a = V(), b = V(), c = V(); for (let i = 0; i < I2.length; i += 3) { a.fromArray(pos, I2[i] * 3); b.fromArray(pos, I2[i + 1] * 3).sub(a); c.fromArray(pos, I2[i + 2] * 3).sub(a); b.cross(c); if (b.dot(own[I2[i] - B2].O) < 0) b.negate(); for (let j = 0; j < 3; j++) { const x = (I2[i + j] - B2) * 3; N[x] += b.x; N[x + 1] += b.y; N[x + 2] += b.z; } }
    if (closed) for (let j = 0; j <= rows; j++) { const x = j * 3, y = (n * (rows + 1) + j) * 3; for (let k = 0; k < 3; k++) N[x + k] = N[y + k] = N[x + k] + N[y + k]; } for (let i = 0; i < cnt; i++) { a.fromArray(N, i * 3); if (a.lengthSq() < 1e-12) a.copy(own[i].O); a.normalize().toArray(nor, nor.length); } for (const x of I2) I.push(x);
  }
  const g = new THREE.BufferGeometry(), set = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); set('position', pos, 3); set('normal', nor, 3); set('aS', S, 4); set('aC', C, 4); set('aT', tone ? TT : new Float32Array(pos.length / 3 * 4), 4); if (extra) set(extra.name, X, extra.size); g.setIndex(I); g.computeBoundingSphere(); return g;
}
