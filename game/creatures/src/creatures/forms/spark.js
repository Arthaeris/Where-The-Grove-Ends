/* Project Wonder — creatures/forms/spark.js : the creatures of spark */
import { ell, cap, tor, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, wMouth, mouthLine, fang, chain, add, lerp3, range, ringOf, mir, rnd, unit, cross, quadRig, bipedRig, legs4, paw, leg, talon, wingF, ruff, tufts, halo, starGem, rope, trunk, beastLeg } from '../parts.js';

// lightning from a to b: a crooked line of straight pieces, thick in the middle
const bolt = (c, a, b, r, bone, o = {}) => { const n = o.n || 6, R = rnd(o.seed || 5), D = unit(add(b, a, -1)), X = unit(cross(D, o.up || [0, 0, 1])), len = Math.hypot(...add(b, a, -1)), amp = (o.amp ?? 0.13) * len;
  const P = range(n + 1, (i, t) => add(add(lerp3(a, b, t), X, i && i < n ? (i % 2 ? 1 : -1) * amp * (0.6 + 0.6 * R()) : 0), [0, 0, 1], i && i < n ? (R() - 0.5) * amp * 0.8 : 0)), rr = (t) => r * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)));
  return P.slice(1).map((p, i) => tube(c, [P[i], p], [rr(i / n), rr((i + 1) / n)], { b: bone, emit: o.emit ?? 1.1, sides: 5, seg: 4, cap: 0.3 })); };
// fur that stands on end: rows of [elevation, count, length, width] on an egg; lean bends them up (+) or down (-)
const burr = (c, at, r, rows, o = {}) => { const { skip, lean = 0.1, ...rest } = o, R = rnd(rest.seed || 9); return rows.map(([el, n, len, w], k) => ringOf(n, (a, i) => { const d = [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)]; if (skip && skip(d)) return null;
  const p = [at[0] + d[0] * r[0] * 0.93, at[1] + d[1] * r[1] * 0.93, at[2] + d[2] * r[2] * 0.93]; return blade(Array.isArray(c) ? c[(i + k) % c.length] : c, p, add(add(p, d, len * (0.8 + R() * 0.45)), [0, 1, 0], lean * len), w, { shape: 'spike', n: [d[2], 0.3, -d[0]], th: w * 0.5, seg: 5, m: 'fur', ...rest }); }, k * 0.37)); };
// a coil of wire round the line a→b
const coil = (c, a, b, R, turns, r, bone, o = {}) => { const D = unit(add(b, a, -1)), X = unit(cross(D, Math.abs(D[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])), Y = cross(D, X), f = typeof R === 'function' ? R : () => R; return tube(c, range(turns * 8 + 1, (i, t) => { const q = t * turns * Math.PI * 2; return add(add(lerp3(a, b, t), X, Math.cos(q) * f(t)), Y, Math.sin(q) * f(t)); }), r, { b: bone, seg: turns * 11, sides: 5, m: 'gloss', ...o }); };
// a glass bulb with a lit filament, growing from p along d
const bulb = (C, p, d, r, b, o = {}) => { const D = unit(d), e = add(p, D, r * 3.1); return [lathe(C.copper, add(p, D, -r * 0.2), add(p, D, r * 0.95), [[r * 0.3, 0], [r * 0.56, 0.12], [r * 0.5, 0.25], [r * 0.58, 0.4], [r * 0.5, 0.55], [r * 0.6, 0.72], [r * 0.52, 1]], { b, m: 'gloss', sides: 9, sub: 2 }), lathe(o.c || C.glass, add(p, D, r * 0.8), e, [[r * 0.5, 0], [r * 0.62, 0.1], [r, 0.5], [r * 0.82, 0.8], [0.001, 1]], { b, m: 'gloss', c2: C.hot, g: [0.9, 0.1], emit: o.e ?? 0.45, sides: 10, sub: 2 })]; };

// the same shapes, k times as large round the point o, then moved by t
const xf = (list, k, o, t = [0, 0, 0]) => { const P = (p) => p && [0, 1, 2].map((i) => o[i] + (p[i] - o[i]) * k + t[i]), S = (r) => (typeof r === 'function' ? (x) => r(x) * k : Array.isArray(r) ? r.map((v) => v * k) : r === undefined ? r : r * k);
  return [list].flat(9).filter(Boolean).map((q) => { const n = { ...q }; for (const f of ['p', 'pa', 'pb', 'a', 'bb', 'at', 'o']) if (Array.isArray(n[f])) n[f] = P(n[f]); for (const f of ['r', 'r1', 'r2', 'R', 'rt', 'h', 'rr', 'k', 'soft', 'rough', 'w', 'th', 'ribR', 'size', 't', 'u', 'v', 'lift']) if (n[f] !== undefined && !(f === 't' && n.t < 5 && !n.kind) && !(f === 'w' && q.piece === undefined && !q.kind)) n[f] = S(n[f]);
    if (q.kind && n.pts) n.pts = n.pts.map((a) => S(a)); else if (n.pts) n.pts = n.pts.map(P); if (n.ribs) n.ribs = n.ribs.map((r) => r.map(P)); if (n.prof) n.prof = n.prof.map(([r, h]) => [r * k, h]); if (q.freq) n.freq = q.freq / k; return n; }); };

// the same creature with cheaper small rings and beads
const slim = (l) => [l].flat(9).filter(Boolean).map((q) => (q.piece === 'tube' && q.seg === 48 ? { ...q, seg: 24, sides: Math.min(6, q.sides || 6) } : q.piece === 'orb' && !q.sides ? { ...q, sides: 9 } : q));

export const FORMS = {
  fizzkit: {
    element: 'spark', stage: 1, plan: 'quad', speed: 2.6, habitat: ['grass', 'path', 'meadow', 'plot'], awake: 'any', next: 'ampurr',
    colors: { fur: '#ffd257', fur2: '#f39a2c', cream: '#fff5d2', night: '#2f2c5e', night2: '#4a478c', metal: '#d9dbe8', spark: '#6fe9ff', hot: '#d8fbff', inner: '#ff9f9a' },
    build: (C) => {
      const T = [[0, 0.27, -0.2], [0, 0.2, -0.36], [0.08, 0.2, -0.5], [0.16, 0.36, -0.52], [0.1, 0.5, -0.44], [0.0, 0.58, -0.46], [-0.02, 0.7, -0.52]];
      return {
        bones: quadRig(0.09, 0.2, 0.1, -0.11, [0, 0.27, 0], { head: { p: [0, 0.4, 0.12], parent: 'body' }, earL: { p: [-0.13, 0.66, 0.12], parent: 'head' }, earR: { p: [0.13, 0.66, 0.12], parent: 'head' }, tail: { p: T[0], parent: 'body' }, tail2: { p: T[3], parent: 'tail', mo: ['z', 0.12, 2.6] }, fz: { p: [0, 0.27, 0], parent: 'body', mo: ['s', 0.02, 23] }, fzh: { p: [0, 0.48, 0.12], parent: 'head', mo: ['s', 0.02, 21] } }),
        mat: 'fur',
        prims: [
          // a kitten that is always a little shocked: every hair stands up, the whiskers crackle, and its tail ends in a plug it can't find the socket for
          ell(C.fur, 0, 0.26, -0.03, 0.14, 0.13, 0.18, { b: 'body', c2: C.fur }), ell(C.cream, 0, 0.23, 0.14, 0.09, 0.1, 0.06, { paint: 1, soft: 0.03 }),
          burr([C.fur, C.fur2, C.fur], [0, 0.27, -0.05], [0.14, 0.13, 0.17], [[-0.25, 11, 0.09, 0.034], [0.25, 12, 0.12, 0.038], [0.75, 9, 0.12, 0.036], [1.25, 4, 0.12, 0.034]], { b: 'fz', c2: C.cream, g: [0.5, 1.1], skip: (d) => d[2] > 0.75 }),
          ell(C.fur, 0, 0.49, 0.13, 0.225, 0.19, 0.19, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.11, 0.43, 0.2, 0.1, 0.085, 0.09, { b: 'head', k: 0.06 })), ell(C.cream, 0, 0.415, 0.3, 0.085, 0.06, 0.055, { b: 'head', k: 0.04 }), both((s) => ell(C.cream, s * 0.12, 0.42, 0.26, 0.07, 0.05, 0.08, { paint: 1, soft: 0.03 })),
          // three dark flashes on the brow
          [-1, 0, 1].map((k) => cap(C.night, [k * 0.055, 0.66, 0.2], [k * 0.035, 0.585 + Math.abs(k) * 0.02, 0.32], 0.022, 0.006, { paint: 1, soft: 0.006 })),
          burr([C.fur, C.fur2, C.fur], [0, 0.49, 0.09], [0.22, 0.185, 0.175], [[-0.35, 13, 0.1, 0.036], [0.05, 15, 0.13, 0.04], [0.45, 13, 0.13, 0.04], [0.85, 9, 0.13, 0.038], [1.3, 5, 0.14, 0.036]], { b: 'fzh', c2: C.cream, g: [0.5, 1.1], skip: (d) => d[2] > 0.42, seed: 4 }),
          both((s) => [cap(C.fur, [s * 0.13, 0.62, 0.12], [s * 0.21, 0.83, 0.08], 0.075, 0.012, { b: 'ear' + L(s), k: 0.04, scl: [1, 1, 0.5], o: [s * 0.13, 0.62, 0.12] }), cap(C.night, [s * 0.18, 0.74, 0.09], [s * 0.22, 0.86, 0.08], 0.06, 0.03, { paint: 1, soft: 0.012, rough: 0.01 }), blade(C.inner, [s * 0.135, 0.65, 0.158], [s * 0.19, 0.78, 0.115], 0.036, { shape: 'leaf', n: [0, 0.1, 1], b: 'ear' + L(s), th: 0.006 }), blade(C.cream, [s * 0.11, 0.64, 0.17], [s * 0.15, 0.75, 0.15], 0.02, { shape: 'spike', b: 'ear' + L(s), th: 0.008 })]),
          legs4((n, sx, sz) => [cap(C.fur, [sx * 0.085, 0.22, sz * 0.105], [sx * 0.095, 0.06, sz * 0.115], 0.055, 0.042, { b: n, k: 0.04 }), paw(C.night, [sx * 0.095, 0, sz * 0.115], 0.056, n), ell(C.night, sx * 0.095, 0.05, sz * 0.12, 0.07, 0.055, 0.08, { paint: 1, soft: 0.012, rough: 0.01 })]),
          // the tail: a cord, and the plug
          tube(C.fur, T, [0.05, 0.036, 0.03, 0.028, 0.028, 0.028, 0.03], { b: ['tail', 'tail', 'tail2', 'tail2'], c2: C.night, g: [0.35, 0.6], m: 'fur', seg: 34 }), burr(C.fur, [0, 0.25, -0.26], [0.04, 0.05, 0.05], [[0, 7, 0.06, 0.022], [0.7, 5, 0.06, 0.02]], { b: 'tail', skip: (d) => d[2] > 0.3 }),
          lathe(C.night2, [-0.018, 0.67, -0.51], [-0.045, 0.84, -0.575], [[0.03, 0], [0.036, 0.1], [0.075, 0.3], [0.082, 0.55], [0.08, 0.92], [0.065, 1], [0.001, 1]], { b: 'tail2', m: 'gloss', sx: 0.72, up: [1, 0, 0], c2: C.night }), both((s) => tube(C.metal, [[-0.044 + s * 0.036, 0.835, -0.574], [-0.062 + s * 0.036, 0.94, -0.612]], 0.015, { b: 'tail2', m: 'gloss', flat: 0.7 })),
          bolt(C.hot, [-0.098, 0.95, -0.614], [-0.026, 0.95, -0.614], 0.008, 'tail2', { n: 4, amp: 0.25, seed: 3 }),
          both((s) => [bolt(C.spark, [s * 0.16, 0.425, 0.28], [s * 0.36, 0.45, 0.24], 0.008, 'head', { n: 4, amp: 0.12, up: [0, 0, 1], seed: 2 }), bolt(C.spark, [s * 0.16, 0.4, 0.28], [s * 0.34, 0.36, 0.25], 0.008, 'head', { n: 4, amp: 0.12, seed: 7 })]),
        ],
        decals: [eyes('head', [0, 0.485, 0.14], 0.56, 0.02, 0.066, { style: 'jewel', iris: '#1f8fc4', iris2: '#a6fbff', wide: 0.88 }), nose('head', [0, 0.42, 0.28], 0.35, [0.018, 0.012, 0.01], C.night), { kind: 'spot', b: 'head', at: [0, 0.4, 0.28], dir: [0, -0.35, 1], r: [0.02, 0.022, 0.012], c: '#5a2036' }, cheeks('head', [0, 0.44, 0.17], 0.95, -0.15, [0.034, 0.02, 0.01], '#ff8d5c')],
      };
    },
  },

  ampurr: {
    element: 'spark', stage: 2, plan: 'quad', speed: 3.8, habitat: ['grass', 'path', 'rock', 'meadow'], awake: 'any', next: 'raijaguar', evo: { by: 'grow' },
    colors: { fur: '#f7b23a', fur2: '#c86a28', cream: '#fff0c8', night: '#2a2759', night2: '#474390', metal: '#d9dbe8', spark: '#6fe9ff', hot: '#d8fbff', inner: '#ff9f8a' },
    build: (C) => {
      const T = [[0, 1.0, -0.4], [0, 0.72, -0.72], [0.04, 0.52, -0.95], [0.12, 0.52, -1.15], [0.18, 0.78, -1.22], [0.12, 1.0, -1.12], [0.06, 1.16, -1.16]];
      const bones = quadRig(0.17, 0.74, 0.32, -0.42, [0, 0.74, 0], { neck: { p: [0, 0.86, 0.34], parent: 'body' }, head: { p: [0, 0.92, 0.68], parent: 'neck' }, earL: { p: [-0.13, 1.14, 0.68], parent: 'head' }, earR: { p: [0.13, 1.14, 0.68], parent: 'head' }, tail: { p: [0, 0.88, -0.56], parent: 'body' }, tail2: { p: [0, 0.42, -1.1], parent: 'tail', mo: ['z', 0.1, 1.9] }, tail3: { p: [0.18, 0.66, -1.38], parent: 'tail2', mo: ['z', 0.12, 1.9, -0.8] } });
      const coilOn = (b, x, y, z, r, turn) => both((s) => [[C.night, 0.5, 1, 0.0125, 0], [C.spark, 0, 0.55, 0.0115, 0.6]].map(([c, a0, a1, t, emit]) => ({ kind: 'line', b: b === 'body' ? b : b + L(s), at: [s * x, y, z], dir: [s, 0.12, 0], pts: range(15, (i, q) => { const u = a0 + (a1 - a0) * q, a = turn + u * 8, w = r * (0.12 + 0.88 * u); return [Math.cos(a) * w * -s, Math.sin(a) * w]; }), t, c, emit })));
      return {
        bones, mat: 'fur',
        prims: [
          // all legs and opinions: a young cat that has learnt to keep the charge in its coat. The rosettes flicker when it purrs
          trunk(C.fur, { w: 0.205, top: 1.0, low: 0.5, zf: 0.3, zb: -0.4, rump: 0.96, waist: 0.56 }), cap(C.fur, [0, 0.84, 0.36], [0, 0.91, 0.66], 0.185, 0.14, { b: 'neck', k: 0.11 }),
          ell(C.cream, 0, 0.52, 0.02, 0.13, 0.1, 0.5, { paint: 1, soft: 0.04, rough: 0.01 }), ell(C.cream, 0, 0.68, 0.56, 0.12, 0.16, 0.14, { paint: 1, soft: 0.03, rough: 0.01 }), cap(C.night, [0, 1.03, 0.4], [0, 0.97, -0.55], 0.045, 0.04, { paint: 1, soft: 0.015, rough: 0.02 }),
          // head: a fine wedge, long cheeks
          xf([          ell(C.fur, 0, 1.33, 0.54, 0.145, 0.125, 0.14, { b: 'head', k: 0.05 }), cap(C.fur, [0, 1.3, 0.62], [0, 1.265, 0.72], 0.085, 0.052, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.075, 1.285, 0.58, 0.065, 0.06, 0.07, { b: 'head', k: 0.04 })), ell(C.cream, 0, 1.235, 0.7, 0.08, 0.05, 0.1, { paint: 1, soft: 0.02 }),
          both((s) => [cap(C.night, [s * 0.09, 1.34, 0.68], [s * 0.07, 1.24, 0.72], 0.011, 0.006, { paint: 1, soft: 0.005 }), cap(C.night, [s * 0.12, 1.35, 0.62], [s * 0.17, 1.36, 0.5], 0.011, 0.02, { paint: 1, soft: 0.005 })]), [-1, 0, 1].map((k) => cap(C.night, [k * 0.045, 1.46, 0.53], [k * 0.026, 1.405 + Math.abs(k) * 0.01, 0.655], 0.017, 0.004, { paint: 1, soft: 0.005 })),
          both((s) => [tufts(C.fur, [[[s * 0.11, 1.28, 0.55], [s * 0.16, -0.05, -0.05]], [[s * 0.1, 1.25, 0.55], [s * 0.12, -0.13, -0.02]]], 0.045, 'head', { shape: 'spike', c2: C.cream }),
            // ears forked like lightning
            web(C.night, [[[s * 0.05, 1.43, 0.55], [s * 0.1, 1.58, 0.5], [s * 0.15, 1.74, 0.44]], [[s * 0.1, 1.42, 0.56], [s * 0.15, 1.52, 0.52], [s * 0.2, 1.6, 0.47]], [[s * 0.14, 1.38, 0.52], [s * 0.21, 1.5, 0.48], [s * 0.3, 1.63, 0.41]]], { b: 'ear' + L(s), m: 'fur', th: 0.03, sag: 0.35, sub: 5 }), blade(C.inner, [s * 0.1, 1.43, 0.578], [s * 0.15, 1.58, 0.535], 0.03, { shape: 'leaf', n: [0, 0.2, 1], b: 'ear' + L(s), th: 0.006 })]),
          both((s) => [bolt(C.spark, [s * 0.06, 1.255, 0.73], [s * 0.32, 1.31, 0.67], 0.009, 'head', { n: 5, amp: 0.1, seed: 2 }), bolt(C.spark, [s * 0.06, 1.24, 0.73], [s * 0.3, 1.18, 0.68], 0.009, 'head', { n: 5, amp: 0.1, seed: 8 })])], 1.26, [0, 1.24, 0.5], [0, -0.32, 0.26]),
          // the hackles won't lie down
          range(9, (i, t) => blade(i % 2 ? C.fur2 : C.night, [0, 1.01 - t * 0.03, 0.62 - t * 0.95], [0, 1.17 - t * 0.05, 0.42 - t * 0.98], 0.055, { shape: 'spike', n: [1, 0, 0], b: t < 0.25 ? 'neck' : 'body', th: 0.022, m: 'fur' })), ruff([C.cream, C.fur], [0, 0.86, 0.55], [0, 0.1, 1], { n: 13, r0: 0.13, len: 0.17, w: 0.055, lay: 0.75, b: 'neck', shape: 'spike', m: 'fur', c2: C.fur }),
          // mid-stalk: one forepaw off the ground, the other three carrying
          legs4((n, sx, sz) => { const F = sz > 0, lift = F && sx > 0, z = lift ? 0.5 : F ? 0.27 : -0.42 - sx * 0.05, X = F ? 0.165 : 0.16, y = lift ? 0.17 : 0; return [lift ? [cap(C.fur, [0.13, 0.76, 0.32], [0.18, 0.5, 0.38], 0.115, 0.078, { b: n, k: 0.06 }), cap(C.fur, [0.18, 0.5, 0.38], [0.172, 0.3, 0.46], 0.075, 0.052, { b: n, k: 0.04 })] : beastLeg(C.fur, n, sx, F, { at: [X, z], h: F ? 0.76 : 0.8, r: F ? 0.092 : 0.088 }), paw(C.night, [sx * X, 0, z + (F ? 0.02 : 0)], 0.098, n, { claw: C.hot }).flat(9).filter(Boolean).map((q) => xf([q], 1, [0, 0, 0], [0, y, 0])), cap(C.night, [sx * X, 0.02 + y, z], [sx * X, 0.17 + y, z - (F ? 0.02 : 0.05)], 0.11, 0.075, { paint: 1, soft: 0.012, rough: 0.025 })]; }),
          xf([ // the cord, with a proper socket plug
          tube(C.fur, T, [0.085, 0.055, 0.036, 0.034, 0.034, 0.034, 0.036], { b: ['tail', 'tail', 'tail2', 'tail3', 'tail3'], c2: C.night, g: [0.4, 0.55], m: 'fur', seg: 40 }), range(4, (i, t) => halo(C.spark, lerp3([0.176, 0.76, -1.217], [0.095, 1.06, -1.13], t), 0.037, 0.009, 'tail3', { f: [-0.25, 1, 0.25], emit: 0.9, seg: 16 })),
          lathe(C.night2, [0.065, 1.13, -1.155], [0.02, 1.36, -1.22], [[0.036, 0], [0.045, 0.1], [0.095, 0.3], [0.105, 0.55], [0.1, 0.92], [0.085, 1], [0.001, 1]], { b: 'tail3', m: 'gloss', sx: 0.72, up: [1, 0, 0], c2: C.night }), both((s) => tube(C.metal, [[0.02 + s * 0.05, 1.355, -1.22], [-0.003 + s * 0.05, 1.49, -1.255]], 0.02, { b: 'tail3', m: 'gloss' })), bolt(C.hot, [-0.053, 1.5, -1.258], [0.047, 1.5, -1.258], 0.011, 'tail3', { n: 5, amp: 0.25, seed: 3 })], 1, [0, 0, 0], [0, -0.12, -0.16]),
        ],
        decals: [...xf([eyes('head', [0, 1.315, 0.55], 0.6, 0.12, 0.05, { style: 'jewel', iris: '#12a5c9', iris2: '#b8fbff', pw: 0.24, wide: 0.98, slant: 0.35, lid: 0.28, tilt: 0.3, lidC: C.fur }), nose('head', [0, 1.28, 0.7], 0.3, [0.018, 0.012, 0.01], C.night), wMouth('head', [0, 1.265, 0.7], -0.35, 0.026, 0.006)], 1.26, [0, 1.24, 0.5], [0, -0.32, 0.26]), coilOn('body', 0.2, 0.84, 0.2, 0.08, 1), coilOn('body', 0.17, 0.82, -0.03, 0.065, 3), coilOn('body', 0.15, 0.8, -0.22, 0.055, 5), coilOn('body', 0.17, 0.78, -0.42, 0.085, 2), coilOn('body', 0.2, 0.67, 0.12, 0.045, 0), coilOn('body', 0.14, 0.68, -0.12, 0.042, 4)],
      };
    },
  },

  raijaguar: {
    element: 'spark', stage: 3, plan: 'quad', speed: 3.6, habitat: ['rock', 'grass', 'forest'], awake: 'any', evo: { by: 'grow' },
    colors: { fur: '#2c2a63', fur2: '#17163c', gold: '#ffc23c', gold2: '#ff8f2a', cream: '#ffe9b4', copper: '#d97b45', copper2: '#7d3a26', skin2: '#fff1d0', spark: '#7fefff', hot: '#e2fdff', claw: '#e8ecf6', inner: '#8a5a8e' },
    build: (C) => {
      const bones = quadRig(0.26, 0.9, 0.5, -0.52, [0, 1.05, 0], { neck: { p: [0, 1.25, 0.55], parent: 'body' }, head: { p: [0, 1.38, 0.86], parent: 'neck' }, jaw: { p: [0, 1.28, 0.92], parent: 'head', mo: ['x', 0.04, 1.3] }, earL: { p: [-0.18, 1.6, 0.8], parent: 'head' }, earR: { p: [0.18, 1.6, 0.8], parent: 'head' }, tail: { p: [0, 1.1, -0.72], parent: 'body' }, tail2: { p: [0, 0.75, -1.2], parent: 'tail' }, tail3: { p: [0, 0.85, -1.7], parent: 'tail2' }, drums: { p: [0, 1.5, 0.2], parent: 'body', mo: [['py', 0.03, 1.5], ['z', 0.05, 0.9]] } });
      const D = range(7, (i, t) => { const a = -1.85 + t * 3.7; return [a, [Math.sin(a) * 0.98, 1.52 + Math.cos(a) * 0.98, 0.08]]; });
      const spiral = (z, y, r, turn) => both((s) => ({ kind: 'line', b: 'body', at: [0, y, z], dir: [s, 0.12, 0], pts: range(20, (i, t) => { const a = turn + t * 9.5, q = r * (0.12 + 0.88 * t); return [Math.cos(a) * q * -s, Math.sin(a) * q]; }), t: 0.0125, c: C.gold, emit: 0.85 }));
      return {
        bones, mat: 'fur', step: 0.053,
        prims: slim([
          // the storm cat: the dark has spread over its whole coat and the rosettes have become coils, wound with light. Seven copper drums ride over its shoulders; you hear it before you see it
          trunk(C.fur, { w: 0.37, top: 1.56, low: 0.72, zf: 0.4, zb: -0.56, rump: 1.43, waist: 0.6 }),
          ell(C.gold2, 0, 0.78, 0, 0.2, 0.14, 0.72, { paint: 1, soft: 0.06, rough: 0.03 }), ell(C.gold, 0, 1.0, 0.7, 0.18, 0.32, 0.12, { paint: 1, soft: 0.06, rough: 0.03 }), cap(C.fur2, [0, 1.5, 0.45], [0, 1.4, -0.65], 0.09, 0.08, { paint: 1, soft: 0.05, rough: 0.03 }),
          cap(C.fur, [0, 1.24, 0.46], [0, 1.36, 0.82], 0.33, 0.25, { b: 'neck', k: 0.16 }),
          // a broad head: heavy jaw, wide nose bridge
          xf([ell(C.fur, 0, 1.45, 0.86, 0.235, 0.18, 0.21, { b: 'head', k: 0.08 }), cap(C.fur, [0, 1.42, 0.98], [0, 1.375, 1.2], 0.135, 0.1, { b: 'head', k: 0.06 }), both((s) => [ell(C.fur, s * 0.17, 1.33, 0.88, 0.11, 0.12, 0.13, { b: 'head', k: 0.06 }), ell(C.cream, s * 0.066, 1.335, 1.215, 0.076, 0.062, 0.078, { b: 'head', k: 0.03 }), cap(C.fur2, [s * 0.045, 1.525, 1.08], [s * 0.2, 1.57, 0.93], 0.052, 0.036, { b: 'head', k: 0.03 })]),
          // the mouth stands open over two sabres; the left one is a stump
          ell('#1a0c22', 0, 1.275, 1.13, 0.1, 0.045, 0.16, { sub: 1, k: 0.02, b: 'head' }), cap(C.cream, [0, 1.225, 0.9], [0, 1.165, 1.16], 0.11, 0.062, { b: 'jaw', k: 0.03, c2: C.gold }), ell('#7a2540', 0, 1.225, 1.1, 0.06, 0.025, 0.13, { b: 'jaw' }), both((s) => [tube(C.claw, s > 0 ? [[0.068, 1.31, 1.235], [0.08, 1.17, 1.265], [0.07, 1.03, 1.215]] : [[-0.068, 1.31, 1.235], [-0.078, 1.24, 1.255], [-0.078, 1.185, 1.255]], s > 0 ? [0.034, 0.027, 0.002] : [0.034, 0.031, 0.02], { b: 'head', m: 'horn', c2: C.cream, sides: 8 }), tube(C.claw, [[s * 0.05, 1.19, 1.18], [s * 0.054, 1.29, 1.2]], [0.02, 0.002], { b: 'jaw', m: 'horn', sides: 6 }), range(3, (i) => gem(C.claw, [s * (0.082 + i * 0.004), 1.285, 1.13 - i * 0.05], [s * (0.084 + i * 0.004), 1.235, 1.13 - i * 0.05], 0.014, { sides: 4, tip: 0.05, b: 'head', m: 'horn' }))]),
          // an old burn across one eye
          range(3, (i) => cap(C.cream, [0.09 + i * 0.045, 1.6 - i * 0.015, 1.0 - i * 0.03], [0.12 + i * 0.045, 1.36 - i * 0.01, 1.08 - i * 0.05], 0.008, 0.004, { paint: 1, soft: 0.005 })),
          both((s) => cap(C.gold, [s * 0.07, 1.47, 1.09], [s * 0.085, 1.37, 1.13], 0.017, 0.006, { paint: 1, soft: 0.006, emit: 0.5 })), [-1, 0, 1].map((k) => cap(C.gold, [k * 0.075, 1.63, 0.86], [k * 0.034, 1.545 + Math.abs(k) * 0.015, 1.03], 0.022, 0.006, { paint: 1, soft: 0.006, emit: 0.5 })),
          both((s) => [cap(C.fur, [s * 0.17, 1.57, 0.8], [s * 0.25, 1.71, 0.75], 0.085, 0.04, { b: 'ear' + L(s), k: 0.04, scl: [1, 1, 0.5], o: [s * 0.17, 1.57, 0.8] }), s > 0 && ell(C.inner, 0.285, 1.66, 0.79, 0.045, 0.028, 0.08, { sub: 1, k: 0.01, b: 'earR' }), ell(C.inner, s * 0.215, 1.64, 0.82, 0.045, 0.06, 0.04, { paint: 1, soft: 0.012 }),
            tufts(C.fur2, [[[s * 0.19, 1.38, 0.84], [s * 0.2, -0.04, -0.12]], [[s * 0.18, 1.31, 0.84], [s * 0.17, -0.13, -0.1]], [[s * 0.2, 1.46, 0.8], [s * 0.19, 0.05, -0.13]]], 0.075, 'head', { shape: 'spike', c2: C.gold, g: [0.5, 1.2] }),
            [[1.36, 0.08, 0.02], [1.32, -0.08, 0.05]].map(([y, dy, dz], i) => bolt(C.spark, [s * 0.15, y, 1.17], [s * 0.46, y + dy * 1.4, 1.02 + dz], 0.012, 'head', { n: 7, amp: 0.075, seed: 3 + i, emit: 0.75 }))])], 1.3, [0, 1.36, 0.72], [0, -0.06, 0.05]),
          ruff([C.fur2, C.fur], [0, 1.32, 0.68], [0, 0.35, 1], { n: 19, r0: 0.27, len: 0.42, w: 0.11, lay: 0.6, b: 'neck', shape: 'spike', m: 'fur', c2: C.gold, g: [0.45, 1.1], emit2: 0.2 }), ruff([C.fur, C.fur2], [0, 1.24, 0.55], [0, 0.45, 1], { n: 20, r0: 0.33, len: 0.44, w: 0.13, lay: 0.72, b: 'neck', shape: 'spike', m: 'fur', c2: C.gold2, g: [0.55, 1.2], seed: 8 }),
          range(8, (i, t) => blade(i % 2 ? C.gold : C.fur2, [0, 1.5 - t * 0.12, 0.3 - t * 0.85], [0, 1.66 - t * 0.12, 0.08 - t * 0.87], 0.055, { shape: 'spike', n: [1, 0, 0], b: 'body', th: 0.022, m: 'fur', c2: C.gold2 })),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.46 : -0.52, x = sx * (F ? 0.3 : 0.27); return [beastLeg(C.fur, n, sx, F, { at: [Math.abs(x), F ? 0.44 : -0.54], h: F ? 1.12 : 1.16, r: F ? 0.158 : 0.145, c2: C.fur2 }),
            paw(C.fur2, [x, 0, F ? 0.51 : -0.53], 0.165, n, { claw: C.claw }), [0.3, 0.42].map((y) => halo(C.gold, [x, y - 0.03, F ? 0.47 : -0.63 - (y - 0.3) * 0.1], F ? 0.104 : 0.088, 0.014, n, { f: [0, 1, F ? 0.05 : -0.1], emit: 0.85, seg: 16, sides: 5 })),
            F ? null : tufts(C.fur2, [[[x, 0.38, z - 0.12], [0, 0.05, -0.17]]], 0.05, n, { shape: 'spike' })]; }),
          // the tail: a cable with lit windings, and a copper coil at the end
          tube(C.fur, [[0, 1.16, -0.68], [0, 0.95, -0.98], [0, 0.72, -1.25], [0, 0.72, -1.55], [0, 0.95, -1.78]], [0.11, 0.085, 0.075, 0.07, 0.05], { b: ['tail', 'tail', 'tail2', 'tail3'], m: 'fur', c2: C.fur2 }), [[0, 0.87, -1.08], [0, 0.775, -1.19], [0, 0.71, -1.32]].map((p, i) => halo(C.gold, p, 0.088, 0.013, 'tail2', { f: [0, -0.55 + i * 0.2, -1], emit: 0.8, seg: 18 })),
          coil(C.copper, [0, 0.83, -1.68], [0, 1.24, -1.98], (t) => 0.075 + 0.05 * Math.sin(t * Math.PI), 6, 0.02, 'tail3', { c2: C.gold }), orb(C.hot, [0, 1.3, -2.02], 0.07, { b: 'tail3', emit: 1.1, c2: C.spark }), tube(C.copper2, [[0, 0.9, -1.74], [0, 1.27, -2.0]], 0.035, { b: 'tail3', m: 'gloss' }),
          // the drums, and the lightning that ties them
          D.map(([a, p], i) => { const f = unit([Math.sin(a) * 0.35, Math.cos(a) * 0.2, 1]), q = (z) => add(p, f, z), R = i === 3 ? 0.2 : 0.165; return [lathe(C.copper, q(-0.1), q(0.1), [[0.001, 0], [R * 0.8, 0.0], [R * 0.86, 0.06], [R * 1.06, 0.5], [R * 0.86, 0.94], [R * 0.8, 1], [0.001, 1]], { b: 'drums', m: 'gloss', c2: C.copper, sides: 13 }), [-1, 1].map((k) => [orb(C.skin2, q(k * 0.1), [R * 0.76, R * 0.76, 0.012], { b: 'drums', rot: [-Math.asin(f[1]), Math.atan2(f[0], f[2]), 0], sides: 10 }), halo(C.gold, q(k * 0.092), R * 0.83, 0.016, 'drums', { f, emit: 0.35, seg: 16, sides: 4, m: 'gloss' })]),
            // three commas on each skin
            ringOf(3, (e) => { const x = unit(cross([0, 1, 0], f)), y = cross(f, x), P = (r, g) => add(add(q(0.112), x, Math.sin(g) * r), y, Math.cos(g) * r); return tube(C.fur, [P(R * 0.32, e), P(R * 0.52, e + 0.55), P(R * 0.6, e + 1.25)], [R * 0.17, R * 0.12, 0.002], { b: 'drums', up: f, flat: 0.2, seg: 8, sides: 6 }); })]; }),
          D.slice(1).map(([, p], i) => { const q = D[i][1], u = unit(add(p, q, -1)); return bolt(C.spark, add(q, u, 0.17), add(p, u, -0.17), 0.02, 'drums', { n: 4, amp: 0.22, seed: 4 + i }); }),
        ]),
        decals: [xf([eyes('head', [0, 1.455, 0.92], 0.66, 0.13, 0.036, { style: 'beast', white: C.gold, iris: C.spark, wide: 1.35, slant: 0.4, lid: 0.32, tilt: 0.5, lidC: C.fur2 }), nose('head', [0, 1.39, 1.2], 0.25, [0.046, 0.028, 0.02], '#141230')], 1.3, [0, 1.36, 0.72], [0, -0.06, 0.05]),
          spiral(0.36, 1.2, 0.125, 0.5), spiral(0.02, 1.2, 0.1, 2), spiral(-0.26, 1.16, 0.105, 4), spiral(-0.55, 1.17, 0.13, 1), spiral(0.16, 1.0, 0.075, 3), spiral(-0.12, 0.98, 0.075, 5), both((s) => [{ kind: 'line', b: 'legF' + L(s), at: [s * 0.24, 0.78, 0.46], dir: [s, 0, 0], pts: range(16, (i, t) => { const a = t * 9, q = 0.075 * (0.12 + 0.88 * t); return [Math.cos(a) * q, Math.sin(a) * q]; }), t: 0.011, c: C.gold, emit: 0.85 }])],
      };
    },
  },

  sparrowatt: {
    element: 'spark', stage: 1, plan: 'hop', speed: 2.4, habitat: ['path', 'grass', 'plot', 'meadow'], awake: 'day', next: ['falcohm', 'peavolt'],
    colors: { body: '#c98a4e', body2: '#7a4630', cap2: '#9c4a2c', cream: '#fff2d2', bar: '#ffd23e', night: '#33283f', beak: '#4a3a4c', foot: '#d98a5a', rubberdark: '#2e2c3c', ceramic: '#f3f0ea', copper: '#e08a4c', spark: '#7fefff', hot: '#fff3a0' },
    build: (C) => {
      const W = range(9, (i, t) => [-0.4 + t * 0.8, 0.075 + Math.pow((t - 0.5) * 2, 2) * 0.05, 0.05]);
      return {
        bones: { body: { p: [0, 0.3, 0] }, footL: { p: [-0.09, 0.12, 0.05], parent: 'body' }, footR: { p: [0.09, 0.12, 0.05], parent: 'body' }, armL: { p: [-0.25, 0.44, 0.02], parent: 'body' }, armR: { p: [0.25, 0.44, 0.02], parent: 'body' }, tail: { p: [0, 0.34, -0.24], parent: 'body' }, wire: { p: [0, 0.08, 0.05], parent: 'body', mo: ['z', 0.04, 9] }, tuft: { p: [0, 0.68, 0.06], parent: 'body' } },
        mat: 'fur',
        prims: [
          // a very fat sparrow that sat on a wire too long. The wire came down, and the sparrow never let go: it hops about with its perch
          ell(C.body, 0, 0.36, -0.01, 0.275, 0.255, 0.265, { b: 'body', c2: C.body2, gd: [0, 0.35, -1], gr: [0.35, 0.95] }), ell(C.body, 0, 0.52, 0.06, 0.215, 0.185, 0.2, { b: 'body', k: 0.12, c2: C.body2, gd: [0, 0.35, -1], gr: [0.35, 0.95] }),
          ell(C.cream, 0, 0.27, 0.19, 0.22, 0.2, 0.16, { paint: 1, soft: 0.05, rough: 0.02 }), ell(C.cap2, 0, 0.7, 0.04, 0.2, 0.115, 0.2, { paint: 1, soft: 0.015, rough: 0.012 }), both((s) => [ell(C.cream, s * 0.15, 0.5, 0.18, 0.1, 0.085, 0.12, { paint: 1, soft: 0.02 }), cap(C.bar, [s * 0.235, 0.545, 0.17], [s * 0.2, 0.495, 0.21], 0.016, 0.014, { paint: 1, soft: 0.005, emit: 0.3 }), cap(C.bar, [s * 0.2, 0.505, 0.21], [s * 0.235, 0.49, 0.18], 0.012, 0.012, { paint: 1, soft: 0.005, emit: 0.3 }), cap(C.bar, [s * 0.235, 0.49, 0.18], [s * 0.2, 0.425, 0.2], 0.016, 0.004, { paint: 1, soft: 0.005, emit: 0.3 })]),
          ell(C.body2, 0, 0.425, 0.27, 0.075, 0.032, 0.06, { paint: 1, soft: 0.02, rough: 0.012 }),
          tube(C.beak, [[0, 0.52, 0.235], [0, 0.512, 0.3], [0, 0.495, 0.345]], [0.044, 0.028, 0.002], { b: 'body', m: 'gloss', flat: 0.85 }),
          // a tuft that won't lie flat
          range(5, (i, t) => blade(i % 2 ? C.cap2 : C.bar, [(t - 0.5) * 0.09, 0.68, 0.06], [(t - 0.5) * 0.36, 0.85 - Math.abs(t - 0.5) * 0.16, 0.05], 0.03, { shape: 'spike', b: 'tuft', th: 0.012, sweep: (t - 0.5) * 0.3 })),
          // back feathers on end
          range(9, (i) => { const a = 2.2 + (i % 3) * 0.95, y = 0.56 - Math.floor(i / 3) * 0.1, r = 0.235; return blade(C.body2, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a) * (r + 0.09), y + 0.03, Math.cos(a) * (r + 0.09)], 0.05, { shape: 'spike', n: [Math.cos(a), 0.4, -Math.sin(a)], th: 0.02 }); }),
          both((s) => { const b = 'arm' + L(s); return [ell(C.body2, s * 0.262, 0.39, -0.02, 0.05, 0.12, 0.15, { b, k: 0.03, rot: [0.3, 0, s * 0.15] }), range(4, (i, t) => blade(i < 1 ? C.bar : C.body2, [s * 0.29, 0.44 - t * 0.1, 0.02 - t * 0.03], [s * (0.36 - t * 0.02), 0.3 - t * 0.06, -0.24 - t * 0.02], 0.05, { shape: 'feather', n: [s, 0.3, 0], b, th: 0.014, rim: C.cream, rimU: 0.94 })), blade(C.cream, [s * 0.3, 0.46, 0.06], [s * 0.335, 0.33, -0.08], 0.035, { shape: 'feather', n: [s, 0.3, 0], b, th: 0.012 })]; }),
          [-1, 0, 1].map((k) => blade(C.body2, [k * 0.03, 0.33, -0.23], [k * 0.1, 0.42, -0.47], 0.05, { shape: 'feather', n: [0, 1, 0.3], b: 'tail', th: 0.014, rim: C.bar, rimU: 0.9 })),
          // the wire: rubber, two ceramic bells, bare copper at the ends
          tube(C.rubberdark, W, 0.026, { b: 'wire', m: 'gloss', seg: 24, up: [0, 0, 1] }), both((s) => { const p = [s * 0.4, 0.125, 0.05], d = unit([s, 0.3, 0]); return [lathe(C.ceramic, add([s * 0.27, 0.096, 0.05], d, -0.02), add([s * 0.27, 0.096, 0.05], d, 0.11), [[0.027, 0], [0.06, 0.05], [0.066, 0.2], [0.034, 0.32], [0.032, 0.42], [0.053, 0.5], [0.058, 0.65], [0.03, 0.78], [0.045, 0.9], [0.026, 1]], { b: 'wire', m: 'gloss', sides: 14, sub: 2 }),
            [-1, 0, 1].map((k) => tube(C.copper, [p, add(p, [s * 0.06, 0.02 + k * 0.02, k * 0.02]), add(p, [s * 0.1, 0.045 + k * 0.05, k * 0.05])], [0.009, 0.008, 0.005], { b: 'wire', m: 'gloss', sides: 5 })), bolt(C.spark, add(p, [s * 0.09, 0.05, 0]), add(p, [s * 0.17, 0.2, 0.03]), 0.01, 'wire', { n: 4, amp: 0.2, seed: 3 + s })]; }),
          both((s) => [cap(C.foot, [s * 0.09, 0.17, 0.03], [s * 0.09, 0.11, 0.05], 0.022, 0.02, { b: 'foot' + L(s), m: 'scale' }), [-0.034, 0, 0.034].map((x) => tube(C.foot, [[s * 0.09 + x * 0.5, 0.115, 0.04], [s * 0.09 + x, 0.118, 0.085], [s * 0.09 + x, 0.07, 0.1], [s * 0.09 + x, 0.045, 0.07]], [0.015, 0.016, 0.014, 0.004], { b: 'foot' + L(s), m: 'scale', sides: 6, seg: 8 }))]),
        ],
        decals: [eyes('body', [0, 0.545, 0.1], 0.66, 0.05, 0.052, { style: 'jewel', c: '#1c1424', iris: '#4a2f5a', iris2: '#ffcf6a', wide: 0.92 })],
      };
    },
  },

  falcohm: {
    element: 'spark', stage: 2, plan: 'fly', flap: 'z', glide: true, speed: 4.6, habitat: ['rock', 'meadow', 'sand', 'grass'], awake: 'day', evo: { by: 'grow' },
    colors: { body: '#eef0f6', slate: '#3b4468', slate2: '#1f2542', bar: '#ffcf2e', copper: '#d97b45', visordark: '#141627', spark: '#6fe9ff', beak: '#ffb938', beak2: '#7a4a2a', tan: '#e9cfa0', red: '#d9483b', violet: '#7a4fc0', claw: '#262a44' },
    build: (C) => {
      const bones = { body: { p: [0, 1.15, 0] }, head: { p: [0, 1.6, 0.34], parent: 'body' }, tail: { p: [0, 0.95, -0.38], parent: 'body', mo: ['x', 0.05, 2] } };
      both((s) => { bones['wing' + L(s)] = { p: [s * 0.18, 1.32, 0.05], parent: 'body' }; bones['wing' + L(s) + '2'] = { p: [s * 0.8, 1.62, 0.02], parent: 'wing' + L(s) }; bones['leg' + L(s)] = { p: [s * 0.12, 0.92, -0.05], parent: 'body' }; });
      const P = [[0.17, 1.34, 0.08], [0.48, 1.58, -0.02], [0.82, 1.62, 0.1], [1.3, 1.9, -0.12]], along = (t) => { const x = t * 3, i = Math.min(2, Math.floor(x)); return lerp3(P[i], P[i + 1], x - i); };
      const res = (a, b, r, bone) => [lathe(C.tan, a, b, [[r * 0.6, 0], [r, 0.08], [r, 0.25], [r * 0.82, 0.36], [r * 0.82, 0.64], [r, 0.75], [r, 0.92], [r * 0.6, 1]], { b: bone, m: 'gloss', sides: 12, sub: 2 }), [[0.17, C.red], [0.4, C.violet], [0.55, C.slate], [0.83, C.bar]].map(([t, c]) => halo(c, lerp3(a, b, t), r * (t > 0.3 && t < 0.7 ? 0.84 : 1.0), r * 0.17, bone, { f: add(b, a, -1), emit: 0, m: 'gloss', seg: 14 }))];
      return {
        bones, mat: 'fur',
        prims: [
          // a falcon that is pure resistance: wings like switchblades, a dark visor with one line of light, and the sign of the ohm for a crest
          xf([ell(C.body, 0, 1.16, 0.02, 0.2, 0.24, 0.32, { b: 'body', rot: [-0.55, 0, 0] }), ell(C.body, 0, 1.28, 0.16, 0.2, 0.18, 0.19, { b: 'body', k: 0.1 }), cap(C.slate, [0, 1.06, -0.18], [0, 0.94, -0.42], 0.15, 0.06, { b: 'body', k: 0.1 }), ell(C.slate, 0, 1.36, -0.12, 0.21, 0.2, 0.42, { paint: 1, soft: 0.03, rot: [-0.55, 0, 0], rough: 0.015 }),
          ell(C.slate, 0, 1.04, 0.16, 0.24, 0.16, 0.2, { paint: 1, pat: 'stripe', axis: [0, 1, -0.4], freq: 15, duty: 0.35, warp: 0.6, soft: 0.05 }),
          cap(C.body, [0, 1.38, 0.18], [0, 1.52, 0.28], 0.15, 0.13, { b: 'body', k: 0.08 })], 1.34, [0, 1.2, 0.02]),
          xf([ell(C.body, 0, 1.56, 0.3, 0.145, 0.13, 0.165, { b: 'head', k: 0.06 }), ell(C.slate, 0, 1.69, 0.22, 0.17, 0.09, 0.22, { paint: 1, soft: 0.012 }),
          // the visor
          ell(C.visordark, 0, 1.585, 0.34, 0.152, 0.05, 0.135, { b: 'head', k: 0.012, m: 'gloss' }), both((s) => tube(C.spark, [[s * 0.012, 1.585, 0.478], [s * 0.075, 1.59, 0.458], [s * 0.13, 1.602, 0.4], [s * 0.152, 1.615, 0.33]], [0.006, 0.013, 0.012, 0.003], { b: 'head', emit: 1.2, sides: 6 })), both((s) => blade(C.visordark, [s * 0.13, 1.6, 0.33], [s * 0.2, 1.68, 0.08], 0.036, { shape: 'sword', n: [s, 0.2, 0], b: 'head', m: 'gloss' })),
          both((s) => cap(C.slate, [s * 0.09, 1.52, 0.42], [s * 0.1, 1.43, 0.36], 0.022, 0.006, { paint: 1, soft: 0.006 })),
          tube(C.beak, [[0, 1.545, 0.42], [0, 1.54, 0.5], [0, 1.5, 0.555], [0, 1.44, 0.56]], [0.052, 0.042, 0.024, 0.002], { b: 'head', m: 'gloss', c2: C.beak2 }),
          // the ohm
          tube(C.bar, range(23, (i, t) => { const a = -2.55 + t * 5.1; return [Math.sin(a) * 0.17, 1.86 + Math.cos(a) * 0.17, 0.17 - Math.cos(a) * 0.03]; }), 0.026, { b: 'head', m: 'gloss', emit: 0.35, seg: 40, sides: 8 }), both((s) => tube(C.bar, [[s * 0.094, 1.725, 0.195], [s * 0.1, 1.69, 0.19], [s * 0.15, 1.69, 0.18], [s * 0.235, 1.7, 0.16]], [0.026, 0.026, 0.024, 0.014], { b: 'head', m: 'gloss', emit: 0.35, up: [0, 0, 1] }))], 1.55, [0, 1.46, 0.24], [0, 0.08, 0.08]),
          // breastplate: rows of short blades, each edged with a live wire
          range(4, (k) => { const n = [9, 9, 7, 5][k], y = 1.5 - k * 0.12, z = 0.24 - k * 0.055, rx = [0.25, 0.305, 0.32, 0.29][k], rz = [0.235, 0.275, 0.29, 0.28][k]; return range(n, (i, t) => { const a = (-1.35 + t * 2.7) * (1 - k * 0.06), d = [Math.sin(a), 0, Math.cos(a)], p = [d[0] * rx, y + Math.abs(a) * 0.03, z + d[2] * rz]; return blade((i + k) % 2 ? C.slate : C.body, p, add(p, [d[0] * 0.08, -0.22, d[2] * 0.08 - 0.02]), 0.14, { shape: 'sword', n: add(d, [0, 0.3, 0]), b: 'body', m: 'gloss', c2: (i + k) % 2 ? C.slate2 : C.tan, rim: C.bar, rimE: 0.5, rimU: 0.95, th: 0.022, seg: 5 }); }); }), both((s) => blade(C.slate, [s * 0.2, 1.56, 0.12], [s * 0.42, 1.38, 0.02], 0.2, { shape: 'sword', n: [s * 0.5, 1, 0.6], b: 'body', m: 'gloss', c2: C.slate2, rim: C.bar, rimE: 0.5, rimU: 0.95, th: 0.03, cup: -0.25 })),
          // wings: folding blades on a copper hinge
          both((s) => { const b1 = 'wing' + L(s), b2 = b1 + '2', N = [s * 0.05, 0.5, 1]; return [
            range(10, (i, t) => { const a = along(0.1 + t * 0.9), k = Math.pow(t, 1.3), e = [a[0] + 0.05 + k * 0.62, a[1] - 0.72 + k * 0.92, a[2] - 0.34 - k * 0.08]; return blade(i % 3 === 2 ? C.body : C.slate, mir(s, a), mir(s, e), 0.115, { shape: 'sword', n: N, b: t > 0.6 ? b2 : b1, c2: C.slate2, rim: C.bar, rimE: 0.55, rimU: 0.96, th: 0.012, sweep: s * -0.07, m: 'gloss' }); }),
            range(9, (i, t) => { const a = along(0.04 + t * 0.9), k = t * t; return blade(C.body, add(mir(s, a), [0, 0.012, 0.024]), mir(s, [a[0] + 0.02 + k * 0.32, a[1] - 0.36 + k * 0.42, a[2] - 0.14]), 0.1, { shape: 'sword', n: N, b: t > 0.6 ? b2 : b1, th: 0.014, m: 'gloss', c2: C.tan }); }),
            tube(C.slate, P.map((p) => mir(s, p)), [0.07, 0.06, 0.05, 0.012], { b: [b1, b1, b2, b2], m: 'gloss', up: [0, 0, 1] }), orb(C.copper, mir(s, add(P[2], [0, 0, 0.03])), [0.075, 0.075, 0.05], { b: b2, m: 'gloss' }), halo(C.bar, mir(s, add(P[2], [0, 0, 0.055])), 0.05, 0.012, b2, { emit: 0.8, seg: 16 })]; }),
          // a tail of three: the middle one reads like a resistor
          both((s) => [0, 1].map((k) => blade(k ? C.slate : C.body, [s * (0.05 + k * 0.03), 0.95, -0.38], [s * (0.2 + k * 0.16), 0.68 + k * 0.08, -0.98 - k * 0.16], 0.075, { shape: 'sword', n: [s * 0.1, 1, 0.3], b: 'tail', c2: C.slate2, rim: C.bar, rimE: 0.55, rimU: 0.96, m: 'gloss', th: 0.012 }))), blade(C.tan, [0, 0.96, -0.38], [0, 0.62, -1.12], 0.085, { shape: 'sword', n: [0, 1, 0.4], b: 'tail', m: 'gloss', pal: [C.tan, C.tan, C.tan, C.red, C.red, C.tan, C.violet, C.violet, C.tan, C.slate, C.slate, C.tan, C.tan, C.bar, C.bar, C.tan, C.tan], seg: 34, th: 0.014 }),
          both((s) => { const b = 'leg' + L(s), x = s * 0.18; return [cap(C.body, [s * 0.14, 1.0, -0.04], [x, 0.74, 0.05], 0.155, 0.075, { b, k: 0.07 }), range(5, (i, t) => { const a = -1.2 + t * 2.4, d = [Math.sin(a) * s, 0, Math.cos(a)]; return blade(i % 2 ? C.slate : C.body, add([s * 0.155, 0.96, -0.01], d, 0.1), add([x, 0.7, 0.05], d, 0.12), 0.1, { shape: 'sword', n: d, b, m: 'gloss', c2: i % 2 ? C.slate2 : C.tan, th: 0.018, seg: 6 }); }), res([x, 0.74, 0.05], [x, 0.45, -0.04], 0.06, b), xf(talon(C.beak, [x, 0.17, -0.02], 0.27, b, C.claw), 1, [0, 0, 0], [0, 0.28, 0]), range(2, (i) => gem(C.claw, [x, 0.6 - i * 0.09, -0.06], [x, 0.62 - i * 0.09, -0.19], 0.03, { b, sides: 4, tip: 0.05, m: 'horn' }))]; }),
        ],
        decals: [],
      };
    },
  },

  peavolt: {
    element: 'spark', stage: 2, plan: 'biped', speed: 1.7, habitat: ['meadow', 'path', 'forest', 'plot'], awake: 'any', evo: { by: 'item', need: 'Copper Coil' },
    colors: { body: '#1f7f9c', body2: '#1c3f86', violet: '#5b3a9e', cream: '#fbf1dc', copper: '#d8793f', copper2: '#8a3f26', glass: '#fff0b8', hot: '#ffc93e', leafc: '#1fa08c', beak: '#f0c987', night: '#1a1c3a' },
    build: (C) => {
      const bones = bipedRig(0.1, 0.62, [0, 0.78, 0], [0.22, 0.9, 0], { neck: { p: [0, 0.95, 0.16], parent: 'body' }, head: { p: [0, 1.38, 0.28], parent: 'neck' }, crown: { p: [0, 1.47, 0.26], parent: 'head' }, fan: { p: [0, 0.82, -0.26], parent: 'body', mo: [['x', 0.025, 1.1], ['z', 0.02, 0.8]] }, fan2: { p: [0, 0.82, -0.24], parent: 'body', mo: [['x', 0.03, 1.3, 1], ['z', 0.03, 1.0, 1]] } });
      const F = (a, r, z = 0) => [Math.sin(a) * r, 0.82 + Math.cos(a) * r * 0.98, -0.27 - r * 0.24 + z];
      const row = (n, amax, r, w, br, b, z) => range(n, (i, t) => { const a = -amax + t * 2 * amax, tip = F(a, r, z), d = [Math.sin(a), Math.cos(a), -0.12]; return [
        blade(C.leafc, F(a, 0.16, z), F(a, r + br * 3.2, z - 0.03), w, { shape: (t2) => (t2 < 0.55 ? 0.12 + t2 * 0.35 : 0.3 + 0.7 * Math.sin((t2 - 0.55) / 0.45 * Math.PI)), n: [0, 0.2, 1], b, m: 'irid', c2: C.violet, g: [0.55, 0.95], rim: C.copper, rimU: 0.97, th: 0.008, seg: 8 }),
        tube(C.copper, [F(a, 0.14, z + 0.015), F(a, r * 0.6, z + 0.015), F(a, r, z + 0.02)], [0.016, 0.013, 0.012], { b, m: 'gloss', sides: 4, seg: 5 }), coil(C.copper, F(a, r * 0.66, z + 0.018), F(a, r * 0.86, z + 0.02), 0.028, 3, 0.009, b, { c2: C.hot, seg: 18, sides: 3 }), bulb(C, add(tip, [0, 0, 0.02]), d, br, b)]; });
      return {
        step: 0.042, bones, mat: 'irid',
        prims: slim([
          // the sparrow found out about beauty: a peacock whose tail is a chandelier. Every eye is a lamp, every quill is wound with copper
          ell(C.body, 0, 0.8, 0, 0.2, 0.21, 0.29, { b: 'body', rot: [-0.25, 0, 0], c2: C.body2, gd: [0, 0.2, -1] }), chain(C.body, [[0, 0.9, 0.14], [0, 1.08, 0.27], [0, 1.24, 0.25], [0, 1.38, 0.27]], 0.155, 0.068, (i) => ({ b: i ? 'neck' : 'body', k: 0.09, c2: C.body2 })), ell(C.body2, 0, 1.42, 0.295, 0.085, 0.083, 0.1, { b: 'head', k: 0.05 }),
          both((s) => [ell(C.cream, s * 0.06, 1.415, 0.35, 0.05, 0.036, 0.06, { paint: 1, soft: 0.008, m: 'fur' }), cap(C.night, [s * 0.05, 1.425, 0.39], [s * 0.1, 1.44, 0.26], 0.014, 0.004, { paint: 1, soft: 0.005 })]), tube(C.beak, [[0, 1.41, 0.37], [0, 1.4, 0.45], [0, 1.365, 0.485]], [0.032, 0.022, 0.002], { b: 'head', m: 'gloss' }),
          // a collar of copper wire
          coil(C.copper, [0, 1.12, 0.265], [0, 1.27, 0.25], (t) => 0.147 - t * 0.03, 5, 0.014, 'neck', { c2: C.hot }), ruff([C.body2, C.leafc], [0, 0.99, 0.18], [0, 0.75, 0.6], { n: 15, r0: 0.13, len: 0.2, w: 0.06, lay: 0.85, shape: 'feather', b: 'body', m: 'irid', c2: C.violet, rim: C.copper, rimU: 0.94 }),
          // crest: five little lamps
          range(5, (i, t) => { const a = -0.75 + t * 1.5, p = [0, 1.48, 0.27], e = [Math.sin(a) * 0.19, 1.48 + Math.cos(a) * 0.2, 0.2 - Math.cos(a) * 0.02]; return [tube(C.copper, [p, lerp3(p, e, 0.5), e], 0.008, { b: 'crown', m: 'gloss', sides: 5 }), orb(C.glass, add(e, [Math.sin(a) * 0.025, Math.cos(a) * 0.025, 0]), 0.031, { b: 'crown', m: 'gloss', c2: C.hot, emit: 0.7, sides: 10 })]; }),
          // the chandelier
          row(13, 1.62, 1.34, 0.125, 0.066, 'fan', -0.05), row(10, 1.42, 1.02, 0.105, 0.056, 'fan2', 0.03), row(7, 1.15, 0.7, 0.09, 0.046, 'fan', 0.1),
          range(11, (i, t) => { const a = -1.5 + t * 3.0; return blade(C.body2, F(a, 0.05, 0.12), F(a, 0.46, 0.16), 0.085, { shape: 'feather', n: [0, 0.2, 1], b: 'fan', m: 'irid', c2: C.leafc, th: 0.012, seg: 9, rim: C.copper, rimU: 0.95 }); }),
          // folded wings, barred like windings
          both((s) => { const b = 'arm' + L(s); return [ell(C.body2, s * 0.195, 0.86, 0.02, 0.045, 0.11, 0.16, { b, k: 0.04, rot: [-0.3, 0, 0] }), range(6, (i, t) => blade(i % 2 ? C.copper2 : C.copper, [s * 0.225, 0.93 - t * 0.13, 0.06 - t * 0.02], [s * (0.235 - t * 0.02), 0.74 - t * 0.05, -0.36 - t * 0.03 + i * 0.01], 0.05, { shape: 'feather', n: [s, 0.25, 0], b, m: 'gloss', band: C.cream, bands: 5, th: 0.012 }))]; }),
          both((s) => { const b = 'leg' + L(s); return [cap(C.body2, [s * 0.09, 0.68, 0], [s * 0.11, 0.48, 0.04], 0.095, 0.045, { b, k: 0.05 }), cap(C.beak, [s * 0.11, 0.48, 0.04], [s * 0.115, 0.1, 0], 0.024, 0.021, { b, m: 'scale' }), coil(C.copper, [s * 0.112, 0.36, 0.025], [s * 0.114, 0.22, 0.012], 0.034, 4, 0.009, b), talon(C.beak, [s * 0.115, 0.09, 0], 0.15, b, C.night)]; }),
        ]),
        decals: [eyes('head', [0, 1.43, 0.31], 0.95, 0.1, 0.026, { style: 'jewel', iris: '#c9702c', iris2: '#ffe28a', wide: 0.95, lash: C.night })],
      };
    },
  },

  arcstag: {
    element: 'spark', stage: 1, single: true, plan: 'quad', speed: 2.4, habitat: ['forest', 'rock', 'scorch'], awake: 'night',
    colors: { shell: '#23233a', shell2: '#0f0f1e', plum: '#4a3a86', brass: '#dda63e', brass2: '#7d5320', spark: '#8ff2ff', hot: '#e9feff', amber: '#ffb02e', under: '#5c4a5a' },
    build: (C) => {
      const bones = { ...quadRig(0.3, 0.62, 0.42, -0.5, [0, 0.75, 0]), legML: { p: [-0.34, 0.6, -0.05], parent: 'body', mo: ['x', 0.03, 2.1] }, legMR: { p: [0.34, 0.6, -0.05], parent: 'body', mo: ['x', 0.03, 2.1, 3] }, head: { p: [0, 0.98, 0.74], parent: 'body' }, jawL: { p: [-0.17, 1.08, 0.95], parent: 'head', mo: ['y', 0.05, 1.5] }, jawR: { p: [0.17, 1.08, 0.95], parent: 'head', mo: ['y', -0.05, 1.5] }, antL: { p: [-0.27, 0.98, 0.98], parent: 'head' }, antR: { p: [0.27, 0.98, 0.98], parent: 'head' }, arc: { p: [0, 1.7, 1.5], parent: 'head', mo: [['s', 0.06, 31], ['px', 0.012, 27]] } };
      const J = [[0.17, 1.08, 0.95], [0.42, 1.14, 1.18], [0.56, 1.36, 1.4], [0.5, 1.68, 1.5], [0.27, 1.88, 1.5]];
      const trace = (y, z, pts, dots) => both((s) => [{ kind: 'line', b: 'body', at: [s * 0.2, y, z], dir: [s * 0.62, 1, -0.1], up: [0, 0, 1], pts: pts.map(([u, v]) => [-s * u, v]), t: 0.012, c: C.brass, emit: 0.25 }, dots.map(([u, v]) => ({ kind: 'spot', b: 'body', at: [s * 0.2, y, z], dir: [s * 0.62, 1, -0.1], up: [0, 0, 1], u: -s * u, v, r: [0.026, 0.026, 0.02], c: C.hot, emit: 0.9 }))]);
      return {
        bones, mat: 'gloss',
        prims: [
          // a stag beetle built like an old instrument, black and brass; its jaws are a spark gap, and the lightning stands between them as long as it likes
          ell(C.shell, 0, 0.86, -0.42, 0.47, 0.36, 0.72, { b: 'body', rot: [0.12, 0, 0], c2: C.plum, gd: [0, 1, -0.4], gr: [0.7, 1.15] }), ell(C.under, 0, 0.62, -0.35, 0.36, 0.2, 0.68, { b: 'body', k: 0.03, c2: C.shell2 }),
          // the seam between the wing cases, and a shield-shaped scutellum
          tube(C.brass, [[0, 1.21, 0.1], [0, 1.245, -0.3], [0, 1.16, -0.75], [0, 0.93, -1.09]], [0.016, 0.018, 0.016, 0.006], { b: 'body', m: 'gloss' }), gem(C.brass, [0, 1.17, 0.2], [0, 1.225, -0.09], 0.1, { sides: 4, turn: 0.5, sx: 1, up: [0, 1, 0], tip: 0.2, b: 'body', m: 'gloss', c2: C.brass2 }),
          both((s) => tube(C.brass, [[s * 0.4, 0.98, 0.1], [s * 0.475, 0.88, -0.25], [s * 0.455, 0.78, -0.65], [s * 0.26, 0.74, -1.02], [s * 0.02, 0.74, -1.14]], [0.02, 0.026, 0.026, 0.024, 0.012], { b: 'body', m: 'gloss' })),
          // thorax plate with a brass rim
          ell(C.shell, 0, 0.95, 0.34, 0.5, 0.34, 0.3, { b: 'body', k: 0.015, c2: C.plum, gr: [0.6, 1.2] }), ell(C.shell2, 0, 0.7, 0.3, 0.42, 0.24, 0.34, { b: 'body', k: 0.05 }), both((s) => [ell(C.shell, s * 0.36, 0.95, 0.44, 0.2, 0.2, 0.2, { b: 'body', k: 0.06 }), range(3, (i) => gem(i === 1 ? C.brass2 : C.shell2, [s * (0.46 + i * 0.012), 1.05 - i * 0.15, 0.36 - i * 0.03], [s * (0.68 - i * 0.03), 1.1 - i * 0.16, 0.2 - i * 0.05], 0.085 - i * 0.012, { sides: 5, sx: 1.3, up: [0, 1, 0.2], tip: i === 1 && s > 0 ? 0.7 : 0.15, b: 'body', m: 'horn', c2: C.brass }))]), tube(C.brass, range(17, (i, t) => { const a = -1.75 + t * 3.5; return [Math.sin(a) * 0.49, 0.95 + Math.cos(a) * 0.335, 0.24]; }), 0.024, { b: 'body', m: 'gloss', seg: 40 }), both((s) => [orb(C.amber, [s * 0.2, 1.245, 0.44], [0.05, 0.03, 0.06], { b: 'body', emit: 0.7, sides: 12 }), halo(C.brass, [s * 0.2, 1.25, 0.44], 0.062, 0.012, 'body', { f: [s * 0.35, 1, 0.3], emit: 0, m: 'gloss', seg: 18 }), gem(C.brass, [s * 0.4, 0.93, 0.36], [s * 0.6, 0.98, 0.5], 0.06, { sides: 5, tip: 0.2, b: 'body', m: 'gloss' })]),
          // the head: wide and square, like a helmet
          ell(C.shell, 0, 0.99, 0.75, 0.31, 0.19, 0.24, { b: 'head', k: 0.02, c2: C.plum, gr: [0.6, 1.2] }), both((s) => [ell(C.shell, s * 0.2, 1.04, 0.86, 0.13, 0.12, 0.14, { b: 'head', k: 0.05 }), ell(C.shell2, s * 0.25, 0.97, 0.8, 0.1, 0.1, 0.12, { b: 'head', k: 0.04 })]), tube(C.brass, [[-0.24, 1.13, 0.82], [-0.1, 1.185, 0.88], [0, 1.15, 0.94], [0.1, 1.185, 0.88], [0.24, 1.13, 0.82]], 0.022, { b: 'head', m: 'gloss' }), gem(C.brass, [0, 1.12, 0.92], [0, 1.27, 1.04], 0.045, { sides: 6, tip: 0.2, b: 'head', m: 'gloss' }), ell(C.brass, 0, 0.9, 0.98, 0.09, 0.05, 0.06, { b: 'head', k: 0.02 }), both((s) => tube(C.under, [[s * 0.06, 0.87, 0.98], [s * 0.1, 0.78, 1.06], [s * 0.05, 0.72, 1.08]], [0.022, 0.022, 0.012], { b: 'head', sides: 6 })),
          // the jaws
          both((s) => { const b = 'jaw' + L(s); return [tube(C.shell, J.map((p) => mir(s, p)), [0.165, 0.16, 0.13, 0.092, 0.045], { b, m: 'horn', seg: 30, sides: 12, c2: C.plum, up: [0, 1, 0] }), tube(C.brass, J.map((p, i) => mir(s, add(p, [i > 1 ? 0.115 - i * 0.012 : 0.04, i > 2 ? 0.05 : -0.02, i > 1 ? -0.02 : 0.125]))), [0.02, 0.028, 0.026, 0.02, 0.008], { b, m: 'gloss', seg: 26, sides: 6 }),
            [0.18, 0.4, 0.6].map((t) => { const x = t * 4, i = Math.floor(x), p = lerp3(J[i], J[i + 1], x - i), d = add(J[i + 1], J[i], -1); return halo(C.brass, mir(s, p), 0.168 - t * 0.09, 0.022, b, { f: mir(s, d), emit: 0, m: 'gloss', seg: 20 }); }),
            [[[0.52, 1.36, 1.38], [-0.27, 0.05, 0.06], 0.07], [[0.4, 1.17, 1.2], [-0.24, 0.1, 0.1], 0.075], [[0.55, 1.53, 1.44], [-0.17, 0.04, 0.03], 0.05]].map(([a, d, w], i) => gem(C.brass, mir(s, a), mir(s, add(a, d, i === 1 && s < 0 ? 0.6 : 1)), w, { sides: 6, tip: i === 1 && s < 0 ? 0.6 : 0.1, b, m: 'horn', c2: i === 1 && s < 0 ? C.brass2 : C.hot })), range(3, (i) => gem(C.brass2, mir(s, [0.44 + i * 0.09, 1.1 + i * 0.13, 1.28 + i * 0.09]), mir(s, [0.56 + i * 0.1, 1.05 + i * 0.13, 1.33 + i * 0.09]), 0.04, { sides: 5, tip: 0.1, b, m: 'horn', c2: C.brass })), orb(C.brass, mir(s, [0.25, 1.89, 1.5]), 0.075, { b, m: 'gloss' }), halo(C.hot, mir(s, [0.2, 1.895, 1.5]), 0.045, 0.012, b, { f: [1, 0, 0], emit: 1, seg: 16 })]; }),
          // the arc
          bolt(C.hot, [-0.18, 1.895, 1.5], [0.18, 1.895, 1.5], 0.03, 'arc', { n: 6, amp: 0.16, seed: 4 }), bolt(C.spark, [-0.18, 1.88, 1.5], [0.18, 1.88, 1.5], 0.016, 'arc', { n: 7, amp: 0.22, seed: 9 }), bolt(C.spark, [-0.25, 1.42, 1.43], [0.25, 1.42, 1.43], 0.02, 'arc', { n: 8, amp: 0.13, seed: 5 }), bolt(C.spark, [0.04, 1.9, 1.5], [0.02, 2.14, 1.52], 0.013, 'arc', { n: 4, amp: 0.2, seed: 6 }),
          both((s) => { const b = 'ant' + L(s); return [tube(C.brass, [[s * 0.27, 0.98, 0.95], [s * 0.46, 0.96, 1.06], [s * 0.6, 1.02, 1.02]], [0.02, 0.018, 0.016], { b, m: 'gloss', sides: 6 }), [0, 1, 2].map((i) => blade(C.brass, [s * (0.58 + i * 0.03), 1.01 + i * 0.03, 1.02], [s * (0.68 + i * 0.045), 0.95 + i * 0.07, 1.16], 0.035, { shape: 'fin', n: [0, 1, 0], b, m: 'gloss', th: 0.014 }))]; }),
          // six legs: thigh, shin with thorns, hooked foot
          [['FL', -1, 0.36, 0.5], ['FR', 1, 0.36, 0.5], ['ML', -1, -0.05, -0.02], ['MR', 1, -0.05, -0.02], ['BL', -1, -0.45, -0.62], ['BR', 1, -0.45, -0.62]].map(([n, s, z, dz]) => { const b = 'leg' + n, z2 = z + dz * 0.45, z3 = z + dz * 0.75; return [tube(C.shell, [[s * 0.26, 0.62, z], [s * 0.5, 0.74, z + dz * 0.2], [s * 0.68, 0.72, z2]], [0.14, 0.135, 0.085], { b, m: 'gloss' }), orb(C.brass, [s * 0.69, 0.71, z2], 0.088, { b, m: 'gloss', sides: 12 }), tube(C.shell, [[s * 0.69, 0.71, z2], [s * 0.79, 0.42, z3 - dz * 0.05], [s * 0.82, 0.12, z3]], [0.082, 0.072, 0.046], { b, m: 'gloss', c2: C.shell2, up: [0, 0, 1] }), [0.35, 0.62].map((t) => gem(C.brass, lerp3([s * 0.72, 0.66, z2], [s * 0.82, 0.14, z3], t), add(lerp3([s * 0.72, 0.66, z2], [s * 0.82, 0.14, z3], t), [s * 0.13, 0.05, 0]), 0.026, { sides: 5, tip: 0.1, b, m: 'gloss' })), [-1, 1].map((q) => tube(C.brass, [[s * 0.82, 0.12, z3], [s * 0.89, 0.05, z3 + q * 0.07], [s * 0.93, 0.012, z3 + q * 0.11]], [0.032, 0.026, 0.004], { b, m: 'gloss', sides: 6 }))]; }),
        ],
        decals: [eyes('head', [0, 1.02, 0.78], 1.05, 0.12, 0.05, { style: 'glow', iris: C.amber, emit: 0.9, wide: 1.25, slant: 0.35 }),
          trace(1.02, -0.18, [[-0.02, 0.2], [-0.02, 0.05], [0.06, -0.03], [0.06, -0.22]], [[-0.02, 0.2], [0.06, -0.22]]), trace(1.0, -0.42, [[-0.1, 0.24], [-0.1, 0.0], [-0.02, -0.08], [-0.02, -0.3]], [[-0.02, -0.3]]), trace(1.0, -0.5, [[0.16, 0.25], [0.16, 0.02], [0.08, -0.06], [0.08, -0.2]], [[0.16, 0.25], [0.08, -0.2]])],
      };
    },
  },
  galvanaga: {
    element: 'spark', stage: 1, single: true, legend: true, plan: 'float', hover: 0.7, speed: 1.6, habitat: ['rock', 'scorch', 'path'], awake: 'any',
    colors: { skin: '#27305e', skin2: '#4d63a8', belly: '#e9c79a', cop: '#d9783a', cop2: '#7a3420', cop3: '#ffc08a', verd: '#4fb3a0', verd2: '#1f6a68', gold: '#ffd05a', gold2: '#a8641c', arc: '#7ff0ff', arc2: '#e6fdff', dark: '#151833', eye: '#9ff6ff' },
    build: (C) => {
      const R = rnd(4), TAU = Math.PI * 2;
      // the tail is a winding: three and a half turns round nothing, from the hips down to just above the ground
      const H = (t) => { const a = 0.6 + t * TAU * 3.4, r = 0.06 + 1.08 * Math.sin(Math.min(1, t * 2.1) * Math.PI * 0.5) - Math.max(0, t - 0.75) * 0.9, y = 2.72 - 2.52 * Math.pow(t, 0.9); return [Math.sin(a) * r, y, Math.cos(a) * r - 0.1]; };
      const rad = (t) => 0.31 * (1 - Math.pow(t, 2.2) * 0.82), N = 64, hb = ['body', 'h1', 'h2', 'h3', 'h4'];
      const wind = (c, at, R0, r, n, b, o = {}) => { const z = unit(o.f || [0, 0, 1]), x = unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x), s = o.s || 1; return tube(c, range(n * 9, (i, t) => { const a = t * n * TAU, q = R0 * (1 - t * 0.92); return add(add(add(at, x, Math.sin(a) * q * s), y, Math.cos(a) * q), z, t * (o.up || 0)); }), (t) => r * (1 - t * 0.35), { b, m: 'gloss', c2: o.c2, sides: 5, seg: n * 13, ...(o.x || {}) }); };
      // six arms: shoulder, elbow, hand (right side), and the way the palm looks
      const A = [[[0.42, 3.58, 0.08], [1.0, 3.3, 0.36], [0.52, 3.12, 0.98], [-0.9, 0.15, 0.2]], [[0.46, 3.42, -0.02], [1.28, 3.28, 0.0], [1.72, 3.92, 0.3], [0, 1, 0.1]], [[0.4, 3.68, -0.08], [1.05, 4.08, -0.18], [1.22, 4.95, 0.02], [0, 1, 0.2]]];
      const arm = (s, k) => { const [sh, el, ha, pf] = A[k].map((p) => mir(s, p)), b = 'a' + k + L(s), d = unit(add(ha, el, -1)), P = unit(pf), X = unit(cross(d, P)); return [cap(C.skin, sh, el, 0.17, 0.115, { b, k: 0.09, c2: C.skin2 }), cap(C.skin2, el, ha, 0.12, 0.075, { b, k: 0.04, c2: C.belly }), ell(C.belly, ...add(ha, d, 0.05), 0.095, 0.095, 0.095, { b, k: 0.05 }),
        // bracelets of wire, a guard at the elbow
        coil(C.cop, lerp3(el, ha, 0.35), lerp3(el, ha, 0.82), (t) => 0.128 - t * 0.025, 5, 0.026, b, { c2: C.cop3 }), halo(C.gold, lerp3(sh, el, 0.62), 0.155, 0.035, b, { f: unit(add(el, sh, -1)), emit: 0, m: 'gloss', seg: 20, sides: 6 }), orb(C.verd, el, 0.135, { b, m: 'gloss', sides: 10 }),
        // four fingers and a thumb, open
        range(3, (i) => { const u = i - 1, f = add(add(add(ha, d, 0.09), X, u * 0.075), P, 0.0), m = add(add(f, d, 0.12), X, u * 0.045); return tube(C.belly, [f, m, add(add(m, d, 0.07), P, 0.09)], [0.045, 0.038, 0.006], { b, sides: 6, seg: 7, c2: C.gold, g: [0.4, 0.8] }); }), tube(C.belly, [add(ha, X, s * -0.07), add(add(ha, X, s * -0.15), d, 0.06), add(add(add(ha, X, s * -0.16), d, 0.12), P, 0.07)], [0.045, 0.036, 0.006], { b, sides: 6, seg: 6, c2: C.gold, g: [0.4, 0.8] })]; };
      const UP = (l) => xf(l, 0.88, [0, 0, 0], [0, 0.62, 0]), up = (B) => Object.fromEntries(Object.entries(B).map(([n, b]) => [n, { ...b, p: [b.p[0] * 0.88, b.p[1] * 0.88 + 0.62, b.p[2] * 0.88] }]));
      return {
        step: 0.058, mat: 'skin',
        bones: up({ body: { p: [0, 2.6, 0] }, h1: { p: [0, 2.0, -0.1], parent: 'body', mo: [['py', 0.03, 1.2], ['y', 0.05, 0.6]] }, h2: { p: [0, 1.4, -0.1], parent: 'h1', mo: [['py', 0.04, 1.2, -0.6], ['y', 0.05, 0.6, -0.5]] }, h3: { p: [0, 0.8, -0.1], parent: 'h2', mo: [['py', 0.04, 1.2, -1.2], ['y', 0.05, 0.6, -1]] }, h4: { p: [0, 0.4, -0.1], parent: 'h3', mo: [['py', 0.03, 1.2, -1.8], ['y', 0.06, 0.6, -1.5]] }, neck: { p: [0, 3.7, 0.02], parent: 'body' }, head: { p: [0, 4.05, 0.12], parent: 'neck' }, core: { p: [0, 1.4, -0.1], parent: 'body', mo: [['s', 0.04, 9], ['spinY', 1.6, 1]] },
          ...Object.fromEntries(A.flatMap((a, k) => [-1, 1].map((s) => ['a' + k + L(s), { p: mir(s, a[0]), parent: 'body', mo: [['z', s * 0.05, 0.9, k * 1.1], ['x', 0.05, 0.7, k * 1.7 + 0.5]] }]))) }),
        prims: UP([
          // it does not touch the ground, because it would stop. Its own tail is the coil that carries it: three and a half turns of copper and patience round a pillar of standing lightning
          tube(C.skin, range(N, (i, t) => H(t)), rad, { b: ['body', 'h1', 'h2', 'h3', 'h4'], m: 'scale', c2: C.dark, sides: 12, seg: 132, g: [0.2, 1] }),
          // copper windings on the outside of every turn, belly plates of brass
          range(112, (i, t) => { const u = 0.05 + t * 0.93, p = H(u), T = unit(add(H(Math.min(1, u + 0.004)), H(u - 0.004), -1)), rr = rad(u); return i % 7 === 6 ? null : halo(i % 7 === 0 || i % 7 === 5 ? C.gold : C.cop, p, rr * 1.04, 0.027 * (1 - u * 0.45), hb[Math.min(4, Math.round(u * 4))], { f: T, emit: 0, m: 'gloss', c2: C.cop2, seg: 10, sides: 4 }); }),
          tube(C.gold, [H(0.985), H(0.995), add(H(1), [0.05, 0.02, 0]), add(H(1), [0.24, 0.1, 0.05])], [0.055, 0.05, 0.035, 0.004], { b: 'h4', m: 'gloss', sides: 7 }),
          // the pillar in the middle, and the field it stands on
          range(3, (k) => bolt(k ? C.arc : C.arc2, [Math.sin(k * 2.1) * 0.12, 2.35, Math.cos(k * 2.1) * 0.12 - 0.1], [Math.sin(k * 2.1 + 2) * 0.16, -0.5, Math.cos(k * 2.1 + 2) * 0.16 - 0.1], k ? 0.035 : 0.06, 'core', { n: 11, seed: 3 + k, amp: 0.07 })),
          [[1.5, -0.62, 0.028], [1.08, -0.55, 0.022], [0.62, -0.5, 0.018]].map(([r, y, w], k) => halo(C.arc, [0, y, -0.1], r, w, 'core', { f: [0, 1, 0], emit: 1, seg: 40, sides: 5, a0: k * 0.8, a1: k * 0.8 + 5.4 })),
          // the body: hips into waist into a deep, still chest
          ell(C.skin, 0, 2.62, -0.02, 0.37, 0.36, 0.33, { b: 'body', k: 0.12 }), cap(C.skin, [0, 2.7, 0], [0, 3.1, 0.02], 0.3, 0.33, { b: 'body', k: 0.12 }), ell(C.skin, 0, 3.4, 0.0, 0.46, 0.38, 0.31, { b: 'body', k: 0.15 }), both((s) => ell(C.skin2, s * 0.36, 3.56, 0.0, 0.17, 0.16, 0.17, { b: 'body', k: 0.08 })), cap(C.skin, [0, 3.6, 0], [0, 3.92, 0.06], 0.17, 0.15, { b: 'neck', k: 0.1 }),
          range(8, (i, t) => lathe(C.belly, [0, 2.52 + t * 0.95, 0.25 + Math.sin(t * 2.6) * 0.055], [0, 2.53 + t * 0.95, 0.335 + Math.sin(t * 2.6) * 0.055], [[0.001, 0], [0.2 + Math.sin(t * 2.4) * 0.05, 0.1], [0.19 + Math.sin(t * 2.4) * 0.05, 0.7], [0.001, 1]], { b: 'body', m: 'gloss', c2: C.gold, sx: 0.36, up: [1, 0, 0], sides: 16, sub: 2 })),
          // a breastplate that is a transformer, with the lightning looking out
          wind(C.cop, [0, 3.44, 0.34], 0.235, 0.032, 4, 'body', { c2: C.gold, up: 0.05 }), orb(C.arc2, [0, 3.44, 0.41], 0.075, { b: 'body', emit: 1.2, sides: 12 }), ruff([C.verd, C.gold], [0, 3.72, 0.03], [0, -0.55, 0.5], { n: 22, r0: 0.24, len: 0.34, w: 0.085, lay: 0.45, shape: 'sword', b: 'body', m: 'gloss', th: 0.02, seg: 6, c2: C.verd2, sx: 1.35 }),
          // the hood: a fan of flat windings behind the head, one for every storm it has swallowed
          xf([web(C.verd2, range(13, (i, t) => { const a = -2.15 + t * 4.3, k = 1 - Math.pow(Math.abs(t - 0.5) * 2, 2) * 0.22; return [[Math.sin(a) * 0.14, 4.0 + Math.cos(a) * 0.14, -0.06], [Math.sin(a) * 0.55 * k, 4.12 + Math.cos(a) * 0.6 * k, -0.17], [Math.sin(a) * 0.98 * k, 4.2 + Math.cos(a) * 1.02 * k, -0.08]]; }), { b: 'neck', sag: 0.12, th: 0.05, m: 'scale', c2: C.skin, seg: 8, sub: 3, rib: C.gold, ribR: 0.024 }),
          range(7, (i, t) => { const a = -1.83 + t * 3.66, k = 1 - Math.pow(Math.abs(t - 0.5) * 2, 2) * 0.2, p = [Math.sin(a) * 0.72 * k, 4.17 + Math.cos(a) * 0.76 * k, -0.09]; return [wind(C.cop, p, 0.185, 0.022, 3, 'neck', { c2: C.cop3, f: [Math.sin(a) * -0.12, 0.05, 1], up: 0.03 }), wind(C.cop, add(p, [0, 0, -0.1]), 0.18, 0.02, 2, 'neck', { c2: C.cop3, f: [0, 0, -1] }), orb(C.arc, add(p, [0, 0, 0.045]), 0.042, { b: 'neck', emit: 1.1, sides: 8 })]; })], 1.2, [0, 3.85, -0.1]),
          // its back: gold plates from the hood to the hips
          range(9, (i, t) => { const y = 3.72 - t * 1.2, w = 0.2 - Math.abs(t - 0.3) * 0.12, z = -0.27 - Math.sin(t * 2.6) * 0.04; return [blade(C.gold, [0, y + 0.1, z + 0.03], [0, y - 0.13, z - 0.09], w, { shape: 'heart', n: [0, 0.2, -1], b: 'body', m: 'gloss', c2: C.gold2, th: 0.03, seg: 7 }), both((s) => blade(C.verd, [s * 0.1, y + 0.06, z + 0.03], [s * (0.3 - t * 0.05), y - 0.13, z - 0.02], w * 0.75, { shape: 'heart', n: [s * 0.4, 0.2, -1], b: 'body', m: 'gloss', c2: C.verd2, th: 0.025, seg: 6 }))]; }),
          // the head of a very old snake: a broad bronze wedge, the mouth a long quiet line, whiskers of wire
          xf([ell(C.verd, 0, 4.15, 0.12, 0.25, 0.19, 0.26, { b: 'head', k: 0.08, c2: C.verd2, gd: [0, -1, -0.5], gr: [0.4, 1.1] }), cap(C.verd, [0, 4.14, 0.28], [0, 4.08, 0.62], 0.175, 0.1, { b: 'head', k: 0.1, c2: C.belly }), both((s) => ell(C.verd, s * 0.17, 4.09, 0.1, 0.13, 0.12, 0.18, { b: 'head', k: 0.06 })), cap(C.belly, [0, 4.02, 0.22], [0, 4.005, 0.58], 0.14, 0.078, { b: 'head', k: 0.025 }),
          both((s) => [blade(C.gold, [s * 0.07, 4.2, 0.6], [s * 0.27, 4.3, 0.06], 0.075, { shape: 'leaf', n: [s * 0.4, 1, 0.3], b: 'head', th: 0.035, m: 'gloss', c2: C.gold2, bow: 0.05 }), tube(C.gold, [[s * 0.1, 4.05, 0.62], [s * 0.3, 4.0, 0.74], [s * 0.42, 3.82, 0.66], [s * 0.4, 3.6, 0.6], [s * 0.5, 3.46, 0.66]], [0.026, 0.022, 0.017, 0.012, 0.003], { b: 'head', m: 'gloss', c2: C.cop, sides: 6, seg: 20 }), tube(C.dark, [[s * 0.03, 4.035, 0.695], [s * 0.1, 4.03, 0.6], [s * 0.165, 4.045, 0.4], [s * 0.21, 4.09, 0.24]], 0.009, { b: 'head', sides: 5, seg: 14 }), orb(C.dark, [s * 0.05, 4.115, 0.7], [0.014, 0.01, 0.014], { b: 'head', sides: 6 })]),
          gem(C.arc2, [0, 4.22, 0.48], [0, 4.35, 0.36], 0.045, { b: 'head', m: 'crystal', emit: 0.8, cut: 'double', sides: 6 }),
          both((s) => [coil(C.cop, [s * 0.3, 4.06, 0.06], [s * 0.33, 3.72, 0.08], 0.045, 5, 0.015, 'head', { c2: C.gold }), orb(C.arc, [s * 0.33, 3.67, 0.08], 0.042, { b: 'head', emit: 1, sides: 8 })])], 1.38, [0, 4.0, 0.05]),
          // its crown is an insulator: three stacked bells and the point where the sky lets go
          xf([range(4, (i, t) => lathe(i % 2 ? C.gold : C.verd, [0, 4.33 + i * 0.1, 0.09 - i * 0.012], [0, 4.45 + i * 0.1, 0.08 - i * 0.012], [[0.19 - i * 0.035, 0], [0.18 - i * 0.035, 0.25], [0.1 - i * 0.018, 0.6], [0.09 - i * 0.018, 1]], { b: 'head', m: 'gloss', c2: i % 2 ? C.gold2 : C.verd2, g: [1, 0], sides: 16, sub: 2 })), tube(C.gold, [[0, 4.7, 0.05], [0, 5.0, 0.03], [0, 5.3, 0.0]], [0.05, 0.028, 0.006], { b: 'head', m: 'gloss', sides: 7 }), orb(C.arc2, [0, 5.32, 0], 0.05, { b: 'head', emit: 1.2, sides: 9 })], 1.05, [0, 4.33, 0], [0, 0.1, 0]),
          both((s) => range(3, (k) => arm(s, k))),
          // lightning from palm to palm: a small one at the heart, a tall gate overhead, a still ball in each middle hand
          bolt(C.arc, [-0.42, 3.14, 1.04], [0.42, 3.14, 1.04], 0.035, 'body', { n: 7, seed: 8, amp: 0.1, up: [0, 0, 1] }), orb(C.arc2, [0, 3.14, 1.04], 0.09, { b: 'body', emit: 1.2, sides: 12 }),
          range(2, (k) => { const n = 9, P = range(n + 1, (i, t) => { const a = -1 + 2 * t; return [a * 1.2 + (R() - 0.5) * 0.1, 5.1 + (1 - a * a) * 0.62 + (i % 2 ? 0.08 : -0.08) * (1 + k * 0.6), 0.05 + (R() - 0.5) * 0.14]; }); return P.slice(1).map((p, i) => tube(k ? C.arc : C.arc2, [P[i], p], k ? 0.022 : 0.042, { b: 'body', emit: 1.15, sides: 5, seg: 4 })); }),
          both((s) => [orb(C.arc2, [s * 1.8, 4.2, 0.36], 0.11, { b: 'a1' + L(s), emit: 1.2, c2: C.arc, sides: 12 }), halo(C.arc, [s * 1.8, 4.2, 0.36], 0.19, 0.014, 'a1' + L(s), { f: [0.3, 1, 0.2], seg: 18, sides: 4 }), halo(C.arc, [s * 1.8, 4.2, 0.36], 0.17, 0.012, 'a1' + L(s), { f: [s, 0.2, 0.4], seg: 18, sides: 4 })]),
        ]),
        decals: UP([eyes('head', [0, 4.18, 0.4], 1.35, 0.3, 0.072, { style: 'beast', white: '#8ff2ff', iris: '#2a62c8', pupil: '#0c1330', lid: 0.42, lidC: '#2f8478', tilt: -0.25, wide: 1.3 })]),
      };
    },
  },
  ohmite: {
    element: 'spark', stage: 1, next: 'termitesla', plan: 'quad', speed: 1.5, habitat: ['forest', 'sand', 'path'], awake: 'any',
    colors: { cream: '#ffe9c2', cream2: '#f3bd7c', head: '#e88a3c', head2: '#c05f28', cop: '#d9783a', cop2: '#7a3420', arc: '#7ff0ff', arc2: '#e6fdff', foot: '#a8552a', b1: '#7a4a2a', b2: '#e2483a', b3: '#f2b52c', b4: '#4a7fd8', cheek: '#ff8a6a', jaw: '#5c2c1c' },
    build: (C) => {
      const seg = [[-0.02, 0.3, 0.175], [-0.17, 0.315, 0.205], [-0.33, 0.31, 0.205], [-0.48, 0.28, 0.165], [-0.58, 0.25, 0.11]];
      return {
        step: 0.0165, mat: 'skin',
        bones: { ...quadRig(0.13, 0.22, 0.12, -0.36, [0, 0.3, -0.1]), legML: { p: [-0.15, 0.22, -0.12], parent: 'body', mo: ['x', 0.05, 2.2] }, legMR: { p: [0.15, 0.22, -0.12], parent: 'body', mo: ['x', 0.05, 2.2, 3] }, head: { p: [0, 0.42, 0.16], parent: 'body' }, antL: { p: [-0.11, 0.62, 0.22], parent: 'head' }, antR: { p: [0.11, 0.62, 0.22], parent: 'head' }, arc: { p: [0, 0.95, 0.24], parent: 'head', mo: [['s', 0.09, 29], ['px', 0.01, 23]] } },
        prims: [
          // every one of them is born knowing its own number: it is written round its tummy in coloured rings. Two feelers, two coils, and one small spark it is very proud of
          seg.map(([z, y, r], i) => ell(C.cream, 0, y, z, r, r * 0.95, 0.12, { b: 'body', k: 0.022, c2: C.cream2, gd: [0, -1, -0.3], gr: [0.4, 1.15] })),
          [C.b1, C.b2, C.b3, C.b4].map((c, i) => { const q = seg[i]; return tor(c, 0, q[1], q[0] - 0.005, q[2], 0.035, { paint: 1, soft: 0.008, rot: [Math.PI / 2, 0, 0], m: 'gloss' }); }),
          ell(C.cream, 0, 0.33, 0.09, 0.13, 0.12, 0.11, { b: 'body', k: 0.03 }),
          // a head too big for it
          ell(C.head, 0, 0.49, 0.23, 0.225, 0.2, 0.2, { b: 'head', k: 0.03, m: 'gloss', c2: C.head2, gd: [0, 0.3, -1], gr: [0.4, 1.1] }), ell(C.cream2, 0, 0.42, 0.37, 0.13, 0.085, 0.09, { paint: 1, soft: 0.04 }),
          both((s) => [tube(C.jaw, [[s * 0.075, 0.37, 0.38], [s * 0.085, 0.345, 0.45], [s * 0.03, 0.335, 0.475]], [0.026, 0.021, 0.004], { b: 'head', m: 'gloss', sides: 7 }),
            tube(C.head2, [[s * 0.1, 0.64, 0.24], [s * 0.13, 0.73, 0.27], [s * 0.15, 0.79, 0.28]], [0.02, 0.016, 0.016], { b: 'ant' + L(s), m: 'gloss', sides: 7 }), coil(C.cop, [s * 0.143, 0.765, 0.275], [s * 0.18, 0.98, 0.27], (t) => 0.043 + 0.012 * Math.sin(t * 3.1), 4, 0.0125, 'ant' + L(s), { c2: '#ffc08a' }), orb(C.arc2, [s * 0.184, 1.01, 0.27], 0.03, { b: 'ant' + L(s), emit: 1.1, c2: C.arc, sides: 10 })]),
          bolt(C.arc, [-0.16, 1.01, 0.27], [0.16, 1.01, 0.27], 0.011, 'arc', { n: 6, amp: 0.13, seed: 4 }),
          [['legFL', -1, 0.1], ['legFR', 1, 0.1], ['legML', -1, -0.12], ['legMR', 1, -0.12], ['legBL', -1, -0.34], ['legBR', 1, -0.34]].map(([b, s, z], i) => { const dz = [0.05, 0.05, 0, 0, -0.05, -0.05][i]; return [cap(C.head, [s * 0.11, 0.23, z], [s * 0.2, 0.15, z + dz], 0.036, 0.032, { b, k: 0.02, m: 'gloss' }), cap(C.head, [s * 0.2, 0.15, z + dz], [s * 0.215, 0.035, z + dz * 1.5], 0.032, 0.036, { b, k: 0.015, m: 'gloss', c2: C.foot })]; }),
          gem(C.cop, [0, 0.25, -0.66], [0, 0.27, -0.78], 0.03, { b: 'body', m: 'gloss', sides: 6 }),
        ],
        decals: [eyes('head', [0, 0.5, 0.27], 0.66, 0.02, 0.072, { style: 'jewel', iris: '#2a86c8', iris2: '#9ff0ff', wide: 0.92 }), cheeks('head', [0, 0.47, 0.27], 0.9, -0.3, [0.036, 0.024, 0.01], C.cheek), smile('head', [0, 0.43, 0.3], -0.02, 0.028, 0.55, 0.007)],
      };
    },
  },
  termitesla: {
    element: 'spark', stage: 2, plan: 'quad', speed: 1.5, habitat: ['forest', 'sand', 'rock'], awake: 'any', evo: { by: 'grow' },
    colors: { shell: '#8a3f22', shell2: '#4a1f1a', amber: '#e8963c', amber2: '#ffd08a', clay: '#c98a5c', clay2: '#7d4c38', cop: '#e0803e', cop2: '#7a3420', brass: '#f0b848', arc: '#7ff0ff', arc2: '#e6fdff', dark: '#241420', win: '#ffd76a', jaw: '#2a1820', edge: '#ffb36a', b1: '#7a4a2a', b2: '#e2483a', b3: '#f2b52c', b4: '#4a7fd8' },
    build: (C) => {
      const R = rnd(21), T0 = [0, 1.12, -0.5];
      const LEG = [['legFL', -1, 0.42, 0.42], ['legFR', 1, 0.42, 0.42], ['legML', -1, 0.12, 0.05], ['legMR', 1, 0.12, 0.05], ['legBL', -1, -0.18, -0.42], ['legBR', 1, -0.18, -0.42]];
      return {
        step: 0.034, mat: 'gloss',
        bones: { ...quadRig(0.26, 0.72, 0.42, -0.2, [0, 0.8, 0]), legML: { p: [-0.26, 0.72, 0.12], parent: 'body', mo: ['x', 0.03, 2.1] }, legMR: { p: [0.26, 0.72, 0.12], parent: 'body', mo: ['x', 0.03, 2.1, 3] }, head: { p: [0, 0.95, 0.62], parent: 'body' }, jawL: { p: [-0.16, 0.82, 1.2], parent: 'head', mo: ['y', 0.07, 1.4] }, jawR: { p: [0.16, 0.82, 1.2], parent: 'head', mo: ['y', -0.07, 1.4] }, antL: { p: [-0.2, 1.16, 1.02], parent: 'head' }, antR: { p: [0.2, 1.16, 1.02], parent: 'head' }, arc: { p: [0, 2.78, -0.6], parent: 'body', mo: [['s', 0.05, 31], ['y', 0.3, 7]] } },
        prims: [
          // the queen sleeps in the tower, and the tower walks. Its guard winds the coil by hand every evening. Nobody has come near the nest since
          ell(C.shell, 0, 0.82, 0.34, 0.33, 0.28, 0.36, { b: 'body', c2: C.shell2, gd: [0, -1, 0], gr: [0.3, 1.1] }), ell(C.shell, 0, 0.8, 0.02, 0.29, 0.25, 0.26, { b: 'body', k: 0.06, c2: C.shell2, gd: [0, -1, 0] }),
          // the abdomen, with its number round it
          [[-0.34, 0.84, 0.46], [-0.62, 0.86, 0.53], [-0.9, 0.84, 0.5], [-1.15, 0.78, 0.38], [-1.33, 0.72, 0.22]].map(([z, y, r]) => ell(C.amber, 0, y, z, r, r * 0.88, 0.24, { b: 'body', k: 0.035, c2: C.amber2, gd: [0, -1, 0], gr: [0.4, 1.1] })), [[-0.36, 0.84, 0.45, C.b1], [-0.62, 0.86, 0.52, C.b2], [-0.89, 0.84, 0.49, C.b3], [-1.13, 0.78, 0.37, C.b4]].map(([z, y, r, c]) => tor(c, 0, y, z, r, 0.075, { paint: 1, soft: 0.012, rot: [Math.PI / 2, 0, 0] })),
          // plates over the shoulders
          range(3, (k) => web(k % 2 ? C.shell2 : C.shell, range(11, (i, t) => { const a = -1.75 + 3.5 * t, z = 0.66 - k * 0.27; return [0, 0.5, 1].map((u) => [Math.sin(a) * (0.35 + u * 0.06 + k * 0.012), 0.86 + Math.cos(a) * (0.27 + u * 0.075 + k * 0.02), z - u * 0.34]); }), { b: 'body', sag: 0, round: 1, th: 0.045, m: 'gloss', c2: C.edge, g: [0.75, 1], seg: 5, sub: 2 })),
          // the soldier's head: a long lacquered box, small calm eyes and shears
          ell(C.shell, 0, 0.98, 0.86, 0.3, 0.255, 0.36, { b: 'head', k: 0.05, c2: C.amber, gd: [0, -0.4, 1], gr: [0.45, 1.05] }), ell(C.amber, 0, 0.88, 1.12, 0.22, 0.15, 0.14, { b: 'head', k: 0.08 }), both((s) => ell(C.shell, s * 0.2, 1.06, 0.98, 0.09, 0.05, 0.14, { b: 'head', k: 0.05 })),
          both((s) => { const b = 'jaw' + L(s), P = [[s * 0.15, 0.82, 1.18], [s * 0.36, 0.8, 1.42], [s * 0.34, 0.82, 1.74], [s * 0.05, 0.88, 1.98]]; return [tube(C.jaw, P, [0.095, 0.085, 0.065, 0.004], { b, m: 'gloss', c2: C.shell, g: [1, 0.2], flat: 0.62, sides: 9, seg: 22 }), [[0.42, 0.075], [0.6, 0.09], [0.76, 0.06]].map(([t, l]) => { const x = t * 3, i = Math.floor(x), p = lerp3(P[i], P[i + 1], x - i); return gem(C.jaw, add(p, [-s * 0.02, 0, 0]), add(p, [-s * (0.05 + l), 0.01, 0.03]), 0.035, { b, m: 'gloss', sides: 4 }); }), tube(C.edge, P.map((p, i) => add(p, [-s * [0.05, 0.075, 0.055, 0][i], 0.02, 0])), [0.006, 0.014, 0.012, 0.003], { b, emit: 0.35, sides: 4, seg: 18 })]; }),
          both((s) => { const b = 'ant' + L(s); return [tube(C.shell2, [[s * 0.17, 1.17, 1.03], [s * 0.28, 1.32, 1.18], [s * 0.4, 1.38, 1.3]], [0.03, 0.022, 0.022], { b, m: 'gloss', sides: 7 }), coil(C.cop, [s * 0.38, 1.375, 1.285], [s * 0.72, 1.55, 1.52], (t) => 0.06 - t * 0.022, 6, 0.016, b, { c2: C.brass }), orb(C.arc2, [s * 0.75, 1.565, 1.54], 0.042, { b, emit: 1.1, c2: C.arc, sides: 9 })]; }),
          // the mound: clay, chewed and stacked by a thousand small mouths, with lights on
          ell(C.clay, 0, 1.2, -0.62, 0.4, 0.3, 0.46, { b: 'body', k: 0.06, m: 'stone', c2: C.clay2, gd: [0, -1, 0], gr: [0.4, 1] }), cap(C.clay, [0, 1.3, -0.6], [0, 1.95, -0.6], 0.32, 0.17, { b: 'body', k: 0.08, m: 'stone' }), [[0.26, 1.2, -0.38, 1.62, 0.13], [-0.27, 1.15, -0.72, 1.74, 0.14], [0.2, 1.2, -0.92, 1.55, 0.12], [-0.17, 1.2, -0.3, 1.5, 0.1]].map(([x, y, z, y2, r]) => cap(C.clay, [x, y, z], [x * 0.82, y2, z * 0.96 - 0.02], r, r * 0.5, { b: 'body', k: 0.05, m: 'stone', c2: C.clay2, gr: [1, 0] })),
          [[0.62, 1.36, 0], [1.15, 1.55, 1], [-0.35, 1.62, 0], [2.0, 1.32, 1], [-1.3, 1.42, 0], [-2.2, 1.6, 1], [0.15, 1.85, 1], [1.7, 1.75, 0]].map(([a, y, k]) => { const r = 0.36 - (y - 1.2) * 0.23, p = [Math.sin(a) * r, y, -0.6 + Math.cos(a) * r]; return [orb(C.dark, p, [0.055, 0.075, 0.055], { b: 'body', sides: 9 }), orb(C.win, add(p, [Math.sin(a) * 0.022, -0.004, Math.cos(a) * 0.022]), [0.04, 0.058, 0.04], { b: 'body', emit: 0.95, sides: 8 })]; }),
          // the coil that grows out of it: brass foot, a long winding, a ring of polished copper on top
          lathe(C.brass, [0, 1.92, -0.6], [0, 2.04, -0.6], [[0.2, 0], [0.215, 0.4], [0.15, 1], [0.001, 1]], { b: 'body', m: 'gloss', sides: 16, sub: 2 }), tube(C.clay2, [[0, 2.0, -0.6], [0, 2.62, -0.6]], 0.095, { b: 'body', m: 'gloss', sides: 10, seg: 3 }), coil(C.cop, [0, 2.06, -0.6], [0, 2.58, -0.6], 0.115, 11, 0.021, 'body', { c2: C.brass, sides: 5 }), halo(C.cop, [0, 2.7, -0.6], 0.24, 0.092, 'body', { f: [0, 1, 0], emit: 0, m: 'gloss', c2: C.cop, seg: 36, sides: 12 }), lathe(C.brass, [0, 2.6, -0.6], [0, 2.84, -0.6], [[0.1, 0], [0.18, 0.3], [0.16, 0.7], [0.05, 1], [0.001, 1.05]], { b: 'body', m: 'gloss', sides: 14, sub: 2 }), orb(C.arc2, [0, 2.9, -0.6], 0.055, { b: 'arc', emit: 1.2, sides: 9 }),
          range(6, (i) => { const a = 0.5 + i * 1.05, l = 0.34 + R() * 0.24, p = [Math.sin(a) * 0.31, 2.72, -0.6 + Math.cos(a) * 0.31]; return bolt(i % 2 ? C.arc : C.arc2, p, [Math.sin(a) * (0.33 + l), 2.78 + (R() - 0.25) * 0.45, -0.6 + Math.cos(a) * (0.33 + l)], 0.02, 'arc', { n: 5, seed: i + 2, amp: 0.15 }); }),
          both((s) => bolt(C.arc, [s * 0.3, 2.66, -0.45], [s * 0.74, 1.62, 1.44], 0.014, 'arc', { n: 9, seed: 11 + s, amp: 0.05 })),
          // six legs that know how to stand still
          LEG.map(([b, s, z, dz]) => { const k = [s * (0.62 + Math.abs(dz) * 0.1), 0.98 - Math.abs(dz) * 0.15, z + dz * 0.75], f = [s * (0.82 + (dz ? 0 : 0.08)), 0.06, z + dz * 1.55]; return [tube(C.shell, [[s * 0.2, 0.72, z], lerp3([s * 0.24, 0.72, z], k, 0.55), k], [0.09, 0.085, 0.055], { b, m: 'gloss', c2: C.shell2, sides: 9, seg: 9 }), orb(C.brass, k, 0.068, { b, m: 'gloss', sides: 9 }), tube(C.shell2, [k, lerp3(k, f, 0.5), f], [0.058, 0.045, 0.026], { b, m: 'gloss', c2: C.amber, sides: 8, seg: 8 }), coil(C.cop, lerp3(k, f, 0.3), lerp3(k, f, 0.55), 0.056, 3, 0.013, b), both((q) => tube(C.jaw, [f, add(f, [s * 0.05, -0.01, q * 0.05]), add(f, [s * 0.1, -0.055, q * 0.075])], [0.026, 0.02, 0.002], { b, m: 'gloss', sides: 5 }))]; }),
        ],
        decals: [eyes('head', [0, 0.98, 0.98], 1.25, 0.12, 0.045, { style: 'glow', iris: '#9ff2ff', emit: 1.2, wide: 1.4, slant: 0.35 })],
      };
    },
  },
};
