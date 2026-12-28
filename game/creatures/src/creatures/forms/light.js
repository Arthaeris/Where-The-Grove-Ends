/* Project Wonder — creatures/forms/light.js : the creatures of light */
import { ell, cap, tor, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, wMouth, mouthLine, chain, add, lerp3, range, ringOf, mir, rnd, unit, cross, quadRig, bipedRig, legs4, paw, leg, hoof, talon, wingF, ruff, tufts, halo, starGem, rope, trunk, beastLeg } from '../parts.js';

const hoofL = (C, at, r, b) => hoof(C.hoofc, at, r, b, { c2: C.glow });
// a small stained-glass window: panes from a centre to an outline, held in lead (right side given, s mirrors)
const pane = (s, pts, c, cols, lead, b, r = 0.012, o = {}) => { const e = o.emit ?? 0.35, P = pts.map((p) => mir(s, p)), ctr = mir(s, c), n = P.length; return [range(o.open ? n - 1 : n, (i) => web(cols[i % cols.length], [[ctr, P[i]], [ctr, lerp3(P[i], P[(i + 1) % n], 0.5)], [ctr, P[(i + 1) % n]]], { b, sag: 0, m: 'crystal', emit: e * 0.7, emit2: e, seg: 3, sub: 2, th: 0.012 })), P.map((p) => tube(lead, [ctr, p], [r, r * 0.8], { b, m: 'gloss', sides: 5, seg: 2 })), P.map((p, i) => (o.open && i === n - 1 ? null : tube(lead, [p, P[(i + 1) % n]], r * 1.1, { b, m: 'gloss', sides: 5, seg: 2 })))]; };
// the same shapes, k times as large round the point o, then moved by t
const xf = (list, k, o, t = [0, 0, 0]) => { const P = (p) => p && [0, 1, 2].map((i) => o[i] + (p[i] - o[i]) * k + t[i]), S = (r) => (typeof r === 'function' ? (x) => r(x) * k : Array.isArray(r) ? r.map((v) => v * k) : r === undefined ? r : r * k);
  return [list].flat(9).filter(Boolean).map((q) => { const n = { ...q }; for (const f of ['p', 'pa', 'pb', 'a', 'bb', 'at', 'o']) if (Array.isArray(n[f])) n[f] = P(n[f]); for (const f of ['r', 'r1', 'r2', 'R', 'rt', 'h', 'rr', 'k', 'soft', 'rough', 'w', 'th', 'ribR', 'size', 't', 'u', 'v', 'lift']) if (n[f] !== undefined && !(f === 't' && n.t < 5 && !n.kind) && !(f === 'w' && q.piece === undefined && !q.kind)) n[f] = S(n[f]);
    if (q.kind && n.pts) n.pts = n.pts.map((a) => S(a)); else if (n.pts) n.pts = n.pts.map(P); if (n.ribs) n.ribs = n.ribs.map((r) => r.map(P)); if (n.prof) n.prof = n.prof.map(([r, h]) => [r * k, h]); if (q.freq) n.freq = q.freq / k; return n; }); };

export const FORMS = {
  foalight: {
    element: 'light', stage: 1, plan: 'quad', speed: 2.6, habitat: ['meadow', 'grass', 'path', 'plot'], awake: 'any', next: 'lumare',
    colors: { coat: '#fff1dc', coat2: '#f3cfa8', cream: '#fffaf0', wax: '#f7d79c', flame: '#ffa63a', hot: '#fff0a0', glow: '#ffd76a', hoofc: '#c98a4e', dapple: '#ffd58c', nosec: '#e79c92', legc: '#e8a366' },
    build: (C) => {
      const bones = quadRig(0.1, 0.42, 0.15, -0.17, [0, 0.5, 0], { neck: { p: [0, 0.58, 0.16], parent: 'body' }, head: { p: [0, 0.76, 0.24], parent: 'neck' }, earL: { p: [-0.1, 0.96, 0.2], parent: 'head' }, earR: { p: [0.1, 0.96, 0.2], parent: 'head' }, flame: { p: [0, 0.97, 0.24], parent: 'head' }, tail: { p: [0, 0.56, -0.26], parent: 'body' }, flameM: { p: [0, 0.6, -0.42], parent: 'tail' } });
      return {
        bones, mat: [0.3, 0, 0, 0, 0, 0, 0, 0],
        prims: [
          // a foal whose forelock is a candle flame, wax and all. Its knees haven't decided which way to go yet
          ell(C.coat, 0, 0.52, -0.02, 0.125, 0.125, 0.2, { b: 'body', c2: C.coat2, gr: [0.5, -0.1] }), ell(C.dapple, 0, 0.58, -0.1, 0.16, 0.12, 0.2, { paint: 1, pat: 'spot', freq: 12, size: 0.36, soft: 0.02, emit: 0.12 }),
          cap(C.coat, [0, 0.56, 0.12], [0, 0.72, 0.22], 0.09, 0.08, { b: 'neck', k: 0.07 }),
          ell(C.coat, 0, 0.81, 0.24, 0.165, 0.155, 0.16, { b: 'head', k: 0.05 }), both((s) => ell(C.coat, s * 0.07, 0.755, 0.3, 0.08, 0.075, 0.08, { b: 'head', k: 0.05 })), ell(C.cream, 0, 0.735, 0.38, 0.078, 0.062, 0.075, { b: 'head', k: 0.05 }), ell(C.nosec, 0, 0.735, 0.45, 0.07, 0.04, 0.03, { paint: 1, soft: 0.025, op: 0.6 }),
          both((s) => [blade(C.coat, [s * 0.09, 0.93, 0.19], [s * 0.24, 1.08, 0.14], 0.055, { shape: 'leaf', n: [s * 0.2, -0.3, 1], b: 'ear' + L(s), cup: 0.4, th: 0.016, m: 'fur', c2: C.coat2 }), blade(C.nosec, [s * 0.115, 0.955, 0.205], [s * 0.215, 1.055, 0.165], 0.028, { shape: 'leaf', n: [s * 0.2, -0.3, 1], b: 'ear' + L(s), th: 0.006 })]),
          // the candle: melted wax over the brow, and a flame
          ell(C.wax, 0, 0.955, 0.235, 0.085, 0.045, 0.08, { b: 'head', k: 0.02, m: 'gloss' }), [[-0.05, 0.86, 0.375, 0.02], [0.012, 0.88, 0.395, 0.022], [0.06, 0.9, 0.36, 0.018], [-0.09, 0.9, 0.3, 0.018], [0.1, 0.88, 0.28, 0.02]].map(([x, y, z, r]) => cap(C.wax, [x * 0.8, 0.955, z - 0.07], [x, y, z], r, r * 1.05, { b: 'head', k: 0.014, m: 'gloss' })),
          lathe(C.flame, [0, 0.95, 0.235], [0.025, 1.3, 0.2], [[0.03, 0], [0.066, 0.12], [0.078, 0.26], [0.062, 0.48], [0.03, 0.72], [0.01, 0.9], [0.001, 1]], { b: 'flame', c2: C.hot, g: [0.3, 1.05], emit: 0.75, emit2: 0.85, sides: 14 }), both((s) => blade(C.flame, [s * 0.045, 0.96, 0.22], [s * 0.1, 1.1, 0.19], 0.032, { shape: 'flame', n: [0, 0, 1], c2: C.hot, emit: 0.7, b: 'flame', th: 0.02, sweep: s * -0.15 })),
          // a mane of small flames down the neck
          range(5, (i, t) => blade(C.flame, [0, 0.93 - t * 0.27, 0.11 - t * 0.05], [0, 0.99 - t * 0.29, 0.0 - t * 0.06], 0.045, { shape: 'flame', n: [1, 0, 0], c2: C.hot, emit: 0.35, emit2: 0.8, b: t < 0.5 ? 'head' : 'neck', th: 0.022, curl: 0.15 })),
          // legs: long, knobbly and all over the place
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.13 : -0.17, x = sx * (F ? 0.075 : 0.08), fx = sx * (F ? 0.125 : 0.14), zf = F ? 0.17 + sx * 0.02 : -0.21 + sx * 0.02, kx = F ? fx * 0.82 : sx * 0.09, kz = F ? z + 0.02 : z - 0.05; return [cap(C.coat, [x, 0.48, z], [kx, 0.26, kz], 0.062, 0.036, { b: n, k: 0.05 }), ell(C.coat, kx, 0.255, kz, 0.044, 0.046, 0.044, { b: n, k: 0.02 }), cap(C.coat, [kx, 0.25, kz], [fx, 0.08, zf], 0.031, 0.034, { b: n, k: 0.015, c2: C.legc }), tor(C.wax, fx, 0.095, zf, 0.03, 0.022, { b: n, k: 0.02, m: 'gloss' }), hoofL(C, [fx, 0, zf], 0.047, n)]; }),
          // a tuft for a tail, alight at the tip
          tube(C.coat, [[0, 0.58, -0.2], [0, 0.6, -0.31], [0, 0.56, -0.4]], [0.032, 0.036, 0.022], { b: 'tail', m: 'fur' }), range(4, (i) => blade(C.flame, [0, 0.58, -0.37], [(i - 1.5) * 0.055, 0.46 + (i % 2) * 0.06, -0.53 - (i % 2) * 0.05], 0.042, { shape: 'flame', n: [1, 0.2, 0.4], c2: C.hot, emit: 0.35, emit2: 0.85, b: 'flameM', th: 0.02 })),
        ],
        decals: [eyes('head', [0, 0.805, 0.25], 0.68, 0.02, 0.056, { style: 'jewel', iris: '#a8551c', iris2: '#ffd678', wide: 0.84, lash: '#7a4426' }), both((s) => ({ kind: 'spot', b: 'head', at: [0, 0.735, 0.38], dir: [s * 0.42, 0.12, 1], r: [0.008, 0.011, 0.006], c: '#a35a52' })), smile('head', [0, 0.735, 0.38], -0.42, 0.024, 0.6, 0.006), cheeks('head', [0, 0.775, 0.28], 1.0, -0.12, [0.03, 0.019, 0.01], '#ffb59a')],
      };
    },
  },

  lumare: {
    element: 'light', stage: 2, plan: 'quad', speed: 3.6, habitat: ['meadow', 'grass', 'path'], awake: 'day', next: 'solstallion', evo: { by: 'grow' },
    colors: { coat: '#fff3e0', coat2: '#e9bd98', cream: '#fffaf0', leaddark: '#5b4038', flame: '#ffa63a', hot: '#fff3b0', glow: '#ffd05a', g1: '#ff7a5c', g2: '#ffc24a', g3: '#5fc2c8', g4: '#b583e0', mane2: '#ff7f8e', mane3: '#ffc0b0', hoofc: '#d9a34a', nosec: '#e0a094', legc: '#e2a068' },
    build: (C) => {
      const bones = quadRig(0.13, 0.9, 0.34, -0.4, [0, 1.0, 0], { neck: { p: [0, 1.18, 0.3], parent: 'body' }, head: { p: [0, 1.76, 0.62], parent: 'neck' }, earL: { p: [-0.06, 1.9, 0.62], parent: 'head' }, earR: { p: [0.06, 1.9, 0.62], parent: 'head' }, mane: { p: [0, 1.55, 0.36], parent: 'neck', mo: [['z', 0.05, 1.7], ['x', 0.03, 2.1, 1]] }, tail: { p: [0, 1.12, -0.58], parent: 'body' }, tail2: { p: [0, 0.95, -0.9], parent: 'tail', mo: ['x', 0.07, 1.8] }, wingL: { p: [-0.17, 1.2, 0.18], parent: 'body' }, wingR: { p: [0.17, 1.2, 0.18], parent: 'body' }, flame: { p: [0, 1.95, 0.7], parent: 'head' } });
      const N = [[0, 1.96, 0.6], [0, 1.92, 0.46], [0, 1.81, 0.34], [0, 1.67, 0.26], [0, 1.52, 0.19], [0, 1.4, 0.13]].slice(0, 5);
      // the flank, as a place to lay glass on: v along the body, a round it from the top
      const W = (s, v, a) => { const z = 0.2 - v * 0.72, rx = 0.193 + 0.014 * Math.cos(v * 6), ry = 0.214 + 0.014 * Math.cos(v * 6); return [s * Math.sin(a) * rx * (1 - Math.max(0, v - 0.85) * 0.5), 1.035 + v * 0.03 + Math.cos(a) * ry, z]; }, up = (v) => 0.95 + 0.12 * v + 0.12 * Math.sin(v * 7), lo = (v) => 2.25 - 0.75 * v + 0.16 * Math.sin(v * 6 + 1);
      return {
        bones, mat: [0.3, 0, 0, 0, 0, 0, 0, 0],
        prims: [
          // the wobble has gone out of its legs. Its mane is all light now, and on each shoulder a small window has begun to grow
          ell(C.coat, 0, 1.03, 0.24, 0.175, 0.225, 0.23, { b: 'body' }), both((s) => ell(C.coat, s * 0.075, 0.95, 0.38, 0.085, 0.12, 0.09, { b: 'body', k: 0.06 })), ell(C.coat, 0, 1.04, -0.06, 0.155, 0.175, 0.34, { b: 'body', k: 0.12 }), ell(C.coat, 0, 1.06, -0.38, 0.17, 0.19, 0.2, { b: 'body', k: 0.12 }), ell(C.coat2, 0, 0.84, -0.05, 0.12, 0.07, 0.4, { paint: 1, soft: 0.07, op: 0.7 }), chain(C.coat, [[0, 1.1, 0.24], [0, 1.32, 0.36], [0, 1.54, 0.43], [0, 1.72, 0.53], [0, 1.79, 0.63]], 0.195, 0.085, { b: 'neck', k: 0.09 }),
          xf([ell(C.coat, 0, 1.655, 0.635, 0.092, 0.095, 0.115, { b: 'head', k: 0.05 }), cap(C.coat, [0, 1.63, 0.7], [0, 1.51, 0.87], 0.076, 0.052, { b: 'head', k: 0.05 }), ell(C.cream, 0, 1.5, 0.885, 0.055, 0.05, 0.05, { b: 'head', k: 0.03 }), ell(C.nosec, 0, 1.49, 0.93, 0.06, 0.04, 0.03, { paint: 1, soft: 0.02, op: 0.7 }), both((s) => ell(C.coat, s * 0.048, 1.6, 0.66, 0.045, 0.06, 0.06, { b: 'head', k: 0.03 })),
          both((s) => blade(C.coat, [s * 0.05, 1.725, 0.58], [s * 0.11, 1.9, 0.56], 0.036, { shape: 'leaf', n: [s * 0.5, 0, 1], b: 'ear' + L(s), cup: 0.4, th: 0.012, m: 'fur', c2: C.coat2 })),
          // mane, forelock, tail: strands of light
          blade(C.flame, [0, 1.74, 0.66], [0.03, 1.98, 0.58], 0.05, { shape: 'flame', n: [0, 0, 1], c2: C.hot, emit: 0.4, emit2: 0.9, b: 'flame', th: 0.03, sweep: 0.15 }), both((s) => blade(C.glow, [s * 0.012, 1.74, 0.68], [s * 0.05, 1.6, 0.77], 0.03, { shape: 'flame', n: [s * 0.4, 0.3, 1], c2: C.hot, emit: 0.4, emit2: 0.8, b: 'head', th: 0.012 }))], 1.24, [0, 1.6, 0.56], [0, 0.17, 0.05]),
          N.map((p, i) => both((s) => [0, 1].map((k) => { const l = 0.34 + Math.sin(i * 0.7) * 0.05 + k * 0.07; return tube((i + k) % 2 ? C.mane2 : C.glow, [add(p, [s * 0.015, 0, 0]), add(p, [s * (0.13 + k * 0.04), -l * 0.2, -l * 0.42]), add(p, [s * (0.17 + k * 0.05), -l * 0.75, -l * 0.62]), add(p, [s * (0.13 + k * 0.07), -l * 1.1, -l * 1.05])], [0.03, 0.05, 0.04, 0.002], { b: 'mane', c2: (i + k) % 2 ? C.mane3 : C.hot, emit: 0.1, emit2: 0.55, flat: 0.4, up: [s, 0.5, 0], sides: 7, seg: 12 }); }))), N.map((p, i) => blade(i % 2 ? C.mane2 : C.glow, p, add(p, [0, 0.13, -0.24]), 0.075, { shape: 'flame', n: [1, 0, 0], c2: i % 2 ? C.mane3 : C.hot, emit: 0.15, emit2: 0.6, b: 'mane', th: 0.03, curl: 0.12 })),
          // light through the windows has stained its coat: panes in lead, down the flank as far as the hip
          both((s) => range(7, (i) => { const v0 = i / 7, v1 = (i + 1) / 7, k = i % 2 ? 0.05 : -0.05, m0 = (up(v0) + lo(v0)) / 2 + k, m1 = (up(v1) + lo(v1)) / 2 - k, q = (v, a) => W(s, v, a), cell = (c, a0, b0, a1, b1) => web(c, range(3, (e, t) => range(4, (j, w) => q(v0 + (v1 - v0) * t, (a0 + (a1 - a0) * t) * (1 - w) + (b0 + (b1 - b0) * t) * w))), { b: 'body', sag: 0, th: 0.014, m: 'crystal', emit: 0.18, seg: 4, sub: 2 }), G = [C.g1, C.g3, C.g2, C.g4], ln = (a, b) => tube(C.leaddark, range(4, (j, t) => add(q(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), [s * 0.007, 0.002, 0])), 0.0085, { b: 'body', m: 'gloss', sides: 5, seg: 6 }); return [cell(G[i % 4], up(v0), m0, up(v1), m1), cell(G[(i + 2) % 4], m0, lo(v0), m1, lo(v1)), ln([v0, up(v0)], [v1, up(v1)]), ln([v0, lo(v0)], [v1, lo(v1)]), ln([v0, m0], [v1, m1]), ln([v0, up(v0)], [v0, lo(v0)]), i === 6 && ln([1, up(1)], [1, lo(1)])]; })),
          tube(C.coat, [[0, 1.16, -0.54], [0, 1.2, -0.68], [0, 1.1, -0.8]], [0.045, 0.05, 0.03], { b: 'tail', m: 'fur' }), range(8, (i, t) => { const x = (t - 0.5) * 0.36; return tube(i % 2 ? C.mane2 : C.glow, [[x * 0.1, 1.17, -0.7], [x * 0.5, 1.06, -0.9], [x, 0.78 + (i % 3) * 0.05, -1.02], [x * 1.3, 0.56 + (i % 3) * 0.07, -1.0 - (i % 2) * 0.12]], [0.028, 0.045, 0.036, 0.002], { b: ['tail', 'tail2', 'tail2'], c2: C.hot, emit: 0.2, emit2: 0.75, flat: 0.5, up: [0, 0.4, 1] }); }),
          // the window buds, in lead
          both((s) => pane(s, [[0.17, 1.24, 0.28], [0.27, 1.5, 0.08], [0.33, 1.66, -0.16], [0.31, 1.55, -0.36], [0.24, 1.3, -0.3], [0.18, 1.19, -0.04]], [0.21, 1.26, 0.06], [C.g2, C.g1, C.g3, C.g4, C.g2, C.g1], C.leaddark, 'wing' + L(s), 0.013)),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.3 : -0.42, x = sx * 0.115; return [F ? leg(C.coat, [[sx * 0.1, 0.96, z], [x, 0.54, z + 0.02], [x, 0.2, z], [x, 0.1, z + 0.03]], [0.1, 0.058, 0.038, 0.042], n) : leg(C.coat, [[sx * 0.1, 1.0, z], [x, 0.64, z + 0.08], [x, 0.46, z - 0.1], [x, 0.1, z - 0.04]], [0.14, 0.074, 0.044, 0.042], n), F ? ell(C.coat, x, 0.53, z + 0.025, 0.05, 0.055, 0.052, { b: n, k: 0.03 }) : null, cap(C.legc, [x, 0.1, F ? z + 0.02 : z - 0.06], [x, 0.36, F ? z + 0.01 : z - 0.08], 0.08, 0.03, { paint: 1, soft: 0.05 }), hoofL(C, [x, 0, F ? z + 0.04 : z - 0.03], 0.062, n), ringOf(9, (a, i) => { const zz = F ? z + 0.02 : z - 0.05; return blade(i % 2 ? C.mane2 : C.glow, [x + Math.sin(a) * 0.035, 0.28 - (i % 2) * 0.04, zz + Math.cos(a) * 0.035 - 0.01], [x + Math.sin(a) * 0.105, 0.055, zz + Math.cos(a) * 0.1 - 0.035], 0.055, { shape: 'flame', n: [Math.sin(a), 0.5, Math.cos(a)], c2: C.hot, emit: 0.2, emit2: 0.7, b: n, th: 0.01, seg: 6 }); })]; }),
        ],
        decals: xf([eyes('head', [0, 1.65, 0.66], 1.0, 0.02, 0.036, { style: 'jewel', iris: '#b8641c', iris2: '#ffe08a', wide: 0.95, lash: '#6b4030', lid: 0.2, tilt: -0.1, lidC: C.coat }), both((s) => ({ kind: 'spot', b: 'head', at: [0, 1.5, 0.88], dir: [s * 0.6, 0.1, 1], r: [0.008, 0.012, 0.006], c: '#94554e' })), smile('head', [0, 1.5, 0.88], -0.6, 0.026, 0.4, 0.005)], 1.24, [0, 1.6, 0.56], [0, 0.17, 0.05]),
      };
    },
  },

  solstallion: {
    element: 'light', stage: 3, plan: 'quad', speed: 4.2, habitat: ['meadow', 'rock', 'grass'], awake: 'day', evo: { by: 'grow' },
    colors: { coat: '#fff4e2', coat2: '#e2ac86', cream: '#fffbf2', leaddark: '#4a3040', gold: '#f4b83e', gold2: '#b06a24', flame: '#ffa236', hot: '#fff3b0', glow: '#ffd05a', g1: '#f2584e', g2: '#ffb52e', g3: '#2fa8c4', g4: '#8d55d6', g5: '#ff7fae', g6: '#57c08a', hoofc: '#d9a34a', nosec: '#d9998c', legc: '#dd9558' },
    build: (C) => {
      const bones = quadRig(0.2, 1.18, 0.5, -0.56, [0, 1.32, 0], { neck: { p: [0, 1.55, 0.5], parent: 'body' }, head: { p: [0, 2.24, 0.82], parent: 'neck' }, earL: { p: [-0.08, 2.42, 0.76], parent: 'head' }, earR: { p: [0.08, 2.42, 0.76], parent: 'head' }, halo: { p: [0, 2.34, 0.5], parent: 'head' }, mane: { p: [0, 2.0, 0.6], parent: 'neck', mo: [['z', 0.04, 1.4], ['x', 0.03, 1.8, 1]] }, tail: { p: [0, 1.5, -0.8], parent: 'body' }, tail2: { p: [0, 1.2, -1.2], parent: 'tail', mo: ['x', 0.06, 1.5] }, wingL: { p: [-0.24, 1.66, 0.22], parent: 'body', mo: ['y', 0.05, 1.1] }, wingR: { p: [0.24, 1.66, 0.22], parent: 'body', mo: ['y', -0.05, 1.1] } });
      const N = range(8, (i, t) => [0, 2.44 - t * 0.92, 0.72 - t * 0.44 - Math.sin(t * 3) * 0.06]);
      // a wing is a gothic window: ribs of gold from the shoulder, rows of panes between them, pointed arches at the edge
      const R0 = [0.24, 1.66, 0.24], ribs = range(8, (i, t) => { const a = 1.32 - t * 1.62; return [Math.cos(a), Math.sin(a), [1.72, 1.86, 1.84, 1.72, 1.52, 1.28, 1.05, 0.85][i]]; });
      const W = (i, u) => { const [c, sn, l] = ribs[i], r = l * u; return [R0[0] + 0.05 + r * 0.5 * (0.45 + 0.55 * c), R0[1] + r * sn * 0.96, R0[2] - r * (0.35 + 0.66 * c)]; };
      const G = [C.g4, C.g3, C.g6, C.g2, C.g1, C.g5];
      return {
        step: 0.045, bones, mat: [0.3, 0, 0, 0, 0, 0, 0, 0],
        prims: [
          // the windows have opened: a stallion that carries a cathedral on its back, with the sun standing behind its head
          ell(C.coat, 0, 1.38, 0.36, 0.27, 0.31, 0.31, { b: 'body' }), ell(C.coat, 0, 1.38, -0.08, 0.235, 0.25, 0.46, { b: 'body', k: 0.16 }), ell(C.coat, 0, 1.42, -0.52, 0.255, 0.27, 0.28, { b: 'body', k: 0.16 }), both((s) => ell(C.coat, s * 0.13, 1.22, 0.55, 0.13, 0.17, 0.13, { b: 'body', k: 0.08 })), ell(C.coat2, 0, 1.12, -0.1, 0.17, 0.1, 0.55, { paint: 1, soft: 0.09, op: 0.7 }),
          chain(C.coat, [[0, 1.5, 0.42], [0, 1.78, 0.6], [0, 2.05, 0.68], [0, 2.27, 0.75]], 0.26, 0.14, { b: 'neck', k: 0.13 }),
          xf([ell(C.coat, 0, 2.31, 0.82, 0.122, 0.13, 0.155, { b: 'head', k: 0.07 }), cap(C.coat, [0, 2.28, 0.9], [0, 2.1, 1.15], 0.1, 0.066, { b: 'head', k: 0.06 }), both((s) => [ell(C.coat, s * 0.062, 2.22, 0.86, 0.065, 0.09, 0.09, { b: 'head', k: 0.04 }), cap(C.coat, [s * 0.065, 2.37, 0.93], [s * 0.1, 2.36, 0.82], 0.03, 0.025, { b: 'head', k: 0.03 })]), ell(C.cream, 0, 2.08, 1.17, 0.07, 0.065, 0.065, { b: 'head', k: 0.03 }), ell(C.nosec, 0, 2.07, 1.23, 0.08, 0.055, 0.04, { paint: 1, soft: 0.03, op: 0.7 }),
          both((s) => blade(C.coat, [s * 0.07, 2.4, 0.76], [s * 0.14, 2.64, 0.76], 0.046, { shape: 'leaf', n: [s * 0.5, 0, 1], b: 'ear' + L(s), cup: 0.4, th: 0.014, m: 'fur', c2: C.coat2 })),
          // a mask of gold down the brow, with a stone in it
          blade(C.gold, [0, 2.44, 0.88], [0, 2.17, 1.14], 0.052, { shape: 'leaf', n: [0, 0.6, 0.8], b: 'head', m: 'gloss', th: 0.022, c2: C.gold2 }), gem(C.g1, [0, 2.375, 0.95], [0, 2.4, 1.0], 0.036, { cut: 'brill', sides: 8, b: 'head', m: 'crystal', emit: 0.3 }), both((s) => tube(C.gold, [[s * 0.015, 2.42, 0.91], [s * 0.09, 2.44, 0.84], [s * 0.125, 2.36, 0.76], [s * 0.115, 2.2, 0.76]], [0.012, 0.013, 0.012, 0.006], { b: 'head', m: 'gloss', sides: 6 }))], 1.22, [0, 2.24, 0.74]),
          // the sun wheel: a rose window in two rings, with twelve panes and rays
          halo(C.gold, [0, 2.36, 0.5], 0.5, 0.026, 'halo', { emit: 0.45, m: 'gloss' }), halo(C.gold, [0, 2.36, 0.5], 0.31, 0.018, 'halo', { emit: 0.45, m: 'gloss' }), ringOf(12, (a, i) => { const p = (r, da) => [Math.sin(a + da) * r, 2.36 + Math.cos(a + da) * r, 0.5], h = Math.PI / 12; return [web(G[i % 6], [[p(0.32, -h), p(0.49, -h)], [p(0.32, 0), p(0.49, 0)], [p(0.32, h), p(0.49, h)]], { b: 'halo', sag: 0, m: 'crystal', emit: 0.42, seg: 2, sub: 2, th: 0.014 }), tube(C.gold, [p(0.31, h), p(0.5, h)], 0.013, { b: 'halo', m: 'gloss', emit: 0.4, sides: 5, seg: 4 }), blade(C.glow, p(0.52, h), p(i % 2 ? 0.74 : 0.92, h), 0.05, { shape: 'spike', c2: C.hot, emit: 0.55, emit2: 0.9, b: 'halo', th: 0.014, seg: 4 }), blade(C.gold, p(0.52, 0), p(0.63, 0), 0.035, { shape: 'spike', emit: 0.5, b: 'halo', th: 0.01, seg: 3 })]; }),
          // mane of light, long and swept back
          N.map((p, i) => [both((s) => [0, 1].map((k) => blade(k ? C.flame : C.glow, add(p, [s * 0.03, 0, 0]), add(p, [s * (0.25 + k * 0.06), -0.3 - k * 0.12, -0.28 + k * 0.06 - i * 0.012]), 0.085, { shape: 'flame', n: [s, 0.5, -0.2], c2: C.hot, emit: 0.18, emit2: 0.7, b: 'mane', th: 0.024, curl: 0.2, bow: 0.14, seg: 8 }))), blade(C.flame, p, add(p, [0, 0.14, -0.3]), 0.075, { shape: 'flame', n: [1, 0, 0], c2: C.hot, emit: 0.3, emit2: 0.8, b: 'mane', th: 0.03, curl: 0.12, seg: 8 })]), both((s) => blade(C.glow, [s * 0.02, 2.45, 0.84], [s * 0.1, 2.25, 0.98], 0.04, { shape: 'flame', n: [s, 0.3, 0.6], c2: C.hot, emit: 0.4, emit2: 0.8, b: 'head', th: 0.014, bow: 0.15 })),
          // a breastplate of gold and glass
          range(2, (k) => tube(C.gold, range(11, (i, t) => { const a = -1.35 + t * 2.7; return [Math.sin(a) * (0.262 + k * 0.022), 1.72 - k * 0.1 - Math.cos(a) * 0.12, 0.4 + Math.cos(a) * (0.29 - 0 * k) - k * 0.005]; }), k === 1 ? 0.012 : 0.018, { b: 'body', m: 'gloss', seg: 26, sides: 6 })),
          range(7, (i, t) => { const a = -0.95 + t * 1.9, p = [Math.sin(a) * 0.31, 1.5 - Math.cos(a) * 0.12, 0.4 + Math.cos(a) * 0.3], d = [Math.sin(a) * 0.02, -0.2 + Math.abs(t - 0.5) * 0.16, 0]; return [gem(G[(i + 3) % 6], p, add(p, d), 0.045, { cut: 'double', sides: 6, sx: 0.5, up: [Math.cos(a), 0, -Math.sin(a)], b: 'body', m: 'crystal', emit: 0.4 }), orb(C.gold, p, 0.024, { b: 'body', m: 'gloss', sides: 8 })]; }),
          // the wings
          both((s) => { const b = 'wing' + L(s), rows = [0.1, 0.36, 0.62, 0.84], M = (p) => mir(s, p); return [
            range(7, (i) => rows.slice(1).map((u1, k) => web(G[(i * 2 + k * 3) % 6], [[M(W(i, rows[k])), M(W(i, u1))], [M(lerp3(W(i, rows[k]), W(i + 1, rows[k]), 0.5)), M(lerp3(W(i, u1), W(i + 1, u1), 0.5))], [M(W(i + 1, rows[k])), M(W(i + 1, u1))]], { b, sag: 0, m: 'crystal', emit: 0.3, c2: G[(i * 2 + k * 3 + 1) % 6], g: [0.4, 1.3], seg: 3, sub: 2, th: 0.014 }))),
            range(7, (i) => { const a = W(i, 0.84), c = W(i + 1, 0.84), tip = lerp3(W(i, 1.05), W(i + 1, 1.05), 0.5), q = lerp3(a, c, 0.5), A = add(lerp3(a, tip, 0.55), add(a, q, -1), 0.3), Q = add(lerp3(c, tip, 0.55), add(c, q, -1), 0.3); return [web(G[(i * 2 + 4) % 6], [[M(a), M(A), M(tip)], [M(q), M(lerp3(q, tip, 0.5)), M(tip)], [M(c), M(Q), M(tip)]], { b, sag: 0, m: 'crystal', emit: 0.36, c2: C.hot, seg: 5, sub: 2, th: 0.014 }), [[a, A, tip], [c, Q, tip]].map((l) => tube(C.gold, l.map(M), [0.018, 0.018, 0.012], { b, m: 'gloss', sides: 6, seg: 6, up: [1, 0, 0] }))]; }),
            ribs.map((_, i) => tube(C.gold, [M(W(i, 0)), M(W(i, 0.5)), M(W(i, 0.86))], [i ? 0.024 : 0.045, i ? 0.02 : 0.034, 0.016], { b, m: 'gloss', sides: 7, seg: 7, up: [1, 0, 0] })), rows.slice(1).map((u) => tube(C.leaddark, range(8, (i) => M(W(i, u))), 0.014, { b, m: 'gloss', sides: 5, seg: 22, up: [1, 0, 0] })),
            orb(C.gold, M(R0), [0.075, 0.13, 0.13], { b, m: 'gloss' }), orb(C.g1, M(add(R0, [0.05, 0, 0])), [0.045, 0.07, 0.07], { b, m: 'crystal', emit: 0.4 })]; }),
          tube(C.coat, [[0, 1.55, -0.74], [0, 1.62, -0.92], [0, 1.5, -1.08]], [0.065, 0.07, 0.04], { b: 'tail', m: 'fur' }), range(11, (i, t) => { const x = (t - 0.5) * 0.6; return tube(i % 2 ? C.flame : C.glow, [[x * 0.1, 1.58, -0.95], [x * 0.5, 1.45, -1.25], [x, 1.02 + (i % 3) * 0.06, -1.45], [x * 1.3, 0.62 + (i % 3) * 0.1, -1.4 - (i % 2) * 0.2]], [0.035, 0.062, 0.05, 0.002], { b: ['tail', 'tail2', 'tail2'], c2: C.hot, emit: 0.18, emit2: 0.75, flat: 0.5, up: [0, 0.4, 1], seg: 12, sides: 7 }); }),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.46 : -0.58, x = sx * 0.18; return [F ? leg(C.coat, [[sx * 0.16, 1.26, z], [x, 0.7, z + 0.03], [x, 0.26, z], [x, 0.13, z + 0.04]], [0.155, 0.09, 0.058, 0.064], n) : leg(C.coat, [[sx * 0.15, 1.32, z], [x, 0.86, z + 0.12], [x, 0.6, z - 0.13], [x, 0.13, z - 0.05]], [0.21, 0.11, 0.066, 0.062], n), F ? ell(C.coat, x, 0.69, z + 0.035, 0.076, 0.08, 0.078, { b: n, k: 0.04 }) : null, cap(C.legc, [x, 0.12, F ? z + 0.02 : z - 0.08], [x, 0.48, F ? z + 0.01 : z - 0.11], 0.11, 0.04, { paint: 1, soft: 0.07 }), hoofL(C, [x, 0, F ? z + 0.05 : z - 0.04], 0.094, n), halo(C.gold, [x, 0.3, F ? z + 0.003 : z - 0.095], 0.063, 0.014, n, { f: [0, 1, F ? 0 : -0.1], emit: 0.15, m: 'gloss', seg: 16 }), ringOf(7, (a) => { const zz = F ? z + 0.025 : z - 0.07; return blade(C.glow, [x + Math.sin(a) * 0.045, 0.27, zz + Math.cos(a) * 0.045], [x + Math.sin(a) * 0.125, 0.11, zz + Math.cos(a) * 0.125 - 0.03], 0.045, { shape: 'flame', n: [Math.sin(a), 0.5, Math.cos(a)], c2: C.hot, emit: 0.2, emit2: 0.75, b: n, th: 0.012, seg: 6 }); })]; }),
        ],
        decals: [xf([eyes('head', [0, 2.31, 0.86], 0.95, 0.03, 0.042, { style: 'jewel', iris: '#c9781c', iris2: '#fff0a0', wide: 1.15, slant: 0.22, lash: '#5b3428', lid: 0.22, tilt: 0.25, lidC: C.coat }), both((s) => ({ kind: 'spot', b: 'head', at: [0, 2.08, 1.16], dir: [s * 0.6, 0.15, 1], r: [0.012, 0.018, 0.008], c: '#8a4c48' })), mouthLine('head', [0, 2.07, 1.16], -0.55, [[-0.035, 0.008], [0, 0], [0.035, 0.008]], 0.006)], 1.22, [0, 2.24, 0.74]),
          both((s) => [{ kind: 'line', b: 'body', at: [s * 0.1, 1.42, -0.5], dir: [s, 0.3, 0], pts: range(18, (i, t) => { const a = t * 8.5, q = 0.13 * (0.1 + 0.9 * t); return [Math.cos(a) * q, Math.sin(a) * q]; }), t: 0.011, c: C.gold, emit: 0.45 }, { kind: 'line', b: 'body', at: [s * 0.1, 1.42, -0.5], dir: [s, 0.3, 0], pts: [[-s * 0.13, 0.02], [-s * 0.22, -0.04], [-s * 0.32, -0.02], [-s * 0.4, 0.05]], t: 0.01, c: C.gold, emit: 0.45 }])],
      };
    },
  },

  dapplehog: {
    element: 'light', stage: 1, plan: 'quad', speed: 1.7, habitat: ['forest', 'grass', 'plot', 'path'], awake: 'day', next: ['sunspine', 'eclipsine'],
    colors: { cream: '#fff0d6', fur: '#f0c795', spine: '#a8683a', spine2: '#6e4128', dapple: '#ffc23a', hot: '#ffe98f', pad: '#e59a86', nose: '#5a3038' },
    build: (C) => {
      const R = rnd(12), c0 = [0, 0.33, -0.08], r = [0.235, 0.225, 0.26], P = range(5, (k) => unit([[0.6, 0.6, 0.2], [-0.75, 0.35, -0.3], [0.1, 0.8, -0.6], [0.7, 0.2, -0.65], [-0.45, 0.65, 0.35]][k]));
      return {
        bones: quadRig(0.1, 0.16, 0.1, -0.16, [0, 0.28, 0], { head: { p: [0, 0.32, 0.12], parent: 'body' }, earL: { p: [-0.13, 0.46, 0.17], parent: 'head' }, earR: { p: [0.13, 0.46, 0.17], parent: 'head' }, sun: { p: [0, 0.48, 0.1], parent: 'head', mo: ['x', 0.05, 2] } }),
        mat: 'fur',
        prims: [
          // it has slept under so many trees that the patches of sunlight have stayed in its coat. They are still warm
          ell(C.spine2, ...c0, ...r, { b: 'body' }), ell(C.cream, 0, 0.2, 0.0, 0.18, 0.12, 0.24, { b: 'body', k: 0.05 }),
          ell(C.cream, 0, 0.34, 0.13, 0.185, 0.155, 0.13, { b: 'head', k: 0.05 }), both((s) => ell(C.cream, s * 0.095, 0.29, 0.18, 0.09, 0.08, 0.08, { b: 'head', k: 0.05 })), cap(C.cream, [0, 0.3, 0.22], [0, 0.305, 0.32], 0.062, 0.03, { b: 'head', k: 0.05 }), orb(C.nose, [0, 0.318, 0.352], [0.027, 0.023, 0.02], { b: 'head', m: 'gloss', sides: 12 }),
          both((s) => ell(C.fur, s * 0.1, 0.43, 0.2, 0.08, 0.05, 0.08, { paint: 1, soft: 0.04 })),
          both((s) => [ell(C.fur, s * 0.145, 0.465, 0.155, 0.056, 0.058, 0.026, { b: 'ear' + L(s), k: 0.02 }), ell(C.pad, s * 0.147, 0.463, 0.18, 0.034, 0.036, 0.02, { paint: 1, soft: 0.01 })]),
          // spines as soft as leaves; where the light once fell they are gold
          [[-0.4, 14], [-0.1, 18], [0.2, 18], [0.5, 16], [0.8, 12], [1.1, 8], [1.42, 4]].map(([el, n], k) => ringOf(n, (a) => { const d = [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)]; if (d[2] > 0.42 + Math.max(0, d[1] - 0.45) * 0.6) return null;
            const lit = P.some((p) => p[0] * d[0] + p[1] * d[1] + p[2] * d[2] > 0.93), p = [c0[0] + d[0] * r[0] * 0.95, c0[1] + d[1] * r[1] * 0.95, c0[2] + d[2] * r[2] * 0.95], l = 0.12 + R() * 0.03; return blade(lit ? C.dapple : R() > 0.5 ? C.spine : C.spine2, p, add(add(p, d, l * 0.72), [0, -0.035, -0.09]), 0.052, { shape: 'leaf', n: [d[0], d[1] + 0.5, d[2] - 0.2], c2: lit ? C.hot : C.fur, g: [0.3, 1.2], emit: lit ? 0.25 : 0, emit2: lit ? 0.6 : 0, b: 'body', th: 0.02, seg: 6, m: 'skin' }); }, k * 0.21)),
          // a small sun just coming up over its brow
          range(5, (i, t) => { const a = -0.95 + t * 1.9; return blade(C.dapple, [Math.sin(a) * 0.045, 0.475 + Math.cos(a) * 0.02, 0.16], [Math.sin(a) * 0.15, 0.475 + Math.cos(a) * 0.14, 0.15], 0.026, { shape: 'leaf', n: [0, 0, 1], c2: C.hot, emit: 0.3, emit2: 0.7, b: 'sun', th: 0.014, seg: 7 }); }), orb(C.hot, [0, 0.475, 0.155], [0.052, 0.052, 0.03], { b: 'sun', emit: 0.6, sides: 12 }),
          legs4((n, sx, sz) => [cap(C.fur, [sx * 0.095, 0.17, sz * 0.13 - 0.03], [sx * 0.11, 0.055, sz * 0.14 - 0.02], 0.05, 0.04, { b: n, k: 0.03 }), paw(C.pad, [sx * 0.11, 0, sz * 0.14 - 0.01], 0.048, n)]),
        ],
        decals: [eyes('head', [0, 0.355, 0.13], 0.8, 0.12, 0.05, { style: 'jewel', iris: '#7a3f1c', iris2: '#ffc85a', wide: 0.9 }), smile('head', [0, 0.272, 0.15], -0.05, 0.03, 0.6, 0.007), cheeks('head', [0, 0.31, 0.16], 1.0, -0.1, [0.034, 0.021, 0.01], '#ff9d86')],
      };
    },
  },

  sunspine: {
    element: 'light', stage: 2, plan: 'biped', speed: 1.6, habitat: ['meadow', 'grass', 'plot', 'forest'], awake: 'day', evo: { by: 'grow' },
    colors: { cream: '#fff1d8', fur: '#ffcf8f', fur2: '#e8935a', rose: '#e0507a', mauve: '#8a4aa0', sky: '#ffdc98', dawn: '#f79a86', dawn2: '#c98ad0', orange: '#ff8a3a', gold: '#ffc936', hot: '#fff0a4', pad: '#e88a7a', nose: '#6a3040' },
    build: (C) => {
      const c0 = [0, 0.66, -0.06], R = rnd(5), rays = [C.hot, C.gold, C.orange, C.rose, C.mauve];
      return {
        bones: bipedRig(0.15, 0.24, [0, 0.55, 0], [0.3, 0.72, 0.12], { head: { p: [0, 0.92, 0.16], parent: 'body' }, earL: { p: [-0.18, 1.14, 0.18], parent: 'head' }, earR: { p: [0.18, 1.14, 0.18], parent: 'head' }, sunb: { p: [0, 0.7, -0.1], parent: 'body', mo: ['s', 0.012, 1.6] } }),
        mat: 'fur',
        prims: [
          // it has stood up, and the sun has risen on its back: every row of spines is one colour of the morning
          ell(C.fur, 0, 0.5, 0.0, 0.29, 0.29, 0.27, { b: 'body' }), ell(C.fur, 0, 0.74, 0.03, 0.225, 0.22, 0.2, { b: 'body', k: 0.14 }), ell(C.fur2, 0, 0.6, -0.2, 0.36, 0.46, 0.22, { paint: 1, soft: 0.05 }),
          // the belly is the sky it stands under: gold at the horizon, then apricot, then the last of the night at the throat
          ell(C.sky, 0, 0.5, 0.24, 0.215, 0.3, 0.17, { paint: 1, soft: 0.02, rough: 0.012 }), ell(C.gold, 0, 0.27, 0.24, 0.2, 0.12, 0.17, { paint: 1, soft: 0.07, emit: 0.1 }), ell(C.dawn, 0, 0.67, 0.26, 0.175, 0.1, 0.13, { paint: 1, soft: 0.07 }), ell(C.dawn2, 0, 0.79, 0.24, 0.15, 0.07, 0.12, { paint: 1, soft: 0.05 }),
          // the head held high, a long nose in the air
          xf([ell(C.cream, 0, 1.0, 0.09, 0.225, 0.195, 0.2, { b: 'head', k: 0.06 }), both((s) => ell(C.cream, s * 0.11, 0.94, 0.15, 0.11, 0.095, 0.11, { b: 'head', k: 0.06 })), cap(C.cream, [0, 0.96, 0.22], [0, 1.0, 0.44], 0.095, 0.034, { b: 'head', k: 0.06 }), orb(C.nose, [0, 1.022, 0.475], [0.036, 0.031, 0.028], { b: 'head', m: 'gloss', sides: 12 }), ell(C.fur, 0, 1.13, 0.08, 0.2, 0.09, 0.2, { paint: 1, soft: 0.04 }), both((s) => ell(C.fur, s * 0.1, 1.03, 0.24, 0.09, 0.06, 0.1, { paint: 1, soft: 0.04 })),
          both((s) => [ell(C.fur, s * 0.2, 1.07, 0.09, 0.05, 0.055, 0.03, { b: 'ear' + L(s), k: 0.02 }), ell(C.pad, s * 0.205, 1.07, 0.115, 0.03, 0.034, 0.02, { paint: 1, soft: 0.01 })]),
          // the first rays come over the brow
          range(3, (k) => range([7, 9, 9][k], (i, t) => { const a = -1.15 + t * 2.3 + (k % 2) * 0.05, cs = Math.cos(a), sn = Math.sin(a), p = [sn * 0.19, 1.04 + cs * 0.13, 0.17 - k * 0.07 - (1 - cs) * 0.06], l = [0.15, 0.24, 0.31][k] * (0.72 + 0.28 * cs); return tube([C.hot, C.hot, C.gold][k], [p, add(p, [sn * l * 0.5, cs * l * 0.55, -l * 0.12]), add(p, [sn * l * 0.92, cs * l, -l * (0.45 - k * 0.1)])], [0.03, 0.026, 0.002], { b: 'head', c2: C.gold, emit: 0.15, emit2: 0.4, sides: 6, seg: 5, m: 'gloss' }); }))], 1.08, [0, 0.9, 0.06]),
          // and stand round its neck for a collar
          range(2, (k) => range(17 - k * 2, (i, t) => { const a = -2.2 + t * 4.4, cs = Math.cos(a), sn = Math.sin(a), l = 0.2 + 0.09 * k - 0.05 * Math.max(0, cs), p = [sn * 0.19, 0.845 - k * 0.025 - Math.max(0, cs) * 0.02, 0.07 + cs * 0.155]; return tube(k ? C.orange : C.gold, [p, add(p, [sn * l * 0.55, -l * 0.18, cs * l * 0.55]), add(p, [sn * l, -l * (0.42 - k * 0.1), cs * l * 0.95])], [0.032, 0.029, 0.002], { b: 'body', c2: k ? C.rose : C.hot, emit: 0.12, emit2: 0.4, sides: 6, seg: 5, m: 'gloss' }); })),
          // the sun on its back
          range(5, (k) => { const n = [20, 21, 20, 17, 11][k], amax = [2.5, 2.55, 2.6, 2.6, 2.6][k], z = [0.02, -0.1, -0.2, -0.27, -0.32][k], rr = [0.27, 0.31, 0.28, 0.2, 0.1][k], len = [0.24, 0.38, 0.5, 0.56, 0.6][k], back = [-0.02, -0.12, -0.28, -0.5, -0.8][k]; return range(n, (i, t) => { const a = -amax + t * amax * 2, top = Math.max(0, Math.cos(a)), d = unit([Math.sin(a), Math.cos(a) + 0.05, back]), p = [Math.sin(a) * rr * (1.02 - top * 0.04), (k < 2 ? 0.8 : 0.72) + Math.cos(a) * rr * (k < 2 ? 1.12 : 1.05), z], l = len * (0.86 + R() * 0.28); return tube(rays[k], [p, add(p, d, l * 0.5), add(add(p, d, l), [0, l * 0.07, 0])], [0.034, 0.03, 0.002], { b: 'sunb', c2: rays[Math.max(0, k - 1)], emit: k < 3 ? 0.12 : 0, emit2: 0.4, sides: 6, seg: 4, m: 'gloss' }); }); }),
          ringOf(6, (a, i) => { const p = [Math.sin(a) * 0.05, 0.72 + Math.cos(a) * 0.05, -0.33]; return tube(C.mauve, [p, add(p, [Math.sin(a) * 0.09, Math.cos(a) * 0.09, -0.22]), add(p, [Math.sin(a) * 0.17, Math.cos(a) * 0.17 + 0.03, -0.48])], [0.04, 0.034, 0.002], { b: 'sunb', c2: C.rose, emit2: 0.4, sides: 6, seg: 4, m: 'gloss' }); }),
          // short arms, thick feet
          both((s) => { const b = 'arm' + L(s); return [cap(C.fur, [s * 0.2, 0.75, 0.05], [s * 0.42, 0.62, 0.02], 0.082, 0.06, { b, k: 0.05 }), cap(C.fur, [s * 0.42, 0.62, 0.02], [s * 0.3, 0.47, 0.17], 0.06, 0.05, { b, k: 0.03 }), [-0.03, 0, 0.03].map((q) => ell(C.pad, s * 0.275, 0.455 + q, 0.21, 0.034, 0.018, 0.024, { b, k: 0.01 }))]; }),
          both((s) => [cap(C.fur, [s * 0.16, 0.32, 0.0], [s * 0.225, 0.1, 0.03], 0.13, 0.095, { b: 'leg' + L(s), k: 0.06 }), paw(C.pad, [s * 0.235, 0, 0.06], 0.118, 'leg' + L(s))]),
        ],
        decals: xf([eyes('head', [0, 1.03, 0.09], 0.72, 0.1, 0.05, { style: 'jewel', iris: '#b0551c', iris2: '#ffd976', wide: 1.0, lid: 0.36, tilt: -0.12, lidC: C.fur }), smile('head', [0, 0.925, 0.16], -0.1, 0.05, 0.75, 0.009), cheeks('head', [0, 0.975, 0.15], 0.95, -0.08, [0.036, 0.022, 0.011], '#ff8f7c')], 1.08, [0, 0.9, 0.06]),
      };
    },
  },

  eclipsine: {
    element: 'light', stage: 2, plan: 'quad', speed: 2.8, habitat: ['rock', 'meadow', 'forest'], awake: 'night', evo: { by: 'day', need: 'the seventh evening' },
    colors: { night: '#1b1729', night2: '#3a3158', plate: '#0e0c18', corona: '#fdf7ff', corona2: '#a898dc', fire: '#ff7a1e', hot: '#ffdc80', nose: '#0f0c18', claw: '#e9e0f8', claw2: '#5a4d74', glow: '#fff3d0' },
    build: (C) => {
      const R = rnd(8), D0 = [0, 0.98, 0.12];
      const bones = quadRig(0.32, 0.72, 0.36, -0.58, [0, 0.8, 0], { neck: { p: [0, 0.95, 0.42], parent: 'body' }, head: { p: [0, 0.86, 0.78], parent: 'neck' }, jaw: { p: [0, 0.76, 0.84], parent: 'head', mo: ['x', 0.05, 1.2] }, earL: { p: [-0.19, 1.05, 0.7], parent: 'head' }, earR: { p: [0.19, 1.05, 0.7], parent: 'head' }, corona: { p: [0, 0.95, -0.2], parent: 'body', mo: ['s', 0.012, 1.1] }, ringB: { p: D0, parent: 'body', mo: [['z', 0.02, 0.8], ['s', 0.01, 2.3]] } });
      return {
        bones, mat: [0.8, 0, 0, 0, 0, 0.35, 0, 0],
        prims: [
          // black as a covered sun: a digger as heavy as a boulder, with the ring of fire standing on its shoulders and a corona of lances down its back. It fights with its claws, and turns its back only once
          ell(C.night, 0, 0.92, 0.22, 0.42, 0.42, 0.42, { b: 'body' }), ell(C.night, 0, 0.84, -0.22, 0.36, 0.36, 0.5, { b: 'body', k: 0.2 }), ell(C.night, 0, 0.82, -0.58, 0.34, 0.33, 0.3, { b: 'body', k: 0.18 }), both((s) => [ell(C.night, s * 0.3, 0.9, 0.36, 0.2, 0.32, 0.25, { b: 'body', k: 0.12 }), ell(C.night, s * 0.24, 0.72, -0.56, 0.2, 0.28, 0.28, { b: 'body', k: 0.12 })]), ell(C.night2, 0, 0.5, -0.1, 0.32, 0.14, 0.6, { paint: 1, soft: 0.1 }),
          cap(C.night, [0, 0.96, 0.42], [0, 0.9, 0.72], 0.31, 0.22, { b: 'neck', k: 0.16 }),
          // a broad flat skull, a long lip, small eyes under a ledge
          ell(C.night, 0, 0.93, 0.78, 0.235, 0.155, 0.22, { b: 'head', k: 0.08 }), cap(C.night, [0, 0.89, 0.9], [0, 0.835, 1.17], 0.14, 0.075, { b: 'head', k: 0.08 }), both((s) => [cap(C.night2, [s * 0.05, 0.985, 1.0], [s * 0.21, 1.0, 0.8], 0.045, 0.05, { b: 'head', k: 0.035 }), ell(C.night, s * 0.16, 0.85, 0.82, 0.1, 0.1, 0.14, { b: 'head', k: 0.06 }), ell(C.night, s * 0.205, 1.05, 0.68, 0.075, 0.08, 0.035, { b: 'ear' + L(s), k: 0.03 }), ell(C.fire, s * 0.207, 1.05, 0.71, 0.04, 0.045, 0.02, { paint: 1, soft: 0.012 })]), orb(C.nose, [0, 0.862, 1.235], [0.052, 0.042, 0.035], { b: 'head', m: 'gloss', sides: 12 }),
          cap(C.night2, [0, 0.77, 0.82], [0, 0.745, 1.1], 0.095, 0.055, { b: 'jaw', k: 0.02 }), both((s) => [tube(C.claw, [[s * 0.06, 0.83, 1.13], [s * 0.068, 0.74, 1.15], [s * 0.062, 0.69, 1.135]], [0.026, 0.018, 0.002], { b: 'head', m: 'gloss', sides: 7 }), tube(C.claw, [[s * 0.045, 0.77, 1.1], [s * 0.05, 0.85, 1.115]], [0.018, 0.002], { b: 'jaw', m: 'gloss', sides: 6 })]),
          // the last edge of the sun, across the brow; one end is chipped
          tube(C.corona, range(9, (i, t) => { const a = -1.15 + t * 2.1; return [Math.sin(a) * 0.17, 1.03 + Math.cos(a) * 0.05, 0.9 - Math.cos(a) * 0.04]; }), [0.002, 0.018, 0.028, 0.02, 0.006], { b: 'head', emit: 0.9, sides: 7 }),
          // the covering moon: three overlapping black shields on each shoulder, with a burning rim
          both((s) => range(3, (i) => { const p = [s * (0.475 + (i === 1 ? 0.035 : 0)), 1.12 - i * 0.21, 0.36 - i * 0.02], d = unit([s, 0.5 - i * 0.36, 0.22]), r = 0.27 - i * 0.03; return [lathe(C.plate, add(p, d, -0.04), add(p, d, 0.09), [[r, 0], [r * 1.02, 0.2], [r * 0.86, 0.6], [r * 0.45, 0.92], [0.001, 1]], { b: i < 2 ? 'body' : 'legF' + L(s), m: 'stone', c2: C.night2, sides: 22, sub: 2 }), halo(i ? C.fire : C.hot, add(p, d, -0.02), r * 1.01, 0.012, i < 2 ? 'body' : 'legF' + L(s), { f: d, emit: 0.85, seg: 26, sides: 5 })]; })),
          // the corona: lances swept back, black at the root and white at the end; some have been broken off
          range(6, (k) => { const n = [13, 15, 15, 13, 10, 6][k], z = [0.1, -0.06, -0.24, -0.42, -0.6, -0.74][k], rr = [0.36, 0.37, 0.35, 0.33, 0.27, 0.15][k], L0 = [0.62, 0.8, 0.86, 0.74, 0.58, 0.44][k]; return range(n, (i, t) => { const a = -1.75 + t * 3.5 + (k % 2) * 0.06, d = unit([Math.sin(a) * 0.9, Math.cos(a) * 0.62 + 0.16, -0.95 - k * 0.1]), p = [Math.sin(a) * rr, 0.88 + Math.cos(a) * rr * 0.98, z], cut = (i * 7 + k * 5) % 11 === 0, l = L0 * (0.62 + 0.38 * Math.cos(a * 0.8)) * (0.88 + R() * 0.24) * (cut ? 0.45 : 1); return tube(C.plate, [p, add(add(p, d, l * 0.5), [0, 0.02, 0]), add(p, d, l)], [0.034, 0.036, cut ? 0.024 : 0.002], { b: 'corona', pal: [C.plate, C.plate, C.corona2, C.corona, C.plate, C.corona, C.corona], emit: 0, emit2: 0.5, sides: 6, seg: 8, m: 'gloss' }); }); }),
          // the ring of fire, brightest where the diamond sits
          halo(C.fire, D0, 0.98, 0.026, 'ringB', { emit: 0.85, c2: C.hot, a0: -1.75, a1: 1.75, seg: 33, f: [0, 0.3, 1] }), range(11, (i, t) => { const a = -1.65 + t * 3.3, q = 0.12 + 0.09 * ((i * 7) % 3), P = (r, e) => [Math.sin(e) * r, D0[1] + Math.cos(e) * r * 0.958, D0[2] - Math.cos(e) * r * 0.287]; return blade(C.fire, P(0.97, a), P(0.98 + q, a + 0.1), 0.055, { shape: 'flame', c2: C.hot, emit: 0.85, b: 'ringB', th: 0.018, seg: 6, sweep: 0.2 }); }), starGem(C.glow, [Math.sin(0.62) * 0.98, D0[1] + Math.cos(0.62) * 0.94, D0[2] - Math.cos(0.62) * 0.28], 0.17, 'ringB', { n: 4, emit: 1.1, fat: 0.2 }),
          // forelegs like pillars, with digging hooks
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.4 : -0.6, x = sx * (F ? 0.36 : 0.31), r = F ? 0.15 : 0.13; return [F ? leg(C.night, [[sx * 0.31, 0.78, z], [sx * 0.4, 0.44, z - 0.05], [x, 0.18, z + 0.04], [x, 0.1, z + 0.06]], [0.21, 0.155, 0.125, 0.13], n) : leg(C.night, [[sx * 0.26, 0.7, z], [x, 0.42, z + 0.12], [x, 0.22, z - 0.08], [x, 0.1, z]], [0.21, 0.14, 0.1, 0.11], n), paw(C.night2, [x, 0, z + 0.05], r, n),
            range(4, (i, t) => { const u = (t - 0.5) * 2, f = F ? 1 : 0.55, bx = x + u * r * 0.85, bz = z + 0.05 + r * (1.35 - Math.abs(u) * 0.2); return tube(C.claw2, [[bx, 0.1, bz - 0.03], [bx + u * 0.015, 0.13 * f + 0.02, bz + 0.12 * f], [bx + u * 0.025, 0.012, bz + (i === 1 && sx > 0 && F ? 0.15 : 0.25) * f]], [0.036, 0.032, i === 1 && sx > 0 && F ? 0.02 : 0.002], { b: n, m: 'gloss', c2: C.claw, g: [0.2, 0.9], sides: 7 }); }), F ? tufts(C.night2, [[[x * 1.1, 0.46, z - 0.15], [sx * 0.05, -0.06, -0.2]], [[x * 1.05, 0.36, z - 0.12], [sx * 0.04, -0.08, -0.16]]], 0.06, n) : null]; }),
          ruff([C.night2, C.night], [0, 0.9, 0.6], [0, 0.15, 1], { n: 20, r0: 0.25, len: 0.3, w: 0.09, lay: 0.8, b: 'neck', m: 'fur', sy: 0.9 }),
        ],
        decals: [eyes('head', [0, 0.915, 0.86], 0.85, 0.14, 0.036, { style: 'glow', iris: '#ffb04a', emit: 1.2, wide: 1.4, slant: 0.35 })],
      };
    },
  },

  cygnalux: {
    element: 'light', stage: 1, single: true, plan: 'float', hover: 0.14, swims: true, speed: 2.2, habitat: ['meadow', 'grass', 'sand', 'path'], awake: 'night',
    colors: { white: '#fffaf0', shade: '#e6d6dc', paper: '#ffd98c', paper2: '#ff9d4a', gold: '#e3a53a', gold2: '#8a5326', hot: '#fff2b0', glow: '#ffc65a', beak: '#f08a3c', night: '#33243a', tassel: '#d9484a' },
    build: (C) => {
      const bones = { body: { p: [0, 0.4, 0] }, neck: { p: [0, 0.55, 0.5], parent: 'body' }, neck2: { p: [0, 1.0, 0.72], parent: 'neck', mo: ['x', 0.03, 1.1] }, head: { p: [0, 1.62, 0.55], parent: 'neck2' }, wingL: { p: [-0.22, 0.5, 0.0], parent: 'body' }, wingR: { p: [0.22, 0.5, 0.0], parent: 'body' }, lamp: { p: [0, 1.0, -0.15], parent: 'body', mo: [['s', 0.06, 2.2], ['py', 0.02, 1.4]] }, top: { p: [0, 1.75, -0.18], parent: 'body', mo: ['z', 0.04, 1.2] }, tas: { p: [0, 1.62, -0.75], parent: 'top', mo: ['x', 0.12, 1.5] } };
      const ctr = [0, 1.05, -0.16];
      // the lantern: at height u (0..1) and angle a (0 front … PI back) of one side
      const Q = (s, a, u) => { const r = 0.13 + 0.42 * Math.pow(Math.sin(Math.PI * (0.13 + u * 0.75)), 0.9), y = 0.42 + u * 1.28; return [s * Math.sin(a) * r, y, ctr[2] + Math.cos(a) * r * 1.12]; };
      return {
        bones, mat: 'fur',
        prims: [
          // a swan that folds its wings over its back until they close, and is a lantern. It keeps the evening in there and rows it across the lake
          ell(C.white, 0, 0.36, -0.08, 0.36, 0.25, 0.6, { b: 'body', c2: C.shade, gr: [0.55, -0.1] }), ell(C.white, 0, 0.4, 0.36, 0.25, 0.23, 0.25, { b: 'body', k: 0.14 }), cap(C.white, [0, 0.42, -0.5], [0, 0.55, -0.85], 0.2, 0.05, { b: 'body', k: 0.12 }), ell(C.paper, 0, 0.62, -0.12, 0.34, 0.12, 0.42, { paint: 1, soft: 0.08, emit: 0.35 }),
          tube(C.white, [[0, 0.42, 0.42], [0, 0.6, 0.66], [0, 0.86, 0.78], [0, 1.14, 0.68], [0, 1.4, 0.52], [0, 1.62, 0.5], [0, 1.72, 0.6]], [0.19, 0.145, 0.105, 0.088, 0.08, 0.078, 0.088], { b: ['body', 'neck', 'neck', 'neck2', 'neck2', 'head'], m: 'fur', seg: 40, sides: 14 }),
          ell(C.white, 0, 1.7, 0.6, 0.095, 0.09, 0.125, { b: 'head', k: 0.03 }), tube(C.beak, [[0, 1.695, 0.68], [0, 1.67, 0.8], [0, 1.625, 0.915]], [0.058, 0.044, 0.022], { b: 'head', m: 'gloss', flat: 0.7, up: [0, 1, 0], c2: C.tassel }), ell(C.night, 0, 1.715, 0.69, 0.085, 0.045, 0.06, { b: 'head', k: 0.012, m: 'gloss' }), orb(C.night, [0, 1.75, 0.7], [0.032, 0.03, 0.036], { b: 'head', m: 'gloss', sides: 12 }),
          // a small crown of gold wire with a drop of light
          range(5, (i, t) => { const a = -1.1 + t * 2.2; return [tube(C.gold, [[Math.sin(a) * 0.06, 1.775, 0.56 + 0.02 * Math.cos(a)], [Math.sin(a) * 0.09, 1.86 + 0.02 * Math.cos(a), 0.54], [Math.sin(a) * 0.075, 1.9 + 0.06 * Math.cos(a), 0.52]], [0.01, 0.009, 0.003], { b: 'head', m: 'gloss', sides: 6 }), orb(C.hot, [Math.sin(a) * 0.075, 1.905 + 0.065 * Math.cos(a), 0.52], 0.016, { b: 'head', emit: 0.9, sides: 8 })]; }), tube(C.gold, range(9, (i, t) => { const a = -1.5 + t * 3; return [Math.sin(a) * 0.083, 1.765, 0.55 + Math.cos(a) * 0.045]; }), 0.011, { b: 'head', m: 'gloss', sides: 6 }),
          // the light it keeps
          lathe(C.glow, [0, 0.72, -0.16], [0, 1.42, -0.16], [[0.02, 0], [0.13, 0.16], [0.16, 0.32], [0.12, 0.55], [0.05, 0.8], [0.001, 1]], { b: 'lamp', c2: C.hot, emit: 1.0, emit2: 1.2, sides: 16 }),
          // wings: paper panels on golden ribs, and outside them the long white feathers
          both((s) => { const b = 'wing' + L(s), A = [0.42, 0.88, 1.34, 1.8, 2.26, 2.72]; return [
            web(C.paper2, A.map((a) => range(9, (i, t) => Q(s, a, t))), { b, c2: C.paper, pal: [C.paper2, C.paper, C.hot, C.paper, C.paper2], emit: 0.55, sag: 0, round: 1, seg: 14, sub: 4, th: 0.012 }), A.map((a) => tube(C.gold, range(9, (i, t) => add(Q(s, a, t), [s * 0.008 * Math.sin(a), 0, 0.008 * Math.cos(a)])), [0.022, 0.017, 0.012], { b, m: 'gloss', c2: C.gold2, sides: 6, seg: 14, up: [0, 0, 1] })),
            [0.3, 0.52, 0.74].map((u) => tube(C.gold, range(9, (i, t) => Q(s, 0.42 + t * 2.3, u)), 0.011, { b, m: 'gloss', sides: 5, seg: 16, up: [0, 1, 0] })),
            // coverts cup the lantern from below, primaries reach over the top
            range(9, (i, t) => { const a = 0.3 + t * 2.5, p = Q(s, a, 0.0), e = Q(s, a, 0.44); return blade(C.white, [p[0] * 1.1, 0.4, p[2]], [e[0] * 1.12 + s * 0.05, e[1], ctr[2] + (e[2] - ctr[2]) * 1.12], 0.12, { shape: 'feather', n: [s * Math.sin(a), -0.2, Math.cos(a)], bow: 0.12, b, th: 0.016, c2: C.white, rim: C.gold, rimU: 0.96, m: 'fur' }); }),
            range(8, (i, t) => { const a = 0.42 + t * 2.3, p = Q(s, a, 0.0), e = Q(s, a, 0.27); return blade(C.shade, [p[0] * 1.25, 0.36, ctr[2] + (p[2] - ctr[2]) * 1.2], [e[0] * 1.2 + s * 0.06, e[1], ctr[2] + (e[2] - ctr[2]) * 1.2], 0.115, { shape: 'feather', n: [s * Math.sin(a), -0.2, Math.cos(a)], bow: 0.1, b, th: 0.016, c2: C.white, m: 'fur' }); }),
            range(6, (i, t) => { const a = 0.42 + t * 2.3, p = Q(s, a, 0.93); return blade(C.white, p, add(p, [s * Math.sin(a) * 0.2, 0.33 - Math.abs(t - 0.5) * 0.12, Math.cos(a) * 0.24]), 0.07, { shape: 'feather', n: [s * Math.sin(a), -0.3, Math.cos(a)], curl: 0.2, b, th: 0.014, rim: C.gold, rimU: 0.93, m: 'fur' }); })]; }),
          // the cap, a hook, and a tassel
          lathe(C.gold, [0, 1.64, -0.16], [0, 1.86, -0.16], [[0.21, 0], [0.225, 0.12], [0.17, 0.35], [0.07, 0.6], [0.045, 0.75], [0.065, 0.88], [0.001, 1]], { b: 'top', m: 'gloss', sides: 20 }), halo(C.gold, [0, 1.94, -0.16], 0.075, 0.015, 'top', { emit: 0, m: 'gloss', seg: 20 }),
          tube(C.gold, [[0, 1.66, -0.36], [0, 1.72, -0.52], [0, 1.66, -0.66]], 0.014, { b: 'top', m: 'gloss' }), lathe(C.tassel, [0, 1.67, -0.67], [0, 1.28, -0.7], [[0.02, 0], [0.04, 0.06], [0.02, 0.14], [0.05, 0.3], [0.066, 0.9], [0.05, 1]], { b: 'tas', sides: 10, lobes: 5, lobeD: 0.3 }), orb(C.gold, [0, 1.62, -0.67], 0.034, { b: 'tas', m: 'gloss', sides: 10 }),
          // tail feathers, and two paddles trailing
          [-2, -1, 0, 1, 2].map((k) => blade(C.white, [k * 0.04, 0.48, -0.74], [k * 0.13, 0.66 - Math.abs(k) * 0.03, -1.08 + Math.abs(k) * 0.05], 0.075, { shape: 'feather', n: [0, 1, 0.5], b: 'body', th: 0.014, rim: C.gold, rimU: 0.93, m: 'fur' })), both((s) => web(C.night, [-0.5, 0, 0.5].map((a) => [[s * 0.16, 0.2, -0.36], [s * 0.18 + Math.sin(a) * 0.1, 0.13, -0.52], [s * 0.2 + Math.sin(a) * 0.24, 0.1, -0.66 - Math.cos(a) * 0.04]]), { b: 'body', th: 0.02, sag: 0.25, m: 'gloss' })),
        ],
        decals: [eyes('head', [0, 1.71, 0.6], 1.15, 0.12, 0.027, { style: 'gloss', c: '#241826', wide: 1.0, lash: C.night })],
      };
    },
  },
  heliarch: {
    element: 'light', stage: 1, single: true, legend: true, plan: 'quad', speed: 1.6, habitat: ['sand', 'rock', 'meadow', 'path'], awake: 'day',
    colors: { fur: '#fff7e6', fur2: '#ecd3a0', cream: '#ffffff', gold: '#f2bd4a', gold2: '#a8701c', gold3: '#ffe6a0', lap: '#2a3f9c', lap2: '#141c55', lap3: '#6f8ff0', sun: '#fff2b8', sun2: '#ffb83a', dial: '#fdf3dc', dark: '#2a2140', face: '#efc27a' },
    build: (C) => {
      const FE = (t) => (0.42 + 0.58 * Math.min(1, t * 3.2)) * Math.pow(1 - Math.pow(t, 2.8), 0.75), Dc = [0, 2.74, 1.02], Dn = unit([0, 0.74, 0.67]), Dx = [1, 0, 0], Dy = cross(Dn, Dx);   // the plane of the dial: Dy points up its back
      const D = (a, r, h = 0) => add(add(add(Dc, Dx, Math.sin(a) * r), Dy, -Math.cos(a) * r), Dn, h);   // a = 0 is in front
      // the arm of a wing, and where a feather leaves it
      const J = [[0.5, 2.5, 0.1], [1.04, 3.36, -0.2], [1.02, 4.42, -0.32], [1.2, 5.15, -0.36]], at = (s, t) => { const x = Math.min(2.999, t * 3), i = Math.floor(x); return mir(s, lerp3(J[i], J[i + 1], x - i)); };
      const row = (s, n, l, w, c, c2, z, o = {}) => range(n, (i, t) => { const a = 2.12 - t * 1.98, k = l * (0.72 + 0.42 * Math.sin(t * 2.5)), p = add(at(s, 0.1 + t * 0.9), [0, 0, z]); return blade(Array.isArray(c) ? c[i % c.length] : c, p, add(p, [s * Math.sin(a), Math.cos(a), -0.2 - z * 0.4], k), w, { shape: FE, n: [s * -0.25, 0, 1], b: t > 0.6 ? 'gate' + L(s) + '2' : 'gate' + L(s), c2, th: 0.022, seg: 6, curl: 0.04, m: 'gloss', ...(o.f ? o.f(i) : o) }); });
      const UP = (l) => xf(l, 0.82, [0, 0, 0]), up = (B) => Object.fromEntries(Object.entries(B).map(([n, b]) => [n, { ...b, p: b.p.map((v) => v * 0.82) }]));
      return {
        step: 0.056, mat: 'fur',
        bones: up({ ...quadRig(0.42, 2.2, 0.72, -1.12, [0, 2.1, 0]), neck: { p: [0, 2.4, 0.85], parent: 'body' }, head: { p: [0, 3.0, 1.45], parent: 'neck' }, gateL: { p: [-0.42, 2.72, 0.12], parent: 'body', mo: [['z', 0.05, 0.8], ['y', 0.05, 0.6]] }, gateR: { p: [0.42, 2.72, 0.12], parent: 'body', mo: [['z', -0.05, 0.8], ['y', -0.05, 0.6]] }, gateL2: { p: [-1.02, 4.1, -0.3], parent: 'gateL', mo: ['z', 0.05, 0.8, -0.7] }, gateR2: { p: [1.02, 4.1, -0.3], parent: 'gateR', mo: ['z', -0.05, 0.8, -0.7] }, rise: { p: [0, 2.3, -1.5], parent: 'body', mo: [['x', 0.03, 0.7], ['z', 0.04, 0.5]] }, dial: { p: Dc, parent: 'body', mo: ['s', 0.008, 0.8] } }),
        prims: UP([
          // the first morning needed somebody to keep the time. It carries a sun on its tail, and where the shadow falls on the ring round its neck, that is the hour. The hour is always right, and it is never in a hurry
          trunk(C.fur, { w: 0.68, top: 2.66, low: 1.12, zf: 0.6, zb: -1.12, rump: 2.36, waist: 0.66, c2: C.fur2, gd: [0, -1, 0], gr: [0.35, 1.1] }), both((s) => [ell(C.fur, s * 0.5, 1.98, 0.6, 0.25, 0.44, 0.36, { b: 'body', k: 0.12, rot: [0.25, 0, 0], c2: C.fur2, gd: [0, -1, 0], gr: [0.4, 1.1] }), ell(C.fur, s * 0.22, 1.62, 1.02, 0.27, 0.36, 0.24, { b: 'body', k: 0.12 })]), cap(C.fur, [0, 2.3, 0.72], [0, 2.98, 1.4], 0.56, 0.4, { b: 'neck', k: 0.28 }),
          // the head of a lioness, quite still, under a cloth made of feathers
          xf([ell(C.face, 0, 3.72, 1.14, 0.29, 0.25, 0.27, { b: 'head', k: 0.08 }), ell(C.cream, 0, 3.58, 1.43, 0.195, 0.125, 0.2, { b: 'head', k: 0.06 }), cap(C.face, [0, 3.87, 1.24], [0, 3.7, 1.6], 0.105, 0.092, { b: 'head', k: 0.05 }), ell(C.cream, 0, 3.45, 1.5, 0.12, 0.085, 0.12, { b: 'head', k: 0.03 }), both((s) => [ell(C.face, s * 0.2, 3.6, 1.17, 0.13, 0.15, 0.15, { b: 'head', k: 0.07 }), ell(C.cream, s * 0.1, 3.585, 1.575, 0.115, 0.085, 0.1, { b: 'head', k: 0.03 }), ell(C.face, s * 0.13, 3.83, 1.33, 0.11, 0.035, 0.07, { b: 'head', k: 0.04, rot: [0, s * 0.35, s * -0.1] }), range(3, (i) => orb(C.gold2, [s * (0.1 + (i % 2) * 0.035), 3.61 - i * 0.026, 1.672 - (i % 2) * 0.012], 0.01, { b: 'head', sides: 6 }))]),
          orb(C.dark, [0, 3.7, 1.685], [0.074, 0.04, 0.036], { b: 'head', m: 'gloss', sides: 10 }), tube(C.dark, [[0, 3.67, 1.69], [0, 3.55, 1.665]], 0.01, { b: 'head', sides: 5, seg: 2 }), both((s) => tube(C.dark, [[0, 3.55, 1.665], [s * 0.07, 3.515, 1.65], [s * 0.15, 3.495, 1.585], [s * 0.2, 3.49, 1.47]], 0.01, { b: 'head', sides: 5, seg: 7 })),
          both((s) => [tube(C.lap, [[s * 0.22, 3.745, 1.355], [s * 0.27, 3.725, 1.29], [s * 0.315, 3.7, 1.21], [s * 0.335, 3.62, 1.13]], [0.012, 0.02, 0.016, 0.003], { b: 'head', sides: 5, seg: 14 }), blade(C.fur, [s * 0.19, 3.9, 1.08], [s * 0.37, 4.17, 1.0], 0.15, { shape: (t) => Math.pow(Math.sin(Math.PI * (0.22 + t * 0.78)), 0.55), n: [s * 0.35, 0, 1], b: 'head', th: 0.03, m: 'fur', cup: 0.35, rim: C.gold, seg: 9 }), blade(C.lap, [s * 0.215, 3.94, 1.115], [s * 0.355, 4.12, 1.03], 0.09, { shape: (t) => Math.pow(Math.sin(Math.PI * (0.22 + t * 0.78)), 0.55), n: [s * 0.35, 0, 1], b: 'head', th: 0.02, cup: 0.35, seg: 8 })]),
          range(11, (k) => { const S = (a, u) => { const f = Math.min(1, u * 2.1), d = Math.max(0, u * 2.1 - 1) / 1.1, r = d ? 0.335 + d * 0.13 : 0.335 * Math.sin(f * 1.571) + 0.004, y = d ? 3.74 - d * 0.42 : 3.74 + 0.34 * Math.cos(f * 1.571); return [Math.sin(a) * r * (1 + d * 0.1), y, 1.1 - Math.cos(a) * r - d * 0.05]; }, u0 = k / 11, u1 = (k + 1.12) / 11, am = 1.62 + 0.3 * u0; return web(k % 2 ? C.gold : C.lap, range(15, (i, t) => { const a = -am + 2 * am * t; return [S(a, u0), S(a, Math.min(1, u1))]; }), { b: 'head', sag: 0, round: 1, th: 0.05, m: 'gloss', c2: k % 2 ? C.gold2 : C.lap2, seg: 2, sub: 1 }); }),
          range(9, (i, t) => { const a = -1.8 + 3.6 * t, p = [Math.sin(a) * 0.47, 3.36, 1.05 - Math.cos(a) * 0.45]; return blade(i % 2 ? C.lap : C.gold, p, add(p, [Math.sin(a) * 0.05, -0.26, -Math.cos(a) * 0.05]), 0.095, { shape: FE, n: [Math.sin(a), 0, -Math.cos(a)], b: 'head', m: 'gloss', c2: i % 2 ? C.lap2 : C.gold2, th: 0.02, seg: 6 }); }),
          // under the chin a short mane of feathers, and the plaited beard of someone who has sat still for a very long time
          range(2, (k) => ruff(k ? [C.gold3, C.fur] : [C.face, C.gold], [0, 3.6 - k * 0.02, 1.12 - k * 0.1], [0, -0.1, 1], { n: 15 - k * 2, r0: 0.2, len: 0.34 + k * 0.1, w: 0.12, lay: 0.2 + k * 0.1, a0: Math.PI - 1.75, a1: Math.PI + 1.75, shape: FE, b: 'head', m: 'fur', c2: k ? C.gold : C.fur2, th: 0.02, seg: 6, seed: k + 5 })),
          range(6, (i, t) => orb(i % 2 ? C.lap : C.gold, [0, 3.37 - t * 0.28, 1.53 + t * t * 0.07], [0.062 - t * 0.016, 0.036, 0.055 - t * 0.014], { b: 'head', m: 'gloss', sides: 9 })), blade(C.gold, [0, 3.95, 1.36], [0, 3.77, 1.6], 0.045, { shape: 'leaf', n: [0, 1, 0.7], b: 'head', m: 'gloss', c2: C.gold3, th: 0.02, seg: 6 }),
          // the brow: a small gold disc with a ray
          tube(C.gold, range(9, (i, t) => { const a = -1.35 + t * 2.7; return [Math.sin(a) * 0.29, 3.8 + Math.cos(a) * 0.235, 1.2 + Math.cos(a) * 0.1]; }), 0.027, { b: 'head', m: 'gloss', sides: 6, seg: 20 }), orb(C.sun, [0, 4.02, 1.35], [0.06, 0.06, 0.03], { b: 'head', emit: 0.9, sides: 12 }), blade(C.gold3, [0, 4.05, 1.33], [0, 4.52, 1.24], 0.06, { shape: 'spike', b: 'head', n: [0, 0, 1], th: 0.022, m: 'gloss', c2: C.gold, seg: 4 })], 1.42, [0, 3.45, 1.05], [0, -0.56, 0.52]),
          // the dial: a ring of pale stone and gold, twelve hours, and one shadow
          web(C.dial, range(33, (i, t) => { const a = t * Math.PI * 2; return [D(a, 0.44, 0.02), D(a, 1.1, 0)]; }), { b: 'dial', sag: 0, th: 0.09, m: 'gloss', c2: C.gold3, seg: 3, sub: 1 }),
          [[1.07, 0.05, C.gold], [0.88, 0.016, C.gold2], [0.62, 0.014, C.gold2]].map(([r, w, c]) => tube(c, range(33, (i, t) => D(t * Math.PI * 2, r, r > 1 ? 0 : 0.045)), w, { b: 'dial', m: 'gloss', sides: r > 1 ? 7 : 4, seg: 56, cap: 0 })),
          ringOf(24, (a, i) => { const big = i % 2 === 0; return blade(big ? C.lap : C.gold2, D(a, big ? 0.9 : 0.93, 0.055), D(a, 1.03, 0.052), big ? 0.032 : 0.012, { shape: big ? 'leaf' : 'sword', n: Dn, b: 'dial', th: 0.01, seg: 4, m: 'gloss' }); }), ringOf(12, (a, i) => i % 3 ? null : starGem(C.gold, D(a, 0.75, 0.065), 0.075, 'dial', { n: 4, f: Dn, emit: 0.35, fat: 0.24 })),
          blade(C.lap2, D(0, 0.5, 0.058), D(-0.62, 1.0, 0.058), 0.05, { shape: (t) => 0.5 + t * 0.5, n: Dn, b: 'dial', th: 0.006, seg: 4 }), web(C.gold, [[D(0, 0.42, 0.05), D(0, 0.94, 0.05)], [D(0, 0.42, 0.46), D(0, 0.92, 0.06)]], { b: 'dial', sag: 0, th: 0.05, m: 'gloss', c2: C.gold3, seg: 3, sub: 1 }),
          // chest and legs: gold drawn up from the paws, a line for each age of the world
          range(3, (k) => ruff([C.fur, C.gold3], [0, 2.36 - k * 0.22, 1.02 - k * 0.02], [0, -1, 0.3], { n: 9 - k, r0: 0.3 - k * 0.04, len: 0.44, w: 0.13, lay: 0.85, a0: Math.PI - 1.5, a1: Math.PI + 1.5, shape: FE, b: 'body', m: 'fur', c2: C.fur2, th: 0.02, seed: k + 2 })),
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.66 : -1.1, x = F ? 0.5 : 0.44; return [beastLeg(C.fur, n, sx, F, { at: [x, z], h: F ? 2.15 : 2.1, r: F ? 0.3 : 0.275, c2: C.gold3 }), paw(C.gold3, [sx * x, 0, z + 0.06], 0.33, n, { claw: C.gold2, toes: 4 }),
            range(F ? 4 : 2, (i, t) => { const y = 0.45 + t * (F ? 0.44 : 0.14), zz = F ? z + 0.05 - t * 0.05 : z - 0.05 - t * 0.04; return halo(i % 2 ? C.lap : C.gold, [sx * x, y, zz], (F ? 0.186 : 0.172) + t * 0.014, 0.027, n, { f: [0, 1, F ? -0.1 : -0.35], emit: 0, m: 'gloss', seg: 14, sides: 5 }); })]; }),
          // a runner of feathers down its back, and over the roots of the wings
          range(13, (i, t) => { const z = 0.28 - t * 1.62, y = 2.74 - Math.sin(t * 3.1) * 0.17 - t * 0.17; return [-1, 0, 1].map((k) => blade((i + k + 1) % 2 ? C.lap : C.gold, [k * 0.13, y - Math.abs(k) * 0.03, z + 0.08], [k * 0.21, y + 0.03 - Math.abs(k) * 0.08, z - 0.24], 0.1 - t * 0.02, { shape: FE, n: [k * 0.5, 1, 0], b: 'body', m: 'gloss', c2: (i + k + 1) % 2 ? C.lap2 : C.gold2, th: 0.018, seg: 5, rim: C.gold3 })); }),
          both((s) => range(3, (k) => range(4, (i, t) => { const p = add(at(s, 0.04 + t * 0.24 + k * 0.03), [s * (0.06 - k * 0.1), -0.02, -0.1 - k * 0.05]); return blade(k === 1 ? C.lap : C.fur, p, add(p, [s * 0.14, -0.36 - k * 0.1, -0.22 - k * 0.05]), 0.13, { shape: FE, n: [s * 0.4, 0.3, -1], b: 'gate' + L(s), m: 'gloss', c2: k === 1 ? C.lap2 : C.gold, th: 0.02, seg: 7 }); }))),
          // wings like the two leaves of a gate, open: twelve long feathers each, and the one of this hour is lit
          both((s) => [row(s, 12, 1.62, 0.2, C.fur, C.gold, -0.06, { f: (i) => ({ rim: C.gold, emit2: s > 0 && i === 7 ? 1.1 : 0.12, emit: s > 0 && i === 7 ? 0.7 : 0, c2: s > 0 && i === 7 ? C.sun : C.gold, g: [0.45, 1] }) }), row(s, 11, 1.0, 0.165, [C.lap, '#3a55b8'], C.lap2, 0.02, { rim: C.gold }), row(s, 11, 0.62, 0.14, C.fur, C.gold3, 0.08), row(s, 10, 0.34, 0.11, C.gold, C.gold2, 0.13),
            tube(C.fur, J.map((p) => add(mir(s, p), [0, 0, 0.06])), [0.21, 0.17, 0.12, 0.03], { b: ['gate' + L(s), 'gate' + L(s), 'gate' + L(s), 'gate' + L(s) + '2'], m: 'fur', seg: 20, sides: 9 }), tube(C.gold, J.map((p) => add(mir(s, p), [-s * 0.08, 0.04, 0.17])), [0.02, 0.035, 0.03, 0.01], { b: ['gate' + L(s), 'gate' + L(s), 'gate' + L(s), 'gate' + L(s) + '2'], m: 'gloss', seg: 20, sides: 6 }), starGem(C.sun, mir(s, [0.9, 3.45, 0.02]), 0.13, 'gate' + L(s), { n: 8, emit: 0.8, fat: 0.2 })]),
          // the tail goes up like a rising, and holds a sun
          tube(C.fur, [[0, 2.22, -1.42], [0, 2.1, -2.0], [0, 2.75, -2.42], [0, 3.65, -2.05], [0, 4.35, -1.5]], [0.13, 0.1, 0.085, 0.07, 0.05], { b: ['body', 'rise', 'rise', 'rise'], m: 'fur', c2: C.gold, sides: 9, seg: 30 }), ruff([C.gold, C.lap], [0, 4.4, -1.46], [0, 0.75, 0.5], { n: 8, r0: 0.05, len: 0.34, w: 0.1, lay: 0.75, shape: 'petal', b: 'rise', m: 'gloss', c2: C.gold3, th: 0.014 }),
          orb(C.sun, [0, 4.86, -1.22], 0.3, { b: 'rise', emit: 1.15, c2: '#fffbe6', sides: 20 }), ringOf(16, (a, i) => blade(C.sun2, [Math.sin(a) * 0.36, 4.86 + Math.cos(a) * 0.36, -1.22], [Math.sin(a) * (i % 2 ? 0.52 : 0.66), 4.86 + Math.cos(a) * (i % 2 ? 0.52 : 0.66), -1.22], 0.05, { shape: 'spike', b: 'rise', n: [0, 0, 1], th: 0.016, emit: 0.9, c2: C.sun, seg: 3 })), halo(C.gold, [0, 4.86, -1.22], 0.46, 0.02, 'rise', { f: [0.5, 0.8, 0.3], emit: 0.3, m: 'gloss', seg: 36, sides: 5 }),
        ]),
        decals: UP([eyes('head', [0, 3.33, 1.79], 0.82, 0.02, 0.115, { style: 'beast', white: '#ffe9a8', iris: '#f0a020', pupil: '#2a1a10', lid: 0.4, lidC: '#eab867', wide: 1.25, tilt: 0.06 })]),
      };
    },
  },
  glimnow: {
    element: 'light', stage: 1, next: 'solamola', plan: 'float', hover: 0.45, speed: 2.4, habitat: ['meadow', 'meadow', 'sand'], awake: 'day',
    colors: { body: '#fff0c8', body2: '#ffc45e', back: '#ff9a4a', sun: '#fff8d8', sun2: '#ffc83a', fin: '#ffe6a0', fin2: '#ff9a6a', rim: '#ffb84a', cheek: '#ff9a8a', white: '#fffdf2', pearl: '#dff6ff' },
    build: (C) => ({
      step: 0.0165, mat: 'skin',
      bones: { body: { p: [0, 0.62, 0] }, finL: { p: [-0.2, 0.58, 0.1], parent: 'body', mo: ['z', 0.35, 5] }, finR: { p: [0.2, 0.58, 0.1], parent: 'body', mo: ['z', -0.35, 5] }, tail: { p: [0, 0.62, -0.24], parent: 'body' }, tuft: { p: [0, 0.84, 0.05], parent: 'body' }, glow: { p: [0, 0.52, 0.1], parent: 'body', mo: ['s', 0.07, 2.2] }, bub: { p: [0.3, 0.9, 0.3], parent: 'body', mo: [['py', 0.05, 1.3], ['px', 0.02, 0.9]] } },
      prims: [
        // it swallowed a drop of morning, and never got round to digesting it. The tummy is thin as a lampshade, so you can see it is still there
        ell(C.body, 0, 0.63, 0.07, 0.235, 0.235, 0.265, { b: 'body', c2: C.back, gd: [0, 1, -0.45], gr: [0.45, 1.05] }), cap(C.body2, [0, 0.64, -0.08], [0, 0.63, -0.27], 0.15, 0.06, { b: 'body', k: 0.08, c2: C.back }),
        ell(C.sun, 0, 0.49, 0.14, 0.17, 0.13, 0.17, { paint: 1, soft: 0.07, emit: 0.75 }), orb(C.sun2, [0, 0.5, 0.115], [0.208, 0.176, 0.222], { b: 'glow', emit: 0.95, c2: C.sun, m: 'gloss', sides: 24, g: [0.7, 0.05] }),
        // fins like petals
        both((s) => [blade(C.fin, [s * 0.2, 0.6, 0.06], [s * 0.45, 0.5, -0.05], 0.13, { shape: 'petal', b: 'fin' + L(s), n: [0, 1, 0.5], c2: C.fin2, rim: C.rim, th: 0.012, curl: -0.1, emit2: 0.15 }), blade(C.fin, [s * 0.02, 0.63, -0.25], [s * 0.17, 0.86, -0.56], 0.13, { shape: 'petal', b: 'tail', n: [1, 0, 0], c2: C.fin2, rim: C.rim, th: 0.012, emit2: 0.2 }), blade(C.fin, [s * 0.02, 0.62, -0.25], [s * 0.13, 0.4, -0.52], 0.11, { shape: 'petal', b: 'tail', n: [1, 0, 0], c2: C.fin2, rim: C.rim, th: 0.012, emit2: 0.2 })]),
        range(5, (i, t) => blade(C.fin, [0, 0.83 - t * 0.02, 0.14 - t * 0.2], [0, 1.02 + Math.sin(t * 3) * 0.05 - t * 0.05, 0.1 - t * 0.34], 0.055, { shape: 'petal', b: 'tuft', n: [1, 0, 0], c2: C.fin2, th: 0.012, emit2: 0.25, seg: 8 })), blade(C.fin, [0, 0.42, -0.08], [0, 0.29, -0.23], 0.06, { shape: 'petal', b: 'body', n: [1, 0, 0], c2: C.fin2, th: 0.012 }),
        [[0.27, 0.92, 0.32, 0.035], [0.34, 1.02, 0.28, 0.022], [0.3, 1.1, 0.31, 0.014]].map(([x, y, z, r]) => orb(C.pearl, [x, y, z], r, { b: 'bub', m: 'irid', emit: 0.3, sides: 10 })),
      ],
      decals: [eyes('body', [0, 0.68, 0.12], 0.95, 0.03, 0.075, { style: 'jewel', iris: '#e2802a', iris2: '#ffe59a', wide: 0.94 }), cheeks('body', [0, 0.65, 0.12], 1.0, -0.3, [0.036, 0.024, 0.01], C.cheek), { kind: 'spot', b: 'body', at: [0, 0.655, 0.12], dir: [0, 0.0, 1], r: [0.024, 0.027, 0.012], c: '#8a3a2a' }],
    }),
  },
  solamola: {
    element: 'light', stage: 2, plan: 'float', hover: 0.9, speed: 1.3, habitat: ['meadow', 'sand', 'meadow'], awake: 'day', evo: { by: 'grow' },
    colors: { skin: '#ffe6ae', skin2: '#ffab4e', rim: '#e8603a', rim2: '#a8345a', cream: '#fffaea', sun: '#fff6cc', sun2: '#ffc23a', fin: '#ffcf6a', fin2: '#ff7a4a', deep: '#7a2a4a', gold: '#f2b23a', pearl: '#e4f7ff', fish: '#fff0c8', spot: '#fff3cf' },
    build: (C) => {
      const CY = 1.95, R = rnd(3);
      // the body is a disc, thick in the middle: at angle a (0 up, + to the front), radius r, on side s
      const S = (s, a, r, h = 0) => { const k = Math.min(1, r / 1.06), z = Math.sin(a) * r, y = CY + Math.cos(a) * r; return [s * (0.42 * Math.sqrt(Math.max(0, 1 - k * k)) + h), y, z]; };
      const ray = (n, a0, a1, r0, r1, w, b, c, c2, o = {}) => range(n, (i, t) => { const a = a0 + (a1 - a0) * t, l = typeof r1 === 'function' ? r1(t) : r1; return blade(c, [0, CY + Math.cos(a) * r0, Math.sin(a) * r0], [0, CY + Math.cos(a) * l, Math.sin(a) * l], w, { shape: 'petal', n: [1, 0, 0], b, c2, th: 0.03, seg: 7, ...o }); });
      return {
        step: 0.036, mat: 'skin',
        bones: { body: { p: [0, CY, 0] }, sailT: { p: [0, CY + 0.85, -0.42], parent: 'body', mo: ['z', 0.2, 1.4] }, sailB: { p: [0, CY - 0.85, -0.42], parent: 'body', mo: ['z', -0.2, 1.4] }, clav: { p: [0, CY, -0.95], parent: 'body', mo: ['y', 0.14, 1.4, -0.8] }, finL: { p: [-0.32, CY - 0.1, 0.3], parent: 'body', mo: ['y', 0.35, 2.4] }, finR: { p: [0.32, CY - 0.1, 0.3], parent: 'body', mo: ['y', -0.35, 2.4] }, orbit: { p: [0, CY, 0], parent: 'body', mo: ['spinY', 0.35, 1] } },
        prims: [
          // on dull days it rises instead. It is flat because it was pressed between the sea and the sky, and it doesn't mind: there is a great deal of side to bask on
          ell(C.skin, 0, CY, 0.02, 0.42, 1.03, 1.0, { b: 'body', c2: C.skin2, gd: [0, 0.2, -1], gr: [0.45, 1] }), ell(C.skin, 0, CY - 0.05, 0.93, 0.15, 0.2, 0.2, { b: 'body', k: 0.12 }),
          // painted from the inside out: a sun, a ring of small rays, a dark rim
          both((s) => [web(C.sun, range(29, (i, t) => { const a = t * Math.PI * 2; return [0.02, 0.2, 0.4].map((r) => { const p = S(s, 0, 0); const y = Math.cos(a) * r, z = -0.12 + Math.sin(a) * r, k = Math.min(1, Math.hypot(y, z) / 1.03); return [s * (0.42 * Math.sqrt(1 - k * k) + 0.02 + (0.4 - r) * 0.06), CY + y, z]; }); }), { b: 'body', sag: 0, th: 0.02, m: 'gloss', c2: C.sun2, emit: 0.75, emit2: 0.45, seg: 6, sub: 1 }),
            ringOf(20, (a, i) => { const P = (r) => { const y = Math.cos(a) * r, z = -0.12 + Math.sin(a) * r, k = Math.min(1, Math.hypot(y, z) / 1.03); return [s * (0.42 * Math.sqrt(1 - k * k) + 0.018), CY + y, z]; }; return blade(i % 2 ? C.gold : C.rim, P(0.44), P(i % 2 ? 0.72 : 0.62), i % 2 ? 0.06 : 0.04, { shape: 'flame', n: [s, 0, 0], b: 'body', m: 'gloss', c2: i % 2 ? C.fin2 : C.gold, emit: 0.2, th: 0.014, seg: 6 }); }),
            range(17, (i) => { const a = i * 2.4, r = 0.8 + (i % 3) * 0.055; return orb(C.spot, S(s, a, r, 0.0), [0.016, 0.03 + (i % 4) * 0.008, 0.03 + (i % 4) * 0.008], { b: 'body', emit: 0.45, sides: 8 }); })]),
          tube(C.rim2, range(41, (i, t) => { const a = t * Math.PI * 2; return [0, CY + Math.cos(a) * 1.03, 0.02 + Math.sin(a) * 1.0]; }), 0.05, { b: 'body', m: 'gloss', c2: C.rim2, sides: 7, seg: 64, cap: 0 }),
          // two sails, one up, one down, feathered like the rays on an old map
          [['sailT', -1.02, -0.18, 1], ['sailB', Math.PI + 1.02, Math.PI + 0.18, -1]].map(([b, a0, a1]) => [ray(6, a0, a1, 0.88, (t) => 1.32 + 0.72 * Math.sin(0.35 + t * 1.75), 0.23, b, C.fin, C.fin2, { rim: C.rim, emit2: 0.12 }), ray(6, a0, a1, 0.9, (t) => 1.16 + 0.42 * Math.sin(0.35 + t * 1.75), 0.1, b, C.cream, C.gold, { th: 0.045, emit: 0.2 })]),
          // the frill at the back, which is all the tail it kept, and short rays right round
          ray(9, -1.13, -Math.PI + 1.13, 0.92, (t) => 1.24 + 0.1 * Math.sin(t * 3.14), 0.15, 'clav', C.fin2, C.rim2, { rim: C.gold }), range(17, (i, t) => { const a = -0.02 + t * 3.18; if (Math.abs(a - 1.6) < 0.35) return null; return blade(C.fin, [0, CY + Math.cos(a) * 1.0, Math.sin(a) * 0.98], [0, CY + Math.cos(a) * (i % 2 ? 1.2 : 1.3), Math.sin(a) * (i % 2 ? 1.17 : 1.27)], 0.085, { shape: 'leaf', n: [1, 0, 0], b: 'body', m: 'gloss', c2: C.rim, th: 0.025, seg: 7 }); }),
          both((s) => [range(4, (i, t) => blade(C.fin, [s * 0.38, CY - 0.06 - t * 0.12, 0.36], [s * 0.8, CY + 0.12 - t * 0.42, 0.02 - t * 0.04], 0.12, { shape: 'petal', n: [s, 0, 1], b: 'fin' + L(s), c2: C.fin2, rim: C.gold, th: 0.016, seg: 8 })), tube(C.rim2, [S(s, 1.42, 0.62, 0.012), S(s, 1.55, 0.58, 0.02), S(s, 1.7, 0.6, 0.015), S(s, 1.82, 0.66, 0.008)], [0.005, 0.022, 0.018, 0.004], { b: 'body', sides: 5, seg: 12 })]),
          // lips, forever a little surprised
          halo(C.rim, [0, CY - 0.06, 1.12], 0.075, 0.034, 'body', { f: [0, 0, 1], emit: 0, m: 'gloss', c2: C.rim, seg: 18, sides: 8, sy: 1.1 }), orb(C.deep, [0, CY - 0.06, 1.1], [0.06, 0.066, 0.025], { b: 'body', sides: 10 }),
          // three glimnows that haven't noticed they have grown a planet
          range(3, (i) => { const a = i * 2.1 + 0.4, r = 1.35 - i * 0.1, y = CY + [0.85, 0.5, -0.8][i], c = [Math.sin(a) * r, y, Math.cos(a) * r], T = [Math.cos(a), 0, -Math.sin(a)]; return [orb(C.fish, c, [0.1, 0.075, 0.075], { b: 'orbit', rot: [0, a, 0], c2: C.fin2, sides: 12, emit: 0.35, m: 'gloss' }), [0.075, -0.06].map((q) => blade(C.fin, add(c, T, -0.08), add(add(c, T, -0.2), [0, q, 0]), 0.045, { shape: 'petal', b: 'orbit', n: [Math.sin(a), 0, Math.cos(a)], c2: C.fin2, seg: 6, th: 0.01 })), both((s) => orb(C.deep, add(add(c, T, 0.06), [Math.sin(a) * 0.055 * s, 0.018, Math.cos(a) * 0.055 * s]), 0.016, { b: 'orbit', m: 'gloss', sides: 7 }))]; }),
        ],
        decals: [eyes('body', [0, CY + 0.13, 0.64], 1, 0.0, 0.125, { style: 'jewel', iris: '#c8502a', iris2: '#ffd98a', wide: 1.0, lid: 0.24, lidC: '#f7dfae', sx: 1 }).map((e) => ({ ...e, dir: [e.side, 0, 0.18] }))],
      };
    },
  },
};
