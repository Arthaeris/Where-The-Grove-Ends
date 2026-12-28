/* Project Wonder — creatures/forms/first.js : the first thirteen lines, the creatures the world began with.
   Same characters, colours, sizes and bones as before, sculpted again with crisp pieces, real fur, feathers and paws. */
import { ell, cap, tor, box, leaf, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, wMouth, mouthLine, openMouth, fang, chain, add, unit, lerp3, range, ringOf, mir, path, rnd, legs4, paw, hoof, trunk, beastLeg, talon, wingF, wingB, ruff, flames, tufts, crystals, halo, starGem } from '../parts.js';
import { frond, flower, bush } from './nature.js';

// damp skin: a soft shine without big white patches
const WET = [0, 0, 0, 0.26, 0, 0, 0, 0];
const taper = (t) => Math.pow(1 - t, 0.75);
// an upright pointed ear for side s, open to the front: fur outside, a lighter shell inside. a, b: right side, root and tip
const ear = (c, inn, s, a, b, w, bone, o = {}) => { const A = mir(s, a), B = mir(s, b), n = unit([s * (o.out ?? 0.3), 0, 1]), f = w * 0.3;
  return [blade(c, A, B, w, { shape: o.shape || taper, n, cup: 0.35, b: bone, th: w * 0.3, m: 'fur', c2: o.tip, g: [0.66, 0.8], seg: 12 }), blade(inn, add(lerp3(A, B, 0.1), n, f), add(lerp3(A, B, 0.78), n, f * 0.8), w * 0.58, { shape: o.shape || taper, n, cup: 0.3, b: bone, th: w * 0.1, m: 'fur' })]; };
// a fan of skin between rays: from a root to a list of tips (right side), bent a little
const fan = (c, s, root, tips, b, o = {}) => web(c, tips.map((t) => { const R = mir(s, root), T = mir(s, t); return [R, add(lerp3(R, T, 0.5), mir(s, o.arch || [0, 0.02, 0])), T]; }), { b, sag: 0.22, rib: o.rib, ribR: o.r || 0.012, th: 0.01, ...o });
// a ring of tufts laid like roof tiles down a body: wool, fleece, coats
const locks = (cols, at, r, n, len, w, b, o = {}) => { const R = rnd(o.seed || 9); return range(n, (i) => { const y = (o.y0 ?? 1) - (i + 0.5) / n * ((o.y0 ?? 1) - (o.y1 ?? -0.6)), q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + R() * 0.3, d = [Math.cos(a) * q, y, Math.sin(a) * q]; if (o.skip && o.skip(d)) return null; const p = [at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]], l = len * (0.8 + 0.4 * R()); return blade(cols[i % cols.length], p, add(add(p, d, l * 0.45), [0, -1, -0.25], l * 0.8), w, { shape: 'tuft', n: d, b, th: w * 0.4, seg: 6, bow: 0.12, m: 'fur', c2: o.c2 }); }); };

// wool: many small round curls, spread over an egg
const wool = (cols, at, r, n, s0, s1, b, o = {}) => { const R = rnd(o.seed || 8); return range(n, (i) => { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q]; if (o.skip && o.skip(d)) return null; const s = s0 + (s1 - s0) * R(); if (o.orb) return orb(o.c2, [at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]], s, { b, c2: cols[i % cols.length], g: [0.1, 0.6], m: 'cloud', sides: o.orb }); return ell(cols[i % cols.length], at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2], s, s, s, { b, k: o.k ?? 0.012, c2: o.c2, gd: [0, -1, 0], gr: [0.45, 1.1], m: 'cloud' }); }); };
// a stone, cut by weather
const rock = (c, at, r, h, b, o = {}) => gem(c, at, add(at, o.d || [0, h, 0]), r, { cut: 'egg', b, m: 'stone', sides: 8, rough: 0.08, ...o });
// a wing standing upright: skin from a root to an outline (right side), rounded
const sail = (c, s, root, line, b, o = {}) => web(c, line.map((p) => [mir(s, root), mir(s, lerp3(root, p, 0.5)), mir(s, p)]), { b, round: 1, sag: 0, th: 0.02, seg: 8, sub: 4, ...o });
// a crescent moon lying in the plane that faces forward
const moon = (c, s, at, R, a0, a1, w, b, o = {}) => web(c, range(13, (i, t) => { const a = a0 + (a1 - a0) * t, h = w * Math.pow(Math.sin(Math.PI * t), 0.8) + 0.001, d = [Math.sin(a), Math.cos(a), 0]; return [mir(s, add(at, d, R - h)), mir(s, add(at, d, R))]; }), { b, sub: 1, seg: 2, sag: 0, th: 0.02, ...o });
// a bolt of lightning from a, along d (forward-facing), w wide
const bolt = (c, a, d, w, b, o = {}) => { const T = unit(d), X = unit(o.x || [T[1], -T[0], 0]), l = Math.hypot(...d), P = [[0, 0], [0.42, -0.25], [0.38, 0.55], [1, 0.1]], Q = [[0, 1], [0.62, 0.35], [0.56, 1.1], [1, 0.1]], f = (q) => q.map(([t, x]) => add(add(a, T, t * l), X, (x - 0.5) * w)); return web(c, [f(P), f(Q)], { b, sharp: 1, sub: 1, seg: 24, sag: 0, th: w * 0.35, emit: 1.2, ...o }); };

// a round spot on a turned shape: prof as for lathe, h0 its foot, l its height, u 0..1 from rim to crown, a the direction
const dab = (c, prof, h0, l, u, a, r, b, o = {}) => { const Q = prof.map(([x, h]) => [x, h * l, 0]), q = path(Q, u), e = path(Q, u + 0.02), t = unit(add(e, q, -1)), S = Math.sin(a), K = Math.cos(a), n = u > 0.97 ? [0, 1, 0] : unit([t[1] * S, -t[0], t[1] * K]), p = [S * q[0], h0 + q[1], K * q[0]], f = r * 0.2; return lathe(c, add(p, n, -f), add(p, n, f * 0.75), [[r * 0.98, 0], [r, 0.5], [r * 0.7, 0.9], [0.001, 1]], { b, sides: 16, sub: 2, ...o }); };
const CAP1 = [[0.1, 0.1], [0.262, 0.03], [0.302, 0.02], [0.312, 0.14], [0.285, 0.42], [0.21, 0.74], [0.11, 0.94], [0.001, 1]], CAP2 = [[0.3, 0.06], [0.45, 0.0], [0.53, 0.01], [0.535, 0.1], [0.5, 0.34], [0.38, 0.7], [0.2, 0.93], [0.001, 1]];

export const FORMS = {
  // ---------------- nature ----------------
  mossling: {
    element: 'nature', stage: 1, next: 'mossprig', plan: 'hop', speed: 1.3, habitat: ['grass', 'plot', 'forest', 'meadow'], awake: 'day',
    colors: { body: '#9edfa6', body2: '#7cc98c', belly: '#f6f2da', husk: '#b07e50', husk2: '#83573a', stem: '#5aa84e', leaf: '#6cc95e', leaf2: '#a4e07a', vein: '#4a9a44', feet: '#7cc98c' },
    build: (C) => ({
      step: 0.015,
      bones: { body: { p: [0, 0.3, 0] }, armL: { p: [-0.3, 0.3, 0.06], parent: 'body' }, armR: { p: [0.3, 0.3, 0.06], parent: 'body' },
        footL: { p: [-0.15, 0.08, 0.08], parent: 'body' }, footR: { p: [0.15, 0.08, 0.08], parent: 'body' },
        husk: { p: [0, 0.58, 0], parent: 'body' }, sprout: { p: [0, 0.7, 0], parent: 'husk' }, leafL: { p: [-0.02, 0.86, 0.01], parent: 'sprout' }, leafR: { p: [0.02, 0.86, 0.01], parent: 'sprout' } },
      prims: [
        // a seedling still wearing half of its seed as a hat, with the sprout poking out of the top
        ell(C.body, 0, 0.32, 0, 0.32, 0.3, 0.3, { b: 'body' }), ell(C.body, 0, 0.21, 0, 0.36, 0.19, 0.33, { b: 'body', k: 0.12 }),
        ell(C.body2, 0, 0.42, -0.24, 0.34, 0.3, 0.2, { paint: 1, soft: 0.08 }), ell(C.belly, 0, 0.2, 0.26, 0.21, 0.15, 0.14, { paint: 1, soft: 0.008 }),
        // the husk: a turned shell with seams, its torn edge folded down over the forehead
        lathe(C.husk2, [0, 0.505, -0.01], [0, 0.745, -0.01], [[0.22, 0.1], [0.285, 0.0], [0.298, 0.08], [0.286, 0.32], [0.235, 0.64], [0.13, 0.9], [0.04, 1], [0.001, 0.97]], { b: 'husk', c2: C.husk, g: [0.2, 0.62], m: 'horn', lobes: 11, lobeD: 0.055, sides: 66, sub: 3 }),
        ringOf(11, (a, i) => { const f = Math.max(0, Math.cos(a)), l = (i % 2 ? 0.075 : 0.115) * (1 - f * 0.45), S = Math.sin(a), K = Math.cos(a); return blade(C.husk, [S * 0.284, 0.555, K * 0.274 - 0.01], [S * 0.315, 0.54 - l, K * 0.302 - 0.005], 0.082, { shape: 'heart', n: [S, 0.12, K], b: 'husk', c2: C.husk2, g: [0.35, 1], th: 0.02, bow: 0.1, m: 'horn', seg: 8 }); }, 0.28),
        ringOf(7, (a) => blade(C.stem, [Math.sin(a) * 0.02, 0.735, Math.cos(a) * 0.02 - 0.005], [Math.sin(a) * 0.085, 0.725, Math.cos(a) * 0.085 - 0.01], 0.024, { n: [0, 1, 0], b: 'husk', th: 0.008, seg: 5 })),
        tube(C.stem, [[0, 0.7, 0], [0.028, 0.77, 0.02], [0.012, 0.84, 0.02], [0, 0.885, 0.01]], [0.034, 0.027, 0.025, 0.03], { b: 'sprout', m: 'gloss' }), orb(C.leaf, [0, 0.89, 0.01], 0.031, { b: 'sprout', m: 'gloss', sides: 10 }),
        both((s) => blade(C.leaf, [s * 0.012, 0.885, 0.01], [s * 0.35, 0.985, 0.05], 0.112, { n: [-s * 0.3, 1, 0.12], c2: C.leaf2, vein: C.vein, b: 'leaf' + L(s), th: 0.014, bow: 0.14, curl: -0.12, cup: 0.16, m: 'gloss', seg: 16 })),
        both((s) => [ell(C.body, s * 0.32, 0.27, 0.06, 0.07, 0.1, 0.07, { rot: [0, 0, s * 0.6], b: 'arm' + L(s), k: 0.045 }), ell(C.feet, s * 0.15, 0.05, 0.1, 0.1, 0.055, 0.12, { b: 'foot' + L(s), k: 0.025 })]),
      ],
      decals: [eyes('body', [0, 0.35, 0], 0.36, 0.04, 0.069, { style: 'jewel', iris: '#2f8a3f', iris2: '#9be87a', wide: 0.84 }), smile('body', [0, 0.33, 0], -0.14, 0.034, 0.5, 0.008), cheeks('body', [0, 0.32, 0], 0.62, -0.08, [0.048, 0.029, 0.012])],
    }),
  },
  mossprig: {
    element: 'nature', stage: 2, next: 'elderbloom', plan: 'biped', speed: 1.6, habitat: ['grass', 'forest', 'meadow'], awake: 'day',
    colors: { body: '#86d39a', body2: '#5fae78', belly: '#f4f0d6', leaf: '#4fb04f', leaf2: '#8fd860', vein: '#2f7f3a', bark: '#8a6142', bark2: '#5f3f2c', petal: '#ffa6c6', petal2: '#ffe0ec', center: '#ffe27a' },
    build: (C) => {
      const lf = (a, b, w, n, bone, i, o = {}) => blade(i % 2 ? C.leaf2 : C.leaf, a, b, w, { n, b: bone, vein: C.vein, c2: i % 2 ? C.leaf : C.leaf2, th: 0.014, bow: 0.16, cup: -0.18, m: 'gloss', seg: 12, ...o });
      return {
        step: 0.017,
        bones: { body: { p: [0, 0.52, 0] }, head: { p: [0, 0.9, 0.02], parent: 'body' }, armL: { p: [-0.23, 0.72, 0.02], parent: 'body' }, armR: { p: [0.23, 0.72, 0.02], parent: 'body' },
          legL: { p: [-0.13, 0.34, 0], parent: 'body' }, legR: { p: [0.13, 0.34, 0], parent: 'body' },
          earL: { p: [-0.24, 1.04, -0.02], parent: 'head' }, earR: { p: [0.24, 1.04, -0.02], parent: 'head' }, crown: { p: [0, 1.2, -0.02], parent: 'head' }, tail: { p: [0, 0.42, -0.22], parent: 'body' } },
        prims: [
          // a forest sprite on two legs: a hood and a cloak of real leaves, twig arms, root toes, and a flower behind one ear
          ell(C.body, 0, 0.52, 0, 0.205, 0.25, 0.185, { b: 'body', c2: C.body2, gd: [0, -1, 0] }), ell(C.belly, 0, 0.51, 0.16, 0.13, 0.19, 0.08, { paint: 1, soft: 0.012 }),
          both((s) => [cap(C.body, [s * 0.1, 0.36, 0], [s * 0.125, 0.15, 0.02], 0.085, 0.058, { b: 'leg' + L(s), k: 0.05, c2: C.bark, gr: [0.5, 1] }), cap(C.bark, [s * 0.125, 0.16, 0.02], [s * 0.13, 0.05, 0.04], 0.056, 0.062, { b: 'leg' + L(s), k: 0.02, m: 'horn' }),
            [[-0.7, 0.13], [-0.05, 0.16], [0.65, 0.13], [2.7, 0.1]].map(([a, l]) => tube(C.bark, [[s * 0.13, 0.06, 0.04], [s * 0.13 + Math.sin(a) * l * 0.55, 0.055, 0.04 + Math.cos(a) * l * 0.55], [s * 0.13 + Math.sin(a) * l, 0.008, 0.04 + Math.cos(a) * l]], [0.04, 0.03, 0.006], { b: 'leg' + L(s), c2: C.bark2, m: 'horn', sides: 7 }))]),
          // twig arms with a leaf at the shoulder, and three twig fingers
          both((s) => [tube(C.body2, [[s * 0.16, 0.72, 0.02], [s * 0.27, 0.62, 0.05], [s * 0.335, 0.5, 0.11]], [0.05, 0.036, 0.032], { b: 'arm' + L(s), c2: C.bark, m: 'horn' }), [[0.03, -0.1, 0.05], [0.055, -0.07, -0.01], [-0.01, -0.095, 0.03]].map((d) => tube(C.bark, [[s * 0.335, 0.5, 0.11], add([s * 0.335, 0.5, 0.11], mir(s, d), 0.6), add([s * 0.335, 0.5, 0.11], mir(s, [d[0] * 0.8, d[1], d[2] + 0.025]))], [0.022, 0.016, 0.005], { b: 'arm' + L(s), c2: C.bark2, sides: 6, m: 'horn' })),
            blade(C.leaf2, [s * 0.3, 0.57, 0.07], [s * 0.41, 0.63, 0.05], 0.03, { n: [0, 0.4, 1], b: 'arm' + L(s), vein: C.vein, th: 0.008, seg: 6 }), lf([s * 0.13, 0.8, 0.02], [s * 0.37, 0.62, 0], 0.085, [s, 0.7, 0.15], 'arm' + L(s), 0)]),
          ell(C.body, 0, 0.99, 0.03, 0.265, 0.23, 0.235, { b: 'head', k: 0.06 }), both((s) => ell(C.body, s * 0.13, 0.92, 0.12, 0.12, 0.1, 0.12, { b: 'head', k: 0.06 })), ell(C.belly, 0, 0.93, 0.22, 0.2, 0.125, 0.09, { paint: 1, soft: 0.012 }),
          // the hood: leaves laid over the head like tiles, the front one a pointed peak between the eyes
          [[0, 0.17, 1.235], [0.62, 0.15, 1.225], [-0.62, 0.15, 1.225], [1.25, 0.05, 1.2], [-1.25, 0.05, 1.2]].map(([a, y, top], i) => { const S = Math.sin(a), K = Math.cos(a); return lf([S * 0.03, top + 0.012, K * 0.02], [S * 0.3, 0.98 + y, 0.03 + K * 0.285], 0.13, [S * 0.7, 1, K * 0.7], 'crown', i, { bow: 0.24, cup: -0.16 }); }),
          range(5, (i, t) => { const a = Math.PI * (0.58 + t * 0.84), S = Math.sin(a), K = Math.cos(a); return lf([S * 0.07, 1.23, K * 0.06], [S * 0.36, 0.86 - 0.04 * Math.sin(t * 3.1), 0.0 + K * 0.36], 0.145, [S, 0.6, K], 'crown', i, { bow: 0.24, cup: -0.3 }); }),
          tube(C.leaf, [[0, 1.2, 0], [0.01, 1.27, -0.01], [-0.02, 1.325, -0.04], [-0.06, 1.33, -0.07]], [0.03, 0.02, 0.015, 0.004], { b: 'crown', m: 'gloss' }),
          both((s) => [lf([s * 0.2, 1.05, -0.0], [s * 0.6, 1.03, -0.12], 0.115, [s * 0.1, 1, 0.45], 'ear' + L(s), 0, { bow: 0.12, curl: -0.12, cup: 0.1 })]),
          // the cloak, two rows, clasped with an acorn
          range(7, (i, t) => { const a = Math.PI * (0.46 + t * 1.08), S = Math.sin(a), K = Math.cos(a); return lf([S * 0.14, 0.76, K * 0.13], [S * 0.36, 0.33 - 0.07 * Math.sin(t * Math.PI), K * 0.36], 0.12, [S, 0.3, K], 'body', i, { bow: 0.1 }); }), range(8, (i, t) => { const a = Math.PI * (0.3 + t * 1.4), S = Math.sin(a), K = Math.cos(a); return lf([S * 0.1, 0.81, K * 0.1], [S * 0.29, 0.6, K * 0.27], 0.1, [S, 0.6, K], 'body', i + 1, { bow: 0.18 }); }),
          orb(C.bark, [0, 0.755, 0.175], [0.028, 0.032, 0.026], { b: 'body', m: 'gloss', sides: 12 }), lathe(C.bark2, [0, 0.765, 0.175], [0, 0.8, 0.17], [[0.034, 0], [0.034, 0.3], [0.018, 0.85], [0.005, 1]], { b: 'body', m: 'horn', sides: 12 }),
          flower(C.petal, C.center, [0.235, 1.13, 0.1], 0.125, [0.55, 0.35, 0.8], 'head', { c2: C.petal2, w: 0.5 }), flower(C.petal2, C.center, [0.285, 1.015, 0.09], 0.06, [0.8, 0.0, 0.6], 'head', { c2: C.petal }),
          tube(C.bark, [[0, 0.4, -0.14], [0, 0.42, -0.3], [0, 0.54, -0.42]], [0.04, 0.03, 0.018], { b: 'tail', m: 'horn' }), lf([0, 0.53, -0.41], [0, 0.75, -0.5], 0.07, [0, 0.4, 1], 'tail', 1), lf([0, 0.5, -0.39], [0.1, 0.6, -0.5], 0.04, [0, 1, 0.3], 'tail', 0),
        ],
        decals: [eyes('head', [0, 0.99, 0.03], 0.38, 0.0, 0.066, { style: 'jewel', iris: '#2f8a44', iris2: '#a8ec7a', wide: 0.84, lash: C.vein, wing: 0.35 }), cheeks('head', [0, 0.97, 0.03], 0.72, -0.18, [0.048, 0.029, 0.012]), openMouth('head', [0, 0.96, 0.03], -0.27, 0.027)],
      };
    },
  },
  elderbloom: {
    element: 'nature', stage: 3, plan: 'quad', speed: 1.4, habitat: ['forest', 'meadow'], awake: 'any',
    colors: { fur: '#6aa87a', fur2: '#457a58', belly: '#e7e0c0', moss: '#4f9a4a', moss2: '#8cc654', snout: '#e9e3c4', nose: '#3a2a2a', bark: '#7a5a3e', bark2: '#4e382a', blossom: '#ff9fc0', blossom2: '#ffc6da', blossom3: '#fff1f6', paw: '#4a6e56', claw: '#f0ead6', shroom: '#e05a4a', dots: '#fff2e0', stone: '#9a958c', leaf: '#4fae50', leaf2: '#96d858', vein: '#2f7f3a' },
    build: (C) => {
      const R = rnd(12), top = (x, z) => 1.33 - 0.5 * x * x - 0.16 * (z + 0.05) * (z + 0.05) * 2;
      const shroom = (x, z, h, b = 'body') => { const y = top(x, z) - 0.06; return [tube(C.dots, [[x, y, z], [x * 1.03, y + h, z]], [h * 0.17, h * 0.13], { b, sides: 8 }), lathe(C.dots, [x * 1.03, y + h * 0.82, z], [x * 1.05, y + h * 1.42, z], [[0.001, 0.2], [h * 0.42, 0.12], [h * 0.58, 0], [h * 0.52, 0.35], [h * 0.28, 0.84], [0.001, 1]], { b, c2: C.shroom, g: [0.28, 0.4], m: 'gloss', sides: 14 }), range(4, (i) => { const a = i * 1.7; return orb(C.dots, [x * 1.04 + Math.sin(a) * h * 0.33, y + h * 1.19, z + Math.cos(a) * h * 0.33], h * 0.075, { b, sides: 6 }); })]; };
      const crown = [[0, 2.05, -0.2, 0.36], [0.33, 1.9, -0.1, 0.29], [-0.33, 1.93, -0.26, 0.29], [0.08, 1.95, -0.55, 0.28], [-0.1, 1.92, 0.12, 0.27], [0.2, 2.18, -0.34, 0.25], [-0.2, 2.2, -0.1, 0.24]];
      return {
        step: 0.034, mat: 'fur',
        bones: { body: { p: [0, 0.8, 0] }, head: { p: [0, 0.94, 0.62], parent: 'body' }, tree: { p: [0, 1.3, -0.12], parent: 'body' }, tail: { p: [0, 0.84, -0.74], parent: 'body' },
          earL: { p: [-0.26, 1.24, 0.78], parent: 'head' }, earR: { p: [0.26, 1.24, 0.78], parent: 'head' },
          legFL: { p: [-0.34, 0.62, 0.42], parent: 'body' }, legFR: { p: [0.34, 0.62, 0.42], parent: 'body' }, legBL: { p: [-0.34, 0.62, -0.42], parent: 'body' }, legBR: { p: [0.34, 0.62, -0.42], parent: 'body' } },
        prims: [
          // a gentle giant: heavy shoulders, a collar of leaves, and a little world on its back: moss, stones, mushrooms and a blossoming tree
          trunk(C.fur, { w: 0.5, top: 1.36, low: 0.42, zf: 0.34, zb: -0.44, rump: 1.22, waist: 0.96, gr: [0.2, 0.9] }), ell(C.belly, 0, 0.42, 0.06, 0.3, 0.17, 0.56, { paint: 1, soft: 0.05, rough: 0.03 }),
          ell(C.moss, 0, 1.36, -0.1, 0.46, 0.26, 0.66, { paint: 1, soft: 0.03, rough: 0.05, m: 'cloud' }), ell(C.moss2, 0.12, 1.42, -0.2, 0.26, 0.2, 0.4, { paint: 1, soft: 0.06, rough: 0.05, m: 'cloud' }),
          // the edge of the moss hangs down in tongues
          range(18, (i) => { const a = (i + 0.5) / 18 * Math.PI * 2, x = Math.sin(a) * 0.41, z = -0.1 + Math.cos(a) * 0.55, y = top(x, z) - 0.03; return blade(i % 3 ? C.moss : C.moss2, [x, y, z], [x * 1.32, y - 0.17 - 0.09 * R(), z + Math.cos(a) * 0.08], 0.09, { shape: 'tuft', n: [Math.sin(a), 0.8, Math.cos(a)], b: 'body', th: 0.03, bow: 0.16, seg: 6, m: 'cloud' }); }),
          range(16, (i) => { const x = (R() - 0.5) * 0.7, z = -0.6 + R() * 0.95, y = top(x, z) - 0.02; return range(3, (k) => blade(k % 2 ? C.moss2 : C.leaf, [x, y, z], [x + (R() - 0.5) * 0.12, y + 0.1 + R() * 0.06, z + (R() - 0.5) * 0.1], 0.016, { shape: 'spike', b: 'body', seg: 4, th: 0.004 })); }),
          [[0.3, -0.22, 0.12], [0.24, 0.12, 0.08], [-0.3, 0.02, 0.1], [-0.14, -0.62, 0.1]].map(([x, z, r], i) => gem(C.stone, [x, top(x, z) - 0.09, z], [x * 1.05, top(x, z) + r * 0.75, z], r, { cut: 'egg', b: 'body', m: 'stone', sides: 7, rough: 0.09, turn: i * 0.7, c2: C.moss, g: [0.75, 1.3] })),
          shroom(-0.3, -0.4, 0.17), shroom(-0.2, -0.52, 0.11), shroom(-0.36, -0.24, 0.09), shroom(0.32, 0.0, 0.1), flower(C.blossom3, '#ffd257', [0.14, 1.32, 0.2], 0.06, [0.2, 1, 0.3], 'body'), flower(C.blossom2, '#ffd257', [-0.16, 1.31, 0.16], 0.05, [-0.2, 1, 0.4], 'body'),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.42 : -0.46; return [beastLeg(C.fur, n, sx, F, { at: [0.35, z], h: F ? 0.92 : 0.8, r: 0.165, in: 0.3, c2: C.fur2 }), paw(C.paw, [sx * 0.36, 0, z + 0.05], 0.175, n, { toes: 4, claw: C.claw })]; }),
          both((s) => ell(C.fur, s * 0.24, 0.86, -0.44, 0.2, 0.32, 0.3, { b: 'body', k: 0.16, c2: C.fur2, gr: [0.2, 0.9] })),
          // a broad bear's head: heavy brow, round cheeks, a pale muzzle
          ell(C.fur, 0, 1.03, 0.84, 0.33, 0.29, 0.3, { b: 'head', k: 0.12 }), both((s) => ell(C.fur, s * 0.2, 0.94, 0.92, 0.17, 0.16, 0.17, { b: 'head', k: 0.08 })), ell(C.fur2, 0, 1.26, 0.8, 0.17, 0.12, 0.26, { paint: 1, soft: 0.06, rough: 0.03 }), ell(C.snout, 0, 0.92, 1.1, 0.165, 0.125, 0.17, { b: 'head', k: 0.05 }), both((s) => ell(C.snout, s * 0.065, 0.875, 1.18, 0.09, 0.07, 0.085, { b: 'head', k: 0.035 })),
          both((s) => [ell(C.fur2, s * 0.15, 1.15, 1.03, 0.1, 0.035, 0.06, { rot: [0.2, 0, s * 0.28], b: 'head', k: 0.05 }), ell(C.fur, s * 0.265, 1.28, 0.76, 0.12, 0.12, 0.06, { b: 'ear' + L(s), k: 0.03 }), ell(C.fur2, s * 0.27, 1.28, 0.83, 0.075, 0.075, 0.05, { sub: 1, k: 0.02 }), ell(C.moss2, s * 0.268, 1.28, 0.79, 0.08, 0.08, 0.035, { paint: 1, soft: 0.01, rough: 0.012 }), tufts(C.fur, [[[s * 0.3, 0.98, 0.9], [s * 0.15, -0.09, -0.05]], [[s * 0.28, 0.9, 0.93], [s * 0.12, -0.13, -0.03]]], 0.075, 'head', { c2: C.fur2 })]),
          orb(C.nose, [0, 0.985, 1.255], [0.066, 0.046, 0.04], { b: 'head', m: 'gloss' }), blade(C.leaf2, [0.3, 1.36, 0.76], [0.5, 1.5, 0.72], 0.055, { n: [-0.4, 1, 0.3], vein: C.vein, b: 'earR', th: 0.01, bow: 0.12, m: 'gloss' }), flower(C.blossom, '#ffd257', [0.29, 1.36, 0.8], 0.075, [0.3, 0.7, 0.8], 'earR', { c2: C.blossom3 }),
          // the collar of leaves, in two rows
          ruff([C.leaf, C.leaf2], [0, 0.97, 0.66], [0, 0.18, 1], { n: 17, r0: 0.29, len: 0.4, w: 0.13, lay: 0.42, shape: 'leaf', b: 'body', vein: C.vein, th: 0.014, bow: 0.12, m: 'gloss', jit: 0.16, seed: 4, seg: 7 }), ruff([C.leaf2, C.leaf], [0, 0.98, 0.7], [0, 0.18, 1], { n: 14, r0: 0.27, len: 0.24, w: 0.1, lay: 0.25, shape: 'leaf', b: 'body', vein: C.vein, th: 0.012, bow: 0.14, m: 'gloss', jit: 0.16, seed: 8, seg: 6 }),
          ell(C.fur, 0, 0.9, -0.86, 0.12, 0.11, 0.11, { b: 'tail', k: 0.04 }), tufts(C.fur, [[[0, 0.92, -0.92], [0, 0.02, -0.12]], [[0.05, 0.88, -0.9], [0.06, -0.05, -0.1]], [[-0.05, 0.88, -0.9], [-0.06, -0.05, -0.1]]], 0.06, 'tail', { n: [0, 1, -0.2] }),
          // the tree: roots over its back, a twisted trunk, three boughs, clouds of blossom
          ringOf(6, (a, i) => tube(C.bark, [[Math.sin(a) * 0.05, 1.4, -0.14 + Math.cos(a) * 0.05], [Math.sin(a) * 0.17, 1.325, -0.14 + Math.cos(a) * 0.18], [Math.sin(a + 0.2) * (0.3 + 0.07 * (i % 2)), 1.25, -0.14 + Math.cos(a + 0.2) * 0.36]], [0.065, 0.05, 0.012], { b: 'tree', c2: C.bark2, m: 'horn', sides: 7 }), 0.4),
          tube(C.bark, [[0, 1.26, -0.14], [0.05, 1.46, -0.15], [-0.03, 1.64, -0.2], [0.02, 1.84, -0.22], [0, 2.04, -0.22]], [0.13, 0.1, 0.085, 0.07, 0.03], { b: 'tree', c2: C.bark2, m: 'horn', seg: 22, sides: 11 }), [[[0, 1.6, -0.18], [0.16, 1.7, -0.13], [0.34, 1.9, -0.08]], [[-0.02, 1.66, -0.2], [-0.18, 1.75, -0.24], [-0.34, 1.92, -0.28]], [[0, 1.72, -0.22], [0.04, 1.8, -0.38], [0.08, 1.92, -0.55]], [[0, 1.68, -0.18], [-0.06, 1.76, -0.02], [-0.1, 1.9, 0.12]]].map((P) => tube(C.bark, P, [0.055, 0.04, 0.02], { b: 'tree', c2: C.bark2, m: 'horn', sides: 7 })),
          crown.map(([x, y, z, r], i) => [orb(C.blossom, [x, y, z], [r * 0.9, r * 0.8, r * 0.9], { b: 'tree', c2: C.blossom2, g: [0.3, 0.9], m: 'cloud', sides: 12 }), range(32, (k) => { const h = 1 - (k + 0.5) / 32 * 1.85, q = Math.sqrt(1 - h * h), a = k * 2.39996 + i, d = [Math.cos(a) * q, h, Math.sin(a) * q], p = [x + d[0] * r * 0.8, y + d[1] * r * 0.72, z + d[2] * r * 0.8], hid = crown.some(([u, v, w, e], j) => j !== i && Math.hypot(p[0] - u, (p[1] - v) * 1.1, p[2] - w) < e * 0.84); if (hid) return null;
            return k % 13 === 3 ? flower(C.blossom3, '#ffd257', add(p, d, r * 0.1), 0.05, d, 'tree', { w: 0.5 }) : blade(k % 3 ? C.blossom : C.blossom2, p, add(add(p, d, r * 0.2), [d[2] * 0.5 + d[0] * 0.2, -0.75, d[2] * 0.2 - d[0] * 0.5], r * 0.3), r * 0.225, { shape: 'petal', n: d, b: 'tree', c2: k % 3 ? C.blossom2 : C.blossom3, seg: 3, th: 0.014, cup: -0.2, bow: 0.16, m: 'cloud' }); })]),
          range(9, (i) => { const a = i * 2.4, r = 0.28 + 0.2 * R(); return blade(C.blossom2, [Math.sin(a) * r, 1.68 - 0.12 * (i % 3), -0.2 + Math.cos(a) * r], [Math.sin(a) * r + 0.045, 1.66 - 0.12 * (i % 3), -0.2 + Math.cos(a) * r + 0.03], 0.022, { shape: 'petal', n: [0.2, 1, R()], b: 'tree', seg: 4, th: 0.005 }); }),
        ],
        decals: [eyes('head', [0, 1.03, 0.84], 0.44, 0.1, 0.06, { style: 'jewel', iris: '#8a5a2a', iris2: '#f0c060', lid: 0.24, lidC: C.fur }), mouthLine('head', [0, 0.885, 1.1], -0.42, [[-0.07, 0.022], [-0.035, -0.01], [0, 0.008], [0.035, -0.01], [0.07, 0.022]], 0.009)],
      };
    },
  },

  // ---------------- fire ----------------
  emberkit: {
    element: 'fire', stage: 1, next: 'cindervix', plan: 'quad', speed: 2.2, habitat: ['grass', 'meadow', 'rock', 'plot'], awake: 'day',
    colors: { fur: '#f2873e', fur2: '#d8692e', cream: '#fff1dc', dark: '#4e2a2a', inner: '#ffcbb0', flame: '#ffd23a', flame2: '#ff6200' },
    build: (C) => ({
      mat: 'fur', step: 0.015,
      bones: { body: { p: [0, 0.34, 0] }, head: { p: [0, 0.52, 0.18], parent: 'body' }, earL: { p: [-0.12, 0.78, 0.18], parent: 'head' }, earR: { p: [0.12, 0.78, 0.18], parent: 'head' },
        tail: { p: [0, 0.38, -0.24], parent: 'body' }, tail2: { p: [0, 0.56, -0.44], parent: 'tail' }, flame: { p: [0, 0.78, -0.5], parent: 'tail2' },
        legFL: { p: [-0.11, 0.28, 0.14], parent: 'body' }, legFR: { p: [0.11, 0.28, 0.14], parent: 'body' }, legBL: { p: [-0.11, 0.28, -0.14], parent: 'body' }, legBR: { p: [0.11, 0.28, -0.14], parent: 'body' } },
      prims: [
        // a fox kit: big head, cheek tufts, a fluffy chest, a bushy tail with a little flame on the end
        ell(C.fur, 0, 0.35, -0.03, 0.155, 0.15, 0.245, { b: 'body', c2: C.fur2, gr: [0.45, 1.1] }), ell(C.cream, 0, 0.36, 0.14, 0.12, 0.13, 0.1, { b: 'body', k: 0.05 }), ell(C.cream, 0, 0.23, 0, 0.1, 0.06, 0.22, { paint: 1, soft: 0.02, rough: 0.012 }),
        tufts(C.cream, [[[0, 0.4, 0.21], [0, -0.15, 0.06]], [[0.055, 0.4, 0.2], [0.035, -0.13, 0.05]], [[-0.055, 0.4, 0.2], [-0.035, -0.13, 0.05]], [[0.03, 0.33, 0.21], [0.015, -0.13, 0.03]], [[-0.03, 0.33, 0.21], [-0.015, -0.13, 0.03]], [[0.1, 0.42, 0.16], [0.06, -0.1, 0.03]], [[-0.1, 0.42, 0.16], [-0.06, -0.1, 0.03]]], 0.052, 'body'),
        legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.14 : -0.17; return [F ? cap(C.fur, [sx * 0.095, 0.3, z], [sx * 0.105, 0.07, z + 0.01], 0.062, 0.042, { b: n, k: 0.04 }) : beastLeg(C.fur, n, sx, false, { at: [0.105, z], h: 0.33, r: 0.052, in: 0.09 }), cap(C.dark, [sx * 0.105, 0.0, z], [sx * 0.105, 0.09, z], 0.075, 0.07, { paint: 1, soft: 0.012, rough: 0.02 }), paw(C.dark, [sx * 0.108, 0, z + 0.005], 0.06, n)]; }),
        ell(C.fur, 0, 0.63, 0.19, 0.225, 0.2, 0.2, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.12, 0.565, 0.24, 0.115, 0.095, 0.11, { b: 'head', k: 0.05 })), cap(C.cream, [0, 0.565, 0.33], [0, 0.55, 0.415], 0.075, 0.048, { b: 'head', k: 0.05 }),
        both((s) => [ell(C.cream, s * 0.115, 0.53, 0.33, 0.125, 0.062, 0.1, { paint: 1, soft: 0.012, rough: 0.014, rot: [0, 0, s * 0.35] }), ell(C.cream, s * 0.085, 0.755, 0.34, 0.03, 0.02, 0.06, { paint: 1, soft: 0.01 }),
          tufts(C.cream, [[[s * 0.17, 0.6, 0.22], [s * 0.17, -0.0, -0.05]], [[s * 0.17, 0.555, 0.24], [s * 0.16, -0.055, -0.03]], [[s * 0.15, 0.51, 0.25], [s * 0.11, -0.085, -0.01]]], 0.058, 'head'),
          ear(C.fur, C.inner, s, [0.125, 0.755, 0.17], [0.245, 1.05, 0.12], 0.108, 'ear' + L(s), { tip: C.dark }), tufts(C.cream, [[[s * 0.12, 0.775, 0.21], [s * 0.025, 0.12, 0.0]], [[s * 0.145, 0.775, 0.205], [s * 0.06, 0.09, 0.0]]], 0.026, 'ear' + L(s))]),
        tufts(C.fur, [[[0, 0.8, 0.24], [0, 0.11, 0.0]], [[0.03, 0.8, 0.23], [0.05, 0.085, 0]], [[-0.03, 0.8, 0.23], [-0.05, 0.085, 0]]], 0.03, 'head', { c2: C.fur2 }),
        // the brush, and what burns on it
        tube(C.fur, [[0, 0.4, -0.22], [0, 0.42, -0.36], [0, 0.56, -0.47], [0, 0.74, -0.49], [0, 0.83, -0.48]], [0.05, 0.095, 0.125, 0.1, 0.045], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'fur', seg: 22, sides: 14, c2: C.flame2, g: [0.6, 1], emit2: 0.35 }), ringOf(8, (a) => blade(C.fur, [Math.sin(a) * 0.085, 0.6, -0.475 + Math.cos(a) * 0.085], [Math.sin(a) * 0.115, 0.82, -0.485 + Math.cos(a) * 0.11], 0.052, { shape: 'tuft', n: [Math.sin(a), 0.1, Math.cos(a)], b: 'tail2', c2: C.flame2, g: [0.3, 1], emit2: 0.5, th: 0.016, seg: 7, m: 'fur' })),
        flames(C.flame2, C.flame, [0, 0.76, -0.485], [0, 1, -0.12], 0.085, 0.31, 'flame', { n: 6 }),
      ],
      decals: [eyes('head', [0, 0.63, 0.19], 0.44, 0.06, 0.064, { style: 'jewel', iris: '#c2560f', iris2: '#ffc65a', wide: 0.84, lash: C.dark }), nose('head', [0, 0.565, 0.36], 0.28, [0.027, 0.02, 0.016]), wMouth('head', [0, 0.555, 0.36], -0.5, 0.026, 0.007), cheeks('head', [0, 0.6, 0.2], 0.8, -0.2, [0.036, 0.022, 0.01]),
        { kind: 'spot', b: 'head', at: [0, 0.62, 0.19], dir: [0, 0.62, 1], r: [0.018, 0.036, 0.012], c: C.flame, emit: 1.0 }],
    }),
  },
  cindervix: {
    element: 'fire', stage: 2, next: 'solaryx', plan: 'quad', speed: 3, habitat: ['grass', 'meadow', 'rock'], awake: 'day',
    colors: { fur: '#e4663a', fur2: '#b84426', cream: '#fff0d8', dark: '#3e1e24', inner: '#ffc4a8', flame: '#ffcf3a', flame2: '#ff5a00', ember: '#ff8a00' },
    build: (C) => ({
      mat: 'fur', step: 0.018,
      bones: { body: { p: [0, 0.66, 0] }, head: { p: [0, 0.96, 0.42], parent: 'body' }, earL: { p: [-0.14, 1.2, 0.44], parent: 'head' }, earR: { p: [0.14, 1.2, 0.44], parent: 'head' },
        collar: { p: [0, 0.96, 0.26], parent: 'body' }, tail: { p: [0, 0.74, -0.42], parent: 'body' }, tail2: { p: [0, 0.9, -0.68], parent: 'tail' }, flame: { p: [0, 0.96, -0.74], parent: 'tail2' },
        legFL: { p: [-0.15, 0.6, 0.3], parent: 'body' }, legFR: { p: [0.15, 0.6, 0.3], parent: 'body' }, legBL: { p: [-0.15, 0.6, -0.3], parent: 'body' }, legBR: { p: [0.15, 0.6, -0.3], parent: 'body' } },
      prims: [
        // lean and quick: a deep chest, long shaped legs, a mane of flames down the neck, flames on its ears, and a tail that is one big flame
        ell(C.fur, 0, 0.68, -0.08, 0.15, 0.155, 0.36, { b: 'body', c2: C.fur2, gr: [0.45, 1.1] }), ell(C.fur, 0, 0.69, 0.2, 0.18, 0.215, 0.2, { b: 'body', k: 0.1 }), ell(C.fur, 0, 0.7, -0.32, 0.155, 0.165, 0.17, { b: 'body', k: 0.08 }), cap(C.fur, [0, 0.76, 0.28], [0, 0.98, 0.42], 0.135, 0.11, { b: 'body', k: 0.08 }),
        ell(C.cream, 0, 0.5, 0.06, 0.1, 0.07, 0.4, { paint: 1, soft: 0.025, rough: 0.02 }), ell(C.cream, 0, 0.72, 0.42, 0.11, 0.22, 0.12, { paint: 1, soft: 0.02, rough: 0.025 }),
        range(9, (i) => { const x = ((i % 3) - 1) * 0.06, r = Math.floor(i / 3); return blade(C.cream, [x, 0.86 - r * 0.1, 0.42 - r * 0.02], [x * 1.7, 0.64 - r * 0.1, 0.47 - r * 0.02], 0.062, { shape: 'tuft', n: [x * 3, 0.2, 1], b: 'body', th: 0.022, seg: 7, m: 'fur', bow: 0.08 }); }),
        [0.02, -0.14, -0.29].map((z) => both((s) => cap(C.fur2, [s * 0.18, 0.66, z + 0.02], [0, 0.88, z - 0.06], 0.012, 0.024, { paint: 1, soft: 0.01, rough: 0.012 }))),
        legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.27 : -0.35; return [beastLeg(C.fur, n, sx, F, { at: [0.135, z], h: F ? 0.68 : 0.7, r: 0.072, in: 0.11 }), cap(C.dark, [sx * 0.14, 0, z], [sx * 0.14, 0.2, z], 0.1, 0.095, { paint: 1, soft: 0.015, rough: 0.03 }), paw(C.dark, [sx * 0.136, 0, z + 0.01], 0.075, n, { claw: C.ember }), range(3, (i, t) => blade(C.flame, [sx * 0.137 + (t - 0.5) * 0.05, 0.16, z - 0.045], [sx * 0.137 + (t - 0.5) * 0.09, 0.27 + (i === 1 ? 0.05 : 0), z - 0.12], 0.03, { shape: 'flame', n: [(t - 0.5), 0, -1], b: n, c2: C.flame2, emit: 0.9, emit2: 0.6, th: 0.01, seg: 6 }))]; }),
        ell(C.fur, 0, 1.05, 0.46, 0.17, 0.155, 0.175, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.09, 0.995, 0.5, 0.095, 0.08, 0.11, { b: 'head', k: 0.05 })), cap(C.fur, [0, 1.0, 0.58], [0, 0.945, 0.8], 0.085, 0.038, { b: 'head', k: 0.06 }), cap(C.cream, [0, 0.93, 0.55], [0, 0.905, 0.8], 0.078, 0.036, { paint: 1, soft: 0.012, rough: 0.01 }), ell(C.fur2, 0, 1.13, 0.6, 0.03, 0.08, 0.14, { paint: 1, soft: 0.02 }),
        both((s) => [ell(C.cream, s * 0.13, 0.965, 0.52, 0.075, 0.05, 0.09, { paint: 1, soft: 0.012, rough: 0.012 }), tufts(C.cream, [[[s * 0.14, 1.02, 0.48], [s * 0.19, -0.0, -0.1]], [[s * 0.14, 0.97, 0.5], [s * 0.17, -0.07, -0.08]], [[s * 0.11, 0.93, 0.5], [s * 0.11, -0.11, -0.06]]], 0.055, 'head'),
          ear(C.fur, C.inner, s, [0.115, 1.155, 0.43], [0.27, 1.56, 0.34], 0.098, 'ear' + L(s), { tip: C.dark }), tufts(C.cream, [[[s * 0.12, 1.18, 0.465], [s * 0.035, 0.15, -0.01]]], 0.03, 'ear' + L(s)), flames(C.flame2, C.flame, [s * 0.255, 1.51, 0.352], [s * 0.3, 1, -0.2], 0.038, 0.24, 'ear' + L(s), { n: 3 })]),
        tube(C.dark, [[0, 0.955, 0.8], [0, 0.957, 0.845]], [0.034, 0.012], { b: 'head', m: 'gloss' }), both((s) => [tube(C.dark, [[0, 0.915, 0.83], [s * 0.031, 0.918, 0.8], [s * 0.052, 0.934, 0.72], [s * 0.07, 0.953, 0.65]], [0.005, 0.005, 0.005, 0.001], { b: 'head', sides: 5 }), blade(C.cream, [s * 0.033, 0.919, 0.79], [s * 0.034, 0.888, 0.792], 0.009, { shape: 'spike', b: 'head', seg: 4, th: 0.006 })]),
        // the mane: fire from the brow down to the shoulders, in rows
        range(7, (i, t) => { const p = lerp3([0, 1.17, 0.4], [0, 0.88, 0.06], t); return [-1, 0, 1].map((k) => blade(C.flame, add(p, [k * (0.05 + 0.05 * t), -Math.abs(k) * 0.03, 0]), add(p, [k * (0.13 + 0.06 * t), 0.24 - 0.07 * t - Math.abs(k) * 0.08, -0.22]), 0.06, { shape: 'flame', n: [k * 0.8, 0.8, 0.5], b: 'collar', c2: C.flame2, g: [0.05, 0.6], emit: 0.95, emit2: 0.6, th: 0.02, seg: 9, sweep: k * 0.12 + (i % 2 ? 0.08 : -0.08) })); }),
        both((s) => range(3, (i) => blade(C.flame, [s * 0.13, 0.98 - i * 0.09, 0.34 - i * 0.03], [s * 0.34, 1.07 - i * 0.12, 0.12 - i * 0.04], 0.06, { shape: 'flame', n: [s, 0.3, 0.6], b: 'collar', c2: C.flame2, g: [0.05, 0.6], emit: 0.95, emit2: 0.6, th: 0.02, seg: 9, bow: 0.1 }))),
        tube(C.fur, [[0, 0.74, -0.4], [0, 0.76, -0.56], [0, 0.88, -0.7], [0, 1.04, -0.76]], [0.055, 0.1, 0.13, 0.08], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'fur', seg: 18, sides: 12, c2: C.flame2, g: [0.5, 1], emit2: 0.5 }), ringOf(9, (a) => blade(C.flame2, [Math.sin(a) * 0.09, 0.86, -0.69 + Math.cos(a) * 0.09], [Math.sin(a) * 0.17, 1.15, -0.82 + Math.cos(a) * 0.14], 0.065, { shape: 'flame', n: [Math.sin(a), 0.1, Math.cos(a)], b: 'flame', c2: C.flame2, emit: 0.4, emit2: 0.7, th: 0.02, seg: 8 })), flames(C.flame2, C.flame, [0, 0.96, -0.74], [0, 1, -0.38], 0.155, 0.78, 'flame', { n: 9 }),
      ],
      decals: [eyes('head', [0, 1.055, 0.46], 0.52, 0.1, 0.056, { style: 'slit', iris: '#ffb12e', lid: 0.26, tilt: 0.32, lidC: C.fur2, wide: 0.84 })],
    }),
  },
  solaryx: {
    element: 'fire', stage: 3, plan: 'quad', speed: 3.6, habitat: ['rock', 'meadow', 'grass'], awake: 'day',
    colors: { fur: '#e25a28', fur2: '#a8361a', cream: '#fff0d8', dark: '#3a1a1e', inner: '#ffc4a8', flame: '#ffc93a', flame2: '#ff5000', gold: '#ffbe1a', gold2: '#fff0a0' },
    build: (C) => {
      const T = [-1, 0, 1], N = (s) => ['L', 'M', 'R'][s + 1], hc = [0, 1.42, 0.5];
      const bones = { body: { p: [0, 0.92, 0] }, head: { p: [0, 1.32, 0.58], parent: 'body' }, earL: { p: [-0.16, 1.64, 0.64], parent: 'head' }, earR: { p: [0.16, 1.64, 0.64], parent: 'head' }, collar: { p: [0, 1.36, 0.5], parent: 'body' }, halo: { p: [0, 1.46, 0.34], parent: 'body' },
        legFL: { p: [-0.22, 0.86, 0.42], parent: 'body' }, legFR: { p: [0.22, 0.86, 0.42], parent: 'body' }, legBL: { p: [-0.22, 0.86, -0.42], parent: 'body' }, legBR: { p: [0.22, 0.86, -0.42], parent: 'body' } };
      for (const s of T) { bones['tail' + N(s)] = { p: [s * 0.06, 1.0, -0.6], parent: 'body' }; bones['flame' + N(s)] = { p: [s * 0.42, 1.4, -1.04], parent: 'tail' + N(s) }; }
      return {
        bones, mat: 'fur', step: 0.024,
        prims: [
          // the sun as a fox: a deep chest, a blazing mane that frames its face, a ring of sunlight, three flame tails and fire at its ankles
          ell(C.fur, 0, 0.95, -0.12, 0.225, 0.225, 0.5, { b: 'body', c2: C.fur2, gr: [0.45, 1.1] }), ell(C.fur, 0, 0.98, 0.26, 0.275, 0.335, 0.29, { b: 'body', k: 0.14 }), ell(C.fur, 0, 0.98, -0.46, 0.225, 0.24, 0.24, { b: 'body', k: 0.12 }), cap(C.fur, [0, 1.12, 0.36], [0, 1.4, 0.54], 0.2, 0.16, { b: 'body', k: 0.12 }), ell(C.cream, 0, 0.7, 0.06, 0.15, 0.12, 0.5, { paint: 1, soft: 0.03, rough: 0.025 }), ell(C.cream, 0, 1.0, 0.56, 0.17, 0.34, 0.14, { paint: 1, soft: 0.025, rough: 0.03 }),
          range(15, (i) => { const x = ((i % 5) - 2) * 0.065, r = Math.floor(i / 5); return blade(C.cream, [x, 1.2 - r * 0.14, 0.56 - Math.abs(x) * 0.35 - r * 0.015], [x * 1.55, 0.88 - r * 0.13, 0.63 - Math.abs(x) * 0.4 - r * 0.02], 0.085, { shape: 'tuft', n: [x * 3, 0.2, 1], b: 'body', th: 0.028, seg: 7, m: 'fur', bow: 0.08 }); }),
          // sun signs on shoulder and flank
          both((s) => [halo(C.gold, [s * 0.262, 1.02, 0.2], 0.085, 0.013, 'body', { f: [s, 0.25, 0.1], emit: 0.9 }), ringOf(8, (a) => { const c = [s * 0.27, 1.02, 0.2]; return gem(C.gold, add(c, [0, Math.cos(a) * 0.11, Math.sin(a) * 0.11]), add(c, [-s * 0.01, Math.cos(a) * 0.165, Math.sin(a) * 0.165]), 0.014, { b: 'body', sides: 4, emit: 0.9 }); }), tube(C.gold, [[s * 0.225, 1.02, 0.02], [s * 0.232, 0.94, -0.16], [s * 0.228, 1.04, -0.34], [s * 0.232, 0.97, -0.52]], [0.004, 0.014, 0.014, 0.004], { b: 'body', emit: 0.9, sides: 6 })]),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.38 : -0.48; return [beastLeg(C.fur, n, sx, F, { at: [0.21, z], h: F ? 0.96 : 0.98, r: 0.115, in: 0.17 }), cap(C.dark, [sx * 0.215, 0, z], [sx * 0.215, 0.24, z], 0.14, 0.13, { paint: 1, soft: 0.02, rough: 0.035 }), paw(C.dark, [sx * 0.212, 0, z + 0.015], 0.115, n, { claw: C.gold }), halo(C.gold, [sx * 0.213, 0.27, z - 0.015], 0.08, 0.02, n, { f: [0, 1, 0], emit: 0.8, seg: 14 }), ringOf(6, (a) => blade(C.flame, [sx * 0.213 + Math.sin(a) * 0.075, 0.27, z - 0.015 + Math.cos(a) * 0.075], [sx * 0.213 + Math.sin(a) * 0.15, 0.44, z - 0.08 + Math.cos(a) * 0.12], 0.045, { shape: 'flame', n: [Math.sin(a), 0.2, Math.cos(a)], b: n, c2: C.flame2, emit: 0.95, emit2: 0.6, th: 0.014, seg: 7 }))]; }),
          ell(C.fur, 0, 1.46, 0.66, 0.215, 0.2, 0.225, { b: 'head', k: 0.08 }), both((s) => ell(C.fur, s * 0.115, 1.39, 0.71, 0.12, 0.105, 0.14, { b: 'head', k: 0.06 })), cap(C.fur, [0, 1.4, 0.82], [0, 1.325, 1.08], 0.105, 0.05, { b: 'head', k: 0.07 }), cap(C.cream, [0, 1.31, 0.78], [0, 1.275, 1.08], 0.095, 0.046, { paint: 1, soft: 0.014, rough: 0.012 }), tube(C.dark, [[0, 1.34, 1.085], [0, 1.343, 1.145]], [0.043, 0.014], { b: 'head', m: 'gloss' }),
          gem(C.gold, [0, 1.52, 0.862], [0, 1.68, 0.83], 0.034, { cut: 'double', b: 'head', sides: 6, emit: 0.9, m: 'gloss', c2: C.gold2 }), both((s) => [blade(C.gold, [s * 0.045, 1.575, 0.85], [s * 0.12, 1.65, 0.79], 0.018, { n: [s * 0.3, 0.6, 1], b: 'head', emit: 0.8, th: 0.008 }),
            ell(C.cream, s * 0.16, 1.35, 0.74, 0.09, 0.06, 0.11, { paint: 1, soft: 0.014, rough: 0.014 }), tufts(C.cream, [[[s * 0.17, 1.41, 0.68], [s * 0.2, 0.0, -0.11]], [[s * 0.17, 1.35, 0.7], [s * 0.19, -0.08, -0.09]], [[s * 0.14, 1.3, 0.71], [s * 0.13, -0.14, -0.06]]], 0.068, 'head'), ear(C.fur, C.inner, s, [0.14, 1.6, 0.63], [0.31, 2.04, 0.53], 0.115, 'ear' + L(s), { tip: C.dark }), tufts(C.cream, [[[s * 0.15, 1.63, 0.67], [s * 0.04, 0.17, -0.01]]], 0.036, 'ear' + L(s)), flames(C.flame2, C.flame, [s * 0.297, 1.99, 0.545], [s * 0.3, 1, -0.2], 0.044, 0.26, 'ear' + L(s), { n: 3 })]),
          // the mane: three rings of fire round the face, hot inside
          [[17, 0.17, 0.5, 0.105, 0.5, -0.06, 1], [15, 0.17, 0.38, 0.095, 0.25, 0.02, 2], [13, 0.16, 0.25, 0.08, 0.05, 0.08, 3]].map(([n, r0, len, w, lay, dz, seed]) => ruff(C.flame, [hc[0], hc[1], hc[2] + dz], [0, 0.12, 1], { n, r0, len, w, lay, shape: 'flame', b: 'collar', c2: C.flame2, g: [0.08, 0.75], emit: 0.9, emit2: 0.55, th: 0.022, seg: 9, jit: 0.2, seed, sweep: 0.12 })),
          // the ring of sunlight: two clean bands, long and short rays
          halo(C.gold, [0, 1.46, 0.3], 0.8, 0.026, 'halo', { emit: 0.9, seg: 49, sides: 8 }), halo(C.gold2, [0, 1.46, 0.3], 0.73, 0.01, 'halo', { emit: 1.0, seg: 49, sides: 6 }), ringOf(16, (a, i) => { const S = Math.sin(a), K = Math.cos(a), l = i % 2 ? 0.93 : 1.07; return gem(C.gold2, [S * 0.8, 1.46 + K * 0.8, 0.3], [S * l, 1.46 + K * l, 0.3], i % 2 ? 0.022 : 0.036, { tip: 0.2, b: 'halo', sides: 4, emit: 1.0, c2: C.gold, m: 'gloss' }); }),
          T.map((s) => { const y = s ? 1.36 : 1.46, t = 'tail' + N(s), f = 'flame' + N(s); return [tube(C.fur, [[s * 0.06, 0.98, -0.58], [s * 0.2, 1.0, -0.8], [s * 0.38, y - 0.14, -1.0], [s * 0.45, y + 0.12, -1.08]], [0.07, 0.115, 0.14, 0.085], { b: t, m: 'fur', seg: 18, sides: 12, c2: C.flame2, g: [0.45, 1], emit2: 0.5 }), ringOf(7, (a) => { const c = [s * 0.38, y - 0.12, -1.0]; return blade(C.flame2, add(c, [Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1]), add(c, [Math.sin(a) * 0.18 + s * 0.06, 0.32, Math.cos(a) * 0.15 - 0.08]), 0.075, { shape: 'flame', n: [Math.sin(a), 0.1, Math.cos(a)], b: f, emit: 0.4, emit2: 0.7, th: 0.02, seg: 8 }); }), flames(C.flame2, C.flame, [s * 0.42, y + 0.02, -1.05], [s * 0.18, 1, -0.28], 0.15, 0.68, f, { n: 8, seed: 5 + s })]; }),
        ],
        decals: [eyes('head', [0, 1.47, 0.66], 0.5, 0.1, 0.07, { style: 'jewel', iris: '#d0640c', iris2: '#ffe07a', lid: 0.26, lidC: C.fur2, tilt: 0.2, wide: 0.8, lash: C.dark }), mouthLine('head', [0, 1.31, 0.88], -0.5, [[-0.06, 0.014], [0, -0.005], [0.06, 0.014]], 0.008)],
      };
    },
  },

  // ---------------- water ----------------
  puddlepip: {
    element: 'water', stage: 1, next: 'brookfin', plan: 'waddle', speed: 1.1, swims: true, habitat: ['sand', 'grass', 'plot'], awake: 'any',
    colors: { body: '#8fd0ff', body2: '#5fa8e4', belly: '#eaf8ff', gill: '#ff86a8', gill2: '#ffc8d8', fin: '#d4f2ff', fin2: '#8cc8f4', spot: '#4f98d4' },
    build: (C) => {
      const foot = (s, x, z, b) => [-0.75, -0.25, 0.25, 0.75].slice(b[3] === 'F' ? 0 : 0, 4).map((a) => tube(C.body, [[s * x, 0.035, z], [s * x + Math.sin(a + s * 0.25) * 0.05, 0.03, z + Math.cos(a) * 0.05], [s * x + Math.sin(a + s * 0.25) * 0.082, 0.012, z + Math.cos(a) * 0.08]], [0.022, 0.017, 0.012], { b, c2: C.gill2, m: WET, sides: 7 }));
      return {
        mat: WET, step: 0.015,
        bones: { body: { p: [0, 0.26, 0] }, head: { p: [0, 0.34, 0.2], parent: 'body' }, frillL: { p: [-0.22, 0.4, 0.18], parent: 'head' }, frillR: { p: [0.22, 0.4, 0.18], parent: 'head' },
          finFL: { p: [-0.2, 0.16, 0.14], parent: 'body' }, finFR: { p: [0.2, 0.16, 0.14], parent: 'body' }, finBL: { p: [-0.18, 0.15, -0.18], parent: 'body' }, finBR: { p: [0.18, 0.15, -0.18], parent: 'body' }, tail: { p: [0, 0.26, -0.3], parent: 'body' }, tail2: { p: [0, 0.3, -0.52], parent: 'tail' } },
        prims: [
          // a baby axolotl: a wide flat head, feathery gills, tiny toes and a fin running down its back
          ell(C.body, 0, 0.24, -0.06, 0.205, 0.165, 0.31, { b: 'body', c2: C.body2, gr: [0.45, 1.15] }), ell(C.belly, 0, 0.13, 0.04, 0.17, 0.09, 0.28, { paint: 1, soft: 0.02 }),
          ell(C.body, 0, 0.36, 0.24, 0.3, 0.185, 0.215, { b: 'head', k: 0.08 }), both((s) => ell(C.body, s * 0.16, 0.32, 0.29, 0.14, 0.12, 0.14, { b: 'head', k: 0.06 })), ell(C.belly, 0, 0.255, 0.35, 0.22, 0.08, 0.14, { paint: 1, soft: 0.02 }),
          [[0.1, 0.53, 0.2, 0.03], [-0.13, 0.52, 0.16, 0.024], [0.03, 0.55, 0.13, 0.018], [0.15, 0.36, -0.12, 0.026], [-0.15, 0.36, -0.06, 0.022], [0.13, 0.34, -0.24, 0.02], [-0.12, 0.35, -0.2, 0.026]].map(([x, y, z, r]) => ell(C.spot, x, y, z, r, r, r, { paint: 1, soft: 0.006 })),
          // three gills a side: soft stalks with a fringe
          both((s) => [[0.44, 0.67, 0.04, 0.38], [0.52, 0.5, 0.02, 0.35], [0.45, 0.34, 0.03, 0.31]].map(([x, y, z, y0], i) => { const P = [[s * 0.22, y0 + 0.03, 0.18], [s * 0.36, (y + y0) / 2 + 0.05, 0.13], [s * x, y, z]]; return [frond(C.gill, P, 0.085, 11, 'frill' + L(s), { n: [s * 0.25, 0, 1], stem: C.gill, r: 0.027, c2: C.gill2, fat: 0.24, m: 'gloss' })]; })),
          both((s) => [cap(C.body, [s * 0.17, 0.17, 0.14], [s * 0.27, 0.05, 0.18], 0.052, 0.034, { b: 'finF' + L(s), k: 0.04 }), foot(s, 0.27, 0.18, 'finF' + L(s)), cap(C.body, [s * 0.15, 0.17, -0.2], [s * 0.25, 0.05, -0.2], 0.054, 0.032, { b: 'finB' + L(s), k: 0.04 }), foot(s, 0.25, -0.2, 'finB' + L(s))]),
          cap(C.body, [0, 0.25, -0.3], [0, 0.29, -0.62], 0.11, 0.028, { b: 'tail', k: 0.06, c2: C.body2 }),
          web(C.fin2, range(9, (i, t) => { const z = -0.06 - t * 0.62, y = 0.36 - 0.05 * t, h = 0.035 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.1)); return [[0, y - 0.03, z], [0, y + h * 0.6, z - 0.03], [0, y + h, z - 0.07]]; }), { b: 'tail', c2: C.fin, sag: 0.12, round: 1, th: 0.01, m: 'gloss' }), web(C.fin2, range(6, (i, t) => { const z = -0.38 - t * 0.3, y = 0.24 + 0.05 * t, h = 0.02 + 0.09 * Math.sin(Math.PI * (t * 0.8 + 0.12)); return [[0, y + 0.02, z], [0, y - h, z - 0.05]]; }), { b: 'tail', c2: C.fin, sag: 0.1, th: 0.01, m: 'gloss' }),
        ],
        decals: [eyes('head', [0, 0.38, 0.24], 0.66, 0.1, 0.051, { style: 'jewel', iris: '#1f66b4', iris2: '#8fe4ff', wide: 0.88 }), smile('head', [0, 0.36, 0.24], -0.2, 0.09, 0.42, 0.008), cheeks('head', [0, 0.35, 0.24], 0.9, -0.24, [0.038, 0.023, 0.01])],
      };
    },
  },
  brookfin: {
    element: 'water', stage: 2, next: 'tidecrest', plan: 'biped', speed: 1.6, swims: true, habitat: ['sand', 'grass'], awake: 'any',
    colors: { body: '#5fb4ea', body2: '#2f7ec4', belly: '#e6f6ff', belly2: '#bfe0f6', frill: '#ff6f98', frill2: '#ffd0de', fin: '#c4ecff', fin2: '#58a8e4', spot: '#2470b4' },
    build: (C) => ({
      mat: WET, step: 0.018,
      bones: { body: { p: [0, 0.62, 0] }, head: { p: [0, 0.98, 0.08], parent: 'body' }, frillL: { p: [-0.2, 1.06, -0.02], parent: 'head' }, frillR: { p: [0.2, 1.06, -0.02], parent: 'head' },
        armL: { p: [-0.22, 0.82, 0.04], parent: 'body' }, armR: { p: [0.22, 0.82, 0.04], parent: 'body' }, legL: { p: [-0.15, 0.44, 0], parent: 'body' }, legR: { p: [0.15, 0.44, 0], parent: 'body' }, tail: { p: [0, 0.4, -0.2], parent: 'body' }, tail2: { p: [0, 0.2, -0.56], parent: 'tail' } },
      prims: [
        // up on two legs: a newt with a webbed hood, webbed hands and feet, and one long fin from its head to its tail
        ell(C.body, 0, 0.6, 0.01, 0.205, 0.26, 0.18, { b: 'body' }), ell(C.body, 0, 0.8, 0.02, 0.17, 0.13, 0.15, { b: 'body', k: 0.08 }), ell(C.body2, 0, 0.7, -0.2, 0.17, 0.42, 0.13, { paint: 1, soft: 0.06 }), ell(C.belly, 0, 0.62, 0.17, 0.135, 0.27, 0.11, { paint: 1, soft: 0.01 }), range(5, (i) => cap(C.belly2, [-0.13, 0.42 + i * 0.09, 0.2], [0.13, 0.42 + i * 0.09, 0.2], 0.008, 0.008, { paint: 1, soft: 0.005 })),
        both((s) => [[0.17, 0.78, -0.05, 0.028], [0.19, 0.64, -0.07, 0.035], [0.17, 0.5, -0.09, 0.026], [0.14, 0.88, -0.03, 0.02], [0.18, 1.14, 0.12, 0.026], [0.13, 1.18, 0.05, 0.034]].map(([x, y, z, r]) => ell(C.spot, s * x, y, z, r, r, r, { paint: 1, soft: 0.006 }))),
        ell(C.body, 0, 1.03, 0.08, 0.255, 0.17, 0.225, { b: 'head', k: 0.07 }), both((s) => ell(C.body, s * 0.13, 0.985, 0.15, 0.13, 0.105, 0.15, { b: 'head', k: 0.05 })), ell(C.belly, 0, 0.935, 0.2, 0.2, 0.065, 0.16, { paint: 1, soft: 0.012 }), both((s) => ell(C.body, s * 0.145, 1.135, 0.17, 0.075, 0.06, 0.075, { b: 'head', k: 0.04 })),
        // the hood: five rays a side with skin between them
        both((s) => [fan(C.frill, s, [0.19, 1.04, 0.0], [[0.27, 1.38, -0.14], [0.44, 1.35, -0.15], [0.55, 1.2, -0.14], [0.56, 1.02, -0.11], [0.45, 0.87, -0.07]], 'frill' + L(s), { c2: C.frill2, rib: C.frill, r: 0.016, m: 'gloss', sag: 0.3, seg: 12, arch: [0.02, 0.03, -0.02] }), [[0.27, 1.38, -0.14], [0.44, 1.35, -0.15], [0.55, 1.2, -0.14], [0.56, 1.02, -0.11], [0.45, 0.87, -0.07]].map((p) => orb(C.frill, mir(s, p), 0.017, { b: 'frill' + L(s), m: 'gloss', sides: 8 }))]),
        // the fin from brow to tail
        web(C.fin2, range(7, (i, t) => { const a = 0.75 - t * 1.9, p = [0, 1.03 + Math.cos(a) * 0.155, 0.08 + Math.sin(a) * 0.21], h = 0.06 + 0.09 * Math.sin(Math.PI * Math.min(1, t + 0.1)); return [p, add(p, [0, Math.cos(a) * h, Math.sin(a) * h - 0.05])]; }), { b: 'head', c2: C.fin, rib: C.fin2, ribR: 0.009, sag: 0.25, m: 'gloss' }), web(C.fin2, range(7, (i, t) => { const y = 0.86 - t * 0.46, p = [0, y, -0.12 - 0.05 * Math.sin(t * 3)]; return [p, add(p, [0, 0.0, -0.09 - 0.08 * Math.sin(Math.PI * t)])]; }), { b: 'body', c2: C.fin, rib: C.fin2, ribR: 0.01, sag: 0.25, m: 'gloss' }),
        both((s) => { const h = [s * 0.35, 0.53, 0.17], F = [[0.0, -0.115, 0.075], [0.045, -0.125, 0.04], [0.075, -0.105, 0.0], [0.015, -0.07, 0.1]]; return [cap(C.body, [s * 0.16, 0.83, 0.03], [s * 0.3, 0.68, 0.07], 0.058, 0.043, { b: 'arm' + L(s), k: 0.04 }), cap(C.body, [s * 0.3, 0.68, 0.07], h, 0.043, 0.034, { b: 'arm' + L(s), k: 0.03 }), F.slice(0, 3).map((d) => tube(C.body, [h, add(h, mir(s, d), 0.55), add(h, mir(s, d))], [0.022, 0.016, 0.013], { b: 'arm' + L(s), m: WET, sides: 7, c2: C.fin })), web(C.fin2, F.slice(0, 3).map((d) => [h, add(h, mir(s, d), 0.9)]), { b: 'arm' + L(s), c2: C.fin, sag: 0.3, m: 'gloss', th: 0.006 }), tube(C.body, [h, add(h, mir(s, [-0.03, -0.03, 0.045])), add(h, mir(s, [-0.035, -0.07, 0.065]))], [0.02, 0.016, 0.012], { b: 'arm' + L(s), m: WET, sides: 7 }), fan(C.fin2, s, [0.31, 0.66, 0.06], [[0.345, 0.58, 0.04], [0.42, 0.6, -0.04], [0.39, 0.7, -0.05]], 'arm' + L(s), { c2: C.fin, m: 'gloss' })]; }),
        both((s) => { const f = [s * 0.16, 0.045, 0.01], F = [-0.5, -0.05, 0.4, 0.8].map((a) => [Math.sin(a) * 0.19, -0.03, Math.cos(a) * 0.2]); return [cap(C.body, [s * 0.12, 0.47, 0], [s * 0.165, 0.27, 0.06], 0.105, 0.07, { b: 'leg' + L(s), k: 0.05 }), cap(C.body, [s * 0.165, 0.27, 0.06], [s * 0.16, 0.07, -0.01], 0.064, 0.043, { b: 'leg' + L(s), k: 0.03 }), F.map((d) => tube(C.body, [f, add(add(f, mir(s, d), 0.5), [0, 0.02, 0]), add(f, mir(s, d))], [0.032, 0.021, 0.014], { b: 'leg' + L(s), m: WET, c2: C.fin, sides: 7 })), web(C.fin2, F.map((d) => [f, add(add(f, mir(s, d), 0.5), [0, 0.012, 0]), add(f, mir(s, d), 0.93)]), { b: 'leg' + L(s), c2: C.fin, sag: 0.25, m: 'gloss', th: 0.008 })]; }),
        cap(C.body, [0, 0.44, -0.12], [0, 0.22, -0.52], 0.125, 0.075, { b: 'tail', k: 0.07 }), cap(C.body, [0, 0.22, -0.52], [0, 0.17, -0.94], 0.075, 0.018, { b: 'tail2', k: 0.04, c2: C.body2 }),
        web(C.fin2, range(8, (i, t) => { const z = -0.38 - t * 0.56, y = 0.33 - 0.15 * Math.min(1, t * 1.5), h = 0.05 + 0.13 * Math.sin(Math.PI * (0.1 + 0.75 * t)); return [[0, y, z], [0, y + h, z - 0.09]]; }), { b: 'tail2', c2: C.fin, rib: C.fin2, ribR: 0.009, sag: 0.25, m: 'gloss' }), web(C.fin2, range(5, (i, t) => { const z = -0.62 - t * 0.32, y = 0.17, h = 0.04 + 0.09 * Math.sin(Math.PI * (0.15 + 0.7 * t)); return [[0, y, z], [0, y - h, z - 0.08]]; }), { b: 'tail2', c2: C.fin, rib: C.fin2, ribR: 0.008, sag: 0.25, m: 'gloss' }),
      ],
      decals: [eyes('head', [0, 1.06, 0.08], 0.66, 0.14, 0.055, { style: 'jewel', iris: '#1a68b4', iris2: '#7fe0ff', lid: 0.14, lidC: C.body, wide: 0.86 }), smile('head', [0, 1.0, 0.08], -0.13, 0.105, 0.4, 0.008), both((s) => ({ kind: 'spot', b: 'head', at: [0, 1.03, 0.08], dir: [s * 0.12, 0.08, 1], r: [0.007, 0.005, 0.004], c: C.spot }))],
    }),
  },
  tidecrest: {
    element: 'water', stage: 3, plan: 'waddle', speed: 1.8, swims: true, habitat: ['sand', 'grass'], awake: 'any',
    colors: { body: '#4aa6e0', body2: '#2468ae', belly: '#e6f6ff', belly2: '#bcdcf4', frill: '#ff6f98', frill2: '#ffd4e0', fin: '#4e9fe0', fin2: '#dcf6ff', pearl: '#d0fcff' },
    build: (C) => {
      const F = [[0.2, 1.88, 0.62], [0.36, 1.82, 0.58], [0.47, 1.68, 0.58], [0.5, 1.5, 0.62], [0.42, 1.34, 0.68]];
      return {
        mat: WET, step: 0.026,
        bones: { body: { p: [0, 0.6, 0] }, neck: { p: [0, 0.9, 0.5], parent: 'body' }, head: { p: [0, 1.4, 0.86], parent: 'neck' }, frillL: { p: [-0.16, 1.5, 0.84], parent: 'head' }, frillR: { p: [0.16, 1.5, 0.84], parent: 'head' },
          finFL: { p: [-0.36, 0.42, 0.36], parent: 'body' }, finFR: { p: [0.36, 0.42, 0.36], parent: 'body' }, finBL: { p: [-0.3, 0.38, -0.44], parent: 'body' }, finBR: { p: [0.3, 0.38, -0.44], parent: 'body' }, tail: { p: [0, 0.6, -0.66], parent: 'body' }, tail2: { p: [0, 0.66, -1.2], parent: 'tail' }, tail3: { p: [0, 0.74, -1.6], parent: 'tail2' } },
        prims: [
          // a sea-dragon: streamlined, a long neck, a crown of frills, breaking waves on its back, big flippers and a fluked tail
          ell(C.body, 0, 0.6, 0, 0.36, 0.33, 0.7, { b: 'body', w: 0.08, c2: C.body2, gr: [0.45, 1.1] }), cap(C.body, [0, 0.78, 0.4], [0, 1.08, 0.72], 0.23, 0.145, { b: 'neck', k: 0.12 }), cap(C.body, [0, 1.08, 0.72], [0, 1.38, 0.86], 0.145, 0.125, { b: 'neck', k: 0.06 }),
          ell(C.belly, 0, 0.36, 0.14, 0.3, 0.2, 0.62, { paint: 1, soft: 0.02 }), cap(C.belly, [0, 0.62, 0.66], [0, 1.24, 1.0], 0.16, 0.085, { paint: 1, soft: 0.015 }), range(9, (i, t) => { const p = path([[0, 0.5, 0.72], [0, 0.84, 0.72], [0, 1.06, 0.84], [0, 1.26, 0.97]], t); return cap(C.belly2, [-0.14 + 0.04 * t, p[1], p[2]], [0.14 - 0.04 * t, p[1], p[2]], 0.011, 0.011, { paint: 1, soft: 0.006 }); }),
          ell(C.body, 0, 1.45, 0.94, 0.2, 0.17, 0.235, { b: 'head', k: 0.06, c2: C.body2, gr: [0.5, 1.2] }), cap(C.body, [0, 1.41, 1.06], [0, 1.35, 1.28], 0.115, 0.075, { b: 'head', k: 0.05 }), cap(C.belly, [0, 1.325, 1.02], [0, 1.285, 1.3], 0.1, 0.055, { paint: 1, soft: 0.012 }), both((s) => ell(C.body2, s * 0.12, 1.56, 1.04, 0.07, 0.03, 0.09, { b: 'head', k: 0.04, rot: [0.2, 0, -s * 0.3] })),
          orb(C.pearl, [0, 1.6, 1.09], 0.042, { b: 'head', emit: 0.9, m: 'irid' }), halo(C.fin2, [0, 1.6, 1.085], 0.046, 0.009, 'head', { f: [0, 0.5, 1], emit: 0, m: 'gloss' }), web(C.frill, range(6, (i, t) => { const p = [0, 1.61 - 0.02 * t - 0.07 * t * t, 1.02 - t * 0.3]; return [p, add(p, [0, 0.1 + 0.13 * Math.sin(Math.PI * (0.25 + 0.6 * t)), -0.1])]; }), { b: 'head', c2: C.frill2, rib: C.frill, ribR: 0.012, sag: 0.3, m: 'gloss' }),
          both((s) => [fan(C.frill, s, [0.155, 1.47, 0.86], F, 'frill' + L(s), { c2: C.frill2, rib: C.frill, r: 0.018, sag: 0.32, m: 'gloss', seg: 12, arch: [0.02, 0.03, -0.02] }), F.map((p) => orb(C.pearl, mir(s, p), 0.019, { b: 'frill' + L(s), m: 'irid', sides: 8, emit: 0.4 }))]),
          // breaking waves: each fin curls over at the tip, foam on the crest
          range(5, (i, t) => { const z = 0.3 - i * 0.24, y = 0.88 - 0.07 * Math.pow(Math.abs(t - 0.3), 1.5), h = [0.24, 0.34, 0.32, 0.24, 0.16][i]; return [blade(C.fin, [0, y - 0.02, z], [0, y + h, z - 0.16], h * 0.42, { shape: 'fin', n: [1, 0, 0], b: 'body', c2: C.fin2, g: [0.35, 0.95], th: 0.03, sweep: 0.42, m: 'gloss', rim: C.fin2, seg: 16 })]; }),
          // flippers with rays
          both((s) => [web(C.body, range(6, (i, t) => { const z0 = 0.5 - t * 0.28; return [[s * 0.27, 0.42, z0], [s * 0.52, 0.37 - 0.02 * t, z0 + 0.03 - t * 0.12], [s * (0.96 - t * 0.38), 0.18 + 0.04 * t, 0.56 - t * 0.44]]; }), { b: 'finF' + L(s), c2: C.fin2, g: [0.25, 1], rib: C.fin, ribR: 0.016, round: 1, sag: 0.14, th: 0.05, bil: 0.015, m: 'gloss', seg: 12 }), cap(C.body, [s * 0.25, 0.44, 0.42], [s * 0.5, 0.36, 0.44], 0.11, 0.045, { b: 'finF' + L(s), k: 0.05 }),
            web(C.body, range(5, (i, t) => { const z0 = -0.32 - t * 0.22; return [[s * 0.22, 0.42, z0], [s * 0.42, 0.34, z0 - 0.06 - t * 0.04], [s * (0.72 - t * 0.32), 0.2, -0.5 - t * 0.24]]; }), { b: 'finB' + L(s), c2: C.fin2, g: [0.25, 1], rib: C.fin, ribR: 0.013, round: 1, sag: 0.14, th: 0.04, m: 'gloss' }), cap(C.body, [s * 0.2, 0.44, -0.42], [s * 0.38, 0.35, -0.47], 0.09, 0.035, { b: 'finB' + L(s), k: 0.05 })]),
          cap(C.body, [0, 0.58, -0.58], [0, 0.64, -1.2], 0.235, 0.12, { b: 'tail', k: 0.1 }), cap(C.body, [0, 0.64, -1.2], [0, 0.74, -1.62], 0.12, 0.05, { b: 'tail2', k: 0.05, c2: C.body2 }),
          both((s) => web(C.fin, range(6, (i, t) => [[0, 0.75, -1.56 - t * 0.02], [s * (0.24 - t * 0.12), 0.79, -1.66 - t * 0.1], [s * (0.52 - t * 0.44), 0.82, -1.78 - 0.17 * Math.sin(t * 1.9) + (t > 0.9 ? 0.05 : 0)]]), { b: 'tail3', c2: C.fin2, rib: C.fin, ribR: 0.014, round: 1, sag: 0.14, th: 0.03, m: 'gloss' })),
        ],
        decals: [eyes('head', [0, 1.46, 0.94], 0.66, 0.1, 0.062, { style: 'jewel', iris: '#1a74c4', iris2: '#8ff0ff', lid: 0.2, lidC: C.body2, tilt: 0.1, wide: 0.88 }), smile('head', [0, 1.375, 1.08], -0.28, 0.07, 0.25, 0.007), both((s) => ({ kind: 'spot', b: 'head', at: [0, 1.36, 1.24], dir: [s * 0.35, 0.35, 1], r: [0.011, 0.007, 0.005], c: C.body2 })),
          both((s) => range(6, (i) => ({ kind: 'spot', b: 'body', at: [0, 0.6, 0.42 - i * 0.18], dir: [s, 0.34, 0], r: [0.036 - Math.abs(i - 2) * 0.005, 0.036 - Math.abs(i - 2) * 0.005, 0.016], c: C.pearl, emit: 1.0 })))],
      };
    },
  },

  // ---------------- earth ----------------
  pebbluff: {
    element: 'earth', stage: 1, next: 'cragwool', plan: 'quad', speed: 0.9, habitat: ['meadow', 'grass', 'rock'], awake: 'day',
    colors: { fluff: '#f0e8d6', fluff2: '#d4c6aa', face: '#bfae94', face2: '#9c8a70', hoof: '#5f5146', stone: '#8f897c', stone2: '#b5ad9e', horn: '#f2e6c8', horn2: '#b89a6a', moss: '#6fae56', inner: '#eab4a0' },
    build: (C) => ({
      step: 0.0165, mat: 'fur',
      bones: { body: { p: [0, 0.42, 0] }, head: { p: [0, 0.42, 0.3], parent: 'body' }, earL: { p: [-0.18, 0.48, 0.32], parent: 'head' }, earR: { p: [0.18, 0.48, 0.32], parent: 'head' },
        legFL: { p: [-0.2, 0.24, 0.22], parent: 'body' }, legFR: { p: [0.2, 0.24, 0.22], parent: 'body' }, legBL: { p: [-0.2, 0.24, -0.22], parent: 'body' }, legBR: { p: [0.2, 0.24, -0.22], parent: 'body' } },
      prims: [
        // a lamb that is mostly wool; the stones on its back are its own, and it is proud of them
        ell(C.fluff2, 0, 0.46, -0.04, 0.34, 0.28, 0.36, { b: 'body', w: 0.07 }), wool([C.fluff], [0, 0.46, -0.04], [0.32, 0.26, 0.34], 64, 0.09, 0.135, 'body', { c2: C.fluff2, skip: (d) => d[1] < -0.85 }),
        legs4((n, sx, sz) => [cap(C.face, [sx * 0.19, 0.28, sz * 0.2 - 0.02], [sx * 0.2, 0.1, sz * 0.21 - 0.01], 0.075, 0.056, { b: n, k: 0.03, c2: C.face2 }), hoof(C.hoof, [sx * 0.2, 0, sz * 0.21 - 0.01], 0.058, n)]),
        ell(C.face, 0, 0.45, 0.38, 0.185, 0.175, 0.15, { b: 'head', k: 0.03 }), both((s) => ell(C.face, s * 0.085, 0.395, 0.42, 0.1, 0.085, 0.1, { b: 'head', k: 0.05 })), ell(C.fluff, 0, 0.375, 0.5, 0.085, 0.055, 0.05, { paint: 1, soft: 0.015, rough: 0.008 }),
        wool([C.fluff], [0, 0.63, 0.32], [0.13, 0.06, 0.1], 16, 0.055, 0.08, 'head', { c2: C.fluff2, seed: 3 }),
        both((s) => [blade(C.face, [s * 0.155, 0.51, 0.34], [s * 0.37, 0.42, 0.35], 0.07, { n: [s * 0.35, 1, 0.55], th: 0.024, b: 'ear' + L(s), m: 'fur', bow: 0.12, c2: C.face2 }), blade(C.inner, [s * 0.18, 0.522, 0.362], [s * 0.33, 0.452, 0.376], 0.038, { n: [s * 0.35, 1, 0.55], th: 0.014, b: 'ear' + L(s), bow: 0.13 })]),
        tube(C.horn2, [[0, 0.63, 0.4], [0, 0.74, 0.43], [0, 0.83, 0.42]], [0.042, 0.03, 0.004], { b: 'head', c2: C.horn, m: 'gloss', ridge: 0.14, ridges: 5, seg: 20 }),
        rock(C.stone, [0, 0.72, -0.06], 0.165, 0.22, 'body', { c2: C.moss, g: [0.62, 0.86] }), rock(C.stone2, [0.18, 0.68, -0.18], 0.11, 0.15, 'body', { d: [0.04, 0.15, -0.02], turn: 0.4 }), rock(C.stone, [-0.17, 0.68, -0.2], 0.125, 0.17, 'body', { d: [-0.04, 0.17, -0.02], turn: 0.7 }), rock(C.stone2, [0.02, 0.66, -0.3], 0.085, 0.13, 'body', { d: [0, 0.12, -0.05] }),
        tufts(C.moss, [[[0.03, 0.91, -0.06], [0.02, 0.06, 0.02]], [[-0.02, 0.91, -0.08], [-0.03, 0.05, 0]], [[0.0, 0.91, -0.03], [0.0, 0.045, 0.03]]], 0.012, 'body'), wool([C.fluff], [0, 0.45, -0.44], [0.05, 0.05, 0.04], 7, 0.05, 0.065, 'body', { c2: C.fluff2 }),
      ],
      decals: [eyes('head', [0, 0.46, 0.38], 0.5, 0.06, 0.054, { style: 'jewel', iris: '#5a3c22', iris2: '#d8a45c', wide: 0.84 }), nose('head', [0, 0.42, 0.4], -0.12, [0.026, 0.018, 0.012], '#5a4038'), wMouth('head', [0, 0.41, 0.4], -0.42, 0.024, 0.006), cheeks('head', [0, 0.43, 0.38], 0.9, -0.3, [0.036, 0.022, 0.01])],
    }),
  },
  cragwool: {
    element: 'earth', stage: 2, plan: 'quad', speed: 1.2, habitat: ['meadow', 'rock', 'grass'], awake: 'day',
    colors: { fluff: '#eadfc8', fluff2: '#c4b496', face: '#a8977e', face2: '#7a6a56', hoof: '#3e342c', stone: '#8f897e', stone2: '#aaa294', stone3: '#716b61', horn: '#b4a68c', horn2: '#6a5e4e', moss: '#62a24c', moss2: '#94c458', petal: '#ff9fc0', center: '#ffe27a' },
    build: (C) => {
      const plate = (c, x, y, z, hx, hy, hz, rot) => box(c, x, y, z, hx, hy, hz, 0.022, { rot, b: 'body', k: 0.006, m: 'stone' });
      const H = (s) => range(15, (i, t) => { const a = -0.5 + t * 6.6, R = 0.235 * (1 - 0.62 * t); return [s * (0.17 + 0.05 * Math.sin(Math.min(1, t * 4) * 1.57) + t * 0.16), 1.09 + Math.sin(a) * R, 0.66 - Math.cos(a) * R]; });
      return {
        step: 0.0275, mat: 'fur',
        bones: { body: { p: [0, 0.86, 0] }, head: { p: [0, 0.92, 0.6], parent: 'body' }, earL: { p: [-0.2, 0.96, 0.74], parent: 'head' }, earR: { p: [0.2, 0.96, 0.74], parent: 'head' },
          legFL: { p: [-0.3, 0.56, 0.38], parent: 'body' }, legFR: { p: [0.3, 0.56, 0.38], parent: 'body' }, legBL: { p: [-0.3, 0.56, -0.38], parent: 'body' }, legBR: { p: [0.3, 0.56, -0.38], parent: 'body' } },
        prims: [
          // the wool is still there underneath, but its back has turned to stone plates, and something has begun to grow on them
          ell(C.fluff2, 0, 0.88, 0, 0.42, 0.35, 0.58, { b: 'body', w: 0.09 }), wool([C.fluff], [0, 0.86, 0], [0.4, 0.32, 0.57], 56, 0.125, 0.19, 'body', { c2: C.fluff2, orb: 10, skip: (d) => d[1] < -0.85 || d[1] > 0.7 }),
          plate(C.stone, 0.02, 1.25, 0.24, 0.29, 0.075, 0.19, [0.24, 0.08, 0.05]), plate(C.stone2, -0.02, 1.29, -0.16, 0.31, 0.08, 0.2, [-0.08, -0.12, -0.04]), plate(C.stone3, 0, 1.15, -0.55, 0.26, 0.07, 0.17, [-0.6, 0, 0]),
          both((s) => [plate(C.stone2, s * 0.44, 1.08, 0.14, 0.19, 0.06, 0.24, [0, 0.1 * s, -s * 0.8]), plate(C.stone, s * 0.45, 1.06, -0.32, 0.19, 0.06, 0.2, [0, -0.1 * s, -s * 0.85]), plate(C.stone3, s * 0.33, 1.11, 0.5, 0.15, 0.055, 0.13, [0.45, 0, -s * 0.6])]),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.36 : -0.42; return [beastLeg(C.face2, n, sx, F, { at: [0.29, z], h: 0.66, r: 0.1, in: 0.26 }), rock(C.stone3, [sx * 0.29, 0.2, z + 0.075], 0.07, 0.24, n, { sx: 0.8 }), hoof(C.hoof, [sx * 0.29, 0, z + 0.02], 0.094, n), wool([C.fluff], [sx * 0.29, 0.6, z], [0.09, 0.05, 0.1], 7, 0.085, 0.105, n, { c2: C.fluff2, orb: 10 })]; }),
          ell(C.face, 0, 0.98, 0.8, 0.2, 0.2, 0.2, { b: 'head', k: 0.05 }), cap(C.face, [0, 0.95, 0.88], [0, 0.82, 1.05], 0.14, 0.095, { b: 'head', k: 0.06, c2: C.face2 }), both((s) => ell(C.face, s * 0.12, 1.06, 0.9, 0.08, 0.045, 0.07, { b: 'head', k: 0.04 })),
          wool([C.fluff], [0, 1.18, 0.74], [0.13, 0.06, 0.12], 16, 0.07, 0.1, 'head', { c2: C.fluff2, orb: 9 }), rock(C.stone, [0, 1.13, 0.93], 0.1, 0.1, 'head', { d: [0, 0.11, 0.05], sx: 1.2 }), tufts(C.fluff, [[[0, 0.78, 1.0], [0, -0.2, 0.02]], [[0.05, 0.79, 0.98], [0.03, -0.15, 0.01]], [[-0.05, 0.79, 0.98], [-0.03, -0.15, 0.01]]], 0.05, 'head', { c2: C.fluff2 }),
          both((s) => [tube(C.horn, H(s), (t) => 0.1 * (1 - t) + 0.012, { b: 'head', c2: C.horn2, m: 'horn', ridge: 0.13, ridges: 16, seg: 80, sides: 11 }), blade(C.face, [s * 0.19, 0.99, 0.8], [s * 0.4, 0.88, 0.82], 0.065, { n: [s * 0.3, 1, 0.5], th: 0.026, b: 'ear' + L(s), m: 'fur', c2: C.face2, bow: 0.1 })]),
          // moss in the joints, and one flower that chose the best place
          ell(C.moss, 0, 1.38, 0.0, 0.27, 0.075, 0.26, { paint: 1, soft: 0.012, rough: 0.05, m: 'cloud' }), range(9, (i) => { const a = i * 2.4, q = 0.06 + 0.02 * i, x = Math.sin(a) * q, z = Math.cos(a) * q; return tufts(i % 2 ? C.moss : C.moss2, [[[x, 1.35, z], [Math.sin(a) * 0.04, 0.09, Math.cos(a) * 0.04]]], 0.014, 'body'); }), tube(C.moss, [[0.1, 1.34, -0.06], [0.12, 1.45, -0.06], [0.1, 1.54, -0.05]], [0.013, 0.01, 0.009], { b: 'body' }), flower(C.petal, C.center, [0.1, 1.545, -0.045], 0.1, [0, 0.75, 0.7], 'body', { c2: '#ffe6f0', w: 0.5 }), blade(C.moss2, [0.115, 1.42, -0.06], [0.2, 1.46, -0.03], 0.025, { n: [0, 1, 0.3], b: 'body', th: 0.006 }),
        ],
        decals: [eyes('head', [0, 0.98, 0.8], 0.62, 0.06, 0.054, { style: 'slit', slit: 'h', iris: '#f0b84a', lid: 0.28, lidC: C.face2, tilt: 0.14 }), nose('head', [0, 0.86, 0.98], 0.22, [0.048, 0.026, 0.018], '#3e3028'), mouthLine('head', [0, 0.84, 0.98], -0.45, [[-0.045, 0.01], [0, -0.004], [0.045, 0.01]], 0.007)],
      };
    },
  },

  // ---------------- light ----------------
  glimmoth: {
    element: 'light', stage: 1, next: 'lunarwing', plan: 'fly', speed: 1.4, habitat: ['grass', 'meadow', 'forest', 'plot', 'path'], awake: 'night',
    colors: { fluff: '#f3eeff', fluff2: '#cfc2f0', wing: '#c8b8ff', wing2: '#8fa0ff', edge: '#6a62c8', spot: '#ffe08a', glow: '#bff0ff', stalk: '#6a5a8a' },
    build: (C) => { const up = [[0.2, 1.16], [0.36, 1.25], [0.54, 1.21], [0.63, 1.06], [0.56, 0.93], [0.34, 0.88], [0.18, 0.9]].map(([x, y]) => [x, y, -0.09]), lo = [[0.3, 0.92], [0.42, 0.84], [0.41, 0.72], [0.3, 0.64], [0.19, 0.67], [0.11, 0.76]].map(([x, y]) => [x, y, -0.11]); return {
      step: 0.017, mat: 'fur',
      bones: { body: { p: [0, 0.9, 0] }, wingL: { p: [-0.1, 0.95, -0.06], parent: 'body' }, wingR: { p: [0.1, 0.95, -0.06], parent: 'body' }, wingL2: { p: [-0.08, 0.82, -0.06], parent: 'body' }, wingR2: { p: [0.08, 0.82, -0.06], parent: 'body' } },
      prims: [
        // a powder puff with wings; its lamps are always lit, in case someone is looking for it
        ell(C.fluff, 0, 0.94, 0, 0.19, 0.19, 0.18, { b: 'body' }), ell(C.wing2, 0, 0.7, -0.03, 0.095, 0.15, 0.09, { b: 'body', k: 0.05, c2: C.edge, gd: [0, -1, 0] }), [0.72, 0.65, 0.59].map((y) => cap(C.fluff2, [-0.1, y, 0.02], [0.1, y, 0.02], 0.014, 0.014, { paint: 1, soft: 0.006, scl: [1, 1, 9], o: [0, y, 0.02] })),
        ruff([C.fluff, C.fluff2], [0, 0.84, 0], [0, 1, 0], { n: 18, r0: 0.1, len: 0.15, w: 0.055, lay: 0.6, b: 'body', m: 'fur', seed: 2 }), ruff([C.fluff], [0, 0.88, 0], [0, 1, 0], { n: 15, r0: 0.12, len: 0.12, w: 0.055, lay: 0.5, b: 'body', m: 'fur', seed: 5 }), tufts(C.fluff, [[[0, 1.11, 0.07], [0.02, 0.09, 0.03]], [[-0.03, 1.11, 0.06], [-0.05, 0.07, 0.02]], [[0.03, 1.11, 0.06], [0.06, 0.06, 0.02]]], 0.026, 'body'),
        both((s) => [frond(C.stalk, [[s * 0.06, 1.09, 0.06], [s * 0.1, 1.2, 0.1], [s * 0.17, 1.29, 0.12]], 0.035, 6, 'body', { n: [0, 0, 1], r: 0.012, c2: C.wing2 }), orb(C.glow, [s * 0.18, 1.32, 0.125], 0.045, { b: 'body', emit: 1.6, sides: 12 })]),
        both((s) => [sail(C.wing2, s, [0.08, 0.98, -0.06], up, 'wing' + L(s), { c2: C.wing, g: [0.2, 0.8] }), sail(C.edge, s, [0.08, 0.98, -0.065], up.map((p) => add([0.08, 0.98, -0.095], add(p, [0.08, 0.98, -0.09], -1), 1.07)), 'wing' + L(s), { th: 0.012 }), sail(C.wing, s, [0.07, 0.86, -0.08], lo, 'wing' + L(s) + '2', { c2: C.wing2, g: [0.2, 0.9] }), sail(C.edge, s, [0.07, 0.86, -0.09], lo.map((p) => add([0.07, 0.86, -0.115], add(p, [0.07, 0.86, -0.11], -1), 1.09)), 'wing' + L(s) + '2', { th: 0.012 }),
          orb(C.edge, [s * 0.42, 1.06, -0.085], [0.092, 0.092, 0.016], { b: 'wing' + L(s) }), orb(C.spot, [s * 0.42, 1.06, -0.085], [0.074, 0.074, 0.024], { b: 'wing' + L(s), emit: 1.0 }), orb(C.fluff, [s * 0.44, 1.08, -0.085], [0.024, 0.024, 0.032], { b: 'wing' + L(s), emit: 0.9, sides: 10 }), orb(C.spot, [s * 0.3, 0.77, -0.105], [0.034, 0.034, 0.018], { b: 'wing' + L(s) + '2', emit: 0.9, sides: 12 })]),
        both((s) => range(2, (i) => tube(C.stalk, [[s * (0.05 + i * 0.05), 0.79, 0.11], [s * (0.06 + i * 0.06), 0.74, 0.17], [s * (0.05 + i * 0.05), 0.71, 0.17]], [0.013, 0.011, 0.009], { b: 'body', sides: 6 }))),
      ],
      decals: [eyes('body', [0, 0.95, 0], 0.5, 0.12, 0.052, { style: 'jewel', iris: '#5a4ab8', iris2: '#bff0ff', wide: 0.86 }), smile('body', [0, 0.93, 0], -0.06, 0.018, 0.5, 0.005), cheeks('body', [0, 0.93, 0], 0.85, -0.05, [0.032, 0.02, 0.009], '#ffb0d0')],
    }; },
  },
  lunarwing: {
    element: 'light', stage: 2, plan: 'fly', speed: 1.8, habitat: ['grass', 'meadow', 'forest', 'path'], awake: 'night',
    colors: { fluff: '#f6f2ff', fluff2: '#cdbff2', wing: '#9f8cf0', wing2: '#5a62d8', edge: '#3c3a94', moon: '#fff2b0', glow: '#d0f6ff', stalk: '#4e4070' },
    build: (C) => { const up = [[0.24, 1.6], [0.44, 1.86], [0.47, 1.6], [0.6, 1.45], [0.78, 1.4], [0.98, 1.5], [0.86, 1.24], [0.62, 1.09], [0.36, 1.08], [0.2, 1.14]].map(([x, y]) => [x, y, -0.11]), lo = [[0.36, 1.14], [0.52, 1.02], [0.54, 0.88], [0.45, 0.8], [0.3, 0.84], [0.16, 0.95]].map(([x, y]) => [x, y, -0.13]); return {
      step: 0.021, mat: 'fur',
      bones: { body: { p: [0, 1.2, 0] }, wingL: { p: [-0.14, 1.26, -0.08], parent: 'body' }, wingR: { p: [0.14, 1.26, -0.08], parent: 'body' }, wingL2: { p: [-0.1, 1.06, -0.08], parent: 'body' }, wingR2: { p: [0.1, 1.06, -0.08], parent: 'body' },
        streamL: { p: [-0.44, 0.88, -0.1], parent: 'wingL2' }, streamR: { p: [0.44, 0.88, -0.1], parent: 'wingR2' } },
      prims: [
        // each upper wing is a night sky with the moon in it; on a clear night the moons wax and wane together
        ell(C.fluff, 0, 1.25, 0, 0.235, 0.245, 0.22, { b: 'body' }), ell(C.wing2, 0, 0.93, -0.04, 0.115, 0.22, 0.11, { b: 'body', k: 0.06, c2: C.edge, gd: [0, -1, 0] }), [1.0, 0.91, 0.82].map((y) => ell(C.fluff2, 0, y, -0.02, 0.16, 0.014, 0.16, { paint: 1, soft: 0.006 })),
        [[1.13, 0.12, 0.2, 0.62], [1.18, 0.15, 0.17, 0.5]].map(([y, r0, len, lay], i) => ruff([C.fluff, i ? C.fluff : C.fluff2], [0, y, 0], [0, 1, 0], { n: 20, r0, len, w: 0.065, lay, b: 'body', m: 'fur', seed: 2 + i })), moon(C.moon, 1, [0, 1.055, 0.262], 0.062, 1.9, 7.3, 0.034, 'body', { emit: 0.9, th: 0.02 }), tufts(C.fluff, [[[0, 1.47, 0.07], [0.02, 0.12, 0.04]], [[-0.04, 1.47, 0.06], [-0.07, 0.09, 0.02]], [[0.04, 1.47, 0.06], [0.08, 0.08, 0.02]]], 0.032, 'body'),
        both((s) => [frond(C.stalk, [[s * 0.08, 1.44, 0.08], [s * 0.14, 1.6, 0.13], [s * 0.26, 1.73, 0.16]], 0.06, 9, 'body', { n: [0, 0, 1], r: 0.015, c2: C.wing }), orb(C.glow, [s * 0.275, 1.765, 0.165], 0.055, { b: 'body', emit: 1.6, sides: 12 })]),
        both((s) => { const w = 'wing' + L(s), Z = (P, c, k, z) => P.map((p) => { const d = add(p, c, -1); return add(add(c, d, k), [0, 0, z]); }); return [sail(C.wing2, s, [0.12, 1.3, -0.08], up, w, { c2: C.wing, g: [0.15, 0.85], m: 'star' }), sail(C.edge, s, [0.12, 1.3, -0.088], Z(up, [0.12, 1.3, -0.11], 1.06, -0.004), w, { th: 0.012 }), sail(C.wing, s, [0.1, 1.1, -0.1], lo, w + '2', { c2: C.wing2, m: 'star' }), sail(C.edge, s, [0.1, 1.1, -0.108], Z(lo, [0.1, 1.1, -0.13], 1.08, -0.004), w + '2', { th: 0.012 }),
          moon(C.moon, s, [0.68, 1.54, -0.1], 0.33, 2.0, 5.0, 0.11, w, { emit: 0.95, th: 0.034 }), orb(C.moon, [s * 0.38, 0.95, -0.125], [0.042, 0.042, 0.022], { b: w + '2', emit: 0.9, sides: 12 }),
          tube(C.wing2, [[s * 0.44, 0.86, -0.13], [s * 0.54, 0.72, -0.12], [s * 0.54, 0.56, -0.13], [s * 0.63, 0.44, -0.12]], [0.045, 0.028, 0.02, 0.012], { b: 'stream' + L(s), flat: 0.5, up: [0, 0, 1], c2: C.wing, seg: 16 }), moon(C.moon, s, [0.65, 0.4, -0.12], 0.055, 0.2, 5.3, 0.028, 'stream' + L(s), { emit: 1.1, th: 0.018 })]; }),
        both((s) => range(2, (i) => tube(C.stalk, [[s * (0.06 + i * 0.07), 1.07, 0.14], [s * (0.07 + i * 0.08), 1.0, 0.22], [s * (0.06 + i * 0.06), 0.95, 0.22]], [0.016, 0.014, 0.011], { b: 'body', sides: 6 }))),
      ],
      decals: [eyes('body', [0, 1.27, 0], 0.5, 0.12, 0.066, { style: 'jewel', iris: '#5a3cc0', iris2: '#d0c4ff', wide: 0.84, lash: C.stalk }), smile('body', [0, 1.24, 0], -0.06, 0.022, 0.5, 0.006), cheeks('body', [0, 1.24, 0], 0.85, -0.05, [0.04, 0.025, 0.011], '#ffb0d0')],
    }; },
  },

  // ---------------- air ----------------
  whiffle: {
    element: 'air', stage: 1, next: 'galecrest', plan: 'hop', speed: 1.5, habitat: ['meadow', 'grass', 'sand', 'rock'], awake: 'day',
    colors: { body: '#f8fbff', shade: '#c2d8f0', wing: '#a4cbf2', wing2: '#eaf5ff', beak: '#ffb84a', beak2: '#f08a2a', feet: '#ffa040', tuft: '#6cb4fa' },
    build: (C) => ({
      step: 0.0145, mat: 'cloud',
      bones: { body: { p: [0, 0.32, 0] }, wingL: { p: [-0.26, 0.32, -0.02], parent: 'body' }, wingR: { p: [0.26, 0.32, -0.02], parent: 'body' },
        footL: { p: [-0.1, 0.06, 0.06], parent: 'body' }, footR: { p: [0.1, 0.06, 0.06], parent: 'body' }, tuft: { p: [0, 0.58, 0.06], parent: 'body' }, tail: { p: [0, 0.3, -0.26], parent: 'body' } },
      prims: [
        // a little cloud with a beak
        ell(C.body, 0, 0.33, 0.01, 0.275, 0.255, 0.27, { b: 'body', c2: C.shade, gd: [0, -1, 0], gr: [0.55, 1.05] }),
        [[0, 0.53, -0.05, 0.13], [0.17, 0.49, -0.08, 0.115], [-0.17, 0.49, -0.08, 0.115], [0.25, 0.35, -0.12, 0.11], [-0.25, 0.35, -0.12, 0.11], [0.0, 0.42, -0.24, 0.13], [0.15, 0.3, -0.23, 0.12], [-0.15, 0.3, -0.23, 0.12], [0.15, 0.17, -0.15, 0.1], [-0.15, 0.17, -0.15, 0.1], [0.1, 0.54, 0.05, 0.085], [-0.1, 0.54, 0.05, 0.085]].map(([x, y, z, r]) => ell(C.body, x, y, z, r, r, r, { b: 'body', k: 0.022, c2: C.shade, gd: [0, -1, 0], gr: [0.5, 1.1] })),
        lathe(C.beak, [0, 0.325, 0.255], [0, 0.3, 0.37], [[0.05, 0], [0.044, 0.35], [0.02, 0.8], [0.001, 1]], { b: 'body', m: 'gloss', c2: C.beak2, sx: 1.15, sides: 14 }), lathe(C.beak2, [0, 0.292, 0.25], [0, 0.275, 0.325], [[0.034, 0], [0.028, 0.5], [0.001, 1]], { b: 'body', m: 'gloss', sides: 12 }),
        both((s) => [range(4, (i, t) => blade(C.wing, [s * 0.265, 0.36 - i * 0.02, 0.05 - t * 0.09], [s * (0.35 - 0.02 * i), 0.22 + i * 0.035, -0.06 - t * 0.14], 0.05, { shape: 'feather', n: [s, 0.25, 0.1], b: 'wing' + L(s), c2: C.wing2, th: 0.014, bow: 0.12, m: 'fur' })), ell(C.body, s * 0.265, 0.36, 0.0, 0.055, 0.06, 0.08, { b: 'wing' + L(s), k: 0.02 })]),
        both((s) => { const f = [s * 0.1, 0.045, 0.05]; return [tube(C.feet, [[s * 0.1, 0.13, 0.02], f], [0.022, 0.024], { b: 'foot' + L(s), m: 'gloss' }), [-0.5, 0, 0.5].map((a) => tube(C.feet, [f, [f[0] + Math.sin(a) * 0.055, 0.032, f[2] + Math.cos(a) * 0.055], [f[0] + Math.sin(a) * 0.095, 0.018, f[2] + Math.cos(a) * 0.095]], [0.026, 0.022, 0.014], { b: 'foot' + L(s), m: 'gloss', c2: C.beak2, sides: 8 }))]; }),
        both((s) => tube(C.tuft, [[s * 0.015, 0.6, 0.05], [s * 0.045, 0.71, 0.07], [s * 0.12, 0.755, 0.1], [s * 0.165, 0.705, 0.12], [s * 0.13, 0.67, 0.125]], [0.03, 0.03, 0.024, 0.017, 0.006], { b: 'tuft', c2: C.wing2, m: 'gloss', seg: 20 })), [-0.55, 0, 0.55].map((a) => blade(C.wing, [0, 0.36, -0.32], [Math.sin(a) * 0.15, 0.47 - Math.abs(a) * 0.05, -0.47], 0.05, { shape: 'feather', n: [Math.sin(a) * 0.4, 1, 0.5], b: 'tail', c2: C.wing2, th: 0.014, m: 'fur' })),
      ],
      decals: [eyes('body', [0, 0.36, 0.01], 0.42, 0.1, 0.044, { style: 'jewel', iris: '#2c64b8', iris2: '#9adcff', wide: 0.88 }), cheeks('body', [0, 0.33, 0.01], 0.66, -0.06, [0.034, 0.021, 0.01], '#ffb4c8')],
    }),
  },
  galecrest: {
    element: 'air', stage: 2, plan: 'fly', flap: 'z', glide: true, speed: 3.2, habitat: ['meadow', 'sand', 'rock', 'grass'], awake: 'day',
    colors: { body: '#3f8fe0', body2: '#245cae', belly: '#f2f9ff', wing: '#2f6fc8', wing2: '#7cc0f8', tip: '#eaf6ff', beak: '#ffcf5a', beak2: '#c8842a', crest: '#ffffff' },
    build: (C) => ({
      step: 0.0165, mat: 'fur',
      bones: { body: { p: [0, 1.1, 0] }, head: { p: [0, 1.2, 0.32], parent: 'body' }, wingL: { p: [-0.14, 1.16, 0.02], parent: 'body' }, wingR: { p: [0.14, 1.16, 0.02], parent: 'body' }, wingL2: { p: [-0.7, 1.2, -0.1], parent: 'wingL' }, wingR2: { p: [0.7, 1.2, -0.1], parent: 'wingR' }, tail: { p: [0, 1.06, -0.38], parent: 'body' } },
      prims: [
        // sleek now: a swift with blade wings and a forked tail
        ell(C.body, 0, 1.1, 0, 0.165, 0.16, 0.4, { b: 'body', c2: C.body2, gr: [0.5, 1.1] }), ell(C.belly, 0, 0.98, 0.08, 0.15, 0.115, 0.38, { paint: 1, soft: 0.012, rough: 0.015 }), ell(C.body, 0, 1.21, 0.36, 0.145, 0.135, 0.155, { b: 'head', k: 0.08, c2: C.body2, gr: [0.5, 1.1] }), both((s) => ell(C.belly, s * 0.07, 1.145, 0.44, 0.075, 0.055, 0.09, { paint: 1, soft: 0.008, rough: 0.01 })), both((s) => cap(C.body2, [s * 0.09, 1.235, 0.47], [s * 0.15, 1.24, 0.26], 0.022, 0.032, { paint: 1, soft: 0.008 })),
        tube(C.beak, [[0, 1.205, 0.485], [0, 1.2, 0.57], [0, 1.165, 0.63]], [0.042, 0.028, 0.003], { b: 'head', m: 'gloss', c2: C.beak2 }), tube(C.beak2, [[0, 1.175, 0.48], [0, 1.165, 0.57]], [0.026, 0.004], { b: 'head', m: 'gloss' }),
        [[0, 0.33, 0.045], [-0.6, 0.25, 0.034], [0.6, 0.25, 0.034], [-1.1, 0.17, 0.026], [1.1, 0.17, 0.026]].map(([a, l, w]) => blade(C.body2, [Math.sin(a) * 0.04, 1.33, 0.36], [Math.sin(a) * l * 0.55, 1.33 + l * 0.62, 0.36 - l * 0.95], w, { shape: 'feather', n: [Math.sin(a) * 0.5, 0.8, 0.7], b: 'head', c2: C.crest, g: [0.15, 0.6], bow: 0.16, th: 0.012 })),
        tufts(C.belly, [[[0, 1.06, 0.36], [0, -0.13, 0.03]], [[0.05, 1.06, 0.34], [0.04, -0.12, 0.0]], [[-0.05, 1.06, 0.34], [-0.04, -0.12, 0.0]]], 0.045, 'body'),
        both((s) => wingF(s, { sh: [0.12, 1.16, 0.08], el: [0.36, 1.21, 0.05], wr: [0.6, 1.21, 0.07], tip: [0.8, 1.2, -0.03] }, { c: C.wing, c2: C.tip, g: [0.6, 0.85], cov: C.body, cov2: C.wing2, cov3: C.body2, n: 13, len: 0.42, back: [0.18, -0.04, -1], b: ['wing' + L(s), 'wing' + L(s) + '2'], r: 0.045 })),
        both((s) => [blade(C.wing, [s * 0.03, 1.09, -0.32], [s * 0.3, 1.02, -1.08], 0.06, { shape: 'feather', n: [0, 1, 0], b: 'tail', c2: C.tip, g: [0.6, 0.9], sweep: 0, bow: -0.06, th: 0.014, seg: 16 }), blade(C.body2, [s * 0.05, 1.095, -0.32], [s * 0.2, 1.05, -0.78], 0.055, { shape: 'feather', n: [0, 1, 0], b: 'tail', c2: C.wing2, th: 0.012 }), tube(C.beak2, [[s * 0.06, 0.97, -0.16], [s * 0.065, 0.92, -0.24], [s * 0.065, 0.93, -0.3]], [0.02, 0.014, 0.012], { b: 'body', m: 'scale' }), [-0.02, 0, 0.02].map((x) => tube(C.beak2, [[s * 0.065, 0.93, -0.3], [s * 0.065 + x, 0.905, -0.345], [s * 0.065 + x * 1.3, 0.875, -0.35]], [0.01, 0.009, 0.001], { b: 'body', sides: 6 }))]), blade(C.body2, [0, 1.1, -0.32], [0, 1.07, -0.62], 0.06, { shape: 'feather', n: [0, 1, 0], b: 'tail', th: 0.012 }),
      ],
      decals: [eyes('head', [0, 1.22, 0.36], 0.72, 0.1, 0.046, { style: 'jewel', iris: '#1a54a8', iris2: '#8fe0ff', lid: 0.24, tilt: 0.34, lidC: C.body2, wide: 0.88 })],
    }),
  },

  // ---------------- spark ----------------
  zibble: {
    element: 'spark', stage: 1, next: 'boltwhip', plan: 'quad', speed: 2.3, habitat: ['grass', 'meadow', 'path', 'scorch', 'plot'], awake: 'day',
    colors: { body: '#ffd84a', body2: '#f4a828', belly: '#fff4c4', stripe: '#4a3a6e', spark: '#8ff0ff' },
    build: (C) => {
      const coil = (s) => range(40, (i, t) => { const a = t * 4 * Math.PI * 2, R = 0.03 * Math.min(1, t * 6 + 0.2); return [s * (0.08 + 0.04 * t + Math.cos(a) * R), 0.535 + t * 0.225, 0.16 + Math.sin(a) * R]; });
      return {
        step: 0.0135, mat: WET,
        bones: { body: { p: [0, 0.26, 0] }, head: { p: [0, 0.36, 0.14], parent: 'body' }, antL: { p: [-0.08, 0.54, 0.16], parent: 'head' }, antR: { p: [0.08, 0.54, 0.16], parent: 'head' }, tail: { p: [0, 0.24, -0.22], parent: 'body' }, tail2: { p: [0, 0.3, -0.38], parent: 'tail' },
          legFL: { p: [-0.12, 0.2, 0.1], parent: 'body' }, legFR: { p: [0.12, 0.2, 0.1], parent: 'body' }, legBL: { p: [-0.12, 0.2, -0.14], parent: 'body' }, legBR: { p: [0.12, 0.2, -0.14], parent: 'body' } },
        prims: [
          // a round little gecko with springy antennae and a tail shaped like a spark
          ell(C.body, 0, 0.25, -0.05, 0.165, 0.14, 0.215, { b: 'body', c2: C.body2, gr: [0.5, 1.1] }), ell(C.body, 0, 0.385, 0.15, 0.215, 0.18, 0.18, { b: 'head', k: 0.06, c2: C.body2, gr: [0.6, 1.2] }), both((s) => ell(C.body, s * 0.1, 0.335, 0.21, 0.115, 0.09, 0.11, { b: 'head', k: 0.05 })), ell(C.belly, 0, 0.155, 0.05, 0.13, 0.09, 0.2, { paint: 1, soft: 0.01 }), ell(C.belly, 0, 0.285, 0.29, 0.14, 0.07, 0.07, { paint: 1, soft: 0.01 }),
          legs4((n, sx, sz) => { const z = sz * 0.12 - 0.02, f = [sx * 0.165, 0.035, z + 0.02]; return [cap(C.body, [sx * 0.11, 0.2, z], [sx * 0.16, 0.05, z + 0.01], 0.056, 0.038, { b: n, k: 0.04, c2: C.body2 }), [-0.9, -0.3, 0.3, 0.9].map((a) => { const A = a + sx * 0.35, e = [f[0] + Math.sin(A) * 0.066, 0.02, f[2] + Math.cos(A) * 0.066]; return [tube(C.body2, [f, e], [0.017, 0.013], { b: n, sides: 6, m: WET }), orb(C.body2, e, [0.02, 0.015, 0.02], { b: n, sides: 8, m: 'gloss' })]; })]; }),
          tube(C.body, [[0, 0.24, -0.22], [0, 0.245, -0.34], [0.06, 0.31, -0.42], [0.04, 0.4, -0.46], [-0.02, 0.45, -0.48]], [0.09, 0.072, 0.056, 0.042, 0.026], { b: ['tail', 'tail', 'tail2', 'tail2'], c2: C.body2, m: WET, seg: 20 }), bolt(C.spark, [-0.02, 0.43, -0.48], [0.1, 0.3, -0.06], 0.1, 'tail2'),
          // three little lightning marks across the back
          [-0.02, -0.12, -0.21].map((z, i) => both((s) => [cap(C.stripe, [0, 0.4, z - 0.03], [s * 0.08, 0.37, z + 0.025], 0.013, 0.013, { paint: 1, soft: 0.005 }), cap(C.stripe, [s * 0.08, 0.37, z + 0.025], [s * (0.15 - i * 0.01), 0.3, z - 0.035], 0.013, 0.007, { paint: 1, soft: 0.005 })])),
          both((s) => [tube(C.stripe, coil(s), [0.014, 0.012, 0.01], { b: 'ant' + L(s), seg: 80, sides: 7, m: 'gloss' }), orb(C.spark, [s * 0.15, 0.785, 0.16], 0.042, { b: 'ant' + L(s), emit: 1.4, sides: 12 })]),
        ],
        decals: [eyes('head', [0, 0.4, 0.15], 0.54, 0.08, 0.06, { style: 'jewel', iris: '#1f6ae0', iris2: '#8ff4ff', wide: 0.86 }), wMouth('head', [0, 0.36, 0.15], -0.18, 0.032, 0.0075), cheeks('head', [0, 0.37, 0.15], 0.86, -0.2, [0.03, 0.018, 0.008], '#ff9a5a'), both((s) => ({ kind: 'spot', b: 'head', at: [0, 0.37, 0.15], dir: [s * 0.06, 0.0, 1], r: [0.005, 0.004, 0.003], c: C.stripe }))],
      };
    },
  },
  boltwhip: {
    element: 'spark', stage: 2, plan: 'biped', speed: 4, habitat: ['meadow', 'grass', 'scorch', 'path'], awake: 'day',
    colors: { body: '#f5c02e', body2: '#d88a1a', belly: '#fff0b0', stripe: '#3e3366', crest: '#6ff0ff', crest2: '#2a9ae0', spark: '#bff8ff' },
    build: (C) => {
      // the crest: tall jagged fins from the head down to the tail, lit from within
      const fins = [[1.17, 0.52, 0.17, 'head'], [1.17, 0.4, 0.24, 'head'], [1.12, 0.2, 0.26, 'body'], [1.05, 0.02, 0.27, 'body'], [0.98, -0.16, 0.25, 'body'], [0.92, -0.35, 0.21, 'tail'], [0.86, -0.54, 0.17, 'tail'], [0.83, -0.72, 0.13, 'tail'], [0.81, -0.9, 0.1, 'tail2']];
      return {
        step: 0.0185, mat: 'scale',
        bones: { body: { p: [0, 0.78, 0] }, head: { p: [0, 1.0, 0.42], parent: 'body' }, legL: { p: [-0.18, 0.74, -0.06], parent: 'body' }, legR: { p: [0.18, 0.74, -0.06], parent: 'body' }, armL: { p: [-0.15, 0.82, 0.3], parent: 'body' }, armR: { p: [0.15, 0.82, 0.3], parent: 'body' },
          tail: { p: [0, 0.8, -0.3], parent: 'body' }, tail2: { p: [0, 0.76, -0.84], parent: 'tail' }, tail3: { p: [0, 0.86, -1.3], parent: 'tail2' } },
        prims: [
          // up on two legs: a sprinting lizard, leaning forward, with a lightning crest and a whip tail
          cap(C.body, [0, 0.8, -0.22], [0, 0.92, 0.24], 0.18, 0.165, { b: 'body' }), cap(C.body, [0, 0.93, 0.24], [0, 1.04, 0.44], 0.13, 0.105, { b: 'body', k: 0.06 }), cap(C.belly, [0, 0.63, -0.2], [0, 0.77, 0.3], 0.13, 0.1, { paint: 1, soft: 0.012 }), cap(C.belly, [0, 0.77, 0.3], [0, 0.93, 0.5], 0.1, 0.08, { paint: 1, soft: 0.012 }),
          ell(C.body, 0, 1.06, 0.5, 0.155, 0.125, 0.19, { b: 'head', k: 0.06 }), cap(C.body, [0, 1.035, 0.6], [0, 1.0, 0.83], 0.115, 0.07, { scl: [1.15, 0.85, 1], o: [0, 1.0, 0.6], b: 'head', k: 0.05 }), cap(C.belly, [0, 0.945, 0.56], [0, 0.93, 0.84], 0.1, 0.055, { paint: 1, soft: 0.008 }), both((s) => ell(C.body2, s * 0.105, 1.145, 0.55, 0.05, 0.028, 0.085, { rot: [0.15, 0, -s * 0.3], b: 'head', k: 0.025 })),
          both((s) => [ell(C.body, s * 0.17, 0.64, -0.03, 0.105, 0.19, 0.15, { rot: [-0.35, 0, 0], b: 'leg' + L(s), k: 0.05 }), cap(C.body, [s * 0.18, 0.58, 0.02], [s * 0.2, 0.42, 0.11], 0.1, 0.066, { b: 'leg' + L(s), k: 0.04 }), cap(C.body, [s * 0.2, 0.42, 0.11], [s * 0.205, 0.17, -0.1], 0.064, 0.038, { b: 'leg' + L(s), k: 0.02 }), cap(C.body, [s * 0.205, 0.17, -0.1], [s * 0.205, 0.05, 0.03], 0.038, 0.045, { b: 'leg' + L(s), k: 0.02, c2: C.body2 }),
            [-0.42, 0, 0.42].map((a) => { const f = [s * 0.205, 0.045, 0.03], e = [f[0] + Math.sin(a) * 0.14, 0.035, 0.03 + Math.cos(a) * 0.15]; return [tube(C.body2, [f, [(f[0] + e[0]) / 2, 0.06, (f[2] + e[2]) / 2], e], [0.036, 0.03, 0.025], { b: 'leg' + L(s), m: 'scale' }), tube(C.stripe, [e, add(e, [Math.sin(a) * 0.035, 0.012, 0.035]), add(e, [Math.sin(a) * 0.06, -0.03, 0.07])], [0.021, 0.015, 0.001], { b: 'leg' + L(s), m: 'gloss', sides: 7 })]; }),
            tube(C.body, [[s * 0.12, 0.86, 0.26], [s * 0.2, 0.75, 0.3], [s * 0.2, 0.68, 0.43]], [0.056, 0.038, 0.03], { b: 'arm' + L(s), m: 'scale' }), [-0.03, 0, 0.03].map((x) => tube(C.stripe, [[s * 0.2 + x * 0.6, 0.685, 0.43], [s * 0.2 + x, 0.67, 0.48], [s * 0.2 + x * 1.1, 0.625, 0.505]], [0.014, 0.011, 0.001], { b: 'arm' + L(s), m: 'gloss', sides: 6 }))]),
          tube(C.body, [[0, 0.8, -0.26], [0, 0.78, -0.55], [0, 0.755, -0.84], [0, 0.78, -1.1], [0, 0.88, -1.34]], [0.155, 0.11, 0.07, 0.046, 0.022], { b: ['tail', 'tail', 'tail2', 'tail2', 'tail3'], c2: C.body2, m: 'scale', seg: 34, sides: 14 }), range(6, (i) => { const P = [[0, 0.8, -0.26], [0, 0.78, -0.55], [0, 0.755, -0.84], [0, 0.78, -1.1], [0, 0.88, -1.34]], t = 0.24 + i * 0.12, r = [0.155, 0.11, 0.07, 0.046, 0.022], k = t * 4, j = Math.floor(k); return halo(C.stripe, path(P, t), (r[j] + (r[j + 1] - r[j]) * (k - j)) * 0.97, 0.011, t < 0.4 ? 'tail' : 'tail2', { f: [0, 0, 1], emit: 0, a0: -2, a1: 2, m: 'gloss' }); }),
          both((s) => bolt(C.spark, [0, 0.86, -1.31], [s * 0.2, 0.2, -0.24], 0.07, 'tail3')),
          [0.18, 0.0, -0.17].map((z) => both((s) => cap(C.stripe, [0, 1.02 + z * 0.25, z], [s * 0.2, 0.84 + z * 0.25, z + 0.07], 0.026, 0.006, { paint: 1, soft: 0.006 }))), both((s) => cap(C.stripe, [s * 0.09, 1.09, 0.63], [s * 0.15, 1.05, 0.4], 0.012, 0.006, { paint: 1, soft: 0.005 })),
          fins.map(([y, z, h, b], i) => blade(C.crest2, [0, y - 0.05, z], [0, y + h * 0.9, z - h * 0.75], h * 0.3, { shape: 'flame', n: [1, 0, 0], b, c2: C.crest, g: [0, 0.6], emit: 0.35, emit2: 0.9, th: 0.02, jag: i % 2 ? 3 : 4, jagD: 0.3, seg: 14 })),
          // the grin runs right round the muzzle
          both((s) => [tube(C.stripe, [[0, 0.955, 0.9], [s * 0.055, 0.955, 0.875], [s * 0.1, 0.97, 0.76], [s * 0.145, 1.01, 0.6]], [0.006, 0.006, 0.006, 0.001], { b: 'head', sides: 5 }), [[0.055, 0.953, 0.873, 0.032], [0.082, 0.957, 0.81, 0.024], [0.104, 0.968, 0.74, 0.02]].map(([x, y, z, l]) => blade('#ffffff', [s * x, y, z], [s * x * 1.02, y - l, z], 0.011, { shape: 'spike', n: [s, 0, 0.4], b: 'head', seg: 4, th: 0.006, m: 'gloss' })), orb(C.stripe, [s * 0.028, 1.03, 0.898], [0.009, 0.007, 0.006], { b: 'head', sides: 6 })]),
        ],
        decals: [eyes('head', [0, 1.07, 0.5], 1.0, 0.28, 0.05, { style: 'slit', iris: '#ffe14a', lid: 0.26, tilt: 0.36, lidC: C.body2 })],
      };
    },
  },

  // ---------------- frost ----------------
  flurribun: {
    element: 'frost', stage: 1, next: 'rimehorn', plan: 'hop', speed: 1.2, cold: true, habitat: ['rock', 'meadow', 'forest'], awake: 'any',
    colors: { fluff: '#f7fbff', shade: '#c8dcf2', tip: '#9ad0ff', ice: '#c8f2ff', gem: '#7fdcff', feet: '#dceaf8', pad: '#a8c8ec' },
    build: (C) => ({
      step: 0.0145, mat: 'fur',
      bones: { body: { p: [0, 0.3, 0] }, earL: { p: [-0.12, 0.52, 0.0], parent: 'body' }, earR: { p: [0.12, 0.52, 0.0], parent: 'body' }, footL: { p: [-0.12, 0.06, 0.08], parent: 'body' }, footR: { p: [0.12, 0.06, 0.08], parent: 'body' }, tail: { p: [0, 0.26, -0.28], parent: 'body' } },
      prims: [
        // a snowball with long, drooping ears tipped with icicles
        ell(C.fluff, 0, 0.31, 0, 0.275, 0.26, 0.265, { b: 'body', c2: C.shade, gd: [0, -1, 0], gr: [0.55, 1.1] }), both((s) => ell(C.fluff, s * 0.12, 0.2, -0.02, 0.19, 0.16, 0.22, { b: 'body', k: 0.07, c2: C.shade, gd: [0, -1, 0], gr: [0.4, 1] })), both((s) => ell(C.fluff, s * 0.12, 0.28, 0.13, 0.13, 0.1, 0.13, { b: 'body', k: 0.05 })),
        both((s) => [tube(C.fluff, [[s * 0.09, 0.5, 0.0], [s * 0.14, 0.66, -0.04], [s * 0.22, 0.76, -0.12], [s * 0.285, 0.73, -0.24], [s * 0.3, 0.6, -0.33]], [0.05, 0.078, 0.082, 0.074, 0.04], { b: 'ear' + L(s), flat: 0.55, up: [0, 0.2, 1], m: 'fur', c2: C.tip, g: [0.55, 1], seg: 22, sides: 14 }), blade(C.pad, [s * 0.105, 0.545, 0.034], [s * 0.19, 0.745, -0.035], 0.036, { n: [s * 0.2, 0.2, 1], b: 'ear' + L(s), th: 0.008, bow: 0.08 }),
          [[0, 0.15, 0.024, 0], [0.035, 0.1, 0.018, 0.02], [-0.035, 0.09, 0.016, 0.015]].map(([x, l, r, y]) => gem(C.ice, [s * (0.3 + x), 0.61 + y, -0.32], [s * (0.31 + x * 1.2), 0.6 - l, -0.35], r, { b: 'ear' + L(s), m: 'crystal', emit: 0.25, c2: C.gem, tip: 0.2 })), tufts(C.fluff, [[[s * 0.2, 0.3, 0.12], [s * 0.13, -0.03, 0]], [[s * 0.2, 0.25, 0.13], [s * 0.12, -0.07, 0.01]]], 0.045, 'body', { c2: C.shade })]),
        tufts(C.fluff, [[[0, 0.55, 0.05], [0.0, 0.1, -0.02]], [[0.03, 0.55, 0.04], [0.045, 0.075, -0.02]], [[-0.03, 0.55, 0.04], [-0.045, 0.075, -0.02]]], 0.03, 'body', { c2: C.shade }), gem(C.gem, [0, 0.455, 0.2], [0, 0.585, 0.205], 0.034, { cut: 'double', b: 'body', m: 'crystal', emit: 0.18, c2: C.ice, sides: 6 }), both((s) => gem(C.ice, [s * 0.036, 0.475, 0.205], [s * 0.06, 0.545, 0.2], 0.014, { cut: 'double', b: 'body', m: 'crystal', emit: 0.4 })),
        both((s) => [paw(C.feet, [s * 0.12, 0, 0.1], 0.07, 'foot' + L(s)), ell(C.fluff, s * 0.075, 0.15, 0.24, 0.045, 0.036, 0.045, { b: 'body', k: 0.02 })]), ell(C.fluff, 0, 0.24, -0.29, 0.07, 0.07, 0.07, { b: 'tail', k: 0.03 }), ruff([C.fluff, C.shade], [0, 0.24, -0.31], [0, 0.2, -1], { n: 11, r0: 0.03, len: 0.075, w: 0.034, lay: -0.6, b: 'tail', m: 'fur' }),
      ],
      decals: [eyes('body', [0, 0.34, 0], 0.4, 0.04, 0.052, { style: 'jewel', iris: '#3a7ad8', iris2: '#b8f0ff', lid: 0.22, lidC: C.fluff, tilt: -0.3, wide: 0.86 }), nose('body', [0, 0.3, 0.0], 0.0, [0.016, 0.011, 0.008], '#7aa0d8'), { kind: 'spot', b: 'body', at: [0, 0.29, 0], dir: [0, -0.14, 1], r: [0.012, 0.015, 0.007], c: '#4a3a5e' }, cheeks('body', [0, 0.31, 0], 0.66, -0.1, [0.036, 0.022, 0.009], '#9cc8ff')],
    }),
  },
  rimehorn: {
    element: 'frost', stage: 2, plan: 'quad', speed: 1.3, cold: true, habitat: ['rock', 'meadow', 'forest'], awake: 'any',
    colors: { fur: '#e2ecf8', fur2: '#a8c0e2', fur3: '#7a94bc', face: '#7f94b4', ice: '#8ed8ff', ice2: '#e4faff', tusk: '#f2fbff', tusk2: '#9adcff', hoof: '#46536c', nose: '#2e3448' },
    build: (C) => {
      const coat = (n, y, rx, rz, y1, k, w, cols, seed) => { const R = rnd(seed); return ringOf(n, (a, i) => { const S = Math.sin(a), K = Math.cos(a), f = Math.max(0, K); return blade(cols[i % cols.length], [S * rx, y - f * 0.06, K * rz - 0.05], [S * rx * k, y1 + 0.12 * R() + f * 0.08, K * rz * (k * 0.5 + 0.5) - 0.05], w, { shape: 'tuft', n: [S, 0.25, K], b: 'body', c2: cols[(i + 1) % cols.length], bow: 0.12, sweep: (R() - 0.5) * 0.12, th: w * 0.35, seg: 9, m: 'fur' }); }, seed); };
      return {
        step: 0.032, mat: 'fur',
        bones: { body: { p: [0, 1.0, 0] }, head: { p: [0, 0.92, 0.8], parent: 'body' }, tail: { p: [0, 1.0, -0.82], parent: 'body' }, legFL: { p: [-0.34, 0.6, 0.46], parent: 'body' }, legFR: { p: [0.34, 0.6, 0.46], parent: 'body' }, legBL: { p: [-0.34, 0.6, -0.46], parent: 'body' }, legBR: { p: [0.34, 0.6, -0.46], parent: 'body' } },
        prims: [
          // a shaggy giant: a high shoulder hump, a long coat that nearly reaches the ground, ice tusks and a ridge of icicles
          ell(C.fur, 0, 1.03, -0.05, 0.55, 0.46, 0.76, { b: 'body', w: 0.1, c2: C.fur2, gd: [0, -1, 0], gr: [0.5, 1] }), ell(C.fur, 0, 1.33, 0.32, 0.43, 0.31, 0.4, { b: 'body', k: 0.22 }),
          coat(24, 0.84, 0.5, 0.7, 0.2, 1.22, 0.13, [C.fur3, C.fur2], 3), coat(22, 1.0, 0.53, 0.73, 0.42, 1.2, 0.135, [C.fur2, C.fur], 5), coat(18, 1.2, 0.47, 0.66, 0.68, 1.27, 0.13, [C.fur], 7),
          legs4((n, sx, sz) => [cap(C.fur3, [sx * 0.33, 0.6, sz * 0.44], [sx * 0.35, 0.12, sz * 0.46], 0.15, 0.135, { b: n, k: 0.05 }), lathe(C.hoof, [sx * 0.35, 0, sz * 0.46 + 0.02], [sx * 0.35, 0.15, sz * 0.46], [[0.001, 0], [0.165, 0.02], [0.16, 0.4], [0.125, 1], [0.001, 1.02]], { b: n, m: 'gloss', c2: C.fur3 }), ringOf(9, (a) => blade(C.fur2, [sx * 0.35 + Math.sin(a) * 0.11, 0.3, sz * 0.46 + Math.cos(a) * 0.11], [sx * 0.35 + Math.sin(a) * 0.185, 0.07, sz * 0.46 + Math.cos(a) * 0.185], 0.065, { shape: 'tuft', n: [Math.sin(a), 0.2, Math.cos(a)], b: n, th: 0.02, seg: 6, m: 'fur' }))]),
          ell(C.fur, 0, 0.98, 0.94, 0.29, 0.28, 0.26, { b: 'head', k: 0.12 }), ell(C.face, 0, 0.82, 1.1, 0.21, 0.18, 0.18, { b: 'head', k: 0.05 }), ell(C.face, 0, 0.92, 1.13, 0.225, 0.13, 0.13, { paint: 1, soft: 0.02, rough: 0.02 }), both((s) => ell(C.face, s * 0.09, 0.74, 1.18, 0.1, 0.08, 0.09, { b: 'head', k: 0.04 })), orb(C.nose, [0, 0.83, 1.27], [0.075, 0.045, 0.035], { b: 'head', m: 'gloss' }),
          // a fringe over the eyes, a beard, and two ears lost in it
          [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].map((x, i) => blade(i % 2 ? C.fur2 : C.fur, [x * 0.6, 1.24, 0.96], [x * 1.25, 0.96 + Math.abs(x) * 0.1 + (i % 2) * 0.03, 1.2 - Math.abs(x) * 0.35], 0.075, { shape: 'tuft', n: [x * 2, 0.5, 1], b: 'head', bow: 0.2, th: 0.026, seg: 9, m: 'fur', c2: C.fur2 })), range(7, (i, t) => { const x = (t - 0.5) * 0.36; return blade(i % 2 ? C.fur2 : C.fur, [x, 0.7, 1.12 - Math.abs(x) * 0.3], [x * 1.1, 0.42 + Math.abs(x) * 0.5, 1.12 - Math.abs(x) * 0.3], 0.06, { shape: 'tuft', n: [x, 0, 1], b: 'head', th: 0.022, seg: 7, m: 'fur', c2: C.fur3 }); }), both((s) => blade(C.fur2, [s * 0.24, 1.1, 0.92], [s * 0.5, 0.92, 0.9], 0.09, { n: [s * 0.3, 1, 0.6], b: 'head', th: 0.03, m: 'fur', bow: 0.1, c2: C.fur3 })),
          both((s) => [tube(C.tusk2, [[s * 0.12, 0.76, 1.14], [s * 0.25, 0.6, 1.32], [s * 0.36, 0.62, 1.5], [s * 0.36, 0.82, 1.6], [s * 0.29, 0.98, 1.58]], [0.075, 0.07, 0.054, 0.034, 0.003], { b: 'head', c2: C.tusk, m: 'crystal', seg: 24, sides: 11, emit2: 0.12 }), halo(C.hoof, [s * 0.225, 0.635, 1.285], 0.073, 0.014, 'head', { f: [s * 0.55, -0.55, 0.75], emit: 0, m: 'gloss' })]),
          // the ridge
          [[1.62, 0.5, 0.26], [1.68, 0.3, 0.38], [1.62, 0.08, 0.36], [1.5, -0.16, 0.3], [1.38, -0.4, 0.24]].map(([y, z, h], i) => [both((s) => [gem(i % 2 ? C.ice2 : C.ice, [s * 0.1, y - 0.16, z], [s * 0.21, y + h, z - 0.1], 0.068, { b: 'body', m: 'crystal', c2: C.ice2, emit: 0.2, turn: i * 0.4 }), gem(C.ice2, [s * 0.18, y - 0.18, z - 0.05], [s * 0.34, y + h * 0.35, z - 0.1], 0.045, { b: 'body', m: 'crystal', c2: C.ice, emit: 0.15 })])]), gem(C.ice, [0, 1.55, 0.38], [0, 2.1, 0.28], 0.085, { b: 'body', m: 'crystal', c2: C.ice2, emit: 0.2 }), gem(C.ice2, [0, 1.52, 0.0], [0, 1.98, -0.08], 0.07, { b: 'body', m: 'crystal', c2: C.ice, emit: 0.2 }),
          range(3, (i) => blade(i % 2 ? C.fur3 : C.fur2, [(i - 1) * 0.05, 1.02, -0.76], [(i - 1) * 0.1, 0.52, -1.0], 0.07, { shape: 'tuft', n: [0, 0.3, -1], b: 'tail', th: 0.03, m: 'fur' })),
        ],
        decals: [eyes('head', [0, 0.92, 0.98], 0.75, 0.0, 0.046, { style: 'jewel', iris: '#2a5aa8', iris2: '#a8ecff', wide: 0.9 })],
      };
    },
  },

  // ---------------- dusk ----------------
  hoolet: {
    element: 'dusk', stage: 1, next: 'nightveil', plan: 'hop', speed: 1.2, habitat: ['forest', 'grass', 'meadow', 'plot'], awake: 'night',
    colors: { feather: '#55508a', feather2: '#3a3468', belly: '#c2b8e2', disc: '#efe8fb', wing: '#433e74', wing2: '#8a80c4', beak: '#f0c070', beak2: '#b87a34', feet: '#f0c070', spots: '#7a72a8' },
    build: (C) => ({
      step: 0.0145, mat: 'fur',
      bones: { body: { p: [0, 0.32, 0] }, wingL: { p: [-0.26, 0.3, -0.02], parent: 'body' }, wingR: { p: [0.26, 0.3, -0.02], parent: 'body' }, footL: { p: [-0.09, 0.04, 0.08], parent: 'body' }, footR: { p: [0.09, 0.04, 0.08], parent: 'body' }, earL: { p: [-0.13, 0.54, 0.02], parent: 'body' }, earR: { p: [0.13, 0.54, 0.02], parent: 'body' } },
      prims: [
        // all head and eyes: a round owlet with ear tufts
        ell(C.feather, 0, 0.34, 0, 0.27, 0.285, 0.25, { b: 'body', c2: C.feather2, gr: [0.5, 1.1] }), ell(C.belly, 0, 0.17, 0.15, 0.2, 0.17, 0.15, { paint: 1, soft: 0.012, rough: 0.015 }), both((s) => [ell(C.feather, s * 0.1, 0.39, 0.2, 0.1, 0.11, 0.055, { b: 'body', k: 0.03 }), ell(C.disc, s * 0.095, 0.39, 0.25, 0.1, 0.11, 0.08, { paint: 1, soft: 0.006, rough: 0.008 })]),
        // breast feathers, in rows
        [[0.235, 5], [0.185, 6], [0.135, 5]].map(([y, n], r) => range(n, (i, t) => { const a = (t - 0.5) * (1.25 - r * 0.1), q = Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.34) / 0.285, 2))); return blade(C.belly, [Math.sin(a) * 0.27 * q, y + 0.02, Math.cos(a) * 0.25 * q], [Math.sin(a) * 0.29 * q, y - 0.05, Math.cos(a) * 0.268 * q], 0.03, { shape: 'petal', n: [Math.sin(a), -0.2, Math.cos(a)], b: 'body', c2: C.spots, g: [0.5, 1], th: 0.009, seg: 5, m: 'fur' }); })),
        both((s) => [[[0.12, 0.54, 0.05], [0.245, 0.77, -0.02], 0.07], [[0.155, 0.52, 0.03], [0.285, 0.67, -0.05], 0.05], [[0.09, 0.56, 0.05], [0.165, 0.7, -0.03], 0.045]].map(([a, b, w]) => blade(C.feather, mir(s, a), mir(s, b), w, { shape: taper, n: [-s * 0.3, 0.3, 1], b: 'ear' + L(s), c2: C.wing2, g: [0.4, 1], th: 0.014, m: 'fur', bow: 0.1 }))),
        lathe(C.beak, [0, 0.37, 0.265], [0, 0.275, 0.325], [[0.03, 0], [0.034, 0.25], [0.02, 0.7], [0.001, 1]], { b: 'body', m: 'gloss', c2: C.beak2, sides: 12 }),
        both((s) => [ell(C.wing, s * 0.25, 0.36, -0.02, 0.05, 0.11, 0.12, { rot: [0.2, 0, s * 0.15], b: 'wing' + L(s), k: 0.02 }), range(5, (i, t) => blade(C.wing, [s * 0.275, 0.4 - t * 0.03, 0.07 - t * 0.15], [s * (0.3 - 0.01 * i), 0.13 + t * 0.03, 0.01 - t * 0.2], 0.045, { shape: 'feather', n: [s, 0.1, 0.1], b: 'wing' + L(s), c2: C.wing2, g: [0.55, 1], th: 0.012, bow: 0.1, m: 'fur' })), range(4, (i, t) => blade(C.feather2, [s * 0.285, 0.44 - t * 0.02, 0.07 - t * 0.13], [s * 0.315, 0.29, 0.03 - t * 0.17], 0.042, { shape: 'feather', n: [s, 0.2, 0.1], b: 'wing' + L(s), th: 0.012, bow: 0.12, m: 'fur' })),
          talon(C.feet, [s * 0.09, 0.07, 0.08], 0.085, 'foot' + L(s)), tube(C.feet, [[s * 0.09, 0.12, 0.05], [s * 0.09, 0.03, 0.08]], [0.024, 0.02], { b: 'foot' + L(s), m: 'scale' })]), range(3, (i, t) => blade(C.wing, [(t - 0.5) * 0.08, 0.17, -0.2], [(t - 0.5) * 0.22, 0.08, -0.36], 0.045, { shape: 'feather', n: [0, 1, -0.3], b: 'body', c2: C.wing2, th: 0.012, m: 'fur' })),
      ],
      decals: [eyes('body', [0, 0.39, 0.05], 0.46, 0.0, 0.078, { style: 'jewel', c: '#2a2048', iris: '#f0a020', iris2: '#ffe88a', wide: 0.94, pw: 0.42 })],
    }),
  },
  nightveil: {
    element: 'dusk', stage: 2, plan: 'float', hover: 0.14, speed: 1.6, habitat: ['forest', 'meadow', 'grass'], awake: 'night',
    colors: { feather: '#5a54a8', feather2: '#38327c', cloak: '#3c378a', cloak2: '#2a2668', hem: '#a498f8', disc: '#d6ccfa', beak: '#e8c070', beak2: '#a87430', glow: '#d2b0ff', star: '#fff0b0', chest: '#8a82d4', gold: '#f2c86a' },
    build: (C) => {
      const cloak = (s, n, a0, a1, y0, r0, y1, r1, w, c, c2, o = {}) => range(n, (i, t) => { const a = a0 + (a1 - a0) * t, S = Math.sin(a) * s, K = Math.cos(a); return blade(c, [S * r0, y0, K * r0 * 0.9 - 0.02], [S * r1, y1 + (i % 2) * 0.03, K * r1 - 0.04], w, { shape: 'feather', n: [S, 0.12, K], b: t > 0.8 && o.tail ? 'tail' : 'wing' + L(s), c2, g: [0.62, 1], bow: 0.05, curl: 0.05, th: 0.014, seg: 14, m: 'star', ...o.x }); });
      return {
        step: 0.0215, mat: 'fur',
        bones: { body: { p: [0, 0.8, 0] }, head: { p: [0, 1.36, 0.04], parent: 'body' }, wingL: { p: [-0.24, 1.18, -0.02], parent: 'body' }, wingR: { p: [0.24, 1.18, -0.02], parent: 'body' }, earL: { p: [-0.13, 1.56, 0.0], parent: 'head' }, earR: { p: [0.13, 1.56, 0.0], parent: 'head' }, tail: { p: [0, 0.5, -0.2], parent: 'body' } },
        prims: [
          // tall and slender, wrapped in its own wings like a cloak that flares at the hem; it glides instead of walking
          ell(C.feather, 0, 0.88, 0, 0.2, 0.46, 0.19, { b: 'body', c2: C.feather2, gd: [0, -1, 0] }), cap(C.feather2, [0, 0.6, 0], [0, 0.2, -0.02], 0.17, 0.2, { b: 'body', k: 0.08 }), ell(C.chest, 0, 0.94, 0.17, 0.15, 0.42, 0.12, { paint: 1, soft: 0.012, rough: 0.015 }),
          range(6, (r) => range(3 + (r % 2), (i, t) => { const y = 1.17 - r * 0.095, a = (t - 0.5) * 1.1, q = Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.88) / 0.46, 2))); return blade(C.chest, [Math.sin(a) * 0.2 * q, y + 0.03, Math.cos(a) * 0.19 * q], [Math.sin(a) * 0.23 * q, y - 0.08, Math.cos(a) * 0.215 * q], 0.045, { shape: 'petal', n: [Math.sin(a), -0.1, Math.cos(a)], b: 'body', c2: C.disc, g: [0.45, 1], th: 0.01, seg: 6, m: 'fur' }); })),
          ell(C.feather, 0, 1.42, 0.04, 0.215, 0.195, 0.2, { b: 'head', k: 0.08, c2: C.feather2, gr: [0.55, 1.1] }), both((s) => [ell(C.feather, s * 0.088, 1.42, 0.17, 0.1, 0.112, 0.055, { b: 'head', k: 0.03 }), ell(C.disc, s * 0.086, 1.42, 0.19, 0.112, 0.124, 0.09, { paint: 1, soft: 0.006, rough: 0.008 }), blade(C.disc, [s * 0.02, 1.46, 0.218], [s * 0.17, 1.6, 0.13], 0.026, { shape: 'feather', n: [s * 0.2, 0.3, 1], b: 'head', th: 0.012, bow: 0.12 }),
            [[[0.11, 1.57, 0.04], [0.34, 1.92, -0.2], 0.075], [[0.14, 1.55, 0.02], [0.38, 1.76, -0.2], 0.055], [[0.08, 1.59, 0.03], [0.22, 1.86, -0.2], 0.048]].map(([a, b, w]) => blade(C.feather, mir(s, a), mir(s, b), w, { shape: taper, n: [-s * 0.3, 0.4, 1], b: 'ear' + L(s), c2: C.hem, g: [0.5, 1], th: 0.014, bow: 0.12, m: 'fur' }))]),
          lathe(C.beak, [0, 1.41, 0.215], [0, 1.31, 0.275], [[0.03, 0], [0.034, 0.25], [0.02, 0.7], [0.001, 1]], { b: 'head', m: 'gloss', c2: C.beak2, sides: 12 }),
          // the cloak: long night feathers, a shorter row over them, and a collar that stands up
          both((s) => [cloak(s, 9, 0.42, 3.05, 1.18, 0.19, 0.05, 0.47, 0.115, C.cloak, C.hem, { tail: 1, x: { rim: C.hem, rimU: 0.95 } }), cloak(s, 8, 0.36, 3.0, 1.2, 0.2, 0.46, 0.37, 0.1, C.cloak2, C.cloak), cloak(s, 7, 0.4, 3.0, 1.22, 0.19, 0.82, 0.31, 0.09, C.feather2, C.feather),
            range(5, (i, t) => { const a = 0.65 + t * 2.1, S = Math.sin(a) * s, K = Math.cos(a), l = 0.8 + 0.5 * Math.sin(t * 2.6); return blade(C.cloak, [S * 0.17, 1.14, K * 0.15], [S * (0.2 + 0.2 * l), 1.2 + 0.12 * l, K * 0.24 - 0.03], 0.07, { shape: 'feather', n: [S * 0.5, 1, K * 0.5], b: 'wing' + L(s), c2: C.hem, g: [0.5, 1], th: 0.014, m: 'star' }); }),
            [[0.8, 0.95, 0.31], [1.2, 0.7, 0.39], [0.75, 0.5, 0.405], [1.6, 0.42, 0.44], [1.15, 0.3, 0.465], [2.2, 0.62, 0.4], [2.5, 0.35, 0.44]].map(([a, y, r], i) => starGem(C.star, [Math.sin(a) * r * s, y, Math.cos(a) * r - 0.03], i % 3 ? 0.022 : 0.034, 'wing' + L(s), { n: 4, f: [Math.sin(a) * s, 0.1, Math.cos(a)], emit: 1.2 }))]),
          orb(C.gold, [0, 1.17, 0.2], [0.03, 0.03, 0.018], { b: 'body', m: 'gloss' }), moon(C.gold, 1, [0, 1.17, 0.215], 0.052, 1.7, 7.5, 0.024, 'body', { m: 'gloss', emit: 0.3, th: 0.014 }), both((s) => tube(C.gold, [[0, 1.18, 0.2], [s * 0.09, 1.2, 0.18], [s * 0.17, 1.23, 0.09]], 0.007, { b: 'body', m: 'gloss', sides: 6 })),
        ],
        decals: [eyes('head', [0, 1.42, 0.06], 0.46, 0.0, 0.058, { style: 'jewel', iris: '#7a3ce0', iris2: '#e4c8ff', lid: 0.36, tilt: 0.12, lidC: C.disc, wide: 0.92 })],
      };
    },
  },

  // ---------------- crystal ----------------
  prismite: {
    element: 'crystal', stage: 1, next: 'geodome', plan: 'slide', speed: 0.7, habitat: ['rock', 'glass', 'scorch', 'path'], awake: 'any',
    colors: { body: '#efe8fb', body2: '#c4b2e6', foot: '#a894d0', rock: '#7a7288', crystal: '#b98aff', crystal2: '#7feaff', crystal3: '#f4e4ff' },
    build: (C) => ({
      step: 0.0115, mat: WET,
      bones: { body: { p: [0, 0.12, 0] }, head: { p: [0, 0.16, 0.22], parent: 'body' }, stalkL: { p: [-0.05, 0.24, 0.28], parent: 'head' }, stalkR: { p: [0.05, 0.24, 0.28], parent: 'head' }, tail: { p: [0, 0.1, -0.24], parent: 'body' }, gem: { p: [0, 0.24, -0.06], parent: 'body' } },
      prims: [
        // a little slug that carries one crystal, watching the world from its eye stalks
        cap(C.body, [0, 0.1, -0.26], [0, 0.125, 0.18], 0.072, 0.115, { b: 'body' }), cap(C.body, [0, 0.06, -0.46], [0, 0.09, -0.26], 0.02, 0.072, { b: 'tail', k: 0.05 }), ell(C.body2, 0, 0.23, -0.12, 0.1, 0.06, 0.3, { paint: 1, soft: 0.03 }), ell(C.body, 0, 0.16, 0.25, 0.12, 0.112, 0.1, { b: 'head', k: 0.05 }),
        both((s) => [tube(C.body, [[s * 0.04, 0.22, 0.27], [s * 0.062, 0.31, 0.3], [s * 0.095, 0.385, 0.31]], [0.028, 0.019, 0.02], { b: 'stalk' + L(s), m: WET, c2: C.body2 }), ell(C.body, s * 0.098, 0.405, 0.31, 0.041, 0.041, 0.041, { b: 'stalk' + L(s), k: 0.004 }),
          // the frilled hem it glides on
          web(C.body2, range(17, (i, t) => { const z = 0.3 - t * 0.74, w = 0.115 * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.abs(t - 0.36) / 0.7, 2.4))); return [[s * w * 0.7, 0.045, z], [s * (w + 0.035), 0.012 + (i % 2) * 0.016, z]]; }), { b: 'body', c2: C.foot, sag: 0, th: 0.012, sub: 2, seg: 3 })]), range(5, (i, t) => { const a = i * 2.2; return ell(C.body2, Math.sin(a) * 0.09, 0.17, -0.3 + t * 0.44, 0.014, 0.014, 0.018, { paint: 1, soft: 0.004 }); }),
        rock(C.rock, [0, 0.14, -0.08], 0.105, 0.1, 'gem', { sides: 9 }), rock(C.rock, [0.06, 0.15, -0.14], 0.05, 0.07, 'gem'), rock(C.rock, [-0.06, 0.15, -0.02], 0.05, 0.065, 'gem'),
        gem(C.crystal, [0, 0.17, -0.07], [0, 0.5, -0.2], 0.068, { b: 'gem', m: 'crystal', c2: C.crystal3, emit: 0.2, emit2: 0.35 }), [[0.05, -0.12, 0.15, 0.34, -0.2, 0.034, 1], [-0.05, -0.02, -0.14, 0.3, -0.03, 0.031, 1], [0.045, -0.03, 0.09, 0.27, 0.01, 0.024, 0], [-0.04, -0.13, -0.1, 0.31, -0.22, 0.026, 0], [0, -0.16, 0.02, 0.28, -0.3, 0.024, 1]].map(([x, z, x2, y2, z2, r, c]) => gem(c ? C.crystal2 : C.crystal, [x, 0.17, z], [x2, y2, z2], r, { b: 'gem', m: 'crystal', c2: C.crystal3, emit: 0.25 })),
      ],
      decals: [both((s) => ({ kind: 'eye', b: 'stalk' + L(s), at: [s * 0.098, 0.405, 0.31], dir: [s * 0.2, 0.05, 1], size: 0.031, side: s, style: 'jewel', iris: '#6a3ce0', iris2: '#8ff0ff', wide: 0.9 })), smile('head', [0, 0.16, 0.25], -0.22, 0.026, 0.45, 0.006), cheeks('head', [0, 0.16, 0.25], 0.75, -0.18, [0.021, 0.013, 0.007])],
    }),
  },
  geodome: {
    element: 'crystal', stage: 2, plan: 'slide', speed: 0.9, habitat: ['rock', 'glass', 'scorch'], awake: 'any',
    colors: { body: '#c8bee2', body2: '#9284c0', foot: '#7c6eaa', rock: '#5c5666', rock2: '#827a8e', band: '#8a5cc0', band2: '#d8a8f4', lining: '#f6efff', crystal: '#c07cff', crystal2: '#6fe4ff', crystal3: '#ff9edc', white: '#fbf2ff' },
    build: (C) => ({
      step: 0.0225, mat: WET,
      bones: { body: { p: [0, 0.3, 0] }, head: { p: [0, 0.44, 0.7], parent: 'body' }, stalkL: { p: [-0.11, 0.62, 0.78], parent: 'head' }, stalkR: { p: [0.11, 0.62, 0.78], parent: 'head' }, tail: { p: [0, 0.22, -0.75], parent: 'body' }, shell: { p: [0, 0.7, -0.05], parent: 'body' } },
      prims: [
        // it now carries a geode: a rocky dome cracked open, with a garden of glowing crystals inside
        cap(C.body, [0, 0.2, -0.6], [0, 0.27, 0.5], 0.16, 0.25, { b: 'body', c2: C.body2, gd: [0, 1, 0] }), cap(C.body, [0, 0.1, -1.06], [0, 0.18, -0.6], 0.03, 0.16, { b: 'tail', k: 0.08 }), ell(C.body, 0, 0.46, 0.78, 0.225, 0.21, 0.215, { b: 'head', k: 0.1 }), both((s) => ell(C.body, s * 0.1, 0.4, 0.85, 0.12, 0.1, 0.12, { b: 'head', k: 0.05 })), ell(C.body2, 0, 0.6, 0.6, 0.16, 0.12, 0.25, { paint: 1, soft: 0.05 }),
        both((s) => [tube(C.body, [[s * 0.1, 0.58, 0.8], [s * 0.14, 0.76, 0.85], [s * 0.215, 0.92, 0.87]], [0.062, 0.042, 0.042], { b: 'stalk' + L(s), m: WET, c2: C.body2 }), ell(C.body, s * 0.22, 0.965, 0.87, 0.073, 0.073, 0.073, { b: 'stalk' + L(s), k: 0.004 }),
          web(C.body2, range(25, (i, t) => { const z = 0.78 - t * 1.8, w = 0.25 * Math.sqrt(Math.max(0.04, 1 - Math.pow(Math.abs(t - 0.36) / 0.68, 2.4))); return [[s * w * 0.75, 0.1, z], [s * (w + 0.07), 0.015 + (i % 2) * 0.03, z]]; }), { b: 'body', c2: C.foot, sag: 0, th: 0.02, sub: 2, seg: 3 }), [[0.2, 0.36, 0.6, 0.03], [0.24, 0.3, 0.42, 0.022], [0.18, 0.46, 0.72, 0.022]].map(([x, y, z, r]) => orb(C.crystal2, [s * x, y, z], [r * 0.5, r, r], { b: 'body', m: 'crystal', emit: 0.5, sides: 8 }))]),
        // the shell: rough outside; the broken edge shows its rings
        ell(C.rock, 0, 0.72, -0.1, 0.55, 0.45, 0.6, { b: 'shell', k: 0.04, m: 'stone', c2: C.rock2, gr: [0.3, 1] }), range(13, (i) => { const a = i / 13 * Math.PI * 2, y = 0.56 + (i % 3) * 0.12; return rock(i % 2 ? C.rock2 : C.rock, [Math.sin(a) * 0.4, y - 0.05, -0.1 + Math.cos(a) * 0.44], 0.13 + (i % 4) * 0.014, 0.2, 'shell', { d: [Math.sin(a) * 0.17, 0.06, Math.cos(a) * 0.17], turn: i, sides: 7 }); }),
        ell(C.rock, 0, 1.2, -0.1, 0.4, 0.27, 0.45, { sub: 1, k: 0.012 }), [[0.52, C.rock2], [0.49, C.band], [0.468, C.band2], [0.445, C.band], [0.42, C.lining]].map(([r, c]) => ell(c, 0, 1.2, -0.1, r, r * 0.68, r * 1.12, { paint: 1, soft: 0.004, m: 'gloss' })),
        // the garden
        [[0, 0, 0.66, 0, 0, 0.1, 0], [0.17, 0.06, 0.46, 0.14, 0.05, 0.075, 1], [-0.17, 0.05, 0.5, -0.14, 0.03, 0.08, 2], [0.09, -0.2, 0.44, 0.08, -0.13, 0.07, 1], [-0.1, -0.19, 0.42, -0.1, -0.12, 0.065, 0], [0.24, -0.08, 0.32, 0.2, -0.03, 0.055, 2], [-0.25, -0.08, 0.31, -0.2, -0.02, 0.055, 1], [0.03, 0.23, 0.36, 0.02, 0.15, 0.062, 2], [0.15, 0.22, 0.24, 0.12, 0.14, 0.042, 0], [-0.13, 0.21, 0.26, -0.12, 0.13, 0.045, 1]].map(([x, z, h, dx, dz, r, c], i) => gem([C.crystal, C.crystal2, C.crystal3][c], [x, 0.94, -0.1 + z], [x + dx, 0.94 + h, -0.1 + z + dz], r, { b: 'shell', m: 'crystal', c2: C.white, emit: 0.3, emit2: 0.45, turn: i * 0.37 })), range(16, (i) => { const a = i * 2.4, q = 0.14 + 0.013 * i; return gem(i % 2 ? C.crystal3 : C.crystal, [Math.sin(a) * q, 0.94 + q * 0.12, -0.1 + Math.cos(a) * q * 1.1], [Math.sin(a) * q * 1.1, 1.05 + q * 0.2, -0.1 + Math.cos(a) * q * 1.2], 0.03, { b: 'shell', m: 'crystal', emit: 0.25, c2: C.white, sides: 5 }); }),
        [[0.5, 0.5, -0.35], [-0.52, 0.55, 0.05], [0.4, 0.6, 0.28], [-0.36, 0.5, -0.5]].map(([x, y, z], i) => crystals([C.crystal2, C.crystal], [x, y, z], [x, 0.5, z + 0.1], 0.2, 4, 'shell', { seed: i + 2, emit: 0.3, c2: C.white })),
      ],
      decals: [both((s) => ({ kind: 'eye', b: 'stalk' + L(s), at: [s * 0.22, 0.965, 0.87], dir: [s * 0.2, 0.05, 1], size: 0.053, side: s, style: 'jewel', iris: '#2a9ad0', iris2: '#c8fbff', wide: 0.9, lid: 0.2, lidC: C.body2 })), mouthLine('head', [0, 0.45, 0.78], -0.22, [[-0.07, 0.014], [0, -0.006], [0.07, 0.014]], 0.008)],
    }),
  },

  // ---------------- spore ----------------
  puffcap: {
    element: 'spore', stage: 1, next: 'veilshroom', plan: 'hop', speed: 0.9, habitat: ['forest', 'meadow'], awake: 'any',
    colors: { cap: '#e8743e', cap2: '#b84a26', spots: '#fff2dc', stem: '#f6ecd6', stem2: '#d8c29a', gill: '#e4c49a', gill2: '#a87850', feet: '#d0b48a' },
    build: (C) => ({
      step: 0.0125,
      bones: { body: { p: [0, 0.2, 0] }, cap: { p: [0, 0.44, 0], parent: 'body' }, footL: { p: [-0.08, 0.05, 0.04], parent: 'body' }, footR: { p: [0.08, 0.05, 0.04], parent: 'body' }, armL: { p: [-0.14, 0.24, 0.02], parent: 'body' }, armR: { p: [0.14, 0.24, 0.02], parent: 'body' } },
      prims: [
        // a sleepy mushroom on little feet; its face is on the stem, under the cap
        lathe(C.cap2, [0, 0.36, 0], [0, 0.65, 0], CAP1, { b: 'cap', c2: C.cap, g: [0.4, 0.62], m: WET, sides: 34 }),
        ringOf(34, (a) => { const S = Math.sin(a), K = Math.cos(a); return web(C.gill, [[[S * 0.1, 0.375, K * 0.1], [S * 0.2, 0.352, K * 0.2], [S * 0.285, 0.372, K * 0.285]], [[S * 0.1, 0.4, K * 0.1], [S * 0.2, 0.4, K * 0.2], [S * 0.285, 0.385, K * 0.285]]], { b: 'cap', sub: 1, seg: 4, sag: 0, th: 0.007, c2: C.gill2 }); }),
        [[0.999, 0, 0.066], [0.8, 0.55, 0.05], [0.79, 2.1, 0.044], [0.8, 3.6, 0.052], [0.79, 5.1, 0.046], [0.62, 1.4, 0.036], [0.61, 3.0, 0.032], [0.62, 4.4, 0.036], [0.6, 6.15, 0.036], [0.6, 2.35, 0.026], [0.61, 5.5, 0.026]].map(([u, a, r]) => dab(C.spots, CAP1, 0.36, 0.29, u, a, r, 'cap')),
        cap(C.stem, [0, 0.13, 0], [0, 0.38, 0], 0.145, 0.105, { b: 'body', c2: C.stem2, gd: [0, 1, 0], gr: [0.6, 1.05] }), ell(C.stem, 0, 0.15, 0.0, 0.16, 0.115, 0.15, { b: 'body', k: 0.05 }),
        // a ruffled collar, all that is left of its veil
        web(C.stem, ringOf(18, (a, i) => { const S = Math.sin(a), K = Math.cos(a), w = i % 2; return [[S * 0.1, 0.345, K * 0.1], [S * 0.145, 0.335, K * 0.145], [S * (0.172 + w * 0.012), 0.302 + w * 0.01, K * (0.172 + w * 0.012)]]; }), { b: 'body', loop: 1, c2: C.spots, sag: 0, round: 1, th: 0.012, sub: 2, seg: 6 }),
        both((s) => [ell(C.feet, s * 0.08, 0.04, 0.05, 0.068, 0.042, 0.085, { b: 'foot' + L(s), k: 0.012 }), cap(C.stem, [s * 0.13, 0.23, 0.02], [s * 0.19, 0.155, 0.05], 0.036, 0.034, { b: 'arm' + L(s), k: 0.02 })]), [[0.13, 0.08, -0.08, 0.04], [-0.12, 0.1, 0.09, 0.03], [0.1, 0.11, 0.1, 0.022]].map(([x, y, z, r]) => ell(C.stem2, x, y, z, r, r * 0.7, r, { paint: 1, soft: 0.01 })), [[0.17, -0.03, 0.09], [0.14, -0.09, 0.06]].map(([x, z, h]) => [tube(C.stem, [[x, 0.05, z], [x * 1.25, 0.05 + h, z]], [0.012, 0.01], { b: 'body', sides: 6 }), orb(C.cap, [x * 1.27, 0.055 + h, z], [0.03, 0.018, 0.03], { b: 'body', sides: 10, m: 'gloss' })]),
      ],
      decals: [eyes('body', [0, 0.215, 0], 0.5, 0.04, 0.038, { style: 'jewel', iris: '#7a3c22', iris2: '#f0b070', lid: 0.34, lidC: C.stem2, tilt: -0.12, wide: 0.9 }), { kind: 'spot', b: 'body', at: [0, 0.2, 0], dir: [0, -0.22, 1], r: [0.012, 0.014, 0.007], c: '#5a3a3a' }, cheeks('body', [0, 0.2, 0], 0.78, -0.12, [0.026, 0.016, 0.007], '#ffa694')],
    }),
  },
  veilshroom: {
    element: 'spore', stage: 2, plan: 'float', hover: 0.2, speed: 0.9, habitat: ['forest', 'meadow'], awake: 'any',
    colors: { cap: '#58c4b8', cap2: '#a8f0e2', rim: '#d0fff4', spots: '#fff6c0', stem: '#f6eedc', tendril: '#8ae0d2', veil: '#eafffa', gill: '#3a9a98' },
    build: (C) => { const T = range(6, (i) => { const a = (i + 0.5) / 6 * Math.PI * 2; return [Math.sin(a) * 0.36, Math.cos(a) * 0.36]; }); return {
      step: 0.018,
      bones: { body: { p: [0, 0.86, 0] }, bell: { p: [0, 1.12, 0], parent: 'body' }, ...Object.fromEntries(T.map(([x, z], i) => ['t' + i, { p: [x, 0.9, z], parent: 'body' }])) },
      prims: [
        // it has let go of the ground: a glowing bell that drifts, with a lace veil and trailing tendrils
        lathe(C.cap2, [0, 0.9, 0], [0, 1.48, 0], CAP2, { b: 'bell', c2: C.cap, g: [0.26, 0.7], m: 'gloss', lobes: 12, lobeD: 0.05, sides: 72, sub: 3, emit: 0.35, emit2: 0 }), ringOf(24, (a) => { const S = Math.sin(a), K = Math.cos(a); return web(C.gill, [[[S * 0.13, 0.95, K * 0.13], [S * 0.3, 0.9, K * 0.3], [S * 0.46, 0.915, K * 0.46]], [[S * 0.13, 1.0, K * 0.13], [S * 0.3, 0.98, K * 0.3], [S * 0.46, 0.93, K * 0.46]]], { b: 'bell', sub: 1, seg: 4, sag: 0, th: 0.009, c2: C.rim, emit2: 0.4 }); }),
        [[0.999, 0, 0.09], [0.8, 0.6, 0.062], [0.79, 1.9, 0.056], [0.8, 3.1, 0.064], [0.79, 4.4, 0.058], [0.8, 5.5, 0.05], [0.62, 0.0, 0.048], [0.61, 1.25, 0.042], [0.62, 2.5, 0.046], [0.61, 3.75, 0.042], [0.62, 5.0, 0.046]].map(([u, a, r]) => dab(C.spots, CAP2, 0.9, 0.58, u, a, r * 0.97, 'bell', { emit: 0.6 })),
        // the veil: a skirt of lace, open in front of the face
        range(2, (r) => web(r ? C.rim : C.veil, range(26, (i, t) => { const a = 0.55 + t * (Math.PI * 2 - 1.1), S = Math.sin(a), K = Math.cos(a), w = i % 2 ? 1 : 0.94, y = r ? 0.76 : 0.6; return [[S * 0.42, 0.93, K * 0.42], [S * (0.47 - r * 0.02) * w, (0.93 + y) / 2, K * (0.47 - r * 0.02) * w], [S * (0.5 - r * 0.0) * w, y + (i % 2) * 0.04, K * (0.5 - r * 0.0) * w]]; }), { b: 'bell', c2: C.cap2, sag: 0.1, th: 0.008, sub: 2, seg: 6, m: 'irid', emit: 0.12, emit2: 0.4 })).slice(1), ringOf(12, (a) => orb(C.rim, [Math.sin(a) * 0.515, 0.905, Math.cos(a) * 0.515], [0.055, 0.032, 0.055], { b: 'bell', emit: 0.7, sides: 10 })),
        cap(C.stem, [0, 0.98, 0], [0, 0.72, 0.02], 0.13, 0.16, { b: 'body' }), web(C.stem, ringOf(16, (a, i) => { const S = Math.sin(a), K = Math.cos(a), w = i % 2; return [[S * 0.11, 0.93, K * 0.11], [S * 0.18, 0.905 + w * 0.012, K * 0.18]]; }), { b: 'body', loop: 1, c2: C.rim, sag: 0, th: 0.012, sub: 2, seg: 3 }), both((s) => cap(C.stem, [s * 0.14, 0.74, 0.04], [s * 0.2, 0.66, 0.08], 0.035, 0.032, { b: 'body', k: 0.025 })),
        T.map(([x, z], i) => { const w = (k) => 1 + 0.12 * Math.sin(k * 2.1 + i * 1.7); return [tube(C.tendril, range(7, (k, t) => [x * w(k), 0.93 - t * 0.76, z * w(k + 1)]), [0.042, 0.034, 0.03, 0.025, 0.019, 0.013, 0.008], { b: 't' + i, c2: C.rim, emit2: 0.7, m: 'gloss', seg: 26 }), orb(C.spots, [x * w(6), 0.155, z * w(7)], 0.022, { b: 't' + i, emit: 1.1, sides: 8 }), range(3, (k) => blade(C.tendril, [x * w(1.5 + k), 0.74 - k * 0.16, z * w(2.5 + k)], [x * w(1.5 + k) * 1.2, 0.68 - k * 0.16, z * w(2.5 + k) * 1.2], 0.02, { shape: 'petal', b: 't' + i, c2: C.rim, seg: 4, th: 0.006, emit2: 0.5 }))]; }),
      ],
      decals: [eyes('body', [0, 0.8, 0.02], 0.46, 0.02, 0.044, { style: 'arc', arc: 1, t: 0.008 }), smile('body', [0, 0.78, 0.02], -0.22, 0.026, 0.5, 0.007), cheeks('body', [0, 0.78, 0.02], 0.78, -0.12, [0.03, 0.018, 0.008], '#ffb0c4')],
    }; },
  },

  // ---------------- dream ----------------
  dozling: {
    element: 'dream', stage: 1, next: 'reverine', plan: 'float', hover: 0.3, speed: 1.0, habitat: ['meadow', 'grass', 'plot'], awake: 'night',
    colors: { body: '#d0bef6', body2: '#ab94e6', belly: '#f6f1ff', tail: '#8a72dc', tail2: '#5b45b0', star: '#ffe680', bubble: '#dff4ff', inner: '#ffbcd8' },
    build: (C) => { const P = [[0, 0.62, -0.1], [0, 0.72, -0.27], [0, 0.88, -0.35], [0, 1.03, -0.27], [0, 1.08, -0.1], [0, 1.0, 0.04]]; return {
      step: 0.0135, mat: 'fur',
      bones: { body: { p: [0, 0.5, 0] }, tail: { p: [0, 0.56, -0.2], parent: 'body' }, tail2: { p: [0, 0.74, -0.34], parent: 'tail' }, tail3: { p: [0, 0.94, -0.28], parent: 'tail2' }, bubble: { p: [0.07, 0.46, 0.25], parent: 'body' }, earL: { p: [-0.12, 0.68, 0.02], parent: 'body' }, earR: { p: [0.12, 0.68, 0.02], parent: 'body' } },
      prims: [
        // always asleep, even while it floats about; its tail curls over like a nightcap with a star on the end
        ell(C.body, 0, 0.5, 0, 0.235, 0.215, 0.22, { b: 'body', c2: C.body2, gr: [0.5, 1.15] }), both((s) => ell(C.body, s * 0.11, 0.455, 0.09, 0.13, 0.11, 0.13, { b: 'body', k: 0.05 })), ell(C.belly, 0, 0.36, 0.16, 0.16, 0.1, 0.13, { paint: 1, soft: 0.012, rough: 0.012 }),
        both((s) => [blade(C.body, [s * 0.11, 0.655, 0.03], [s * 0.22, 0.79, 0.0], 0.074, { shape: 'petal', n: [s * 0.25, 0, 1], cup: 0.4, b: 'ear' + L(s), th: 0.028, m: 'fur', c2: C.body2 }), blade(C.inner, [s * 0.125, 0.675, 0.052], [s * 0.2, 0.765, 0.03], 0.042, { shape: 'petal', n: [s * 0.25, 0, 1], cup: 0.4, b: 'ear' + L(s), th: 0.01 }), ell(C.body, s * 0.1, 0.3, 0.1, 0.05, 0.042, 0.062, { b: 'body', k: 0.015 }), ell(C.belly, s * 0.1, 0.295, 0.17, 0.03, 0.026, 0.02, { paint: 1, soft: 0.006 }), ell(C.body, s * 0.13, 0.385, 0.18, 0.042, 0.034, 0.045, { b: 'body', k: 0.015 })]),
        tube(C.tail, P, [0.15, 0.115, 0.09, 0.066, 0.045, 0.02], { b: ['tail', 'tail2', 'tail3', 'tail3'], c2: C.tail2, m: 'star', seg: 34, sides: 16 }), range(4, (i) => halo(C.belly, path(P, 0.2 + i * 0.17), [0.112, 0.094, 0.073, 0.053][i], 0.008, ['tail', 'tail2', 'tail3', 'tail3'][i], { f: add(path(P, 0.23 + i * 0.17), path(P, 0.17 + i * 0.17), -1), emit: 0.15 })), starGem(C.star, [0, 0.93, 0.075], 0.085, 'tail3', { emit: 1.1, f: [0.25, 0, 1], fat: 0.34 }),
        ruff([C.belly, C.body], [0, 0.6, -0.13], [0, 0.75, -0.6], { n: 15, r0: 0.11, len: 0.1, w: 0.05, lay: 0.35, b: 'body', m: 'cloud' }),
        orb(C.bubble, [0.07, 0.46, 0.275], 0.046, { b: 'bubble', emit: 0.12, m: 'irid' }),
        [[0.27, 0.62, -0.1], [-0.28, 0.42, -0.12], [-0.2, 0.86, -0.15]].map((p, i) => starGem(C.star, p, 0.022 + i * 0.004, 'tail', { n: 4, emit: 1.1 })),
      ],
      decals: [eyes('body', [0, 0.52, 0], 0.42, 0.04, 0.046, { style: 'arc', arc: -0.8, t: 0.008 }), nose('body', [0, 0.49, 0], 0.02, [0.014, 0.01, 0.007], '#c07ab4'), wMouth('body', [0, 0.48, 0], -0.1, 0.018, 0.005), cheeks('body', [0, 0.49, 0], 0.72, -0.1, [0.034, 0.021, 0.009], '#ffa8cc')],
    }; },
  },
  reverine: {
    element: 'dream', stage: 2, plan: 'serpent', hover: 0.6, speed: 1.5, habitat: ['meadow', 'grass'], awake: 'night',
    colors: { body: '#a48eee', body2: '#6a52c4', belly: '#f3eeff', cloud: '#ffffff', cloud2: '#d4c8f8', horn: '#ffd97a', horn2: '#fff8d8', star: '#fff09a', inner: '#ffbcd8' },
    build: (C) => {
      const segs = [[0, 0.94, 0.2, 0.22], [0, 0.92, -0.22, 0.215], [0, 0.96, -0.62, 0.19], [0, 1.02, -1.0, 0.155], [0, 1.08, -1.34, 0.115], [0, 1.14, -1.62, 0.07]], sb = (i) => (i ? 'seg' + i : 'body');
      const bones = { body: { p: [0, 0.94, 0.2] }, head: { p: [0, 1.06, 0.6], parent: 'body' } }; for (let i = 1; i < segs.length; i++) bones['seg' + i] = { p: segs[i].slice(0, 3), parent: i === 1 ? 'body' : 'seg' + (i - 1) };
      return {
        bones, mat: 'fur', step: 0.021,
        prims: [
          // a long serpent of cloud that swims through the night air
          segs.slice(0, 5).map(([x, y, z, r], i) => cap(C.body, [x, y, z], segs[i + 1].slice(0, 3), r, segs[i + 1][3], { b: sb(i), k: 0.1, m: 'star', c2: i > 2 ? C.body2 : undefined })), cap(C.body, [0, 0.96, 0.22], [0, 1.06, 0.56], 0.2, 0.17, { b: 'body', k: 0.08 }), cap(C.belly, [0, 0.74, 0.36], [0, 0.72, -0.3], 0.13, 0.13, { paint: 1, soft: 0.012 }), cap(C.belly, [0, 0.72, -0.3], [0, 1.06, -1.62], 0.13, 0.025, { paint: 1, soft: 0.012 }),
          // its mane is cloud, heaped along the back and trailing off the shoulders
          segs.slice(0, 5).map(([x, y, z, r], i) => [[0, 0.95, 0.02, 0.5], [0.5, 0.78, -0.12, 0.38], [-0.5, 0.78, -0.12, 0.38], [0.2, 0.9, -0.85, 0.4], [-0.2, 0.9, 0.7, 0.4], [0.75, 0.5, 0.25, 0.27], [-0.75, 0.5, 0.25, 0.27]].map(([u, v, w, q]) => ell(C.cloud, u * r, y + v * r, z + w * r, q * r, q * r * 0.85, q * r * 1.1, { b: sb(i), k: 0.012, m: 'cloud', c2: C.cloud2, gd: [0, -1, 0], gr: [0.45, 1] }))),
          [[0, 0.12], [1, 0.1]].map(([i]) => both((s) => { const [, y, z, r] = segs[i + 1]; return tube(C.cloud, [[s * r * 0.8, y + 0.02, z + 0.1], [s * (r + 0.14), y - 0.05, z - 0.02], [s * (r + 0.17), y + 0.05, z - 0.16], [s * (r + 0.09), y + 0.09, z - 0.18]], [0.05, 0.045, 0.03, 0.006], { b: sb(i + 1), m: 'cloud', c2: C.cloud2, seg: 16 }); })),
          ell(C.body, 0, 1.08, 0.66, 0.205, 0.185, 0.22, { b: 'head', k: 0.08, c2: C.body2, gr: [0.6, 1.25] }), both((s) => ell(C.body, s * 0.1, 1.02, 0.72, 0.115, 0.095, 0.13, { b: 'head', k: 0.05 })), ell(C.belly, 0, 1.0, 0.86, 0.115, 0.08, 0.12, { b: 'head', k: 0.045 }), orb('#5a3c94', [0, 1.045, 0.968], [0.032, 0.021, 0.018], { b: 'head', m: 'gloss', sides: 12 }),
          both((s) => [blade(C.body, [s * 0.14, 1.2, 0.6], [s * 0.3, 1.36, 0.5], 0.07, { shape: 'leaf', n: [s * 0.3, 0, 1], cup: 0.4, b: 'head', th: 0.024, m: 'fur', c2: C.body2 }), blade(C.inner, [s * 0.155, 1.22, 0.622], [s * 0.27, 1.335, 0.535], 0.04, { shape: 'leaf', n: [s * 0.3, 0, 1], cup: 0.4, b: 'head', th: 0.009 }), tube(C.cloud, [[s * 0.09, 1.02, 0.92], [s * 0.24, 0.96, 0.95], [s * 0.38, 1.0, 0.86], [s * 0.5, 0.92, 0.74]], [0.016, 0.014, 0.01, 0.002], { b: 'head', sides: 7, c2: C.cloud2, seg: 18 })]), wool([C.cloud], [0, 1.2, 0.5], [0.13, 0.08, 0.1], 13, 0.055, 0.085, 'head', { c2: C.cloud2 }),
          moon(C.horn, 1, [0.035, 1.42, 0.68], 0.145, 2.5, 6.6, 0.055, 'head', { emit: 0.6, c2: C.horn2, th: 0.04, m: 'gloss' }), tube(C.horn, [[0, 1.2, 0.68], [0.0, 1.3, 0.68]], [0.035, 0.022], { b: 'head', emit: 0.5, m: 'gloss' }),
          starGem(C.star, [0, 1.17, -1.78], 0.15, 'seg5', { emit: 1.1, f: [0.6, 0, -1], fat: 0.32 }), [[0.17, 1.28, -1.55], [-0.16, 1.05, -1.72], [0.1, 1.0, -1.9]].map((p, i) => starGem(C.star, p, 0.028 + i * 0.006, 'seg5', { n: 4, emit: 1.1, f: [0.6, 0, 1] })),
        ],
        decals: [eyes('head', [0, 1.09, 0.66], 0.62, 0.08, 0.054, { style: 'jewel', iris: '#6a44d4', iris2: '#ffd0f0', lid: 0.36, lidC: C.body2, wide: 0.88 }), smile('head', [0, 0.985, 0.86], -0.3, 0.036, 0.35, 0.006), cheeks('head', [0, 1.05, 0.66], 0.95, -0.12, [0.034, 0.021, 0.009], '#ffa8cc'),
          both((s) => segs.slice(1, 5).map(([x, y, z, r], i) => ({ kind: 'spot', b: sb(i + 1), at: [0, y, z], dir: [s, -0.05, 0.1], r: [0.019, 0.019, 0.009], c: C.star, emit: 1.3 })))],
      };
    },
  },

  // ---------------- echo ----------------
  squeakit: {
    element: 'echo', stage: 1, next: 'resonyx', plan: 'fly', flap: 'z', speed: 1.8, habitat: ['forest', 'rock', 'grass'], awake: 'any',
    colors: { fur: '#5cc2ae', fur2: '#2f8c80', belly: '#d8f6ee', inner: '#ff9c8c', inner2: '#ffc8b4', wing: '#3c8c88', wing2: '#8adcc8' },
    build: (C) => ({
      step: 0.0125, mat: 'fur',
      bones: { body: { p: [0, 0.72, 0] }, earL: { p: [-0.09, 0.86, 0.02], parent: 'body' }, earR: { p: [0.09, 0.86, 0.02], parent: 'body' }, wingL: { p: [-0.16, 0.72, -0.02], parent: 'body' }, wingR: { p: [0.16, 0.72, -0.02], parent: 'body' } },
      prims: [
        // a fuzzy ball of a bat, nearly all ears
        ell(C.fur, 0, 0.72, 0, 0.19, 0.19, 0.18, { b: 'body', c2: C.fur2, gr: [0.5, 1.15] }), both((s) => ell(C.fur, s * 0.09, 0.685, 0.08, 0.1, 0.085, 0.1, { b: 'body', k: 0.04 })), ell(C.belly, 0, 0.62, 0.13, 0.13, 0.12, 0.11, { paint: 1, soft: 0.01, rough: 0.012 }),
        tufts(C.belly, [[[0, 0.63, 0.165], [0, -0.05, 0.02]], [[0.045, 0.63, 0.155], [0.02, -0.045, 0.015]], [[-0.045, 0.63, 0.155], [-0.02, -0.045, 0.015]]], 0.03, 'body'), tufts(C.fur, [[[0, 0.89, 0.06], [0.015, 0.09, 0.03]], [[0.025, 0.89, 0.05], [0.05, 0.06, 0.02]], [[-0.025, 0.89, 0.05], [-0.04, 0.065, 0.02]]], 0.026, 'body'),
        // the ears, folded and ribbed inside so that they catch everything
        both((s) => [blade(C.fur, [s * 0.075, 0.84, 0.02], [s * 0.5, 1.2, -0.02], 0.155, { shape: 'leaf', n: [-s * 0.2, 0.15, 1], cup: 0.55, b: 'ear' + L(s), th: 0.03, m: 'fur', c2: C.fur2, g: [0.6, 1] }), blade(C.inner, [s * 0.1, 0.868, 0.047], [s * 0.455, 1.165, 0.01], 0.108, { shape: 'leaf', n: [-s * 0.2, 0.15, 1], cup: 0.55, b: 'ear' + L(s), th: 0.01, c2: C.inner2 }), range(4, (i) => { const c = lerp3([0.1, 0.868, 0.066], [0.455, 1.165, 0.03], 0.3 + i * 0.13), k = 0.05 * (1 - i * 0.17); return tube(C.inner2, [[s * (c[0] - k * 0.7), c[1] + k * 0.8, c[2] + 0.018], [s * (c[0] + 0.012), c[1] + 0.012, c[2] + 0.002], [s * (c[0] + k * 0.7), c[1] - k * 0.8, c[2] + 0.018]], [0.003, 0.008, 0.003], { b: 'ear' + L(s), sides: 6 }); })]),
        both((s) => [wingB(s, [0.15, 0.76, -0.02], [0.33, 0.87, -0.04], [[0.55, 0.78, -0.06], [0.52, 0.6, -0.07], [0.38, 0.52, -0.06]], { c: C.wing, c2: C.wing2, bone: C.fur2, r: 0.017, sag: 0.3, root: [0.13, 0.62, -0.03], claw: C.belly, arch: [0.02, 0.02, 0] }), [-0.018, 0, 0.018].map((x) => tube(C.wing, [[s * 0.07 + x * 0.6, 0.55, 0.06], [s * 0.07 + x, 0.515, 0.09], [s * 0.07 + x * 1.2, 0.485, 0.095]], [0.013, 0.012, 0.004], { b: 'body', sides: 6 }))]),
      ],
      decals: [eyes('body', [0, 0.74, 0], 0.46, 0.08, 0.044, { style: 'jewel', iris: '#126a60', iris2: '#8ff4d8', wide: 0.88 }), nose('body', [0, 0.71, 0], 0.06, [0.015, 0.011, 0.009], '#ff8a8a'), openMouth('body', [0, 0.69, 0], -0.12, 0.022, '#4a2236', '#ff8a8a'), both((s) => fang('body', [0, 0.69, 0], -0.12, s * 0.011, 0.01, 0.011)), cheeks('body', [0, 0.7, 0], 0.76, -0.12, [0.028, 0.017, 0.008], '#ff9c9c')],
    }),
  },
  resonyx: {
    element: 'echo', stage: 2, plan: 'fly', flap: 'z', speed: 2.4, habitat: ['forest', 'rock'], awake: 'any',
    colors: { fur: '#3aa494', fur2: '#1c6a66', belly: '#cdf2e8', horn: '#ffcc66', horn2: '#b87420', hornIn: '#6a2c22', wing: '#1f6468', wing2: '#62cdb8', ring: '#a8fff2' },
    build: (C) => ({
      step: 0.021, mat: 'fur',
      bones: { body: { p: [0, 1.28, 0] }, head: { p: [0, 1.6, 0.06], parent: 'body' }, earL: { p: [-0.12, 1.76, 0.04], parent: 'head' }, earR: { p: [0.12, 1.76, 0.04], parent: 'head' }, wingL: { p: [-0.2, 1.4, -0.02], parent: 'body' }, wingR: { p: [0.2, 1.4, -0.02], parent: 'body' }, wingL2: { p: [-0.72, 1.44, -0.1], parent: 'wingL' }, wingR2: { p: [0.72, 1.44, -0.1], parent: 'wingR' } },
      prims: [
        // its ears have become brass horns, and sound rings glow on its chest when it sings
        ell(C.fur, 0, 1.25, 0, 0.215, 0.32, 0.195, { b: 'body', c2: C.fur2, gd: [0, -1, 0], gr: [0.4, 1] }), ell(C.fur, 0, 1.38, 0.02, 0.23, 0.17, 0.2, { b: 'body', k: 0.08 }), ell(C.belly, 0, 1.24, 0.17, 0.17, 0.25, 0.11, { paint: 1, soft: 0.01, rough: 0.015 }), [0.13, 0.085, 0.04].map((r) => halo(C.ring, [0, 1.27, 0.203 + (0.13 - r) * 0.1], r, 0.011, 'body', { emit: 1.1, f: [0, -0.05, 1] })),
        ruff([C.belly, C.fur], [0, 1.47, 0.03], [0, 1, 0.1], { n: 20, r0: 0.17, len: 0.16, w: 0.062, lay: 0.72, b: 'body', m: 'fur', seed: 2 }),
        ell(C.fur, 0, 1.63, 0.06, 0.185, 0.17, 0.17, { b: 'head', k: 0.05, c2: C.fur2, gr: [0.6, 1.2] }), both((s) => ell(C.fur, s * 0.085, 1.585, 0.13, 0.095, 0.08, 0.1, { b: 'head', k: 0.04 })), ell(C.belly, 0, 1.555, 0.21, 0.11, 0.055, 0.08, { paint: 1, soft: 0.008, rough: 0.008 }), tufts(C.fur2, [[[0, 1.77, 0.12], [0, 0.13, 0.02]], [[0.03, 1.77, 0.11], [0.05, 0.1, 0.01]], [[-0.03, 1.77, 0.11], [-0.05, 0.1, 0.01]]], 0.034, 'head'),
        both((s) => { const a = [s * 0.1, 1.74, 0.05], b = [s * 0.4, 2.14, 0.17]; return [lathe(C.horn2, a, b, [[0.04, 0], [0.034, 0.08], [0.04, 0.3], [0.058, 0.55], [0.1, 0.78], [0.165, 0.93], [0.225, 1.0], [0.232, 0.985], [0.165, 0.9], [0.09, 0.74], [0.04, 0.5], [0.001, 0.42]], { b: 'ear' + L(s), c2: C.horn, g: [0.1, 0.5], pal: [C.horn2, C.horn, C.horn, C.horn, C.hornIn, C.hornIn], m: 'gloss', lobes: 8, lobeD: 0.09, sides: 48, sub: 3 }), [0.1, 0.34].map((t) => halo(C.horn, lerp3(a, b, t), 0.047 + t * 0.012, 0.01, 'ear' + L(s), { f: add(b, a, -1), emit: 0, m: 'gloss' }))]; }),
        both((s) => [wingB(s, [0.18, 1.42, 0], [0.7, 1.6, -0.06], [[1.24, 1.42, -0.2], [1.17, 1.12, -0.2], [0.94, 0.92, -0.16], [0.66, 0.93, -0.1]], { c: C.wing, c2: C.wing2, g: [0.45, 1], bone: C.fur2, bm: 'fur', r: 0.03, sag: 0.3, root: [0.17, 1.08, -0.04], claw: C.horn, arch: [0.03, 0.05, 0], b: ['wing' + L(s), 'wing' + L(s) + '2'] }), tube(C.fur2, [[s * 0.09, 1.0, 0.03], [s * 0.1, 0.92, 0.07]], [0.04, 0.03], { b: 'body', m: 'fur' }), [-0.032, 0, 0.032].map((x) => tube(C.horn2, [[s * 0.1 + x * 0.6, 0.925, 0.075], [s * 0.1 + x, 0.89, 0.12], [s * 0.1 + x * 1.15, 0.845, 0.115]], [0.016, 0.013, 0.001], { b: 'body', m: 'gloss', sides: 6 }))]),
      ],
      decals: [eyes('head', [0, 1.65, 0.06], 0.56, 0.1, 0.048, { style: 'slit', iris: '#9ffff0', lid: 0.2, tilt: 0.2, lidC: C.fur2 }), nose('head', [0, 1.61, 0.1], 0.05, [0.02, 0.014, 0.011], '#1c4a48'), openMouth('head', [0, 1.59, 0.08], -0.26, 0.036, '#3a1e2a', '#ff8a8a'), both((s) => fang('head', [0, 1.59, 0.08], -0.26, s * 0.02, 0.016, 0.017))],
    }),
  },
};
