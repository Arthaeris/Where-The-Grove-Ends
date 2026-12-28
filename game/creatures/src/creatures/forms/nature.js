/* Project Wonder — creatures/forms/nature.js : the creatures of nature */
import { ell, cap, leaf, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, wMouth, mouthLine, fang, chain, add, unit, cross, lerp3, range, ringOf, mir, rnd, quadRig, bipedRig, legs4, paw, leg, hoof, ruff, tufts, halo, starGem, antler, trunk, beastLeg } from '../parts.js';

// ----- small helpers, also used by the other elements -----
export const curve = (P, t) => { const n = P.length - 1, x = Math.min(0.99999, Math.max(0, t)) * n, i = Math.floor(x), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
export const tang = (P, t) => unit(add(curve(P, Math.min(1, t + 0.02)), curve(P, Math.max(0, t - 0.02)), -1));
// move, scale (K) and pitch (a, round x) a group of parts from one place to another: xf(parts, K, from, to, a)
export const xf = (list, K, from, to, a = 0) => { const co = Math.cos(a), si = Math.sin(a), M = (p) => { const x = (p[0] - from[0]) * K, y = (p[1] - from[1]) * K, z = (p[2] - from[2]) * K; return [to[0] + x, to[1] + y * co - z * si, to[2] + y * si + z * co]; }, V = (n) => [n[0], n[1] * co - n[2] * si, n[1] * si + n[2] * co], S = (r) => (typeof r === 'function' ? (t) => r(t) * K : Array.isArray(r) ? r.map((v) => v * K) : r * K);
  return [list].flat(9).filter(Boolean).map((q) => { const o = { ...q }; for (const k of ['p', 'pa', 'pb', 'a', 'bb', 'at']) if (Array.isArray(o[k])) o[k] = M(o[k]); if (o.pts && o.pts[0].length === 3) o.pts = o.pts.map(M); if (o.ribs) o.ribs = o.ribs.map((r) => r.map(M)); if (o.prof) o.prof = o.prof.map(([r, h]) => [r * K, h]); for (const k of ['r', 'r1', 'r2', 'w', 'th', 'k', 'soft', 'size', 'R', 'rt', 'ribR']) if (o[k] != null) o[k] = S(o[k]); for (const k of ['n', 'up', 'gd', 'dir']) if (Array.isArray(o[k])) o[k] = V(o[k]); if (o.axes) o.axes = o.axes.map(V); if (a && o.t === 0 && !o.axes && !o.rot) o.rot = [a, 0, 0]; else if (a && o.rot) o.rot = [o.rot[0] + a, o.rot[1], o.rot[2]]; return o; }); };
// a fern leaf along a curve: a stem and pairs of leaflets, flat side to n
export const frond = (c, P, w, n, b, o = {}) => { const N = o.n || [0, 0, 1]; return [tube(o.stem || c, P, [o.r || 0.014, (o.r || 0.014) * 0.8, 0.004], { b, c2: o.c2 || c, sides: 6, seg: 14 }), range(n, (i, t) => { const u = 0.1 + t * 0.86, p = curve(P, u), T = tang(P, u), S = unit(cross(T, N)), l = w * Math.sin(Math.PI * (0.22 + 0.74 * u)) + 0.012; return both((s) => blade(c, p, add(add(p, S, s * l), T, l * 0.55), Math.max(0.014, l * (o.fat || 0.3)), { n: N, b, c2: o.c2, seg: 5, th: 0.008, m: o.m, curl: -0.12, emit2: o.emit2 })); })]; };
// a small flower: petals round a heart, facing axis
export const flower = (c, cc, at0, r, axis, b, o = {}) => { const at = add(at0, unit(axis), o.up ?? r * 0.12); return [ruff(c, at, axis, { n: o.n || 5, r0: r * 0.12, len: r * 0.9, w: r * (o.w || 0.42), lay: -(o.lay ?? 0.22), shape: 'petal', b, seg: 4, th: 0.007, jit: 0.04, c2: o.c2, m: o.m, emit: o.emit }), orb(cc, add(at, unit(axis), r * 0.12), r * 0.26, { b, sides: 8, emit: o.ce ?? 0.25 })]; };
// a light leaf for where there are hundreds: two halves and a fold, the same outline as a blade at half the triangles
const leafLite = (c, a, z, w, o) => { const D = add(z, a, -1), X = unit(cross(unit(D), o.n)), N = unit(o.n), l = Math.hypot(...D); return web(c, [-1, 0, 1].map((k) => [[0, 0.1], [0.3, 0.8], [0.62, 0.88], [1, 0.0]].map(([t, q]) => add(add(lerp3(a, z, t), X, k * w * q), N, 0.14 * l * Math.sin(Math.PI * t) - (k ? 0.25 * w * q : 0)))), { sub: 1, seg: 4, sag: 0, th: 0.012, b: o.b }); };
// a round bush of leaves
export const bush = (cols, dark, at, r, n, b, o = {}) => { const R = rnd(o.seed || 4); return [orb(dark, at, [r * 0.62, r * 0.5, r * 0.62], { b, sides: 8 }), range(n, (i) => { const y = 1 - (i + 0.5) / n * (o.full || 1.7), q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4 + R() * 0.5, d = [Math.cos(a) * q, y, Math.sin(a) * q], p = add(at, d, r * 0.3), k = r * (0.75 + 0.45 * R()); return (o.lite ? leafLite : blade)(cols[i % cols.length], p, add(add(p, d, k * 0.6), [d[2] * 0.4 + d[0] * 0.3, -0.35, -d[0] * 0.4 + d[2] * 0.3], k * 0.9), r * 0.42, { n: d, b, seg: 4, th: 0.012, cup: -0.25, bow: 0.12, ...o.leaf }); })]; };
// points that roll up like a young fern, for side s
const roll = (s, base, R, turns, z = 0) => range(22, (i, t) => { const a = Math.PI - t * turns * Math.PI * 2, r = R * (1 - 0.8 * t); return [s * (base[0] + R + Math.cos(a) * r), base[1] + Math.sin(a) * r, base[2] + z * t]; });

// thorns on ribbed skin: S(a, t) gives [point, outward]; rows of them, each a little star of spines
const thorns = (c, S, rows, n, l, b, o = {}) => range(rows, (i) => range(n, (j, t) => { const [p, N] = S((i + (o.half ?? 0.5)) / rows * Math.PI * 2, (o.t0 ?? 0.12) + t * ((o.t1 ?? 0.86) - (o.t0 ?? 0.12))); if (o.skip && o.skip(p, N)) return null; const X = unit(cross(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), Y = cross(N, X); return ringOf(o.k || 3, (a) => { const d = unit(add(add(N, X, Math.cos(a + i) * 0.75), Y, Math.sin(a + i) * 0.75)); return gem(c, add(p, N, -0.01), add(p, d, l), l * 0.1, { b: typeof b === 'function' ? b(p) : b, sides: 3, tip: 0.1, m: 'horn', c2: o.c2 }); }); }));

export const FORMS = {
  fernlet: {
    element: 'nature', stage: 1, next: 'frondeer', plan: 'quad', speed: 2.4, habitat: ['forest', 'meadow', 'grass'], awake: 'day',
    colors: { fur: '#c98a4c', fur2: '#8a5a38', cream: '#fbeed6', fern: '#5fa840', fern2: '#a8dc62', petal: '#ffffff', center: '#ffd257', hoof: '#4c3a2c', inner: '#f3b9a0' },
    build: (C) => {
      const bones = quadRig(0.09, 0.36, 0.1, -0.13, [0, 0.42, 0], { neck: { p: [0, 0.48, 0.12], parent: 'body' }, head: { p: [0, 0.6, 0.18], parent: 'neck' }, earL: { p: [-0.13, 0.76, 0.16], parent: 'head' }, earR: { p: [0.13, 0.76, 0.16], parent: 'head' }, leafL: { p: [-0.06, 0.85, 0.2], parent: 'head' }, leafR: { p: [0.06, 0.85, 0.2], parent: 'head' }, tail: { p: [0, 0.5, -0.22], parent: 'body' } });
      return {
        bones, mat: 'fur',
        prims: [
          // a fawn whose antlers are still rolled up like young ferns; the spots on its back are real little flowers
          ell(C.fur, 0, 0.42, -0.03, 0.125, 0.125, 0.205, { b: 'body', c2: C.fur2, gr: [0.45, 1.15] }), ell(C.cream, 0, 0.33, 0, 0.1, 0.07, 0.2, { paint: 1, soft: 0.03, rough: 0.01 }),
          cap(C.fur, [0, 0.46, 0.1], [0, 0.6, 0.18], 0.085, 0.075, { b: 'neck', k: 0.07 }), ell(C.cream, 0, 0.47, 0.22, 0.07, 0.11, 0.06, { paint: 1, soft: 0.025, rough: 0.01 }),
          ell(C.fur, 0, 0.71, 0.22, 0.175, 0.16, 0.165, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.085, 0.655, 0.28, 0.085, 0.07, 0.08, { b: 'head', k: 0.06 })), cap(C.cream, [0, 0.655, 0.32], [0, 0.64, 0.39], 0.072, 0.052, { b: 'head', k: 0.05 }),
          ell(C.fur2, 0, 0.83, 0.16, 0.07, 0.08, 0.15, { paint: 1, soft: 0.05, rough: 0.01 }), both((s) => ell(C.cream, s * 0.075, 0.775, 0.36, 0.028, 0.02, 0.05, { paint: 1, soft: 0.012 })),
          both((s) => [leaf(C.fur, [s * 0.12, 0.75, 0.17], [s * 0.37, 0.8, 0.1], 0.075, 0.026, [s * 0.2, 0.15, 1], { b: 'ear' + L(s), k: 0.03, c2: C.fur2, gd: [0, 1, 0] }), leaf(C.inner, [s * 0.17, 0.765, 0.19], [s * 0.32, 0.792, 0.15], 0.042, 0.03, [s * 0.2, 0.15, 1], { paint: 1, soft: 0.012 })]),
          // the fiddleheads
          both((s) => { const P = [[s * 0.055, 0.84, 0.2], [s * 0.06, 0.92, 0.19], ...roll(s, [0.055, 1.0, 0.185], 0.085, 1.55, 0.03)]; return [tube(C.fern, P, (t) => 0.03 - 0.013 * t, { b: 'leaf' + L(s), c2: C.fern2, seg: 44, sides: 9, m: 'gloss' }), range(9, (i) => { const u = 0.12 + i * 0.062, p = curve(P, u), T = tang(P, u), S = unit([T[1] * -s, T[0] * s, 0]); return blade(C.fern2, add(p, S, 0.012), add(add(p, S, 0.052), T, 0.02), 0.016, { n: [0, 0, 1], b: 'leaf' + L(s), seg: 4, th: 0.008 }); })]; }),
          blade(C.fern2, [0, 0.86, 0.2], [0, 0.95, 0.29], 0.03, { b: 'head', n: [0, 0.6, 1], bow: 0.15 }),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.1 : -0.15; return [leg(C.fur, F ? [[sx * 0.075, 0.38, z], [sx * 0.08, 0.22, z + 0.015], [sx * 0.09, 0.1, z], [sx * 0.105, 0.04, z + 0.012]] : [[sx * 0.075, 0.4, z], [sx * 0.085, 0.24, z + 0.03], [sx * 0.09, 0.15, z - 0.045], [sx * 0.105, 0.04, z - 0.02]], [F ? 0.06 : 0.078, 0.038, 0.028, 0.03], n, { c2: C.cream }), hoof(C.hoof, [sx * 0.105, 0, F ? 0.112 : -0.17], 0.036, n)]; }),
          // flower spots
          [[0.05, 0.02, 0.5], [-0.045, -0.06, 0.4], [0.055, -0.15, 0.3], [0.1, -0.05, 0.1], [-0.1, 0.03, 0.1], [-0.095, -0.13, 0.12], [0.105, 0.06, -0.1]].map(([x, z], i) => { const nx = x / 0.125, nz = (z + 0.03) / 0.205, y = Math.sqrt(Math.max(0.05, 1 - nx * nx - nz * nz)), p = [x, 0.42 + y * 0.125, z]; return flower(C.petal, C.center, p, 0.038, [nx / 0.125, y / 0.125, nz / 0.205], 'body', { lay: 0.2 }); }),
          blade(C.fern, [0, 0.49, -0.21], [0, 0.6, -0.34], 0.06, { b: 'tail', n: [0, 0.8, 0.7], c2: C.fern2, vein: C.fern2, cup: 0.3 }), blade(C.cream, [0, 0.475, -0.215], [0, 0.55, -0.32], 0.045, { b: 'tail', n: [0, -0.8, -0.7], m: 'fur', cup: -0.3 }),
        ],
        decals: [eyes('head', [0, 0.705, 0.22], 0.62, 0.0, 0.058, { style: 'jewel', iris: '#4a7a2c', iris2: '#c8f07a', wide: 0.82, lash: '#3a2418' }), nose('head', [0, 0.655, 0.32], 0.25, [0.022, 0.015, 0.012], '#4a2c26'), wMouth('head', [0, 0.65, 0.32], -0.35, 0.018, 0.005), cheeks('head', [0, 0.67, 0.22], 0.95, -0.2, [0.03, 0.018, 0.01], '#ff9d86')],
      };
    },
  },
  frondeer: {
    element: 'nature', stage: 2, next: ['verdantler', 'withorn'], evo: { by: 'grow' }, plan: 'quad', speed: 3.4, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { fur: '#b87a40', fur2: '#6e4a30', cream: '#f8e8c8', fern: '#3f8c3c', fern2: '#a6e060', moss: '#6fa83c', petal: '#ffffff', center: '#ffd257', hoof: '#3e3026', inner: '#e8a88c' },
    build: (C) => {
      const bones = quadRig(0.12, 0.72, 0.24, -0.27, [0, 0.8, 0], { neck: { p: [0, 0.92, 0.26], parent: 'body' }, head: { p: [0, 1.24, 0.42], parent: 'neck' }, earL: { p: [-0.09, 1.34, 0.4], parent: 'head' }, earR: { p: [0.09, 1.34, 0.4], parent: 'head' }, leafL: { p: [-0.05, 1.38, 0.42], parent: 'head' }, leafR: { p: [0.05, 1.38, 0.42], parent: 'head' }, tail: { p: [0, 0.9, -0.4], parent: 'body' } });
      return {
        bones, mat: 'fur',
        prims: [
          // a yearling on its first long legs; the ferns have opened, and it carries its head as if they might spill
          ell(C.fur, 0, 0.85, 0.18, 0.165, 0.215, 0.2, { b: 'body', c2: C.fur2, gr: [0.5, 1.1] }), ell(C.fur, 0, 0.83, -0.05, 0.13, 0.145, 0.28, { b: 'body', k: 0.1, c2: C.fur2, gr: [0.5, 1.1] }), ell(C.fur, 0, 0.84, -0.28, 0.14, 0.165, 0.16, { b: 'body', k: 0.1, c2: C.fur2, gr: [0.5, 1.1] }),
          ell(C.cream, 0, 0.68, -0.03, 0.1, 0.07, 0.3, { paint: 1, soft: 0.03, rough: 0.015 }), ell(C.cream, 0, 0.88, -0.44, 0.07, 0.1, 0.06, { paint: 1, soft: 0.02, rough: 0.01 }),
          cap(C.fur, [0, 0.9, 0.26], [0, 1.24, 0.41], 0.115, 0.075, { b: 'neck', k: 0.1 }), cap(C.cream, [0, 0.82, 0.4], [0, 1.18, 0.5], 0.06, 0.045, { paint: 1, soft: 0.025, rough: 0.012 }),
          ell(C.fur, 0, 1.31, 0.46, 0.108, 0.105, 0.12, { b: 'head', k: 0.05 }), cap(C.fur, [0, 1.29, 0.52], [0, 1.24, 0.68], 0.078, 0.045, { b: 'head', k: 0.05, c2: C.cream, gr: [0.5, 1] }), ell(C.fur2, 0, 1.4, 0.44, 0.05, 0.06, 0.12, { paint: 1, soft: 0.03 }),
          both((s) => [leaf(C.fur, [s * 0.08, 1.35, 0.4], [s * 0.29, 1.39, 0.3], 0.055, 0.02, [s * 0.3, 0.1, 1], { b: 'ear' + L(s), k: 0.025 }), leaf(C.inner, [s * 0.12, 1.355, 0.41], [s * 0.25, 1.383, 0.34], 0.03, 0.026, [s * 0.3, 0.1, 1], { paint: 1, soft: 0.01 })]),
          // the opened ferns: three fronds to a side, one still a little curled
          both((s) => { const b = 'leaf' + L(s), o = { b, c2: C.fern2, r: 0.02, n: [0, 0.25, 1] }; return [
            frond(C.fern, [[s * 0.045, 1.38, 0.44], [s * 0.1, 1.6, 0.4], [s * 0.24, 1.8, 0.34], [s * 0.45, 1.88, 0.3], [s * 0.6, 1.8, 0.28]], 0.13, 12, b, o),
            frond(C.fern, [[s * 0.05, 1.4, 0.43], [s * 0.06, 1.62, 0.37], [s * 0.1, 1.88, 0.27], [s * 0.2, 2.06, 0.18], [s * 0.31, 2.09, 0.14]], 0.105, 11, b, o),
            frond(C.fern, [[s * 0.07, 1.42, 0.43], [s * 0.22, 1.5, 0.43], [s * 0.38, 1.5, 0.42], [s * 0.47, 1.42, 0.41]], 0.085, 8, b, o),
            tube(C.fern, roll(s, [0.02, 1.52, 0.5], 0.035, 1.3), (t) => 0.013 - 0.004 * t, { b, c2: C.fern2, sides: 6, seg: 24, m: 'gloss' }), tube(C.fern, [[s * 0.03, 1.38, 0.47], [s * 0.022, 1.46, 0.5], [s * 0.02, 1.52, 0.5]], 0.013, { b, sides: 6 })]; }),
          // a collar of moss and leaves
          ruff([C.moss, C.fern, C.fern2], [0, 1.0, 0.3], [0, 0.75, 0.55], { n: 18, r0: 0.1, len: 0.17, w: 0.05, lay: 0.78, shape: 'leaf', b: 'neck', seed: 5 }), ruff([C.fern, C.moss], [0, 1.08, 0.335], [0, 0.75, 0.55], { n: 15, r0: 0.085, len: 0.14, w: 0.045, lay: 0.75, shape: 'leaf', b: 'neck', seed: 8 }),
          flower(C.petal, C.center, [0.02, 0.96, 0.47], 0.055, [0.1, 0.2, 1], 'neck'), flower(C.petal, C.center, [0.1, 1.01, 0.42], 0.042, [0.7, 0.3, 0.8], 'neck'),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.23 : -0.3; return [beastLeg(C.fur, n, sx, F, { at: [0.105, z], h: F ? 0.78 : 0.86, r: F ? 0.064 : 0.074, c2: C.fur2 }), both((k) => hoof(C.hoof, [sx * 0.105 + k * 0.016, 0, F ? 0.25 : -0.31], 0.036, n)), ell(C.cream, sx * 0.105, F ? 0.2 : 0.24, F ? 0.24 : -0.36, 0.06, 0.05, 0.06, { paint: 1, soft: 0.02, rough: 0.01 })]; }),
          range(9, (i, t) => { const s = i % 2 ? 1 : -1, z = 0.17 - t * 0.5, x = 0.055 + (i % 3) * 0.022, r = 0.135, y = Math.sqrt(1 - (x / r) ** 2); return flower(C.petal, C.center, [s * x, 0.84 + y * (0.155 + 0.035 * Math.cos(t * 6.28)), z], 0.045, [s * x / r, y, 0], 'body', { lay: 0.2 }); }),
          frond(C.fern, [[0, 0.93, -0.42], [0, 0.99, -0.52], [0, 0.96, -0.63], [0, 0.86, -0.7]], 0.075, 7, 'tail', { n: [0, 0.9, -0.5], c2: C.fern2, r: 0.016 }),
        ],
        decals: [eyes('head', [0, 1.315, 0.46], 0.95, 0.05, 0.034, { style: 'jewel', iris: '#4a7a2c', iris2: '#c8f07a', }), nose('head', [0, 1.25, 0.62], 0.3, [0.026, 0.017, 0.012], '#38241e')],
      };
    },
  },
  verdantler: {
    element: 'nature', stage: 3, evo: { by: 'grow' }, plan: 'quad', speed: 3, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { fur: '#a5642f', fur2: '#472c24', cream: '#f0dcb4', wood: '#6b4a34', wood2: '#a37a4e', leafA: '#3f9440', leafB: '#7cc248', leafC: '#b9e868', leafdark: '#24603a', petal: '#ffb7d2', petal2: '#ffffff', center: '#ffd257', lantern: '#ffa63a', glow: '#ffe08a', hoof: '#33261f', egg: '#a9dcea', bird: '#4fb4ee' },
    build: (C) => {
      const bones = quadRig(0.2, 1.02, 0.38, -0.45, [0, 1.16, 0], { neck: { p: [0, 1.32, 0.42], parent: 'body' }, head: { p: [0, 1.8, 0.66], parent: 'neck' }, earL: { p: [-0.11, 1.9, 0.62], parent: 'head' }, earR: { p: [0.11, 1.9, 0.62], parent: 'head' }, swL: { p: [-0.72, 2.35, 0.4], parent: 'head', mo: ['z', 0.12, 1.5] }, swR: { p: [0.72, 2.35, 0.4], parent: 'head', mo: ['z', 0.12, 1.5, 1] }, tail: { p: [0, 1.34, -0.66], parent: 'body' }, robin: { p: [0.62, 2.68, 0.4], parent: 'head', mo: [['py', 0.012, 3], ['y', 0.5, 0.8]] } });
      const beam = [[0.07, 1.93, 0.62], [0.24, 2.1, 0.55], [0.52, 2.26, 0.42], [0.74, 2.52, 0.34], [0.76, 2.86, 0.32]];
      const lantern = (p, l, r, b) => [tube(C.wood, [p, add(p, [0.01, -l * 0.5, 0]), add(p, [0, -l, 0])], 0.009, { b, sides: 5 }), orb(C.lantern, add(p, [0, -l - r * 0.95, 0]), [r, r * 1.15, r], { b, emit: 0.85, sides: 9, c2: C.glow, emit2: 0.5 }), ringOf(5, (a) => blade(C.leafA, add(p, [0, -l + r * 0.2, 0]), add(p, [Math.sin(a) * r * 1.1, -l - r * 0.45, Math.cos(a) * r * 1.1]), r * 0.42, { n: [Math.sin(a), 0.6, Math.cos(a)], b, seg: 5, bow: 0.15 }))];
      return {
        bones, step: 0.063, mat: 'fur',
        prims: [
          // an old stag that carries a living forest in its antlers: leaves, blossom, lantern fruit, and one nest with somebody home
          ell(C.fur, 0, 1.2, 0.3, 0.27, 0.33, 0.33, { b: 'body', c2: C.fur2, gr: [0.9, 0.1] }), ell(C.fur, 0, 1.2, -0.08, 0.23, 0.25, 0.44, { b: 'body', k: 0.16, c2: C.fur2, gr: [0.6, 0] }), ell(C.fur, 0, 1.22, -0.46, 0.225, 0.27, 0.26, { b: 'body', k: 0.14, c2: C.fur2, gr: [0.6, 0] }),
          ell(C.cream, 0, 1.24, -0.74, 0.12, 0.15, 0.1, { paint: 1, soft: 0.03, rough: 0.02 }),
          cap(C.fur, [0, 1.3, 0.4], [0, 1.82, 0.64], 0.235, 0.13, { b: 'neck', k: 0.16, c2: C.fur }), 
          ell(C.fur, 0, 1.89, 0.7, 0.145, 0.14, 0.17, { b: 'head', k: 0.08 }), cap(C.fur, [0, 1.86, 0.78], [0, 1.76, 1.04], 0.108, 0.062, { b: 'head', k: 0.06, c2: C.fur2, gr: [0.3, 1] }), ell(C.cream, 0, 1.75, 1.02, 0.08, 0.045, 0.09, { paint: 1, soft: 0.02 }), ell(C.cream, 0, 1.97, 0.84, 0.03, 0.1, 0.06, { paint: 1, soft: 0.02, rough: 0.01 }),
          both((s) => leaf(C.fur, [s * 0.11, 1.9, 0.62], [s * 0.36, 1.86, 0.5], 0.065, 0.026, [s * 0.3, 0.3, 1], { b: 'ear' + L(s), k: 0.03, c2: C.fur2, gd: [s, 0, 0] })),
          // a mane of moss: long leaves in three rows, a beard, blossom
          ruff([C.leafA, C.leafdark, C.leafB], [0, 1.36, 0.34], [0, 1, 0.3], { n: 26, r0: 0.27, sy: 1.12, len: 0.42, w: 0.09, lay: 0.86, shape: 'leaf', b: 'body', seed: 5, seg: 5, c2: C.leafB }), ruff([C.leafB, C.leafA], [0, 1.52, 0.44], [0, 1, 0.38], { n: 21, r0: 0.215, sy: 1.05, len: 0.36, w: 0.085, lay: 0.84, shape: 'leaf', b: 'neck', seed: 7, seg: 5, c2: C.leafC }), ruff([C.leafC, C.leafB, C.leafA], [0, 1.67, 0.54], [0, 1, 0.45], { n: 17, r0: 0.165, len: 0.28, w: 0.07, lay: 0.82, shape: 'leaf', b: 'neck', seed: 9, seg: 5, c2: C.leafC }),
          [[0.03, 1.42, 0.7, 0.1], [-0.17, 1.52, 0.63, 0.08], [0.2, 1.56, 0.6, 0.075], [0.03, 1.62, 0.71, 0.065], [-0.24, 1.36, 0.52, 0.07], [0.29, 1.38, 0.44, 0.07]].map(([x, y, z, r], i) => flower(i % 2 ? C.petal2 : C.petal, C.center, [x, y, z], r, [x * 4, 0.3, 1], 'neck')),
          // the antlers are branches
          both((s) => [antler(C.wood, s, beam, 0.075, [[0.16, [0.02, 0.34, 0.3], 0.6], [0.42, [0.0, 0.62, -0.12], 0.7], [0.55, [0.34, 0.02, 0.18], 0.6], [0.78, [0.36, 0.26, -0.04], 0.6]], { b: 'head', m: 'stone', c2: C.wood2, sides: 8 }),
            bush([C.leafA, C.leafB, C.leafC], C.leafdark, [s * 0.76, 2.92, 0.32], 0.31, 21, 'head', { seed: 3, lite: 1 }), bush([C.leafB, C.leafA, C.leafC], C.leafdark, [s * 1.0, 2.68, 0.28], 0.25, 15, 'head', { seed: 6, lite: 1 }), bush([C.leafA, C.leafC, C.leafB], C.leafdark, [s * 0.42, 2.84, 0.3], 0.25, 15, 'head', { seed: 9, lite: 1 }), bush([C.leafB, C.leafC], C.leafdark, [s * 0.96, 2.32, 0.52], 0.17, 10, 'head', { seed: 5, lite: 1 }), bush([C.leafC, C.leafB], C.leafdark, [s * 0.14, 2.42, 0.92], 0.11, 8, 'head', { seed: 2, lite: 1 }),
            [[0.62, 3.0, 0.52, 0.09, C.petal], [0.9, 2.98, 0.5, 0.075, C.petal2], [1.1, 2.72, 0.42, 0.07, C.petal], [0.36, 2.9, 0.47, 0.07, C.petal2], [0.5, 3.04, 0.2, 0.08, C.petal], [1.02, 2.36, 0.62, 0.05, C.petal]].map(([x, y, z, r, c]) => flower(c, C.center, [s * x, y, z], r, [s * (x - 0.7) * 1.5, 0.5, 1], 'head')),
            lantern([s * 0.52, 2.24, 0.42], 0.16, 0.055, 'sw' + L(s)), lantern([s * 0.72, 2.44, 0.36], 0.3, 0.045, 'sw' + L(s)), lantern([s * 0.94, 2.26, 0.5], 0.13, 0.05, 'sw' + L(s)),
            // hanging moss
            range(4, (i, t) => tube(C.leafB, [[s * (0.3 + t * 0.4), 2.12 + t * 0.3, 0.5 - t * 0.14], [s * (0.31 + t * 0.4), 2.0 + t * 0.3, 0.5 - t * 0.14], [s * (0.3 + t * 0.4), 1.9 + t * 0.32 - (i % 2) * 0.07, 0.5 - t * 0.14]], [0.03, 0.02, 0.003], { b: 'head', m: 'fur', sides: 6 }))]),
          // the nest, and who lives there
          lathe(C.wood2, [0.6, 2.5, 0.42], [0.6, 2.62, 0.42], [[0.001, 0], [0.09, 0.1], [0.135, 0.7], [0.13, 1], [0.1, 0.85], [0.001, 0.5]], { b: 'head', m: 'fur', c2: C.wood }), [0, 1].map((i) => orb(C.egg, [0.55 + i * 0.1, 2.6, 0.48 - i * 0.13], [0.03, 0.04, 0.03], { b: 'head', m: 'gloss', sides: 9 })),
          orb(C.bird, [0.61, 2.65, 0.42], [0.052, 0.05, 0.062], { b: 'robin', sides: 12 }), orb(C.bird, [0.61, 2.72, 0.455], 0.042, { b: 'robin', sides: 12 }), orb(C.petal2, [0.61, 2.645, 0.455], [0.038, 0.038, 0.035], { b: 'robin', sides: 9 }), gem(C.lantern, [0.61, 2.715, 0.49], [0.61, 2.71, 0.53], 0.014, { b: 'robin', sides: 4 }), both((s) => orb('#1d1420', [0.61 + s * 0.02, 2.73, 0.488], 0.009, { b: 'robin', sides: 6 })), blade(C.bird, [0.61, 2.66, 0.37], [0.61, 2.71, 0.26], 0.025, { b: 'robin', n: [0, 1, 0.3] }),
          // moss and flowers along the back
          ell(C.leafA, 0, 1.5, -0.2, 0.17, 0.12, 0.55, { paint: 1, soft: 0.05, rough: 0.05 }), range(11, (i, t) => { const z = 0.2 - t * 0.78, s = [0, 1, -1][i % 3]; return bush([C.leafA, C.leafB], C.leafdark, [s * 0.09, 1.42 + 0.025 * Math.cos(t * 6.3) - Math.abs(s) * 0.02, z], 0.13, 8, 'body', { seed: i + 2, full: 1, lite: 1 }); }), [[0.06, 0.05], [-0.08, -0.12], [0.07, -0.36], [-0.05, -0.5]].map(([x, z], i) => flower(i % 2 ? C.petal : C.petal2, C.center, [x, 1.49, z], 0.08, [x * 4, 1, 0], 'body')),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.38 : -0.5; return [leg(C.fur, F ? [[sx * 0.16, 1.08, z - 0.02], [sx * 0.175, 0.64, z + 0.02], [sx * 0.17, 0.27, z], [sx * 0.17, 0.1, z + 0.04]] : [[sx * 0.15, 1.12, z], [sx * 0.18, 0.76, z + 0.1], [sx * 0.175, 0.47, z - 0.13], [sx * 0.17, 0.1, z - 0.06]], [F ? 0.16 : 0.2, F ? 0.08 : 0.095, 0.05, 0.055], n, { c2: C.fur2 }), hoof(C.hoof, [sx * 0.17, 0, F ? 0.42 : -0.56], 0.078, n), ruff([C.leafA, C.leafB], [sx * 0.17, 0.3, F ? 0.385 : -0.6], [0, -1, 0.15], { n: 9, r0: 0.035, len: 0.17, w: 0.045, lay: 0.85, shape: 'leaf', b: n, seg: 4 })]; }),
          ruff([C.leafB, C.leafA, C.leafC], [0, 1.36, -0.68], [0, -0.55, -0.8], { n: 9, r0: 0.02, len: 0.3, w: 0.06, lay: 0.82, shape: 'leaf', b: 'tail' }),
        ],
        decals: [eyes('head', [0, 1.9, 0.72], 1.05, 0.08, 0.042, { style: 'ring', iris: '#ffce5a', lid: 0.16, lidC: C.fur, tilt: 0.2 }), nose('head', [0, 1.77, 0.95], 0.25, [0.04, 0.026, 0.018], '#241814')],
      };
    },
  },
  withorn: {
    element: 'nature', stage: 3, evo: { by: 'frustration' }, plan: 'quad', speed: 2.4, habitat: ['forest', 'rock'], awake: 'night',
    colors: { bark: '#6b584a', bark2: '#1f1a1c', bone: '#cfc3a6', branch: '#262022', glow: '#8dff6a', darkin: '#0f1a12', dead: '#a3541f', dead2: '#6b3418', dead3: '#d38a34', fungus: '#d8a05e', fungus2: '#f3e2b8', hoof: '#171315' },
    build: (C) => {
      const bones = quadRig(0.2, 1.02, 0.36, -0.45, [0, 1.14, 0], { neck: { p: [0, 1.34, 0.4], parent: 'body' }, head: { p: [0, 1.62, 0.84], parent: 'neck' }, jaw: { p: [0, 1.52, 0.88], parent: 'head', mo: ['x', 0.06, 1.3] }, tail: { p: [0, 1.28, -0.64], parent: 'body' }, heart: { p: [0, 1.16, 0.02], parent: 'body', mo: ['s', 0.12, 2.2] }, swL: { p: [-0.6, 2.2, 0.6], parent: 'head', mo: ['z', 0.1, 1.1] }, swR: { p: [0.6, 2.2, 0.6], parent: 'head', mo: ['z', 0.1, 1.1, 2] } });
      const beamR = [[0.07, 1.78, 0.8], [0.3, 1.94, 0.66], [0.62, 2.12, 0.6], [0.8, 2.5, 0.66], [0.66, 2.9, 0.78]], beamL = [[0.07, 1.78, 0.8], [0.26, 2.0, 0.68], [0.5, 2.34, 0.56], [0.86, 2.52, 0.5], [1.12, 2.86, 0.56]];
      const A = { b: 'head', m: 'stone', sides: 7 };
      return {
        bones, mat: 'stone',
        prims: [
          // the forest left it: a hollow stag of split bark, bare branches, and a cold green light where the heart should be
          ell(C.bark, 0, 1.25, 0.32, 0.25, 0.36, 0.3, { b: 'body', c2: C.bark2, gr: [0.9, 0.1] }), ell(C.bark, 0, 1.22, -0.06, 0.17, 0.2, 0.42, { b: 'body', k: 0.14, c2: C.bark2, gr: [0.8, 0] }), ell(C.bark, 0, 1.24, -0.46, 0.21, 0.24, 0.24, { b: 'body', k: 0.12, c2: C.bark2, gr: [0.7, 0] }),
          ell(C.darkin, 0, 1.14, -0.06, 0.5, 0.155, 0.27, { sub: 1, k: 0.03, b: 'body' }), ell(C.darkin, 0, 1.14, -0.06, 0.5, 0.165, 0.28, { paint: 1, soft: 0.02, rough: 0.02 }),
          cap(C.bark, [0, 1.34, 0.36], [0, 1.6, 0.74], 0.25, 0.15, { b: 'neck', k: 0.14, c2: C.bark2 }),
          // the heart light, and ribs of root before it
          orb(C.glow, [0, 1.13, -0.02], [0.09, 0.11, 0.13], { b: 'heart', emit: 1.1, sides: 12 }), range(5, (i, t) => tube(C.glow, [[0, 1.12, -0.02], [Math.sin(i * 2.4) * 0.12, 1.12 + Math.cos(i * 2.4) * 0.09, 0.06 - t * 0.2], [Math.sin(i * 2.4) * 0.13, 1.14 + Math.cos(i * 2.4) * 0.17, 0.14 - t * 0.38]], [0.022, 0.014, 0.004], { b: 'body', emit: 0.9, sides: 6 })),
          both((s) => range(6, (i, t) => { const z = 0.21 - t * 0.52, w = 0.225 - 0.045 * t; return tube(C.bone, [[s * 0.06, 1.42, z + 0.02], [s * w * 1.0, 1.32, z], [s * w * 1.12, 1.14, z + 0.02], [s * w * 0.55, 0.92 + t * 0.07, z + 0.07]], [0.022, 0.026, 0.022, 0.006], { b: 'body', c2: C.bark, m: 'stone', sides: 7, seg: 12 }); })),
          // a long skull face, cracked open round the eyes
          ell(C.bone, 0, 1.7, 0.86, 0.13, 0.125, 0.16, { b: 'head', k: 0.05, c2: C.bark, gr: [0.45, 1] }), cap(C.bone, [0, 1.66, 0.95], [0, 1.46, 1.24], 0.095, 0.05, { b: 'head', k: 0.05 }),
          both((s) => [ell(C.bark2, s * 0.115, 1.69, 0.97, 0.05, 0.05, 0.07, { sub: 1, k: 0.02, b: 'head' }), ell('#0c0d0c', s * 0.1, 1.69, 0.96, 0.062, 0.058, 0.08, { paint: 1, soft: 0.012 }), ell('#0c0d0c', s * 0.026, 1.5, 1.28, 0.014, 0.034, 0.03, { paint: 1, soft: 0.006 }), cap(C.bone, [s * 0.13, 1.72, 0.9], [s * 0.09, 1.6, 0.98], 0.028, 0.02, { b: 'head', k: 0.02 }),
            blade(C.bark2, [s * 0.11, 1.75, 0.76], [s * 0.36, 1.66, 0.6], 0.055, { b: 'head', n: [s * 0.3, 0.4, 1], jag: 4, m: 'stone' }), range(4, (i, t) => tube(C.bone, [[s * (0.05 - t * 0.015), 1.53 - t * 0.06, 1.06 + t * 0.12], [s * (0.052 - t * 0.015), 1.47 - t * 0.06, 1.05 + t * 0.12]], [0.012, 0.002], { b: 'head', sides: 5, m: 'gloss' }))]),
          both((s) => orb(C.glow, [s * 0.108, 1.69, 0.972], [0.026, 0.032, 0.03], { b: 'head', emit: 1.6, sides: 9 })),
          cap(C.bark2, [0, 1.55, 0.86], [0, 1.36, 1.1], 0.065, 0.03, { b: 'jaw', k: 0.02 }),
          // bare antlers, no two sides the same, a few last leaves
          antler(C.branch, 1, beamR, 0.07, [[0.2, [0.02, 0.24, 0.36]], [0.4, [0.06, 0.52, -0.14]], [0.55, [0.42, 0.06, 0.12]], [0.68, [0.38, 0.3, -0.1]], [0.82, [-0.22, 0.26, -0.06]]], A), antler(C.branch, -1, beamL, 0.07, [[0.18, [0.0, 0.3, 0.3]], [0.36, [0.34, 0.0, 0.2]], [0.5, [-0.1, 0.56, 0.06]], [0.7, [-0.02, 0.5, 0.1]], [0.8, [0.36, 0.0, -0.06]]], A),
          both((s) => range(6, (i, t) => { const p = curve((s > 0 ? beamR : beamL).map((q) => mir(s, q)), 0.3 + t * 0.62), a = i * 2.1; return tube(C.branch, [p, add(p, [Math.sin(a) * 0.09, 0.05, Math.cos(a) * 0.09]), add(p, [Math.sin(a) * 0.17, 0.02 + (i % 2) * 0.13, Math.cos(a) * 0.12])], [0.018, 0.013, 0.003], { b: 'head', sides: 5, m: 'stone' }); })),
          both((s) => range(4, (i, t) => { const p = curve((s > 0 ? beamR : beamL).map((q) => mir(s, q)), 0.38 + t * 0.55); return blade([C.dead, C.dead3, C.dead2][i % 3], p, add(p, [s * 0.05, -0.17, 0.04]), 0.05, { b: 'sw' + L(s), n: [s * 0.4, 0, 1], cup: 0.3, vein: C.dead2, seg: 7 }); })),
          // a mane of dead leaves
          ruff([C.dead, C.dead2, C.dead3], [0, 1.36, 0.36], [0, 0.45, 0.7], { n: 22, r0: 0.25, len: 0.46, w: 0.085, lay: 0.74, shape: 'leaf', b: 'body', jit: 0.4, cup: 0.35, jag: 4, jagD: 0.2 }), ruff([C.dead2, C.dead, C.dead2, C.dead3], [0, 1.46, 0.54], [0, 0.45, 0.7], { n: 19, r0: 0.18, len: 0.4, w: 0.075, lay: 0.72, shape: 'leaf', b: 'neck', jit: 0.4, seed: 11, cup: 0.35, jag: 4, jagD: 0.2 }), 
          // bark that has split into plates, and thorns of dead wood down the spine
          both((s) => [[0.17, 1.42, 0.3, 0.26, 0.34], [0.2, 1.24, 0.34, 0.24, 0.3], [0.15, 1.38, -0.4, 0.22, 0.32], [0.17, 1.22, -0.46, 0.24, 0.3], [0.15, 1.04, -0.52, 0.2, 0.26], [0.17, 1.06, 0.36, 0.2, 0.26]].map(([x, y, z, dx, l], i) => blade(i % 2 ? C.bark : C.branch, [s * x * 0.86, y + 0.06, z + 0.06], [s * (x + dx * 0.2), y - l * 0.72, z - l * 0.42], 0.085, { shape: 'leaf', n: [s, 0.25, 0], c2: i % 2 ? C.branch : C.bark, b: 'body', jag: 5, jagD: 0.3, th: 0.022, cup: -0.25, m: 'stone', seg: 15 }))), range(8, (i, t) => gem(C.branch, [0, 1.42 + 0.06 * Math.cos(t * 5), 0.24 - t * 0.82], [0.03 * (i % 2 ? 1 : -1), 1.6 + 0.05 * Math.cos(t * 5) - t * 0.06, 0.13 - t * 0.84], 0.032, { sides: 5, tip: 0.1, b: 'body', m: 'stone', c2: C.bone })),
          // shelf fungus, and cracks that let the light out
          [[1, 0.17, 1.42, 0.16, 0.1], [1, 0.2, 1.33, 0.27, 0.075], [-1, 0.17, 1.4, -0.42, 0.1], [-1, 0.19, 1.29, -0.5, 0.075], [1, 0.16, 1.38, -0.46, 0.085]].map(([s, x, y, z, r]) => [orb(C.fungus, [s * x, y, z], [r * 1.3, r * 0.42, r * 1.3], { b: 'body', c2: C.dead3, sides: 12 }), orb(C.fungus2, [s * x, y - r * 0.2, z], [r * 1.15, r * 0.3, r * 1.15], { b: 'body', sides: 10 })]),
          both((s) => [tube(C.glow, [[s * 0.2, 1.4, -0.36], [s * 0.225, 1.28, -0.4], [s * 0.21, 1.16, -0.37], [s * 0.22, 1.04, -0.42]], [0.004, 0.014, 0.01, 0.002], { b: 'body', emit: 0.9, sides: 5 }), tube(C.glow, [[s * 0.18, 1.34, -0.5], [s * 0.2, 1.2, -0.48], [s * 0.2, 1.08, -0.53]], [0.003, 0.013, 0.002], { b: 'body', emit: 0.9, sides: 5 })]),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.36 : -0.48, P = F ? [[sx * 0.22, 1.12, z + 0.04], [sx * 0.23, 0.7, z - 0.1], [sx * 0.21, 0.29, z + 0.01], [sx * 0.21, 0.07, z + 0.04]] : [[sx * 0.2, 1.1, z + 0.04], [sx * 0.21, 0.68, z + 0.12], [sx * 0.19, 0.38, z - 0.1], [sx * 0.19, 0.07, z - 0.02]]; return [beastLeg(C.bark, n, sx, F, { at: [F ? 0.21 : 0.19, z], h: F ? 1.22 : 1.24, r: F ? 0.112 : 0.108, c2: C.bark2 }), ringOf(5, (a) => tube(C.bark2, [add(P[3], [0, 0.1, 0]), add(P[3], [Math.sin(a) * 0.08, -0.01, Math.cos(a) * 0.08]), [P[3][0] + Math.sin(a) * 0.17, 0.008, P[3][2] + Math.cos(a) * 0.17]], [0.04, 0.03, 0.004], { b: n, m: 'stone', sides: 6 })), tube(C.bark2, [add(P[0], [sx * 0.08, -0.1, 0.04]), lerp3(P[0], P[1], 0.75), add(P[1], [-sx * 0.03, -0.1, 0.06]), add(P[2], [sx * 0.03, 0, 0.03])], [0.02, 0.05, 0.04, 0.02], { b: n, m: 'stone', sides: 6 })]; }),
          range(5, (i, t) => tube(C.bark2, [[0, 1.32, -0.62], [(t - 0.5) * 0.12, 1.24, -0.78], [(t - 0.5) * 0.22, 1.02 - (i % 2) * 0.1, -0.84], [(t - 0.5) * 0.24, 0.78 - (i % 2) * 0.12, -0.78]], [0.035, 0.024, 0.014, 0.003], { b: 'tail', m: 'stone', sides: 6 })),
        ],
        decals: [],
      };
    },
  },
  budcub: {
    element: 'nature', stage: 1, next: 'peonarch', plan: 'quad', speed: 2, habitat: ['meadow', 'grass', 'plot'], awake: 'day',
    colors: { fur: '#f6cf8e', fur2: '#dd9a58', cream: '#fff4dc', petal: '#ff7fae', petal2: '#ffd3e2', deep: '#d83f7c', sepal: '#4f9a48', sepal2: '#93cf5e', pad: '#c9744e', gold: '#ffcf4a' },
    build: (C) => {
      const bones = quadRig(0.12, 0.24, 0.12, -0.14, [0, 0.3, 0], { head: { p: [0, 0.44, 0.12], parent: 'body' }, bud: { p: [0, 0.48, 0.04], parent: 'head', mo: ['s', 0.015, 2] }, tail: { p: [0, 0.32, -0.24], parent: 'body' }, tail2: { p: [0, 0.46, -0.4], parent: 'tail' } });
      // a petal of the bud: it leaves the neck at angle a, swells, and closes over the head
      const cup = (c, c2, a, R, h, w, open, o = {}) => { const d = [Math.sin(a), Math.cos(a)]; return web(c, [-1, -0.5, 0, 0.5, 1].map((k) => range(7, (i, t) => { const e = a + k * w * Math.pow(Math.sin(Math.PI * (0.14 + 0.855 * Math.pow(t, 1.15))), 0.75), r = R * (0.5 + 0.62 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) - (1 - open) * 0.62 * t * t); return [Math.sin(e) * r, 0.36 + h * t, 0.1 + Math.cos(e) * r * 0.92 - 0.05 * t]; })), { c2, g: [0.2, 1], round: 1, sag: 0, th: 0.02, b: 'bud', seg: 9, sub: 2, m: o.m, ...o }); };
      return {
        bones, mat: 'fur',
        prims: [
          // a lion cub that looks out of a peony bud; one day the mane will open
          ell(C.fur, 0, 0.28, -0.05, 0.15, 0.14, 0.2, { b: 'body', c2: C.fur2, gr: [0.6, 1.2] }), ell(C.cream, 0, 0.2, 0.02, 0.11, 0.08, 0.18, { paint: 1, soft: 0.03, rough: 0.01 }),
          ell(C.fur, 0, 0.56, 0.17, 0.225, 0.195, 0.2, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.12, 0.5, 0.235, 0.1, 0.09, 0.1, { b: 'head', k: 0.06 })), both((s) => ell(C.cream, s * 0.035, 0.5, 0.365, 0.045, 0.036, 0.035, { b: 'head', k: 0.03 })), ell(C.cream, 0, 0.45, 0.33, 0.05, 0.035, 0.05, { b: 'head', k: 0.03 }),
          both((s) => [ell(C.fur, s * 0.175, 0.735, 0.19, 0.075, 0.075, 0.045, { b: 'head', k: 0.03 }), ell(C.petal2, s * 0.177, 0.735, 0.235, 0.045, 0.047, 0.03, { paint: 1, soft: 0.01 })]),
          both((s) => ell(C.fur2, s * 0.07, 0.735, 0.31, 0.016, 0.04, 0.05, { paint: 1, soft: 0.01 })), ell(C.fur2, 0, 0.75, 0.28, 0.016, 0.05, 0.08, { paint: 1, soft: 0.01 }),
          // the bud, open just wide enough for a face
          [1.25, 2.05, 2.75, 3.53, 4.23, 5.03].map((a, i) => cup(i % 2 ? C.petal : C.deep, C.petal2, a, i % 2 ? 0.29 : 0.31, 0.58 - 0.13 * Math.abs(Math.sin(a)), 0.62, 0.42)), cup(C.deep, C.petal, 3.14, 0.27, 0.68, 0.6, 0.2),
          [1.35, 2.25, 3.14, 4.03, 4.93].map((a) => cup(C.sepal, C.sepal2, a, 0.315, 0.27, 0.42, 1.1)), [0.45, -0.45].map((a) => cup(C.sepal, C.sepal2, a, 0.33, 0.13, 0.34, 1.1)),
          ruff([C.sepal, C.sepal2], [0, 0.4, 0.1], [0, 1, 0.15], { n: 9, r0: 0.1, len: 0.18, w: 0.06, lay: 0.45, shape: 'leaf', b: 'body' }),
          legs4((n, sx, sz) => [cap(C.fur, [sx * 0.1, 0.24, sz * 0.13], [sx * 0.115, 0.07, sz * 0.13 + 0.01], 0.066, 0.055, { b: n, k: 0.05 }), paw(C.cream, [sx * 0.115, 0, sz * 0.13 + 0.01], 0.07, n)]),
          tube(C.fur, [[0, 0.32, -0.23], [0, 0.34, -0.35], [0, 0.46, -0.43], [0, 0.58, -0.42]], [0.034, 0.03, 0.026, 0.02], { b: ['tail', 'tail', 'tail2'], m: 'fur' }), ringOf(5, (a, i) => blade(i % 2 ? C.sepal2 : C.sepal, [0, 0.56, -0.42], [Math.sin(a) * 0.1, 0.72, -0.42 + Math.cos(a) * 0.1], 0.045, { n: [Math.sin(a), 0, Math.cos(a)], b: 'tail2', bow: 0.2, curl: -0.12 })), blade(C.petal, [0, 0.56, -0.42], [0, 0.75, -0.41], 0.045, { b: 'tail2', c2: C.petal2, th: 0.03 }),
        ],
        decals: [eyes('head', [0, 0.56, 0.17], 0.5, 0.03, 0.062, { style: 'jewel', iris: '#c8601e', iris2: '#ffd56a', wide: 0.84 }), nose('head', [0, 0.52, 0.32], 0.12, [0.024, 0.016, 0.014], '#d8527c'), wMouth('head', [0, 0.5, 0.3], -0.12, 0.024, 0.006), cheeks('head', [0, 0.52, 0.17], 0.95, -0.12, [0.034, 0.02, 0.01], '#ff8f8f')],
      };
    },
  },
  peonarch: {
    element: 'nature', stage: 2, evo: { by: 'grow' }, plan: 'quad', speed: 3, habitat: ['meadow', 'grass'], awake: 'day',
    colors: { fur: '#f2c078', fur2: '#b86a3a', cream: '#fff0d2', petal: '#ff86b2', petal2: '#ffc6dc', deep: '#c22f6e', deep2: '#8e1c56', gold: '#ffc93c', gold2: '#fff1a8', leafA: '#3f8f4a', leafB: '#8ccc58', claw: '#5a2c3c', dark: '#5a2a30' },
    build: (C) => {
      const bones = quadRig(0.24, 0.86, 0.42, -0.5, [0, 1.0, 0], { neck: { p: [0, 1.2, 0.44], parent: 'body' }, head: { p: [0, 1.4, 0.72], parent: 'neck' }, mane: { p: [0, 1.36, 0.6], parent: 'neck', mo: ['s', 0.012, 1.6] }, crown: { p: [0, 1.68, 0.72], parent: 'head' }, tail: { p: [0, 1.12, -0.72], parent: 'body' }, tail2: { p: [0, 0.92, -1.08], parent: 'tail' }, tail3: { p: [0, 1.06, -1.42], parent: 'tail2' } });
      const row = (cols, c2, z, r0, len, w, lay, n, seed, o = {}) => ruff(cols, [0, 1.36, z], [0, 0.12, 1], { n, r0, len, w, lay, shape: 'petal', c2, g: [0.15, 0.95], b: 'mane', seed, cup: 0.28, bow: 0.1, jit: 0.1, seg: 7, th: 0.012, sy: 1.02, ...o });
      return {
        bones, mat: 'fur',
        prims: [
          // the peony has opened: a lion king whose mane is a hundred petals, with stamens of gold for a crown
          ell(C.fur, 0, 1.06, 0.3, 0.29, 0.34, 0.36, { b: 'body', c2: C.fur2, gr: [0.75, 0] }), ell(C.fur, 0, 1.03, -0.12, 0.235, 0.26, 0.48, { b: 'body', k: 0.16, c2: C.fur2, gr: [0.6, 0] }), both((s) => ell(C.fur, s * 0.1, 1.04, -0.52, 0.17, 0.27, 0.25, { b: 'body', k: 0.12, c2: C.fur2, gr: [0.6, 0] })),
          cap(C.fur, [0, 1.18, 0.4], [0, 1.38, 0.66], 0.25, 0.2, { b: 'neck', k: 0.14 }),
          // a broad, calm face
          ell(C.fur, 0, 1.44, 0.82, 0.2, 0.2, 0.19, { b: 'head', k: 0.08 }), cap(C.fur, [0, 1.46, 0.92], [0, 1.38, 1.08], 0.09, 0.075, { b: 'head', k: 0.06 }), both((s) => [ell(C.cream, s * 0.052, 1.325, 1.06, 0.075, 0.062, 0.075, { b: 'head', k: 0.03 }), ell(C.fur, s * 0.13, 1.37, 0.88, 0.09, 0.1, 0.1, { b: 'head', k: 0.06 }), ell(C.fur2, s * 0.1, 1.53, 0.955, 0.07, 0.03, 0.05, { b: 'head', k: 0.03, rot: [0, 0, s * 0.3] })]), ell(C.cream, 0, 1.25, 1.0, 0.07, 0.055, 0.08, { b: 'head', k: 0.03 }),
          ell(C.deep, 0, 1.62, 0.95, 0.03, 0.09, 0.08, { paint: 1, soft: 0.015 }), both((s) => ell(C.deep, s * 0.1, 1.61, 0.93, 0.025, 0.06, 0.08, { paint: 1, soft: 0.012, rot: [0, 0, -s * 0.35] })),
          both((s) => [ell(C.fur, s * 0.19, 1.64, 0.78, 0.075, 0.085, 0.045, { b: 'head', k: 0.03 }), ell(C.dark, s * 0.192, 1.64, 0.825, 0.045, 0.055, 0.03, { paint: 1, soft: 0.012 })]),
          // the mane: seven rows, from dark heart to pale edge
          row([C.deep, C.deep2], C.deep, 0.78, 0.19, 0.2, 0.11, -0.1, 16, 2), row([C.deep, C.petal], C.petal, 0.73, 0.2, 0.31, 0.135, 0.02, 17, 3), row([C.petal, C.deep], C.petal2, 0.67, 0.2, 0.42, 0.16, 0.12, 17, 4), row([C.petal], C.petal2, 0.6, 0.2, 0.52, 0.18, 0.26, 17, 5), row([C.petal, C.deep], C.petal2, 0.51, 0.2, 0.58, 0.19, 0.44, 16, 6), row([C.petal], C.petal2, 0.42, 0.2, 0.62, 0.19, 0.62, 15, 7),
          ruff([C.leafA, C.leafB], [0, 1.32, 0.36], [0, 0.12, 1], { n: 13, r0: 0.2, len: 0.6, w: 0.15, lay: 0.66, shape: 'leaf', b: 'mane', vein: C.leafB, seg: 8 }), ruff([C.leafB, C.leafA], [0, 1.3, 0.3], [0, 0.12, 1], { n: 12, r0: 0.2, len: 0.4, w: 0.13, lay: 0.6, shape: 'leaf', b: 'mane', seg: 6, seed: 5 }),
          // stamens
          range(11, (i, t) => { const a = (t - 0.5) * 2.5, r = 0.3 - 0.06 * Math.abs(Math.sin(a)), z = 0.84 - (i % 2) * 0.06, b = [Math.sin(a) * 0.13, 1.6, z], e = [Math.sin(a) * r, 1.6 + Math.cos(a) * r + (i % 2) * 0.04, z + 0.05]; return [tube(C.gold2, [b, add(lerp3(b, e, 0.5), [0, 0.02, 0.03]), e], [0.012, 0.01, 0.008], { b: 'crown', sides: 6 }), orb(C.gold, e, [0.026, 0.034, 0.026], { b: 'crown', emit: 0.45, m: 'gloss', sides: 9 })]; }),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.42 : -0.54; return [beastLeg(C.fur, n, sx, F, { at: [0.22, z], h: F ? 1.0 : 1.08, r: F ? 0.14 : 0.135 }), paw(C.cream, [sx * 0.215, 0, F ? 0.47 : -0.53], 0.12, n, { claw: C.claw, m: 'fur' }), ruff([C.leafA, C.leafB], [sx * (F ? 0.21 : 0.22), F ? 0.24 : 0.27, F ? 0.44 : -0.6], [0, -1, 0.1], { n: 8, r0: 0.065, len: 0.15, w: 0.05, lay: 0.75, shape: 'leaf', b: n, seg: 5 })]; }),
          tube(C.fur, [[0, 1.12, -0.7], [0, 0.98, -0.95], [0, 0.88, -1.15], [0, 0.98, -1.36], [0, 1.1, -1.44]], [0.055, 0.045, 0.038, 0.034, 0.03], { b: ['tail', 'tail2', 'tail3'], m: 'fur', seg: 20 }),
          ruff([C.leafA, C.leafB], [0, 1.08, -1.43], [0, -1, 0.45], { n: 8, r0: 0.02, len: 0.32, w: 0.085, lay: 0.8, shape: 'leaf', b: 'tail3', vein: C.leafB }), ruff([C.petal, C.deep], [0, 1.12, -1.45], [0, -1, 0.45], { n: 6, r0: 0.01, len: 0.28, w: 0.08, lay: 0.92, shape: 'petal', c2: C.petal2, b: 'tail3' }),
          range(5, (i, t) => { const z = 0.05 - t * 0.6; return blade(i % 2 ? C.leafB : C.leafA, [0, 1.27, z + 0.08], [0, 1.36, z - 0.18], 0.09, { n: [0, 1, 0.4], b: 'body', vein: C.leafB, cup: -0.5 }); }),
        ],
        decals: [eyes('head', [0, 1.45, 0.84], 0.62, 0.12, 0.04, { style: 'beast', iris: '#e0407c', lid: 0.36, lidC: C.fur2, tilt: 0.28 }), nose('head', [0, 1.4, 1.02], 0.12, [0.048, 0.032, 0.024], '#7a2c48')],
      };
    },
  },
  mantiflora: {
    element: 'nature', stage: 1, single: true, plan: 'quad', speed: 2.6, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { white: '#fff2f4', pink: '#ffa8cc', deep: '#d8488c', lip: '#8a2a78', green: '#9ccf6a', gold: '#ffcf5a', dark: '#4a2140', eyeC: '#7a3aa0' },
    build: (C) => {
      const bones = { body: { p: [0, 0.98, 0] }, thorax: { p: [0, 1.05, 0.08], parent: 'body', mo: ['x', 0.04, 1.2] }, head: { p: [0, 1.74, 0.34], parent: 'thorax' }, antL: { p: [-0.05, 1.9, 0.38], parent: 'head' }, antR: { p: [0.05, 1.9, 0.38], parent: 'head' }, abd: { p: [0, 0.96, -0.12], parent: 'body', mo: ['x', 0.05, 1.4] }, abd2: { p: [0, 1.02, -0.55], parent: 'abd', mo: ['x', 0.06, 1.4, 1] }, veilL: { p: [-0.08, 1.3, 0.02], parent: 'thorax', mo: ['z', 0.05, 1.1] }, veilR: { p: [0.08, 1.3, 0.02], parent: 'thorax', mo: ['z', 0.05, 1.1, 2.6] },
        clawL: { p: [-0.12, 1.5, 0.24], parent: 'thorax', mo: [['x', 0.06, 1.7], ['z', 0.04, 1.1]] }, clawR: { p: [0.12, 1.5, 0.24], parent: 'thorax', mo: [['x', 0.06, 1.7, 1.4], ['z', 0.04, 1.1, 1]] }, legFL: { p: [-0.1, 0.98, 0.08], parent: 'body' }, legFR: { p: [0.1, 0.98, 0.08], parent: 'body' }, legBL: { p: [-0.1, 0.96, -0.1], parent: 'body' }, legBR: { p: [0.1, 0.96, -0.1], parent: 'body' } };
      const petal = (a, b, w, o) => blade(C.white, a, b, w, { shape: 'petal', c2: C.pink, g: [0.25, 0.95], vein: C.deep, th: 0.014, seg: 10, ...o });
      return {
        bones, mat: 'wet',
        prims: [
          // an orchid that stands up and dances: a mantis with petals for thighs and folded wings like a gown
          cap(C.white, [0, 0.98, 0.02], [0, 1.28, 0.12], 0.088, 0.062, { b: 'thorax', k: 0.05, c2: C.pink }), cap(C.white, [0, 1.28, 0.12], [0, 1.62, 0.28], 0.058, 0.07, { b: 'thorax', k: 0.04 }), ell(C.white, 0, 1.52, 0.22, 0.105, 0.13, 0.075, { b: 'thorax', k: 0.05, rot: [0.42, 0, 0], c2: C.pink, gr: [0.5, 1] }), cap(C.white, [0, 1.62, 0.28], [0, 1.74, 0.34], 0.04, 0.04, { b: 'thorax', k: 0.03 }),
          // the head: a heart-shaped triangle with great eyes at its corners
          ell(C.white, 0, 1.82, 0.4, 0.125, 0.085, 0.085, { b: 'head', k: 0.03 }), cap(C.white, [0, 1.8, 0.42], [0, 1.69, 0.49], 0.075, 0.03, { b: 'head', k: 0.04, c2: C.pink }), both((s) => ell(C.white, s * 0.125, 1.865, 0.39, 0.07, 0.09, 0.075, { b: 'head', k: 0.04, rot: [0, 0, -s * 0.5] })), ell(C.deep, 0, 1.87, 0.47, 0.018, 0.045, 0.04, { paint: 1, soft: 0.01 }), both((s) => ell(C.deep, s * 0.022, 1.68, 0.5, 0.02, 0.02, 0.03, { paint: 1, soft: 0.008 })),
          both((s) => [tube(C.deep, [[s * 0.045, 1.89, 0.42], [s * 0.12, 2.08, 0.46], [s * 0.28, 2.22, 0.36], [s * 0.42, 2.2, 0.2]], [0.014, 0.012, 0.01, 0.005], { b: 'ant' + L(s), sides: 6 }), range(6, (i, t) => { const p = curve([[s * 0.045, 1.89, 0.42], [s * 0.12, 2.08, 0.46], [s * 0.28, 2.22, 0.36], [s * 0.42, 2.2, 0.2]], 0.35 + t * 0.62); return blade(C.pink, p, add(p, [s * 0.05, 0.075 - t * 0.02, 0]), 0.018, { b: 'ant' + L(s), n: [0, 0.2, 1], seg: 5 }); })]),
          // the flower behind her head: three sepals, like a collar
          petal([0, 1.58, 0.17], [0, 2.2, 0.0], 0.15, { b: 'thorax', n: [0, 0.2, 1], curl: 0.12 }), both((s) => petal([s * 0.04, 1.55, 0.17], [s * 0.5, 1.86, 0.04], 0.14, { b: 'thorax', n: [s * 0.1, 0.2, 1], curl: 0.14 })),
          // arms folded like a dancer: petal-broad, set with thorns, hooked blades at the end
          xf(both((s) => { const b = 'claw' + L(s), S = [s * 0.09, 1.5, 0.27], E = [s * 0.33, 1.16, 0.44], W = [s * 0.2, 1.52, 0.66], T = [s * 0.12, 1.2, 0.68]; return [tube(C.white, [S, [s * 0.26, 1.36, 0.36], E], [0.04, 0.05, 0.034], { b, m: 'wet' }), blade(C.pink, S, add(E, [s * 0.03, -0.03, 0]), 0.1, { shape: 'petal', n: [s, 0.2, 0.9], c2: C.deep, b, sweep: 0.05, vein: C.white }),
            tube(C.white, [E, lerp3(E, W, 0.4), W], [0.036, 0.058, 0.03], { b, m: 'wet', c2: C.pink }), blade(C.white, E, W, 0.095, { shape: 'petal', n: [s * 0.9, 0, 0.7], c2: C.deep, b, g: [0.3, 1] }), range(6, (i, t) => { const p = lerp3(E, W, 0.18 + t * 0.7), l = i % 2 ? 0.75 : 1.25; return tube(C.lip, [p, add(p, [-s * 0.045 * l, -0.02, 0.09 * l])], [0.018, 0.001], { b, sides: 5, m: 'gloss' }); }), orb(C.white, E, 0.045, { b, sides: 10 }),
            tube(C.lip, [W, [s * 0.19, 1.6, 0.8], [s * 0.13, 1.4, 0.92], [s * 0.08, 1.04, 0.86]], [0.04, 0.046, 0.034, 0.002], { b, m: 'horn', c2: C.dark, sides: 9, seg: 18 }), blade(C.deep, [s * 0.19, 1.6, 0.8], [s * 0.1, 1.1, 0.88], 0.075, { shape: 'sword', n: [1, 0, 0.1], b, bow: 0, sweep: -s * 0.12, jag: 6, jagD: 0.4, c2: C.lip, seg: 18, th: 0.016, m: 'gloss' })]; }), 1.3, [0, 1.5, 0.27], [0, 1.5, 0.25]),
          // legs: four petals and four thin shins, on tiptoe
          // four stout legs: thigh up and out to a real knee, shin down to a hooked foot, sepals over the thigh
          legs4((n, sx, sz) => { const F = sz > 0, H = [sx * 0.06, 0.98, sz * 0.07], K = [sx * 0.42, 1.09, F ? 0.33 : -0.4], A = [sx * 0.53, 0.24, F ? 0.43 : -0.53], T = [sx * 0.6, 0.02, F ? 0.55 : -0.44], M = lerp3(H, K, 0.5); return [tube(C.white, [H, add(M, [0, 0.035, 0]), K], [0.062, 0.076, 0.05], { b: n, m: 'wet', c2: C.pink, g: [0.4, 1.1], sides: 10 }), petal(add(H, [0, 0.04, 0]), add(K, [sx * 0.05, 0.05, sz * 0.04]), 0.15, { b: n, n: [sx * 0.2, 1, sz * 0.3], bow: 0.16, cup: -0.35 }), orb(C.pink, K, [0.062, 0.058, 0.062], { b: n, sides: 11, m: 'gloss' }), tube(C.pink, [add(K, [sx * 0.01, -0.02, 0]), lerp3(K, A, 0.3), lerp3(K, A, 0.72), A], [0.046, 0.062, 0.043, 0.034], { b: n, c2: C.deep, m: 'gloss', sides: 9 }), orb(C.deep, A, 0.041, { b: n, sides: 9, m: 'gloss' }), tube(C.deep, [A, add(lerp3(A, T, 0.6), [0, -0.02, 0]), T], [0.034, 0.03, 0.02], { b: n, m: 'gloss', sides: 7 }), blade(C.white, add(K, [sx * 0.03, 0.0, 0]), add(lerp3(K, A, 0.6), [sx * 0.11, 0, 0]), 0.075, { shape: 'petal', b: n, n: [sx, 0.1, 0.2], c2: C.pink, bow: 0.12 }), [-0.5, 0.5].map((q) => tube(C.deep, [T, add(T, [sx * 0.04 + q * 0.05, 0.02, sz * 0.05]), add(T, [sx * 0.07 + q * 0.09, -0.012, sz * 0.09])], [0.02, 0.015, 0.002], { b: n, m: 'gloss', sides: 6 })), range(3, (i, t) => tube(C.deep, [lerp3(K, A, 0.35 + t * 0.4), add(lerp3(K, A, 0.4 + t * 0.4), [-sx * 0.075, -0.015, 0])], [0.014, 0.002], { b: n, m: 'gloss', sides: 5, seg: 4 }))]; }),
          // the abdomen curls up like an opening bud
          range(6, (i, t) => { const P = [[0, 0.98, -0.08], [0, 0.93, -0.32], [0, 0.98, -0.58], [0, 1.2, -0.74]], p = curve(P, t * 0.94), r = [0.09, 0.115, 0.125, 0.115, 0.09, 0.05][i]; return orb(i % 2 ? C.white : C.pink, p, [r, r * 0.95, 0.095], { b: t < 0.5 ? 'abd' : 'abd2', rot: [-t * 1.3, 0, 0], sides: 14, m: 'wet' }); }),
          range(5, (i, t) => both((s) => { const p = curve([[0, 0.98, -0.08], [0, 0.93, -0.32], [0, 0.98, -0.58], [0, 1.2, -0.74]], 0.12 + t * 0.8); return petal(add(p, [s * 0.05, 0.02, 0]), add(p, [s * (0.27 - t * 0.09), 0.1 + t * 0.12, -0.12 - t * 0.04]), 0.085, { b: t < 0.5 ? 'abd' : 'abd2', n: [0, 1, 0.3], seg: 6, vein: undefined }); })), ruff([C.pink, C.white], [0, 1.22, -0.75], [0, -0.95, 0.4], { n: 6, r0: 0.02, len: 0.2, w: 0.06, lay: 0.85, shape: 'petal', c2: C.deep, b: 'abd2' }),
          // the wings: a gown in two layers, open at the back
          both((s) => [0, 1, 2].map((k) => blade(k === 1 ? C.pink : C.white, [s * 0.05, 1.38 - k * 0.04, 0.04], [s * (0.12 + k * 0.2), 0.9 + k * 0.1, -0.72 + k * 0.13], 0.17 - k * 0.02, { shape: 'petal', n: [s * 0.7, 0.8, 0.1], c2: k === 1 ? C.deep : C.pink, g: [0.35, 1], vein: C.pink, b: 'veil' + L(s), curl: 0.2, bow: 0.12, cup: 0.35, wave: 0.03, seg: 14 }))),
        ],
        decals: [eyes('head', [0, 1.86, 0.4], 1.05, 0.04, 0.07, { style: 'gloss', c: C.lip, iris: '#ff9ade', wide: 0.72, slant: -0.45 })],
      };
    },
  },
  annuroboros: {
    element: 'nature', stage: 1, single: true, legend: true, plan: 'float', hover: 0.12, speed: 1.2, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { bark: '#6e5138', bark2: '#a98459', moss: '#6fa03f', dark: '#2f2a22', spring: '#86b85a', summer: '#3f7d3a', autumn: '#9a4f2a', winter: '#cfd6da', pink: '#ffb3d1', pink2: '#fff0f6', gold: '#f2bf4a', gold2: '#fff0a8', leafA: '#2f8a3c', leafB: '#62b440', leafC: '#a7dc58', leafD: '#1d5a34', red: '#d8402a', orange: '#f28a2c', yellow: '#ffc846', rust: '#8a2f22', snow: '#fbfdff', ice: '#a9dcf5', berry: '#e02c3c', eye: '#ffd45c', horn: '#d9c193', horn2: '#fff3d2', fang: '#f6ecd4' },
    build: (C) => {
      const R = 1.86, cy = 2.42, TAU = Math.PI * 2;
      // the ring: a is the hour on the dial, 0 at the top behind the head, running round until the tail lies in the mouth
      const P = (a) => { const u = Math.max(0, (a - 4.9) / 1.6), q = Math.max(0, 1 - Math.max(0, a) / 0.6) ** 2; return [Math.sin(a) * R * (1 - 0.02 * u), cy + Math.cos(a) * R - 0.1 * u * u + 0.36 * q, -0.24 + 0.36 * q + 0.98 * u * u * (3 - 2 * Math.min(1, u))]; }, Rr = (a) => (a < 2.6 ? 0.37 + 0.05 * Math.sin(a * 1.2) : 0.42 - 0.1 * ((a - 2.6) / 2.2)) * (a > 4.6 ? 1 - 0.62 * Math.min(1, (a - 4.6) / 1.7) : 1);
      const O = (a) => [Math.sin(a), Math.cos(a), 0], on = (a, f, k = 1) => { const n = add(O(a).map((v) => v * Math.cos(f)), [0, 0, 1], Math.sin(f)); return [add(P(a), n, Rr(a) * k), n]; };
      const bones = { body: { p: [0, cy, 0] }, head: { p: [0, cy + R + 0.02, 0.1], parent: 'body' }, spr: { p: [1.5, 3.4, 0], parent: 'body', mo: ['s', 0.012, 1.3] }, sum: { p: [1.6, 1.4, 0], parent: 'body', mo: ['s', 0.012, 1.3, 1] }, aut: { p: [-1.4, 1.2, 0], parent: 'body', mo: ['s', 0.012, 1.3, 2] }, win: { p: [-1.6, 3.2, 0], parent: 'body', mo: ['s', 0.01, 1.3, 3] }, beard: { p: [0, 3.95, 0.55], parent: 'head', mo: ['x', 0.05, 1.1] }, beamL: { p: [-0.2, 4.6, 0.1], parent: 'head', mo: ['z', 0.012, 1] }, beamR: { p: [0.2, 4.6, 0.1], parent: 'head', mo: ['z', 0.012, 1, 2] } };
      const bn = (a) => (a < 0.5 ? 'body' : a < 1.7 ? 'spr' : a < 3.14 ? 'sum' : a < 4.65 ? 'aut' : a < 6.0 ? 'win' : 'body'), Q = rnd(11), A0 = 0, A1 = TAU + 0.2;
      const pal = ['bark2', 'spring', 'spring', 'summer', 'summer', 'bark', 'autumn', 'autumn', 'bark', 'winter', 'winter', 'bark2'].map((k) => C[k]);
      const strand = (k, n, r, off, tw, o) => tube(C.bark, range(n, (i, t) => { const a = A0 + (A1 - A0) * t, w = k + a * tw, c = add(O(a).map((v) => v * Math.cos(w)), [0, 0, 1], Math.sin(w)); return add(P(a), c, Rr(a) * off); }), (t) => Rr(A0 + (A1 - A0) * t) * r, { b: 'body', pal, m: 'horn', seg: n * 1.2, sides: 9, ...o });
      const leafAt = (cols, a, f, l, w, i, b, lean = 0) => { const [p, n] = on(a, f, 0.86), T = [Math.cos(a), -Math.sin(a), 0]; return leafLite(cols[i % cols.length], p, add(add(p, n, l * 0.75), T, l * (0.6 + lean)), w, { n: unit(add(n, T, -0.7)), b }); };
      const patch = (n, a0, a1, f) => range(n, (i, t) => f(a0 + (a1 - a0) * t, (i * 2.4) % 2.9 - 1.45, i));
      // a bough of the crown: a beam with side twigs; hang(p, i, d) dresses every tip
      const bough = (s, B, r, tw, cols, hang) => { const Q0 = B.map((p) => mir(s, p)), tips = tw.map(([t, d]) => add(curve(Q0, t), mir(s, d))); return [tube(cols[0], Q0, [r, r * 0.8, r * 0.55, r * 0.16], { b: 'beam' + L(s), m: 'horn', c2: cols[1], sides: 9, seg: 18 }), tw.map(([t, d], i) => { const p = curve(Q0, t); return tube(cols[0], [p, add(lerp3(p, tips[i], 0.55), [0, -0.035, 0]), tips[i]], [r * (0.75 - t * 0.45), r * (0.55 - t * 0.35), 0.008], { b: 'beam' + L(s), m: 'horn', c2: cols[1], sides: 7 }); }), [Q0[3], ...tips].map((p, i) => hang(p, i, 'beam' + L(s)))]; };
      const B1 = [[0.2, 4.72, 0.1], [0.36, 5.04, 0.0], [0.33, 5.4, -0.06], [0.48, 5.8, -0.1]], B2 = [[0.32, 4.64, 0.02], [0.7, 4.8, -0.06], [0.98, 5.08, -0.1], [1.34, 5.3, -0.08]], W1 = [[0.35, [0.26, 0.24, 0.1]], [0.6, [-0.2, 0.3, 0.1]], [0.78, [0.22, 0.12, -0.12]]], W2 = [[0.34, [0.04, 0.34, 0.1]], [0.62, [0.26, -0.04, 0.12]], [0.74, [0.03, 0.32, -0.08]]];
      const snowy = (p, i, b) => [orb(C.snow, add(p, [0, -0.01, 0]), [0.09, 0.055, 0.085], { b, m: 'cloud', sides: 9 }), orb(C.snow, add(p, [-0.05, -0.05, 0.02]), [0.06, 0.04, 0.06], { b, m: 'cloud', sides: 7 }), gem(C.ice, add(p, [0, -0.02, 0]), add(p, [0, -0.24 - 0.07 * (i % 2), 0]), 0.026, { sides: 5, tip: 0.1, b, m: 'crystal' })];
      // the head is made level, at the origin of its own mouth, then bowed
      const head = [
        ell(C.bark, 0, 4.5, 0.14, 0.44, 0.35, 0.46, { b: 'head', c2: C.bark2, gd: [0, 0, 1], gr: [0.2, 1] }), cap(C.bark, [0, 4.5, 0.4], [0, 4.37, 1.0], 0.31, 0.2, { b: 'head', k: 0.16, c2: C.bark2, gd: [0, 0, 1], gr: [0.1, 1] }), ell(C.bark2, 0, 4.4, 1.02, 0.25, 0.15, 0.16, { b: 'head', k: 0.08 }), ell(C.bark2, 0, 4.62, 0.62, 0.1, 0.07, 0.42, { b: 'head', k: 0.08 }),
        both((s) => [ell(C.bark, s * 0.31, 4.36, 0.24, 0.21, 0.2, 0.32, { b: 'head', k: 0.1, c2: C.bark2, gd: [0, -1, 0] }), ell(C.bark2, s * 0.13, 4.47, 1.08, 0.085, 0.065, 0.08, { b: 'head', k: 0.04 }), ell(C.dark, s * 0.135, 4.47, 1.16, 0.035, 0.028, 0.05, { paint: 1, soft: 0.012 }), ell(C.dark, s * 0.3, 4.52, 0.52, 0.12, 0.09, 0.15, { paint: 1, soft: 0.05, op: 0.75 }), cap(C.bark, [s * 0.14, 4.63, 0.62], [s * 0.42, 4.66, 0.3], 0.07, 0.1, { b: 'head', k: 0.05 }), cap(C.dark, [s * 0.1, 4.27, 1.1], [s * 0.3, 4.24, 0.7], 0.035, 0.03, { paint: 1, soft: 0.012 }), cap(C.dark, [s * 0.3, 4.24, 0.7], [s * 0.45, 4.32, 0.3], 0.03, 0.012, { paint: 1, soft: 0.012 })]),
        both((s) => cap(C.bark, [s * 0.16, 4.12, 0.15], [s * 0.09, 3.93, 0.98], 0.18, 0.115, { b: 'head', k: 0.1, c2: C.bark2, gd: [0, 0, 1], gr: [0.1, 0.9] })), ell(C.bark2, 0, 3.88, 0.98, 0.13, 0.09, 0.12, { b: 'head', k: 0.06 }), both((s) => range(3, (i, t) => tube(C.fang, [[s * (0.1 + t * 0.12), 3.99 + t * 0.03, 1.04 - t * 0.36], [s * (0.115 + t * 0.12), 4.1 + t * 0.03, 1.07 - t * 0.36], [s * (0.11 + t * 0.12), 4.17 + t * 0.02, 1.05 - t * 0.36]], [0.032, 0.022, 0.002], { b: 'head', m: 'horn', sides: 6 }))), ell(C.moss, 0, 4.88, 0.0, 0.42, 0.16, 0.4, { paint: 1, soft: 0.08, rough: 0.06 }),
        // plates of bark over the brow, a gold sun-dial in the middle of them
        both((s) => range(4, (i, t) => blade(i % 2 ? C.bark : C.bark2, [s * (0.1 + t * 0.26), 4.68 - t * 0.02, 0.5 - t * 0.2], [s * (0.2 + t * 0.42), 4.94 + t * 0.02, 0.18 - t * 0.34], 0.15, { shape: 'leaf', n: [s * 0.3, 0.7, 0.9], b: 'head', m: 'horn', th: 0.05, c2: C.bark, seg: 7 }))),
        lathe(C.gold, [0, 4.68, 0.56], [0, 4.75, 0.63], [[0.15, 0], [0.16, 0.5], [0.12, 1], [0.001, 0.8]], { b: 'head', m: 'gloss', c2: C.gold2, sides: 20, sub: 2 }), ringOf(4, (a, i) => orb([C.pink, C.leafB, C.orange, C.ice][i], [Math.sin(a + 0.78) * 0.09, 4.755 + Math.cos(a + 0.78) * 0.064, 0.635 - Math.cos(a + 0.78) * 0.064], 0.036, { b: 'head', emit: 0.6, m: 'gloss', sides: 9 })),
        // eyebrows of young leaves, and cheeks of old ones
        both((s) => [range(4, (i, t) => blade([C.leafC, C.leafB][i % 2], [s * (0.2 + t * 0.15), 4.66, 0.62 - t * 0.2], [s * (0.44 + t * 0.34), 4.78 + t * 0.1, 0.5 - t * 0.44], 0.1, { shape: 'leaf', n: [s * 0.2, 0.8, 0.7], b: 'head', c2: C.gold2, seg: 6, th: 0.02, curl: 0.12 })), range(5, (i, t) => blade([C.moss, C.leafD, C.leafB][i % 3], [s * 0.42, 4.44 - t * 0.2, 0.34 - t * 0.08], [s * (0.82 - t * 0.12), 4.46 - t * 0.44, 0.0], 0.15, { shape: 'leaf', n: [s * 0.8, 0.2, 0.8], b: 'head', c2: C.leafC, seg: 6, th: 0.02 }))]),
        // teeth that hold the tail as one holds a flute
        both((s) => range(4, (i, t) => tube(C.fang, [[s * (0.13 + t * 0.16), 4.27, 1.08 - t * 0.36], [s * (0.13 + t * 0.17), 4.17, 1.1 - t * 0.36], [s * (0.12 + t * 0.17), 4.09 + t * 0.04, 1.08 - t * 0.36]], [0.036, 0.026, 0.002], { b: 'head', m: 'horn', sides: 6 }))),
        // whiskers of root, a beard of moss
        both((s) => [tube(C.horn, [[s * 0.2, 4.4, 1.06], [s * 0.5, 4.36, 1.2], [s * 0.86, 4.52, 1.06], [s * 1.12, 4.8, 0.96], [s * 1.02, 5.0, 0.9], [s * 0.92, 4.9, 0.92]], [0.04, 0.034, 0.028, 0.02, 0.014, 0.004], { b: 'head', c2: C.horn2, seg: 30, sides: 7, m: 'horn' })]),
        [[13, 0.7, 0.28, 0.1], [9, 0.9, 0.22, 0.36], [6, 1.05, 0.12, 0.6]].map(([n, l, w, z], k) => range(n, (i, t) => { const u = (t - 0.5) * 2; return blade([C.moss, C.leafB, C.leafD][(i + k) % 3], [u * w * 1.3, 4.0 + Math.abs(u) * 0.1, z], [u * w * 1.1, 3.95 - l * (1 - 0.4 * u * u), z - 0.1], 0.09, { shape: 'tuft', n: [u, 0, 1], b: 'beard', m: 'fur', c2: C.leafC, seg: 6, th: 0.02 }); })),
        // the crown: four boughs, one for each quarter of the year
        bough(1, B1, 0.09, W1, [C.bark, C.bark2], (p, i, b) => [flower(i % 2 ? C.pink2 : C.pink, C.gold, p, 0.16, [0.1, 0.25, 1], b), flower(C.pink, C.gold, add(p, [0.03, -0.1, -0.05]), 0.11, [i - 1.5, 0.3, -1], b)]),
        bough(1, B2, 0.085, W2, [C.bark, C.leafD], (p, i, b) => [bush([C.leafB, C.leafA, C.leafC], C.leafD, p, 0.21 - 0.02 * i, 12, b, { seed: i + 3, lite: 1, full: 1.9 }), orb(C.gold, add(p, [0.05, -0.12, 0.1]), 0.05, { b, m: 'gloss', sides: 9, emit: 0.2 })]),
        bough(-1, B2, 0.085, W2, [C.bark, C.rust], (p, i, b) => bush([C.red, C.orange, C.yellow], C.rust, p, 0.21 - 0.02 * i, 12, b, { seed: i + 5, lite: 1, full: 1.9 })), bough(-1, B1, 0.09, W1, [C.bark, C.winter], snowy),
      ];
      return {
        bones, step: 0.072, mat: 'horn',
        prims: [
          // the year itself: a serpent of plaited vines that has had its own tail in its mouth since the first spring, and does not mean to let go
          [0, 1, 2].map((k) => strand(k * TAU / 3, 78, 0.62, 0.48, 4)), range(3, (k) => strand(k * TAU / 3 + 1, 66, 0.13, 0.98, 4, { sides: 5, seg: 72 })),
          xf(head, 1.12, [0, 4.2, 0.72], [0, cy + R - 0.02, 0.76], 0.2),
          // the frill, four rows of leaves that belong to four months
          ruff([C.leafA, C.leafB, C.leafD], [0, cy + R + 0.12, -0.02], [0, 0.1, 1], { n: 22, r0: 0.3, len: 0.72, w: 0.17, lay: 0.42, shape: 'leaf', b: 'head', seed: 4, seg: 5, c2: C.leafC, a0: -2.2, a1: 2.2 }), ruff([C.leafB, C.leafC], [0, cy + R + 0.12, 0.14], [0, 0.1, 1], { n: 18, r0: 0.3, len: 0.52, w: 0.15, lay: 0.3, shape: 'leaf', b: 'head', seed: 8, seg: 5, c2: C.gold2, a0: -2.3, a1: 2.3 }),
          // spring
          patch(26, 0.52, 1.62, (a, f, i) => leafAt([C.leafC, C.leafB], a, f * 1.05, 0.3, 0.08, i, 'spr')), patch(15, 0.5, 1.6, (a, f, i) => { const [p, n] = on(a, f, 1.04); return flower(i % 3 ? C.pink : C.pink2, C.gold, p, 0.17 + 0.05 * (i % 3), n, 'spr', { lay: 0.35 }); }),
          // summer
          patch(13, 1.78, 3.0, (a, f, i) => { const [p] = on(a, f * 0.75, 1.02); return bush([C.leafA, C.leafB, C.leafA, C.leafC], C.leafD, p, 0.36 - 0.05 * (i % 3), 11, 'sum', { seed: i + 2, full: 1.9, lite: 1 }); }), patch(5, 1.85, 2.95, (a, f, i) => { const [p, n] = on(a, 0.5 + 0.35 * (i % 2), 1.3); return flower(C.yellow, C.bark, p, 0.21, add(n, [0, 0, 1], 0.6), 'sum', { n: 9, w: 0.3, ce: 0 }); }),
          // autumn
          patch(46, 3.28, 4.56, (a, f, i) => leafAt([C.red, C.orange, C.yellow, C.rust, C.orange], a, f, 0.38 + 0.1 * (i % 3), 0.155, i, 'aut', (i % 3 - 1) * 0.3)), patch(5, 3.35, 4.5, (a, f, i) => { const [p, n] = on(a, 0.75 - 0.3 * (i % 2), 0.95), e = add(p, n, 0.13); return [tube(C.fang, [p, e], [0.045, 0.036], { b: 'aut', sides: 7, seg: 4 }), lathe(C.red, e, add(e, n, 0.11), [[0.02, 0.1], [0.13, 0], [0.11, 0.5], [0.05, 0.9], [0.001, 1]], { b: 'aut', m: 'gloss', c2: C.orange, sides: 12, sub: 2 })]; }),
          // winter
          patch(9, 4.76, 5.75, (a, f, i) => { const [p, n] = on(a, f * 0.6, 0.8), T = [Math.cos(a), -Math.sin(a), 0], e = add(add(p, n, 0.42 + 0.14 * (i % 3)), T, (i % 2 ? 1 : -0.6) * 0.16), m = lerp3(p, e, 0.5); return [tube(C.bark, [p, add(m, T, 0.05), e], [0.04, 0.028, 0.006], { b: 'win', m: 'horn', c2: C.winter, sides: 6 }), tube(C.bark, [m, add(add(m, n, 0.2), T, -0.17)], [0.022, 0.004], { b: 'win', m: 'horn', c2: C.winter, sides: 5 }), orb(C.snow, add(m, [0, 0.05, 0]), [0.08, 0.04, 0.07], { b: 'win', m: 'cloud', sides: 8 })]; }), patch(13, 4.72, 5.9, (a, f, i) => { const [p] = on(a, f * 0.5, 0.92); return orb(C.snow, add(p, [0, 0.04, 0]), [0.19, 0.085, 0.17], { b: 'win', m: 'cloud', sides: 10 }); }), patch(11, 4.75, 5.85, (a, f, i) => { const p = add(P(a), [0, -Rr(a) * 0.8, 0.12 * (i % 3 - 1)]); return gem(C.ice, p, add(p, [0, -0.26 - 0.13 * (i % 3), 0]), 0.05, { sides: 5, tip: 0.12, b: 'win', m: 'crystal', c2: C.snow }); }), patch(5, 4.85, 5.6, (a, f, i) => { const [p, n] = on(a, 1.1, 1.05); return range(3, (j) => orb(C.berry, add(p, [0.05 * (j - 1), 0.05 * (j % 2), 0]), 0.045, { b: 'win', m: 'gloss', sides: 8 })); }),
          // four gold clasps, at the solstices and at the days when light and dark weigh the same
          [0.42, 1.7, 3.14, 4.66].map((a, i) => { const T = [Math.cos(a), -Math.sin(a), 0], c = P(a), r = Rr(a) * 1.1; return [[-0.09, 0.09].map((d) => halo(C.gold, add(c, T, d), r, 0.045, 'body', { f: T, emit: 0, m: 'gloss', c2: C.gold2, seg: 25, sides: 6 })), ringOf(10, (q) => { const n = add(O(a).map((v) => v * Math.cos(q)), [0, 0, 1], Math.sin(q)); return orb([C.pink, C.leafC, C.orange, C.ice][i], add(c, n, r + 0.01), [0.06, 0.06, 0.06], { b: 'body', m: 'gloss', emit: 0.55, sides: 8 }); })]; }),
          // and where the tail comes out at the other side of the mouth, the next spring
          range(3, (i) => leafLite(i % 2 ? C.leafC : C.leafB, add(P(A1), [-0.05, 0, 0]), add(P(A1), [0.2 + 0.05 * i, 0.16 - i * 0.15, 0.08]), 0.07, { n: [0, 0.3, 1], b: 'body' })), flower(C.pink, C.gold, add(P(A1), [0.06, 0, 0.02]), 0.15, [0.8, 0.2, 0.9], 'body', { w: 0.5 }),
        ],
        decals: xf([both((s) => [{ kind: 'line', b: 'head', at: [0, 4.45, 0.55], dir: [s * 0.42, 0.75, 1], pts: range(16, (i, t) => { const a = t * 7.5, r = 0.075 * (1 - t * 0.85); return [s * (0.02 + Math.cos(a) * r), Math.sin(a) * r]; }), t: 0.012, c: C.gold }, { kind: 'line', b: 'head', at: [0, 4.4, 0.6], dir: [s * 1, 0.1, 0.75], pts: range(12, (i, t) => [s * (-0.2 + t * 0.46), 0.03 * Math.sin(t * 9) - 0.03 * t]), t: 0.013, c: C.gold }, { kind: 'line', b: 'head', at: [0, 4.4, 0.6], dir: [s * 1, -0.12, 0.62], pts: range(12, (i, t) => [s * (-0.12 + t * 0.34), 0.03 * Math.sin(t * 9 + 1) - 0.02 * t]), t: 0.011, c: C.gold }]), eyes('head', [0, 4.48, 0.3], 0.8, 0.2, 0.115, { style: 'slit', iris: C.eye, c: '#33241a', lid: 0.34, lidC: C.bark, tilt: 0.16, wide: 0.95 })], 1.12, [0, 4.2, 0.72], [0, cy + R - 0.02, 0.76], 0.2),
      };
    },
  },
  cactot: {
    element: 'nature', stage: 1, next: 'saguardian', plan: 'biped', speed: 1.6, habitat: ['sand', 'rock', 'meadow'], awake: 'day',
    colors: { skin: '#7cc46a', rib: '#4c9a58', belly: '#c9eba2', thorn: '#fff4cf', pink: '#ff8fbe', pink2: '#ffe0ee', gold: '#ffcf4a', pot: '#d98052', pot2: '#a9543a', soil: '#5a3b30', trim: '#fff0d2' },
    build: (C) => {
      const bones = bipedRig(0.1, 0.16, [0, 0.34, 0], [0.26, 0.58, 0.02], { head: { p: [0, 0.6, 0], parent: 'body' }, crown: { p: [0, 1.0, 0], parent: 'head', mo: ['z', 0.08, 1.9] } });
      const n = 10, R = (t) => 0.275 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.2 + 0.8 * t))), 0.55), S = (a, t) => { const r = R(t), y = 0.38 + t * 0.63, d = [Math.sin(a), 0, Math.cos(a)]; return [add([0, y, 0], d, r * 1.03), unit(add(d, [0, 1, 0], Math.max(-0.2, (t - 0.55) * 2.6)))]; };
      return {
        bones, mat: 'skin',
        prims: [
          // it wants a hug more than anything in the world. Everybody has explained the difficulty; it holds its arms out all the same
          lathe(C.skin, [0, 0.36, 0], [0, 1.03, 0], [[0.2, 0], [0.265, 0.16], [0.292, 0.42], [0.275, 0.68], [0.19, 0.9], [0.001, 1]], { b: 'head', sides: 60, lobes: n, lobeD: 0.1, c2: C.skin }), ell(C.skin, 0, 0.67, 0.085, 0.25, 0.26, 0.235, { b: 'head' }), ell(C.belly, 0, 0.58, 0.31, 0.19, 0.13, 0.1, { paint: 1, soft: 0.05 }),
          thorns(C.thorn, S, n, 5, 0.07, 'head', { half: 0, t0: 0.12, t1: 0.86, skip: (p) => p[2] > 0.12 && p[1] < 0.88 }),
          // arms out
          both((s) => { const b = 'arm' + L(s); return [cap(C.skin, [s * 0.24, 0.57, 0.02], [s * 0.37, 0.57, 0.06], 0.07, 0.075, { b, k: 0.03 }), cap(C.skin, [s * 0.37, 0.57, 0.06], [s * 0.42, 0.7, 0.1], 0.075, 0.07, { b, k: 0.05, c2: C.belly, gd: [0, 1, 0], gr: [0.4, 1.4] }), [[0.44, 0.6, 0.02], [0.49, 0.7, 0.1], [0.42, 0.785, 0.1], [0.36, 0.72, 0.03]].map(([x, y, z]) => { const p = [s * x, y, z], c = [s * 0.41, 0.66, 0.09]; return tube(C.thorn, [lerp3(p, c, 0.25), add(p, unit(add(p, c, -1)), 0.04)], [0.007, 0.001], { b, sides: 4, seg: 4, m: 'horn' }); })]; }),
          // the flower it wears for best, and a bud
          flower(C.pink, C.gold, [0.03, 1.02, 0.02], 0.2, [0.15, 1, 0.35], 'crown', { n: 8, w: 0.42, c2: C.pink2, lay: 0.5 }), flower(C.pink2, C.gold, [0.03, 1.03, 0.02], 0.12, [0.15, 1, 0.35], 'crown', { n: 7, w: 0.42, c2: C.pink, lay: 0.75, up: 0.03 }), orb(C.pink, [-0.17, 0.93, 0.07], [0.04, 0.052, 0.04], { b: 'head', sides: 9, c2: C.pink2 }), ringOf(4, (a) => leafLite(C.rib, [-0.165, 0.9, 0.07], [-0.17 + Math.sin(a) * 0.05, 0.955, 0.07 + Math.cos(a) * 0.05], 0.028, { n: [Math.sin(a), 0.2, Math.cos(a)], b: 'head' })),
          // it has grown out of its pot, but not out of the habit
          lathe(C.pot, [0, 0.13, 0], [0, 0.45, 0], [[0.001, 0], [0.19, 0.0], [0.225, 0.35], [0.262, 0.68], [0.3, 0.7], [0.305, 0.98], [0.262, 1], [0.25, 0.9], [0.001, 0.88]], { b: 'body', m: 'stone', sides: 26, c2: C.pot2, sub: 3 }), tube(C.trim, ringOf(24, (a, i) => [Math.sin(a) * 0.238, 0.25 + (i % 2 ? 0.026 : -0.026), Math.cos(a) * 0.238]).concat([[0, 0.224, 0.238]]), [0.011, 0.011], { b: 'body', seg: 72, sides: 5 }), orb(C.soil, [0, 0.42, 0], [0.25, 0.03, 0.25], { b: 'body', sides: 14, m: 'stone' }),
          both((s) => { const b = 'leg' + L(s); return [cap(C.skin, [s * 0.1, 0.2, 0.01], [s * 0.105, 0.07, 0.03], 0.07, 0.062, { b, k: 0.02 }), ell(C.skin, s * 0.108, 0.05, 0.065, 0.075, 0.052, 0.1, { b, k: 0.03, c2: C.belly, gd: [0, 0, 1], gr: [0.4, 1.3] })]; }),
        ],
        decals: [eyes('head', [0, 0.66, 0.085], 0.5, 0.04, 0.068, { style: 'jewel', iris: '#3f8a4a', iris2: '#d9ff9a', wide: 0.92 }), wMouth('head', [0, 0.6, 0.085], 0.0, 0.03, 0.008), cheeks('head', [0, 0.6, 0.085], 0.8, 0.0, [0.038, 0.024, 0.01], '#ff9fb4')],
      };
    },
  },
  saguardian: {
    element: 'nature', stage: 2, evo: { by: 'grow' }, plan: 'biped', speed: 2.2, habitat: ['sand', 'rock'], awake: 'day',
    colors: { skin: '#3f8a56', skin2: '#1f5646', rib: '#7fc070', thorn: '#fff0c8', thorn2: '#d9a860', pink: '#e8417f', pink2: '#ffc4dc', gold: '#f2b93c', gold2: '#ffeaa0', dark: '#152a26', glow: '#ffd75c', agave: '#7fb8a0', agave2: '#c8ecd0', red: '#c9365a', wood: '#c9a878', wood2: '#8a6848', cape: '#c03a62', cape2: '#f28a5a' },
    build: (C) => {
      const bones = bipedRig(0.24, 1.0, [0, 1.35, 0], [0.62, 1.86, 0], { head: { p: [0, 2.05, 0.04], parent: 'body' }, crown: { p: [0, 2.72, 0], parent: 'head', mo: ['x', 0.05, 1.4] }, capeB: { p: [0, 2.0, -0.3], parent: 'body', mo: [['x', 0.07, 1.3, 0, 0.2]] }, capeB2: { p: [0, 1.3, -0.5], parent: 'capeB', mo: [['x', 0.1, 1.3, -1, 0.1]] } });
      // a ribbed joint of cactus from a to b with thorns along its ribs
      const joint = (a, b, prof, bn, o = {}) => { const D = unit(add(b, a, -1)), X = unit(cross(Math.abs(D[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], D)), Y = cross(D, X), rr = (t) => curve(prof.map(([r]) => [r, 0, 0]), t)[0], n = o.n || 9; return [lathe(C.skin, a, b, prof, { b: bn, sides: n * 4, lobes: n, lobeD: 0.17, c2: o.c2 || C.skin, sub: 2, m: 'skin', up: Y }), ringOf(n, (q) => { const P = range(6, (j, t) => { const k = 0.1 + t * 0.8, d = add(X.map((v) => v * Math.sin(q)), Y, Math.cos(q)); return add(add(lerp3(a, b, k), d, rr(k) * 1.0), D, 0); }); return tube(C.rib, P, [0.012, 0.018, 0.012], { b: bn, sides: 5, seg: 6 }); }), thorns(C.thorn, (q, t) => { const d = add(X.map((v) => v * Math.sin(q)), Y, Math.cos(q)); return [add(lerp3(a, b, t), d, rr(t)), d]; }, n, o.m || 3, o.l || 0.13, bn, { half: 0, k: 2, c2: C.thorn2, t0: 0.18, t1: 0.82, skip: o.skip })]; };
      // agave plate: a thick pointed leaf with a pale edge and a thorn at the tip
      const plate = (a, z, w, n, b, o = {}) => [blade(C.agave, a, z, w, { shape: 'leaf', n, b, th: 0.045, c2: C.skin, rim: C.agave2, rimU: 0.95, seg: 7, cup: -0.25, bow: 0.12, ...o }), tube(C.thorn, [lerp3(a, z, 0.96), add(z, unit(add(z, a, -1)), 0.1)], [0.022, 0.001], { b, sides: 5, seg: 4, m: 'horn' })];
      const H = [0.92, 1.3, 0.36], LA = [0.86, 0.05, 0.62], LZ = [1.08, 3.5, -0.08], lz = unit(add(LZ, LA, -1));
      return {
        bones, step: 0.05, mat: 'skin',
        prims: [
          // it stands at the edge of the desert and lets nobody pass who hasn't had something to drink first
          joint([0, 1.12, -0.02], [0, 2.02, -0.02], [[0.22, 0], [0.33, 0.12], [0.36, 0.4], [0.47, 0.72], [0.42, 0.92], [0.2, 1]], 'body', { n: 11, m: 4, skip: (p) => p[1] > 1.72 }),
          // breastplate and skirt of agave
          both((s) => [plate([s * 0.05, 2.0, 0.34], [s * 0.36, 1.32, 0.42], 0.3, [s * 0.35, 0.15, 1], 'body', { cup: 0.1 })]), plate([0, 2.02, 0.38], [0, 1.24, 0.5], 0.23, [0, 0.1, 1], 'body', { cup: 0.1 }), flower(C.pink, C.gold, [0, 1.66, 0.6], 0.15, [0, 0.1, 1], 'body', { n: 8, c2: C.pink2 }),
          ringOf(9, (a) => { const d = [Math.sin(a), 0, Math.cos(a)]; return plate(add([0, 1.24, -0.02], d, 0.24), add([0, 0.76 - 0.06 * Math.cos(a * 2), -0.02], d, 0.52), 0.17, add(d, [0, 0.35, 0]), 'body'); }, 0.35), halo(C.gold, [0, 1.24, -0.02], 0.31, 0.04, 'body', { f: [0, 1, 0], emit: 0, m: 'gloss', c2: C.gold2, sides: 8 }), lathe(C.gold, [0, 1.24, 0.28], [0, 1.24, 0.35], [[0.09, 0], [0.085, 0.6], [0.05, 1], [0.001, 0.9]], { b: 'body', m: 'gloss', sides: 14, sub: 2 }),
          // the helm: a barrel cactus with a slit, two lights, and a crest in flower
          joint([0, 2.06, 0.02], [0, 2.76, 0.0], [[0.18, 0], [0.31, 0.16], [0.35, 0.45], [0.31, 0.75], [0.17, 0.95], [0.001, 1]], 'head', { n: 11, m: 3, l: 0.1, skip: (p) => p[2] > 0.1 }), ell(C.skin2, 0, 2.38, 0.12, 0.3, 0.27, 0.28, { b: 'head' }), ell(C.dark, 0, 2.42, 0.36, 0.25, 0.062, 0.14, { paint: 1, soft: 0.01 }), both((s) => orb(C.glow, [s * 0.115, 2.42, 0.375], [0.052, 0.03, 0.03], { b: 'head', emit: 1.4, sides: 12 })),
          [[2.52, 0.05], [2.33, -0.02]].map(([y, d]) => tube(C.gold, range(9, (i, t) => { const a = (t - 0.5) * 2.3; return [Math.sin(a) * 0.315, y + d * Math.cos(a), 0.11 + Math.cos(a) * 0.29]; }), [0.01, 0.026, 0.03, 0.026, 0.01], { b: 'head', m: 'gloss', c2: C.gold2, seg: 22, sides: 7 })), plate([0, 2.32, 0.4], [0, 2.02, 0.44], 0.21, [0, 0, 1], 'head'),
          range(7, (i, t) => { const z = 0.24 - t * 0.5, y = 2.66 + 0.12 * Math.sin(Math.PI * (0.15 + t * 0.7)); return [0, 1, 2].map((k) => blade(k ? C.pink : C.pink2, [0, y, z], [(k - 1) * 0.13, y + 0.44 - Math.abs(t - 0.4) * 0.3 - (k !== 1 ? 0.1 : 0), z - 0.16 - t * 0.12], 0.11, { shape: 'petal', n: [k - 1 || 0.2, 0.2, 1], b: 'crown', c2: k ? C.pink2 : C.pink, seg: 7, th: 0.014 })); }),
          both((s) => [0, 1].map((k) => plate([s * 0.3, 2.46 - k * 0.14, 0.06], [s * (0.5 + k * 0.05), 2.62 - k * 0.24, -0.42], 0.11, [s, 0.3, 0.2], 'head'))),
          // shoulders
          both((s) => { const b = 'arm' + L(s); return [ell(C.skin, s * 0.5, 1.88, 0, 0.2, 0.2, 0.2, { b, k: 0.05 }), range(4, (i, t) => plate([s * 0.42, 2.06 - t * 0.02, 0.18 - t * 0.36], [s * (0.92 - Math.abs(t - 0.5) * 0.2), 2.0 - 0.1 * Math.abs(t - 0.5), 0.3 - t * 0.6], 0.17, [s * 0.35, 1, 0], b)), plate([s * 0.46, 2.1, 0], [s * 0.86, 2.3, -0.04], 0.17, [s * -0.3, 1, 0], b)]; }),
          // the lance arm, and the lance: a dry rib of saguaro with a thorn as long as a child
          joint([0.6, 1.86, 0.02], [0.84, 1.4, 0.0], [[0.12, 0], [0.165, 0.3], [0.15, 0.75], [0.1, 1]], 'armR', { n: 8, m: 2, l: 0.09 }), joint([0.86, 1.42, 0.0], add(H, [0.0, 0.02, -0.03]), [[0.11, 0], [0.15, 0.3], [0.135, 0.8], [0.08, 1]], 'armR', { n: 8, m: 2, l: 0.08 }), ell(C.skin, ...H, 0.12, 0.11, 0.12, { b: 'armR' }), range(3, (i) => tube(C.skin, [add(H, [-0.08, 0.05 - i * 0.055, 0.06]), add(H, [0.0, 0.05 - i * 0.055, 0.14]), add(H, [0.09, 0.05 - i * 0.055, 0.08])], [0.035, 0.036, 0.03], { b: 'armR', sides: 7, c2: C.rib })),
          tube(C.wood, [LA, lerp3(LA, LZ, 0.33), lerp3(LA, LZ, 0.72)], [0.045, 0.055, 0.05], { b: 'armR', m: 'horn', c2: C.wood2, sides: 9, seg: 14, ridge: 0.12, ridges: 8 }), lathe(C.gold, lerp3(LA, LZ, 0.44), lerp3(LA, LZ, 0.52), [[0.06, 0], [0.2, 0.25], [0.17, 0.6], [0.07, 1]], { b: 'armR', m: 'gloss', c2: C.gold2, sides: 18, sub: 3 }), ringOf(7, (a) => { const p = lerp3(LA, LZ, 0.52), d = [Math.sin(a), 0, Math.cos(a)]; return blade(C.pink, p, add(add(p, d, 0.26), lz, 0.16), 0.12, { shape: 'petal', n: add(d, [0, 1, 0], 0.8), b: 'armR', c2: C.pink2, seg: 6, th: 0.014 }); }), tube(C.thorn, [lerp3(LA, LZ, 0.7), lerp3(LA, LZ, 0.86), LZ], [0.075, 0.06, 0.003], { b: 'armR', m: 'horn', c2: C.gold2, g: [0.3, 1], sides: 9, seg: 10 }), ringOf(3, (a) => tube(C.thorn, [lerp3(LA, LZ, 0.7), add(add(lerp3(LA, LZ, 0.74), [Math.sin(a), 0, Math.cos(a)], 0.17), [0, -0.05, 0])], [0.03, 0.002], { b: 'armR', m: 'horn', sides: 6, seg: 4 })), web(C.cape, [0, 1].map((k) => range(5, (i, t) => add(lerp3(LA, LZ, 0.66 - k * 0.1 * (1 - t)), [0.05 + t * 0.5, 0.05 * Math.sin(t * 7), -0.12 - t * 0.35]))), { b: 'armR', c2: C.cape2, sag: 0, sub: 2, seg: 10, th: 0.012, m: 'fur' }),
          // the shield arm: the pad of a prickly pear, fruit and all
          joint([-0.6, 1.86, 0.02], [-0.84, 1.42, 0.1], [[0.12, 0], [0.165, 0.3], [0.15, 0.75], [0.1, 1]], 'armL', { n: 8, m: 2, l: 0.09 }), joint([-0.85, 1.44, 0.1], [-0.72, 1.26, 0.46], [[0.11, 0], [0.145, 0.4], [0.09, 1]], 'armL', { n: 8, m: 1, l: 0.08 }), ell(C.skin, -0.72, 1.28, 0.62, 0.47, 0.62, 0.075, { b: 'armL', k: 0.01, c2: C.rib, gd: [0, 1, 0], gr: [0.1, 1.3], rot: [0, -0.32, 0.12] }),
          range(17, (i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 17) * 0.86, x = Math.cos(a) * r * 0.45, y = Math.sin(a) * r * 0.6, p = [-0.72 + x * 0.95, 1.28 + y - x * 0.12, 0.69 + x * 0.33]; return ringOf(3, (q) => tube(C.thorn, [p, add(p, [-0.03 + Math.cos(q) * 0.07, Math.sin(q) * 0.07, 0.1])], [0.012, 0.001], { b: 'armL', sides: 4, seg: 4, m: 'horn', c2: C.thorn2 })); }), [[-0.98, 1.84, 0.52], [-0.74, 1.95, 0.6], [-0.5, 1.86, 0.7]].map((p, i) => [orb(C.red, p, [0.085, 0.12, 0.085], { b: 'armL', sides: 10, c2: C.pink }), i === 1 ? flower(C.gold, C.pink, add(p, [0, 0.1, 0]), 0.15, [0, 1, 0.5], 'armL', { n: 8, c2: C.gold2, lay: 0.5 }) : ringOf(4, (a) => tube(C.thorn, [add(p, [0, 0.1, 0]), add(p, [Math.sin(a) * 0.05, 0.16, Math.cos(a) * 0.05])], [0.012, 0.002], { b: 'armL', sides: 4, seg: 4 }))]),
          // legs, armoured at the knee
          both((s) => { const b = 'leg' + L(s), x = s * 0.24; return [joint([s * 0.2, 1.16, 0], [x, 0.66, 0.05], [[0.12, 0], [0.19, 0.25], [0.17, 0.75], [0.12, 1]], b, { n: 8, m: 2, l: 0.09 }), joint([x, 0.68, 0.05], [x * 1.08, 0.14, 0.0], [[0.12, 0], [0.165, 0.3], [0.13, 0.8], [0.12, 1]], b, { n: 8, m: 3, l: 0.09 }), plate([x, 0.56, 0.12], [x, 0.94, 0.26], 0.16, [0, 0.1, 1], b), plate([x * 1.05, 0.2, 0.1], [x * 1.05, 0.62, 0.21], 0.14, [0, 0.1, 1], b), ell(C.skin2, x * 1.1, 0.1, 0.1, 0.16, 0.11, 0.25, { b, k: 0.04 }), range(3, (i) => plate([x * 1.1 + (i - 1) * 0.08, 0.14, 0.14], [x * 1.1 + (i - 1) * 0.15, 0.045, 0.44], 0.075, [0, 1, 0.3], b))]; }),
          // a cape the colour of a desert evening
          web(C.cape, range(7, (i, t) => { const u = (t - 0.5) * 2; return [[u * 0.4, 2.02 - 0.04 * u * u, -0.24 + 0.12 * u * u], [u * 0.52, 1.6, -0.52 + 0.1 * u * u], [u * 0.66, 1.0, -0.66 + (i % 2) * 0.08], [u * 0.78, 0.36 + (i % 2) * 0.1, -0.86 + (i % 2) * 0.12]]; }), { pal: [C.cape, C.cape, C.cape2, C.gold], b: ['capeB', 'capeB', 'capeB2'], sag: 0, round: 1, sub: 3, seg: 14, th: 0.022, m: 'fur' }),
        ],
        decals: [],
      };
    },
  },
};
