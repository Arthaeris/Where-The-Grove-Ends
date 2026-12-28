/* Project Wonder — creatures/forms/echo.js : the creatures of echo */
import { L, eyes, cheeks, nose, smile, mouthLine, openMouth, legs4, chain, add, lerp3, unit, cross, range, ringOf, mir, path, quadRig, bipedRig, rope, paw, leg, talon, wingF, ruff, tufts, halo, starGem, ell, cap, box, leaf, both, tube, blade, web, gem, lathe, orb } from '../parts.js';

export const FORMS = {
  trillet: {
    element: 'echo', stage: 1, next: 'arpeggi', plan: 'hop', speed: 1.7, habitat: ['meadow', 'forest', 'grass', 'plot'], awake: 'day',
    colors: { down: '#6fd0bb', down2: '#3f9c94', belly: '#fbf0d2', beak: '#f0a948', silver: '#e6eef5', silver2: '#9fb3c6', cheek: '#ff9fa0', feet: '#e8964a', dark: '#173039' },
    build: (C) => ({
      bones: { body: { p: [0, 0.32, 0] }, armL: { p: [-0.25, 0.4, 0], parent: 'body' }, armR: { p: [0.25, 0.4, 0], parent: 'body' }, footL: { p: [-0.1, 0.07, 0.04], parent: 'body' }, footR: { p: [0.1, 0.07, 0.04], parent: 'body' }, fork: { p: [0, 0.66, -0.02], parent: 'body', mo: [['z', 0.07, 9], ['x', 0.05, 1.7]] }, tail: { p: [0, 0.26, -0.24], parent: 'body' } }, mat: 'fur',
      prims: [
        // a round chick with a tuning fork for a head feather; it hums an A and is very proud of it
        ell(C.down, 0, 0.37, 0, 0.29, 0.29, 0.27, { b: 'body', c2: C.down2, gd: [0, 0.3, -1], gr: [0.45, 1] }), ell(C.belly, 0, 0.29, 0.13, 0.215, 0.2, 0.15, { paint: 1, soft: 0.02, rough: 0.03 }), ell(C.belly, 0, 0.47, 0.18, 0.2, 0.1, 0.12, { paint: 1, soft: 0.02, rough: 0.02 }),
        tube(C.beak, [[0, 0.4, 0.24], [0, 0.4, 0.33], [0, 0.385, 0.38]], [0.056, 0.036, 0.003], { b: 'body', m: 'gloss', flat: 0.8 }),
        // the fork
        tube(C.silver, [[0, 0.63, -0.01], [0, 0.75, -0.02]], [0.022, 0.018], { b: 'fork', m: 'gloss' }), tube(C.silver, [[-0.075, 1.02, -0.02], [-0.075, 0.84, -0.02], [-0.045, 0.765, -0.02], [0, 0.745, -0.02], [0.045, 0.765, -0.02], [0.075, 0.84, -0.02], [0.075, 1.02, -0.02]], 0.021, { b: 'fork', m: 'gloss', seg: 32, c2: C.silver }), both((s) => [halo(C.down, [s * 0.075, 0.98, -0.02], 0.05, 0.007, 'fork', { f: [0, 1, 0], emit: 0.7 }), blade(C.down2, [s * 0.04, 0.635, 0.0], [s * 0.15, 0.74, -0.05], 0.034, { shape: 'tuft', b: 'fork', m: 'fur', curl: 0.2, th: 0.014, c2: C.down })]),
        both((s) => range(3, (i, t) => blade([C.down2, C.down, C.down2][i], [s * 0.245, 0.45 - t * 0.05, 0.03 - t * 0.02], [s * (0.36 - t * 0.02), 0.29 - t * 0.06, -0.05 - t * 0.07], 0.062, { shape: 'feather', n: [s, 0.4, 0.4], b: 'arm' + L(s), th: 0.016, m: 'fur', rim: i === 0 ? C.silver : undefined }))),
        range(3, (i, t) => blade(C.down2, [0, 0.29, -0.23], [(t - 0.5) * 0.2, 0.42, -0.42], 0.04, { shape: 'feather', n: [0, 1, 0.8], b: 'tail', c2: C.silver, th: 0.01 })),
        both((s) => [tube(C.feet, [[s * 0.1, 0.12, 0.02], [s * 0.1, 0.03, 0.03]], 0.02, { b: 'foot' + L(s) }), [-0.5, 0, 0.5].map((a) => tube(C.feet, [[s * 0.1, 0.028, 0.03], [s * 0.1 + Math.sin(a) * 0.075, 0.014, 0.03 + Math.cos(a) * 0.075]], [0.019, 0.014], { b: 'foot' + L(s), sides: 6 }))]),
      ],
      decals: [eyes('body', [0, 0.42, 0], 0.5, 0.12, 0.05, { b: 'body', style: 'bead', c: C.dark, wide: 0.95 }), cheeks('body', [0, 0.4, 0], 0.72, -0.04, [0.044, 0.03, 0.012], C.cheek)],
    }),
  },
  arpeggi: {
    element: 'echo', stage: 2, next: 'lyrasol', evo: { by: 'grow' }, plan: 'biped', speed: 2.6, habitat: ['forest', 'meadow'], awake: 'day',
    colors: { body: '#3fb0a4', body2: '#1f6f78', belly: '#fbf0d2', beak: '#f0a948', gold: '#f0c257', gold2: '#b57b22', string: '#fff6cf', wing: '#2b8a90', tip: '#f6d98a', feet: '#c8803a', dark: '#12262e', cheek: '#ff9f8e' },
    build: (C) => ({
      bones: bipedRig(0.08, 0.5, [0, 0.72, 0], [0.16, 0.86, 0.02], { neck: { p: [0, 0.86, 0.1], parent: 'body' }, head: { p: [0, 1.14, 0.16], parent: 'neck' }, crest: { p: [0, 1.26, 0.14], parent: 'head', mo: ['x', 0.08, 2] }, tail: { p: [0, 0.68, -0.22], parent: 'body' }, lyre: { p: [0, 0.74, -0.34], parent: 'tail', mo: ['x', 0.05, 1.5] } }), mat: 'fur',
      prims: [
        // slim and restless; its tail feathers have started to bend towards each other, and three strings have grown between them
        ell(C.body, 0, 0.74, 0.0, 0.155, 0.17, 0.225, { b: 'body', rot: [-0.45, 0, 0], c2: C.body2, gd: [0, 0.2, -1] }), ell(C.belly, 0, 0.72, 0.13, 0.11, 0.17, 0.1, { paint: 1, soft: 0.025, rough: 0.025 }),
        cap(C.body, [0, 0.84, 0.1], [0, 1.12, 0.16], 0.092, 0.07, { b: 'neck', k: 0.1 }), cap(C.belly, [0, 0.82, 0.2], [0, 1.02, 0.24], 0.06, 0.035, { paint: 1, soft: 0.02, rough: 0.015 }),
        ell(C.body, 0, 1.18, 0.17, 0.115, 0.105, 0.12, { b: 'head', k: 0.05 }), ell(C.body2, 0, 1.25, 0.12, 0.11, 0.07, 0.13, { paint: 1, soft: 0.03, rough: 0.012 }),
        tube(C.beak, [[0, 1.17, 0.26], [0, 1.165, 0.37], [0, 1.14, 0.45]], [0.036, 0.022, 0.002], { b: 'head', m: 'gloss' }), tube(C.beak, [[0, 1.15, 0.26], [0, 1.125, 0.37]], [0.022, 0.003], { b: 'head', m: 'gloss' }),
        range(4, (i, t) => [blade(C.body2, [0, 1.26, 0.18 - t * 0.09], [0.0, 1.46 - t * 0.03, 0.12 - t * 0.24], 0.018, { shape: 'tuft', n: [1, 0, 0], b: 'crest', th: 0.008 }), orb(C.gold, [0, 1.47 - t * 0.03, 0.115 - t * 0.245], 0.02, { b: 'crest', m: 'gloss', sides: 9 })]),
        both((s) => wingF(s, { sh: [0.13, 0.9, 0.08], el: [0.22, 0.86, -0.04], wr: [0.235, 0.78, -0.06], tip: [0.22, 0.7, -0.14] }, { c: C.wing, c2: C.tip, cov: C.body, cov2: C.wing, n: 8, len: 0.36, back: [0.02, -0.35, -1], up: [1, 0.35, 0.1], b: 'arm' + L(s), rim: C.gold, g: [0.6, 1] })),
        // the young lyre
        both((s) => [blade(C.body2, [s * 0.03, 0.72, -0.18], [s * 0.2, 1.28, -0.6], 0.06, { shape: 'feather', n: [0, 0.6, 1], c2: C.gold, g: [0.3, 0.9], b: 'lyre', sweep: s * -0.1, vein: C.gold2, th: 0.02 }), tube(C.gold, [[s * 0.02, 0.72, -0.2], [s * 0.22, 0.86, -0.38], [s * 0.2, 1.08, -0.52], [s * 0.17, 1.3, -0.62], [s * 0.27, 1.4, -0.65], [s * 0.3, 1.32, -0.64], [s * 0.26, 1.29, -0.62]], [0.024, 0.026, 0.022, 0.02, 0.018, 0.014, 0.008], { b: 'lyre', m: 'gloss', seg: 40, c2: C.gold })]),
        tube(C.gold, [[-0.175, 1.24, -0.59], [0, 1.26, -0.59], [0.175, 1.24, -0.59]], 0.014, { b: 'lyre', m: 'gloss' }), [-0.07, 0, 0.07].map((x) => tube(C.string, [[x * 0.5, 0.78, -0.26], [x, 1.25, -0.59]], 0.007, { b: 'lyre', emit: 0.8, sides: 5 })), range(3, (i, t) => blade(C.body2, [0, 0.68, -0.2], [(t - 0.5) * 0.22, 0.6, -0.52], 0.045, { shape: 'feather', n: [0, 1, 0], b: 'tail', c2: C.tip, th: 0.01 })),
        both((s) => [cap(C.body, [s * 0.075, 0.62, 0.0], [s * 0.085, 0.45, 0.03], 0.068, 0.034, { b: 'leg' + L(s), k: 0.05 }), tube(C.feet, [[s * 0.085, 0.47, 0.03], [s * 0.09, 0.24, -0.04], [s * 0.09, 0.05, 0.02]], [0.024, 0.017, 0.02], { b: 'leg' + L(s), m: 'scale' }), talon(C.feet, [s * 0.09, 0.05, 0.02], 0.1, 'leg' + L(s))]),
      ],
      decals: [eyes('head', [0, 1.185, 0.17], 0.8, 0.08, 0.034, { style: 'gloss', c: C.dark, iris: '#7ff0dc', wide: 0.95 }), cheeks('head', [0, 1.17, 0.17], 1.0, -0.2, [0.026, 0.018, 0.008], C.cheek)],
    }),
  },
  lyrasol: {
    element: 'echo', stage: 3, evo: { by: 'grow' }, plan: 'biped', speed: 2.2, habitat: ['forest', 'meadow'], awake: 'any',
    colors: { body: '#1f8f8e', body2: '#0f4a5c', belly: '#fbeecb', beak: '#f0b04c', gold: '#f8c95a', gold2: '#b8741d', string: '#fff8d8', plume: '#17697a', plume2: '#7af0dc', tip: '#ffe3a0', feet: '#a8672c', gem: '#ff7f8e', dark: '#0d2029' },
    build: (C) => {
      const arm = (s) => [[0.04, 1.0, -0.3], [0.38, 1.12, -0.5], [0.62, 1.5, -0.68], [0.56, 1.96, -0.8], [0.4, 2.3, -0.86], [0.46, 2.58, -0.9], [0.68, 2.66, -0.9], [0.8, 2.52, -0.88], [0.72, 2.4, -0.86], [0.63, 2.46, -0.86]].map((p) => mir(s, p));
      return {
        bones: bipedRig(0.13, 0.74, [0, 1.06, 0], [0.24, 1.3, 0.04], { neck: { p: [0, 1.28, 0.16], parent: 'body' }, head: { p: [0, 1.76, 0.24], parent: 'neck' }, crest: { p: [0, 1.92, 0.22], parent: 'head', mo: ['x', 0.06, 1.8] }, tail: { p: [0, 1.0, -0.3], parent: 'body' }, lyre: { p: [0, 1.0, -0.34], parent: 'tail', mo: ['x', 0.03, 1.2] }, plumeL: { p: [-0.1, 0.95, -0.36], parent: 'tail', mo: [['y', 0.06, 1.1], ['x', 0.04, 1.4]] }, plumeR: { p: [0.1, 0.95, -0.36], parent: 'tail', mo: [['y', -0.06, 1.1], ['x', 0.04, 1.4]] } }), mat: 'fur',
        prims: [
          // the lyre has closed: a harp of gold taller than itself, strung with light. When it fans its tail, the whole valley holds its breath
          ell(C.body, 0, 1.08, 0.02, 0.23, 0.25, 0.33, { b: 'body', rot: [-0.45, 0, 0], c2: C.body2, gd: [0, 0.2, -1] }), ell(C.body, 0, 1.18, 0.14, 0.2, 0.2, 0.19, { b: 'body', k: 0.1 }),
          cap(C.body, [0, 1.24, 0.16], [0, 1.74, 0.25], 0.135, 0.09, { b: 'neck', k: 0.12, c2: C.body2 }), ell(C.body, 0, 1.82, 0.27, 0.14, 0.125, 0.15, { b: 'head', k: 0.06 }), ell(C.body2, 0, 1.9, 0.2, 0.14, 0.09, 0.17, { paint: 1, soft: 0.03, rough: 0.012 }),
          ruff([C.belly, C.tip], [0, 1.36, 0.17], [0, 1, 0.12], { n: 13, r0: 0.125, len: 0.36, w: 0.07, lay: 0.85, shape: 'feather', b: 'body', a0: 0.55, a1: 5.73, c2: C.gold, g: [0.6, 1.1] }), ruff([C.belly], [0, 1.47, 0.19], [0, 1, 0.1], { n: 13, r0: 0.105, len: 0.27, w: 0.06, lay: 0.82, shape: 'feather', b: 'neck', seed: 7 }), ruff([C.body, C.plume], [0, 1.58, 0.21], [0, 1, 0.1], { n: 13, r0: 0.092, len: 0.23, w: 0.055, lay: 0.84, shape: 'feather', b: 'neck', seed: 5, c2: C.plume2, g: [0.7, 1.3] }),
          tube(C.beak, [[0, 1.81, 0.38], [0, 1.8, 0.53], [0, 1.75, 0.64]], [0.05, 0.03, 0.002], { b: 'head', m: 'gloss', c2: C.gold2 }), tube(C.beak, [[0, 1.78, 0.38], [0, 1.745, 0.53]], [0.03, 0.003], { b: 'head', m: 'gloss' }), gem(C.gem, [0, 1.905, 0.355], [0, 1.94, 0.4], 0.032, { cut: 'brill', sides: 8, b: 'head', m: 'crystal', emit: 0.35 }),
          // crest: a run of notes, high to low
          range(7, (i, t) => { const e = [Math.sin((t - 0.5) * 2.2) * 0.22, 2.24 - Math.abs(t - 0.5) * 0.26, 0.1 - Math.abs(t - 0.5) * 0.05]; return [tube(C.gold, [[Math.sin((t - 0.5) * 2) * 0.05, 1.92, 0.21], [e[0] * 0.55, 2.1, 0.19], e], [0.011, 0.009, 0.006], { b: 'crest', m: 'gloss', sides: 5 }), blade(C.plume2, e, add(e, [0.07, 0.035, -0.02]), 0.03, { b: 'crest', shape: 'leaf', n: [0, 0, 1], th: 0.012, c2: C.tip }), orb(C.gold, e, [0.034, 0.026, 0.026], { b: 'crest', m: 'gloss', rot: [0, 0, 0.4], sides: 10 })]; }),
          both((s) => wingF(s, { sh: [0.2, 1.34, 0.12], el: [0.33, 1.27, -0.06], wr: [0.35, 1.14, -0.1], tip: [0.33, 1.0, -0.22] }, { c: C.plume, c2: C.plume2, cov: C.body2, cov2: C.plume, cov3: C.body, n: 10, len: 0.52, back: [0.02, -0.4, -1], up: [1, 0.35, 0.1], b: 'arm' + L(s), rim: C.gold, g: [0.5, 1] })),
          // the harp
          both((s) => [tube(C.gold, arm(s), [0.045, 0.055, 0.052, 0.046, 0.04, 0.036, 0.032, 0.026, 0.02, 0.012], { b: 'lyre', m: 'gloss', seg: 64, sides: 10, c2: C.gold }), orb(C.gem, arm(s)[9], 0.032, { b: 'lyre', m: 'crystal', emit: 0.4 }),
            // leaf-like ornaments along the frame
            [[2, 0.2, 0.1], [3, 0.17, 0.12], [4, 0.13, 0.12]].map(([i, x, y]) => blade(C.gold, arm(s)[i], add(arm(s)[i], mir(s, [x, y, -0.03])), 0.05, { b: 'lyre', shape: 'leaf', n: [0, 0, 1], m: 'gloss', c2: C.gold2, curl: 0.2, th: 0.016 })),
            // broad outer plumes with an eye at the end
            [[0.98, 1.28, 0.115], [1.02, 1.72, 0.12], [0.88, 2.12, 0.11]].map(([x, y, w], i) => { const a = [s * 0.08, 0.98, -0.36 - i * 0.02], e = [s * x, y, -0.78 - i * 0.08]; return [blade(C.plume, a, e, w, { shape: (t) => 0.22 + 0.78 * Math.pow(Math.sin(Math.min(1, t * 1.04) * Math.PI * 0.5), 2.4) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.8) / 0.2), 2))), n: [0, 0.35, 1], c2: C.plume2, g: [0.3, 1], bow: 0.05, sweep: s * -0.14, b: 'plume' + L(s), rim: C.tip, vein: C.gold, th: 0.014, seg: 18 })]; })]),
          tube(C.gold, [[-0.5, 2.14, -0.84], [-0.25, 2.19, -0.83], [0, 2.16, -0.82], [0.25, 2.19, -0.83], [0.5, 2.14, -0.84]], [0.026, 0.034, 0.04, 0.034, 0.026], { b: 'lyre', m: 'gloss', seg: 24 }), gem(C.gem, [0, 2.2, -0.82], [0, 2.38, -0.82], 0.055, { cut: 'double', b: 'lyre', m: 'crystal', emit: 0.35 }), both((s) => blade(C.gold, [s * 0.04, 2.2, -0.82], [s * 0.2, 2.32, -0.82], 0.045, { b: 'lyre', m: 'gloss', n: [0, 0, 1], curl: 0.1, th: 0.014 })),
          range(7, (i, t) => { const x = (t - 0.5) * 0.76, y = 1.12 + Math.abs(t - 0.5) * 0.14; return [tube(C.string, [[x * 0.62, y, -0.46 - Math.abs(t - 0.5) * 0.08], [x, 2.165, -0.83]], 0.0095, { b: 'lyre', emit: 0.95, sides: 5 }), orb(C.gold2, [x, 2.165, -0.8], 0.018, { b: 'lyre', m: 'gloss', sides: 8 })]; }), tube(C.gold, [[-0.32, 1.12, -0.52], [0, 1.08, -0.44], [0.32, 1.12, -0.52]], [0.03, 0.05, 0.03], { b: 'lyre', m: 'gloss' }),
          range(5, (i, t) => blade(C.plume, [0, 0.96, -0.3], [(t - 0.5) * 0.5, 0.62 - Math.sin(t * Math.PI) * 0.1, -0.84], 0.075, { shape: 'feather', n: [0, 1, 0.2], b: 'tail', c2: C.plume2, th: 0.012, rim: C.gold, rimU: 0.95 })),
          both((s) => [cap(C.body2, [s * 0.12, 0.92, 0], [s * 0.135, 0.66, 0.05], 0.115, 0.052, { b: 'leg' + L(s), k: 0.07 }), tube(C.feet, [[s * 0.135, 0.7, 0.05], [s * 0.14, 0.36, -0.06], [s * 0.14, 0.08, 0.03]], [0.038, 0.026, 0.03], { b: 'leg' + L(s), m: 'scale' }), halo(C.gold, [s * 0.14, 0.34, -0.05], 0.036, 0.011, 'leg' + L(s), { f: [0, 1, 0], emit: 0, m: 'gloss' }), talon(C.feet, [s * 0.14, 0.075, 0.03], 0.15, 'leg' + L(s))]),
        ],
        decals: [eyes('head', [0, 1.83, 0.27], 0.85, 0.05, 0.038, { style: 'gloss', c: C.dark, iris: C.plume2, lid: 0.34, lidC: C.body2, wide: 1.05 })],
      };
    },
  },
  tamarimba: {
    element: 'echo', stage: 1, next: ['timpanzee', 'gongorilla'], plan: 'biped', speed: 2.2, habitat: ['forest', 'meadow', 'plot'], awake: 'day',
    colors: { fur: '#c9793b', fur2: '#8d4a26', cream: '#ffe7c0', face: '#5a3648', hair: '#fff3dc', b1: '#ee6a50', b2: '#f5b23e', b3: '#6cc37a', b4: '#4fa9d8', b5: '#9a78e0', wood: '#7a4a2c', felt: '#f7e9ff', dark: '#231320' },
    build: (C) => {
      const bars = [C.b1, C.b2, C.b3, C.b4, C.b5], tail = [[0, 0.34, -0.14], [0, 0.26, -0.34], [0.03, 0.42, -0.52], [0.06, 0.72, -0.5], [0.1, 0.96, -0.36]];
      return {
        bones: bipedRig(0.09, 0.22, [0, 0.38, 0], [0.14, 0.5, 0.03], { head: { p: [0, 0.62, 0.06], parent: 'body' }, earL: { p: [-0.2, 0.7, 0.04], parent: 'head' }, earR: { p: [0.2, 0.7, 0.04], parent: 'head' }, tuft: { p: [0, 0.86, 0.04], parent: 'head' }, tail: { p: [0, 0.34, -0.14], parent: 'body' }, tail2: { p: [0.03, 0.42, -0.5], parent: 'tail', mo: ['x', 0.25, 2.4] }, tail3: { p: [0.07, 0.74, -0.5], parent: 'tail2', mo: ['x', 0.3, 2.4, -0.6] } }), mat: 'fur',
        prims: [
          // five wooden bars grow along its back, and its tail is the mallet: it plays itself when it walks
          ell(C.fur, 0, 0.38, 0, 0.15, 0.18, 0.14, { b: 'body', c2: C.fur2, gd: [0, 0, -1] }), ell(C.cream, 0, 0.37, 0.1, 0.1, 0.13, 0.07, { paint: 1, soft: 0.02, rough: 0.02 }),
          both((s) => [cap(C.fur, [s * 0.09, 0.27, 0.02], [s * 0.12, 0.07, 0.03], 0.066, 0.045, { b: 'leg' + L(s), k: 0.04 }), ell(C.face, s * 0.125, 0.04, 0.08, 0.05, 0.036, 0.085, { b: 'leg' + L(s), k: 0.02 }), cap(C.fur, [s * 0.13, 0.49, 0.03], [s * 0.24, 0.37, 0.08], 0.045, 0.036, { b: 'arm' + L(s), k: 0.04 }), cap(C.fur, [s * 0.24, 0.37, 0.08], [s * 0.25, 0.25, 0.16], 0.036, 0.034, { b: 'arm' + L(s), k: 0.02 }), ell(C.face, s * 0.25, 0.225, 0.18, 0.04, 0.042, 0.04, { b: 'arm' + L(s), k: 0.015 })]),
          ell(C.fur, 0, 0.7, 0.05, 0.21, 0.185, 0.18, { b: 'head', k: 0.05 }), ell(C.face, 0, 0.67, 0.14, 0.155, 0.13, 0.11, { paint: 1, soft: 0.012 }), ell(C.face, 0, 0.62, 0.2, 0.085, 0.058, 0.055, { b: 'head', k: 0.04 }),
          both((s) => [ell(C.face, s * 0.215, 0.7, 0.03, 0.05, 0.062, 0.028, { b: 'ear' + L(s), k: 0.02 }), ruff([C.hair, C.cream], [s * 0.15, 0.66, 0.07], [s * 0.7, 0, 0.7], { n: 9, r0: 0.05, len: 0.16, w: 0.045, lay: -0.1, b: 'head', a0: s > 0 ? 0.3 : -3.2, a1: s > 0 ? 3.2 : -0.3, m: 'fur' })]),
          // the shock of white hair
          range(9, (i, t) => { const a = (t - 0.5) * 2.4; return blade(i % 2 ? C.cream : C.hair, [Math.sin(a) * 0.1, 0.83, 0.07 - (i % 2) * 0.05], [Math.sin(a) * 0.27, 0.9 + Math.cos(a) * 0.17, -0.02 - (i % 2) * 0.09], 0.05, { shape: 'tuft', b: 'tuft', m: 'fur', curl: -0.15, th: 0.02, n: [0, 0.3, 1] }); }),
          // the marimba on its back
          both((s) => tube(C.wood, [[s * 0.07, 0.56, -0.115], [s * 0.085, 0.4, -0.2], [s * 0.07, 0.24, -0.16]], 0.014, { b: 'body', m: 'gloss' })), bars.map((c, i) => { const t = i / 4; return box(c, 0, 0.555 - t * 0.3, -0.155 - 0.065 * Math.sin((0.15 + t * 0.75) * Math.PI), 0.16 - t * 0.045, 0.024, 0.018, 0.01, { rot: [0.5 - t * 1.0, 0, 0], b: 'body', k: 0.001, m: 'gloss' }); }),
          // the mallet
          tube(C.fur, tail, [0.032, 0.03, 0.026, 0.024, 0.022], { b: ['tail', 'tail2', 'tail3', 'tail3'], m: 'fur', c2: C.fur2, seg: 30 }), orb(C.felt, [0.11, 1.01, -0.33], [0.082, 0.075, 0.082], { b: 'tail3', m: 'cloud' }), halo(C.b1, [0.105, 0.955, -0.355], 0.032, 0.014, 'tail3', { f: [0.1, 1, 0.4], emit: 0 }),
        ],
        decals: [eyes('head', [0, 0.69, 0.08], 0.46, 0.06, 0.05, { style: 'jewel', c: C.dark, iris: '#e08a2c', iris2: '#ffe08a' }), openMouth('head', [0, 0.62, 0.17], -0.35, 0.03), nose('head', [0, 0.635, 0.19], 0.15, [0.02, 0.012, 0.01], '#2a1420')],
      };
    },
  },
  timpanzee: {
    element: 'echo', stage: 2, evo: { by: 'joy' }, plan: 'biped', speed: 2.4, habitat: ['forest', 'meadow', 'path'], awake: 'day',
    colors: { fur: '#7a4a30', fur2: '#4d2c20', face: '#f0c49a', cream: '#fff0d0', copper: '#d9824a', copper2: '#8f4526', skin: '#fff6e4', brass: '#f6cf62', brass2: '#b9862a', red: '#e0503e', blue: '#3f8fc8', hair: '#fff3dc', dark: '#231320' },
    build: (C) => {
      const cymbal = (s) => [lathe(C.brass, [s * 0.27, 1.38, 0.02], [s * 0.36, 1.4, 0.02], [[0.001, 0.9], [0.045, 0.85], [0.06, 0.35], [0.12, 0.2], [0.2, 0.0], [0.2, -0.06], [0.12, 0.05], [0.001, 0.1]], { b: 'ear' + L(s), m: 'gloss', sharp: 1, sides: 28, band: C.brass2, bands: 4 })];
      return {
        bones: bipedRig(0.17, 0.42, [0, 0.72, 0], [0.32, 1.06, 0], { head: { p: [0, 1.22, 0.05], parent: 'body' }, earL: { p: [-0.24, 1.38, 0.02], parent: 'head' }, earR: { p: [0.24, 1.38, 0.02], parent: 'head' }, tuft: { p: [0, 1.55, 0.02], parent: 'head' }, drum: { p: [0, 0.72, 0.1], parent: 'body', mo: ['s', 0.012, 7] } }), mat: 'fur',
        prims: [
          // a one-man band: a kettledrum for a belly, cymbals for ears, and it can't stop drumming because it is so pleased to see you
          ell(C.fur, 0, 0.86, -0.06, 0.33, 0.34, 0.27, { b: 'body', c2: C.fur2, gd: [0, 0, -1] }), ell(C.fur, 0, 0.58, -0.08, 0.3, 0.2, 0.25, { b: 'body', k: 0.12 }), 
          // the drum, tilted to the player
          lathe(C.copper, [0, 0.74, -0.08], [0, 0.82, 0.32], [[0.001, 0], [0.18, 0.04], [0.29, 0.3], [0.335, 0.7], [0.335, 1]], { b: 'drum', m: 'gloss', c2: C.copper, sides: 28, up: [0, 1, 0] }), lathe(C.skin, [0, 0.818, 0.31], [0, 0.826, 0.35], [[0.325, 0], [0.32, 0.8], [0.001, 1]], { b: 'drum', sharp: 1, sides: 28, up: [0, 1, 0] }), halo(C.red, [0, 0.818, 0.31], 0.338, 0.026, 'drum', { f: [0, 0.2, 1], emit: 0, m: 'gloss' }), ringOf(8, (a) => tube(C.brass, [[Math.sin(a) * 0.355, 0.818 + Math.cos(a) * 0.35, 0.325 - Math.cos(a) * 0.07], [Math.sin(a) * 0.345, 0.79 + Math.cos(a) * 0.34, 0.16 - Math.cos(a) * 0.07]], 0.016, { b: 'drum', m: 'gloss', sides: 6 })), starGem(C.blue, [0, 0.826, 0.352], 0.11, 'drum', { f: [0, 0.2, 1], emit: 0, fat: 0.24, m: 'skin' }), halo(C.blue, [0, 0.826, 0.35], 0.17, 0.008, 'drum', { f: [0, 0.2, 1], emit: 0 }),
          ell(C.fur, 0, 1.36, 0.02, 0.23, 0.215, 0.2, { b: 'head', k: 0.08 }), ell(C.face, 0, 1.36, 0.13, 0.175, 0.15, 0.1, { paint: 1, soft: 0.015 }), ell(C.face, 0, 1.27, 0.17, 0.15, 0.095, 0.095, { b: 'head', k: 0.06 }),
          both(cymbal), both((s) => ruff([C.hair, C.cream], [s * 0.19, 1.3, 0.05], [s, 0, 0.5], { n: 7, r0: 0.03, len: 0.14, w: 0.045, lay: 0.1, b: 'head', a0: s > 0 ? 1.2 : -3.4, a1: s > 0 ? 3.4 : -1.2, m: 'fur' })),
          range(7, (i, t) => { const a = (t - 0.5) * 1.6; return blade(i % 2 ? C.cream : C.hair, [Math.sin(a) * 0.09, 1.54, 0.06], [Math.sin(a) * 0.2, 1.66 + Math.cos(a) * 0.1, -0.02], 0.045, { shape: 'tuft', b: 'tuft', m: 'fur', curl: -0.2, th: 0.02 }); }),
          both((s) => [cap(C.fur, [s * 0.17, 0.52, -0.02], [s * 0.25, 0.26, 0.08], 0.12, 0.085, { b: 'leg' + L(s), k: 0.08 }), cap(C.fur, [s * 0.25, 0.26, 0.08], [s * 0.23, 0.09, 0.03], 0.082, 0.068, { b: 'leg' + L(s), k: 0.04 }), ell(C.face, s * 0.24, 0.055, 0.13, 0.085, 0.055, 0.15, { b: 'leg' + L(s), k: 0.03 }), [-1, 0, 1].map((k) => ell(C.face, s * 0.24 + k * 0.05, 0.05, 0.27 - Math.abs(k) * 0.015, 0.027, 0.028, 0.03, { b: 'leg' + L(s), k: 0.015 })),
            // long arms thrown up, with a mallet in each hand
            cap(C.fur, [s * 0.29, 1.07, 0.0], [s * 0.56, 0.95, 0.12], 0.095, 0.068, { b: 'arm' + L(s), k: 0.07 }), cap(C.fur, [s * 0.56, 0.95, 0.12], [s * 0.6, 1.26, 0.3], 0.066, 0.056, { b: 'arm' + L(s), k: 0.04 }), ell(C.face, s * 0.6, 1.32, 0.33, 0.066, 0.066, 0.06, { b: 'arm' + L(s), k: 0.02 }), halo(C.red, [s * 0.597, 1.24, 0.29], 0.06, 0.018, 'arm' + L(s), { f: [0.1 * s, 0.85, 0.5], emit: 0 }),
            tube(C.brass2, [[s * 0.68, 1.24, 0.38], [s * 0.57, 1.4, 0.34], [s * 0.36, 1.68, 0.3]], 0.015, { b: 'arm' + L(s), m: 'gloss' }), orb(C.cream, [s * 0.33, 1.72, 0.295], [0.078, 0.072, 0.078], { b: 'arm' + L(s), m: 'cloud' })]),
        ],
        decals: [eyes('head', [0, 1.38, 0.05], 0.42, 0.03, 0.05, { style: 'arc', c: C.dark, t: 0.01, arc: 1.2 }), openMouth('head', [0, 1.27, 0.12], -0.16, 0.062), nose('head', [0, 1.29, 0.13], 0.42, [0.026, 0.014, 0.012], '#c98a68'), cheeks('head', [0, 1.33, 0.06], 0.86, -0.08, [0.042, 0.028, 0.01], '#ff9c88')],
      };
    },
  },
  gongorilla: {
    element: 'echo', stage: 2, evo: { by: 'frustration' }, plan: 'quad', speed: 2, habitat: ['forest', 'rock'], awake: 'any',
    colors: { fur: '#3b3447', fur2: '#1f1b2a', back: '#c9d2dc', back2: '#8d99ab', face: '#4b3a46', bronze: '#c9873c', bronze2: '#6f3f1c', bronze3: '#f3c878', jade: '#4fc9a4', rope: '#a93a32', dark: '#120e18', glow: '#ffdf9a' },
    build: (C) => ({
      bones: quadRig(0.42, 1.15, 0.36, -0.4, [0, 1.1, 0], { head: { p: [0, 1.62, 0.42], parent: 'body' }, gong: { p: [0, 1.2, 0.5], parent: 'body', mo: [['s', 0.014, 11], ['x', 0.03, 1.4]] }, crest: { p: [0, 1.9, 0.3], parent: 'head' } }), mat: 'fur',
      prims: [
        // it hit itself on the chest once too often: now there is a bronze gong there, and one blow empties the forest of birds
        ell(C.fur, 0, 1.24, 0.12, 0.55, 0.5, 0.42, { b: 'body', c2: C.fur2, gd: [0, -1, 0] }), ell(C.fur, 0, 1.0, -0.3, 0.4, 0.4, 0.42, { b: 'body', k: 0.2 }), both((s) => ell(C.fur, s * 0.46, 1.42, 0.16, 0.26, 0.27, 0.26, { b: 'body', k: 0.12 })),
        ell(C.back, 0, 1.36, -0.42, 0.44, 0.42, 0.3, { paint: 1, soft: 0.05, rough: 0.05, c2: C.back2, gd: [0, -1, 0] }),
        both((s) => tufts(C.back, range(5, (i, t) => [[s * (0.1 + t * 0.42), 1.62 - t * 0.12, -0.12 - t * 0.02], [s * 0.05, -0.06, -0.26]]), 0.13, 'body', { c2: C.back2, n: [0, 1, 0.4] })),
        // the gong, hung on a red rope
        lathe(C.bronze, [0, 1.15, 0.44], [0, 1.19, 0.62], [[0.001, 0.1], [0.38, 0.1], [0.42, 0.25], [0.42, 0.6], [0.38, 0.75], [0.34, 0.62], [0.2, 0.7], [0.17, 0.72], [0.12, 1.02], [0.001, 1.12]], { b: 'gong', m: 'gloss', sharp: 1, sides: 36, up: [0, 1, 0], pal: [C.bronze2, C.bronze2, C.bronze, C.bronze3, C.bronze, C.bronze2, C.bronze, C.bronze3, C.bronze3] }), ringOf(12, (a) => orb(C.bronze3, [Math.sin(a) * 0.27, 1.17 + Math.cos(a) * 0.27, 0.562 - Math.cos(a) * 0.05], 0.022, { b: 'gong', m: 'gloss', sides: 8 })),
        both((s) => [tube(C.rope, [[s * 0.2, 1.52, 0.46], [s * 0.3, 1.68, 0.36], [s * 0.36, 1.76, 0.1], [s * 0.3, 1.62, -0.2]], 0.032, { b: 'body', ridge: 0.25, ridges: 16, seg: 32 }), blade(C.rope, [s * 0.3, 1.66, 0.4], [s * 0.36, 1.36, 0.52], 0.045, { shape: 'tuft', b: 'body', th: 0.02 })]),
        ell(C.fur, 0, 1.7, 0.42, 0.24, 0.24, 0.23, { b: 'head', k: 0.1 }), ell(C.fur, 0, 1.9, 0.32, 0.13, 0.15, 0.17, { b: 'head', k: 0.08 }), ell(C.face, 0, 1.69, 0.56, 0.17, 0.17, 0.12, { paint: 1, soft: 0.02 }), ell(C.face, 0, 1.6, 0.6, 0.15, 0.11, 0.1, { b: 'head', k: 0.06 }), ell(C.face, 0, 1.8, 0.6, 0.18, 0.045, 0.06, { b: 'head', k: 0.04 }), ell(C.dark, 0, 1.665, 0.695, 0.06, 0.035, 0.02, { b: 'head', k: 0.02 }),
        both((s) => [tube('#fff3da', [[s * 0.07, 1.53, 0.68], [s * 0.078, 1.6, 0.7]], [0.02, 0.003], { b: 'head', m: 'gloss', sides: 6 }), halo(C.bronze3, [s * 0.25, 1.62, 0.42], 0.05, 0.013, 'head', { f: [1, 0, 0.2], emit: 0, m: 'gloss' }), ell(C.face, s * 0.235, 1.7, 0.42, 0.04, 0.06, 0.04, { b: 'head', k: 0.02 })]),
        range(5, (i, t) => blade(C.back, [0, 2.0 - t * 0.02, 0.42 - t * 0.2], [0, 2.18 - t * 0.05, 0.28 - t * 0.28], 0.06, { shape: 'tuft', n: [1, 0, 0], b: 'crest', m: 'fur', th: 0.03, c2: C.back2 })),
        // arms like pillars, bronze to the knuckle
        both((s) => { const n = 'legF' + L(s); return [cap(C.fur, [s * 0.58, 1.38, 0.18], [s * 0.72, 0.86, 0.3], 0.21, 0.165, { b: n, k: 0.12 }), cap(C.fur, [s * 0.72, 0.86, 0.3], [s * 0.66, 0.42, 0.46], 0.17, 0.17, { b: n, k: 0.06 }), lathe(C.bronze, [s * 0.69, 0.66, 0.38], [s * 0.655, 0.32, 0.5], [[0.185, 0], [0.2, 0.05], [0.185, 0.14], [0.19, 0.5], [0.205, 0.86], [0.225, 0.92], [0.2, 1]], { b: n, m: 'gloss', c2: C.bronze2, sides: 20 }), ringOf(5, (a) => gem(C.jade, [s * 0.67 + Math.sin(a) * 0.19, 0.5, 0.44 + Math.cos(a) * 0.19], [s * 0.67 + Math.sin(a) * 0.225, 0.5, 0.44 + Math.cos(a) * 0.225], 0.04, { cut: 'brill', b: n, m: 'gloss', sides: 6 })),
          ell(C.face, s * 0.65, 0.17, 0.53, 0.18, 0.16, 0.16, { b: n, k: 0.05 }), [-1.5, -0.5, 0.5, 1.5].map((k) => [ell(C.face, s * 0.65 + k * 0.078, 0.1, 0.62, 0.044, 0.095, 0.07, { b: n, k: 0.02 }), orb(C.bronze3, [s * 0.65 + k * 0.078, 0.2, 0.675], [0.042, 0.042, 0.035], { b: n, m: 'gloss', sides: 10 })]), tufts(C.fur2, [[[s * 0.74, 0.9, 0.2], [s * 0.05, -0.12, -0.24]], [[s * 0.72, 0.78, 0.24], [s * 0.05, -0.16, -0.2]]], 0.09, n)]; }),
        both((s) => { const n = 'legB' + L(s); return [cap(C.fur2, [s * 0.26, 0.86, -0.36], [s * 0.38, 0.46, -0.16], 0.23, 0.15, { b: n, k: 0.12 }), cap(C.fur2, [s * 0.38, 0.46, -0.16], [s * 0.36, 0.14, -0.32], 0.14, 0.11, { b: n, k: 0.05 }), ell(C.face, s * 0.37, 0.07, -0.18, 0.12, 0.07, 0.2, { b: n, k: 0.03 })]; }),
      ],
      decals: [eyes('head', [0, 1.72, 0.44], 0.36, 0.04, 0.034, { style: 'glow', iris: C.glow, emit: 0.9 }), mouthLine('head', [0, 1.58, 0.58], -0.18, [[-0.09, -0.014], [-0.04, 0.002], [0.04, 0.002], [0.09, -0.014]], 0.009, C.dark)],
    }),
  },
  carillion: {
    element: 'echo', stage: 1, single: true, plan: 'quad', speed: 2.6, habitat: ['meadow', 'rock', 'path'], awake: 'any',
    colors: { fur: '#e6c48c', fur2: '#a87a48', cream: '#fff2d2', bronze: '#c98d3d', bronze2: '#7a4a1e', bronze3: '#ffdc8c', verd: '#58b79c', nose: '#5a3030', dark: '#22141a', wood: '#5d3b26', ribbon: '#2f8f8a' },
    build: (C) => {
      const bell = (p, d, r, b, c = C.bronze) => { const a = p, e = add(p, d, r * 2.1); return [lathe(c, a, e, [[0.001, 0], [r * 0.42, 0.02], [r * 0.62, 0.2], [r * 0.7, 0.6], [r * 0.98, 0.94], [r * 1.0, 1.0], [r * 0.86, 0.98], [r * 0.55, 0.7], [0.001, 0.66]], { b, m: 'gloss', c2: C.bronze3, g: [0.2, 0.9], sides: 16, sub: 2 }), orb(C.bronze2, add(p, d, r * 2.15), r * 0.26, { b, m: 'gloss', sides: 8 })]; };
      const rows = [[9, 0.33, 0.085, 0.62, 'm1', 0], [11, 0.47, 0.105, 0.5, 'm2', 0.28], [13, 0.62, 0.125, 0.33, 'm3', 0]];
      const bones = quadRig(0.24, 0.9, 0.42, -0.44, [0, 1.08, 0], { neck: { p: [0, 1.28, 0.42], parent: 'body' }, head: { p: [0, 1.46, 0.66], parent: 'neck' }, m1: { p: [0, 1.44, 0.6], parent: 'neck', mo: ['z', 0.05, 2.6] }, m2: { p: [0, 1.42, 0.48], parent: 'neck', mo: ['z', -0.045, 2.1, 0.6] }, m3: { p: [0, 1.4, 0.34], parent: 'neck', mo: ['z', 0.035, 1.7, 1.1] }, tail: { p: [0, 1.14, -0.62], parent: 'body' }, tail2: { p: [0, 1.0, -1.0], parent: 'tail' }, tbell: { p: [0, 1.3, -1.32], parent: 'tail2', mo: ['x', 0.3, 2.2] } });
      return {
        bones, mat: 'fur',
        prims: [
          // a lion whose mane is a bell tower: three rows of bronze bells, small ones for the wind, great ones for the hour
          ell(C.fur, 0, 1.12, 0.22, 0.3, 0.33, 0.36, { b: 'body', c2: C.fur2, gr: [0.6, 1.1] }), ell(C.fur, 0, 1.1, -0.14, 0.24, 0.25, 0.42, { b: 'body', k: 0.16 }), both((s) => ell(C.fur, s * 0.12, 1.06, -0.44, 0.19, 0.27, 0.23, { b: 'body', k: 0.12 })), ell(C.cream, 0, 0.88, 0.1, 0.22, 0.12, 0.5, { paint: 1, soft: 0.05, rough: 0.02 }),
          cap(C.fur, [0, 1.24, 0.34], [0, 1.44, 0.6], 0.27, 0.2, { b: 'neck', k: 0.14 }), ell(C.fur, 0, 1.5, 0.72, 0.2, 0.185, 0.2, { b: 'head', k: 0.08 }), cap(C.fur, [0, 1.45, 0.84], [0, 1.4, 0.99], 0.12, 0.088, { b: 'head', k: 0.06 }), both((s) => ell(C.cream, s * 0.05, 1.375, 1.0, 0.07, 0.055, 0.06, { b: 'head', k: 0.03 })), ell(C.cream, 0, 1.32, 0.93, 0.07, 0.05, 0.07, { b: 'head', k: 0.03 }), ell(C.nose, 0, 1.45, 1.07, 0.048, 0.032, 0.028, { b: 'head', k: 0.01, m: 'gloss' }),
          both((s) => [ell(C.fur, s * 0.17, 1.66, 0.66, 0.066, 0.075, 0.04, { b: 'head', k: 0.03 }), ell(C.fur2, s * 0.172, 1.665, 0.7, 0.04, 0.048, 0.03, { paint: 1, soft: 0.01 }), ell(C.fur2, s * 0.09, 1.6, 0.86, 0.075, 0.022, 0.04, { rot: [0, 0, -s * 0.28], b: 'head', k: 0.03 })]),
          ruff([C.fur2, '#8a5c34'], [0, 1.44, 0.5], [0, 0.12, 1], { n: 18, r0: 0.17, len: 0.3, w: 0.09, lay: 0.45, b: 'neck', m: 'fur' }), ruff([C.fur2, '#8a5c34'], [0, 1.4, 0.36], [0, 0.12, 1], { n: 18, r0: 0.22, len: 0.38, w: 0.11, lay: 0.6, b: 'neck', m: 'fur', seed: 8 }),
          // the wheel that carries the mane: wooden hoops with bells
          rows.map(([n, R, r, z, b, off], q) => [halo(q === 1 ? C.verd : C.wood, [0, 1.46 - q * 0.02, z], R - 0.015, 0.026, b, { f: [0, 0.12, 1], emit: 0, m: 'gloss' }), ringOf(n, (a, i) => { const d = [Math.sin(a), Math.cos(a), 0]; const p = add([0, 1.46 - q * 0.02, z], d, R), k = 1 - 0.18 * Math.max(0, Math.cos(a)); return [tube(C.ribbon, [add(p, d, -0.03), add(p, d, 0.03)], 0.016, { b, sides: 6 }), bell(add(p, d, 0.0), unit([d[0], d[1] - 0.1, 0.35 - q * 0.12]), r * k, b, (i + q) % 4 === 0 ? C.verd : C.bronze)]; }, off)]),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.4 : -0.46; return [F ? leg(C.fur, [[sx * 0.2, 1.02, z], [sx * 0.23, 0.58, z - 0.03], [sx * 0.23, 0.26, z + 0.02], [sx * 0.23, 0.1, z + 0.03]], [0.145, 0.095, 0.072, 0.075], n) : leg(C.fur, [[sx * 0.18, 1.0, z], [sx * 0.23, 0.64, z + 0.12], [sx * 0.23, 0.36, z - 0.1], [sx * 0.23, 0.1, z - 0.02]], [0.18, 0.11, 0.068, 0.072], n), paw(C.cream, [sx * 0.23, 0, F ? 0.44 : -0.48], 0.112, n, { claw: C.dark }), halo(C.bronze, [sx * 0.23, 0.24, F ? 0.42 : -0.52], 0.086, 0.02, n, { f: [0, 1, 0], emit: 0, m: 'gloss' }), F && bell([sx * 0.23, 0.22, 0.51], [0, -1, 0.15], 0.036, n)]; }),
          tube(C.fur, [[0, 1.18, -0.56], [0, 1.08, -0.82], [0, 0.98, -1.04], [0, 1.1, -1.26], [0, 1.32, -1.32]], [0.066, 0.046, 0.038, 0.034, 0.03], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'fur', seg: 28 }), halo(C.wood, [0, 1.36, -1.32], 0.05, 0.016, 'tbell', { f: [1, 0, 0], emit: 0 }), bell([0, 1.33, -1.36], [0, -1, -0.5], 0.1, 'tbell', C.verd),
        ],
        decals: [eyes('head', [0, 1.52, 0.72], 0.5, 0.06, 0.044, { style: 'gloss', c: C.dark, iris: '#6fe0c4', lid: 0.36, lidC: C.fur, tilt: 0.18 }), mouthLine('head', [0, 1.38, 0.96], -0.16, [[-0.08, -0.02], [-0.04, -0.024], [0, 0.004], [0.04, -0.024], [0.08, -0.02]], 0.008, C.dark)],
      };
    },
  },
  crickling: {
    element: 'echo', stage: 1, next: 'fiddlehop', plan: 'hop', speed: 2.2, habitat: ['meadow', 'grass', 'plot'], awake: 'night',
    colors: { body: '#d98a4a', body2: '#a4532c', belly: '#ffe3b4', dark: '#4a2418', string: '#fff3cc', leg: '#8a3f24', eye: '#4a8a4a', wing: '#ffd9a0' },
    build: (C) => { const H = [0, 0.33, 0.14]; return {
      bones: { body: { p: [0, 0.2, 0] }, head: { p: [0, 0.28, 0.1], parent: 'body' }, footL: { p: [-0.12, 0.2, -0.05], parent: 'body' }, footR: { p: [0.12, 0.2, -0.05], parent: 'body' }, armL: { p: [-0.09, 0.2, 0.12], parent: 'body' }, armR: { p: [0.09, 0.2, 0.12], parent: 'body' }, antL: { p: [-0.05, 0.45, 0.16], parent: 'head', mo: ['x', 0.12, 2.1] }, antR: { p: [0.05, 0.45, 0.16], parent: 'head', mo: ['x', 0.12, 2.1, 1] } }, mat: 'shell',
      prims: [
        // it owns one string and knows one song, and it plays it as if the moon had bought a ticket
        ell(C.body, 0, 0.21, -0.07, 0.135, 0.125, 0.19, { b: 'body', c2: C.body2, gd: [0, 0, -1], gr: [0.1, 1] }), ell(C.belly, 0, 0.13, 0.0, 0.1, 0.07, 0.17, { paint: 1, soft: 0.03 }), ell(C.body, H[0], H[1], H[2], 0.155, 0.145, 0.14, { b: 'head', k: 0.03 }), ell(C.belly, 0, 0.27, 0.24, 0.1, 0.065, 0.07, { paint: 1, soft: 0.025 }),
        // wing cases with the holes of a violin
        both((s) => [blade(C.body2, [s * 0.045, 0.31, 0.02], [s * 0.08, 0.23, -0.31], 0.085, { shape: 'petal', n: [s * 0.55, 1, 0], b: 'body', bow: 0.12, th: 0.018, m: 'gloss', c2: C.body }), tube(C.dark, range(7, (i, t) => [s * (0.085 + 0.013 * Math.sin((t - 0.5) * 5)), 0.352 - 0.075 * t * t, -0.08 - t * 0.11]), [0.009, 0.006, 0.006, 0.009], { b: 'body', sides: 6 })]),
        // the string and its little bridge
        tube(C.string, [[0, 0.44, 0.03], [0, 0.415, -0.12], [0, 0.25, -0.31]], 0.005, { b: ['body'], emit: 0.7, sides: 5 }), blade(C.belly, [-0.035, 0.375, -0.12], [0.035, 0.375, -0.12], 0.035, { shape: 'leaf', n: [0, 0, 1], b: 'body', th: 0.008 }), tube(C.dark, [[0, 0.33, 0.02], [0, 0.44, 0.03], [0, 0.465, 0.0], [0, 0.445, -0.02]], [0.018, 0.014, 0.013, 0.01], { b: 'body', m: 'gloss' }),
        both((s) => [tube(C.leg, [[s * 0.11, 0.2, -0.04], [s * 0.2, 0.42, -0.2]], [0.05, 0.022], { b: 'foot' + L(s), m: 'gloss' }), orb(C.body, [s * 0.2, 0.42, -0.2], 0.026, { b: 'foot' + L(s), m: 'gloss', sides: 9 }), tube(C.leg, [[s * 0.2, 0.42, -0.2], [s * 0.21, 0.05, -0.12], [s * 0.21, 0.015, -0.04]], [0.018, 0.013, 0.018], { b: 'foot' + L(s), m: 'gloss' }),
          tube(C.leg, [[s * 0.08, 0.19, 0.11], [s * 0.15, 0.17, 0.17], [s * 0.13, 0.02, 0.2]], [0.022, 0.016, 0.014], { b: 'arm' + L(s), m: 'gloss' }), tube(C.dark, [[s * 0.05, 0.45, 0.17], [s * 0.1, 0.62, 0.2], [s * 0.2, 0.7, 0.12], [s * 0.26, 0.66, 0.02]], [0.011, 0.007, 0.004], { b: 'ant' + L(s), sides: 6 }), orb(C.string, [s * 0.262, 0.655, 0.015], 0.02, { b: 'ant' + L(s), emit: 0.8, sides: 9 })]),
      ],
      decals: [eyes('head', H, 0.62, 0.08, 0.062, { iris: C.eye }), cheeks('head', H, 0.78, -0.24, [0.028, 0.018, 0.008]), openMouth('head', [0, 0.3, 0.14], -0.2, 0.02)],
    }; },
  },
  fiddlehop: {
    element: 'echo', stage: 2, next: 'stradivicket', evo: { by: 'grow' }, plan: 'biped', speed: 2.4, habitat: ['meadow', 'grass', 'plot'], awake: 'night',
    colors: { body: '#c8703a', body2: '#8a3a22', belly: '#ffdca6', dark: '#3c1c16', string: '#fff3cc', leg: '#7a3020', eye: '#5a9a4a', fid: '#e8953f', fid2: '#9a4a1e', hat: '#4f7a48', hat2: '#8fb85e', red: '#d84a4a' },
    build: (C) => { const H = [0, 1.02, 0.1], VI = (t) => Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.03 + t * 0.95)))) * (0.78 - 0.22 * Math.cos(4 * Math.PI * t)), fa = [-0.46, 0.68, 0.36], fb = [-0.02, 0.9, 0.3], fd = unit(add(fb, fa, -1)), fn = unit([0.1, 0.55, 0.85]), F = (t, k = 0, sd = 0) => add(add(add(fa, fd, t * 0.44), fn, k), unit(cross(fd, fn)), sd); return {
      bones: bipedRig(0.1, 0.42, [0, 0.6, 0], [0.13, 0.76, 0.06], { head: { p: [0, 0.88, 0.06], parent: 'body' }, bow: { p: [0.36, 0.66, 0.28], parent: 'body', mo: [['px', 0.06, 5], ['z', 0.05, 5, 1]] }, antL: { p: [-0.06, 1.18, 0.14], parent: 'head', mo: ['x', 0.1, 2.4] }, antR: { p: [0.06, 1.18, 0.14], parent: 'head', mo: ['x', 0.1, 2.4, 1] }, tail: { p: [0, 0.6, -0.1], parent: 'body' } }), mat: 'shell',
      prims: [
        // plays for bread, for berries, or simply because you looked sad
        ell(C.body, 0, 0.66, 0.02, 0.14, 0.2, 0.125, { b: 'body' }), ell(C.belly, 0, 0.64, 0.1, 0.095, 0.16, 0.06, { paint: 1, soft: 0.02 }), ell(C.body2, 0, 0.5, -0.17, 0.125, 0.13, 0.24, { b: 'body', k: 0.07, rot: [-0.4, 0, 0] }), ell(C.body, H[0], H[1], H[2], 0.165, 0.16, 0.15, { b: 'head', k: 0.03 }), ell(C.belly, 0, 0.955, 0.2, 0.11, 0.075, 0.07, { paint: 1, soft: 0.025 }),
        range(4, (i) => halo(C.dark, [0, 0.52 - i * 0.045, -0.17 - i * 0.065], 0.128 - i * 0.017, 0.007, 'body', { f: [0, -0.45, -1], seg: 16 })),
        // wings, like coat tails cut from maple
        both((s) => blade(C.fid2, [s * 0.05, 0.84, -0.07], [s * 0.17, 0.2, -0.38], 0.12, { shape: 'petal', n: [s * 0.5, 0.3, -1], b: 'body', bow: 0.1, th: 0.016, m: 'gloss', c2: C.fid, vein: C.dark })),
        // legs that fold like a music stand
        both((s) => [tube(C.leg, [[s * 0.09, 0.47, -0.02], [s * 0.24, 0.66, -0.2]], [0.072, 0.026], { b: 'leg' + L(s), m: 'gloss' }), orb(C.body, [s * 0.24, 0.66, -0.2], 0.034, { b: 'leg' + L(s), m: 'gloss' }), tube(C.leg, [[s * 0.24, 0.66, -0.2], [s * 0.2, 0.09, -0.06], [s * 0.2, 0.025, 0.08]], [0.024, 0.018, 0.022], { b: 'leg' + L(s), m: 'gloss' }), range(4, (i) => tube(C.leg, [[s * (0.236 - i * 0.01), 0.5 - i * 0.1, -0.17 + i * 0.026], [s * (0.25 - i * 0.01), 0.47 - i * 0.1, -0.23 + i * 0.026]], [0.009, 0.001], { b: 'leg' + L(s), sides: 5 })),
          tube(C.dark, [[s * 0.06, 1.17, 0.14], [s * 0.13, 1.4, 0.17], [s * 0.28, 1.5, 0.06], [s * 0.37, 1.44, -0.08]], [0.013, 0.009, 0.004], { b: 'ant' + L(s), sides: 6 }), orb(C.string, [s * 0.37, 1.435, -0.085], 0.024, { b: 'ant' + L(s), emit: 0.8, sides: 9 })]),
        // the fiddle under the chin
        blade(C.fid2, F(0, -0.035), F(1, -0.035), 0.118, { shape: VI, n: fn, b: 'body', th: 0.03, m: 'gloss', seg: 22 }), blade(C.fid, F(0.01, 0.0), F(0.99, 0.0), 0.11, { shape: VI, n: fn, b: 'body', th: 0.03, m: 'gloss', seg: 22, rim: C.dark, rimU: 0.985 }), tube(C.dark, [F(-0.55, 0.0), F(-0.2, 0.012), F(0.52, 0.045)], [0.016, 0.017, 0.02], { b: 'body', m: 'gloss' }), tube(C.fid2, [F(-0.55, 0), F(-0.66, -0.02), F(-0.7, 0.03), F(-0.63, 0.045)], [0.02, 0.018, 0.014, 0.01], { b: 'body', m: 'gloss' }), range(4, (i) => tube(C.string, [F(-0.52, 0.02, (i - 1.5) * 0.006), F(0.68, 0.075, (i - 1.5) * 0.011), F(0.9, 0.04, (i - 1.5) * 0.006)], 0.0025, { b: 'body', emit: 0.6, sides: 4 })), [-1, 1].map((s) => tube(C.dark, range(7, (i, t) => F(0.44 + t * 0.26, 0.034, s * (0.052 + 0.01 * Math.sin((t - 0.5) * 5)))), 0.005, { b: 'body', sides: 5 })),
        // arms: one at the neck of the fiddle, one with the bow
        tube(C.leg, [[-0.12, 0.77, 0.06], [-0.34, 0.6, 0.18], F(-0.32, -0.025)], [0.032, 0.022, 0.018], { b: 'body', m: 'gloss' }), tube(C.leg, [[0.12, 0.77, 0.06], [0.33, 0.6, 0.12], [0.36, 0.66, 0.28]], [0.032, 0.022, 0.018], { b: ['body', 'bow'], m: 'gloss' }), tube(C.dark, [[0.42, 0.61, 0.27], [0.1, 0.9, 0.44], [-0.27, 1.1, 0.52]], 0.0095, { b: 'bow', m: 'gloss' }), tube(C.string, [[0.4, 0.585, 0.275], [-0.27, 1.07, 0.525]], 0.005, { b: 'bow', emit: 0.5, sides: 5 }), orb(C.belly, [0.37, 0.65, 0.28], 0.026, { b: 'bow', sides: 9 }),
        tube(C.leg, [[-0.1, 0.62, 0.08], [-0.16, 0.5, 0.18], [-0.08, 0.5, 0.2]], [0.022, 0.016, 0.013], { b: 'body', m: 'gloss' }), tube(C.leg, [[0.1, 0.62, 0.08], [0.17, 0.5, 0.17], [0.09, 0.49, 0.2]], [0.022, 0.016, 0.013], { b: 'body', m: 'gloss' }),
        // a leaf hat with a berry, a red scarf
        lathe(C.hat, [0.02, 1.13, 0.06], [0.1, 1.42, 0.0], [[0.001, 0.06], [0.23, -0.05], [0.235, 0.0], [0.13, 0.12], [0.1, 0.5], [0.03, 0.9], [0.001, 1]], { b: 'head', c2: C.hat2, sides: 18 }), halo(C.red, [0.025, 1.18, 0.057], 0.128, 0.014, 'head', { f: [0.26, 1, -0.2] }), blade(C.hat2, [0.13, 1.2, 0.09], [0.3, 1.46, 0.0], 0.045, { shape: 'feather', n: [0.2, 0, 1], b: 'head', th: 0.01, vein: C.hat }), halo(C.red, [0, 0.865, 0.06], 0.1, 0.032, 'body', { f: [0, 1, 0.1] }), blade(C.red, [0.06, 0.86, -0.02], [0.24, 0.66, -0.2], 0.05, { shape: 'fin', n: [0.5, 0.2, -1], b: 'body', th: 0.012, wave: 0.1 }),
      ],
      decals: [eyes('head', H, 0.62, 0.02, 0.06, { iris: C.eye }), cheeks('head', H, 0.78, -0.26, [0.03, 0.018, 0.008]), smile('head', [0, 0.97, 0.12], -0.22, 0.05, 0.55, 0.009)],
    }; },
  },
  stradivicket: {
    element: 'echo', stage: 3, evo: { by: 'grow' }, plan: 'biped', speed: 2.2, habitat: ['meadow', 'grass', 'plot'], awake: 'night',
    colors: { wood: '#a8431c', wood2: '#5e1f12', flame: '#e8893a', ebony: '#1e1418', gold: '#f0c060', string: '#fff6d8', ivory: '#fff0d6', eye: '#ffe08a', glow: '#ffcf80' },
    build: (C) => { const H = [0, 2.12, 0.16], VI = (t) => Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.025 + t * 0.96)))) * (0.76 - 0.24 * Math.cos(4 * Math.PI * t));
      // half of a violin's back: the outline on the outer side only
      const fhole = (at, b) => [tube(C.ebony, range(12, (i, t) => at(0.36 + t * 0.26, 0.42 + 0.09 * Math.sin((t - 0.5) * 5.2))), [0.007, 0.017, 0.02, 0.017, 0.007], { b, sides: 6, seg: 20 }), orb(C.ebony, at(0.355, 0.36), 0.026, { b, sides: 9 }), orb(C.ebony, at(0.625, 0.48), 0.026, { b, sides: 9 })];
      return {
      bones: bipedRig(0.17, 1.02, [0, 1.35, 0], [0.24, 1.72, 0.06], { head: { p: [0, 1.95, 0.08], parent: 'body' }, wL: { p: [-0.1, 1.72, -0.16], parent: 'body', mo: [['y', 0.09, 1.2], ['z', 0.03, 1.2, 0.5]] }, wR: { p: [0.1, 1.72, -0.16], parent: 'body', mo: [['y', 0.09, 1.2, Math.PI], ['z', 0.03, 1.2, 0.5 + Math.PI]] }, bowb: { p: [0.52, 1.42, 0.42], parent: 'body', mo: [['px', 0.1, 2.4], ['z', 0.05, 2.4, 1]] }, antL: { p: [-0.07, 2.3, 0.2], parent: 'head', mo: ['x', 0.07, 1.5] }, antR: { p: [0.07, 2.3, 0.2], parent: 'head', mo: ['x', 0.07, 1.5, 1] }, tail: { p: [0, 1.1, -0.2], parent: 'body' } }), mat: 'shell', step: 0.026,
      prims: [
        // it no longer carries an instrument: it has become one, and whole valleys fall silent when it lifts the bow
        ell(C.wood, 0, 1.52, 0.04, 0.2, 0.32, 0.165, { b: 'body', c2: C.wood2, gd: [0, -1, 0], gr: [0.2, 1.1], m: 'gloss' }), ell(C.wood2, 0, 1.16, 0.0, 0.12, 0.16, 0.115, { b: 'body', k: 0.05, m: 'gloss' }), chain(C.wood2, [[0, 1.12, -0.05], [0, 0.95, -0.35], [0, 0.72, -0.72], [0, 0.62, -1.08]], 0.17, 0.05, { b: 'tail', k: 0.08, m: 'gloss' }), range(6, (i, t) => { const p = path([[0, 1.12, -0.05], [0, 0.95, -0.35], [0, 0.72, -0.72], [0, 0.62, -1.08]], 0.2 + t * 0.7); return halo(C.gold, p, 0.165 - t * 0.095, 0.011, 'tail', { f: [0, 0.6, 1], m: 'gloss', seg: 18 }); }),
        cap(C.wood2, [0, 1.78, 0.05], [0, 1.98, 0.09], 0.075, 0.065, { b: 'body', k: 0.03, m: 'gloss' }),
        // the head: a mask with sharp cheeks, crowned by a scroll
        ell(C.wood, H[0], H[1], H[2], 0.165, 0.185, 0.165, { b: 'head', k: 0.03, m: 'gloss' }), cap(C.wood, [0, 2.06, 0.22], [0, 1.95, 0.29], 0.1, 0.045, { b: 'head', k: 0.06, m: 'gloss' }), blade(C.ivory, [0, 2.29, 0.29], [0, 1.95, 0.35], 0.075, { shape: 'leaf', n: [0, 0.15, 1], b: 'head', th: 0.022, cup: -0.5, c2: C.flame }), both((s) => [tube(C.ebony, [[s * 0.06, 1.98, 0.32], [s * 0.1, 1.92, 0.36], [s * 0.03, 1.875, 0.38]], [0.02, 0.016, 0.002], { b: 'head', m: 'gloss', sides: 6 }), blade(C.wood2, [s * 0.11, 2.12, 0.24], [s * 0.27, 1.96, 0.0], 0.055, { shape: 'leaf', n: [s, 0.3, 0.4], b: 'head', th: 0.02, c2: C.gold, m: 'gloss' })]),
        tube(C.wood2, range(22, (i, t) => { const a = -0.5 + t * 9.2, r = 0.17 * (1 - t * 0.86); return [0, 2.42 + Math.sin(a) * r + 0.03, 0.03 - Math.cos(a) * r]; }), [0.075, 0.07, 0.06, 0.05, 0.04, 0.03], { b: 'head', m: 'gloss', c2: C.flame, seg: 44, flat: 1.0 }), both((s) => orb(C.gold, [s * 0.05, 2.45, 0.03], [0.02, 0.035, 0.035], { b: 'head', m: 'gloss', sides: 12 })), both((s) => range(2, (i) => [tube(C.ebony, [[s * 0.05, 2.3 + i * 0.11, -0.1 - i * 0.03], [s * 0.18, 2.31 + i * 0.12, -0.11 - i * 0.03]], 0.012, { b: 'head', m: 'gloss', sides: 7 }), orb(C.ebony, [s * 0.2, 2.312 + i * 0.12, -0.11 - i * 0.03], [0.022, 0.035, 0.018], { b: 'head', m: 'gloss', sides: 9 })])),
        // wings: the two halves of the finest violin ever built
        both((s) => { const b = 'w' + L(s), at = (t, v) => { const w = VI(t) * 0.56 * v, y = 2.4 - t * 2.05; return [s * (0.07 + w * 0.94 + t * 0.12), y, -0.2 - w * 0.42 - t * 0.38 + 0.09 * Math.sin(v * Math.PI)]; }; return [
          web(C.wood, range(9, (i, v) => range(26, (k, t) => at(t, v))), { b, m: 'gloss', round: 1, sag: 0, th: 0.045, seg: 44, sub: 2, palV: 1, pal: [C.wood2, C.wood, C.flame, '#c8602a', C.wood, C.wood2] }), tube(C.ebony, range(30, (k, t) => at(t, 1)), 0.017, { b, m: 'gloss', seg: 60, sides: 7 }), tube(C.gold, range(30, (k, t) => add(at(t * 0.96 + 0.02, 0.9), [0, 0, 0.026])), 0.006, { b, seg: 60, sides: 5, emit: 0.3 }), tube(C.gold, range(30, (k, t) => add(at(t * 0.96 + 0.02, 0.9), [0, 0, -0.026])), 0.006, { b, seg: 60, sides: 5, emit: 0.3 }),
          fhole((t, v) => add(at(t, v), [0, 0, 0.022]), b), fhole((t, v) => add(at(t, v), [0, 0, -0.022]), b),
          // the flame of the maple
          range(9, (i, t) => tube(C.wood2, [add(at(0.12 + t * 0.76, 0.12), [0, 0, 0.027]), add(at(0.1 + t * 0.76, 0.5), [0, 0, 0.027]), add(at(0.12 + t * 0.76, 0.84), [0, 0, 0.027])], [0.002, 0.008, 0.002], { b, sides: 4 }))]; }),
        // four strings from its throat to its waist, over a bridge
        range(4, (i) => { const x = (i - 1.5) * 0.032; return tube(C.string, [[x * 0.7, 1.86, 0.17], [x * 1.3, 1.44, 0.34], [x * 0.8, 1.1, 0.16]], 0.0045, { b: 'body', emit: 0.9, sides: 5, seg: 14 }); }), blade(C.ivory, [-0.085, 1.44, 0.265], [0.085, 1.44, 0.265], 0.075, { shape: 'leaf', n: [0, 1, 0], b: 'body', th: 0.014 }), blade(C.ebony, [0, 1.86, 0.15], [0, 1.6, 0.255], 0.04, { shape: 'sword', n: [0, 0.3, 1], b: 'body', th: 0.012, m: 'gloss' }), both((s) => tube(C.ebony, range(7, (i, t) => [s * (0.115 + 0.012 * Math.sin((t - 0.5) * 5)), 1.6 - t * 0.2, 0.185 - Math.abs(t - 0.45) * 0.03]), 0.009, { b: 'body', sides: 5 })),
        // the great hind legs, with scrolls for heels
        both((s) => { const n = 'leg' + L(s), K = [s * 0.46, 1.36, -0.42], A = [s * 0.32, 0.16, -0.1]; return [tube(C.wood, [[s * 0.13, 1.06, 0.0], [s * 0.32, 1.22, -0.24], K], [0.12, 0.1, 0.04], { b: n, m: 'gloss', c2: C.wood2, sides: 11 }), tube(C.gold, [[s * 0.17, 1.17, 0.0], [s * 0.34, 1.31, -0.24], add(K, [0, 0.03, 0])], [0.004, 0.012, 0.004], { b: n, sides: 5 }), orb(C.gold, K, 0.05, { b: n, m: 'gloss' }), tube(C.wood2, [K, [s * 0.4, 0.75, -0.3], A], [0.042, 0.032, 0.03], { b: n, m: 'gloss' }), range(6, (i, t) => { const p = lerp3(K, A, 0.18 + t * 0.6); return tube(C.ebony, [p, add(p, [s * 0.03, -0.03, -0.12])], [0.015, 0.001], { b: n, sides: 5, m: 'gloss' }); }), tube(C.ebony, [A, [s * 0.32, 0.03, 0.02], [s * 0.33, 0.02, 0.2]], [0.034, 0.03, 0.008], { b: n, m: 'gloss' }), tube(C.ebony, range(10, (i, t) => { const a = 1.2 + t * 6, r = 0.075 * (1 - t * 0.8); return [s * 0.32, 0.1 + Math.sin(a) * r, -0.2 - Math.cos(a) * r]; }), [0.02, 0.012], { b: n, m: 'gloss', sides: 6 })]; }),
        // four arms: a bow, a gesture for the orchestra, and two folded politely
        tube(C.wood2, [[0.2, 1.7, 0.06], [0.52, 1.72, 0.12], [0.55, 1.44, 0.4]], [0.05, 0.036, 0.024], { b: ['body', 'bowb'], m: 'gloss' }), orb(C.gold, [0.54, 1.71, 0.13], 0.04, { b: 'body', m: 'gloss' }), orb(C.ivory, [0.55, 1.43, 0.41], 0.036, { b: 'bowb', m: 'gloss' }), tube(C.ebony, [[0.78, 1.34, 0.38], [0.2, 1.54, 0.5], [-0.42, 1.7, 0.52], [-0.72, 1.74, 0.46]], [0.016, 0.014, 0.012, 0.009], { b: 'bowb', m: 'gloss', seg: 20 }), web(C.string, [0, 1].map((k) => [[0.74, 1.31 - k * 0.012, 0.385], [0, 1.47 - k * 0.012, 0.405], [-0.7, 1.7 - k * 0.012, 0.465]]), { b: 'bowb', emit: 0.6, th: 0.012, sag: 0 }), gem(C.ebony, [0.72, 1.36, 0.385], [0.72, 1.28, 0.385], 0.03, { b: 'bowb', sides: 4, tip: 0.95 }),
        tube(C.wood2, [[-0.2, 1.7, 0.06], [-0.56, 1.78, 0.14], [-0.72, 2.14, 0.3]], [0.05, 0.036, 0.022], { b: 'armL', m: 'gloss' }), orb(C.gold, [-0.565, 1.79, 0.145], 0.04, { b: 'armL', m: 'gloss' }), range(3, (i, t) => tube(C.ivory, [[-0.72, 2.13, 0.3], [-0.74 + t * 0.1, 2.24, 0.34], [-0.8 + t * 0.2, 2.32 - 0.04 * Math.abs(t - 0.5), 0.33]], [0.02, 0.014, 0.003], { b: 'armL', m: 'gloss', sides: 6 })),
        both((s) => tube(C.wood2, [[s * 0.15, 1.42, 0.06], [s * 0.36, 1.2, 0.16], [s * 0.1, 1.2, 0.27]], [0.034, 0.026, 0.014], { b: 'body', m: 'gloss' })),
        // feelers that write the music down
        both((s) => [tube(C.ebony, [[s * 0.07, 2.28, 0.24], [s * 0.2, 2.62, 0.36], [s * 0.5, 2.82, 0.2], [s * 0.78, 2.76, -0.12], [s * 0.9, 2.56, -0.4]], [0.016, 0.011, 0.007, 0.004], { b: 'ant' + L(s), sides: 6, seg: 26 }), [0.45, 0.68, 0.95].map((t, i) => { const p = path([[s * 0.07, 2.28, 0.24], [s * 0.2, 2.62, 0.36], [s * 0.5, 2.82, 0.2], [s * 0.78, 2.76, -0.12], [s * 0.9, 2.56, -0.4]], t); return [orb(C.glow, add(p, [0, -0.02, 0]), [0.036, 0.027, 0.03], { b: 'ant' + L(s), emit: 1, rot: [0, 0, 0.4], sides: 10 }), tube(C.glow, [add(p, [0.03, -0.01, 0]), add(p, [0.032, 0.15, 0])], 0.006, { b: 'ant' + L(s), emit: 0.9, sides: 5 })]; })]),
        ruff([C.ivory, C.gold], [0, 1.85, 0.07], [0, 1, 0.15], { n: 13, r0: 0.06, len: 0.17, w: 0.045, lay: -0.3, b: 'body', shape: 'petal' }),
      ],
      decals: [eyes('head', [0, 2.11, 0.17], 0.78, 0.12, 0.052, { style: 'glow', iris: C.eye, emit: 1.1 })],
    }; },
  },
};
