/* Project Wonder — creatures/forms/dusk.js : the creatures of dusk */
import { L, eyes, cheeks, nose, smile, mouthLine, wMouth, fang, legs4, chain, add, lerp3, unit, range, ringOf, mir, path, rnd, quadRig, bipedRig, rope, paw, trunk, beastLeg, talon, ruff, tufts, halo, starGem, ell, cap, box, shard, both, tube, blade, web, gem, lathe, orb } from '../parts.js';

const PROF = (u) => (u < 0.2 ? 0.55 + u * 2.2 : 1) * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.max(0, (u - 0.7) / 0.3), 2.4)));
export const FORMS = {
  cawlet: {
    element: 'dusk', stage: 1, next: 'duskrook', plan: 'biped', speed: 1.7, habitat: ['forest', 'meadow', 'path'], awake: 'night',
    colors: { down: '#4a3f78', down2: '#2f2756', cape: '#241c4a', cape2: '#8a5ce0', beak: '#eeb65a', beak2: '#b5742a', star: '#fff2b8', gold: '#f2bd4e', belly: '#7d6fb0' },
    build: (C) => ({
      bones: bipedRig(0.09, 0.2, [0, 0.38, 0], [0.24, 0.42, 0.04], { head: { p: [0, 0.6, 0.04], parent: 'body' }, tuft: { p: [0, 0.94, 0], parent: 'head' }, cape: { p: [0, 0.52, -0.1], parent: 'body', mo: ['x', 0.05, 1.7, 0, 0.25] } }), mat: 'fur',
      prims: [
        // a raven chick playing king: the cape is a grown-up's feathers, much too long, and it keeps stepping on the hem
        ell(C.down, 0, 0.35, 0, 0.21, 0.23, 0.2, { b: 'body', c2: C.down2, gd: [0, 0, -1], gr: [0.4, 1] }), ell(C.belly, 0, 0.31, 0.13, 0.14, 0.15, 0.09, { paint: 1, soft: 0.03, rough: 0.02 }),
        ell(C.down, 0, 0.69, 0.04, 0.26, 0.24, 0.235, { b: 'head', k: 0.07 }), ell(C.down2, 0, 0.84, -0.06, 0.24, 0.14, 0.22, { paint: 1, soft: 0.05, rough: 0.02 }),
        tube(C.beak, [[0, 0.67, 0.2], [0, 0.665, 0.34], [0, 0.6, 0.43]], [0.085, 0.062, 0.006], { b: 'head', m: 'gloss', c2: C.beak2 }), tube(C.beak2, [[0, 0.61, 0.23], [0, 0.59, 0.32]], [0.046, 0.01], { b: 'head', m: 'gloss', flat: 0.7 }),
        [[-0.06, 0.13, 0], [0.0, 0.18, -0.03], [0.07, 0.12, -0.02]].map(([x, h, z]) => blade(C.down2, [x * 0.4, 0.9, 0.02], [x * 1.5, 0.92 + h, z], 0.032, { shape: 'tuft', b: 'tuft', c2: C.cape2, curl: 0.2, th: 0.012, m: 'fur' })),
        // little wings, held out to keep its balance
        both((s) => range(4, (i, t) => blade(i % 2 ? C.down2 : C.down, [s * 0.17, 0.45 - t * 0.04, 0.03], [s * (0.34 + t * 0.03), 0.33 - t * 0.09, 0.09 - t * 0.07], 0.05, { shape: 'feather', n: [s * 0.5, 0.5, 0.8], b: 'arm' + L(s), c2: C.cape2, g: [0.6, 1.1], th: 0.015 }))),
        ruff([C.cape, C.down2], [0, 0.5, 0.01], [0, 1, 0.15], { n: 14, r0: 0.17, len: 0.13, w: 0.055, lay: 0.62, shape: 'feather', b: 'body', c2: C.cape2, g: [0.6, 1.1] }),
        // the cape, dragging along the ground behind it
        range(9, (i, t) => { const a = Math.PI + (t - 0.5) * 2.5, p = [Math.sin(a) * 0.19, 0.5, Math.cos(a) * 0.17], m = Math.abs(t - 0.5) * 2, e = [Math.sin(a) * 0.4, 0.015 + m * 0.05, Math.cos(a) * (0.62 - m * 0.12)]; return [web(C.cape, [-1, -0.33, 0.33, 1].map((k) => range(5, (j, u) => { const q = [p[0] + (e[0] - p[0]) * Math.pow(u, 1.25), 0.5 - 0.47 * Math.sin(Math.min(1, u * 1.35) * Math.PI / 2) + m * 0.05 * u, p[2] + (e[2] - p[2]) * Math.pow(u, 1.6)], w = 0.075 * PROF(u); return [q[0] + Math.cos(a) * k * w, q[1] + 0.012 * (1 - k * k), q[2] - Math.sin(a) * k * w]; })), { b: 'cape', c2: C.cape2, g: [0.55, 1], m: 'star', sag: 0, round: 1, th: 0.012 })]; }),
        starGem(C.star, [0, 0.475, 0.2], 0.05, 'body', { f: [0, 0.2, 1], emit: 0.9 }),
        both((s) => [cap(C.beak2, [s * 0.09, 0.2, 0.0], [s * 0.095, 0.05, 0.02], 0.032, 0.026, { b: 'leg' + L(s) }), talon(C.beak2, [s * 0.095, 0.045, 0.02], 0.085, 'leg' + L(s))]),
      ],
      decals: [eyes('head', [0, 0.69, 0.04], 0.55, 0.02, 0.066, { style: 'jewel', iris: '#6f4bd0', iris2: '#ffd9a0', wide: 0.84 }), cheeks('head', [0, 0.66, 0.05], 0.95, -0.14, [0.036, 0.022, 0.01], '#b05fb0')],
    }),
  },
  duskrook: {
    element: 'dusk', stage: 2, next: 'noctregent', evo: { by: 'grow' }, plan: 'biped', speed: 3, habitat: ['forest', 'rock', 'path'], awake: 'night',
    colors: { body: '#352b62', body2: '#1c163c', cape: '#241c4a', cape2: '#8a5ce0', beak: '#e0a94c', beak2: '#7a4d1c', star: '#fff2b8', gold: '#f2bd4e', glow: '#cdb6ff', scarf: '#b9345e', scarf2: '#6b1740' },
    build: (C) => ({
      bones: bipedRig(0.11, 0.52, [0, 0.76, 0], [0.2, 1.02, 0], { head: { p: [0, 1.2, 0.06], parent: 'body' }, cape: { p: [-0.18, 1.06, -0.04], parent: 'body', mo: ['x', 0.05, 1.4, 0, 0.3] }, scarf: { p: [0.05, 1.12, -0.12], parent: 'body', mo: [['y', 0.2, 1.9], ['x', 0.1, 2.3, 1, 0.3]] }, tail: { p: [0, 0.66, -0.16], parent: 'body' }, crest: { p: [0, 1.36, 0], parent: 'head', mo: ['x', 0.05, 1.8] } }), mat: 'fur',
      prims: [
        // a knight-errant: long legs, one wing thrown over the shoulder as a cloak, the other holds a feather like a rapier
        ell(C.body, 0, 0.8, 0.0, 0.17, 0.26, 0.165, { b: 'body', rot: [0.1, 0, 0] }), ell(C.body, 0, 0.94, 0.05, 0.18, 0.16, 0.165, { b: 'body', k: 0.1 }), cap(C.body, [0, 1.02, 0.03], [0, 1.2, 0.06], 0.1, 0.09, { b: 'body', k: 0.08 }),
        ell(C.body, 0, 1.27, 0.07, 0.135, 0.13, 0.15, { b: 'head', k: 0.06 }), ell(C.body2, 0, 1.36, -0.0, 0.13, 0.1, 0.16, { paint: 1, soft: 0.05, rough: 0.015 }),
        tube(C.beak, [[0, 1.265, 0.19], [0, 1.255, 0.33], [0, 1.21, 0.43]], [0.06, 0.042, 0.004], { b: 'head', m: 'gloss', c2: C.beak2 }), tube(C.beak2, [[0, 1.225, 0.18], [0, 1.2, 0.33]], [0.036, 0.006], { b: 'head', m: 'gloss', flat: 0.7 }),
        // the crest: one long feather, like the plume on a hat
        blade(C.body2, [0, 1.38, 0.08], [0.03, 1.62, -0.38], 0.075, { shape: 'feather', n: [0.3, 1, 0.5], c2: C.cape2, g: [0.4, 1], b: 'crest', bow: 0.26, th: 0.014, vein: C.gold }), both((s) => blade(C.body2, [s * 0.08, 1.35, 0.1], [s * 0.2, 1.45, -0.2], 0.036, { shape: 'feather', n: [s, 0.7, 0.4], c2: C.cape2, b: 'crest', bow: 0.1, th: 0.01 })),
        // the scarf
        ruff([C.scarf], [0, 1.1, 0.04], [0, 1, 0.2], { n: 14, r0: 0.1, len: 0.11, w: 0.06, lay: 0.2, shape: 'petal', b: 'body', c2: C.scarf2, th: 0.02 }), [[0.05, 0.12, 0], [-0.03, 0.0, 0.5]].map(([x, dy, q]) => web(C.scarf, [-1, 0, 1].map((k) => range(6, (i, t) => [x + 0.07 * Math.sin(t * 5 + q) + t * 0.12, 1.1 + k * 0.045 * (1 + t * 0.6) + dy * t - 0.1 * t * t, -0.1 - t * 0.48])), { b: 'scarf', c2: C.scarf2, sag: 0, round: 1, th: 0.012 })),
        // the wing cloak over the left side, down to the knee
        range(9, (i, t) => { const a = 0.15 + t * 2.75, p = [-Math.sin(a) * 0.17, 1.06, Math.cos(a) * 0.16], e = [-Math.sin(a) * 0.36 - 0.03, 0.34 - 0.08 * Math.sin(t * 3), Math.cos(a) * 0.32 - 0.05]; return blade(C.cape, p, e, 0.088, { shape: 'feather', n: [-Math.sin(a), 0.15, Math.cos(a)], c2: C.cape2, g: [0.5, 1], bow: 0.1, b: 'cape', m: 'star', th: 0.012, rim: C.gold, rimU: 0.965 }); }),
        range(8, (i, t) => { const a = 0.1 + t * 2.8, p = [-Math.sin(a) * 0.165, 1.1, Math.cos(a) * 0.16], e = [-Math.sin(a) * 0.32, 0.76, Math.cos(a) * 0.28 - 0.02]; return blade(C.body2, p, e, 0.078, { shape: 'feather', n: [-Math.sin(a), 0.25, Math.cos(a)], c2: C.cape, bow: 0.13, b: 'cape', th: 0.012 }); }),
        orb(C.gold, [-0.13, 1.09, 0.13], 0.034, { b: 'cape', m: 'gloss' }), starGem(C.star, [-0.135, 1.09, 0.165], 0.036, 'cape', { emit: 0.8 }),
        // the sword arm, and its rapier: a quill of dusk with a guard of gold
        tube(C.body, [[0.15, 1.02, 0.02], [0.28, 0.88, 0.02], [0.33, 0.8, 0.18]], [0.06, 0.05, 0.036], { b: 'armR', m: 'fur' }), range(4, (i, t) => blade(C.body2, lerp3([0.2, 0.98, 0], [0.33, 0.82, 0.12], t), add(lerp3([0.2, 0.98, 0], [0.33, 0.82, 0.12], t), [0.06, -0.24 + t * 0.06, -0.1]), 0.05, { shape: 'feather', n: [1, 0.1, 0.2], c2: C.cape2, g: [0.5, 1.1], b: 'armR', th: 0.01 })), range(3, (i) => tube(C.body2, [[0.33, 0.8, 0.17], [0.35, 0.785 - i * 0.02, 0.23], [0.325, 0.77 - i * 0.02, 0.235]], [0.022, 0.018, 0.012], { b: 'armR' })),
        tube(C.gold, [[0.335, 0.77, 0.13], [0.335, 0.79, 0.25]], 0.014, { b: 'armR', m: 'gloss' }), halo(C.gold, [0.335, 0.795, 0.27], 0.05, 0.011, 'armR', { f: [0, 0.3, 1], emit: 0, m: 'gloss' }), blade(C.glow, [0.335, 0.795, 0.27], [0.36, 1.02, 1.0], 0.034, { shape: 'sword', n: [1, 0, 0], c2: C.star, vein: C.gold, b: 'armR', emit: 0.25, emit2: 0.55, th: 0.01, seg: 16 }),
        range(5, (i, t) => blade(C.body2, [0, 0.68, -0.13], [(t - 0.5) * 0.3, 0.4, -0.5], 0.055, { shape: 'feather', n: [0, 1, -0.4], c2: C.cape2, g: [0.5, 1.1], b: 'tail', th: 0.01 })),
        both((s) => [cap(C.body, [s * 0.09, 0.66, 0], [s * 0.11, 0.44, 0.03], 0.09, 0.05, { b: 'leg' + L(s), k: 0.06 }), tufts(C.body2, [[[s * 0.11, 0.5, -0.02], [s * 0.03, -0.12, -0.06]]], 0.04, 'leg' + L(s)), tube(C.beak2, [[s * 0.11, 0.46, 0.03], [s * 0.115, 0.26, -0.03], [s * 0.115, 0.08, 0.02]], [0.034, 0.025, 0.027], { b: 'leg' + L(s), m: 'scale' }), talon(C.beak2, [s * 0.115, 0.07, 0.02], 0.125, 'leg' + L(s))]),
      ],
      decals: [eyes('head', [0, 1.285, 0.07], 0.66, 0.08, 0.04, { style: 'beast', iris: '#c79bff', white: '#fff3d0', lid: 0.34, tilt: 0.34, lidC: C.body2 })],
    }),
  },
  omenkit: {
    element: 'dusk', stage: 1, next: ['fortunyx', 'hexlynx'], plan: 'quad', speed: 2, habitat: ['path', 'meadow', 'grass', 'plot'], awake: 'night',
    colors: { fur: '#2f2942', fur2: '#1b1729', cream: '#4a4168', gold: '#f3c04a', gold2: '#b9791f', red: '#d43c52', inner: '#d886a8', nose: '#e58aa6', dark: '#130f1e' },
    build: (C) => ({
      bones: quadRig(0.1, 0.2, 0.12, -0.14, [0, 0.28, 0], { head: { p: [0, 0.44, 0.14], parent: 'body' }, earL: { p: [-0.14, 0.7, 0.12], parent: 'head' }, earR: { p: [0.14, 0.7, 0.12], parent: 'head' }, coin: { p: [0, 0.35, 0.24], parent: 'body', mo: ['z', 0.12, 2.2] }, tail: { p: [0, 0.32, -0.22], parent: 'body' }, tail2: { p: [0, 0.54, -0.34], parent: 'tail', mo: ['z', 0.15, 1.6] } }), mat: 'fur',
      prims: [
        // a black kitten with a coin for a collar: heads or tails, nobody knows yet which kind of luck it brings
        ell(C.fur, 0, 0.28, -0.02, 0.15, 0.14, 0.205, { b: 'body', c2: C.fur2, gr: [0.4, 1.1] }),
        legs4((n, sx, sz) => [cap(C.fur, [sx * 0.095, 0.24, sz * 0.13], [sx * 0.1, 0.06, sz * 0.14], 0.055, 0.043, { b: n, k: 0.04 }), paw(sx * sz > 0 ? C.gold : C.fur2, [sx * 0.1, 0, sz * 0.14], 0.054, n)]),
        ell(C.fur, 0, 0.51, 0.14, 0.235, 0.195, 0.2, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.13, 0.46, 0.18, 0.115, 0.095, 0.12, { b: 'head', k: 0.06 })), ell(C.cream, 0, 0.445, 0.315, 0.07, 0.042, 0.04, { b: 'head', k: 0.03 }),
        both((s) => [blade(C.fur, [s * 0.13, 0.63, 0.12], [s * 0.225, 0.88, 0.09], 0.105, { shape: (t) => Math.pow(1 - t, 0.75), n: [s * 0.25, 0, 1], cup: 0.35, b: 'ear' + L(s), th: 0.028, m: 'fur' }), blade(C.inner, [s * 0.14, 0.655, 0.145], [s * 0.21, 0.82, 0.12], 0.06, { shape: (t) => Math.pow(1 - t, 0.8), n: [s * 0.25, 0, 1], cup: 0.3, b: 'ear' + L(s), th: 0.012 })]),
        // one half of its brow is gold
        starGem(C.gold, [0, 0.655, 0.3], 0.036, 'head', { f: [0, 0.55, 1], n: 4, emit: 0.35 }),
        both((s) => [-1, 1].map((k) => tube(C.cream, [[s * 0.07, 0.445 + k * 0.012, 0.33], [s * 0.2, 0.45 + k * 0.03, 0.31], [s * 0.3, 0.44 + k * 0.055, 0.25]], [0.007, 0.006, 0.002], { b: 'head', sides: 5 }))),
        // the coin on a red ribbon
        halo(C.red, [0, 0.375, 0.07], 0.14, 0.024, 'body', { f: [0, 0.75, 0.62], emit: 0, m: 'skin' }), both((s) => blade(C.red, [0, 0.385, -0.06], [s * 0.15, 0.45, -0.12], 0.05, { shape: 'heart', n: [0, 1, 0.5], b: 'body', th: 0.018 })),
        lathe(C.gold, [0, 0.3, 0.215], [0, 0.295, 0.245], [[0.001, 0], [0.07, 0.05], [0.075, 0.3], [0.075, 0.7], [0.07, 0.95], [0.056, 0.96], [0.054, 0.7], [0.001, 0.7]], { b: 'coin', m: 'gloss', sharp: 1, sides: 22, c2: C.gold2, g: [0.7, 1.4] }), gem(C.gold2, [0, 0.297, 0.232], [0, 0.297, 0.252], 0.026, { sides: 4, cut: 'brill', b: 'coin', m: 'gloss' }),
        tube(C.fur, [[0, 0.32, -0.2], [0, 0.4, -0.34], [0, 0.58, -0.38], [0.04, 0.72, -0.32], [0.11, 0.74, -0.27]], [0.042, 0.04, 0.038, 0.04, 0.03], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'fur', seg: 24 }), orb(C.gold, [0.115, 0.74, -0.265], [0.042, 0.038, 0.04], { b: 'tail2', m: 'fur' }),
      ],
      decals: [{ kind: 'eye', b: 'head', at: [0, 0.5, 0.14], dir: [-0.46, 0.0, 1], side: -1, size: 0.066, style: 'jewel', iris: '#d99a1e', iris2: '#fff0a0', wide: 0.84 }, { kind: 'eye', b: 'head', at: [0, 0.5, 0.14], dir: [0.46, 0.0, 1], side: 1, size: 0.066, style: 'jewel', iris: '#7a42d6', iris2: '#f2a8ff', wide: 0.84 }, nose('head', [0, 0.455, 0.3], 0.25, [0.017, 0.012, 0.01], C.nose), wMouth('head', [0, 0.45, 0.3], -0.45, 0.022, 0.006), fang('head', [0, 0.45, 0.3], -0.45, 0.016, -0.012, 0.011)],
    }),
  },
  fortunyx: {
    element: 'dusk', stage: 2, evo: { by: 'joy' }, plan: 'quad', speed: 2.6, habitat: ['path', 'meadow'], awake: 'any',
    colors: { fur: '#262036', fur2: '#14101f', gold: '#f7c64f', gold2: '#c07f1d', cream: '#fff0c4', red: '#d8344e', red2: '#8e1836', inner: '#ffb7c4', jade: '#5cd3a4', dark: '#130f1e' },
    build: (C) => {
      const cz = -0.32, coin = (R, r, z, b) => lathe(C.gold, [0, r, z], [0, r, z + 0.07], [[0.001, 0], [R * 0.94, 0.02], [R, 0.25], [R, 0.75], [R * 0.94, 0.98], [R * 0.84, 0.98], [R * 0.82, 0.72], [0.001, 0.72]], { b, m: 'gloss', sharp: 1, sides: 40, c2: C.gold2, g: [0.75, 1.5] });
      return {
        bones: quadRig(0.14, 0.62, 0.26, -0.3, [0, 0.8, 0], { head: { p: [0, 1.22, 0.34], parent: 'body' }, earL: { p: [-0.12, 1.46, 0.3], parent: 'head' }, earR: { p: [0.12, 1.46, 0.3], parent: 'head' }, coin: { p: [0, 1.26, cz], parent: 'body', mo: [['spin', 0.12], ['py', 0.025, 1.4]] }, armR: { p: [0.14, 0.92, 0.28], parent: 'body', mo: ['x', 0.18, 2.6] }, tail: { p: [0, 0.6, -0.42], parent: 'body' }, tailR: { p: [0, 0.6, -0.42], parent: 'body' }, bell: { p: [0, 0.98, 0.42], parent: 'body' } }), mat: 'fur',
        prims: [
          // good luck, sitting up: it beckons with one golden paw, and a coin as big as the moon stands behind it
          ell(C.fur, 0, 0.42, -0.12, 0.27, 0.36, 0.31, { b: 'body', c2: C.fur2, gr: [0.4, 1.1] }), cap(C.fur, [0, 0.55, 0.02], [0, 1.04, 0.24], 0.24, 0.15, { b: 'body', k: 0.12 }), ell(C.cream, 0, 0.8, 0.3, 0.12, 0.2, 0.1, { paint: 1, soft: 0.02, rough: 0.025 }),
          // seated legs
          both((s) => [ell(C.fur, s * 0.2, 0.25, 0.02, 0.15, 0.22, 0.22, { b: 'body', k: 0.06 }), paw(C.gold, [s * 0.2, 0, 0.2], 0.09, 'body', { toes: 3 })]),
          cap(C.fur, [-0.12, 0.84, 0.24], [-0.12, 0.46, 0.34], 0.085, 0.055, { b: 'legFL', k: 0.06 }), cap(C.fur, [-0.12, 0.46, 0.34], [-0.12, 0.1, 0.34], 0.055, 0.05, { b: 'legFL', k: 0.03 }), paw(C.gold, [-0.12, 0, 0.34], 0.075, 'legFL'),
          // the beckoning paw
          cap(C.fur, [0.13, 0.9, 0.24], [0.28, 0.86, 0.42], 0.08, 0.055, { b: 'armR', k: 0.05 }), cap(C.fur, [0.28, 0.86, 0.42], [0.3, 1.18, 0.5], 0.053, 0.05, { b: 'armR', k: 0.03 }), ell(C.gold, 0.3, 1.24, 0.52, 0.066, 0.07, 0.066, { b: 'armR', k: 0.02 }), [-1, 0, 1].map((k) => ell(C.gold, 0.3 + k * 0.036, 1.275 - Math.abs(k) * 0.01, 0.575, 0.028, 0.034, 0.03, { b: 'armR', k: 0.012 })), ell(C.inner, 0.3, 1.215, 0.578, 0.026, 0.02, 0.012, { b: 'armR', k: 0.004 }), halo(C.gold, [0.293, 1.09, 0.475], 0.066, 0.015, 'armR', { f: [0.05, 1, 0.25], emit: 0, m: 'gloss' }),
          ell(C.fur, 0, 1.29, 0.36, 0.2, 0.17, 0.18, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.09, 1.23, 0.42, 0.09, 0.075, 0.1, { b: 'head', k: 0.05 })), ell(C.cream, 0, 1.215, 0.505, 0.062, 0.042, 0.045, { b: 'head', k: 0.03 }),
          both((s) => [blade(C.fur, [s * 0.11, 1.4, 0.32], [s * 0.2, 1.66, 0.28], 0.095, { shape: (t) => Math.pow(1 - t, 0.8), n: [s * 0.3, 0, 1], cup: 0.35, b: 'ear' + L(s), th: 0.026, m: 'fur', c2: C.gold, g: [0.72, 0.8] }), blade(C.inner, [s * 0.118, 1.42, 0.345], [s * 0.18, 1.57, 0.32], 0.052, { shape: (t) => Math.pow(1 - t, 0.8), n: [s * 0.3, 0, 1], cup: 0.3, b: 'ear' + L(s), th: 0.01 }), tufts(C.fur, [[[s * 0.15, 1.24, 0.36], [s * 0.13, -0.03, -0.02]], [[s * 0.14, 1.19, 0.37], [s * 0.1, -0.09, -0.01]]], 0.045, 'head', { c2: C.gold, g: [0.5, 1] }),
            [-1, 0, 1].map((k) => tube(C.gold, [[s * 0.06, 1.215 + k * 0.012, 0.52], [s * 0.2, 1.23 + k * 0.035, 0.49], [s * 0.32, 1.21 + k * 0.07, 0.42]], [0.007, 0.007, 0.002], { b: 'head', sides: 5, m: 'gloss' }))]),
          // gold markings on brow and shoulders
          blade(C.gold, [0, 1.36, 0.515], [0, 1.46, 0.455], 0.026, { n: [0, 0.6, 1], b: 'head', m: 'gloss', th: 0.012 }), both((s) => blade(C.gold, [s * 0.045, 1.38, 0.5], [s * 0.09, 1.45, 0.45], 0.016, { n: [s * 0.2, 0.6, 1], b: 'head', m: 'gloss', th: 0.01 })), both((s) => halo(C.gold, [s * 0.285, 0.34, -0.04], 0.085, 0.014, 'body', { f: [s, 0.25, 0.2], emit: 0, m: 'gloss', a0: 0.4, a1: 5.6 })),
          // collar, bell and tassels
          halo(C.red, [0, 1.05, 0.24], 0.192, 0.036, 'body', { f: [0, 0.85, 0.5], emit: 0 }), lathe(C.gold, [0, 1.04, 0.425], [0, 0.9, 0.44], [[0.001, 0], [0.04, 0.05], [0.07, 0.4], [0.07, 0.6], [0.05, 0.92], [0.001, 1]], { b: 'bell', m: 'gloss', c2: C.gold2 }), halo(C.gold2, [0, 0.965, 0.433], 0.071, 0.008, 'bell', { f: [0, 1, 0], emit: 0 }), both((s) => tube(C.red, [[s * 0.15, 1.0, 0.33], [s * 0.18, 0.88, 0.37], [s * 0.18, 0.78, 0.37]], [0.012, 0.012, 0.034], { b: 'bell', c2: C.red2 })),
          // the great coin
          coin(0.62, 1.26, cz, 'coin'), ringOf(4, (a) => blade(C.gold2, [Math.sin(a) * 0.17, 1.26 + Math.cos(a) * 0.17, cz + 0.062], [Math.sin(a) * 0.46, 1.26 + Math.cos(a) * 0.46, cz + 0.062], 0.08, { shape: 'petal', b: 'coin', m: 'gloss', th: 0.014 }), Math.PI / 4), ringOf(4, (a) => starGem(C.cream, [Math.sin(a) * 0.38, 1.26 + Math.cos(a) * 0.38, cz + 0.066], 0.05, 'coin', { n: 4, emit: 0.6 })), ringOf(8, (a) => blade(C.gold2, [Math.sin(a) * 0.2, 1.26 + Math.cos(a) * 0.2, cz + 0.004], [Math.sin(a) * 0.52, 1.26 + Math.cos(a) * 0.52, cz + 0.004], 0.05, { shape: 'petal', b: 'coin', m: 'gloss', th: 0.018 })), halo(C.gold2, [0, 1.26, cz], 0.57, 0.014, 'coin', { emit: 0, m: 'gloss' }), box(C.jade, 0, 1.26, cz + 0.035, 0.1, 0.1, 0.045, 0.012, { b: 'coin', k: 0.001, m: 'gloss', rot: [0, 0, Math.PI / 4] }),
          // two tails that wind up round it
          [-1, 1].map((s) => tube(C.fur, [[s * 0.08, 0.3, -0.24], [s * 0.34, 0.16, -0.48], [s * 0.6, 0.5, -0.46], [s * 0.62, 0.84, -0.4], [s * 0.8, 1.02, -0.34]], [0.08, 0.066, 0.06, 0.06, 0.02], { b: s < 0 ? 'tail' : 'tailR', m: 'fur', c2: C.gold, g: [0.72, 0.8], seg: 28 })),
        ],
        decals: [eyes('head', [0, 1.295, 0.36], 0.46, -0.02, 0.052, { style: 'arc', c: C.gold, t: 0.009, wide: 0.95 }), nose('head', [0, 1.225, 0.5], 0.35, [0.017, 0.012, 0.01], '#e58aa6'), wMouth('head', [0, 1.22, 0.5], -0.42, 0.026, 0.006), cheeks('head', [0, 1.25, 0.36], 0.86, -0.06, [0.035, 0.022, 0.01], '#e0607e')],
      };
    },
  },
  hexlynx: {
    element: 'dusk', stage: 2, evo: { by: 'frustration' }, plan: 'quad', speed: 3.4, habitat: ['forest', 'path', 'rock'], awake: 'night',
    colors: { fur: '#1d1830', fur2: '#0e0b18', smoke: '#4b2f8c', smoke2: '#b06bff', mirror: '#cfe4f2', mirror2: '#7f97b8', crack: '#3a2a55', glow: '#ff4f86', gold: '#a8823e', claw: '#d7cdf0' },
    build: (C) => {
      const K = 1.32, H = (a, y, z) => [a * K, (y - 1.05) * K + 1.12, (z - 0.56) * K + 0.86];
      const tails = [-1, 0, 1], bones = quadRig(0.26, 0.85, 0.42, -0.48, [0, 0.95, 0], { neck: { p: [0, 1.08, 0.5], parent: 'body' }, head: { p: H(0, 1.02, 0.56), parent: 'neck' }, earL: { p: H(-0.11, 1.2, 0.5), parent: 'head' }, earR: { p: H(0.11, 1.2, 0.5), parent: 'head' } });
      tails.forEach((k, i) => { const n = 'tail' + 'LMR'[i]; bones[n] = { p: [k * 0.07, 1.06, -0.66], parent: 'body' }; bones[n + '2'] = { p: [k * 0.4, 1.5, -1.06], parent: n, mo: [['z', 0.16, 1.5, i * 2], ['x', 0.12, 1.1, i]] }; });
      return {
        bones, mat: 'fur',
        prims: [
          // seven years of it: a broken mirror for a face, three tails of smoke, and an eye in every shard
          trunk(C.fur, { w: 0.31, top: 1.34, low: 0.62, zf: 0.42, zb: -0.5, rump: 1.2, waist: 0.56, c2: C.fur2, gr: [0.4, 1.05] }),
          cap(C.fur, [0, 1.12, 0.44], H(0, 1.02, 0.5), 0.235, 0.18, { b: 'neck', k: 0.14 }), ell(C.fur, ...H(0, 1.08, 0.54), 0.26, 0.235, 0.24, { b: 'head', k: 0.08 }), cap(C.fur, H(0, 0.99, 0.66), H(0, 0.955, 0.77), 0.125, 0.09, { b: 'head', k: 0.04 }), both((s) => ell(C.fur, ...H(s * 0.075, 0.97, 0.7), 0.07, 0.065, 0.08, { b: 'head', k: 0.04 })),
          // fangs, and a jaw that hangs a little open
          ell('#07050c', ...H(0, 0.925, 0.74), 0.09, 0.035, 0.09, { sub: 1, k: 0.01, b: 'head' }), cap(C.fur2, H(0, 0.9, 0.62), H(0, 0.875, 0.78), 0.085, 0.05, { b: 'head', k: 0.02 }), both((s) => [tube(C.claw, [H(s * 0.05, 0.945, 0.81), H(s * 0.055, 0.89, 0.825), H(s * 0.05, 0.835, 0.8)], [0.024, 0.018, 0.001], { b: 'head', m: 'gloss', sides: 6 }), tube(C.claw, [H(s * 0.032, 0.885, 0.8), H(s * 0.034, 0.94, 0.81)], [0.014, 0.001], { b: 'head', m: 'gloss', sides: 6 })]),
          // the mirror mask, broken into pieces that no longer meet
          [[[0.012, 1.27], [0.15, 1.33], [0.215, 1.12], [0.05, 1.085]], [[-0.015, 1.25], [-0.17, 1.29], [-0.2, 1.13], [-0.045, 1.09]], [[0.215, 1.1], [0.15, 0.94], [0.065, 0.945], [0.055, 1.07]], [[-0.2, 1.11], [-0.14, 0.95], [-0.06, 0.935], [-0.05, 1.075]], [[-0.035, 1.075], [0.04, 1.075], [0.045, 0.9], [-0.03, 0.89]]].map((q, i) => { const P = q.map(([x, y]) => H(x, y, 0.765 - x * x * 2.4 - (y - 1.08) * (y - 1.08) * 1.6 + (i === 4 ? 0.06 : 0) + (i % 2) * 0.016)), c = [0, 1, 2].map((a) => P.reduce((m, p) => m + p[a], 0) / 4), big = i < 2; return [web(C.mirror, [[P[0], P[3]], [P[1], P[2]]], { b: 'head', sag: 0, th: 0.03, m: 'crystal', c2: C.mirror2, seg: 3, sub: 1 }), tube(C.crack, [...P, P[0]], 0.009, { b: 'head', sides: 5, seg: 24 }),
            i < 4 && [orb(C.fur2, add(c, [0, 0, 0.012]), [big ? 0.082 : 0.045, big ? 0.036 : 0.02, 0.016], { b: 'head', rot: [0, 0, (i % 2 ? 1 : -1) * -0.32], sides: 14 }), orb(C.glow, add(c, [0, 0, 0.026]), [big ? 0.036 : 0.02, big ? 0.031 : 0.017, 0.014], { b: 'head', emit: 0.95, sides: 12 }), orb(C.fur2, add(c, [0, 0, 0.039]), [big ? 0.008 : 0.005, big ? 0.027 : 0.014, 0.005], { b: 'head', sides: 8 })]]; }),
          // the crack goes on through the fur, glowing
          both((s) => [[[0.33, 1.2, 0.42], [0.375, 1.06, 0.4], [0.35, 1.02, 0.24], [0.315, 0.88, 0.14], [0.262, 0.9, -0.02], [0.2, 0.86, -0.14]], [[0.375, 1.06, 0.4], [0.382, 0.92, 0.46], [0.35, 0.82, 0.44]], [[0.23, 1.08, -0.38], [0.315, 0.94, -0.42], [0.33, 0.8, -0.38]]].map((l) => tube(C.glow, l.map((p) => mir(s, p)), [0.005, 0.016, 0.013, 0.004], { b: 'body', emit: 0.85, sides: 5, seg: 24 }))),
          both((s) => [blade(C.fur, H(s * 0.12, 1.17, 0.5), H(s * 0.27, 1.46, 0.36), 0.13, { shape: (t) => Math.pow(1 - t, 0.8), n: [s * 0.4, 0, 1], cup: 0.4, b: 'ear' + L(s), th: 0.03, m: 'fur', jag: s < 0 ? 4 : 2, jagD: 0.34, c2: C.smoke }), blade(C.smoke2, H(s * 0.26, 1.43, 0.36), H(s * 0.38, 1.66, 0.2), 0.046, { shape: 'flame', n: [s * 0.4, 0, 1], b: 'ear' + L(s), curl: -0.2, th: 0.014, c2: C.smoke, emit: 0.2 }),
            tufts(C.fur2, [[H(s * 0.14, 1.04, 0.56), [s * 0.28, -0.02, -0.14]], [H(s * 0.14, 0.97, 0.56), [s * 0.25, -0.16, -0.1]], [H(s * 0.1, 0.9, 0.56), [s * 0.14, -0.24, -0.06]]], 0.085, 'head', { c2: C.smoke, g: [0.5, 1] })]),
          // hackles
          range(10, (i, t) => { const a = lerp3([0, 1.34, 0.62], [0, 1.2, -0.52], t); return blade(C.fur2, a, add(a, [(i % 2 ? 1 : -1) * 0.07, 0.34 - t * 0.14, -0.2]), 0.095, { shape: 'spike', n: [1, 0.2, 0], c2: C.smoke2, g: [0.4, 1.1], b: t < 0.2 ? 'neck' : 'body', th: 0.03, curl: 0.1, m: 'fur' }); }),
          ruff([C.fur, C.fur2], [0, 1.08, 0.62], [0, 0.1, 1], { n: 17, r0: 0.2, len: 0.32, w: 0.1, lay: 0.72, b: 'neck', m: 'fur', c2: C.smoke, g: [0.6, 1.3] }),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.42 : -0.5, X = F ? 0.265 : 0.235; return [beastLeg(C.fur, n, sx, F, { at: [X, z], h: F ? 1.0 : 1.0, r: F ? 0.13 : 0.118, c2: C.fur2 }), paw(C.fur2, [sx * X, 0, z + (F ? 0.05 : 0)], F ? 0.128 : 0.112, n, { claw: C.claw }), halo(C.gold, [sx * X, F ? 0.24 : 0.22, z + (F ? 0.02 : -0.075)], F ? 0.078 : 0.066, 0.016, n, { f: [0, 1, 0.1], emit: 0, m: 'gloss' }), F && tufts(C.fur2, [[[sx * 0.28, 0.6, z - 0.16], [sx * 0.05, -0.1, -0.2]]], 0.07, n, { c2: C.smoke, g: [0.5, 1] })]; }),
          // smoke for tails
tails.map((k, i) => { const n = 'tail' + 'LMR'[i], h = k ? 1.6 : 1.85; return [tube(C.fur, [[k * 0.06, 1.08, -0.62], [k * 0.22, 1.16, -0.94], [k * 0.5, h - 0.2, -1.12], [k * 0.56, h + 0.16, -0.96], [k * 0.42, h + 0.36, -1.04]], [0.075, 0.12, 0.16, 0.11, 0.004], { b: [n, n, n + '2', n + '2'], m: 'star', c2: C.smoke2, g: [0.3, 1], seg: 28, emit2: 0.15 }), [0, 1, 2, 3].map((j) => blade(C.smoke, [k * 0.42, h - 0.3 + j * 0.15, -1.12], [k * 0.7 + (j % 2 ? 0.24 : -0.24), h + 0.06 + j * 0.17, -1.3 + j * 0.08], 0.11, { shape: 'flame', n: [0.2, 0, 1], b: n + '2', c2: C.smoke2, sweep: 0.3 * (j % 2 ? 1 : -1), th: 0.03, m: 'star', emit2: 0.2 }))]; }),
        ],
        decals: [],
      };
    },
  },
  lampangler: {
    element: 'dusk', stage: 1, single: true, plan: 'float', hover: 0.5, speed: 1.6, habitat: ['forest', 'path', 'sand', 'meadow'], awake: 'night',
    colors: { skin: '#2a2f55', skin2: '#141734', belly: '#4f4a7e', maw: '#6d1f3f', maw2: '#22081a', tooth: '#efe6ff', fin: '#3d3a78', fin2: '#a77be8', glow: '#ffd98a', roof: '#a8433c', wall: '#f0dcb8', wood: '#4d3226', spot: '#7fd8ff' },
    build: (C) => ({
      bones: { body: { p: [0, 1.05, 0] }, jaw: { p: [0, 0.86, 0.02], parent: 'body', mo: ['x', 0.07, 1.1, 0.5] }, stalk: { p: [0, 1.6, 0.2], parent: 'body', mo: ['x', 0.06, 1.3] }, lamp: { p: [0, 1.62, 1.12], parent: 'stalk', mo: [['z', 0.12, 1.7], ['x', 0.1, 1.3, 1]] }, finL: { p: [-0.5, 0.95, -0.1], parent: 'body', mo: ['y', 0.3, 2.2] }, finR: { p: [0.5, 0.95, -0.1], parent: 'body', mo: ['y', -0.3, 2.2] }, tail: { p: [0, 1.05, -0.55], parent: 'body' }, tail2: { p: [0, 1.08, -0.95], parent: 'tail', mo: ['y', 0.25, 2, -0.7] } }, mat: 'wet',
      prims: [
        // the friendly little house with a light in the window hangs from its forehead; behind it, in the dark, is the rest
        ell(C.skin, 0, 1.13, -0.05, 0.54, 0.52, 0.62, { b: 'body', c2: C.skin2, gr: [0.35, 1] }), ell(C.skin, 0, 1.12, -0.45, 0.32, 0.34, 0.42, { b: 'body', k: 0.18 }), ell(C.skin, 0, 0.72, 0.1, 0.5, 0.25, 0.56, { b: 'jaw', k: 0.05, c2: C.belly, gd: [0, -1, 0] }),
        // the mouth, as wide as the whole fish
        ell(C.maw, 0, 0.93, 0.42, 0.44, 0.17, 0.46, { sub: 1, k: 0.05 }), ell(C.maw, 0, 0.93, 0.4, 0.47, 0.2, 0.5, { paint: 1, soft: 0.012 }), ell(C.maw2, 0, 0.93, 0.16, 0.36, 0.17, 0.36, { paint: 1, soft: 0.08 }),
        range(11, (i, t) => { const a = (t - 0.5) * 2.5, x = Math.sin(a) * 0.44, z = 0.06 + Math.cos(a) * 0.47, h = 0.2 + 0.12 * ((i * 7) % 5) / 4; return [tube(C.tooth, [[x, 0.77, z], [x * 1.05, 0.77 + h * 0.6, z + 0.03], [x * 0.98, 0.77 + h, z - 0.01]], [0.028, 0.018, 0.001], { b: 'jaw', m: 'gloss', sides: 6 }), i % 2 && tube(C.tooth, [[x * 0.95, 1.09, z - 0.03], [x, 0.99, z + 0.0], [x * 0.96, 1.08 - h * 0.85, z - 0.03]], [0.026, 0.017, 0.001], { b: 'body', m: 'gloss', sides: 6 })]; }),
        // heavy brow, small lights along its side
        both((s) => [ell(C.skin2, s * 0.23, 1.42, 0.34, 0.16, 0.08, 0.14, { rot: [0.3, 0, -s * 0.35], b: 'body', k: 0.06 }), range(6, (i, t) => orb(C.spot, [s * (0.535 - Math.pow(t, 2) * 0.27), 1.06 + 0.05 * Math.sin(i), 0.2 - t * 0.82], 0.024 - t * 0.008, { b: 'body', emit: 0.9, sides: 8 }))]),
        [[0.22, 1.3, -0.35, 0.05], [-0.26, 1.42, -0.12, 0.06], [0.14, 1.55, -0.2, 0.05], [-0.42, 1.2, -0.3, 0.05], [0.42, 1.36, -0.02, 0.045]].map(([x, y, z, r]) => ell(C.skin2, x, y, z, r, r, r, { b: 'body', k: 0.05 })),
        // fins: torn sails
        both((s) => web(C.fin, [[0.18, 0.36], [0.3, 0.12], [0.34, -0.1], [0.24, -0.3]].map(([o, y], i) => [[s * 0.46, 0.98 - i * 0.03, -0.12], [s * (0.6 + o * 0.5), 0.99 + y * 0.5, -0.26], [s * (0.62 + o), 0.98 + y, -0.42 - (i % 2) * 0.05]]), { b: 'fin' + L(s), c2: C.fin2, rib: C.skin2, ribR: 0.02, sag: 0.35, th: 0.012 })),
        web(C.fin, range(6, (i, t) => [[0, 1.6 - t * 0.2, 0.0 - t * 0.6], [0, 1.78 - t * 0.2, -0.14 - t * 0.64], [0, 1.95 - t * 0.28 - (i % 2) * 0.06, -0.3 - t * 0.68]]), { b: 'body', c2: C.fin2, rib: C.skin2, ribR: 0.02, sag: 0.35, th: 0.012 }),
        tube(C.skin, [[0, 1.12, -0.7], [0, 1.1, -0.95], [0, 1.12, -1.1]], [0.2, 0.09, 0.06], { b: ['tail', 'tail2'], m: 'wet' }), web(C.fin, range(6, (i, t) => [[0, 1.11, -1.02], [0, 1.11 + (0.5 - t) * 0.5, -1.22], [0, 1.11 + (0.5 - t) * 1.0, -1.42 - Math.cos((t - 0.5) * 3) * 0.12]]), { b: 'tail2', c2: C.fin2, rib: C.skin2, ribR: 0.018, sag: 0.35, th: 0.012 }),
        // the rod, and the house: warm windows, a door, a crooked chimney
        tube(C.skin2, [[0, 1.55, 0.18], [0, 1.98, 0.34], [0, 2.12, 0.74], [0, 1.94, 1.06], [0, 1.7, 1.12]], [0.05, 0.036, 0.026, 0.02, 0.014], { b: ['stalk', 'stalk', 'lamp'], seg: 28, m: 'wet' }), halo(C.wood, [0, 1.67, 1.12], 0.03, 0.01, 'lamp', { emit: 0 }),
        box(C.wall, 0, 1.4, 1.12, 0.115, 0.1, 0.1, 0.012, { b: 'lamp', k: 0.002 }), both((s) => web(C.roof, [[[0, 1.64, 0.985], [s * 0.18, 1.47, 0.985]], [[0, 1.64, 1.255], [s * 0.18, 1.47, 1.255]]], { b: 'lamp', sag: 0, th: 0.026, seg: 2, sub: 1 })), gem(C.wall, [0, 1.48, 1.03], [0, 1.62, 1.03], 0.1, { sides: 4, b: 'lamp', tip: 0.02, turn: 0.5 }), gem(C.wall, [0, 1.48, 1.2], [0, 1.62, 1.2], 0.1, { sides: 4, b: 'lamp', tip: 0.02, turn: 0.5 }), box(C.wood, 0.085, 1.62, 1.07, 0.02, 0.06, 0.02, 0.005, { b: 'lamp', k: 0.002 }), box(C.wood, 0, 1.3, 1.12, 0.14, 0.012, 0.125, 0.006, { b: 'lamp', k: 0.002 }),
        [[-0.055, 1.42], [0.055, 1.42]].map(([x, y]) => [box(C.glow, x, y, 1.222, 0.03, 0.034, 0.008, 0.003, { b: 'lamp', k: 0.001, emit: 1 }), box(C.wood, x, y, 1.232, 0.004, 0.034, 0.004, 0.001, { b: 'lamp', k: 0.001 })]), both((s) => box(C.glow, s * 0.117, 1.42, 1.12, 0.006, 0.036, 0.036, 0.002, { b: 'lamp', k: 0.001, emit: 1 })), orb(C.glow, [0, 1.555, 1.262], 0.02, { b: 'lamp', emit: 1 }),
      ],
      decals: [eyes('body', [0, 1.3, 0.1], 0.6, 0.12, 0.052, { b: 'body', style: 'glow', iris: '#ffe9b8', emit: 0.9, lid: 0.35, lidC: C.skin2, tilt: 0.3 })],
    }),
  },
  noctregent: {
    element: 'dusk', stage: 3, evo: { by: 'grow' }, plan: 'biped', speed: 2, habitat: ['forest', 'rock', 'meadow'], awake: 'night',
    colors: { body: '#2b2350', body2: '#171232', cape: '#241c4a', cape2: '#8a5ce0', gold: '#f2bd4e', beak: '#d9a441', beak2: '#7a4d1c', lining: '#6a2f9c', glow: '#cdb6ff', star: '#fff2b8' },
    build: (C) => {
      const bones = bipedRig(0.15, 0.62, [0, 0.95, 0], [0.34, 1.32, 0], {
        head: { p: [0, 1.62, 0.12], parent: 'body' }, crown: { p: [0, 2.05, 0.05], parent: 'head', mo: ['py', 0.03, 1.6] }, capeL: { p: [-0.3, 1.4, -0.05], parent: 'body', mo: ['z', 0.05, 1.3, 0] }, capeR: { p: [0.3, 1.4, -0.05], parent: 'body', mo: ['z', 0.05, 1.3, 2.6] },
        train: { p: [0, 0.7, -0.3], parent: 'body', mo: ['x', 0.05, 1.1, 0, 0.25] }, tail: { p: [0, 0.7, -0.25], parent: 'body' } });
      return {
        bones, mat: 'fur',
        prims: [
          // a raven king: he stands wrapped in his own wings as in a royal cloak; stars drift in the feathers, and seven of them are his crown
          ell(C.body, 0, 1.02, 0.02, 0.29, 0.44, 0.27, { b: 'body' }), ell(C.body, 0, 1.3, 0.08, 0.3, 0.26, 0.27, { b: 'body', k: 0.14 }),
          cap(C.body, [0, 1.4, 0.06], [0, 1.62, 0.12], 0.21, 0.18, { b: 'body', k: 0.1 }),
          ell(C.body, 0, 1.72, 0.13, 0.225, 0.215, 0.235, { b: 'head', k: 0.08 }),
          ell(C.body2, 0, 1.9, 0.0, 0.2, 0.2, 0.26, { paint: 1, soft: 0.08 }),
          // the beak: heavy, hooked, with a band of gold
          tube(C.beak, [[0, 1.72, 0.3], [0, 1.72, 0.47], [0, 1.67, 0.6], [0, 1.57, 0.645]], [0.105, 0.085, 0.052, 0.004], { b: 'head', m: 'gloss', c2: C.beak2, flat: 1.15 }),
          tube(C.beak2, [[0, 1.64, 0.3], [0, 1.61, 0.44], [0, 1.6, 0.54]], [0.07, 0.05, 0.006], { b: 'head', m: 'gloss', flat: 0.7 }),
          // brow feathers swept back like horns
          both((s) => [blade(C.body2, [s * 0.1, 1.86, 0.27], [s * 0.42, 2.14, -0.18], 0.06, { shape: 'feather', n: [s * 0.4, 0.8, 0.5], c2: C.cape2, b: 'head', curl: 0.12, th: 0.02 }), blade(C.body2, [s * 0.14, 1.82, 0.2], [s * 0.4, 1.92, -0.24], 0.055, { shape: 'feather', n: [s, 0.5, 0.3], c2: C.cape2, b: 'head', curl: 0.1, th: 0.02 })]),
          // the shaggy throat, two rows
          ruff([C.body, C.cape], [0, 1.44, 0.1], [0, 1, 0.25], { n: 17, r0: 0.16, len: 0.34, w: 0.075, lay: 0.75, shape: 'feather', b: 'body', c2: C.cape2, g: [0.7, 1.1] }),
          ruff([C.cape, C.body], [0, 1.53, 0.1], [0, 1, 0.2], { n: 15, r0: 0.13, len: 0.26, w: 0.065, lay: 0.72, shape: 'feather', b: 'body', seed: 9 }),
          // the wing cloak: three tiers of long feathers from the shoulder to the ground, open at the front
          both((s) => { const b = 'cape' + L(s); return [
            range(12, (i, t) => { const a = 0.5 + t * 2.55, r = 0.3, p = [s * Math.sin(a) * r, 1.38 - 0.06 * t, Math.cos(a) * r * 0.9 - 0.02], e = [s * Math.sin(a) * (0.62 + 0.05 * Math.sin(t * 3)), 0.16 - 0.08 * Math.sin(t * Math.PI), Math.cos(a) * 0.52 - 0.1 - t * 0.18]; return blade(C.cape, p, e, 0.12, { shape: 'feather', n: [s * Math.sin(a), 0.15, Math.cos(a)], c2: C.cape2, g: [0.5, 1.05], bow: 0.1, b: t > 0.75 ? 'train' : b, m: 'star', th: 0.014, rim: C.gold, rimU: 0.965, seg: 14 }); }),
            range(10, (i, t) => { const a = 0.42 + t * 2.6, r = 0.31, p = [s * Math.sin(a) * r, 1.42 - 0.05 * t, Math.cos(a) * r * 0.92 - 0.02], e = [s * Math.sin(a) * 0.6, 0.72 - 0.05 * t, Math.cos(a) * 0.5 - 0.06 - t * 0.08]; return blade(C.body, p, e, 0.105, { shape: 'feather', n: [s * Math.sin(a), 0.2, Math.cos(a)], c2: C.cape2, g: [0.7, 1.2], bow: 0.12, b, m: 'star', th: 0.014 }); }),
            range(9, (i, t) => { const a = 0.36 + t * 2.6, r = 0.29, p = [s * Math.sin(a) * r, 1.47, Math.cos(a) * r * 0.92], e = [s * Math.sin(a) * 0.52, 1.1, Math.cos(a) * 0.44 - 0.03]; return blade(C.body2, p, e, 0.09, { shape: 'feather', n: [s * Math.sin(a), 0.35, Math.cos(a)], bow: 0.14, b, th: 0.014, c2: C.cape }); })]; }),
          // the lining glimpsed between, and a clasp
          web(C.lining, [-0.62, -0.3, 0, 0.3, 0.62].map((a) => [[Math.sin(a) * 0.24, 1.3, Math.cos(a) * 0.24], [Math.sin(a) * 0.3, 0.8, Math.cos(a) * 0.29], [Math.sin(a) * 0.3, 0.36, Math.cos(a) * 0.26 + 0.02]]), { b: 'body', c2: C.body2, sag: 0.1, round: 1 }),
          gem(C.glow, [0, 1.3, 0.35], [0, 1.3, 0.44], 0.062, { cut: 'brill', b: 'body', m: 'crystal', emit: 0.7, sides: 8 }), halo(C.gold, [0, 1.3, 0.37], 0.075, 0.014, 'body', { emit: 0.1, m: 'gloss' }),
          both((s) => tube(C.gold, [[s * 0.07, 1.31, 0.375], [s * 0.18, 1.29, 0.36], [s * 0.27, 1.37, 0.24]], 0.012, { b: 'body', m: 'gloss' })),
          // the crown: seven stars, floating
          ringOf(7, (a, i) => { const f = Math.cos(a) > 0.9, r = 0.21; return starGem(C.star, [Math.sin(a) * r, 2.1 + (f ? 0.05 : 0) + Math.cos(a) * 0.03, Math.cos(a) * r * 0.9 + 0.05], f ? 0.085 : 0.055, 'crown', { f: [Math.sin(a), 0.15, Math.cos(a)], emit: 0.95, c2: C.gold }); }),
          both((s) => [cap(C.beak2, [s * 0.14, 0.62, 0.0], [s * 0.15, 0.24, 0.02], 0.07, 0.045, { b: 'leg' + L(s), m: 'scale' }), cap(C.beak2, [s * 0.15, 0.24, 0.02], [s * 0.15, 0.09, 0.05], 0.045, 0.045, { b: 'leg' + L(s), m: 'scale' }), talon(C.beak2, [s * 0.15, 0.08, 0.05], 0.17, 'leg' + L(s))]),
        ],
        decals: [eyes('head', [0, 1.75, 0.13], 0.62, 0.12, 0.056, { style: 'glow', iris: C.glow, emit: 1.2, lid: 0.4, tilt: 0.42, lidC: C.body2, wide: 1.05 })],
      };
    },
  },
  umbat: {
    element: 'dusk', stage: 1, next: 'umbrellion', plan: 'float', hover: 0.35, speed: 1.3, habitat: ['forest', 'path', 'plot', 'meadow'], awake: 'night',
    colors: { fur: '#6a5a9a', fur2: '#4a3d78', belly: '#d8c8ea', skin: '#ff9f8f', um: '#3b2f78', um2: '#8a63d8', rib: '#f0c060', wood: '#a4683c', eye: '#ffc94a', drop: '#a8e0ff', nose: '#e8788a' },
    build: (C) => { const H = [0, 0.42, 0.04], top = [0, 1.06, 0]; return {
      bones: { body: { p: [0, 0.4, 0] }, head: { p: [0, 0.38, 0.02], parent: 'body' }, earL: { p: [-0.12, 0.54, 0.02], parent: 'head', mo: ['z', 0.08, 2.2] }, earR: { p: [0.12, 0.54, 0.02], parent: 'head', mo: ['z', 0.08, 2.2, 1.6] }, um: { p: [0, 0.75, 0], parent: 'body', mo: [['s', 0.03, 1.6], ['z', 0.04, 1.1]] }, footL: { p: [-0.05, 0.17, 0.02], parent: 'body', mo: ['x', 0.25, 2] }, footR: { p: [0.05, 0.17, 0.02], parent: 'body', mo: ['x', 0.25, 2, 1.2] }, armL: { p: [-0.13, 0.34, 0.03], parent: 'body' }, armR: { p: [0.13, 0.34, 0.03], parent: 'body' } }, mat: 'fur',
      prims: [
        // its wings have grown together into an umbrella, and it hangs on underneath and drifts wherever the night is going
        ell(C.fur, 0, 0.27, 0.0, 0.12, 0.13, 0.105, { b: 'body' }), ell(C.belly, 0, 0.26, 0.08, 0.085, 0.1, 0.06, { paint: 1, soft: 0.025 }), ell(C.fur, H[0], H[1], H[2], 0.19, 0.165, 0.165, { b: 'head', k: 0.04 }), ell(C.belly, 0, 0.375, 0.16, 0.09, 0.07, 0.06, { b: 'head', k: 0.04 }), ell(C.nose, 0, 0.405, 0.222, 0.022, 0.017, 0.015, { b: 'head', k: 0.006, m: 'gloss' }),
        both((s) => [blade(C.fur2, [s * 0.1, 0.52, 0.02], [s * 0.29, 0.78, 0.0], 0.098, { shape: 'leaf', n: [-s * 0.35, 0.2, 1], cup: 0.6, b: 'ear' + L(s), th: 0.02 }), blade(C.skin, [s * 0.115, 0.545, 0.034], [s * 0.265, 0.735, 0.016], 0.062, { shape: 'leaf', n: [-s * 0.35, 0.2, 1], cup: 0.6, b: 'ear' + L(s), th: 0.008 }),
          cap(C.fur, [s * 0.1, 0.33, 0.04], [s * 0.055, 0.29, 0.14], 0.035, 0.028, { b: 'arm' + L(s), k: 0.02 }), ell(C.skin, s * 0.03, 0.29, 0.155, 0.03, 0.026, 0.024, { b: 'arm' + L(s), k: 0.01 }), cap(C.fur, [s * 0.05, 0.17, 0.02], [s * 0.055, 0.1, 0.04], 0.035, 0.028, { b: 'foot' + L(s), k: 0.03 }), ell(C.skin, s * 0.056, 0.075, 0.06, 0.034, 0.022, 0.042, { b: 'foot' + L(s), k: 0.01 })]),
        tufts(C.belly, [[[0, 0.3, 0.1], [0, -0.09, 0.05]], [[-0.04, 0.31, 0.095], [-0.03, -0.08, 0.045]], [[0.04, 0.31, 0.095], [0.03, -0.08, 0.045]]], 0.03, 'body'), tufts(C.fur, [[[0, 0.57, 0.08], [0.02, 0.1, 0.02]], [[-0.03, 0.57, 0.07], [-0.05, 0.08, 0.02]], [[0.03, 0.57, 0.07], [0.06, 0.07, 0.0]]], 0.026, 'head'),
        // the handle, with a crook
        tube(C.wood, [[0, 1.0, -0.21], [0, 0.6, -0.21], [0, 0.3, -0.19], [0, 0.2, -0.08], [0, 0.23, 0.08], [0, 0.28, 0.17], [0, 0.345, 0.185]], [0.014, 0.015, 0.017, 0.019, 0.02, 0.02, 0.016], { b: ['um', 'body', 'body', 'body'], m: 'gloss', seg: 30 }),
        // the canopy: eight ribs, eight little points, a lining full of stars
        web(C.um, ringOf(8, (a) => { const f = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r - 0.06]; return [[0, 1.08, -0.06], f(0.22, 1.05), f(0.42, 0.93), f(0.53, 0.75)]; }), { b: 'um', loop: 1, c2: C.um2, g: [0.35, 1], sag: 0.5, m: 'star', th: 0.02, seg: 9, rib: C.rib, ribR: 0.011, emit2: 0.15 }),
        ringOf(8, (a) => [orb(C.rib, [Math.sin(a) * 0.535, 0.74, Math.cos(a) * 0.535 - 0.06], 0.018, { b: 'um', sides: 8, m: 'gloss' }), Math.cos(a * 3) > -0.4 && orb(C.drop, [Math.sin(a) * 0.54, 0.69, Math.cos(a) * 0.54 - 0.06], [0.017, 0.026, 0.017], { b: 'um', sides: 8, m: 'crystal', emit: 0.4 })]), tube(C.rib, [[0, 1.07, -0.06], [0, 1.17, -0.06]], [0.018, 0.004], { b: 'um', m: 'gloss' }),
        both((s) => blade(C.um, [s * 0.05, 1.08, -0.06], [s * 0.13, 1.18, -0.06], 0.035, { shape: 'leaf', n: [0, 0, 1], b: 'um', th: 0.01, c2: C.um2 })),
      ],
      decals: [eyes('head', H, 0.52, 0.02, 0.066, { iris: C.eye }), cheeks('head', H, 0.72, -0.3, [0.03, 0.018, 0.008]), smile('head', [0, 0.37, 0.1], -0.32, 0.035, 0.5, 0.007), fang('head', [0, 0.37, 0.1], -0.4, 0.018, -0.006, 0.013)],
    }; },
  },
  umbrellion: {
    element: 'dusk', stage: 2, evo: { by: 'weather', need: 'rain' }, plan: 'biped', speed: 1.8, habitat: ['forest', 'path', 'plot', 'meadow'], awake: 'night',
    colors: { fur: '#3f3568', fur2: '#241d44', vest: '#7a2f52', vest2: '#4a1c3a', belly: '#d9cbe8', shirt: '#f6efe6', skin: '#c97f8c', um: '#1f1946', um2: '#6b45c4', um3: '#c08cf0', gold: '#efbf57', wood: '#5a3426', eye: '#ffca4a', drop: '#b4e6ff', nose: '#8a4a5c', claw: '#e8def0' },
    build: (C) => { const H = [0, 1.62, 0.1], U = [0.3, 2.72, 0.02]; const drop = (p, b, r = 0.026) => [orb(C.drop, p, [r, r * 1.35, r], { b, m: 'crystal', emit: 0.45, sides: 9 }), tube(C.drop, [add(p, [0, r, 0]), add(p, [0, r * 2.6, 0])], [r * 0.6, 0.001], { b, m: 'crystal', emit: 0.45, sides: 6 })]; return {
      bones: bipedRig(0.12, 0.62, [0, 0.9, 0], [0.24, 1.32, 0.02], { head: { p: [0, 1.48, 0.06], parent: 'body' }, earL: { p: [-0.12, 1.77, 0.05], parent: 'head', mo: ['z', 0.05, 1.7] }, earR: { p: [0.12, 1.77, 0.05], parent: 'head', mo: ['z', 0.05, 1.7, 1.3] }, um: { p: [0.42, 1.75, 0.1], parent: 'body', mo: [['z', 0.03, 1.1], ['x', 0.02, 0.8]] }, cape: { p: [-0.18, 1.36, -0.08], parent: 'body', mo: ['z', 0.04, 1.2] }, tail: { p: [0, 0.75, -0.15], parent: 'body' } }), mat: 'fur', step: 0.026,
      prims: [
        // a gentleman of the night: one wing is his umbrella, the other his cloak, and he offers the dry side to whoever is there
        ell(C.fur, 0, 0.88, 0.0, 0.2, 0.32, 0.165, { b: 'body' }), ell(C.fur, 0, 1.2, 0.02, 0.24, 0.23, 0.175, { b: 'body', k: 0.12 }), cap(C.fur, [0, 1.32, 0.03], [0, 1.5, 0.07], 0.12, 0.11, { b: 'body', k: 0.06 }),
        ell(C.fur, H[0], H[1], H[2], 0.18, 0.165, 0.175, { b: 'head', k: 0.05 }), ell(C.fur, 0, 1.56, 0.25, 0.085, 0.07, 0.1, { b: 'head', k: 0.06 }), ell(C.belly, 0, 1.54, 0.3, 0.075, 0.055, 0.06, { paint: 1, soft: 0.02 }), ell(C.nose, 0, 1.595, 0.345, 0.032, 0.026, 0.022, { b: 'head', k: 0.01, m: 'gloss' }), both((s) => ell(C.fur2, s * 0.085, 1.7, 0.24, 0.065, 0.026, 0.04, { b: 'head', k: 0.02, rot: [0, 0, s * 0.35] })),
        // tall ears with folds like shells
        both((s) => [blade(C.fur2, [s * 0.09, 1.74, 0.07], [s * 0.3, 2.2, 0.0], 0.125, { shape: 'leaf', n: [-s * 0.45, 0.15, 1], cup: 0.6, b: 'ear' + L(s), th: 0.022, seg: 16 }), blade(C.skin, [s * 0.11, 1.78, 0.09], [s * 0.275, 2.12, 0.025], 0.08, { shape: 'leaf', n: [-s * 0.45, 0.15, 1], cup: 0.6, b: 'ear' + L(s), th: 0.008, vein: C.fur2, c2: C.fur2 })]),
        // waistcoat, collar, watch chain
        both((s) => blade(C.vest, [s * 0.1, 1.36, 0.135], [s * 0.05, 0.66, 0.165], 0.105, { shape: (t) => (t < 0.8 ? 0.95 + 0.1 * Math.sin(t * 4) : 1 - (t - 0.8) * 4.2), n: [s * 0.42, 0, 1], bow: 0.055, cup: -0.4, b: 'body', th: 0.022, c2: C.vest2, rim: C.gold, rimU: 0.985 })), ell(C.shirt, 0, 1.33, 0.14, 0.085, 0.13, 0.09, { paint: 1, soft: 0.012 }), both((s) => [blade(C.vest2, [s * 0.03, 1.4, 0.18], [s * 0.05, 1.12, 0.215], 0.055, { n: [s * 0.4, 0, 1], b: 'body', th: 0.018, c2: C.vest }), blade(C.gold, [0, 1.385, 0.205], [s * 0.13, 1.4 + 0.02 * s, 0.2], 0.05, { shape: 'heart', n: [0, 0, 1], b: 'body', th: 0.02 })]), orb(C.gold, [0, 1.39, 0.22], 0.022, { b: 'body', m: 'gloss' }), range(3, (i) => orb(C.gold, [0, 1.12 - i * 0.1, 0.24 - i * 0.004], 0.014, { b: 'body', m: 'gloss', sides: 9 })), tube(C.gold, [[0, 1.02, 0.225], [-0.07, 0.96, 0.21], [-0.13, 1.03, 0.175]], 0.006, { b: 'body', m: 'gloss', sides: 5 }),
        ruff([C.belly, C.shirt], [0, 1.46, 0.06], [0, 1, 0.15], { n: 15, r0: 0.09, len: 0.17, w: 0.045, lay: -0.55, b: 'body' }),
        // a monocle that is a small full moon
        halo(C.gold, [0.105, 1.645, 0.268], 0.058, 0.0085, 'head', { f: [0.5, 0.03, 1], m: 'gloss' }), tube(C.gold, [[0.16, 1.62, 0.23], [0.2, 1.5, 0.17], [0.14, 1.36, 0.19]], 0.004, { b: ['head', 'body'], sides: 5 }),
        // legs with spats
        both((s) => [cap(C.fur, [s * 0.11, 0.66, 0], [s * 0.125, 0.36, 0.03], 0.1, 0.06, { b: 'leg' + L(s), k: 0.06 }), cap(C.fur2, [s * 0.125, 0.36, 0.03], [s * 0.13, 0.1, -0.01], 0.055, 0.045, { b: 'leg' + L(s), k: 0.03 }), ell(C.shirt, s * 0.13, 0.12, 0.0, 0.055, 0.075, 0.06, { b: 'leg' + L(s), k: 0.01 }), ell(C.fur2, s * 0.135, 0.045, 0.07, 0.06, 0.045, 0.12, { b: 'leg' + L(s), k: 0.02, m: 'gloss' }), orb(C.gold, [s * 0.185, 0.13, 0.01], 0.012, { b: 'leg' + L(s), m: 'gloss', sides: 7 })]),
        // the raised arm, and the umbrella it has grown into
        tube(C.fur, [[0.2, 1.33, 0.02], [0.4, 1.36, 0.1], [0.44, 1.58, 0.16], [0.42, 1.76, 0.14]], [0.065, 0.05, 0.04, 0.03], { b: ['armR', 'um', 'um'], m: 'fur' }), orb(C.skin, [0.42, 1.78, 0.14], [0.04, 0.045, 0.04], { b: 'um' }), tube(C.wood, [[0.46, 1.45, 0.16], [0.42, 1.8, 0.14], U], 0.015, { b: 'um', m: 'gloss' }), tube(C.gold, [[0.46, 1.45, 0.16], [0.465, 1.38, 0.16], [0.43, 1.33, 0.18], [0.39, 1.37, 0.18]], [0.018, 0.018, 0.018, 0.014], { b: 'um', m: 'gloss' }),
        web(C.um, ringOf(10, (a) => { const f = (r, y) => [U[0] + Math.sin(a) * r, U[1] - y, U[2] + Math.cos(a) * r]; return [U, f(0.36, 0.05), f(0.72, 0.21), f(0.93, 0.47)]; }), { b: 'um', loop: 1, pal: [C.um, C.um, C.um2, C.um3], sag: 0.42, m: 'star', th: 0.03, seg: 12, rib: C.gold, ribR: 0.016, emit2: 0.2 }),
        ringOf(10, (a, i) => { const e = [U[0] + Math.sin(a) * 0.935, U[1] - 0.485, U[2] + Math.cos(a) * 0.935]; return [tube(C.claw, [e, add(e, [Math.sin(a) * 0.03, -0.05, Math.cos(a) * 0.03]), add(e, [Math.sin(a) * 0.02, -0.1, Math.cos(a) * 0.02])], [0.018, 0.014, 0.001], { b: 'um', m: 'gloss', sides: 6 }), i % 3 !== 1 && drop(add(e, [Math.sin(a) * 0.02, -0.15 - 0.09 * (i % 2), Math.cos(a) * 0.02]), 'um')]; }), lathe(C.gold, add(U, [0, -0.02, 0]), add(U, [0, 0.2, 0]), [[0.045, 0], [0.028, 0.2], [0.03, 0.3], [0.012, 0.5], [0.001, 1]], { b: 'um', m: 'gloss', sides: 10 }),
        // the other wing, worn as a cloak
        web(C.um, range(8, (i, t) => { const a = -0.35 - t * 2.7, f = (r, y, k = 1) => [Math.sin(a) * r, y, Math.cos(a) * r * 0.85 * k]; return [f(0.15, 1.45), f(0.3, 1.32), f(0.36, 0.95), f(0.44, 0.5), f(0.52, 0.2 + 0.09 * Math.sin(t * 3))]; }), { b: ['body', 'cape', 'cape'], pal: [C.um, C.um, C.um2, C.um3], sag: 0.35, m: 'star', th: 0.022, seg: 14, rib: C.gold, ribR: 0.012, emit2: 0.2 }),
        range(6, (i, t) => { const a = -2.75 + t * 5.0; return blade(C.um, [Math.sin(a) * 0.11, 1.4, Math.cos(a) * 0.1 + 0.02], [Math.sin(a) * 0.29, 1.62 - 0.05 * Math.cos(a), Math.cos(a) * 0.2 - 0.03], 0.09, { n: [Math.sin(a), 0.2, Math.cos(a)], c2: C.um2, b: 'body', th: 0.02, m: 'star', shape: Math.cos(a) > 0.4 ? 'spike' : 'petal' }); }),
        tube(C.fur, [[-0.22, 1.31, 0.05], [-0.33, 1.1, 0.14], [-0.22, 0.98, 0.27]], [0.06, 0.048, 0.032], { b: 'armL', m: 'fur' }), ell(C.skin, -0.2, 0.97, 0.28, 0.04, 0.035, 0.04, { b: 'armL', k: 0.01 }),
      ],
      decals: [eyes('head', [0, 1.63, 0.12], 0.55, 0.06, 0.044, { style: 'slit', iris: C.eye, lid: 0.25 }), mouthLine('head', [0, 1.55, 0.2], -0.34, [[-0.06, 0.012], [-0.02, -0.004], [0.03, -0.002], [0.07, 0.022]], 0.007), fang('head', [0, 1.55, 0.2], -0.4, 0.04, -0.01, 0.02), fang('head', [0, 1.55, 0.2], -0.4, -0.035, -0.012, 0.02)],
    }; },
  },
  umbrarch: {
    element: 'dusk', stage: 1, single: true, legend: true, plan: 'quad', speed: 1.4, habitat: ['forest', 'rock', 'meadow'], awake: 'night',
    colors: { body: '#241c44', body2: '#0e0a20', edge: '#7a5ad8', wing: '#17123c', wing2: '#4a2f9a', wing3: '#c06ad8', bone: '#3a2f62', moon: '#fff3cf', cor: '#ffd98a', eye: '#e6d2ff', claw: '#b9a8e0', dark: '#07050f' },
    build: (C) => {
      const R = rnd(8), H = [0, 2.62, 1.72], tailP = [[0, 1.75, -1.0], [0, 1.72, -1.6], [0.08, 1.42, -2.2], [0.3, 1.2, -2.85], [0.7, 1.35, -3.4]], T = rope('tail', tailP.slice(0, 4), 'body', (i) => ['y', 0.09 + i * 0.03, 1.0, -i * 0.7]);
      const wingAt = { sh: [0.3, 2.25, 0.3], wr: [0.95, 3.35, 0.0] }, F1 = [[1.7, 4.75, -0.5], [2.65, 4.4, -0.8], [3.15, 3.55, -1.05], [2.85, 2.75, -1.25]], F2 = [[2.4, 2.3, -1.35], [2.2, 1.55, -1.6], [1.5, 0.95, -1.75], [0.95, 1.3, -1.6]];
      // one moth wing: smooth, wide, its hem torn like an old cloak
      const mothWing = (s, tips, b, root, o) => { const n = 18, tipAt = (t) => path(tips, t), W = root; return web(C.wing, range(n + 1, (i, t) => { const e = tipAt(t), torn = i % 3 === 1 ? 0.86 : i % 3 === 2 ? 0.95 : 1, E = lerp3(W, e, torn), m = add(lerp3(W, E, 0.5), [0, 0.02, 0.18]); return [mir(s, W), mir(s, m), mir(s, E)]; }), { b, m: 'star', pal: ['#0e0a2a', '#150f42', '#231762', '#3c2690', '#6a3cba', '#b06ae0'], sag: 0, round: 1, th: 0.025, seg: 14, sub: 2, emit: 0.05, emit2: 0.3, ...o }); };
      const spot = (s, p, r, b, n) => { const N = unit(mir(s, n)), q = add(mir(s, p), N, 0.07); return [blade(C.moon, add(q, [0, -r, 0]), add(q, [0, r, 0]), r, { shape: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), n: N, b, emit: 0.85, th: 0.02, seg: 14 }), blade(C.dark, add(add(q, [s * r * 0.3, -r * 0.78 + r * 0.12, 0]), N, 0.03), add(add(q, [s * r * 0.3, r * 0.9, 0]), N, 0.03), r * 0.84, { shape: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), n: N, b, th: 0.02, seg: 14, m: 'star' }), halo(C.wing3, q, r * 1.28, 0.018, b, { f: N, emit: 0.8, seg: 26 })]; };
      return {
        bones: quadRig(0.32, 1.45, 0.78, -0.85, [0, 1.75, 0], { neck: { p: [0, 2.05, 0.95], parent: 'body' }, head: { p: [0, 2.55, 1.5], parent: 'neck' }, jaw: { p: [0, 2.46, 1.72], parent: 'head', mo: ['x', 0.04, 0.9] }, halo: { p: [0, 3.05, 1.12], parent: 'neck' }, ...T.bones, wL: { p: mir(-1, wingAt.sh), parent: 'body', mo: [['z', 0.09, 1.0], ['y', 0.07, 1.0, 0.6]] }, wR: { p: wingAt.sh, parent: 'body', mo: [['z', 0.09, 1.0, Math.PI], ['y', 0.07, 1.0, 0.6 + Math.PI]] }, vL: { p: [-0.3, 2.0, 0.0], parent: 'body', mo: [['z', 0.07, 1.0, 0.7], ['y', 0.06, 1.0, 1.2]] }, vR: { p: [0.3, 2.0, 0.0], parent: 'body', mo: [['z', 0.07, 1.0, 0.7 + Math.PI], ['y', 0.06, 1.0, 1.2 + Math.PI]] } }), mat: 'fur', step: 0.05,
        prims: [
          // the first night, that came before there were stars and put them on one by one
          trunk(C.body, { w: 0.4, top: 2.28, low: 1.32, zf: 0.72, zb: -0.8, rump: 1.98, waist: 0.56, c2: C.body2, gr: [0.2, 1], m: 'fur' }), cap(C.body, [0, 1.98, 0.85], [0, 2.52, 1.42], 0.32, 0.2, { b: 'neck', k: 0.2 }),
          // a long skull between wolf and dragon
          ell(C.body, 0, 2.66, 1.62, 0.22, 0.19, 0.27, { b: 'head', k: 0.1 }), cap(C.body, [0, 2.62, 1.8], [0, 2.52, 2.32], 0.13, 0.072, { b: 'head', k: 0.09 }), ell(C.body2, 0, 2.55, 2.38, 0.06, 0.045, 0.05, { b: 'head', k: 0.03, m: 'gloss' }), cap(C.body2, [0, 2.46, 1.78], [0, 2.41, 2.24], 0.085, 0.04, { b: 'jaw', k: 0.03 }), both((s) => ell(C.body, s * 0.13, 2.74, 1.8, 0.07, 0.045, 0.14, { b: 'head', k: 0.04, rot: [0.15, s * 0.25, -s * 0.3] })),
          both((s) => [range(4, (i, t) => tube(C.eye, [[s * (0.085 - t * 0.03), 2.5 - t * 0.02, 1.95 + t * 0.32], [s * (0.09 - t * 0.03), 2.41 - t * 0.0, 1.97 + t * 0.32]], [0.018, 0.001], { b: 'head', m: 'gloss', sides: 5 })),
            // horns that curl like the thin moon, and moth feelers between them
            tube(C.claw, [[s * 0.13, 2.8, 1.56], [s * 0.34, 3.06, 1.28], [s * 0.42, 3.4, 1.16], [s * 0.3, 3.7, 1.28], [s * 0.1, 3.82, 1.42]], [0.075, 0.065, 0.048, 0.028, 0.002], { b: 'head', m: 'horn', c2: C.moon, ridge: 0.12, ridges: 11, seg: 28 }),
            tube(C.edge, [[s * 0.07, 2.83, 1.72], [s * 0.3, 3.1, 1.9], [s * 0.62, 3.2, 1.92], [s * 0.86, 3.05, 1.8]], [0.018, 0.014, 0.004], { b: 'head', sides: 5, seg: 14 }), range(12, (i, t) => { const p = path([[s * 0.07, 2.83, 1.72], [s * 0.3, 3.1, 1.9], [s * 0.62, 3.2, 1.92], [s * 0.86, 3.05, 1.8]], 0.2 + t * 0.78); return [-1, 1].map((d) => blade(C.edge, p, add(p, [s * 0.05, d * 0.13 * (1 - t * 0.5), -0.06]), 0.016, { shape: 'leaf', n: [0, 0, 1], c2: C.wing3, b: 'head', th: 0.005, seg: 4, emit2: 0.5 })); }),
            blade(C.body, [s * 0.16, 2.78, 1.48], [s * 0.36, 3.04, 1.08], 0.085, { shape: 'leaf', n: [s * 0.7, 0.2, 0.7], c2: C.edge, b: 'head', cup: 0.4, th: 0.025 })]),
          // the mane is night air
          ruff([C.body, C.body2, C.wing2], [0, 2.48, 1.36], [0, 0.62, 0.78], { n: 21, r0: 0.17, len: 0.66, w: 0.095, lay: -0.72, b: 'neck', c2: C.edge, g: [0.5, 1.1], m: 'star', jit: 0.2 }), ruff([C.body2, C.body], [0, 2.2, 1.08], [0, 0.6, 0.8], { n: 21, r0: 0.24, len: 0.74, w: 0.11, lay: -0.75, b: 'neck', c2: C.wing2, g: [0.5, 1.1], m: 'star', seed: 5, jit: 0.2 }),
          tufts(C.body2, range(9, (i, t) => [[(i % 2 ? 1 : -1) * 0.1 * (i > 0 ? 1 : 0), 1.86 - t * 0.35, 1.18 - t * 0.55], [(i % 2 ? 1 : -1) * 0.07, -0.36, 0.03]]), 0.09, 'body', { c2: C.edge, g: [0.6, 1.2] }),
          // a coat of long night fur down the back, on the shoulders, the haunches and the breast
          range(34, (i, t) => { const z = 0.6 - t * 1.65, sd = [0, 1, -1][i % 3] * 0.13, y = 2.27 - 0.24 * t - Math.abs(sd) * 0.3; return blade([C.body, C.wing2, C.body2][i % 3], [sd, y - 0.05, z], [sd * 2.1, y + 0.13, z - 0.42], 0.085, { shape: 'tuft', n: [sd * 2, 1, 0.3], c2: C.edge, g: [0.45, 1.15], b: 'body', m: 'star', th: 0.02, seg: 6, curl: -0.1 }); }),
          both((s) => [[[0.3, 2.05, 0.7], 9, 0.5], [[0.28, 1.72, -0.8], 10, 0.46]].map(([p, n, l]) => range(n, (i, t) => { const a = -1.3 + t * 2.6, q = add(mir(s, p), [s * 0.1, Math.cos(a) * 0.12, Math.sin(a) * 0.17]); return blade(i % 2 ? C.body : C.wing2, q, add(q, [s * 0.1, -l * (0.62 + 0.2 * (i % 3) / 2), -l * 0.45]), 0.085, { shape: 'tuft', n: [s, 0.35, 0.1], c2: C.edge, g: [0.45, 1.15], b: 'body', m: 'star', th: 0.02, seg: 6 }); }))),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.78 : -0.9; return [beastLeg(C.body, n, sx, F, { at: [0.36, z], h: 1.5, r: 0.155, c2: C.body2 }), paw(C.body2, [sx * 0.36, 0, z + 0.02], 0.15, n, { claw: C.claw }),
            // shadow rises from its steps like smoke
            range(7, (i, t) => { const a = i / 7 * 6.28 + sx; const p = [sx * 0.36 + Math.sin(a) * 0.1, 0.26, z + Math.cos(a) * 0.1]; return blade(C.body2, p, add(p, [Math.sin(a) * 0.1, 0.38 + 0.14 * R(), Math.cos(a) * 0.1 - 0.12]), 0.065, { shape: 'flame', n: [Math.sin(a), 0, Math.cos(a)], c2: C.edge, b: n, th: 0.015, seg: 7, emit2: 0.45, sweep: 0.12 }); })]; }),
          // wings of a night moth, a galaxy in their hem
          both((s) => { const w = 'w' + L(s), v = 'v' + L(s); return [mothWing(s, F1, w, wingAt.sh), mothWing(s, F2, v, [0.28, 2.0, 0.0]),
            range(4, (i) => { const e = path(F1, i / 3 * 0.97 + 0.01); return tube(C.bone, [mir(s, wingAt.sh), mir(s, add(lerp3(wingAt.sh, e, 0.5), [0, 0.04, 0.2])), mir(s, lerp3(wingAt.sh, e, 0.97))], [0.075 - i * 0.01, 0.045, 0.006], { b: w, c2: C.wing3, m: 'fur', emit2: 0.3, sides: 6, seg: 14 }); }),
            range(3, (i) => { const e = path(F2, i / 2 * 0.9 + 0.05); return tube(C.bone, [mir(s, [0.28, 2.0, 0]), mir(s, add(lerp3([0.28, 2, 0], e, 0.5), [0, 0.03, 0.2])), mir(s, lerp3([0.28, 2, 0], e, 0.95))], [0.05, 0.035, 0.005], { b: v, c2: C.wing3, m: 'fur', emit2: 0.3, sides: 6, seg: 12 }); }),
            spot(s, [2.02, 3.62, -0.4], 0.32, w, [-0.25, 0.1, 1]), spot(s, [1.52, 1.72, -0.93], 0.2, v, [-0.3, 0.1, 1]),
            range(13, (i, t) => { const e = path(F1, 0.03 + t * 0.94), p = lerp3(wingAt.sh, e, 0.72 + 0.1 * Math.sin(i * 2.1)); return starGem(C.moon, mir(s, add(p, [0, 0, 0.12])), 0.045 + 0.035 * R(), w, { n: 4, fat: 0.22, emit: 1.1, f: [-0.2 * s, 0.1, 1] }); }),
            ruff([C.body, C.wing2], mir(s, [0.3, 2.2, 0.28]), [s * 0.7, 0.5, 0.1], { n: 13, r0: 0.09, len: 0.4, w: 0.08, lay: 0.6, b: 'body', c2: C.edge, m: 'star', seed: 3 + s })]; }),
          // an eclipse stands behind its head
          blade(C.dark, [0, 2.5, 1.08], [0, 3.62, 1.08], 0.56, { shape: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), n: [0, 0, 1], b: 'halo', th: 0.03, seg: 26, m: 'star' }), halo(C.moon, [0, 3.06, 1.08], 0.57, 0.028, 'halo', { emit: 1.3, seg: 40 }), halo(C.cor, [0, 3.06, 1.07], 0.63, 0.018, 'halo', { emit: 0.8, seg: 40 }),
          ringOf(28, (a, i) => { const l = i % 4 === 0 ? 0.5 : i % 2 ? 0.17 : 0.28, d = [Math.sin(a), Math.cos(a), 0]; return blade(C.cor, add([0, 3.06, 1.06], d, 0.6), add([0, 3.06, 1.04], d, 0.62 + l), 0.045, { shape: 'spike', n: [0, 0, 1], c2: C.wing3, b: 'halo', emit: 1.0, emit2: 0.2, th: 0.01, seg: 5 }); }),
          // a tail that thins out into stars
          chain(C.body, tailP, 0.2, 0.05, (i) => ({ b: T.names[Math.min(i, 3)], k: 0.1 })), range(30, (i, t) => { const u = 0.12 + t * 0.88, p = path(tailP, u), a = i * 2.4, l = 0.3 + 0.34 * Math.sin(u * 3); return blade([C.body2, C.body, C.wing2][i % 3], p, add(p, [Math.sin(a) * 0.2 * l * 1.6, Math.cos(a) * 0.28 * l, -l]), 0.085, { shape: 'tuft', n: [Math.sin(a), Math.cos(a), 0], c2: C.wing3, g: [0.45, 1.1], b: T.names[Math.min(3, Math.floor(u * 4))], m: 'star', th: 0.02, seg: 7, emit2: 0.3 }); }), range(8, (i) => starGem(C.moon, add(path(tailP, 0.86 + i * 0.017), [0.1 * Math.sin(i * 2.4) + i * 0.05, 0.16 * Math.cos(i * 1.9), -0.2 - i * 0.06]), 0.05 - i * 0.003, 'tail4', { n: 4, fat: 0.22, emit: 1.1 })),
        ],
        decals: [eyes('head', [0, 2.66, 1.66], 0.62, 0.06, 0.075, { style: 'glow', iris: '#ffe9a8', emit: 1.4 })],
      };
    },
  },
};
