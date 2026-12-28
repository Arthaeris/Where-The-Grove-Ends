/* Project Wonder — creatures/forms/air.js : the creatures of the air */
import { ell, cap, leaf, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, wMouth, mouthLine, add, unit, cross, lerp3, range, ringOf, rnd, quadRig, legs4, paw, leg, ruff, tufts, halo, trunk, beastLeg, wingF } from '../parts.js';
import { curve, bush, flower, xf } from './nature.js';

// a ribbon along a curve; w is its half width along t, N the way its edge points
// points along a curve at equal distances (n of them)
export const even = (P, n) => { const Q = range(161, (i) => curve(P, i / 160)), D = [0]; for (let i = 1; i < 161; i++) D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); let j = 0; return range(n, (i, t) => { while (j < 159 && D[j + 1] < t * D[160]) j++; return lerp3(Q[j], Q[j + 1], (t * D[160] - D[j]) / (D[j + 1] - D[j] || 1)); }); };
export const ribbon = (c, P, w, N, o = {}) => { const n = o.n || 18, E = even(P, n); return web(c, [-1, -0.35, 0.35, 1].map((k) => range(n, (i, t) => add(E[i], typeof N === 'function' ? N(t) : N, k * w(t)))), { round: 1, sag: 0, sub: 1, seg: o.seg || 22, th: 0.018, ...o }); };
const swell = (r) => (t) => r * Math.pow(Math.sin(Math.PI * (0.1 + 0.87 * t)), 0.8) + 0.004;
// a curl of wind: comes in along `from`, ends in a spiral round c (in the plane of the axes X and Y)
export const swirl = (from, c, R, turns, a0, X, Y, n = 16) => [...from, ...range(n, (i, t) => { const a = a0 + t * turns * Math.PI * 2, r = R * (1 - 0.82 * t); return add(add(c, X, Math.cos(a) * r), Y, Math.sin(a) * r); })];
// a small whirlwind that widens upwards
export const twister = (c, c2, at, h, r, b, o = {}) => tube(c, range(34, (i, t) => { const a = t * Math.PI * 2 * 3.6 + (o.a || 0), q = r * (0.16 + 0.25 * t + 0.6 * t * t); return [at[0] + Math.cos(a) * q, at[1] + t * h, at[2] + Math.sin(a) * q]; }), (t) => 0.008 + r * 0.17 * Math.sin(Math.PI * Math.min(1, 0.1 + t)), { b, c2, seg: 60, sides: 6, m: 'cloud', flat: 1.5 });
// a dandelion seed: a grain, a thin stalk, a parasol of down
const seedOf = (C) => (o, d, l, r, b, { n = 6, grain = 1, seg = 3 } = {}) => { const D = unit(d), e = add(o, D, l), X = unit(Math.abs(D[1]) > 0.9 ? cross(D, [0, 0, 1]) : cross(D, [0, 1, 0])), Y = cross(D, X); return [tube(C.stalk, [o, e], [0.008, 0.007], { b, sides: 4 }), grain && orb(C.seed, add(o, D, 0.01), [0.015, 0.024, 0.015], { b, sides: 6 }), ringOf(n, (a) => { const q = add([X[0] * Math.cos(a), X[1] * Math.cos(a), X[2] * Math.cos(a)], Y, Math.sin(a)); return blade(C.down, e, add(add(e, q, r), D, r * 0.42), r * 0.2, { n: D, b, seg, th: 0.006, shape: 'fin', m: 'cloud', emit: 0.06 }); })]; };

export const FORMS = {
  breezel: {
    element: 'air', stage: 1, next: 'zephyrret', plan: 'quad', speed: 3, habitat: ['meadow', 'grass', 'rock'], awake: 'day',
    colors: { fur: '#fbf3e4', fur2: '#cdb99c', mask: '#8d7a74', scarf: '#57bfe6', scarf2: '#d8f6ff', cream: '#ffffff', inner: '#ffc2c8' },
    build: (C) => {
      const bones = quadRig(0.09, 0.2, 0.12, -0.18, [0, 0.28, 0], { neck: { p: [0, 0.36, 0.14], parent: 'body' }, head: { p: [0, 0.52, 0.18], parent: 'neck' }, earL: { p: [-0.12, 0.72, 0.16], parent: 'head' }, earR: { p: [0.12, 0.72, 0.16], parent: 'head' }, scA: { p: [0.06, 0.47, 0.02], parent: 'neck', mo: [['z', 0.12, 2.6], ['y', 0.12, 1.9]] }, scB: { p: [-0.06, 0.47, 0.02], parent: 'neck', mo: [['z', 0.12, 2.4, 2], ['y', 0.12, 2.1, 1]] }, tail: { p: [0, 0.3, -0.24], parent: 'body' }, tail2: { p: [0, 0.46, -0.44], parent: 'tail', mo: ['x', 0.12, 2.2] } });
      return {
        bones, mat: 'fur',
        prims: [
          // a weasel kit in a scarf of its own fur, that always blows, even indoors
          ell(C.fur, 0, 0.27, 0.06, 0.115, 0.12, 0.15, { b: 'body' }), ell(C.fur, 0, 0.29, -0.13, 0.12, 0.13, 0.17, { b: 'body', k: 0.1, c2: C.fur2, gr: [0.6, 1.2] }),
          cap(C.fur, [0, 0.32, 0.12], [0, 0.5, 0.18], 0.095, 0.09, { b: 'neck', k: 0.08 }),
          ell(C.fur, 0, 0.6, 0.2, 0.19, 0.16, 0.175, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.1, 0.555, 0.26, 0.085, 0.07, 0.08, { b: 'head', k: 0.05 })), ell(C.cream, 0, 0.55, 0.36, 0.062, 0.045, 0.05, { b: 'head', k: 0.045 }),
          // the mask: two soft smudges that sweep up like brows
          both((s) => cap(C.mask, [s * 0.1, 0.61, 0.36], [s * 0.17, 0.66, 0.26], 0.05, 0.022, { paint: 1, soft: 0.022, rough: 0.008 })), ell(C.fur2, 0, 0.77, 0.17, 0.06, 0.05, 0.12, { paint: 1, soft: 0.04, rough: 0.01 }),
          both((s) => [ell(C.fur, s * 0.145, 0.72, 0.16, 0.068, 0.072, 0.036, { b: 'ear' + L(s), k: 0.025, rot: [0, 0, -s * 0.4] }), ell(C.inner, s * 0.148, 0.722, 0.2, 0.04, 0.045, 0.03, { paint: 1, soft: 0.01 })]),
          // the scarf: a big soft collar and two ends that ride the wind
          ruff([C.scarf, C.scarf2, C.scarf], [0, 0.44, 0.15], [0, 1, 0.3], { n: 16, r0: 0.085, len: 0.15, w: 0.062, lay: 0.5, b: 'neck', m: 'fur', c2: C.scarf2, sweep: 0.35, g: [0.4, 1.1] }), ruff([C.scarf2, C.scarf], [0, 0.4, 0.14], [0, 1, 0.3], { n: 15, r0: 0.09, len: 0.15, w: 0.06, lay: 0.72, b: 'neck', m: 'fur', c2: C.scarf, sweep: 0.35, seed: 8 }),
          ribbon(C.scarf, swirl([[0.05, 0.47, 0.08], [0.14, 0.5, -0.06], [0.2, 0.62, -0.24]], [0.24, 0.79, -0.36], 0.13, 1.15, -1.7, [0.15, 0, -1], [0, 1, 0]), (t) => 0.07 * (1 - t * 0.62) + 0.004, [1, 0.05, 0.2], { c2: C.scarf2, b: ['neck', 'scA', 'scA', 'scA'], m: 'fur', g: [0.3, 0.95], th: 0.03 }),
          ribbon(C.scarf, swirl([[-0.05, 0.46, 0.08], [-0.13, 0.46, -0.05], [-0.17, 0.52, -0.18]], [-0.21, 0.63, -0.27], 0.09, 1.1, -1.7, [-0.15, 0, -1], [0, 1, 0]), (t) => 0.058 * (1 - t * 0.62) + 0.004, [1, -0.05, -0.2], { c2: C.scarf2, b: ['neck', 'scB', 'scB', 'scB'], m: 'fur', g: [0.3, 0.95], th: 0.028 }),
          legs4((n, sx, sz) => [cap(C.fur, [sx * 0.075, 0.24, sz * 0.13 - 0.02], [sx * 0.09, 0.07, sz * 0.14 - 0.02], 0.056, 0.04, { b: n, k: 0.05 }), paw(C.mask, [sx * 0.09, 0, sz * 0.14 - 0.015], 0.05, n)]),
          tube(C.fur, [[0, 0.3, -0.25], [0, 0.32, -0.38], [0.02, 0.44, -0.47], [0.06, 0.6, -0.46], [0.12, 0.7, -0.4]], [0.05, 0.06, 0.066, 0.06, 0.008], { b: ['tail', 'tail', 'tail2', 'tail2'], m: 'fur', c2: C.mask, g: [0.5, 0.95], seg: 18 }),
          tufts(C.fur, [[[0.02, 0.74, 0.2], [0.09, 0.09, 0.03]], [[-0.01, 0.74, 0.2], [0.05, 0.12, 0.04]]], 0.042, 'head', { curl: 0.3 }),
        ],
        decals: [eyes('head', [0, 0.6, 0.2], 0.52, 0.02, 0.05, { style: 'jewel', iris: '#2f7fb8', iris2: '#a5efff', wide: 0.86 }), nose('head', [0, 0.565, 0.33], 0.15, [0.021, 0.014, 0.012], '#d8707e'), wMouth('head', [0, 0.555, 0.32], -0.25, 0.022, 0.0055), cheeks('head', [0, 0.57, 0.2], 0.95, -0.18, [0.028, 0.016, 0.009], '#ffb0b4')],
      };
    },
  },
  zephyrret: {
    element: 'air', stage: 2, next: 'empyrrel', evo: { by: 'grow' }, plan: 'quad', speed: 4.4, habitat: ['meadow', 'grass', 'rock'], awake: 'day',
    colors: { fur: '#f3efe6', fur2: '#8fa3b8', mask: '#39506e', wind: '#e4fbff', wind2: '#7fd6ea', scarf: '#2f9fd6', scarf2: '#c8f3ff', cream: '#ffffff', inner: '#f6b6bf' },
    build: (C) => {
      const bones = quadRig(0.12, 0.62, 0.42, -0.42, [0, 0.74, 0], { neck: { p: [0, 0.82, 0.44], parent: 'body' }, head: { p: [0, 1.1, 0.62], parent: 'neck' }, earL: { p: [-0.09, 1.26, 0.56], parent: 'head' }, earR: { p: [0.09, 1.26, 0.56], parent: 'head' }, scA: { p: [0.05, 0.98, 0.4], parent: 'neck', mo: [['z', 0.08, 2.6], ['y', 0.1, 1.9]] }, scB: { p: [-0.05, 0.98, 0.4], parent: 'neck', mo: [['z', 0.08, 2.4, 2], ['y', 0.1, 2.1, 1]] }, tail: { p: [0, 0.8, -0.5], parent: 'body' }, tail2: { p: [0, 0.98, -0.85], parent: 'tail', mo: ['x', 0.1, 2.2] }, tail3: { p: [0, 1.0, -1.2], parent: 'tail2', mo: ['x', 0.14, 2.2, 1] } });
      const sp = [[0, 0.76, -0.48], [0, 0.88, -0.24], [0, 0.89, 0.02], [0, 0.79, 0.24], [0, 0.8, 0.42]];
      return {
        bones, mat: 'fur',
        prims: [
          // it has stopped touching the ground: each paw runs on its own small whirlwind
          range(4, (i) => cap(C.fur, sp[i], sp[i + 1], [0.13, 0.135, 0.125, 0.125][i], [0.135, 0.125, 0.125, 0.12][i], { b: 'body', k: 0.08 })), range(4, (i) => cap(C.fur2, add(sp[i], [0, 0.11, 0]), add(sp[i + 1], [0, 0.11, 0]), 0.062, 0.062, { paint: 1, soft: 0.05, rough: 0.02 })),
          cap(C.fur, [0, 0.8, 0.4], [0, 1.1, 0.6], 0.12, 0.09, { b: 'neck', k: 0.1 }),
          ell(C.fur, 0, 1.16, 0.64, 0.135, 0.115, 0.14, { b: 'head', k: 0.05 }), cap(C.cream, [0, 1.13, 0.72], [0, 1.105, 0.85], 0.07, 0.035, { b: 'head', k: 0.05 }), both((s) => ell(C.fur, s * 0.07, 1.125, 0.68, 0.068, 0.058, 0.07, { b: 'head', k: 0.04 })),
          both((s) => cap(C.mask, [s * 0.055, 1.17, 0.77], [s * 0.15, 1.23, 0.6], 0.046, 0.018, { paint: 1, soft: 0.014, rough: 0.006 })), ell(C.fur2, 0, 1.28, 0.6, 0.045, 0.05, 0.12, { paint: 1, soft: 0.03, rough: 0.01 }),
          both((s) => [ell(C.fur, s * 0.1, 1.265, 0.57, 0.052, 0.057, 0.026, { b: 'ear' + L(s), k: 0.02, rot: [-0.3, 0, -s * 0.5] }), ell(C.inner, s * 0.102, 1.267, 0.597, 0.028, 0.033, 0.02, { paint: 1, soft: 0.008 })]),
          // fur blown back from brow and cheeks
          both((s) => tufts(C.fur, [[[s * 0.1, 1.13, 0.62], [s * 0.09, -0.02, -0.2]], [[s * 0.09, 1.08, 0.62], [s * 0.07, -0.07, -0.17]]], 0.042, 'head')), [[0, 0.06, -0.2, 0.045], [0.03, 0.02, -0.17, 0.036], [-0.03, 0.02, -0.17, 0.036]].map(([x, y, z, w]) => blade(C.fur2, [x, 1.26, 0.66], [x * 2.4, 1.3 + y, 0.66 + z], w, { shape: 'tuft', n: [0, 1, 0.3], b: 'head', m: 'fur', c2: C.mask, curl: 0.2, th: 0.014 })),
          // the scarf has grown as long as its owner
          ruff([C.scarf, C.scarf2, C.scarf], [0, 0.98, 0.5], [0, 0.8, 0.6], { n: 17, r0: 0.09, len: 0.19, w: 0.06, lay: 0.72, b: 'neck', m: 'fur', c2: C.scarf2, sweep: 0.2, g: [0.4, 1.1] }), ruff([C.scarf2, C.scarf], [0, 0.92, 0.46], [0, 0.8, 0.6], { n: 16, r0: 0.105, len: 0.2, w: 0.062, lay: 0.82, b: 'neck', m: 'fur', c2: C.scarf, sweep: 0.2, seed: 8 }),
          both((s) => ribbon(C.scarf, swirl([[s * 0.06, 1.02, 0.44], [s * 0.2, 1.14, 0.2], [s * 0.26, 1.24, -0.14], [s * 0.24, 1.18, -0.44]], [s * 0.27, 1.34, -0.72], 0.17, 1.2, -1.6, [s * 0.1, 0, -1], [0, 1, 0]), (t) => 0.082 * (1 - t * 0.6) + 0.004, [1, 0, s * 0.25], { c2: C.scarf2, b: ['neck', s > 0 ? 'scA' : 'scB', s > 0 ? 'scA' : 'scB'], m: 'fur', g: [0.3, 0.95], th: 0.028, seg: 30, n: 20 })),
          // legs that end in wind
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.4 : -0.44, P = F ? [[sx * 0.09, 0.72, z], [sx * 0.13, 0.56, z + 0.04], [sx * 0.13, 0.42, z + 0.1]] : [[sx * 0.09, 0.74, z], [sx * 0.14, 0.58, z + 0.06], [sx * 0.13, 0.42, z - 0.04]]; return [cap(C.fur, P[0], P[1], 0.1, 0.062, { b: n, k: 0.06 }), cap(C.mask, P[1], P[2], 0.06, 0.042, { b: n, k: 0.03 }), ell(C.mask, P[2][0], P[2][1] - 0.02, P[2][2] + 0.03, 0.05, 0.04, 0.062, { b: n, k: 0.02 }), twister(C.wind, C.wind2, [P[2][0], 0.02, P[2][2]], 0.37, 0.16, n, { a: sx + sz })]; }),
          tube(C.fur, [[0, 0.8, -0.5], [0, 0.88, -0.72], [0, 1.02, -0.96], [0, 1.06, -1.24], [0, 0.96, -1.46]], [0.08, 0.085, 0.095, 0.085, 0.006], { b: ['tail', 'tail2', 'tail3'], m: 'fur', c2: C.mask, g: [0.45, 0.95], seg: 22 }), tufts(C.fur, [[[0.05, 0.95, -0.8], [0.06, 0.05, -0.2]], [[-0.05, 0.95, -0.8], [-0.06, 0.05, -0.2]], [[0, 1.0, -0.86], [0, 0.13, -0.2]], [[0, 0.98, -0.95], [0, -0.08, -0.22]]], 0.055, 'tail2'),
        ],
        decals: [eyes('head', [0, 1.165, 0.66], 0.72, 0.1, 0.036, { style: 'jewel', iris: '#2f8fd0', iris2: '#b8f5ff', wide: 0.95 }), nose('head', [0, 1.12, 0.8], 0.25, [0.02, 0.014, 0.012], '#d8707e')],
      };
    },
  },
  empyrrel: {
    element: 'air', stage: 3, evo: { by: 'grow' }, plan: 'serpent', hover: 0.7, speed: 4.6, habitat: ['meadow', 'grass', 'rock'], awake: 'day',
    colors: { fur: '#eef2fa', fur2: '#5f8fc4', back: '#2f5f9e', mask: '#1f3358', cloud: '#ffffff', cloud2: '#bcd6f2', rib: '#26a7e0', rib2: '#c9fbff', gold: '#f6c95a', gold2: '#fff0b0', cream: '#ffffff', wind: '#e8fdff', claw: '#2b3f66' },
    build: (C) => {
      const SP = [[0, 2.0, 1.02], [0.1, 1.62, 0.74], [0.24, 1.28, 0.34], [0.12, 1.22, -0.16], [-0.22, 1.42, -0.62], [-0.3, 1.62, -1.12], [0.0, 1.55, -1.62], [0.22, 1.3, -2.06], [0.1, 1.2, -2.46]];
      const bones = { body: { p: [0.12, 1.24, 0.1] }, neck: { p: [0.2, 1.35, 0.44], parent: 'body' }, neck2: { p: [0.08, 1.68, 0.8], parent: 'neck' }, head: { p: [0, 2.04, 1.02], parent: 'neck2' }, earL: { p: [-0.12, 2.26, 0.98], parent: 'head' }, earR: { p: [0.12, 2.26, 0.98], parent: 'head' } };
      range(5, (i) => { bones['seg' + (i + 1)] = { p: [[0.12, 1.22, -0.16], [-0.22, 1.42, -0.62], [-0.3, 1.62, -1.12], [0, 1.55, -1.62], [0.22, 1.3, -2.06]][i], parent: i ? 'seg' + i : 'body' }; });
      bones.jet = { p: SP[8], parent: 'seg5', mo: ['spin', 1.6] };
      both((k) => { const s = L(k); bones['rA' + s] = { p: [k * 0.14, 2.0, 0.86], parent: 'head', mo: [['z', 0.08, 1.5, k], ['y', 0.08, 1.1, k]] }; bones['rB' + s] = { p: [0.2 + k * 0.16, 1.36, 0.34], parent: 'body', mo: [['z', 0.1, 1.3, k * 2], ['y', 0.08, 1.2, k]] }; bones['rC' + s] = { p: [-0.22 + k * 0.14, 1.45, -0.7], parent: 'seg2', mo: [['z', 0.12, 1.2, k], ['y', 0.1, 1.0, k * 2]] }; bones['fore' + s] = { p: [0.2 + k * 0.15, 1.24, 0.34], parent: 'body', mo: ['x', 0.1, 1.4, k] }; bones['hind' + s] = { p: [-0.28 + k * 0.12, 1.5, -1.0], parent: 'seg3', mo: ['x', 0.1, 1.3, k] }; return []; });
      const bn = (t) => (t < 0.09 ? 'neck2' : t < 0.24 ? 'neck' : t < 0.36 ? 'body' : ['seg1', 'seg2', 'seg3', 'seg4', 'seg5'][Math.min(4, Math.floor((t - 0.36) / 0.128))]), rad = (t) => 0.165 + 0.055 * Math.sin(Math.PI * Math.min(1, t * 1.25)) - 0.1 * Math.pow(t, 3), N = 22, Q = range(N + 1, (i) => curve(SP, i / N));
      const puff = (p, r, b, seed) => { const R = rnd(seed), o = { b, m: 'cloud', k: 0.035, c2: C.cloud2, gd: [0, -1, -0.2], gr: [0.45, 1.1] }; return [ell(C.cloud, ...p, r, r, r, o), range(3, (i) => { const a = i * 2.1 + seed, q = r * (0.6 + 0.2 * R()); return ell(C.cloud, p[0] + Math.cos(a) * r * 0.8, p[1] + (R() - 0.4) * r, p[2] + Math.sin(a) * r * 0.8, q, q, q, o); })]; };
      return {
        bones, mat: 'fur',
        prims: [
          // the wind, when it was young, had this shape: a dragon of a ferret with a mane of cloud, six ribbons and a jet for a tail
          range(N, (i) => cap(C.fur, Q[i], Q[i + 1], rad(i / N), rad((i + 1) / N), { b: bn(i / N), k: 0.07, w: 0.09 })), range(N - 1, (i) => { const t = (i + 0.5) / N, r = rad(t); return [cap(C.fur2, add(Q[i], [0, r * 0.62, 0]), add(Q[i + 1], [0, r * 0.62, 0]), r * 0.82, r * 0.82, { paint: 1, soft: 0.04, rough: 0.03, op: 0.45 }), cap(C.back, add(Q[i], [0, r * 0.95, 0]), add(Q[i + 1], [0, r * 0.95, 0]), r * 0.62, r * 0.62, { paint: 1, soft: 0.04, rough: 0.03 })]; }),
          // the head: long and noble, the mask of its childhood drawn out like calligraphy
          ell(C.fur, 0, 2.12, 1.08, 0.17, 0.14, 0.19, { b: 'head', k: 0.08 }), cap(C.cream, [0, 2.09, 1.2], [0, 2.03, 1.44], 0.1, 0.055, { b: 'head', k: 0.06 }), both((s) => ell(C.fur, s * 0.1, 2.06, 1.12, 0.085, 0.08, 0.1, { b: 'head', k: 0.06 })), cap(C.cream, [0, 2.0, 1.12], [0, 1.965, 1.36], 0.06, 0.035, { b: 'head', k: 0.02 }),
          both((s) => cap(C.mask, [s * 0.07, 2.115, 1.3], [s * 0.2, 2.21, 1.02], 0.05, 0.02, { paint: 1, soft: 0.014, rough: 0.008 })), cap(C.back, [0, 2.24, 1.2], [0, 2.26, 0.95], 0.05, 0.09, { paint: 1, soft: 0.03 }),
          both((s) => [leaf(C.fur, [s * 0.11, 2.2, 1.0], [s * 0.25, 2.36, 0.86], 0.06, 0.022, [s * 0.3, 0.2, 1], { b: 'ear' + L(s), k: 0.025, c2: C.back }),
            // horns shaped by the wind
            tube(C.gold, [[s * 0.07, 2.23, 1.02], [s * 0.13, 2.43, 0.86], [s * 0.17, 2.52, 0.56], [s * 0.16, 2.5, 0.28]], [0.042, 0.038, 0.028, 0.003], { b: 'head', m: 'gloss', c2: C.gold2, seg: 18 }), tube(C.gold, [[s * 0.14, 2.48, 0.72], [s * 0.2, 2.6, 0.6], [s * 0.24, 2.66, 0.42]], [0.022, 0.018, 0.002], { b: 'head', m: 'gloss', c2: C.gold2 }),
            // whiskers like threads of air
            tube(C.rib2, swirl([[s * 0.06, 2.05, 1.42], [s * 0.22, 2.03, 1.52], [s * 0.38, 2.09, 1.38]], [s * 0.45, 2.16, 1.2], 0.06, 1, -1.2, [0, 0, -1], [0, 1, 0], 10), (t) => 0.014 - t * 0.008, { b: 'head', emit: 0.3, sides: 6, seg: 26 })]),
          gem(C.rib2, [0, 2.24, 1.19], [0, 2.3, 1.25], 0.038, { cut: 'brill', b: 'head', m: 'crystal', emit: 0.6, sides: 8 }),
          // the mane of cloud
          [[0, 2.14, 0.84, 0.19, 'head'], [0.2, 2.05, 0.86, 0.15, 'head'], [-0.2, 2.05, 0.86, 0.15, 'head'], [0.04, 1.93, 0.7, 0.21, 'neck2'], [0.25, 1.83, 0.78, 0.15, 'neck2'], [-0.17, 1.83, 0.8, 0.15, 'neck2'], [0.1, 1.74, 0.55, 0.21, 'neck2'], [0.31, 1.64, 0.62, 0.15, 'neck'], [-0.09, 1.63, 0.65, 0.15, 'neck'], [0.18, 1.56, 0.36, 0.18, 'neck'], [0.05, 1.7, 1.02, 0.15, 'neck2'], [0.12, 1.48, 0.86, 0.14, 'neck']].map(([x, y, z, r, b], i) => puff([x, y, z], r, b, i + 3)),
          // six ribbons
          both((s) => [ribbon(C.rib, swirl([[s * 0.16, 2.08, 0.86], [s * 0.42, 2.24, 0.6], [s * 0.62, 2.2, 0.2], [s * 0.6, 2.02, -0.16]], [s * 0.68, 2.18, -0.5], 0.17, 1.15, -1.6, [s * 0.1, 0, -1], [0, 1, 0]), swell(0.075), [0.8, s * 0.5, 0.3], { c2: C.rib2, b: ['head', 'rA' + L(s), 'rA' + L(s)], g: [0.2, 0.9], seg: 30, n: 20 }),
            ribbon(C.rib, swirl([[0.2 + s * 0.17, 1.38, 0.34], [0.2 + s * 0.52, 1.5, 0.08], [0.1 + s * 0.8, 1.36, -0.36], [s * 0.82, 1.12, -0.76]], [s * 0.88, 1.27, -1.1], 0.19, 1.15, -1.6, [s * 0.1, 0, -1], [0, 1, 0]), swell(0.095), [0.8, s * 0.5, 0.3], { c2: C.rib2, b: ['body', 'rB' + L(s), 'rB' + L(s)], g: [0.2, 0.9], seg: 30, n: 20 }),
            ribbon(C.rib, swirl([[-0.24 + s * 0.15, 1.5, -0.7], [-0.2 + s * 0.44, 1.66, -1.0], [-0.1 + s * 0.62, 1.68, -1.42]], [s * 0.6, 1.84, -1.78], 0.15, 1.15, -1.6, [s * 0.1, 0, -1], [0, 1, 0]), swell(0.075), [0.8, s * 0.5, 0.3], { c2: C.rib2, b: ['seg2', 'rC' + L(s), 'rC' + L(s)], g: [0.2, 0.9], seg: 26, n: 18 })]),
          // small strong paws, tucked for flight
          both((s) => { const F = 'fore' + L(s), H = 'hind' + L(s); return [cap(C.fur, [0.22 + s * 0.12, 1.24, 0.4], [0.24 + s * 0.27, 1.04, 0.42], 0.095, 0.06, { b: F, k: 0.06 }), cap(C.mask, [0.24 + s * 0.27, 1.04, 0.42], [0.24 + s * 0.25, 0.95, 0.6], 0.056, 0.05, { b: F, k: 0.03 }), range(3, (i, t) => tube(C.claw, [[0.24 + s * 0.25 + (t - 0.5) * 0.08, 0.95, 0.63], [0.24 + s * 0.25 + (t - 0.5) * 0.1, 0.92, 0.7], [0.24 + s * 0.25 + (t - 0.5) * 0.1, 0.86, 0.72]], [0.024, 0.018, 0.002], { b: F, m: 'gloss', sides: 6 })),
            cap(C.fur, [-0.28 + s * 0.1, 1.5, -1.0], [-0.28 + s * 0.24, 1.32, -1.06], 0.09, 0.055, { b: H, k: 0.06 }), cap(C.mask, [-0.28 + s * 0.24, 1.32, -1.06], [-0.28 + s * 0.23, 1.2, -1.24], 0.052, 0.045, { b: H, k: 0.03 })]; }),
          // the jet
          range(5, (k) => { const a0 = k / 5 * Math.PI * 2; return tube(k % 2 ? C.rib : C.wind, range(14, (i, t) => { const a = a0 + t * 4.4, r = 0.05 + 0.34 * Math.pow(t, 1.25); return [0.1 + Math.cos(a) * r - t * 0.12, 1.2 + Math.sin(a) * r - t * 0.02, -2.44 - t * 0.86]; }), (t) => 0.045 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.75)) + 0.004, { b: 'jet', c2: C.rib2, seg: 28, sides: 7, m: 'cloud' }); }), puff([0.1, 1.2, -2.46], 0.12, 'seg5', 21),
        ],
        decals: [eyes('head', [0, 2.125, 1.1], 0.72, 0.1, 0.044, { style: 'jewel', iris: '#f0a92e', iris2: '#fff0a0', wide: 1.0, lid: 0.34, lidC: C.mask, tilt: 0.28 }), nose('head', [0, 2.06, 1.34], 0.3, [0.034, 0.023, 0.018], '#c65a6c')],
      };
    },
  },
  pappuss: {
    element: 'air', stage: 1, next: ['dandelynx', 'thistlynx'], plan: 'hop', speed: 1.6, habitat: ['meadow', 'grass', 'plot'], awake: 'day',
    colors: { fur: '#fff6e6', fur2: '#e6d4b4', stalk: '#e8dcbc', down: '#ffffff', seed: '#b98544', leafA: '#5fae4c', inner: '#ffc3b8', green: '#8fc25e' },
    build: (C) => {
      const seed = seedOf(C), bones = { body: { p: [0, 0.38, 0] }, puffB: { p: [0, 0.42, -0.02], parent: 'body', mo: [['s', 0.02, 1.8], ['z', 0.03, 1.2]] }, earL: { p: [-0.14, 0.62, 0.16], parent: 'body' }, earR: { p: [0.14, 0.62, 0.16], parent: 'body' }, footL: { p: [-0.09, 0.12, 0.12], parent: 'body' }, footR: { p: [0.09, 0.12, 0.12], parent: 'body' }, tail: { p: [0, 0.3, -0.18], parent: 'body' }, tail2: { p: [0.05, 0.55, -0.44], parent: 'tail', mo: ['z', 0.12, 1.9] }, fly: { p: [0.4, 0.85, 0.1], parent: 'body', mo: [['py', 0.05, 1.1], ['px', 0.05, 0.7], ['z', 0.3, 0.9]] } };
      const ball = (n, k) => range(n, (i) => { const y = 1 - (i + 0.5) / n * k, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q, y, Math.sin(a) * q]; });
      return {
        bones, step: 0.03, mat: 'fur',
        prims: [
          // a kitten that is mostly dandelion clock; it holds its breath when the wind gets up
          ell(C.fur, 0, 0.38, 0, 0.2, 0.2, 0.2, { b: 'body', c2: C.fur2, gr: [0.5, 0] }), ell(C.fur, 0, 0.42, 0.13, 0.195, 0.165, 0.14, { b: 'body', k: 0.05 }), both((s) => ell(C.fur, s * 0.075, 0.365, 0.21, 0.075, 0.06, 0.06, { b: 'body', k: 0.05 })), ell(C.fur, 0, 0.365, 0.27, 0.045, 0.035, 0.03, { b: 'body', k: 0.03 }),
          both((s) => [blade(C.fur, [s * 0.115, 0.52, 0.14], [s * 0.2, 0.74, 0.12], 0.098, { shape: 'tuft', n: [s * 0.25, 0, 1], b: 'ear' + L(s), th: 0.035, m: 'fur', seg: 10 }), blade(C.inner, [s * 0.123, 0.545, 0.172], [s * 0.185, 0.69, 0.15], 0.06, { shape: 'tuft', n: [s * 0.25, 0, 1], b: 'ear' + L(s), th: 0.012, seg: 8 })]),
          // the clock: a hundred seeds, leaving the face free
          ball(82, 1.86).map((d) => ((d[2] > 0.42 && d[1] < 0.72 && d[1] > -0.8) || (d[1] < -0.72 && d[2] > -0.2) ? null : seed(add([0, 0.41, -0.03], d, 0.17), d, 0.2, 0.083, 'puffB', { n: 7 }))),
          both((s) => [ell(C.fur, s * 0.1, 0.075, 0.12, 0.075, 0.07, 0.1, { b: 'foot' + L(s), k: 0.02 }), cap(C.fur, [s * 0.09, 0.22, 0.08], [s * 0.1, 0.09, 0.1], 0.07, 0.06, { b: 'foot' + L(s), k: 0.04 }), leaf(C.fur, [s * 0.14, 0.27, 0.19], [s * 0.18, 0.19, 0.27], 0.045, 0.036, [0, 0, 1], { b: 'body', k: 0.03 })]),
          // leaves underneath, and a stalk for a tail
          ruff([C.leafA, C.green], [0, 0.17, 0], [0, 1, 0], { n: 9, r0: 0.09, len: 0.24, w: 0.055, lay: 0.42, shape: 'leaf', b: 'body', jag: 4, jagD: 0.35, seg: 12, curl: 0.12 }),
          tube(C.green, [[0, 0.26, -0.16], [0, 0.22, -0.32], [0.03, 0.4, -0.48], [0.07, 0.62, -0.5]], [0.028, 0.025, 0.022, 0.018], { b: ['tail', 'tail', 'tail2'], c2: C.leafA, seg: 16 }), orb(C.seed, [0.07, 0.65, -0.5], 0.034, { b: 'tail2', sides: 9 }), ball(14, 1.8).map((d) => seed(add([0.07, 0.65, -0.5], d, 0.025), d, 0.085, 0.045, 'tail2', { grain: 0, n: 6 })),
          // two seeds that got away
          seed([0.4, 0.8, 0.12], [0.3, 1, 0.1], 0.11, 0.06, 'fly', { n: 8 }), seed([-0.36, 0.95, 0.0], [-0.4, 1, 0.2], 0.1, 0.055, 'fly', { n: 8 }),
        ],
        decals: [eyes('body', [0, 0.42, 0.13], 0.66, 0.06, 0.057, { style: 'jewel', iris: '#d98a1e', iris2: '#ffe88a', wide: 0.9 }), nose('body', [0, 0.375, 0.2], 0.12, [0.019, 0.013, 0.011], '#e8798a'), wMouth('body', [0, 0.36, 0.2], -0.12, 0.022, 0.0055), cheeks('body', [0, 0.38, 0.13], 1.1, -0.16, [0.03, 0.018, 0.009], '#ffa9a0')],
      };
    },
  },
  dandelynx: {
    element: 'air', stage: 2, evo: { by: 'joy', need: 'hill' }, plan: 'quad', speed: 3.4, habitat: ['meadow', 'grass'], awake: 'day',
    colors: { fur: '#f7c65a', fur2: '#c77f2c', cream: '#fff4d6', sunA: '#ffd21f', sunB: '#ffae12', sunC: '#fff08a', leafA: '#4b9a45', leafB: '#9bd05a', down: '#ffffff', stalk: '#efe4c4', seed: '#8a5a2c', claw: '#6a4522', dark: '#7a4a24' },
    build: (C) => {
      const bones = quadRig(0.17, 0.74, 0.3, -0.36, [0, 0.86, 0], { neck: { p: [0, 1.0, 0.32], parent: 'body' }, head: { p: [0, 1.3, 0.5], parent: 'neck' }, mane: { p: [0, 1.26, 0.42], parent: 'neck', mo: ['s', 0.014, 1.8] }, earL: { p: [-0.12, 1.5, 0.46], parent: 'head' }, earR: { p: [0.12, 1.5, 0.46], parent: 'head' }, tail: { p: [0, 0.98, -0.52], parent: 'body' }, fly: { p: [0.5, 1.9, 0.3], parent: 'body', mo: [['py', 0.08, 0.9], ['px', 0.06, 0.6], ['z', 0.25, 0.8]] } });
      const seed = seedOf(C), S8 = { n: 9, seg: 4 };
      // rows of strap petals, narrow and dense, like the real flower
      const row = (cols, z, r0, len, w, lay, n, sd) => ruff(cols, [0, 1.27, z], [0, 0.18, 1], { n, r0, len, w, lay, shape: 'sword', b: 'mane', seed: sd, jit: 0.16, seg: 5, th: 0.012, cup: 0.3, bow: 0.08 });
      return {
        bones, mat: 'fur',
        prims: [
          // the kitten was happy on a windy hill, and flowered: a lynx with a whole dandelion sun round its face
          trunk(C.fur, { w: 0.215, top: 1.12, low: 0.62, zf: 0.28, zb: -0.4, rump: 1.12, waist: 0.66, c2: C.fur2, gd: [0, -1, 0], gr: [0.5, 1.2] }), ell(C.cream, 0, 0.72, 0.06, 0.12, 0.09, 0.34, { paint: 1, soft: 0.04, rough: 0.02 }),
          ell(C.fur2, 0, 1.0, -0.15, 0.24, 0.15, 0.42, { paint: 1, soft: 0.02, pat: 'spot', freq: 8.5, size: 0.24, op: 0.75 }),
          cap(C.fur, [0, 1.0, 0.3], [0, 1.26, 0.46], 0.16, 0.13, { b: 'neck', k: 0.12 }),
          ell(C.fur, 0, 1.33, 0.54, 0.165, 0.148, 0.155, { b: 'head', k: 0.06 }), both((s) => [ell(C.cream, s * 0.04, 1.265, 0.69, 0.055, 0.045, 0.05, { b: 'head', k: 0.03 }), ell(C.cream, s * 0.105, 1.255, 0.59, 0.078, 0.072, 0.08, { b: 'head', k: 0.05 }), ell(C.cream, s * 0.062, 1.41, 0.675, 0.03, 0.02, 0.04, { paint: 1, soft: 0.012 })]), cap(C.fur, [0, 1.35, 0.65], [0, 1.29, 0.72], 0.05, 0.036, { b: 'head', k: 0.04 }), both((s) => ell(C.fur2, s * 0.03, 1.46, 0.65, 0.011, 0.045, 0.05, { paint: 1, soft: 0.008 })), ell(C.cream, 0, 1.215, 0.65, 0.045, 0.03, 0.05, { b: 'head', k: 0.03 }),
          both((s) => [leaf(C.fur, [s * 0.09, 1.43, 0.56], [s * 0.21, 1.69, 0.52], 0.08, 0.026, [s * 0.2, 0.1, 1], { b: 'ear' + L(s), k: 0.03, c2: C.dark, gd: [s * 0.3, 1, 0], gr: [0.4, 1] }), leaf(C.cream, [s * 0.11, 1.47, 0.59], [s * 0.19, 1.63, 0.56], 0.04, 0.026, [s * 0.2, 0.1, 1], { paint: 1, soft: 0.01 }), seed([s * 0.21, 1.67, 0.52], [s * 0.28, 1, -0.1], 0.16, 0.095, 'ear' + L(s), S8), seed([s * 0.2, 1.65, 0.51], [s * 0.85, 1, -0.2], 0.11, 0.065, 'ear' + L(s), S8)]),
          // the sun
          row([C.sunB, C.sunA], 0.58, 0.12, 0.15, 0.03, -0.2, 34, 2), row([C.sunA, C.sunC], 0.54, 0.13, 0.24, 0.033, 0.0, 38, 3), row([C.sunA, C.sunB], 0.49, 0.13, 0.32, 0.036, 0.15, 40, 4), row([C.sunC, C.sunA], 0.43, 0.13, 0.38, 0.038, 0.34, 40, 5), row([C.sunB, C.sunA], 0.37, 0.13, 0.4, 0.04, 0.55, 36, 6),
          ruff([C.leafA, C.leafB], [0, 1.18, 0.32], [0, 0.3, 1], { n: 14, r0: 0.12, len: 0.36, w: 0.055, lay: 0.72, shape: 'leaf', b: 'mane', seg: 7, curl: -0.15 }),
          // long lynx legs with leaves at the elbows
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.3 : -0.38; return [beastLeg(C.fur, n, sx, F, { at: [0.15, z], h: F ? 0.86 : 0.98, r: F ? 0.092 : 0.1, c2: C.cream }), paw(C.cream, [sx * 0.145, 0, F ? 0.35 : -0.37], 0.09, n, { claw: C.claw, m: 'fur' }), range(3, (i, t) => blade(i % 2 ? C.leafB : C.leafA, [sx * 0.15, (F ? 0.5 : 0.42) + t * 0.08, z - (F ? 0.07 : 0.06)], [sx * (0.2 + t * 0.03), (F ? 0.42 : 0.4) + t * 0.13, z - 0.27 + t * 0.03], 0.042, { n: [sx, 0.3, 0], b: n, jag: 4, jagD: 0.4, seg: 12 }))]; }),
          // the tail is a second, smaller sun
          tube(C.fur, [[0, 0.98, -0.5], [0, 1.05, -0.6], [0, 1.16, -0.66]], [0.055, 0.045, 0.04], { b: 'tail', m: 'fur' }), ruff([C.leafA, C.leafB], [0, 1.16, -0.66], [0, 0.85, -0.5], { n: 8, r0: 0.02, len: 0.16, w: 0.04, lay: 0.2, shape: 'leaf', b: 'tail', seg: 5 }), [[0.17, 0.1], [0.13, -0.25], [0.08, -0.6]].map(([l, y], i) => ruff([C.sunA, i ? C.sunC : C.sunB], [0, 1.17, -0.665], [0, 0.85, -0.5], { n: 18 - i * 4, r0: 0.015, len: l, w: 0.024, lay: y, shape: 'sword', b: 'tail', seg: 3, seed: i })),
          seed([0.52, 1.82, 0.28], [0.4, 1, 0], 0.15, 0.09, 'fly', S8), seed([-0.55, 1.98, 0.0], [-0.3, 1, 0.2], 0.13, 0.08, 'fly', S8), seed([0.28, 2.06, -0.2], [0.1, 1, 0.3], 0.11, 0.07, 'fly', S8),
        ],
        decals: [eyes('head', [0, 1.34, 0.55], 0.62, 0.06, 0.044, { style: 'jewel', iris: '#5a9c22', iris2: '#d8f27a', wide: 0.95 }), nose('head', [0, 1.3, 0.66], 0.1, [0.025, 0.017, 0.014], '#a8543a'), mouthLine('head', [0, 1.28, 0.6], -0.35, [[-0.045, 0.012], [-0.02, -0.004], [0, 0.008], [0.02, -0.004], [0.045, 0.012]], 0.0055)],
      };
    },
  },
  thistlynx: {
    element: 'air', stage: 2, evo: { by: 'weather', need: 'storm' }, plan: 'quad', speed: 3.6, habitat: ['rock', 'meadow'], awake: 'night',
    colors: { fur: '#6d7a94', fur2: '#333c58', cream: '#c3cde0', thorn: '#7f9c86', thorn2: '#e4f2c8', purple: '#a13bd6', purple2: '#ff8df2', deep: '#4c1c7c', glow: '#f3a8ff', claw: '#1c1e30', dark: '#1e2238' },
    build: (C) => {
      const bones = quadRig(0.18, 0.7, 0.34, -0.36, [0, 0.8, 0], { neck: { p: [0, 0.92, 0.36], parent: 'body' }, head: { p: [0, 1.06, 0.62], parent: 'neck' }, mane: { p: [0, 1.0, 0.46], parent: 'neck', mo: ['s', 0.012, 2.4] }, earL: { p: [-0.12, 1.24, 0.56], parent: 'head' }, earR: { p: [0.12, 1.24, 0.56], parent: 'head' }, tail: { p: [0, 0.98, -0.54], parent: 'body' }, tail2: { p: [0, 1.2, -0.74], parent: 'tail', mo: ['z', 0.1, 2.4] } });
      const ax = [0, 0.2, 1];
      // a thistle: a cup of barbs and a brush of purple
      const thistle = (at, d, r, b) => { const D = unit(d); return [orb(C.thorn, at, r * 0.62, { b, sides: 10, c2: C.fur2 }), range(3, (k) => ruff([C.thorn, C.thorn2], add(at, D, r * (k * 0.32 - 0.25)), D, { n: 9, r0: r * 0.5, len: r * 0.6, w: r * 0.14, lay: -0.35, shape: 'spike', b, seg: 3, seed: k, th: r * 0.06 })), range(3, (k) => ruff([C.purple, C.purple2], add(at, D, r * 0.45), D, { n: 13 - k * 3, r0: r * (0.34 - k * 0.1), len: r * (1.1 + k * 0.12), w: r * 0.13, lay: -(0.72 + k * 0.1), shape: 'fin', b, seg: 4, seed: k + 5, c2: C.purple2, emit2: 0.25, th: r * 0.05 }))]; };
      return {
        bones, mat: 'fur',
        prims: [
          // the kitten was out in the storm, and set its heart against it: thorns where the down was, and thistles in full, angry flower
          trunk(C.fur, { w: 0.27, top: 1.12, low: 0.5, zf: 0.34, zb: -0.42, rump: 1.06, waist: 0.6, c2: C.fur2, gr: [0.4, 1.05] }), ell(C.cream, 0, 0.66, 0.08, 0.12, 0.08, 0.34, { paint: 1, soft: 0.04, rough: 0.02 }),
          ell(C.dark, 0, 0.94, -0.1, 0.3, 0.26, 0.5, { paint: 1, soft: 0.02, pat: 'stripe', axis: [0, 0.35, 1], freq: 6.5, duty: 0.24, warp: 1.2, op: 0.8 }),
          cap(C.fur, [0, 0.92, 0.34], [0, 1.06, 0.58], 0.2, 0.15, { b: 'neck', k: 0.12 }),
          xf([ell(C.fur, 0, 1.09, 0.66, 0.16, 0.135, 0.16, { b: 'head', k: 0.06, c2: C.fur2, gr: [0.5, 1.1] }), both((s) => [ell(C.cream, s * 0.042, 1.015, 0.86, 0.054, 0.042, 0.058, { b: 'head', k: 0.025 }), ell(C.fur, s * 0.1, 1.03, 0.69, 0.078, 0.072, 0.08, { b: 'head', k: 0.05 }), ell(C.dark, s * 0.075, 1.17, 0.78, 0.062, 0.022, 0.05, { b: 'head', k: 0.025, rot: [0, 0, s * 0.38] })]), cap(C.fur, [0, 1.12, 0.77], [0, 1.055, 0.9], 0.062, 0.042, { b: 'head', k: 0.04 }), ell(C.cream, 0, 0.955, 0.8, 0.048, 0.034, 0.066, { b: 'head', k: 0.02 }), both((s) => tube('#ffffff', [[s * 0.046, 1.0, 0.895], [s * 0.05, 0.95, 0.91], [s * 0.044, 0.9, 0.895]], [0.015, 0.012, 0.001], { b: 'head', m: 'gloss', sides: 6 })),
          both((s) => [leaf(C.fur2, [s * 0.09, 1.17, 0.62], [s * 0.25, 1.4, 0.52], s > 0 ? 0.075 : 0.068, 0.024, [s * 0.2, 0.3, 1], { b: 'ear' + L(s), k: 0.03 }), leaf(C.purple, [s * 0.12, 1.21, 0.64], [s * 0.22, 1.35, 0.575], 0.036, 0.026, [s * 0.2, 0.3, 1], { paint: 1, soft: 0.01 }), range(4, (i, t) => blade(i % 2 ? C.purple2 : C.purple, [s * 0.24, 1.38, 0.53], [s * (0.26 + t * 0.12), 1.64 - t * 0.06, 0.46 - t * 0.06], 0.024, { shape: 'fin', n: [s * 0.4, 0, 1], b: 'ear' + L(s), seg: 6, emit2: 0.35 }))]), both((s) => range(5, (i, t) => blade(i % 2 ? C.fur2 : C.fur, [s * 0.12, 1.12 - t * 0.13, 0.7], [s * (0.27 - t * 0.07), 1.08 - t * 0.26, 0.6], 0.045, { shape: 'tuft', n: [s * 0.4, 0, 1], b: 'head', m: 'fur', c2: C.dark, seg: 7 }))), range(4, (i, t) => gem(C.thorn, [0, 1.2 + t * 0.015, 0.78 - t * 0.16], [0, 1.27 + t * 0.045, 0.76 - t * 0.2], 0.02 + t * 0.006, { sides: 5, tip: 0.05, b: 'head', c2: C.thorn2 })), cap(C.cream, [0.02, 1.2, 0.76], [0.12, 1.05, 0.8], 0.012, 0.006, { paint: 1, soft: 0.008 })], 1.2, [0, 1.06, 0.58], [0, 1.1, 0.66]),
          // the mane: barbs outside, a purple brush within
          ruff([C.purple, C.deep], [0, 1.05, 0.64], ax, { n: 28, r0: 0.13, len: 0.16, w: 0.027, lay: -0.1, shape: 'fin', b: 'mane', c2: C.purple2, seg: 4, seed: 4, emit2: 0.12 }), ruff([C.purple, C.purple2], [0, 1.03, 0.58], ax, { n: 30, r0: 0.14, len: 0.26, w: 0.03, lay: 0.15, shape: 'fin', b: 'mane', c2: C.purple2, seg: 4, seed: 5, emit2: 0.12 }), ruff([C.deep, C.purple], [0, 1.01, 0.51], ax, { n: 30, r0: 0.16, len: 0.33, w: 0.032, lay: 0.34, shape: 'fin', b: 'mane', c2: C.purple2, seg: 4, seed: 6, emit2: 0.1 }),
          ruff([C.thorn, C.thorn2], [0, 0.98, 0.43], ax, { n: 17, r0: 0.19, len: 0.5, w: 0.062, lay: 0.4, shape: 'spike', b: 'mane', c2: C.thorn2, seg: 6, seed: 7, curl: 0.25, cup: 0.4 }), ruff([C.fur2, C.thorn], [0, 0.95, 0.34], ax, { n: 15, r0: 0.22, len: 0.46, w: 0.068, lay: 0.65, shape: 'spike', b: 'body', c2: C.thorn2, seg: 6, seed: 8, curl: 0.2, cup: 0.4 }),
          // thorns down the spine and thistles on the shoulders
          range(7, (i, t) => { const z = 0.08 - t * 0.56, y = 1.0 + 0.07 * Math.sin(t * 2.6); return [gem(C.thorn, [0, y - 0.02, z], [0, y + 0.2 - Math.abs(t - 0.4) * 0.1, z - 0.13], 0.042, { sides: 5, tip: 0.05, b: 'body', c2: C.thorn2 }), both((s) => gem(C.thorn, [s * 0.08, y - 0.03, z - 0.03], [s * 0.18, y + 0.09, z - 0.12], 0.03, { sides: 5, tip: 0.05, b: 'body', c2: C.thorn2 }))]; }),
          both((s) => [thistle([s * 0.2, 1.02, 0.08], [s * 0.7, 0.9, -0.1], 0.1, 'body'), thistle([s * 0.17, 1.06, -0.36], [s * 0.7, 0.9, -0.3], 0.078, 'body')]),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.34 : -0.38; return [beastLeg(C.fur, n, sx, F, { at: [F ? 0.23 : 0.2, z], h: F ? 0.86 : 0.92, r: F ? 0.12 : 0.11, c2: C.fur2 }), paw(C.fur2, [sx * (F ? 0.23 : 0.2), 0, F ? 0.4 : -0.38], 0.118, n, { claw: C.thorn2, m: 'fur' }), range(3, (i, t) => gem(C.thorn, [sx * 0.18, (F ? 0.42 : 0.3) + t * 0.12, z - (F ? 0.08 : 0.12) + t * 0.05], [sx * 0.23, (F ? 0.42 : 0.3) + t * 0.18, z - (F ? 0.24 : 0.27) + t * 0.05], 0.024, { sides: 5, tip: 0.05, b: n, c2: C.thorn2 }))]; }),
          tube(C.fur2, [[0, 0.98, -0.5], [0, 1.0, -0.66], [0, 1.16, -0.75], [0, 1.28, -0.74]], [0.06, 0.05, 0.042, 0.036], { b: ['tail', 'tail', 'tail2'], m: 'fur' }), range(4, (i, t) => gem(C.thorn, [0, 1.0 + t * 0.2, -0.66 - t * 0.09], [0, 1.02 + t * 0.24, -0.8 - t * 0.09], 0.024, { sides: 5, tip: 0.05, b: 'tail2', c2: C.thorn2 })), thistle([0, 1.33, -0.74], [0, 1, 0.12], 0.13, 'tail2'),
        ],
        decals: xf([eyes('head', [0, 1.1, 0.68], 0.62, 0.1, 0.036, { style: 'slit', iris: C.glow, wide: 1.2, lid: 0.32, lidC: C.dark, tilt: 0.5 }), nose('head', [0, 1.075, 0.84], 0.0, [0.026, 0.017, 0.014], '#1c1a2c')], 1.2, [0, 1.06, 0.58], [0, 1.1, 0.66]),
      };
    },
  },
  origrue: {
    element: 'air', stage: 1, single: true, plan: 'fly', flap: 'z', glide: true, speed: 3, habitat: ['grass', 'meadow', 'rock'], awake: 'any',
    colors: { paper: '#f04a32', paper2: '#c9282c', shade: '#fbe9c8', ink: '#262a5c', red: '#fff4dc', gold: '#ffcf5e', washi: '#ffc24a', washi2: '#fff0c4' },
    build: (C) => {
      const bones = { body: { p: [0, 1.3, 0] }, neck: { p: [0, 1.42, 0.3], parent: 'body' }, head: { p: [0, 1.98, 0.66], parent: 'neck' }, wingL: { p: [-0.1, 1.46, 0.02], parent: 'body' }, wingR: { p: [0.1, 1.46, 0.02], parent: 'body' }, wingL2: { p: [-0.72, 1.74, 0.0], parent: 'wingL' }, wingR2: { p: [0.72, 1.74, 0.0], parent: 'wingR' }, tail: { p: [0, 1.34, -0.34], parent: 'body' }, legL: { p: [-0.07, 1.12, -0.1], parent: 'body', mo: ['x', 0.06, 1.6] }, legR: { p: [0.07, 1.12, -0.1], parent: 'body', mo: ['x', 0.06, 1.6, 1.2] } };
      // one facet of paper: four corners (or three), folded sharp
      const f = (c, a, b, d, e, o = {}) => web(c, [[a, b], [e || a, d]], { sag: 0, sub: 1, seg: 1, th: 0.014, ...o }), edge = (c, a, b, r, bn) => tube(c, [a, b], [r, r], { b: bn, sides: 5 });
      return {
        bones, mat: 'skin',
        prims: [
          // a crane folded from one sheet, long ago, for a wish; it flew off before the wish was finished
          ell(C.paper2, 0, 1.3, 0.0, 0.05, 0.05, 0.1, { b: 'body' }),
          // the body: a long folded diamond
          both((s) => { const A = [0, 1.42, 0.5], B = [0, 1.42, -0.62], K = [0, 0.86, 0.04], T = [0, 1.66, -0.04], S = [s * 0.3, 1.34, 0.0], M = [s * 0.12, 1.12, 0.32], o = { b: 'body' }; return [f(C.paper, A, T, S, null, o), f(C.paper2, T, B, S, null, o), f(C.paper2, A, M, S, null, o), f(C.shade, M, K, S, null, o), f(C.paper, A, K, M, null, o), f(C.shade, B, K, S, null, o), [[A, S], [S, B], [T, S], [S, K]].map(([a, b]) => edge(C.gold, a, b, 0.011, 'body')), range(3, (i) => orb(C.gold, [s * (0.2 + i * 0.012), 1.2 - i * 0.05 + 0.13, -0.24 + i * 0.09], 0.001, { b: 'body', sides: 4 }))].slice(0, 7); }),
          // the neck: a narrow strip, folded twice
          both((s) => { const P = [[0, 1.34, 0.28, 0.16], [0, 1.62, 0.6, 0.11], [0, 1.9, 0.52, 0.09], [0, 2.06, 0.62, 0.085]]; return range(3, (i) => { const a = P[i], b = P[i + 1], up = [0, 0.06, i === 1 ? -0.09 : -0.065], bk = (p) => add(p.slice(0, 3), up), fr = (p) => add(p.slice(0, 3), up, -1), sd = (p) => [s * p[3], p[1], p[2]]; return [f(i % 2 ? C.paper2 : C.paper, fr(a), fr(b), sd(b), sd(a), { b: 'neck' }), f(i === 2 ? C.ink : i % 2 ? C.shade : C.paper2, sd(a), sd(b), bk(b), bk(a), { b: 'neck' })]; }); }),
          // the head: a small red crown, an ink stroke for an eye, a bill as sharp as a crease
          both((s) => { const G = (p) => [p[0] * 1.9, 2.08 + (p[1] - 2.03) * 1.75, 0.62 + (p[2] - 0.6) * 1.5], ff = (c, a, b, d) => f(c, G(a), G(b), G(d), null, { b: 'head' }), N = [0, 2.02, 0.56], T = [0, 2.13, 0.68], F = [0, 2.06, 0.84], C1 = [0, 1.96, 0.76], S = [s * 0.065, 2.045, 0.7]; return [ff(C.red, N, T, S), ff(C.paper, T, F, S), ff(C.paper, F, C1, S), ff(C.paper2, C1, N, S), ff(C.gold, [0, 2.075, 0.8], [0, 1.98, 1.22], [s * 0.032, 2.03, 0.82]), ff(C.ink, [0, 2.0, 0.8], [0, 1.98, 1.22], [s * 0.032, 2.03, 0.82]), orb(C.ink, G([s * 0.045, 2.065, 0.745]), [0.018, 0.032, 0.034], { b: 'head', m: 'gloss', sides: 10 }), tube(C.ink, [[s * 0.052, 2.075, 0.725], [s * 0.066, 2.07, 0.69], [s * 0.056, 2.045, 0.62]].map(G), [0.011, 0.01, 0.002], { b: 'head', sides: 5 })]; }),
          // wings: pleated like a fan, each fold catching the light in its own way
          both((s) => { const n = 8, b1 = 'wing' + L(s), b2 = b1 + '2', R0 = [s * 0.08, 1.5, 0.2], R1 = [s * 0.08, 1.44, -0.3], W0 = [s * 0.78, 1.84, 0.26], W1 = [s * 0.68, 1.68, -0.52], inn = (v, k) => add(lerp3(R0, R1, v), [0, 1, 0], k), mid = (v, k) => add(lerp3(W0, W1, v), [0, 1, 0], k), tip = (v, k) => [s * (1.78 - 0.95 * Math.pow(v, 1.3)), 2.22 - 0.36 * v + k * 1.5, 0.02 - 0.92 * Math.sin(v * 1.45)];
            return [range(n, (i) => { const v0 = i / n, v1 = (i + 1) / n, z0 = i % 2 ? 0.045 : -0.02, z1 = i % 2 ? -0.02 : 0.045, m0 = mid(v0, z0), m1 = mid(v1, z1), t0 = tip(v0, z0), t1 = tip(v1, z1), c = i % 2 ? C.paper2 : C.paper, at = (u) => [lerp3(m0, t0, u), lerp3(m1, t1, u)], [g0, g1] = at(0.2), [h0, h1] = at(0.36), [q0, q1] = at(0.64), o = { b: b2 }; return [f(c, inn(v0, z0 * 0.4), m0, m1, inn(v1, z1 * 0.4), { b: b1 }), f(c, m0, g0, g1, m1, o), f(i % 2 ? C.washi : C.washi2, g0, h0, h1, g1, o), f(c, h0, q0, q1, h1, o), f(C.ink, q0, t0, t1, q1, o), edge(C.gold, g0, g1, 0.008, b2), edge(C.gold, h0, h1, 0.008, b2)]; }),
              edge(C.gold, R0, mid(0, -0.02), 0.011, b1), edge(C.gold, mid(0, -0.02), tip(0, -0.02), 0.011, b2),
              // the red seal of whoever folded it
              s > 0 && [1, -1].map((k) => { const u = unit(add(W0, R0, -1)), v = unit(add(W1, W0, -1)), up = [0, k, 0], o = add(lerp3(inn(0.4, 0), mid(0.4, 0), 0.6), up, 0.055), q = (a, d) => add(add(o, u, a), v, d); return [f(C.red, q(-0.1, -0.1), q(0.1, -0.1), q(0.1, 0.1), q(-0.1, 0.1), { b: b1 }), halo(C.paper, add(o, up, 0.012), 0.06, 0.012, b1, { f: up, emit: 0, seg: 13 }), orb(C.paper, add(o, up, 0.012), [0.022, 0.01, 0.022], { b: b1, sides: 8 })]; })]; }),
          // the tail: three folded points
          [-1, 0, 1].map((k) => both((s) => { const B = [k * 0.03, 1.38, -0.4], E = [k * 0.44, 1.86 - Math.abs(k) * 0.3, -1.3 + Math.abs(k) * 0.12], M = [k * 0.22 + s * 0.12, 1.46, -0.82], U = [k * 0.22, 1.66 - Math.abs(k) * 0.08, -0.8]; return [f(k ? C.paper2 : C.paper, B, U, M, null, { b: 'tail' }), f(k ? C.ink : C.red, U, E, M, null, { b: 'tail' })]; })),
          // legs, folded back for the flight
          both((s) => { const b = 'leg' + L(s); return [edge(C.ink, [s * 0.07, 1.16, -0.1], [s * 0.075, 0.83, -0.37], 0.022, b), edge(C.ink, [s * 0.075, 0.83, -0.37], [s * 0.08, 0.9, -0.88], 0.018, b), [-0.05, 0, 0.05].map((x) => edge(C.gold, [s * 0.08, 0.9, -0.88], [s * 0.08 + x, 0.86, -1.02], 0.012, b))]; }),
        ],
        decals: [],
      };
    },
  },
  nimbaleen: {
    element: 'air', stage: 1, single: true, plan: 'float', hover: 0.9, speed: 1.1, habitat: ['meadow', 'grass', 'rock'], awake: 'any',
    colors: { cloud: '#ffffff', cloud2: '#dbe7f8', storm: '#7f92bd', storm2: '#5a6b9c', rain: '#8fd4ff', rain2: '#dff6ff', grass: '#7cc24e', grass2: '#4f9a44', earth: '#8a6a4a', earth2: '#5f4632', trunk: '#7a5236', leafA: '#4fa044', leafB: '#9ad65a', leafdark: '#2f7040', petal: '#ffb3cf', water: '#6fd0f4', iris: '#2f5fa8', house: '#fff1d6', roof: '#d8604a', glow: '#ffdf8a' },
    build: (C) => {
      const bones = { body: { p: [0, 1.75, 0] }, seg1: { p: [0, 1.75, -0.8], parent: 'body', mo: ['x', 0.05, 1.1] }, seg2: { p: [0, 1.78, -1.5], parent: 'seg1', mo: ['x', 0.09, 1.1, -0.9] }, fluke: { p: [0, 1.9, -2.1], parent: 'seg2', mo: ['x', 0.16, 1.1, -1.8] }, finL: { p: [-0.72, 1.4, 0.5], parent: 'body', mo: ['z', 0.12, 1.0] }, finR: { p: [0.72, 1.4, 0.5], parent: 'body', mo: ['z', -0.12, 1.0] }, tree: { p: [0.02, 2.62, -0.05], parent: 'body' }, rainB: { p: [0, 1.3, 1.0], parent: 'body', mo: ['py', 0.05, 5] }, bow: { p: [0, 2.4, 0.85], parent: 'body', mo: ['s', 0.03, 1.4] } };
      const R = rnd(12);
      const bump = range(46, (i) => { const y = 1 - (i + 0.5) / 46 * 1.35, q = Math.sqrt(1 - y * y), a = i * 2.39996, p = [Math.cos(a) * q * 0.72, 1.78 + y * 0.62, 0.12 + Math.sin(a) * q * 1.2], r = 0.19 + 0.13 * R(); if ((Math.abs(p[0]) < 0.42 && p[1] > 2.05 && p[2] < 0.5 && p[2] > -0.75) || (p[2] > 0.55 && p[1] < 1.9)) return null; return ell(p[1] > 1.75 ? C.cloud : C.cloud2, ...p, r, r * 0.88, r, { b: p[2] < -0.75 ? 'seg1' : 'body', k: 0.05 }); });
      const drop = (p, l, r, b) => tube(C.rain2, [p, add(p, [0, -l * 0.7, 0]), add(p, [0, -l, 0])], [0.002, r, r * 0.7], { b, c2: C.rain, sides: 7, m: 'gloss', emit: 0.12 });
      return {
        bones, mat: 'cloud', step: 0.05,
        prims: [
          // a whale of cloud with an island on its back; somebody lives there, the lamp is lit in the evenings
          ell(C.cloud, 0, 1.76, 0.15, 0.78, 0.66, 1.3, { b: 'body', w: 0.14, c2: C.storm, gd: [0, -1, 0.1], gr: [0.35, 0.85] }), ell(C.cloud, 0, 1.8, 0.95, 0.66, 0.5, 0.62, { b: 'body', k: 0.2, w: 0.1, c2: C.cloud2, gd: [0, -1, 0], gr: [0.3, 1] }), bump,
          // the lower jaw: heavy with rain, pleated like a rorqual's throat
          ell(C.storm, 0, 1.4, 0.72, 0.6, 0.34, 0.88, { b: 'body', k: 0.03, w: 0.1, c2: C.storm2, gd: [0, -1, 0] }), both((s) => range(4, (i, t) => { const a = 0.18 + t * 0.95; return cap(C.cloud2, [s * Math.sin(a) * 0.54, 1.4 - Math.cos(a) * 0.33, 1.15], [s * Math.sin(a) * 0.6, 1.38 - Math.cos(a) * 0.34, -0.05], 0.018, 0.016, { paint: 1, soft: 0.018 }); })),
          // tail stock and flukes
          cap(C.cloud, [0, 1.76, -0.75], [0, 1.78, -1.45], 0.5, 0.28, { b: 'seg1', k: 0.2, w: 0.12 }), cap(C.cloud, [0, 1.78, -1.45], [0, 1.9, -2.0], 0.28, 0.13, { b: 'seg2', k: 0.12, w: 0.1 }), ell(C.storm, 0, 1.4, -0.95, 0.4, 0.18, 0.8, { paint: 1, soft: 0.14 }), [[0.3, 1.95, -1.0, 0.2], [-0.32, 1.9, -1.1, 0.19], [0.0, 2.1, -1.2, 0.19], [0.2, 1.9, -1.45, 0.15], [-0.18, 1.95, -1.55, 0.14]].map(([x, y, z, r]) => ell(C.cloud, x, y, z, r, r * 0.85, r, { b: z < -1.4 ? 'seg2' : 'seg1', k: 0.05 })),
          both((s) => [[0.14, 1.93, -2.12, 0.17], [0.36, 1.97, -2.22, 0.18], [0.58, 2.02, -2.36, 0.16], [0.79, 2.08, -2.53, 0.12], [0.94, 2.13, -2.68, 0.07]].map(([x, y, z, r], i) => ell(i > 1 ? C.cloud2 : C.cloud, s * x, y, z, r * 1.15, r * 0.6, r * 1.4, { b: 'fluke', k: 0.05, c2: C.storm, gd: [0, -1, 0], gr: [0.4, 1] }))),
          // flippers of trailing cloud
          both((s) => [[0.78, 1.38, 0.42, 0.24], [0.98, 1.24, 0.28, 0.2], [1.17, 1.12, 0.1, 0.16], [1.32, 1.04, -0.1, 0.11], [1.41, 1.01, -0.27, 0.07]].map(([x, y, z, r]) => ell(C.cloud, s * x, y, z, r, r * 0.6, r * 1.15, { b: 'fin' + L(s), k: 0.07, c2: C.storm, gd: [0, -1, 0], gr: [0.35, 1] }))),
          // baleen of rain, and rain that has already gone
          range(17, (i, t) => { const a = (t - 0.5) * 2.5; return drop([Math.sin(a) * 0.62, 1.62, 0.9 + Math.cos(a) * 0.7], 0.32 + 0.1 * (i % 3), 0.026, 'rainB'); }), range(14, (i) => { const a = i * 2.4, q = Math.sqrt((i + 1) / 14); return drop([Math.cos(a) * q * 0.46, 1.02 - (i % 4) * 0.13, 0.55 + Math.sin(a) * q * 0.6], 0.15, 0.019, 'rainB'); }),
          // the island
          lathe(C.earth2, [0, 2.02, -0.14], [0, 2.52, -0.14], [[0.001, 0], [0.3, 0.1], [0.5, 0.6], [0.54, 0.95], [0.4, 1]], { b: 'body', m: 'stone', c2: C.earth, sx: 1.25, up: [1, 0, 0], sides: 22, lobes: 7, lobeD: 0.12 }), lathe(C.grass2, [0, 2.46, -0.14], [0, 2.64, -0.14], [[0.555, 0], [0.57, 0.3], [0.46, 0.65], [0.22, 0.95], [0.001, 1]], { b: 'body', c2: C.grass, sx: 1.25, up: [1, 0, 0], sides: 22, lobes: 7, lobeD: 0.12, m: 'fur' }), ruff([C.grass, C.grass2], [0, 2.52, -0.14], [0, 1, 0], { n: 30, r0: 0.5, sy: 1.22, len: 0.1, w: 0.035, lay: 0.55, b: 'body', seg: 4 }),
          tube(C.trunk, [[0.03, 2.56, -0.2], [0.07, 2.8, -0.22], [-0.02, 3.0, -0.2], [0.02, 3.16, -0.2]], [0.075, 0.05, 0.045, 0.03], { b: 'tree', m: 'stone' }), tube(C.trunk, [[0.03, 2.92, -0.21], [0.16, 3.02, -0.2], [0.24, 3.1, -0.17]], [0.032, 0.025, 0.015], { b: 'tree', m: 'stone' }), bush([C.leafA, C.leafB, C.petal], C.leafdark, [0.0, 3.24, -0.2], 0.28, 26, 'tree', { seed: 3 }), bush([C.leafB, C.leafA, C.petal], C.leafdark, [0.29, 3.12, -0.15], 0.17, 16, 'tree', { seed: 5 }), bush([C.leafA, C.leafB], C.leafdark, [-0.2, 3.08, -0.26], 0.17, 16, 'tree', { seed: 7 }),
          // a very small house
          lathe(C.house, [-0.16, 2.54, 0.12], [-0.16, 2.72, 0.12], [[0.1, 0], [0.1, 1]], { sharp: 1, facet: 1, sides: 4, up: [1, 0, 1], b: 'body' }), lathe(C.roof, [-0.16, 2.71, 0.12], [-0.16, 2.86, 0.12], [[0.145, 0], [0.001, 1]], { sharp: 1, facet: 1, sides: 4, up: [1, 0, 1], b: 'body' }), orb(C.glow, [-0.16, 2.64, 0.195], [0.024, 0.03, 0.012], { b: 'body', emit: 1, sides: 8 }), orb(C.glow, [-0.083, 2.64, 0.12], [0.012, 0.03, 0.024], { b: 'body', emit: 1, sides: 8 }), [[0.25, 0.22], [-0.33, -0.25], [0.3, -0.45], [-0.1, 0.36], [0.12, 0.4]].map(([x, z], i) => flower(i % 2 ? C.house : C.petal, C.glow, [x, 2.57, z], 0.05, [0, 1, 0.3], 'body')),
          // a stream that falls off the edge and turns to mist
          ribbon(C.water, [[0.25, 2.6, 0.02], [0.45, 2.56, 0.08], [0.58, 2.48, 0.1], [0.72, 2.2, 0.12], [0.83, 1.85, 0.14]], (t) => 0.055 + t * 0.03, [0.1, 0, 1], { c2: C.rain2, b: 'body', m: 'gloss', seg: 14, n: 9 }), [[0.84, 1.82, 0.14, 0.1], [0.88, 1.76, 0.02, 0.07], [0.87, 1.78, 0.25, 0.075]].map(([x, y, z, r]) => orb(C.cloud, [x, y, z], r, { b: 'body', m: 'cloud', sides: 9 })),
          // when it breathes out: a small rainbow
          ['#ff7f8a', '#ffc04e', '#fff08a', '#7fe0a0', '#7fb8ff', '#c08cff'].map((c, i) => tube(c, range(11, (k, t) => { const a = -0.1 + t * 2.75, r = 0.46 - i * 0.034; return [0, 2.3 + Math.sin(a) * r * 1.25, 1.12 + Math.cos(a) * r]; }), [0.021, 0.021, 0.021], { b: 'bow', emit: 0.25, sides: 6, seg: 22 })),
        ],
        decals: [both((s) => ({ kind: 'eye', b: 'body', at: [s * 0.1, 1.68, 0.98], dir: [s * 1, 0.0, 0.35], size: 0.085, side: s, style: 'jewel', iris: C.iris, iris2: '#bfe8ff', wide: 0.95 }))],
      };
    },
  },
  tempestral: {
    element: 'air', stage: 1, single: true, legend: true, plan: 'fly', flap: 'z', glide: true, speed: 4, habitat: ['rock', 'meadow'], awake: 'any',
    colors: { slate: '#4a567e', slate2: '#2a3156', storm: '#6d7ca6', cloud: '#f6f8fd', cloud2: '#b9c6e2', down: '#dfe6f3', far: '#8296cc', beak: '#d9a44a', beak2: '#7d5426', eye: '#ffe27a', deep: '#0e3f63', calm: '#5fe6ea', calm2: '#dcfffb', flash: '#fff0a0', leg: '#c08a42', claw: '#23253a', wind: '#c9d8f0', gold: '#f0c25a' },
    build: (C) => {
      const bones = { body: { p: [0, 3.0, 0] }, neck: { p: [0, 3.6, 0.1], parent: 'body', mo: ['x', 0.02, 0.9] }, head: { p: [0, 4.35, 0.42], parent: 'neck' }, crest: { p: [0, 4.66, 0.3], parent: 'head', mo: [['x', 0.05, 1.3], ['z', 0.03, 0.9]] }, eyeB: { p: [0, 3.06, 0.1], parent: 'body', mo: ['spin', 0.5] }, wingL: { p: [-0.4, 3.45, -0.1], parent: 'body' }, wingR: { p: [0.4, 3.45, -0.1], parent: 'body' }, wingL2: { p: [-0.4, 2.8, -0.2], parent: 'body' }, wingR2: { p: [0.4, 2.8, -0.2], parent: 'body' }, handL: { p: [-2.0, 4.3, -0.2], parent: 'wingL', mo: ['z', 0.05, 1.1] }, handR: { p: [2.0, 4.3, -0.2], parent: 'wingR', mo: ['z', -0.05, 1.1] }, legsB: { p: [0, 2.2, 0], parent: 'body', mo: ['x', 0.05, 1.1] }, funnel: { p: [0, 1.6, -0.62], parent: 'body', mo: ['spinY', 1.6] } };
      const UP = { sh: [0.42, 3.5, -0.12], el: [1.2, 4.2, -0.3], wr: [2.15, 4.42, -0.22], tip: [3.05, 4.95, -0.42] }, LO = { sh: [0.36, 2.86, -0.22], el: [1.1, 2.74, -0.44], wr: [1.8, 2.36, -0.46], tip: [2.45, 1.82, -0.62] };
      // the breast is a ball; a point on it, r out from its middle, at angle a
      const ch = (a, r, k = 1) => { const q = Math.min(1.45, r); return [Math.sin(q) * Math.cos(a) * 0.7 * k, 3.06 + Math.sin(q) * Math.sin(a) * 0.7 * k, 0.1 + Math.cos(q) * 0.62 * k]; };
      return {
        bones, step: 0.055, mat: 'fur',
        prims: [
          // the weather's oldest bird: four wings of thunderhead, a waterspout for a tail, and in its breast the one quiet place in the storm
          ell(C.slate, 0, 3.06, 0.05, 0.68, 0.7, 0.62, { b: 'body', c2: C.slate2, gd: [0, -1, 0] }), ell(C.slate, 0, 2.46, -0.2, 0.44, 0.62, 0.42, { b: 'body', k: 0.2, c2: C.slate2, gd: [0, -1, 0] }), ell(C.slate, 0, 3.45, -0.16, 0.56, 0.36, 0.4, { b: 'body', k: 0.16 }), both((s) => ell(C.slate, s * 0.42, 3.42, -0.1, 0.27, 0.27, 0.27, { b: 'wing' + L(s), k: 0.12 })),
          cap(C.slate, [0, 3.5, 0.02], [0, 3.95, 0.24], 0.4, 0.24, { b: 'neck', k: 0.16, c2: C.storm }), cap(C.storm, [0, 3.95, 0.24], [0, 4.4, 0.4], 0.24, 0.2, { b: 'neck', k: 0.1, c2: C.down }),
          // a head like an old statue: a heavy hooked bill, a low brow, a small pale eye
          xf([ell(C.down, 0, 4.58, 0.46, 0.27, 0.27, 0.32, { b: 'head', k: 0.08, c2: C.cloud }), both((s) => [ell(C.slate, s * 0.17, 4.68, 0.62, 0.13, 0.055, 0.2, { b: 'head', k: 0.03, rot: [0.18, -s * 0.2, s * 0.32] }), ell(C.slate2, s * 0.2, 4.58, 0.64, 0.12, 0.09, 0.15, { paint: 1, soft: 0.03 }), ell(C.down, s * 0.15, 4.42, 0.6, 0.12, 0.11, 0.18, { b: 'head', k: 0.06 })]),
          cap(C.beak, [0, 4.56, 0.7], [0, 4.45, 1.24], 0.17, 0.125, { b: 'head', k: 0.03, m: 'horn', c2: C.beak2, gd: [0, 0, -1], gr: [0.2, 1.2] }), ell(C.beak, 0, 4.62, 0.98, 0.06, 0.07, 0.36, { b: 'head', k: 0.05, m: 'horn', rot: [0.2, 0, 0] }), both((s) => cap(C.beak, [s * 0.1, 4.46, 0.72], [s * 0.07, 4.38, 1.18], 0.1, 0.08, { b: 'head', k: 0.04, m: 'horn' })), tube(C.beak2, [[0, 4.52, 1.2], [0, 4.44, 1.37], [0, 4.28, 1.4], [0, 4.17, 1.33]], [0.125, 0.105, 0.06, 0.006], { b: 'head', m: 'horn', c2: C.claw, sides: 10 }), cap(C.beak2, [0, 4.34, 0.68], [0, 4.27, 1.16], 0.105, 0.07, { b: 'head', k: 0.02, m: 'horn', c2: C.beak }), both((s) => cap(C.claw, [s * 0.13, 4.55, 0.94], [s * 0.125, 4.53, 1.04], 0.018, 0.012, { paint: 1, soft: 0.008 })),
          // cirrus: a crest that streams back, and a ruff of torn cloud
          range(9, (i, t) => { const u = (t - 0.5) * 2, l = 1.25 - Math.abs(u) * 0.5; return blade(i % 2 ? C.cloud : C.cloud2, [u * 0.15, 4.8 - Math.abs(u) * 0.06, 0.4], [u * 0.55, 4.86 + l * 0.42 * (1 - Math.abs(u) * 0.6), 0.36 - l], 0.12, { shape: 'feather', n: [u * 0.8, 1, 0.3], b: 'crest', m: 'fur', c2: C.far, curl: 0.24, seg: 10 }); }),
          ], 1.32, [0, 4.32, 0.4], [0, 4.36, 0.42]),
          ruff([C.down, C.cloud2, C.cloud], [0, 3.98, 0.24], [0, 0.85, 0.5], { n: 17, r0: 0.17, len: 0.5, w: 0.17, lay: 0.8, shape: 'feather', b: 'neck', c2: C.storm, m: 'fur', seg: 6 }), ruff([C.cloud, C.cloud2], [0, 3.72, 0.12], [0, 0.85, 0.4], { n: 19, r0: 0.28, len: 0.62, w: 0.22, lay: 0.72, shape: 'feather', b: 'body', c2: C.slate, m: 'fur', seg: 6, seed: 7, a0: 0.9, a1: 5.4 }),
          // the mantle, shingled down the back
          range(4, (j) => range(5 - (j % 2), (i, t) => { const u = (t - 0.5) * (1.1 - j * 0.18), y = 3.5 - j * 0.3; return blade([C.storm, C.slate, C.slate2][(i + j) % 3], [u * 0.8, y, -0.56 + Math.abs(u) * 0.24], [u * 1.0, y - 0.5, -0.74 + Math.abs(u) * 0.24 + j * 0.03], 0.17, { shape: 'feather', n: [u * 0.7, 0.2, -1], b: 'body', m: 'fur', c2: C.cloud2, g: [0.6, 1.1], seg: 6 }); })),
          // the eye of the hurricane, and the bands of cloud that go round it
          lathe(C.deep, [0, 3.06, 0.6], [0, 3.06, 0.8], [[0.36, 0], [0.3, 0.3], [0.2, 0.42], [0.001, 0.46]], { b: 'eyeB', c2: C.calm, m: 'gloss', sides: 26, emit: 0.25, emit2: 0.9 }), orb(C.calm2, [0, 3.06, 0.69], [0.085, 0.085, 0.05], { b: 'eyeB', emit: 1.2, sides: 12 }),
          halo(C.cloud, [0, 3.06, 0.66], 0.32, 0.075, 'eyeB', { emit: 0.1, m: 'cloud', seg: 25, sides: 8 }), range(5, (i) => { const a0 = i * Math.PI * 0.4, P = range(16, (j, t) => ch(a0 + t * 2.7, 0.5 + t * 0.95, 1.03 + 0.05 * Math.sin(Math.PI * t))); return [tube(i % 2 ? C.cloud : C.cloud2, P, (t) => 0.03 + 0.085 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)), { b: 'eyeB', m: 'cloud', c2: C.cloud, seg: 26, sides: 7 }), range(4, (j, t) => orb(C.cloud, curve(P, 0.25 + t * 0.5), 0.1 - Math.abs(t - 0.4) * 0.05, { b: 'eyeB', m: 'cloud', sides: 8 }))]; }),
          // four wings: dark above like a front coming in, white at the edge, with sheet lightning in the quills
          both((s) => [wingF(s, UP, { c: C.storm, c2: C.cloud, cov: C.slate, cov2: C.storm, cov3: C.slate2, n: 14, len: 1.62, w: 0.19, back: [-0.02, -1, -0.32], up: [0, -0.15, 1], b: ['wing' + L(s), 'hand' + L(s)], g: [0.35, 0.8], m: 'fur', r: 0.12, arm: C.slate2, vein: C.flash, veinE: 0.7 }), wingF(s, LO, { c: C.storm, c2: C.cloud, cov: C.slate, cov2: C.storm, cov3: C.slate2, n: 12, len: 1.18, w: 0.19, back: [-0.1, -1, -0.4], up: [0, -0.15, 1], b: 'wing' + L(s) + '2', g: [0.3, 0.8], m: 'fur', r: 0.1, arm: C.slate2 }),
            // thunderheads that pile up along the arms
            [[0.75, 3.98, 0.2], [1.12, 4.26, 0.24], [1.5, 4.4, 0.2], [1.9, 4.5, 0.2], [2.3, 4.6, 0.14], [2.62, 4.76, 0.1]].map(([x, y, r], i) => range(3, (j) => orb(j ? C.cloud2 : C.cloud, [s * (x + (j - 1) * r * 0.75), y + (j === 1 ? r * 0.5 : 0) - 0.02, -0.2 + (j % 2) * 0.05], [r, r * 0.8, r * 0.8], { b: x < 2 ? 'wing' + L(s) : 'hand' + L(s), m: 'cloud', sides: 9 }))),
            tube(C.flash, [[1.0, 4.02], [1.18, 3.72], [1.1, 3.66], [1.34, 3.3], [1.26, 3.26], [1.42, 2.9]].map(([x, y]) => [s * x, y, -0.02 - (4 - y) * 0.2]), [0.02, 0.034, 0.03, 0.03, 0.022, 0.004], { b: 'wing' + L(s), emit: 1.1, m: 'star', seg: 5, sides: 5 }).valueOf()]),
          // legs, loose under it, and claws that have carried off a ship's bell or two
          both((s) => [cap(C.slate, [s * 0.24, 2.36, 0.06], [s * 0.34, 1.98, 0.2], 0.22, 0.12, { b: 'legsB', k: 0.1, c2: C.slate2 }), ruff([C.slate, C.storm], [s * 0.35, 1.98, 0.2], [0, 1, -0.2], { n: 9, r0: 0.05, len: 0.3, w: 0.13, lay: 0.85, shape: 'feather', b: 'legsB', m: 'fur', seg: 5 }), tube(C.leg, [[s * 0.35, 1.98, 0.2], [s * 0.37, 1.72, 0.12], [s * 0.38, 1.46, 0.2]], [0.075, 0.062, 0.075], { b: 'legsB', m: 'hide', sides: 9 }), orb(C.leg, [s * 0.38, 1.44, 0.22], 0.09, { b: 'legsB', m: 'hide', sides: 10 }), [[-0.6, 1], [0, 1.15], [0.6, 1], [Math.PI, 0.75]].map(([a, l]) => { const d = [Math.sin(a) * s, 0, Math.cos(a)], p = (r, y) => [s * 0.38 + d[0] * r * l, 1.44 + y, 0.22 + d[2] * r * l]; return [tube(C.leg, [p(0.03, 0), p(0.16, 0.02), p(0.27, -0.09)], [0.058, 0.055, 0.045], { b: 'legsB', m: 'hide', sides: 7 }), tube(C.claw, [p(0.26, -0.08), p(0.36, -0.18), p(0.33, -0.34)], [0.046, 0.032, 0.002], { b: 'legsB', m: 'gloss', sides: 7 })]; })]),
          // the tail: long plumes, and the waterspout they turn into
          range(7, (i, t) => { const u = (t - 0.5) * 2; return blade(i % 2 ? C.storm : C.slate, [u * 0.2, 2.2, -0.42], [u * 0.62, 1.25 + Math.abs(u) * 0.35, -0.98], 0.2, { shape: 'feather', n: [u * 0.4, 0.5, 1], b: 'body', c2: C.cloud, m: 'fur', curl: -0.1, seg: 9 }); }),
          tube(C.far, [[0, 2.3, -0.5], [0, 1.7, -0.62], [0, 0.9, -0.62], [0, 0.15, -0.62]], [0.4, 0.42, 0.2, 0.05], { b: 'body', m: 'cloud', c2: C.wind, sides: 14, seg: 16 }), range(5, (k) => tube(k % 2 ? C.wind : C.cloud, range(32, (i, t) => { const a = k * Math.PI * 0.4 + t * 8, r = 0.62 * Math.pow(1 - t, 1.1) * Math.min(1, 0.55 + t * 3) + 0.08; return [Math.sin(a) * r, 2.05 - t * 1.9, -0.62 + Math.cos(a) * r]; }), (t) => 0.03 + 0.1 * Math.pow(1 - t, 0.8) * Math.min(1, t * 6), { b: 'funnel', m: 'cloud', c2: C.wind, seg: 50, sides: 6, flat: 1.6 })), ringOf(13, (a, i) => { const r = 0.3 + 0.13 * (i % 2); return orb(i % 3 ? C.cloud : C.cloud2, [Math.sin(a) * r, 0.1 + 0.05 * (i % 2), -0.62 + Math.cos(a) * r], [0.17, 0.12 - 0.02 * (i % 2), 0.17], { b: 'funnel', m: 'cloud', sides: 8 }); }),
        ],
        decals: xf([eyes('head', [0, 4.58, 0.5], 1.0, 0.1, 0.066, { style: 'ring', iris: C.eye, pupil: '#141a30', lid: 0.36, lidC: C.slate, tilt: 0.2 })], 1.32, [0, 4.32, 0.4], [0, 4.36, 0.42]),
      };
    },
  },
  whirligig: {
    element: 'air', stage: 1, next: 'aeronatta', plan: 'float', hover: 0.35, speed: 2, habitat: ['forest', 'meadow', 'grass'], awake: 'day',
    colors: { skin: '#a5e3cf', skin2: '#56b3ba', belly: '#fdf6dc', band: '#7fcfc8', seed: '#a8743c', seed2: '#e0b060', wing: '#f6b95a', wing2: '#ef7f5c', vein: '#fff0c0', brass: '#e2a840', brass2: '#fff0b8', foot: '#f29a6a', cheek: '#ff9f9a' },
    build: (C) => {
      const bones = { body: { p: [0, 0.62, 0] }, head: { p: [0, 0.8, 0.02], parent: 'body' }, rotor: { p: [0, 1.12, 0], parent: 'head', mo: ['spinY', 5, 1, 0, 1] }, curlA: { p: [0, 0.5, -0.03], parent: 'body', mo: ['x', 0.07, 2.1] }, curlB: { p: [0, 0.34, 0.0], parent: 'curlA', mo: ['x', 0.12, 2.1, -0.7] }, feetL: { p: [-0.12, 0.6, 0.14], parent: 'body', mo: ['x', 0.18, 4.2] }, feetR: { p: [0.12, 0.6, 0.14], parent: 'body', mo: ['x', 0.18, 4.2, 2] } };
      // one half of a maple key: a seed and its wing, flying round the middle
      const key = (a) => { const d = [Math.sin(a), 0, Math.cos(a)], e = [Math.cos(a), 0, -Math.sin(a)], w = (t) => 0.23 * Math.pow(Math.sin(Math.PI * (0.13 + 0.8 * t)), 0.75), P = (t, k) => add(add([0, 1.17 + 0.09 * Math.sin(t * 2.2) - k * w(t) * 0.22, 0], d, 0.1 + 0.62 * t), e, k * w(t) - 0.03); return [web(C.wing, range(9, (i, t) => [0, 0.5, 1].map((k) => P(t, k))), { b: 'rotor', pal: [C.wing2, C.wing, C.wing], sag: 0, round: 1, sub: 2, seg: 6, th: 0.014, m: 'irid' }), tube(C.wing2, range(7, (i, t) => P(t, 0)), [0.034, 0.022, 0.008], { b: 'rotor', c2: C.wing, seg: 14, sides: 7 }), range(6, (i, t) => tube(C.vein, [P(0.06 + t * 0.55, 0.03), P(0.16 + t * 0.62, 0.45), P(0.24 + t * 0.66, 0.9)].map((p) => add(p, [0, 0.009, 0])), [0.008, 0.003], { b: 'rotor', sides: 4, seg: 5 })), lathe(C.seed, add([0, 1.16, 0], d, 0.01), add([0, 1.17, 0], d, 0.2), [[0.001, 0], [0.055, 0.2], [0.065, 0.5], [0.035, 0.85], [0.001, 1]], { b: 'rotor', c2: C.seed2, sides: 12, m: 'gloss', sub: 2 })]; };
      const seg = [[0, 0.58, -0.02, 0.2], [0, 0.43, -0.04, 0.17], [0, 0.31, 0.02, 0.14], [0, 0.25, 0.13, 0.11], [0, 0.27, 0.24, 0.08]];
      return {
        bones, mat: 'skin',
        prims: [
          // it found half a maple tree's worth of seeds and wore the best one. It cannot steer yet, but it can certainly go up
          ell(C.skin, 0, 0.83, 0.02, 0.29, 0.265, 0.265, { b: 'head', c2: C.skin2, gd: [0, 0.4, -1], gr: [0.2, 1.1] }), ell(C.belly, 0, 0.74, 0.2, 0.22, 0.14, 0.14, { paint: 1, soft: 0.045 }),
          seg.map(([x, y, z, r], i) => ell(i % 2 ? C.band : C.skin, x, y, z, r, r * 0.92, r, { b: ['body', 'curlA', 'curlA', 'curlB', 'curlB'][i], k: 0.025, c2: C.skin2, gd: [0, 0.2, -1], gr: [0.3, 1.2] })), seg.slice(0, 3).map(([x, y, z, r]) => ell(C.belly, x, y - 0.01, z + r * 0.85, r * 0.62, r * 0.6, r * 0.5, { paint: 1, soft: 0.03 })),
          both((s) => [range(3, (i) => { const [, y, z, r] = seg[i], p = [s * r * 0.62, y + 0.02, z + r * 0.72]; return [cap(C.foot, p, add(p, [s * 0.05, -0.02, 0.09]), 0.036, 0.034, { b: 'feet' + L(s), k: 0.012 })]; }), blade(C.wing, [s * 0.1, 0.56, -0.17], [s * 0.4, 0.46, -0.32], 0.075, { shape: 'fin', n: [0, 0.6, -1], b: 'body', c2: C.wing2, vein: C.vein, seg: 9, m: 'irid' })]),
          // two little keys at the end, for a rudder
          both((s) => blade(C.wing, [s * 0.02, 0.29, 0.29], [s * 0.17, 0.43, 0.42], 0.055, { shape: 'fin', n: [0, 0.4, 1], b: 'curlB', c2: C.wing2, vein: C.vein, seg: 8, m: 'irid' })),
          // the rotor on its stalk
          lathe(C.brass, [0, 1.06, 0], [0, 1.21, 0], [[0.075, 0], [0.05, 0.25], [0.028, 0.45], [0.028, 0.6], [0.05, 0.75], [0.001, 1]], { b: 'rotor', m: 'gloss', c2: C.brass2, sides: 14, sub: 2 }), [0, Math.PI].map(key),
          // feelers like two springs
          both((s) => [tube(C.skin2, [[s * 0.13, 1.03, 0.14], [s * 0.2, 1.08, 0.25], [s * 0.27, 1.02, 0.33]], [0.016, 0.01], { b: 'head', sides: 6 }), orb(C.foot, [s * 0.275, 1.01, 0.34], 0.032, { b: 'head', sides: 9 })]),
          // rings round its eyes, like flying goggles
          both((s) => { const a = s * 0.52, d = [Math.sin(a), 0.06, Math.cos(a)]; return halo(C.brass, add([0, 0.83, 0.02], [d[0] * 0.283, 0.018, d[2] * 0.262]), 0.107, 0.014, 'head', { f: d, emit: 0, m: 'gloss', c2: C.brass2, sides: 7, sy: 1 }); }), tube(C.seed, range(13, (i, t) => { const a = 0.86 + t * (Math.PI * 2 - 1.72); return [Math.sin(a) * 0.29, 0.86, 0.02 + Math.cos(a) * 0.268]; }), [0.017, 0.017], { b: 'head', seg: 26, sides: 6, m: 'hide' }),
        ],
        decals: [eyes('head', [0, 0.83, 0.02], 0.52, 0.06, 0.09, { style: 'jewel', iris: '#d9683c', iris2: '#ffe08a', wide: 0.98 }), wMouth('head', [0, 0.76, 0.02], -0.05, 0.03, 0.008), cheeks('head', [0, 0.75, 0.02], 0.78, -0.1, [0.036, 0.022, 0.01], C.cheek)],
      };
    },
  },
  aeronatta: {
    element: 'air', stage: 2, evo: { by: 'grow' }, plan: 'fly', flap: 'z', glide: true, speed: 4.4, habitat: ['meadow', 'rock', 'grass'], awake: 'day',
    colors: { skin: '#2f9aa0', skin2: '#164e6a', belly: '#f6ecd0', canvas: '#fbf0d6', canvas2: '#e8cfa0', red: '#e8644a', red2: '#ffb27a', glass: '#a8ecff', glass2: '#f2ffff', glass3: '#ffe6a8', brass: '#d99a34', brass2: '#ffe9a4', wood: '#8a5630', wood2: '#c98f50', rope: '#f3e2b8', eye: '#ff9a3c', eye2: '#ffee9c', dark: '#123044', seed: '#f2a84c' },
    build: (C) => {
      const bones = { body: { p: [0, 1.7, 0.2] }, head: { p: [0, 1.76, 0.78], parent: 'body' }, wingL: { p: [-0.2, 2.0, 0.42], parent: 'body' }, wingR: { p: [0.2, 2.0, 0.42], parent: 'body' }, wingL2: { p: [-0.2, 1.9, -0.08], parent: 'body' }, wingR2: { p: [0.2, 1.9, -0.08], parent: 'body' }, tail: { p: [0, 1.74, -0.4], parent: 'body', mo: ['x', 0.03, 1.3] }, tail2: { p: [0, 1.88, -1.5], parent: 'tail', mo: ['x', 0.05, 1.3, -0.8] }, prop: { p: [0, 1.99, -2.72], parent: 'tail2', mo: ['spin', 7, 1, 0, 1] }, gear: { p: [0, 1.4, 0.4], parent: 'body', mo: ['x', 0.05, 1.7] } };
      const AB = [[0, 1.74, -0.25], [0, 1.72, -0.8], [0, 1.85, -1.6], [0, 1.99, -2.62]];
      // a wing: battens on a spar, sailcloth between the inner ones, panes of glass between the outer ones
      const sail = (s, R0, span, ch, fw, up, b, red) => {
        const n = 9, Le = (t) => [s * (R0[0] + span * t), R0[1] + up * Math.sin(t * 1.5), R0[2] + fw * Math.sin(t * 2.2) - 0.32 * t * t * t], w = (t) => ch * Math.pow(Math.sin(Math.PI * (0.15 + 0.76 * t)), 0.62), P = (t, k) => add(Le(t), [s * k * w(t) * 0.12, 0.12 * w(t) * Math.sin(Math.PI * k) - 0.52 * k * w(t), -k * w(t) * 0.88]);
        return [range(n - 1, (i) => { const a = i / (n - 1), z = (i + 1) / (n - 1), g = i > 4, pr = [a, (a + z) / 2, z].map((t, j) => [0, 0.33, 0.68, j === 1 ? 0.92 : 1].map((k) => P(t, k))); return web(g ? C.glass : i % 2 === red ? C.red : C.canvas, pr, { b, pal: g ? [C.glass3, C.glass, C.glass2, C.glass] : i % 2 === red ? [C.red, C.red2] : [C.canvas, C.canvas, C.canvas2], sag: 0, round: 1, sub: 2, seg: 7, th: 0.016, m: g ? 'irid' : 'fur', emit: g ? 0.12 : 0 }); }),
          range(n, (i, t) => i > 0 && tube(i > 4 ? C.brass : C.wood, [0, 0.33, 0.68, 1.03].map((k) => add(P(t, k), [0, 0.012, 0])), [0.026, 0.018, 0.008], { b, c2: i > 4 ? C.brass2 : C.wood2, sides: 6, seg: 9, m: i > 4 ? 'gloss' : 'horn' })),
          tube(C.wood, range(10, (i, t) => P(t, 0)), [0.062, 0.052, 0.04, 0.018], { b, c2: C.brass, g: [0.4, 1], sides: 8, seg: 26, m: 'horn' }), tube(C.rope, range(17, (i, t) => P(t, i % 2 ? 0.92 : 1)), [0.012, 0.012], { b, sides: 5, seg: 36 }), [0.5].map((k) => tube(C.wood2, range(8, (i, t) => add(P(t * 0.93, k), [0, 0.014, 0])), [0.014, 0.006], { b, sides: 5, seg: 16 })),
          // the dark spot dragonflies have near the wing tip, here a lamp
          orb(C.red, add(P(0.86, 0.06), [0, 0.02, 0]), [0.12, 0.045, 0.06], { b, m: 'gloss', c2: C.red2, sides: 12 }), range(4, (i) => orb(C.brass, add(P((i + 1) / (n - 1), 0), [0, 0, 0.01]), 0.066, { b, m: 'gloss', c2: C.brass2, sides: 9 }))]; };
      return {
        bones, step: 0.042, mat: 'shell',
        prims: [
          // nobody built it, though everybody asks. Every spring it sews itself a new pair of wings from whatever the wind has brought it
          ell(C.skin, 0, 1.74, 0.26, 0.33, 0.38, 0.55, { b: 'body', c2: C.skin2, gd: [0, 0.8, -0.6], gr: [0.1, 1.1] }), ell(C.skin, 0, 1.93, 0.28, 0.24, 0.24, 0.42, { b: 'body', k: 0.12, c2: C.skin2, gd: [0, 0.8, -0.6], gr: [0.1, 1.1] }), ell(C.belly, 0, 1.46, 0.34, 0.24, 0.17, 0.44, { paint: 1, soft: 0.05 }), both((s) => [0, 1].map((i) => ell(C.red, s * 0.32, 1.78 - i * 0.02, 0.5 - i * 0.3, 0.1, 0.23, 0.05, { paint: 1, soft: 0.015, rot: [0.5, 0, 0] }))),
          // the head: nearly all eyes, behind brass goggles
          cap(C.skin2, [0, 1.76, 0.66], [0, 1.77, 0.86], 0.14, 0.15, { b: 'head', k: 0.05 }), ell(C.skin, 0, 1.74, 1.0, 0.24, 0.24, 0.23, { b: 'head', k: 0.05, c2: C.skin2, gd: [0, 1, -0.6], gr: [0.3, 1.2] }), both((s) => ell(C.dark, s * 0.2, 1.84, 1.02, 0.225, 0.235, 0.22, { b: 'head', k: 0.02 })), ell(C.belly, 0, 1.6, 1.12, 0.16, 0.12, 0.15, { b: 'head', k: 0.04 }),
          both((s) => { const d = unit([s * 0.5, 0.18, 1]); return [halo(C.brass, add([s * 0.2, 1.84, 1.02], d, 0.165), 0.165, 0.028, 'head', { f: d, emit: 0, m: 'gloss', c2: C.brass2, sides: 8, sy: 1 }), tube(C.brass, [[s * 0.03, 2.03, 1.13], [s * 0.2, 2.1, 1.13], [s * 0.41, 2.04, 0.98]], [0.02, 0.045, 0.01], { b: 'head', m: 'gloss', c2: C.brass2 }), tube(C.wood, [[s * 0.07, 1.98, 1.15], [s * 0.16, 2.22, 1.32], [s * 0.34, 2.38, 1.36]], [0.022, 0.006], { b: 'head', c2: C.brass2, sides: 6 }), orb(C.red, [s * 0.35, 2.39, 1.36], 0.04, { b: 'head', sides: 9 }), tube(C.brass, [[s * 0.11, 1.56, 1.2], [s * 0.12, 1.5, 1.3], [s * 0.03, 1.47, 1.35]], [0.034, 0.028, 0.004], { b: 'head', m: 'gloss', c2: C.brass2, sides: 7 })]; }),
          // a silk scarf, because it is cold up there
          tube(C.red, ringOf(12, (a) => [Math.sin(a) * 0.19, 1.74 + Math.cos(a) * 0.2, 0.75]).concat([[0, 1.94, 0.75]]), [0.07, 0.07], { b: 'body', m: 'fur', c2: C.red2, seg: 26, sides: 8 }), [0, 1].map((i) => ribbon(C.red, [[0.1, 1.92, 0.72], [0.22 + i * 0.08, 2.14 - i * 0.12, 0.5], [0.3 + i * 0.14, 2.22 - i * 0.1, 0.14], [0.36 + i * 0.2, 2.4 - i * 0.16, -0.24]], (t) => 0.05 + 0.05 * t, [0.3, 1, 0], { b: 'body', c2: C.red2, m: 'fur', seg: 14 })),
          // four wings
          both((s) => [sail(s, [0.2, 2.02, 0.44], 2.5, 0.86, 0.22, 1.0, 'wing' + L(s), 1), sail(s, [0.2, 1.9, -0.1], 2.15, 1.05, -0.25, 0.32, 'wing' + L(s) + '2', 0)]),
          // the king post and its rigging
          tube(C.wood, [[0, 2.08, 0.3], [0, 2.56, 0.2]], [0.036, 0.024], { b: 'body', c2: C.wood2, m: 'horn' }), orb(C.brass, [0, 2.58, 0.2], 0.052, { b: 'body', m: 'gloss', c2: C.brass2, sides: 10 }), [[0, 2.02, 0.78], [0, 1.96, -0.6]].map((p) => tube(C.rope, [[0, 2.55, 0.2], p], [0.008, 0.008], { b: 'body', sides: 4, seg: 3 })), web(C.canvas, [[[0, 2.52, 0.19], [0, 2.3, 0.23], [0, 2.1, 0.27]], [[0, 2.3, -0.1], [0, 2.15, -0.05], [0, 2.04, 0]], [[0, 2.02, -0.42], [0, 1.99, -0.35], [0, 1.95, -0.3]]], { b: 'body', pal: [C.red, C.canvas], sag: 0, round: 1, sub: 3, seg: 6, th: 0.016, m: 'fur' }),
          // the long body: canvas over hoops
          lathe(C.canvas, [0, 1.74, -0.2], [0, 1.74, -0.6], [[0.2, 0], [0.19, 0.4], [0.165, 1]], { b: 'tail', c2: C.canvas2, sides: 16, sub: 2 }), range(8, (i, t) => { const a = curve(AB, 0.14 + i * 0.1075), z = curve(AB, 0.14 + (i + 1) * 0.1075), r = 0.175 - 0.075 * t, b = i < 4 ? 'tail' : 'tail2', D = unit(add(z, a, -1)); return [lathe(i % 2 ? C.canvas : C.skin, a, z, [[r * 0.86, 0], [r * 1.08, 0.35], [r * 1.05, 0.7], [r * 0.8, 1]], { b, c2: i % 2 ? C.canvas2 : C.skin2, sides: 16, sub: 2, m: i % 2 ? 'fur' : 'shell' }), halo(C.brass, a, r * 0.95, 0.022, b, { f: D, emit: 0, m: 'gloss', c2: C.brass2, sides: 6, sy: 1, seg: 18 }), i % 2 === 0 && both((s) => orb(C.glass, add(lerp3(a, z, 0.5), [s * r * 1.02, 0.02, 0]), [0.022, 0.05, 0.05], { b, m: 'gloss', c2: C.glass3, emit: 0.35, sides: 9 }))]; }),
          // tail planes, and behind them the maple key that started it all, now a propeller
          both((s) => blade(C.red, [s * 0.06, 1.93, -2.1], [s * 0.72, 2.12, -2.5], 0.19, { shape: 'fin', n: [0, 1, 0], b: 'tail2', c2: C.red2, rim: C.wood2, vein: C.wood, seg: 10, m: 'fur' })), blade(C.canvas, [0, 1.98, -2.0], [0, 2.6, -2.48], 0.2, { shape: 'fin', n: [1, 0, 0], b: 'tail2', c2: C.red, rim: C.wood2, vein: C.wood, seg: 10, m: 'fur' }),
          lathe(C.brass, [0, 1.985, -2.6], [0, 1.995, -2.84], [[0.1, 0], [0.085, 0.4], [0.05, 0.8], [0.001, 1]], { b: 'prop', m: 'gloss', c2: C.brass2, sides: 14 }), ringOf(3, (a) => { const d = [Math.sin(a), Math.cos(a), 0], e = [Math.cos(a), -Math.sin(a), 0], w = (t) => 0.19 * Math.pow(Math.sin(Math.PI * (0.13 + 0.8 * t)), 0.75), P = (t, k) => add(add([0, 1.99, -2.72 - k * w(t) * 0.45], d, 0.07 + 0.52 * t), e, k * w(t) - 0.03); return [web(C.seed, range(8, (i, t) => [0, 0.5, 1].map((k) => P(t, k))), { b: 'prop', pal: [C.red, C.seed, C.brass2], sag: 0, round: 1, sub: 2, seg: 5, th: 0.018, m: 'irid' }), tube(C.wood, range(5, (i, t) => P(t, 0)), [0.03, 0.02, 0.008], { b: 'prop', c2: C.red, seg: 9, sides: 6 })]; }),
          // legs held like landing gear, with little boots
          both((s) => [[0.62, 0.62, 0.3], [0.38, 0.72, 0.02], [0.12, 0.6, -0.34]].map(([z, l, f]) => { const K = [s * 0.4, 1.36, z + f * 0.5], E = [s * 0.3, 1.5 - l, z + f]; return [tube(C.skin2, [[s * 0.18, 1.5, z], K, E], [0.06, 0.05, 0.03], { b: 'gear', c2: C.brass, m: 'shell', sides: 8 }), orb(C.brass, K, 0.06, { b: 'gear', m: 'gloss', c2: C.brass2, sides: 9 }), tube(C.red, [add(E, [0, 0.12, 0]), E, add(E, [s * 0.02, -0.05, 0.12])], [0.045, 0.055, 0.03], { b: 'gear', sides: 8, c2: C.wood })]; })),
        ],
        decals: [eyes('head', [0, 1.8, 0.85], 0.52, 0.16, 0.15, { style: 'jewel', iris: C.eye, iris2: C.eye2, wide: 1, lid: 0.22, lidC: C.skin, tilt: 0.12 }), { kind: 'line', b: 'head', at: [0, 1.6, 1.0], dir: [0, 0, 1], pts: [[-0.08, 0.02], [0, 0], [0.09, 0.035]], t: 0.012, c: C.dark }],
      };
    },
  },
};
