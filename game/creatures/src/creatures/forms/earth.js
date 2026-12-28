/* Project Wonder — creatures/forms/earth.js : the creatures of earth */
import { L, eyes, cheeks, smile, mouthLine, legs4, chain, add, lerp3, unit, cross, range, ringOf, path, rnd, quadRig, rope, paw, trunk, beastLeg, ruff, tufts, halo, ell, cap, box, both, tube, blade, web, gem, lathe, orb } from '../parts.js';

export const FORMS = {
  terracub: {
    element: 'earth', stage: 1, next: 'ursandstone', plan: 'quad', speed: 1.3, habitat: ['rock', 'grass', 'meadow', 'forest'], awake: 'day',
    colors: { clay: '#cf7a4c', clay2: '#a4552f', slip: '#f3d3a4', print: '#a9572f', rim: '#e9a270', leaf: '#7fb756', leaf2: '#b9d66a', dark: '#4a2418' },
    build: (C) => ({
      bones: quadRig(0.15, 0.28, 0.14, -0.16, [0, 0.36, 0], { head: { p: [0, 0.56, 0.16], parent: 'body' }, earL: { p: [-0.21, 0.82, 0.12], parent: 'head' }, earR: { p: [0.21, 0.82, 0.12], parent: 'head' }, sprout: { p: [0.02, 0.9, 0.08], parent: 'head' }, tail: { p: [0, 0.4, -0.3], parent: 'body' } }),
      prims: [
        // a bear cub somebody pressed out of river clay: you can still see the thumb prints, and a seed has sprouted on its head
        ell(C.clay, 0, 0.36, -0.04, 0.24, 0.215, 0.27, { b: 'body', c2: C.clay2, gd: [0, -1, 0], gr: [0.5, 1.1] }), ell(C.slip, 0, 0.3, 0.17, 0.15, 0.15, 0.09, { paint: 1, soft: 0.012 }),
        legs4((n, sx, sz) => [cap(C.clay, [sx * 0.15, 0.3, sz * 0.14 - 0.01], [sx * 0.17, 0.1, sz * 0.17], 0.098, 0.09, { b: n, k: 0.05 }), ell(C.clay2, sx * 0.17, 0.05, sz * 0.17 + 0.03, 0.105, 0.062, 0.12, { b: n, k: 0.03 }), [-1, 0, 1].map((k) => ell(C.slip, sx * 0.17 + k * 0.045, 0.055, sz * 0.17 + 0.145, 0.018, 0.02, 0.014, { paint: 1, soft: 0.004 }))]),
        ell(C.clay, 0, 0.65, 0.15, 0.3, 0.255, 0.25, { b: 'head', k: 0.06 }), both((s) => ell(C.clay, s * 0.16, 0.58, 0.2, 0.14, 0.12, 0.14, { b: 'head', k: 0.08 })),
        ell(C.slip, 0, 0.565, 0.39, 0.12, 0.085, 0.07, { b: 'head', k: 0.03 }), ell(C.dark, 0, 0.61, 0.455, 0.042, 0.03, 0.026, { b: 'head', k: 0.008 }),
        both((s) => [ell(C.clay, s * 0.22, 0.86, 0.12, 0.11, 0.11, 0.06, { b: 'ear' + L(s), k: 0.03 }), ell(C.slip, s * 0.222, 0.86, 0.17, 0.062, 0.062, 0.03, { sub: 1, k: 0.02, b: 'ear' + L(s) }), ell(C.clay2, s * 0.222, 0.86, 0.15, 0.072, 0.072, 0.045, { paint: 1, soft: 0.01 })]),
        // thumb prints: shallow dents with rings
        [[0.24, 0.42, -0.08, 0.05], [-0.2, 0.47, -0.17, 0.055], [0.11, 0.88, -0.02, 0.05], [-0.12, 0.53, -0.26, 0.045], [-0.27, 0.72, 0.03, 0.045]].map(([x, y, z, r]) => [ell(C.print, x * 1.06, y, z * 1.06, r, r * 1.25, r, { sub: 1, k: 0.03 }), ell(C.print, x, y, z, r * 1.25, r * 1.5, r * 1.25, { paint: 1, soft: 0.01, op: 0.75 }), ell(C.rim, x, y, z, r * 0.85, r * 1.05, r * 0.85, { paint: 1, soft: 0.006 }), ell(C.print, x, y, z, r * 0.5, r * 0.68, r * 0.55, { paint: 1, soft: 0.006 })]),
        ell(C.clay, 0, 0.42, -0.32, 0.075, 0.07, 0.07, { b: 'tail', k: 0.03 }),
        tube(C.leaf, [[0.02, 0.88, 0.1], [0.03, 0.97, 0.12], [0.02, 1.04, 0.11]], [0.018, 0.015, 0.012], { b: 'sprout' }), both((s) => blade(C.leaf, [0.02, 1.03, 0.11], [0.02 + s * 0.17, 1.1, 0.14], 0.056, { shape: 'leaf', n: [0, 0.8, 0.8], c2: C.leaf2, vein: C.leaf2, b: 'sprout', cup: 0.25, curl: -0.15, th: 0.01 })),
      ],
      decals: [eyes('head', [0, 0.65, 0.15], 0.47, 0.0, 0.056, { style: 'gloss', c: C.dark, iris: '#c97a3a' }), smile('head', [0, 0.565, 0.37], -0.42, 0.032, 0.55, 0.008), cheeks('head', [0, 0.6, 0.17], 0.86, -0.1, [0.046, 0.028, 0.01], '#f09a78')],
    }),
  },
  ursandstone: {
    element: 'earth', stage: 2, next: 'megalursa', evo: { by: 'grow' }, plan: 'quad', speed: 1.6, habitat: ['rock', 'sand', 'path'], awake: 'day',
    colors: { sand: '#dfa468', b1: '#b9683d', b2: '#f2cf98', b3: '#8f4a30', dark: '#4b271c', claw: '#3c231c', moss: '#87a84e', glyph: '#ffd98a' },
    build: (C) => {
      const strata = [[0.16, C.b3, 0.07], [0.42, C.b1, 0.06], [0.7, C.b2, 0.05], [0.8, C.b3, 0.022], [1.06, C.b1, 0.055], [1.16, C.b2, 0.03], [1.32, C.b3, 0.03]];
      return {
        bones: quadRig(0.27, 0.6, 0.32, -0.36, [0, 0.8, 0], { neck: { p: [0, 0.95, 0.36], parent: 'body' }, head: { p: [0, 1.06, 0.6], parent: 'neck' }, earL: { p: [-0.18, 1.3, 0.56], parent: 'head' }, earR: { p: [0.18, 1.3, 0.56], parent: 'head' }, tail: { p: [0, 0.86, -0.62], parent: 'body' } }), mat: 'stone',
        prims: [
          // wind-carved sandstone on the prowl: the layers run straight through the whole bear, as through a cliff; an arch is worn through its shoulders
          ell(C.sand, 0, 0.8, -0.1, 0.36, 0.33, 0.5, { b: 'body' }), ell(C.sand, 0, 1.0, 0.18, 0.36, 0.33, 0.32, { b: 'body', k: 0.16 }), both((s) => ell(C.sand, s * 0.17, 0.78, -0.38, 0.23, 0.29, 0.26, { b: 'body', k: 0.12 })),
          // steps carved by the wind along the flanks
          both((s) => [[0.62, 0.36], [0.8, 0.4], [0.98, 0.34]].map(([y, w]) => box(C.sand, s * (w - 0.02), y, -0.08, 0.035, 0.05, 0.34, 0.03, { b: 'body', k: 0.05 }))),
          [[0.0, 0.1, 1.72, 0.17], [-0.2, -0.12, 1.5, 0.13], [0.19, -0.2, 1.42, 0.12], [0.02, -0.36, 1.32, 0.11]].map(([x, z, h, w], i) => [lathe(C.sand, [x, 1.0, z], [x * 1.1, h, z], [[w * 1.5, 0], [w * 1.15, 0.45], [w * 0.95, 0.62], [w * 1.04, 0.64], [w * 0.92, 0.8], [w * 0.98, 0.82], [w * 0.9, 1], [0.001, 1.01]], { b: 'body', m: 'stone', facet: 1, sharp: 1, sides: 8, pal: [C.b3, C.b3, C.b1, C.b2, C.b1, C.b3, C.b2] }), ell(C.moss, x * 1.1, h, z, w * 0.9, 0.028, w * 0.9, { b: 'body', k: 0.01, m: 'fur' })]),
          cap(C.sand, [0, 1.0, 0.36], [0, 1.08, 0.6], 0.25, 0.19, { b: 'neck', k: 0.12 }),
          ell(C.sand, 0, 1.12, 0.68, 0.235, 0.205, 0.21, { b: 'head', k: 0.08 }), cap(C.sand, [0, 1.05, 0.8], [0, 1.0, 0.98], 0.125, 0.09, { b: 'head', k: 0.06 }), both((s) => ell(C.sand, s * 0.105, 1.22, 0.83, 0.095, 0.04, 0.07, { rot: [0.1, 0, -s * 0.22], b: 'head', k: 0.04 })), ell(C.dark, 0, 1.055, 1.06, 0.06, 0.042, 0.035, { b: 'head', k: 0.015, m: 'gloss' }),
          both((s) => [ell(C.sand, s * 0.195, 1.31, 0.58, 0.085, 0.085, 0.05, { b: 'ear' + L(s), k: 0.03 }), ell(C.b3, s * 0.2, 1.31, 0.625, 0.05, 0.05, 0.03, { paint: 1, soft: 0.01 })]),
          legs4((n, sx, sz) => { const z = sz > 0 ? 0.3 : -0.4; return [cap(C.sand, [sx * 0.24, 0.72, z], [sx * 0.28, 0.36, z + 0.02], 0.185, 0.145, { b: n, k: 0.09 }), cap(C.sand, [sx * 0.28, 0.36, z + 0.02], [sx * 0.28, 0.12, z + 0.03], 0.14, 0.15, { b: n, k: 0.05 }), paw(C.sand, [sx * 0.28, 0, z + 0.04], 0.15, n, { claw: C.claw, m: 'stone' })]; }),
          ell(C.sand, 0, 0.88, -0.62, 0.1, 0.09, 0.09, { b: 'tail', k: 0.05 }),
          strata.map(([y, c, h], i) => box(c, 0, y, 0, 2, h, 2, 0.01, { paint: 1, soft: 0.012, rough: 0.016, rot: [0.06, 0, 0.05 * (i % 3 - 1)], mirror: false })),
          ell(C.b2, 0, 1.02, 0.96, 0.11, 0.07, 0.11, { paint: 1, soft: 0.02 }),
          ruff([C.b1, C.b3, C.sand], [0, 1.03, 0.4], [0, 0.2, 1], { n: 15, r0: 0.23, len: 0.2, w: 0.085, lay: 0.72, b: 'neck', m: 'stone', shape: 'spike', th: 0.035, a0: -2.4, a1: 2.4 }),
          range(9, (i) => { const a = i * 2.4; return blade(C.moss, [Math.cos(a) * 0.09, 1.72, 0.1 + Math.sin(a) * 0.09], [Math.cos(a) * 0.15, 1.84 + (i % 3) * 0.02, 0.1 + Math.sin(a) * 0.15], 0.015, { shape: 'spike', b: 'body', th: 0.005, seg: 5 }); }),
        ],
        decals: [eyes('head', [0, 1.13, 0.68], 0.5, 0.05, 0.04, { style: 'gloss', c: '#2a1512', iris: '#ffb45a', lid: 0.3, lidC: C.sand, tilt: 0.16 }), mouthLine('head', [0, 1.0, 0.9], -0.42, [[-0.06, 0.006], [-0.02, -0.008], [0, 0.004], [0.02, -0.008], [0.06, 0.006]], 0.008, C.dark)],
      };
    },
  },
  megalursa: {
    element: 'earth', stage: 3, evo: { by: 'grow' }, plan: 'quad', speed: 1.3, habitat: ['rock', 'forest'], awake: 'any',
    colors: { stone: '#8b8a94', stone2: '#5f5f6e', stone3: '#a9a6a4', grass: '#6faa4a', grass2: '#a6cf5c', rune: '#ffb84a', core: '#59382b', dark: '#2a2530', flower: '#ffe7f0' },
    build: (C) => {
      const slab = (a, b, r, bone, o = {}) => gem(o.c || C.stone, a, b, r, { sides: 5, cut: 'point', tip: 0.86, m: 'stone', b: bone, rough: 0.09, c2: o.c2 || C.stone3, sx: o.sx || 0.75, up: o.up, turn: o.turn || 0 });
      const rune = (pts, bone) => tube(C.rune, pts, 0.014, { b: bone, emit: 0.95, sides: 5, seg: 8 });
      return {
        bones: quadRig(0.46, 0.92, 0.55, -0.55, [0, 1.25, 0], { neck: { p: [0, 1.4, 0.62], parent: 'body' }, head: { p: [0, 1.48, 0.98], parent: 'neck' }, earL: { p: [-0.26, 1.82, 0.9], parent: 'head' }, earR: { p: [0.26, 1.82, 0.9], parent: 'head' }, tail: { p: [0, 1.2, -0.95], parent: 'body' }, cairn: { p: [0, 1.98, 0.1], parent: 'body', mo: ['z', 0.012, 1.1] } }), mat: 'stone',
        prims: [
          // the stone circle that got up and walked: standing stones for shoulders, a lintel for a brow, runes that wake at dusk
          ell(C.core, 0, 1.18, -0.1, 0.5, 0.46, 0.8, { b: 'body' }), ell(C.core, 0, 1.32, 0.4, 0.5, 0.46, 0.4, { b: 'body', k: 0.2 }),
          // plates that cover it: flanks, back, rump
          both((s) => [box(C.stone, s * 0.46, 1.2, 0.1, 0.14, 0.36, 0.3, 0.07, { rot: [0.1, 0.1 * s, -s * 0.14], b: 'body', k: 0.02 }), box(C.stone2, s * 0.44, 1.12, -0.42, 0.14, 0.34, 0.26, 0.07, { rot: [-0.12, -0.18 * s, -s * 0.12], b: 'body', k: 0.02 }), box(C.stone3, s * 0.36, 1.5, -0.2, 0.2, 0.13, 0.36, 0.06, { rot: [0.05, 0.05, -s * 0.5], b: 'body', k: 0.02 }), box(C.stone, s * 0.28, 1.2, -0.84, 0.24, 0.3, 0.13, 0.07, { rot: [0.25, s * 0.35, 0], b: 'body', k: 0.02 })]),
          ell(C.grass, 0, 1.6, -0.2, 0.42, 0.17, 0.7, { b: 'body', k: 0.04, m: 'fur', c2: C.grass2, gr: [0.4, 1] }), ell(C.grass, 0, 1.66, -0.2, 0.62, 0.17, 0.8, { paint: 1, soft: 0.02, rough: 0.05, m: 'fur' }),
          range(26, (i) => { const a = i * 2.4, r = 0.13 + 0.024 * i * 0.6, x = Math.cos(a) * r, z = -0.2 + Math.sin(a) * r * 1.6; return blade(C.grass, [x, 1.7 - r * 0.24, z], [x * 1.15, 1.84 - r * 0.2, z * 1.05 - 0.02], 0.02, { shape: 'spike', n: [Math.sin(i), 0.1, Math.cos(i)], c2: C.grass2, b: 'body', curl: 0.2, th: 0.006, seg: 5 }); }),
          range(7, (i) => { const a = i * 2.1 + 1, r = 0.22 + i * 0.03; return orb(C.flower, [Math.cos(a) * r, 1.77 - r * 0.2, -0.2 + Math.sin(a) * r * 1.5], [0.028, 0.02, 0.028], { b: 'body', sides: 8 }); }),
          // standing stones on the shoulders, tallest in front, with a lintel over two of them
          both((s) => [slab([s * 0.36, 1.42, 0.42], [s * 0.42, 2.34, 0.36], 0.19, 'body', { up: [0, 0, 1] }), slab([s * 0.4, 1.4, -0.02], [s * 0.54, 2.02, -0.06], 0.16, 'body', { c: C.stone2, up: [0, 0, 1], turn: 0.3 }), slab([s * 0.34, 1.4, -0.5], [s * 0.46, 1.86, -0.62], 0.14, 'body', { up: [0, 0, 1], turn: 0.2 }),
            rune([[s * 0.42, 2.14, 0.53], [s * 0.4, 1.98, 0.555], [s * 0.42, 1.84, 0.565]], 'body'), rune([[s * 0.35, 2.02, 0.545], [s * 0.4, 1.98, 0.555], [s * 0.46, 2.04, 0.53]], 'body'), halo(C.rune, [s * 0.61, 1.24, 0.12], 0.13, 0.013, 'body', { f: [s, 0.12, 0.05], emit: 0.95, a0: 0.5, a1: 5.8 }), rune([[s * 0.62, 1.31, 0.12], [s * 0.63, 1.17, 0.12]], 'body')]),
          box(C.stone3, 0, 2.34, 0.37, 0.62, 0.09, 0.17, 0.05, { rot: [0, 0, 0.03], b: 'body', k: 0.01 }), ell(C.grass, 0, 2.44, 0.37, 0.66, 0.05, 0.2, { paint: 1, soft: 0.015, rough: 0.035, m: 'fur' }),
          // the cairn a traveller left
          [[0, 1.72, -0.2, 0.15], [0.02, 1.86, -0.2, 0.115], [-0.015, 1.97, -0.2, 0.085], [0.01, 2.05, -0.2, 0.055]].map(([x, y, z, r], i) => orb([C.stone3, C.stone2, C.stone, C.stone3][i], [x, y, z], [r, r * 0.52, r * 0.9], { b: 'cairn', m: 'stone', rot: [0, i, 0.06 * (i % 2 ? 1 : -1)], sides: 12 })),
          // neck and head: a boulder with a brow like a lintel
          cap(C.core, [0, 1.36, 0.6], [0, 1.44, 0.9], 0.34, 0.26, { b: 'neck', k: 0.1 }), ruff([C.stone, C.stone2, C.stone3], [0, 1.4, 0.7], [0, 0.05, 1], { n: 13, r0: 0.3, len: 0.3, w: 0.15, lay: 0.6, b: 'neck', m: 'stone', shape: 'sword', th: 0.055, jit: 0.2 }),
          ell(C.stone, 0, 1.52, 1.02, 0.32, 0.28, 0.29, { b: 'head', k: 0.06 }), box(C.stone, 0, 1.38, 1.24, 0.17, 0.125, 0.2, 0.07, { b: 'head', k: 0.05 }), box(C.stone3, 0, 1.68, 1.17, 0.3, 0.065, 0.13, 0.04, { rot: [0.25, 0, 0], b: 'head', k: 0.02 }), box(C.dark, 0, 1.46, 1.44, 0.085, 0.05, 0.03, 0.03, { b: 'head', k: 0.01 }),
          both((s) => [box(C.stone2, s * 0.26, 1.85, 0.92, 0.1, 0.11, 0.055, 0.045, { rot: [0, 0, -s * 0.3], b: 'ear' + L(s), k: 0.02 }), box(C.stone2, s * 0.27, 1.4, 1.1, 0.07, 0.13, 0.13, 0.04, { rot: [0, 0, s * 0.25], b: 'head', k: 0.02 })]),
          ell(C.grass, 0, 1.79, 1.02, 0.28, 0.06, 0.2, { paint: 1, soft: 0.015, rough: 0.04, m: 'fur' }), rune([[0, 1.72, 1.31], [0, 1.65, 1.325]], 'head'),
          legs4((n, sx, sz) => { const z = sz > 0 ? 0.56 : -0.58; return [cap(C.core, [sx * 0.4, 1.04, z], [sx * 0.46, 0.3, z], 0.24, 0.2, { b: n, k: 0.06 }), box(C.stone, sx * 0.5, 0.88, z, 0.19, 0.27, 0.23, 0.08, { rot: [0, 0, -sx * 0.08], b: n, k: 0.02 }), box(C.stone3, sx * 0.49, 0.42, z + 0.02, 0.2, 0.19, 0.22, 0.07, { rot: [0, 0.1 * sx, 0], b: n, k: 0.02 }), box(C.stone2, sx * 0.49, 0.13, z + 0.06, 0.24, 0.13, 0.28, 0.08, { b: n, k: 0.02 }), [-1, 0, 1].map((k) => box(C.dark, sx * 0.49 + k * 0.14, 0.09, z + 0.36, 0.05, 0.075, 0.08, 0.03, { b: n, k: 0.01 })), sz > 0 && [rune([[sx * 0.69, 0.98, z - 0.08], [sx * 0.7, 0.86, z], [sx * 0.7, 0.98, z + 0.08]], n), rune([[sx * 0.7, 0.86, z], [sx * 0.69, 0.72, z]], n)]]; }),
          box(C.stone2, 0, 1.2, -1.0, 0.13, 0.11, 0.09, 0.05, { b: 'tail', k: 0.03 }),
        ],
        decals: [eyes('head', [0, 1.54, 1.02], 0.5, 0.02, 0.042, { style: 'glow', iris: C.rune, emit: 1.3 }), mouthLine('head', [0, 1.36, 1.22], -0.32, [[-0.11, -0.01], [-0.04, 0], [0.04, 0], [0.11, -0.01]], 0.011, C.dark)],
      };
    },
  },
  fossipup: {
    element: 'earth', stage: 1, next: ['ossuhowl', 'amberhound'], plan: 'quad', speed: 2, habitat: ['rock', 'sand', 'path', 'meadow'], awake: 'any',
    colors: { fur: '#a07a5c', fur2: '#6b4a3a', cream: '#ead2ae', bone: '#f4e8cd', bone2: '#cbb389', dark: '#231820', nose: '#3a2630', tongue: '#ff8f9c' },
    build: (C) => ({
      bones: quadRig(0.115, 0.22, 0.13, -0.13, [0, 0.29, 0], { head: { p: [0, 0.46, 0.17], parent: 'body' }, skull: { p: [0, 0.6, 0.18], parent: 'head', mo: [['z', 0.05, 2.1, 0.4], ['x', 0.02, 1.3]] }, earL: { p: [-0.2, 0.56, 0.08], parent: 'head' }, earR: { p: [0.2, 0.56, 0.08], parent: 'head' }, tail: { p: [0, 0.34, -0.22], parent: 'body' } }), mat: 'fur',
      prims: [
        // a puppy that put on the first skull it dug up, and never took it off again; it slides down over one eye all the time
        ell(C.fur, 0, 0.29, -0.02, 0.165, 0.15, 0.21, { b: 'body', c2: C.fur2, gr: [0.5, 1.1] }), ell(C.cream, 0, 0.27, 0.15, 0.11, 0.12, 0.08, { paint: 1, soft: 0.02, rough: 0.02 }),
        legs4((n, sx, sz) => [cap(C.fur, [sx * 0.11, 0.25, sz * 0.13], [sx * 0.12, 0.07, sz * 0.14], 0.066, 0.052, { b: n, k: 0.04 }), paw(C.cream, [sx * 0.12, 0, sz * 0.14], 0.062, n)]),
        ell(C.fur, 0, 0.5, 0.18, 0.215, 0.185, 0.19, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.1, 0.44, 0.26, 0.1, 0.085, 0.1, { b: 'head', k: 0.05 })), ell(C.cream, 0, 0.44, 0.36, 0.09, 0.065, 0.065, { b: 'head', k: 0.03 }), ell(C.nose, 0, 0.475, 0.42, 0.034, 0.025, 0.02, { b: 'head', k: 0.006, m: 'gloss' }),
        blade(C.tongue, [0, 0.405, 0.4], [0.012, 0.33, 0.43], 0.03, { shape: 'fin', n: [0, 0.3, 1], b: 'head', th: 0.01 }),
        // floppy ears hang out under the helmet
        both((s) => blade(C.fur2, [s * 0.17, 0.6, 0.12], [s * 0.33, 0.34, 0.1], 0.085, { shape: 'petal', n: [s * 0.8, 0.2, 0.7], b: 'ear' + L(s), bow: 0.12, th: 0.024, m: 'fur' })),
        // the skull: far too big, with horns already
        lathe(C.bone, [0, 0.545, 0.155], [0, 0.85, 0.125], [[0.262, 0], [0.272, 0.12], [0.268, 0.4], [0.21, 0.78], [0.1, 0.97], [0.001, 1]], { b: 'skull', m: 'stone', sx: 0.94, c2: C.bone, up: [1, 0, 0] }), lathe(C.dark, [0, 0.56, 0.155], [0, 0.6, 0.15], [[0.255, 0], [0.001, 0.4]], { b: 'skull', sx: 0.94, up: [1, 0, 0] }),
        tube(C.bone, [[0, 0.7, 0.32], [0, 0.66, 0.45], [0, 0.6, 0.55]], [0.13, 0.095, 0.06], { b: 'skull', m: 'stone', flat: 0.62, sides: 12, c2: C.bone2 }), both((s) => [orb(C.dark, [s * 0.022, 0.61, 0.592], [0.012, 0.016, 0.012], { b: 'skull', sides: 8 }), orb(C.dark, [s * 0.125, 0.7, 0.36], [0.05, 0.055, 0.045], { b: 'skull', sides: 12, rot: [0, s * 0.5, 0] }),
          halo(C.bone2, [s * 0.132, 0.7, 0.372], 0.053, 0.014, 'skull', { emit: 0, m: 'stone', f: [s * 0.55, 0.12, 1] }),
          tube(C.bone2, [[s * 0.16, 0.8, 0.1], [s * 0.25, 0.88, 0.04], [s * 0.3, 0.98, -0.03]], [0.045, 0.034, 0.004], { b: 'skull', m: 'stone', c2: C.bone, ridge: 0.18, ridges: 5 }),
          range(3, (i, t) => tube(C.bone, [[s * (0.08 - t * 0.035), 0.59 - t * 0.005, 0.42 + t * 0.1], [s * (0.082 - t * 0.035), 0.54, 0.425 + t * 0.1]], [0.016, 0.003], { b: 'skull', m: 'gloss', sides: 6 }))]),
        tube(C.bone2, [[0.03, 0.84, 0.23], [0.06, 0.79, 0.3], [0.03, 0.75, 0.35], [0.05, 0.7, 0.42]], 0.006, { b: 'skull', sides: 5 }),
        tube(C.fur, [[0, 0.34, -0.2], [0, 0.42, -0.32], [0, 0.54, -0.36]], [0.05, 0.056, 0.012], { b: 'tail', m: 'fur', c2: C.cream, g: [0.5, 1] }),
      ],
      decals: [eyes('head', [0, 0.49, 0.18], 0.5, 0.0, 0.042, { style: 'jewel', iris: '#8a4f22', iris2: '#ffc98a' }), smile('head', [0, 0.44, 0.34], -0.4, 0.035, 0.5, 0.007)],
    }),
  },
  amberhound: {
    element: 'earth', stage: 2, evo: { by: 'item', need: 'amber' }, plan: 'quad', speed: 3.2, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { amber: '#ea7d14', amber2: '#a63d08', honey: '#ffbb3a', glow: '#ffe39a', inc: '#6b3410', fern: '#5d7a2c', wing: '#e8f3ff', dark: '#3a1908', gold: '#ffcf5a' },
    build: (C) => {
      const bones = quadRig(0.16, 0.86, 0.42, -0.42, [0, 1.0, 0], { neck: { p: [0, 1.16, 0.44], parent: 'body' }, head: { p: [0, 1.56, 0.62], parent: 'neck' }, earL: { p: [-0.1, 1.7, 0.56], parent: 'head' }, earR: { p: [0.1, 1.7, 0.56], parent: 'head' }, tail: { p: [0, 1.04, -0.6], parent: 'body' }, tail2: { p: [0, 0.8, -0.86], parent: 'tail' }, fly: { p: [0.2, 1.14, 0.12], parent: 'body' } });
      const fern = (a, d, n, b, s) => [tube(C.fern, [a, add(a, d, 0.5), add(add(a, d), [0, -0.02, 0])], [0.009, 0.007, 0.002], { b, sides: 5 }), range(n, (i, t) => [-1, 1].map((k) => { const p = add(a, d, 0.12 + t * 0.8), l = 0.075 * (1 - t * 0.65); return blade(C.fern, p, [p[0] + s * 0.012, p[1] + k * l, p[2] + d[2] * 0.12], 0.012, { n: [s, 0, 0], b, th: 0.003, seg: 4 }); }))];
      return {
        bones, mat: 'crystal',
        prims: [
          // a hound of clear amber, older than the hills: ferns and one dragonfly have slept in it since before there were weeks
          trunk(C.amber, { w: 0.235, top: 1.36, low: 0.74, zf: 0.36, zb: -0.42, rump: 1.26, waist: 0.56, c2: C.honey, gd: [0, 0.6, 1], gr: [0.35, 1] }),
          cap(C.amber, [0, 1.14, 0.38], [0, 1.5, 0.58], 0.15, 0.095, { b: 'neck', k: 0.12, c2: C.honey }),
          ell(C.honey, 0, 1.58, 0.64, 0.118, 0.112, 0.14, { b: 'head', k: 0.06 }), cap(C.honey, [0, 1.56, 0.72], [0, 1.48, 1.0], 0.074, 0.042, { b: 'head', k: 0.05, c2: C.amber }), ell(C.dark, 0, 1.5, 1.04, 0.032, 0.026, 0.022, { b: 'head', k: 0.01, m: 'gloss' }),
          // long ears like drops running down
          both((s) => [blade(C.amber, [s * 0.085, 1.665, 0.6], [s * 0.21, 1.26, 0.56], 0.115, { shape: 'petal', n: [s, 0.2, 0.5], c2: C.honey, b: 'ear' + L(s), bow: 0.18, th: 0.028, m: 'crystal', emit2: 0.25 }), orb(C.glow, [s * 0.215, 1.225, 0.56], [0.03, 0.05, 0.03], { b: 'ear' + L(s), m: 'crystal', emit: 0.5 })]),
          // light collects low in the chest
          ell(C.glow, 0, 0.98, 0.36, 0.14, 0.18, 0.18, { paint: 1, soft: 0.09, emit: 0.35 }),
          // facets: polished windows on the shoulder and hip, framed in gold
          both((s) => [gem(C.honey, [s * 0.15, 1.1, 0.3], [s * 0.262, 1.12, 0.32], 0.15, { cut: 'brill', sides: 8, b: 'body', m: 'crystal', c2: C.amber, emit: 0.12 }), gem(C.honey, [s * 0.17, 0.96, -0.36], [s * 0.292, 0.97, -0.37], 0.12, { cut: 'brill', sides: 7, b: 'body', m: 'crystal', c2: C.amber, emit: 0.12 }),
            fern([s * 0.262, 1.0, 0.24], [0, 0.22, 0.1], 7, 'body', s), fern([s * 0.29, 0.92, -0.42], [0, 0.18, 0.06], 6, 'body', s), fern([s * 0.19, 1.04, -0.0], [s * -0.01, 0.1, -0.2], 6, 'body', s)]),
          // the dragonfly
          tube(C.inc, [[0.272, 1.05, 0.36], [0.275, 1.13, 0.35], [0.262, 1.24, 0.33]], [0.008, 0.012, 0.018], { b: 'body', band: C.gold, bands: 5, sides: 6 }), [-1, 1].map((k) => [0, 1].map((j) => blade(C.wing, [0.272, 1.18 - j * 0.025, 0.34], [0.279, 1.21 - j * 0.07, 0.34 + k * 0.12], 0.022, { n: [1, 0, 0], b: 'body', th: 0.003, m: 'irid', shape: 'petal', seg: 7 }))),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.38 : -0.44, x = F ? 0.17 : 0.18; return [beastLeg(C.amber, n, sx, F, { at: [x, z], h: 1.04, r: F ? 0.092 : 0.088, c2: C.honey }), paw(C.honey, [sx * x, 0, z + (F ? 0.03 : 0)], 0.076, n, { claw: C.dark })]; }),
          // resin flowing: mane drips along the neck and a long tail like a pulled thread
range(9, (i, t) => { const a = lerp3([0, 1.68, 0.6], [0, 1.2, 0.16], t); return blade(i % 2 ? C.amber : C.honey, a, add(a, [(i % 3 - 1) * 0.07, 0.03 - t * 0.12, -0.24 - 0.1 * Math.sin(t * 3)]), 0.062, { shape: 'tuft', n: [0.35 * (i % 2 ? 1 : -1), 1, 0.4], b: t < 0.55 ? 'neck' : 'body', m: 'crystal', c2: C.amber2, curl: -0.25, th: 0.024 }); }),
          tube(C.amber, [[0, 1.08, -0.54], [0, 1.0, -0.74], [0, 0.76, -0.88], [0, 0.62, -1.06], [0, 0.68, -1.24]], [0.06, 0.05, 0.036, 0.03, 0.05], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'crystal', c2: C.honey, seg: 24 }), orb(C.glow, [0, 0.69, -1.27], [0.062, 0.062, 0.075], { b: 'tail2', m: 'crystal', emit: 0.45 }),
          halo(C.gold, [0, 1.27, 0.46], 0.158, 0.02, 'neck', { f: [0, 0.75, 0.55], emit: 0.15, m: 'gloss' }), gem(C.glow, [0, 1.2, 0.58], [0, 1.18, 0.66], 0.05, { cut: 'brill', sides: 8, b: 'neck', m: 'crystal', emit: 0.5 }),
        ],
        decals: [eyes('head', [0, 1.58, 0.64], 0.72, 0.08, 0.036, { style: 'gloss', c: C.dark, iris: C.glow, lid: 0.25, lidC: C.honey, wide: 1.0 }), mouthLine('head', [0, 1.5, 0.92], -0.4, [[-0.03, 0.008], [0, 0], [0.03, 0.008]], 0.006, C.dark)],
      };
    },
  },
  duneray: {
    element: 'earth', stage: 1, single: true, pitch: 0.42, plan: 'float', hover: 0.35, speed: 2, habitat: ['sand', 'rock'], awake: 'any',
    colors: { sand: '#e9c17c', sand2: '#c78a45', crest: '#fbe6b4', belly: '#fff1d6', edge: '#a55f2e', water: '#4cc7d6', palm: '#5aa844', trunk: '#8a5a36', dark: '#3b2216', glow: '#ffe3a0' },
    build: (C) => {
      const at = (s, t, u, under) => { const x = s * t * 1.42, zf = 0.6 - t * 0.3 - Math.pow(t, 3) * 0.62, zb = -0.66 + 0.42 * Math.sin(t * Math.PI * 0.62) - Math.pow(t, 4) * 0.12, z = zf + (zb - zf) * u, ed = Math.sin(Math.PI * Math.min(1, Math.max(0, u))), lift = Math.pow(t, 2.2) * 0.62 - 0.05 * Math.sin(t * 4); return [x, 0.58 + lift + (under ? -0.12 : 0.24) * Math.pow(ed, 0.55) * Math.pow(1 - t, 0.8), z]; };
      const wing = (s, under) => range(15, (j, u) => range(9, (i, t) => at(s, t, u, under)));
      return {
        bones: { body: { p: [0, 0.62, 0] }, head: { p: [0, 0.64, 0.5], parent: 'body' }, wingL: { p: [-0.3, 0.64, 0], parent: 'body', mo: ['z', 0.14, 1.4, 0] }, wingR: { p: [0.3, 0.64, 0], parent: 'body', mo: ['z', -0.14, 1.4, 0] }, wingL2: { p: [-0.85, 0.72, 0], parent: 'wingL', mo: ['z', 0.2, 1.4, -0.9] }, wingR2: { p: [0.85, 0.72, 0], parent: 'wingR', mo: ['z', -0.2, 1.4, -0.9] }, tail: { p: [0, 0.64, -0.6], parent: 'body' }, tail2: { p: [0, 0.66, -1.1], parent: 'tail', mo: ['y', 0.16, 1.5, -0.8] }, tail3: { p: [0, 0.7, -1.55], parent: 'tail2', mo: ['y', 0.2, 1.5, -1.5] }, palm: { p: [-0.12, 0.9, -0.12], parent: 'body', mo: ['z', 0.05, 1.4] } },
        prims: [
          // a dune that swims: wind ripples run over its back, sand pours off its wings, and at the top there is just enough water for one palm tree
          ell(C.sand2, 0, 0.68, 0.0, 0.4, 0.2, 0.62, { b: 'body', c2: C.crest, gr: [0.4, 1] }), ell(C.crest, 0, 0.8, -0.08, 0.32, 0.15, 0.4, { b: 'body', k: 0.12, c2: C.crest }), ell(C.belly, 0, 0.5, 0.05, 0.42, 0.1, 0.6, { paint: 1, soft: 0.04 }),
          ell(C.sand, 0, 0.66, 0.56, 0.27, 0.15, 0.22, { b: 'head', k: 0.12, c2: C.crest }), ell(C.belly, 0, 0.55, 0.62, 0.22, 0.07, 0.2, { paint: 1, soft: 0.03 }),
          both((s) => { const b = ['body', 'wing' + L(s), 'wing' + L(s), 'wing' + L(s) + '2', 'wing' + L(s) + '2']; return [
            web(C.sand, wing(s, false), { b, pal: [C.edge, C.sand2, C.crest, C.sand, C.sand2, C.crest, C.sand, C.sand2, C.crest, C.sand, C.sand2, C.edge], palV: 1, sag: 0, round: 1, th: 0.012, seg: 18, sub: 3 }), web(C.belly, wing(s, true), { b, sag: 0, round: 1, th: 0.012, seg: 14, sub: 2, c2: C.sand }),
            tube(C.edge, range(9, (i, t) => at(s, t, 0.02, false)), [0.02, 0.028, 0.026, 0.012], { b, seg: 24, sides: 7 }), tube(C.crest, range(9, (i, t) => at(s, t, 0.99, false)), [0.012, 0.026, 0.02, 0.006], { b, seg: 24, sides: 7 }),
            // the two scoops at the mouth
            blade(C.sand2, [s * 0.17, 0.62, 0.7], [s * 0.2, 0.6, 1.02], 0.07, { shape: 'fin', n: [s, 0.5, 0.2], c2: C.edge, b: 'head', curl: -0.2, th: 0.03 })]; }),
          // ripples over the hump
          range(6, (i, t) => tube(C.crest, range(7, (j, u) => { const x = (u - 0.5) * (0.62 - Math.abs(t - 0.4) * 0.35), z = 0.34 - t * 0.82 + Math.cos((u - 0.5) * 3) * 0.09; return [x, 0.635 + 0.31 * Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2 - ((z + 0.05) / 0.6) ** 2)), z]; }), [0.004, 0.022, 0.026, 0.022, 0.004], { b: 'body', c2: C.crest, sides: 7, seg: 20 })),
          // the oasis
          orb(C.water, [0.05, 0.95, -0.12], [0.18, 0.02, 0.15], { b: 'body', m: 'gloss', emit: 0.15 }), halo(C.palm, [0.05, 0.945, -0.12], 0.175, 0.03, 'body', { f: [0, 1, 0], emit: 0, sy: 0.82, m: 'fur' }), range(7, (i) => { const a = i * 0.9; return blade(C.palm, [0.05 + Math.cos(a) * 0.17, 0.92, -0.12 + Math.sin(a) * 0.14], [0.05 + Math.cos(a) * 0.21, 1.01, -0.12 + Math.sin(a) * 0.17], 0.013, { shape: 'spike', b: 'body', th: 0.004, seg: 4 }); }),
          tube(C.trunk, [[-0.1, 0.9, -0.14], [-0.13, 1.06, -0.14], [-0.1, 1.24, -0.12], [-0.03, 1.38, -0.1]], [0.034, 0.027, 0.023, 0.02], { b: 'palm', ridge: 0.2, ridges: 7, seg: 18 }), ringOf(7, (a, i) => blade(C.palm, [-0.03, 1.385, -0.1], [-0.03 + Math.sin(a) * 0.27, 1.37 + (i % 2) * 0.05, -0.1 + Math.cos(a) * 0.27], 0.05, { n: [0, 1, 0], b: 'palm', bow: 0.24, curl: -0.3, jag: 7, jagD: 0.5, th: 0.008, vein: C.glow, c2: '#8ccf56' })), orb(C.trunk, [-0.01, 1.36, -0.07], 0.024, { b: 'palm' }), orb(C.trunk, [-0.06, 1.36, -0.08], 0.022, { b: 'palm' }),
          // the tail: a long whip with a sand-glass at its end
          tube(C.sand, [[0, 0.64, -0.5], [0, 0.65, -0.95], [0, 0.68, -1.4], [0, 0.76, -1.8]], [0.12, 0.06, 0.035, 0.02], { b: ['tail', 'tail2', 'tail3'], c2: C.sand2, band: C.edge, bands: 8, seg: 32 }), both((s) => blade(C.sand2, [0, 0.72, -1.68], [s * 0.2, 0.82, -1.98], 0.07, { shape: 'fin', n: [0, 1, 0], c2: C.edge, b: 'tail3', th: 0.012 })),
        ],
        decals: [eyes('head', [0, 0.66, 0.56], 0.95, 0.42, 0.052, { style: 'bead', c: C.dark, wide: 0.95, lid: 0.22, lidC: C.crest }), smile('head', [0, 0.6, 0.58], -0.1, 0.12, 0.22, 0.01), ],
      };
    },
  },
  ossuhowl: {
    element: 'earth', stage: 2, evo: { by: 'grow' }, plan: 'quad', speed: 3, habitat: ['rock', 'meadow'], awake: 'night',
    colors: { fur: '#6d5444', fur2: '#3f2f2b', bone: '#e2cfa4', bone2: '#a98a5c', dust: '#a98460', glow: '#7dffcf', claw: '#2c2226' },
    build: (C) => {
      // the head is drawn upright and then carried low, larger than life
      const K = 1.32, H = (x, y, z) => [x * K, (y - 1.27) * K + 1.2, (z - 0.66) * K + 1.02], h = (l) => l.map((p) => H(...p));
      const bones = quadRig(0.3, 0.95, 0.42, -0.5, [0, 1.0, 0], { neck: { p: [0, 1.24, 0.5], parent: 'body' }, head: { p: H(0, 1.24, 0.6), parent: 'neck' }, jaw: { p: H(0, 1.14, 0.7), parent: 'head', mo: ['x', 0.06, 1.7, 0.03] }, earL: { p: H(-0.13, 1.42, 0.56), parent: 'head' }, earR: { p: H(0.13, 1.42, 0.56), parent: 'head' },
        tail: { p: [0, 0.98, -0.72], parent: 'body' }, tail2: { p: [0, 0.98, -1.1], parent: 'tail' }, tail3: { p: [0, 1.12, -1.5], parent: 'tail2' } });
      const spine = range(7, (i, t) => [0, 1.5 - t * t * 0.16 - t * 0.24, 0.46 - t * 1.1]);
      const bone = (o) => ({ b: 'body', m: 'horn', c2: C.bone2, ...o });
      return {
        bones, mat: 'fur',
        prims: [
          // the pup has grown into the skull it wore: high shoulders, a low head, and outside the hide the bones of something far older, with old light still in them
          trunk(C.fur, { w: 0.36, top: 1.48, low: 0.68, zf: 0.42, zb: -0.52, rump: 1.2, waist: 0.6, c2: C.fur2, gr: [0.45, 1.05] }), ell(C.dust, 0, 0.72, 0.0, 0.26, 0.14, 0.6, { paint: 1, soft: 0.06, rough: 0.03 }),
          cap(C.fur, [0, 1.26, 0.44], [0, 1.2, 0.9], 0.27, 0.19, { b: 'neck', k: 0.16, c2: C.fur2, gr: [0.3, 1] }),
          ell(C.fur2, ...H(0, 1.27, 0.64), 0.2, 0.185, 0.22, { b: 'head', k: 0.08 }), cap(C.fur2, H(0, 1.2, 0.74), H(0, 1.15, 0.98), 0.13, 0.08, { b: 'head', k: 0.05 }),
          // the skull: heavy brow, cheek arches, a long snout with a crest, and a crack from an old fight
          ell(C.bone, ...H(0, 1.36, 0.67), 0.23, 0.14, 0.25, { b: 'head', k: 0.02, m: 'horn' }), cap(C.bone, H(0, 1.335, 0.76), H(0, 1.235, 1.1), 0.155, 0.085, { b: 'head', k: 0.05, m: 'horn', c2: C.bone2 }), cap(C.bone, H(0, 1.4, 0.8), H(0, 1.3, 1.05), 0.045, 0.02, { b: 'head', k: 0.05, m: 'horn' }),
          both((s) => [cap(C.bone, H(s * 0.05, 1.4, 0.83), H(s * 0.17, 1.38, 0.72), 0.05, 0.06, { b: 'head', k: 0.03, m: 'horn' }), cap(C.bone, H(s * 0.17, 1.36, 0.7), H(s * 0.2, 1.22, 0.62), 0.06, 0.045, { b: 'head', k: 0.03, m: 'horn' }), cap(C.bone, H(s * 0.2, 1.22, 0.62), H(s * 0.1, 1.2, 0.88), 0.042, 0.05, { b: 'head', k: 0.03, m: 'horn' }),
            ell(C.fur2, ...H(s * 0.128, 1.3, 0.83), 0.07, 0.05, 0.095, { sub: 1, k: 0.02, b: 'head' }), ell('#1a1216', ...H(s * 0.11, 1.3, 0.81), 0.094, 0.066, 0.11, { paint: 1, soft: 0.014 }), ell('#1a1216', ...H(s * 0.034, 1.25, 1.14), 0.024, 0.034, 0.05, { paint: 1, soft: 0.008 })]),
          tube('#3a2a22', h([[0.05, 1.462, 0.6], [0.085, 1.455, 0.7], [0.06, 1.425, 0.78], [0.105, 1.39, 0.83]]), [0.002, 0.007, 0.006, 0.002], { b: 'head', sides: 5 }),
          // horns that sweep back over the shoulders; the left one broke off long ago
          tube(C.bone2, h([[0.1, 1.42, 0.6], [0.24, 1.62, 0.42], [0.33, 1.68, 0.1], [0.3, 1.6, -0.2], [0.2, 1.64, -0.36]]), [0.092, 0.08, 0.058, 0.032, 0.003], { b: 'head', m: 'horn', c2: C.bone, ridge: 0.18, ridges: 13, seg: 30 }),
          tube(C.bone2, h([[-0.1, 1.42, 0.6], [-0.24, 1.62, 0.42], [-0.31, 1.67, 0.22]]), [0.092, 0.08, 0.066], { b: 'head', m: 'horn', c2: C.bone, ridge: 0.18, ridges: 7, seg: 18 }), [[0, 0.03, -0.09], [-0.04, -0.01, -0.06], [0.03, -0.03, -0.05]].map((d) => gem(C.bone, H(-0.31, 1.67, 0.23), add(H(-0.31, 1.67, 0.23), d), 0.04, { sides: 4, b: 'head', m: 'horn' })),
          both((s) => [[0.1, 0.17], [0.32, 0.075], [0.5, 0.06], [0.68, 0.055], [0.84, 0.045]].map(([t, l], i) => tube(C.bone, [H(s * (0.036 + t * 0.052), 1.195 + t * 0.005, 1.12 - t * 0.26), H(s * (0.044 + t * 0.052), 1.195 - l * 0.6, 1.135 - t * 0.26), H(s * (0.04 + t * 0.052), 1.195 - l, 1.115 - t * 0.26)], [0.026, 0.019, 0.001], { b: 'head', m: 'gloss', sides: 6 }))),
          cap(C.bone2, H(0, 1.12, 0.68), H(0, 1.075, 1.02), 0.082, 0.05, { b: 'jaw', k: 0.02, m: 'horn' }), both((s) => [cap(C.bone2, H(s * 0.1, 1.16, 0.66), H(s * 0.05, 1.08, 0.96), 0.045, 0.036, { b: 'jaw', k: 0.03, m: 'horn' }), [[1.03, 0.13, 0.036], [0.95, 0.055, 0.05], [0.88, 0.05, 0.062], [0.81, 0.045, 0.074]].map(([z, l, x]) => tube(C.bone, [H(s * x, 1.09, z), H(s * (x + 0.008), 1.09 + l, z + 0.01)], [0.024, 0.001], { b: 'jaw', m: 'gloss', sides: 6 })), tufts(C.fur2, [[H(s * 0.03, 1.07, 0.9), [s * 0.02, -0.16, -0.06]], [H(s * 0.06, 1.08, 0.78), [s * 0.03, -0.16, -0.08]]], 0.05, 'jaw')]),
          // ears, torn
          both((s) => blade(C.fur2, H(s * 0.14, 1.38, 0.56), H(s * 0.34, 1.46, 0.36), 0.1, { shape: 'leaf', n: [s * 0.3, 0.6, 1], b: 'ear' + L(s), cup: -0.4, th: 0.026, m: 'fur', c2: C.fur, jag: 3, jagD: 0.25 })),
          // the borrowed bones: a spine like a saw, a shoulder blade each side, ribs lit from within
          spine.map((q, i) => { const l = 0.34 - i * 0.034; return [gem(C.bone, add(q, [0, -0.08, 0.05]), add(q, [(i % 3 - 1) * 0.02, l, -0.12 - i * 0.012]), 0.15 - i * 0.012, bone({ sides: 5, tip: i === 2 ? 0.05 : 0.004 })), orb(C.bone2, add(q, [0, -0.03, 0.01]), [0.095 - i * 0.006, 0.06, 0.08], bone({ sides: 9 })), orb(C.glow, add(q, [0, 0.0, -0.085]), 0.036, { b: 'body', emit: 0.9 })]; }),
          both((s) => [web(C.bone, [[[0.13, 1.52, 0.3], [0.34, 1.12, 0.62]], [[0.2, 1.52, 0.16], [0.4, 1.1, 0.56]], [[0.26, 1.42, 0.02], [0.41, 1.06, 0.5]]].map((l) => l.map((q) => [s * q[0], q[1], q[2]])), { b: 'body', th: 0.05, sag: 0, m: 'horn', c2: C.bone2, bow: 0.04 }), tube(C.bone, [[s * 0.18, 1.52, 0.24], [s * 0.35, 1.32, 0.42], [s * 0.415, 1.1, 0.54]], [0.022, 0.036, 0.05], bone({}))]),
          both((s) => range(4, (i, t) => { const z = 0.1 - t * 0.42, y = 1.4 - t * 0.12, w = 0.37 - t * 0.09; return [tube(C.bone, [[s * 0.03, y + 0.03, z], [s * w * 0.78, y - 0.08, z + 0.01], [s * (w + 0.012), y - 0.32, z + 0.05], [s * w * 0.8, y - 0.56 + t * 0.12, z + 0.13]], [0.034, 0.042, 0.036, i === 1 && s < 0 ? 0.03 : 0.004], bone({ seg: 14 })), i < 3 && tube(C.glow, [[s * w * 0.72, y - 0.12, z - 0.075], [s * (w - 0.02), y - 0.32, z - 0.03], [s * w * 0.82, y - 0.5 + t * 0.1, z + 0.04]], [0.006, 0.017, 0.004], { b: 'body', emit: 0.9, sides: 5 })]; })),
          // shaggy neck and chest
          ruff([C.fur, C.fur2], [0, 1.24, 0.62], [0, 0.2, 1], { n: 21, r0: 0.27, len: 0.5, w: 0.12, lay: 0.7, b: 'neck', m: 'fur', c2: C.dust, g: [0.55, 1.15] }), ruff([C.fur2, C.fur], [0, 1.12, 0.6], [0, 0.0, 1], { n: 15, r0: 0.33, a0: 1.7, a1: 4.58, len: 0.42, w: 0.13, lay: 0.62, b: 'body', m: 'fur', seed: 8, c2: C.dust, g: [0.55, 1.15] }),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.44 : -0.52; return [beastLeg(C.fur, n, sx, F, { at: [F ? 0.31 : 0.26, z], h: F ? 1.08 : 1.02, r: F ? 0.15 : 0.13, c2: C.fur2 }), paw(C.fur2, [sx * (F ? 0.31 : 0.26), 0, z + (F ? 0.05 : -0.01)], F ? 0.135 : 0.115, n, { claw: C.bone, m: 'fur' }),
            // bone guards worn on the forearm and the hock
            F ? [blade(C.bone, [sx * 0.33, 0.28, z + 0.09], [sx * 0.35, 0.66, z - 0.02], 0.09, { shape: 'leaf', n: [sx * 0.5, 0, 1], b: n, bow: 0.05, cup: -0.5, th: 0.04, m: 'horn', c2: C.bone2 }), tufts(C.fur2, [[[sx * 0.33, 0.64, z - 0.2], [sx * 0.05, -0.12, -0.2]], [[sx * 0.32, 0.5, z - 0.16], [sx * 0.04, -0.14, -0.16]]], 0.075, n)] : [tufts(C.fur2, [[[sx * 0.26, 0.36, z - 0.16], [sx * 0.03, 0.02, -0.2]], [[sx * 0.3, 0.86, z - 0.12], [sx * 0.04, -0.14, -0.2]]], 0.075, n)]]; }),
          // a tail of fur that ends in bare vertebrae and a hooked blade of bone
          tube(C.fur, [[0, 1.02, -0.62], [0, 0.98, -0.9], [0, 0.98, -1.16]], [0.12, 0.13, 0.05], { b: ['tail', 'tail', 'tail2'], m: 'fur', c2: C.fur2 }), tufts(C.fur2, [[[0, 0.96, -0.86], [0, -0.14, -0.3]], [[0.05, 1.02, -0.92], [0.12, 0.08, -0.32]], [[-0.05, 1.02, -0.92], [-0.12, 0.08, -0.32]], [[0, 1.08, -0.86], [0, 0.12, -0.3]]], 0.09, 'tail'),
          range(8, (i, t) => { const a = add(lerp3([0, 0.98, -1.12], [0, 1.2, -1.72], t), [0, t * t * 0.14, 0]), n = t < 0.4 ? 'tail2' : 'tail3'; return [orb(C.bone, a, [0.062 - t * 0.022, 0.058 - t * 0.02, 0.06 - t * 0.016], { b: n, m: 'horn', sides: 9 }), gem(C.bone2, a, add(a, [0, 0.13 - t * 0.04, -0.03]), 0.032, { sides: 4, b: n, m: 'horn' }), both((s) => gem(C.bone2, a, add(a, [s * (0.1 - t * 0.03), 0, -0.02]), 0.024, { sides: 4, b: n, m: 'horn' }))]; }),
          blade(C.bone, [0, 1.32, -1.7], [0, 1.72, -1.98], 0.1, { shape: 'spike', n: [1, 0, 0], sweep: -0.35, b: 'tail3', th: 0.045, m: 'horn', c2: C.bone2 }), orb(C.glow, [0, 1.35, -1.74], 0.055, { b: 'tail3', emit: 1 }),
        ],
        decals: [both((s) => ({ kind: 'eye', b: 'head', at: H(s * 0.075, 1.3, 0.77), dir: [s * 0.75, 0.05, 1], size: 0.062, side: s, style: 'glow', iris: C.glow, emit: 1.5 }))],
      };
    },
  },
  pebblin: {
    element: 'earth', stage: 1, next: 'pangolith', plan: 'quad', speed: 1.7, habitat: ['rock', 'path', 'sand', 'grass'], awake: 'any',
    colors: { skin: '#e8c9a8', skin2: '#c99c7c', st: ['#8f97a6', '#a7a3a0', '#7b8596', '#b8aa98'], band: '#d5d2cc', nose: '#4a3038', eye: '#7a5a3a', moss: '#8fb45c', claw: '#f3e6cc' },
    build: (C) => { const H = [0, 0.33, 0.25], tp = [[0, 0.27, -0.2], [0, 0.25, -0.36], [0.08, 0.2, -0.5], [0.22, 0.17, -0.55], [0.33, 0.19, -0.47]]; return {
      bones: quadRig(0.12, 0.17, 0.11, -0.12, [0, 0.25, 0], { head: { p: [0, 0.32, 0.17], parent: 'body' }, tail: { p: tp[0], parent: 'body' }, tail2: { p: tp[2], parent: 'tail' }, tongue: { p: [0, 0.24, 0.5], parent: 'head', mo: ['s', 0.1, 2] } }), mat: 'skin',
      prims: [
        // rolled up it is just another pebble, and it is very proud of that
        ell(C.skin, 0, 0.27, -0.02, 0.19, 0.18, 0.24, { b: 'body' }), ell(C.skin, H[0], H[1], H[2], 0.15, 0.135, 0.145, { b: 'head', k: 0.05 }), cap(C.skin, [0, 0.3, 0.34], [0, 0.265, 0.5], 0.082, 0.045, { b: 'head', k: 0.06 }), ell(C.nose, 0, 0.275, 0.54, 0.03, 0.026, 0.026, { b: 'head', k: 0.01, m: 'gloss' }),
        both((s) => ell(C.skin2, s * 0.145, 0.36, 0.2, 0.03, 0.045, 0.03, { b: 'head', k: 0.02 })), chain(C.skin, tp, 0.12, 0.035, (i) => ({ b: i < 2 ? 'tail' : 'tail2', k: 0.05 })),
        legs4((n, sx, sz) => { const z = sz > 0 ? 0.12 : -0.13; return [cap(C.skin, [sx * 0.12, 0.17, z], [sx * 0.135, 0.05, z + 0.02], 0.068, 0.055, { b: n, k: 0.04 }), range(3, (i, t) => tube(C.claw, [[sx * 0.135 + (t - 0.5) * 0.075, 0.045, z + 0.06], [sx * 0.135 + (t - 0.5) * 0.085, 0.03, z + 0.095], [sx * 0.135 + (t - 0.5) * 0.085, 0.008, z + 0.11]], [0.016, 0.012, 0.003], { b: n, m: 'gloss', sides: 6 }))]; }),
        // the coat: smooth river pebbles, laid like roof tiles
        range(8, (r, t) => { const z = 0.2 - t * 0.44, q = Math.sqrt(1 - Math.pow((z + 0.02) / 0.3, 2)), n = r % 2 ? 7 : 6; return range(n, (i, u) => { const a = (u - 0.5) * 2.75, x = Math.sin(a) * 0.205 * q, y = 0.27 + Math.cos(a) * 0.195 * q; return orb(C.st[(r * 3 + i * 5) % 4], [x, y, z], [0.055, 0.024, 0.062], { b: 'body', m: 'stone', rot: [0.28, 0, -a], sides: 9 }); }); }),
        range(3, (r) => range(5 - r, (i, u) => { const a = (u - 0.5) * (2.0 - r * 0.35); return orb(C.st[(r + i * 3) % 4], [Math.sin(a) * 0.145, 0.33 + Math.cos(a) * 0.135 - r * 0.012, 0.2 + r * 0.062], [0.045, 0.02, 0.05], { b: 'head', m: 'stone', rot: [0.1 + r * 0.32, 0, -a], sides: 9 }); })),
        range(9, (r, t) => { const p = path(tp, 0.08 + t * 0.9), w = 0.115 - t * 0.075, d = path(tp, 0.14 + t * 0.9), yaw = Math.atan2(d[0] - p[0], d[2] - p[2]); return range(4, (i, u) => { const a = (u - 0.5) * 2.9; return orb(C.st[(r + i * 3) % 4], [p[0] + Math.cos(yaw) * Math.sin(a) * w, p[1] + Math.cos(a) * w, p[2] - Math.sin(yaw) * Math.sin(a) * w], [0.046 - t * 0.02, 0.019, 0.05 - t * 0.02], { b: t < 0.45 ? 'tail' : 'tail2', m: 'stone', rot: [0, yaw, -a], sides: 8 }); }); }),
        // one white band, the lucky kind; and a sprig of moss
        halo(C.band, [0, 0.29, 0.02], 0.222, 0.012, 'body', { f: [0, 0.1, 1], a0: -1.35, a1: 1.35 }), range(5, (i, t) => blade(C.moss, [0.03, 0.49, -0.05], [0.03 + (t - 0.5) * 0.12, 0.56 + 0.03 * Math.sin(t * 3), -0.05 - 0.03 * (i % 2)], 0.016, { b: 'body', th: 0.005, seg: 5 })),
      ],
      decals: [eyes('head', H, 0.72, 0.1, 0.05, { iris: C.eye }), cheeks('head', H, 0.8, -0.32, [0.028, 0.018, 0.008])],
    }; },
  },
  pangolith: {
    element: 'earth', stage: 2, evo: { by: 'grow' }, plan: 'quad', speed: 1.6, habitat: ['rock', 'path', 'sand'], awake: 'any',
    colors: { skin: '#c9a184', skin2: '#8a6656', st: ['#58616f', '#6d7583', '#4b5365', '#7f8088'], edge: '#b9c4cf', moss: '#7fa650', moss2: '#b8cc6a', claw: '#e6d5b2', nose: '#2c2028', eye: '#ffb648', ore: '#ffcf6a' },
    build: (C) => { const tp = [[0, 1.08, -0.7], [0, 0.92, -1.2], [0.05, 0.6, -1.7], [0.3, 0.38, -2.15], [0.75, 0.42, -2.4]], T = rope('tail', tp.slice(0, 4), 'body', (i) => ['y', 0.06 + 0.02 * i, 1, -i * 0.6]);
      const slab = (p, d, up, w, l, i, b) => blade(C.st[i % 4], add(p, d, -l * 0.25), add(p, d, l), w, { shape: (t) => (t < 0.68 ? 0.82 + t * 0.26 : Math.sqrt(Math.max(0.0, 1 - ((t - 0.68) / 0.36) ** 2))), n: up, c2: C.edge, g: [0.8, 1.05], b, th: 0.05, m: 'stone', seg: 6, curl: -0.05, cup: -0.25 });
      return {
      bones: quadRig(0.4, 0.86, 0.5, -0.5, [0, 1.05, 0], { neck: { p: [0, 1.15, 0.65], parent: 'body' }, head: { p: [0, 1.2, 1.05], parent: 'neck' }, ...T.bones }), mat: 'hide', step: 0.036,
      prims: [
        // slate shingles, a mountain's roof; it curls up at the top of a valley and arrives at the bottom like thunder
        ell(C.skin, 0, 1.02, 0.25, 0.44, 0.42, 0.6, { b: 'body', m: 'hide' }), ell(C.skin, 0, 1.14, -0.28, 0.48, 0.52, 0.62, { b: 'body', k: 0.2, m: 'hide' }), cap(C.skin, [0, 1.05, 0.6], [0, 1.18, 1.05], 0.34, 0.22, { b: 'neck', k: 0.16, m: 'hide' }), chain(C.skin2, tp, 0.36, 0.06, (i) => ({ b: T.names[Math.min(3, i)], k: 0.12, m: 'hide' })),
        ell(C.skin, 0, 1.22, 1.18, 0.21, 0.19, 0.25, { b: 'head', k: 0.08, m: 'hide' }), cap(C.skin, [0, 1.18, 1.3], [0, 1.02, 1.78], 0.145, 0.06, { b: 'head', k: 0.1, m: 'hide' }), ell(C.nose, 0, 1.03, 1.83, 0.045, 0.038, 0.04, { b: 'head', k: 0.02, m: 'gloss' }), both((s) => ell(C.skin2, s * 0.2, 1.27, 1.08, 0.045, 0.085, 0.05, { b: 'head', k: 0.03 })),
        legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.52 : -0.55; return [cap(C.skin, [sx * 0.34, 0.88, z], [sx * 0.46, 0.46, z + (F ? -0.06 : 0.08)], 0.22, 0.16, { b: n, k: 0.1, m: 'hide' }), cap(C.skin2, [sx * 0.46, 0.46, z + (F ? -0.06 : 0.08)], [sx * 0.45, 0.14, z + 0.04], 0.155, 0.14, { b: n, k: 0.06, m: 'hide' }), range(F ? 3 : 4, (i, t) => { const x = sx * 0.45 + (t - 0.5) * 0.24, L = F ? 1.75 : 1, a = (t - 0.5) * 0.7; return tube(C.claw, [[x, 0.15, z + 0.13], [x + Math.sin(a) * 0.08, 0.15, z + 0.13 + 0.12 * L], [x + Math.sin(a) * 0.14, 0.012, z + 0.13 + 0.2 * L]], [0.052, 0.045, 0.004], { b: n, m: 'horn', sides: 7 }); }),
          range(3, (r) => range(3, (i, u) => { const a = sx * (0.95 + (u - 0.5) * 1.6), y = 0.82 - r * 0.19; const d = [Math.sin(a), 0, Math.cos(a)]; return slab([sx * (0.36 + r * 0.035) + d[0] * 0.17, y, z + d[2] * 0.17], unit([d[0] * 0.3, -1, d[2] * 0.3]), d, 0.13 - r * 0.012, 0.24, r + i * 3, n); }))]; }),
        // shingles in rows over the back, each a little proud of the next
        range(9, (r, t) => { const z = 0.82 - t * 1.72, bz = 0.5 + 0.02 * Math.sin(t * 3), n = r % 2 ? 7 : 6, ry = 0.45 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.05)), y0 = 1.02 + 0.13 * Math.sin(Math.PI * Math.min(1, t * 1.05)), jj = (i) => 1 + 0.16 * Math.sin(r * 5.1 + i * 3.7); return range(n, (i, u) => { const a = (u - 0.5) * 3.0, up = [Math.sin(a), Math.cos(a), 0.12]; return slab([Math.sin(a) * bz * (1 - 0.18 * Math.abs(t - 0.5) * 2), y0 + Math.cos(a) * ry, z], unit([Math.sin(a) * 0.3, 0.3 * Math.cos(a) + 0.3 * Math.cos(Math.PI * t), -1]), up, 0.17 * jj(i), 0.37 * jj(i), r * 2 + i * 3, 'body'); }); }),
        range(4, (r) => range(5 - (r > 2 ? 1 : 0), (i, u) => { const a = (u - 0.5) * 2.5, q = 0.3 - r * 0.045, c = lerp3([0, 1.1, 0.72], [0, 1.2, 1.2], r / 3); return slab([Math.sin(a) * q, c[1] + Math.cos(a) * q, c[2]], unit([Math.sin(a) * 0.2, 0.18, -1]), [Math.sin(a), Math.cos(a), 0.2], 0.115 - r * 0.012, 0.24, r + i * 3, r > 1 ? 'head' : 'neck'); })),
        range(11, (r, t) => { const u0 = 0.03 + t * 0.88, p = path(tp, u0), q = path(tp, Math.min(1, u0 + 0.06)), d = unit(add(q, p, -1)), w = 0.36 - u0 * 0.27, sd = unit(cross(d, [0, 1, 0])), up = cross(sd, d); return range(r % 2 ? 4 : 5, (i, u) => { const a = (u - 0.5) * 2.7, nn = unit([sd[0] * Math.sin(a) + up[0] * Math.cos(a), sd[1] * Math.sin(a) + up[1] * Math.cos(a), sd[2] * Math.sin(a) + up[2] * Math.cos(a)]); return slab(add(p, nn, w), unit(add(d, nn, 0.22)), nn, 0.135 - u0 * 0.06, 0.3 - u0 * 0.1, r + i * 3, T.names[Math.min(3, Math.floor(u0 * 4))]); }); }),
        // moss where the rain stays, a vein of ore on the brow
        range(34, (i) => { const a = i * 2.4, q = Math.sqrt(i / 34), x = Math.sin(a) * 0.26 * q, z = 0.0 + Math.cos(a) * 0.62 * q; return blade(C.moss, [x, 1.71 - x * x * 0.9 - z * z * 0.35, z - 0.1], [x * 1.2, 1.84 - x * x - z * z * 0.35, z - 0.15], 0.03, { shape: 'spike', n: [Math.sin(a), 0.1, Math.cos(a)], c2: C.moss2, b: 'body', th: 0.008, seg: 4, curl: 0.2 }); }), range(5, (i) => orb('#fff2f6', [Math.sin(i * 2.4) * 0.2, 1.75, Math.cos(i * 2.4) * 0.35 - 0.1], [0.03, 0.022, 0.03], { b: 'body', sides: 7 })),
        both((s) => tube(C.ore, [[s * 0.04, 1.4, 1.28], [s * 0.11, 1.38, 1.22], [s * 0.18, 1.31, 1.18]], [0.004, 0.016, 0.004], { b: 'head', emit: 0.9, sides: 5 })),
      ],
      decals: [eyes('head', [0, 1.2, 1.2], 0.72, 0.16, 0.05, { style: 'beast', iris: C.eye }), mouthLine('head', [0, 1.05, 1.5], -0.5, [[-0.05, 0.01], [0, -0.004], [0.05, 0.01]], 0.007, C.nose)],
    }; },
  },
  orogenon: {
    element: 'earth', stage: 1, single: true, legend: true, plan: 'quad', speed: 0.55, habitat: ['rock', 'sand', 'meadow'], awake: 'any',
    colors: { hide: '#6d5d58', hide2: '#40353a', belly: '#b59a7c', rock: '#857f86', rock2: '#5d5a68', rock3: '#a89f98', snow: '#f7fbff', grass: '#6d9c4a', grass2: '#a9c862', pine: '#2f6048', water: '#9fe2ff', horn: '#d8c49c', dark: '#231c22', wall: '#f1e2c4', roof: '#c0573f', lamp: '#ffd27a', rune: '#ffb040' },
    build: (C) => {
      const R = rnd(21), HD = [0.1, 0.5, 0.45, 0.06, 0, 0, 0, 0], tailP = [[0, 1.2, -2.1], [0, 1.02, -3.1], [0.15, 0.72, -4.1], [0.55, 0.42, -5.0], [1.15, 0.3, -5.65]], T = rope('tail', tailP.slice(0, 4), 'body', (i) => ['y', 0.05 + i * 0.02, 0.6, -i * 0.7]);
      const top = (z) => 1.98 - Math.pow((z - 0.1) / 3.1, 2) * 0.62;
      // a peak: a heart of rock, buttresses round it, snow on what stands highest
      const peak = (x, z, h, r, b = 'body') => { const y = top(z) - 0.3 - Math.abs(x) * 0.28, tip = [x + (R() - 0.5) * r * 0.5, y + h, z + (R() - 0.5) * r * 0.5]; return [
        gem(C.rock, [x, y, z], tip, r, { sides: 7, cut: 'point', tip: 0.3, rough: 0.09, m: 'stone', c2: C.rock3, b, turn: R() * 3 }),
        ringOf(5, (a, i) => { const q = [x + Math.sin(a) * r * 0.62, y, z + Math.cos(a) * r * 0.62]; return gem(i % 2 ? C.rock2 : C.rock, q, [q[0] + (tip[0] - q[0]) * 0.45, y + h * (0.48 + 0.24 * R()), q[2] + (tip[2] - q[2]) * 0.45], r * 0.52, { sides: 5, cut: 'point', tip: 0.35, rough: 0.12, m: 'stone', c2: C.rock3, b, turn: R() * 3 }); }, R() * 3),
        h > 1.15 && [gem(C.snow, lerp3([x, y, z], tip, 0.66), add(tip, [0, 0.03, 0]), r * 0.52, { sides: 7, cut: 'point', tip: 0.2, rough: 0.12, b, turn: 0.4 }), ringOf(5, (a) => blade(C.snow, add(lerp3([x, y, z], tip, 0.76), [Math.sin(a) * r * 0.32, 0, Math.cos(a) * r * 0.32]), add(lerp3([x, y, z], tip, 0.47), [Math.sin(a) * r * 0.66, 0, Math.cos(a) * r * 0.66]), r * 0.14, { shape: 'spike', n: [Math.sin(a), 0.4, Math.cos(a)], b, th: 0.02, seg: 5 }), 0.5)]]; };
      const pine = (x, y, z, s) => [0, 1, 2].map((k) => lathe(C.pine, [x, y + k * 0.09 * s, z], [x, y + (0.17 + k * 0.09) * s, z], [[0.001, 0], [(0.1 - k * 0.025) * s, 0.02], [0.001, 1]], { b: 'body', sides: 6, sharp: 1, c2: '#6fae72' }));
      const house = (x, y, z, s, a) => { const q = (dx, dy, dz) => [x + (dx * Math.cos(a) + dz * Math.sin(a)) * s, y + dy * s, z + (-dx * Math.sin(a) + dz * Math.cos(a)) * s], up = [Math.sin(a), 0, Math.cos(a)]; return [gem(C.wall, q(0, -0.05, 0), q(0, 0.12, 0), 0.115 * s, { sides: 4, turn: 0.5, cut: 'point', tip: 0.98, rough: 0, up, b: 'body' }), gem(C.roof, q(0, 0.1, 0), q(0, 0.24, 0), 0.16 * s, { sides: 4, turn: 0.5, cut: 'point', tip: 0.14, rough: 0, up, b: 'body' }), orb(C.lamp, q(0, 0.05, 0.085), [0.022 * s, 0.028 * s, 0.022 * s], { b: 'body', emit: 1.3, sides: 6 })]; };
      const lg = [['FL', -1, 1.35], ['FR', 1, 1.35], ['ML', -1, -0.15], ['MR', 1, -0.15], ['BL', -1, -1.7], ['BR', 1, -1.7]];
      return {
        bones: quadRig(0.75, 1.05, 1.35, -1.7, [0, 1.3, 0], { legML: { p: [-0.75, 1.05, -0.15], parent: 'body', mo: ['x', 0, 1, 0, 0] }, legMR: { p: [0.75, 1.05, -0.15], parent: 'body', mo: ['x', 0, 1, 0, 0] }, neck: { p: [0, 1.4, 1.95], parent: 'body' }, head: { p: [0, 1.35, 2.75], parent: 'neck' }, jaw: { p: [0, 1.15, 2.95], parent: 'head', mo: ['x', 0.03, 0.8] }, ...T.bones, bird: { p: [0, 3.9, 0.1], parent: 'body', mo: ['spinY', 0.35] } }), mat: HD, step: 0.078,
        prims: [
          // an old land that got up one day: a beast as long as a ridge, with a mountain range for a back
          ell(C.hide, 0, 1.22, 0.9, 0.98, 0.72, 1.25, { b: 'body', m: HD, c2: C.hide2, gd: [0, 1, 0], gr: [0.4, 1.2] }), ell(C.hide, 0, 1.25, -0.4, 1.06, 0.74, 1.5, { b: 'body', k: 0.4, m: HD, c2: C.hide2, gd: [0, 1, 0], gr: [0.4, 1.2] }), ell(C.hide, 0, 1.2, -1.6, 0.9, 0.66, 1.0, { b: 'body', k: 0.4, m: HD }), ell(C.belly, 0, 0.62, 0.3, 0.8, 0.26, 2.4, { paint: 1, soft: 0.15 }),
          chain(C.hide, tailP, 0.62, 0.12, (i) => ({ b: T.names[Math.min(i, 3)], k: 0.25, m: HD })), cap(C.hide, [0, 1.35, 1.6], [0, 1.36, 2.65], 0.72, 0.5, { b: 'neck', k: 0.3, m: HD }),
          // the head: broad, flat, patient; a brow like a cliff, a jaw like a drawbridge
          ell(C.hide, 0, 1.45, 2.9, 0.56, 0.38, 0.55, { b: 'head', k: 0.15, m: HD }), ell(C.hide, 0, 1.34, 3.5, 0.4, 0.21, 0.62, { b: 'head', k: 0.18, m: HD }), ell(C.hide, 0, 1.36, 4.02, 0.32, 0.18, 0.2, { b: 'head', k: 0.12, m: HD }), ell(C.belly, 0, 1.06, 3.4, 0.38, 0.13, 0.72, { b: 'jaw', k: 0.04, m: HD }),
          both((s) => [ell(C.hide2, s * 0.36, 1.72, 3.12, 0.17, 0.11, 0.26, { b: 'head', k: 0.06, m: HD }), ell(C.hide, s * 0.17, 1.5, 4.1, 0.09, 0.075, 0.1, { b: 'head', k: 0.05, m: HD }), ell(C.dark, s * 0.18, 1.52, 4.19, 0.04, 0.035, 0.04, { paint: 1, soft: 0.02 }),
            range(6, (i, t) => tube(C.horn, [[s * (0.41 - t * 0.12), 1.2, 3.1 + t * 0.95], [s * (0.44 - t * 0.12), 1.1, 3.12 + t * 0.95], [s * (0.42 - t * 0.12), 0.97 + 0.03 * (i % 2), 3.13 + t * 0.95]], [0.055, 0.04, 0.002], { b: 'head', m: 'horn', sides: 6 })),
            // tusks like the stumps of old pillars; the left one broke off in a landslide
            tube(C.horn, s > 0 ? [[0.4, 1.0, 3.75], [0.6, 1.12, 3.95], [0.66, 1.5, 4.02], [0.6, 1.82, 3.94]] : [[-0.4, 1.0, 3.75], [-0.58, 1.1, 3.93], [-0.64, 1.3, 4.0]], s > 0 ? [0.13, 0.12, 0.08, 0.004] : [0.13, 0.12, 0.1], { b: 'jaw', m: 'horn', ridge: 0.1, ridges: 7, seg: 20 }),
            gem(C.rock, [s * 0.3, 1.66, 2.86], [s * 0.72, 2.1, 2.42], 0.17, { sides: 5, tip: 0.5, rough: 0.1, m: 'stone', c2: C.rock3, b: 'head' }), gem(C.rock2, [s * 0.42, 1.45, 2.74], [s * 0.92, 1.62, 2.32], 0.14, { sides: 5, tip: 0.5, rough: 0.1, m: 'stone', b: 'head' }), gem(C.rock2, [s * 0.12, 1.72, 2.8], [s * 0.2, 2.12, 2.55], 0.12, { sides: 5, tip: 0.5, rough: 0.1, m: 'stone', c2: C.rock3, b: 'head' })]),
          // six legs like towers
          lg.map(([n, s, z]) => [cap(C.hide, [s * 0.68, 1.08, z], [s * 0.98, 0.62, z + 0.04], 0.42, 0.33, { b: 'leg' + n, k: 0.2, m: HD }), cap(C.hide, [s * 0.98, 0.62, z + 0.04], [s * 1.0, 0.2, z + 0.08], 0.31, 0.3, { b: 'leg' + n, k: 0.1, m: HD, c2: C.hide2 }), ell(C.hide2, s * 1.02, 0.12, z + 0.16, 0.38, 0.14, 0.42, { b: 'leg' + n, k: 0.08, m: HD }), range(4, (i, t) => { const a = (t - 0.5) * 1.7 + s * 0.12, x = s * 1.02 + Math.sin(a) * 0.36, zz = z + 0.16 + Math.cos(a) * 0.4; return tube(C.horn, [[x, 0.16, zz], [x + Math.sin(a) * 0.12, 0.13, zz + Math.cos(a) * 0.12], [x + Math.sin(a) * 0.2, 0.01, zz + Math.cos(a) * 0.2]], [0.075, 0.06, 0.002], { b: 'leg' + n, m: 'horn', sides: 7 }); }),
            gem(C.rock, [s * 0.82, 1.12, z], [s * 1.26, 1.42, z - 0.1], 0.22, { sides: 5, tip: 0.45, rough: 0.12, m: 'stone', c2: C.rock3, b: 'leg' + n }), gem(C.rock2, [s * 1.05, 0.72, z + 0.06], [s * 1.36, 0.86, z], 0.15, { sides: 5, tip: 0.45, rough: 0.12, m: 'stone', b: 'leg' + n })]),
          // meadows on its flanks
          ell(C.grass, 0, 1.88, 0.1, 0.92, 0.36, 2.5, { paint: 1, soft: 0.06, rough: 0.12, m: 'fur', c2: C.grass2 }), both((s) => ell(C.grass, s * 0.72, 1.68, 0.5, 0.45, 0.3, 1.0, { paint: 1, soft: 0.06, rough: 0.12, m: 'fur', c2: C.grass2 })),
          // the range
          peak(0.05, -0.3, 2.4, 0.62), peak(-0.1, 0.8, 1.75, 0.48), peak(0.16, -1.35, 1.9, 0.54), peak(0.0, -2.25, 1.35, 0.42), peak(-0.3, -1.85, 0.95, 0.3), peak(0.36, -1.9, 0.8, 0.28), peak(0.3, 0.25, 1.35, 0.38), peak(-0.42, -0.72, 1.25, 0.4), peak(0.1, 1.45, 1.0, 0.36), peak(0.5, -0.55, 0.9, 0.3),
          range(7, (i, t) => { const q = path(tailP, 0.04 + t * 0.8), h = 0.62 * (1 - t * 0.7), r = 0.5 * (1 - t * 0.75); return [gem(i % 2 ? C.rock : C.rock2, [q[0], q[1] + r * 0.8, q[2]], [q[0], q[1] + r + h, q[2] - h * 0.5], 0.24 * (1 - t * 0.6), { sides: 5, tip: 0.35, rough: 0.12, m: 'stone', c2: C.rock3, b: T.names[Math.min(3, Math.floor(t * 0.8 * 4))] }), both((s) => gem(C.rock2, [q[0] + s * r * 0.7, q[1] + r * 0.4, q[2]], [q[0] + s * r * 1.35, q[1] + r * 0.8, q[2] - h * 0.4], 0.14 * (1 - t * 0.6), { sides: 5, tip: 0.35, rough: 0.12, m: 'stone', b: T.names[Math.min(3, Math.floor(t * 0.8 * 4))] }))]; }),
          // a waterfall from the snow, down the right flank into its own spray
          web(C.water, [-0.09, 0, 0.1].map((d) => [[0.3, 3.1, 0.02 + d * 0.5], [0.55, 2.72, 0.06 + d], [0.7, 2.2, 0.1 + d * 1.1], [0.97, 1.95, 0.12 + d * 1.5], [1.2, 1.3, 0.14 + d * 1.8], [1.24, 0.55, 0.14 + d * 2.2]]), { b: 'body', c2: C.snow, emit: 0.12, emit2: 0.22, m: 'wet', sag: 0, round: 1, th: 0.03, seg: 20 }), range(9, (i) => orb(C.snow, [1.22 + 0.12 * Math.sin(i * 2.4), 0.5 + 0.1 * Math.cos(i * 1.7), 0.14 + 0.24 * Math.cos(i * 2.4)], 0.07 + 0.04 * R(), { b: 'body', m: 'cloud', emit: 0.25, sides: 7 })),
          // pines, and a village that has not noticed yet
          range(15, (i) => { const s = i % 2 ? 1 : -1, z = 1.75 - i * 0.24, x = s * (0.62 + 0.14 * R()); return (s > 0 && Math.abs(z - 0.14) < 0.35) || (s < 0 && z > 0.0 && z < 1.35) ? null : pine(x, top(z) - 0.32, z, 1.3 + R() * 0.7); }),
          [[-0.72, 0.95, 1.5, -1.3], [-0.62, 0.62, 1.7, -1.5], [-0.78, 0.36, 1.4, -1.8], [-0.58, 1.24, 1.3, -1.0], [-0.92, 0.7, 1.2, -1.6]].map(([x, z, s, a]) => house(x, top(z) - 0.2 - (Math.abs(x) - 0.55) * 0.55, z, s, a)), tube(C.wall, [[-0.86, 1.66, 1.35], [-0.9, 1.68, 1.0], [-0.86, 1.7, 0.7], [-0.94, 1.66, 0.4], [-0.84, 1.72, 0.1]], 0.02, { b: 'body', sides: 5 }),
          // slabs of cliff along the flanks
          both((s) => range(13, (i, t) => { const z = 1.95 - t * 4.3, y = 1.5 - 0.16 * (i % 3), x = 0.93 + 0.1 * Math.sin(t * 3); return gem([C.rock, C.rock2, C.rock3][i % 3], [s * (x - 0.16), y, z], [s * (x + 0.17), y - 0.12, z - 0.16], 0.17 + 0.05 * (i % 2), { sides: 5, cut: 'point', tip: 0.62, rough: 0.16, m: 'stone', c2: C.rock3, b: 'body', turn: i }); })),
          // strata that glow a little where the land is young
          both((s) => range(5, (i) => tube(C.rune, [[s * 1.02, 1.05 + 0.1 * Math.sin(i), 1.6 - i * 0.75], [s * 1.08, 0.98 + 0.1 * Math.cos(i * 2), 1.4 - i * 0.75], [s * 1.07, 1.1, 1.2 - i * 0.75]], [0.004, 0.018, 0.004], { b: 'body', emit: 1.1, sides: 5 }))),
          // clouds round the summit, and birds
          range(4, (i) => { const a = i * 1.7, r = 0.72 + 0.14 * (i % 2); return range(5, (k, t) => { const u = a + (t - 0.5) * 0.85, q = Math.sin(Math.PI * (0.15 + t * 0.7)); return orb(C.snow, [Math.sin(u) * r, 3.12 + i * 0.13 + 0.05 * q, -0.2 + Math.cos(u) * r], [0.12 * q + 0.03, 0.1 * q + 0.02, 0.12 * q + 0.03], { b: 'bird', m: 'cloud', sides: 8, emit: 0.1 }); }); }), range(3, (i) => { const a = i * 0.5, p = [Math.sin(a) * 1.05, 3.95 + i * 0.1, -0.2 + Math.cos(a) * 1.05]; return both((s) => blade(C.dark, p, add(p, [s * 0.13, 0.06, -0.03]), 0.025, { shape: 'leaf', n: [0, 1, 0], b: 'bird', th: 0.004, seg: 4 })); }),
        ],
        decals: [eyes('head', [0, 1.5, 3.05], 0.92, 0.18, 0.062, { style: 'glow', iris: C.rune, emit: 1.2 })],
      };
    },
  },
};
