/* Project Wonder — creatures/forms/crystal.js : the creatures of crystal */
import { ell, cap, tor, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, wMouth, mouthLine, chain, add, lerp3, range, ringOf, mir, rnd, unit, cross, quadRig, bipedRig, legs4, paw, leg, talon, ruff, tufts, halo, starGem, crystals, rope, trunk, beastLeg } from '../parts.js';

// a smooth curve through points: at(t), 0..1
const spline = (P) => (t) => { const x = Math.min(0.99999, Math.max(0, t)) * (P.length - 1), i = Math.floor(x), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
// a feather of cut stone from a to b, w wide; its flat side faces n
const plume = (c, a, b, w, n, o = {}) => gem(c, a, b, w * 0.2, { sides: 4, sx: 5, up: n, tip: 0.55, m: 'crystal', rough: 0.02, ...o });
// rows of stone feathers laid over a serpent. at = spline, r(t) = radius; every row covers the angles -am..am from the top
const sheath = (cols, at, r, o) => { const { n = 24, k = 7, am = 2.1, len = 1.5, w = 0.5, t0 = 0, t1 = 1, lift = 0.25, bones, up = [0, 1, 0], ...rest } = o; return range(n, (i, q) => { const t = t0 + (t1 - t0) * q, p = at(t), T = unit(add(at(Math.min(1, t + 0.01)), at(Math.max(0, t - 0.01)), -1)); let U = typeof up === 'function' ? up(t) : up; const d = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U = unit(add(U, T, -d)); const X = cross(U, T), R = r(t);
  return range(k, (j, v) => { const a = (-am + 2 * am * v) * (i % 2 ? 1 : 0.86), e = [0, 1, 2].map((m) => U[m] * Math.cos(a) + X[m] * Math.sin(a)), s = add(p, e, R * 0.86); return plume(cols[(i + j * 2) % cols.length], s, add(add(s, T, R * len), e, R * lift), R * w, e, { b: bones[Math.min(bones.length - 1, Math.floor(t * bones.length))], ...rest }); }); }); };
// the same shapes, k times as large round the point o, then moved by t
const xf = (list, k, o, t = [0, 0, 0]) => { const P = (p) => p && [0, 1, 2].map((i) => o[i] + (p[i] - o[i]) * k + t[i]), S = (r) => (typeof r === 'function' ? (x) => r(x) * k : Array.isArray(r) ? r.map((v) => v * k) : r === undefined ? r : r * k);
  return [list].flat(9).filter(Boolean).map((q) => { const n = { ...q }; for (const f of ['p', 'pa', 'pb', 'a', 'bb', 'at', 'o']) if (Array.isArray(n[f])) n[f] = P(n[f]); for (const f of ['r', 'r1', 'r2', 'R', 'rt', 'h', 'rr', 'k', 'soft', 'rough', 'w', 'th', 'ribR', 'size', 't', 'u', 'v', 'lift']) if (n[f] !== undefined && !(f === 't' && n.t < 5 && !n.kind) && !(f === 'w' && q.piece === undefined && !q.kind)) n[f] = S(n[f]);
    if (q.kind && n.pts) n.pts = n.pts.map((a) => S(a)); else if (n.pts) n.pts = n.pts.map(P); if (n.ribs) n.ribs = n.ribs.map((r) => r.map(P)); if (n.prof) n.prof = n.prof.map(([r, h]) => [r * k, h]); if (q.freq) n.freq = q.freq / k; return n; }); };

export const FORMS = {
  quartzling: {
    element: 'crystal', stage: 1, plan: 'hop', speed: 1.7, habitat: ['rock', 'path', 'scorch'], awake: 'any', next: 'quartzal',
    colors: { down: '#d9f3dc', down2: '#8fd3b4', rock: '#6d6276', rock2: '#453c52', agate: '#f3e6ff', ame: '#9a5fe0', ame2: '#e3b8ff', rose: '#ff9fc4', rose2: '#ffe0ec', gold: '#ffc552', beak: '#ffb347' },
    build: (C) => {
      const R = rnd(6), T = [[0.05, 0.34, 0.0], [0.2, 0.42, 0.06], [0.31, 0.37, 0.13], [0.36, 0.24, 0.2], [0.37, 0.12, 0.27], [0.33, 0.07, 0.36]];
      return {
        bones: { body: { p: [0, 0.2, 0] }, head: { p: [0, 0.52, 0.03], parent: 'body' }, armL: { p: [-0.15, 0.48, 0], parent: 'head' }, armR: { p: [0.15, 0.48, 0], parent: 'head' }, tuft: { p: [0, 0.83, 0], parent: 'head' }, tail: { p: T[2], parent: 'body' }, tail2: { p: T[4], parent: 'tail', mo: ['y', 0.16, 2.6] } },
        mat: 'fur',
        prims: [
          // half chick, half snake, hatched from a geode. It has not found a good reason to leave: the inside is so much prettier than the outside
          lathe(C.rock2, [0, 0, 0], [0, 0.36, 0], [[0.001, 0], [0.17, 0.01], [0.27, 0.26], [0.31, 0.62], [0.305, 0.9], [0.285, 1.0], [0.265, 1.0]], { b: 'body', m: 'stone', c2: C.rock, sides: 26, lobes: 7, lobeD: 0.07 }), range(9, (i) => { const a = i * 2.4, y = 0.09 + (i % 4) * 0.055, r = 0.2 + y * 0.3; return orb(i % 2 ? C.rock : C.rock2, [Math.sin(a) * r, y, Math.cos(a) * r], [0.05 + R() * 0.03, 0.04, 0.05 + R() * 0.03], { b: 'body', m: 'stone', sides: 7 }); }),
          // the broken edge: bands of agate, then the amethyst
          [[C.agate, 0.272, 0.014], [C.ame2, 0.252, 0.014], [C.rose, 0.233, 0.013]].map(([c, r, w]) => halo(c, [0, 0.357, 0], r, w, 'body', { f: [0, 1, 0], emit: 0.1, m: 'gloss', seg: 26 })), orb(C.ame, [0, 0.3, 0], [0.235, 0.07, 0.235], { b: 'body', m: 'crystal' }),
          ringOf(15, (a, i) => { const r = 0.225, p = [Math.sin(a) * r, 0.33, Math.cos(a) * r], l = (0.11 + 0.07 * R()) * (Math.cos(a) > 0.5 ? 0.7 : 1); if (a > 0.55 && a < 1.5) return null; return gem(i % 3 ? C.ame : C.ame2, p, add(p, [Math.sin(a) * l * 0.4, l, Math.cos(a) * l * 0.4]), 0.034 + R() * 0.014, { b: 'body', m: 'crystal', c2: C.ame2, emit2: 0.25, turn: R() }); }),
          // the chick end
          cap(C.down, [0, 0.3, 0], [0, 0.48, 0.03], 0.135, 0.13, { b: 'body', k: 0.06, c2: C.down }), ell(C.down, 0, 0.65, 0.045, 0.205, 0.19, 0.185, { b: 'head', k: 0.06 }), both((s) => ell(C.down, s * 0.11, 0.6, 0.1, 0.1, 0.09, 0.09, { b: 'head', k: 0.05 })), ell(C.down2, 0, 0.76, -0.08, 0.19, 0.14, 0.17, { paint: 1, soft: 0.05, rough: 0.03 }), ell(C.rose2, 0, 0.42, 0.15, 0.09, 0.12, 0.05, { paint: 1, soft: 0.04 }),
          ruff([C.down, C.down2], [0, 0.49, 0.03], [0, 1, 0.1], { n: 15, r0: 0.1, len: 0.13, w: 0.045, lay: 0.55, b: 'head', m: 'fur' }),
          gem(C.beak, [0, 0.625, 0.21], [0, 0.605, 0.305], 0.036, { sides: 6, tip: 0.1, sx: 1.25, b: 'head', m: 'gloss' }),
          // first feathers, already stone
          range(5, (i, t) => { const a = -0.8 + t * 1.6; return plume([C.rose, C.ame2, C.gold, C.ame2, C.rose][i], [Math.sin(a) * 0.04, 0.82, 0.02], [Math.sin(a) * 0.2, 0.86 + Math.cos(a) * 0.17, -0.03], 0.036, [0, 0.1, 1], { b: 'tuft', c2: C.rose2, emit2: 0.3 }); }),
          both((s) => range(3, (i) => plume([C.rose, C.ame2, C.down2][i], [s * 0.13, 0.5 - i * 0.02, 0.02], [s * (0.31 - i * 0.04), 0.5 - i * 0.08, -0.05 - i * 0.02], 0.04 - i * 0.004, [s * 0.3, 1, 0.5], { b: 'arm' + L(s), c2: C.rose2, emit2: 0.2 }))),
          // the snake end, hanging over the edge, with a rattle of quartz
          tube(C.down2, T, [0.07, 0.066, 0.056, 0.045, 0.034, 0.022], { b: ['body', 'body', 'tail', 'tail2', 'tail2'], m: 'scale', c2: C.down, seg: 26, sides: 10 }), range(3, (i) => gem([C.rose, C.gold, C.ame2][i], [0.325 - i * 0.012, 0.075 + i * 0.012, 0.37 + i * 0.045], [0.31 - i * 0.012, 0.09 + i * 0.012, 0.435 + i * 0.045], 0.036 - i * 0.007, { cut: 'double', sides: 6, b: 'tail2', m: 'crystal', emit: 0.2 })),
        ],
        decals: [eyes('head', [0, 0.665, 0.06], 0.6, 0.02, 0.062, { style: 'jewel', iris: '#c03a86', iris2: '#ffc4e2', wide: 0.88 }), cheeks('head', [0, 0.61, 0.09], 0.85, -0.1, [0.036, 0.022, 0.01], '#ffb0c8')],
      };
    },
  },

  quartzal: {
    element: 'crystal', stage: 2, plan: 'serpent', hover: 0.4, speed: 2.8, habitat: ['rock', 'forest', 'scorch'], awake: 'any', next: 'quartzalcoatl', evo: { by: 'grow' },
    colors: { jade: '#4fbf95', jade2: '#1f7a6c', down: '#d9f3dc', rose: '#ff8fbb', rose2: '#ffe0ec', ame: '#9a5fe0', ame2: '#dcb0ff', gold: '#ffc552', beak: '#ffb347', beak2: '#a85a2a' },
    build: (C) => {
      const P = [[0, 1.42, 0.62], [0, 1.3, 0.42], [0, 1.02, 0.34], [0, 0.8, 0.12], [0, 0.72, -0.26], [0, 0.82, -0.68], [0, 0.84, -1.12], [0, 0.66, -1.52], [0, 0.62, -1.9]], at = spline(P), rad = (t) => 0.135 + 0.085 * Math.sin(Math.min(1, t * 1.9) * Math.PI) - 0.105 * Math.pow(t, 1.8);
      const bones = { body: { p: P[3] }, neck: { p: P[2], parent: 'body' }, head: { p: P[0], parent: 'neck' }, crest: { p: [0, 1.58, 0.6], parent: 'head', mo: ['x', 0.06, 1.5] } }; range(4, (i) => { bones['seg' + (i + 1)] = { p: P[4 + i], parent: i ? 'seg' + i : 'body' }; });
      both((s) => { bones['wing' + L(s)] = { p: [s * 0.12, 1.0, 0.26], parent: 'body', mo: ['z', s * 0.12, 2.6] }; });
      return {
        bones, mat: 'scale',
        prims: [
          // it left the geode and took the inside with it: every feather is a thin slice of stone, and it rings a little when it turns
          tube(C.jade, P, (t) => rad(t), { b: ['head', 'neck', 'neck', 'body', 'seg1', 'seg2', 'seg3', 'seg4', 'seg4'], m: 'scale', seg: 48, sides: 12, c2: C.jade2 }), ell(C.jade, 0, 1.0, 0.33, 0.1, 0.1, 0.1, { b: 'body' }),
          // belly bands of rose quartz
          range(20, (i, q) => { const t = 0.12 + q * 0.8, p = at(t), T = unit(add(at(t + 0.01), at(t - 0.01), -1)), D = unit(cross(T, [1, 0, 0])), n = D[1] < 0 || D[2] > 0.5 ? D : D.map((v) => -v), r = rad(t), s = add(p, n, r * 0.92); return gem(C.rose, add(s, T, -r * 0.35), add(add(s, T, r * 0.7), n, r * 0.1), r * 0.24, { sides: 6, sx: 2.9, up: n, tip: 0.7, m: 'crystal', c2: C.rose2, b: ['neck', 'neck', 'body', 'body', 'seg1', 'seg2', 'seg3', 'seg4'][Math.min(7, Math.floor(t * 8))] }); }),
          sheath([C.jade, C.jade2, C.jade, C.down], at, rad, { n: 25, k: 5, am: 1.5, len: 1.35, w: 0.42, t0: 0.09, t1: 0.94, lift: 0.3, c2: C.down, up: (t) => (t < 0.36 ? [0, 0.35, -1] : [0, 1, 0]), bones: ['neck', 'neck', 'body', 'body', 'seg1', 'seg2', 'seg3', 'seg4'] }),
          // head: still round behind, now with a hunter's beak
          ell(C.jade, 0, 1.5, 0.66, 0.155, 0.14, 0.18, { b: 'head', k: 0.06, m: 'fur', c2: C.jade2 }), both((s) => ell(C.down, s * 0.085, 1.46, 0.75, 0.075, 0.07, 0.085, { b: 'head', k: 0.04, m: 'fur' })), cap(C.jade2, [0, 1.6, 0.76], [0, 1.6, 0.55], 0.055, 0.09, { paint: 1, soft: 0.03 }),
          tube(C.beak, [[0, 1.485, 0.8], [0, 1.475, 0.92], [0, 1.425, 1.0], [0, 1.35, 1.015]], [0.066, 0.052, 0.03, 0.002], { b: 'head', m: 'gloss', c2: C.beak2 }), tube(C.beak, [[0, 1.43, 0.8], [0, 1.4, 0.91]], [0.045, 0.006], { b: 'head', m: 'gloss' }), gem(C.rose, [0, 1.58, 0.78], [0, 1.615, 0.82], 0.03, { cut: 'brill', sides: 6, b: 'head', m: 'crystal', emit: 0.35 }),
          range(7, (i, t) => { const a = -1.05 + t * 2.1; return plume([C.ame, C.rose, C.jade, C.gold, C.jade, C.rose, C.ame][i], [Math.sin(a) * 0.07, 1.58, 0.58], [Math.sin(a) * 0.36, 1.6 + Math.cos(a) * 0.4, 0.36 - Math.cos(a) * 0.06], 0.052, [0, 0.3, 1], { b: 'crest', c2: C.rose2, emit2: 0.3 }); }),
          both((s) => range(3, (i) => plume([C.jade2, C.rose, C.ame2][i], [s * 0.12, 1.45 - i * 0.02, 0.62], [s * (0.3 - i * 0.03), 1.38 - i * 0.1, 0.42 - i * 0.03], 0.045, [s * 0.6, 0.3, 0.7], { b: 'head', c2: C.rose2 }))),
          // one pair of wings
          both((s) => { const b = 'wing' + L(s), A = (t) => spline([[0.1, 1.02, 0.28], [0.36, 1.2, 0.2], [0.62, 1.46, 0.12], [0.86, 1.78, 0.02]])(t); return [tube(C.jade2, range(4, (i, t) => mir(s, A(t))), [0.055, 0.05, 0.036, 0.01], { b, m: 'scale' }),
            range(10, (i, t) => { const a = A(0.1 + t * 0.88), k = Math.pow(t, 1.3); return plume([C.rose, C.ame, C.jade][i % 3], mir(s, a), mir(s, [a[0] + 0.12 + k * 0.42, a[1] - 0.5 + k * 0.78, a[2] - 0.18 - k * 0.12]), 0.07, [s * 0.1, 0.35, 1], { b, c2: C.rose2, emit2: 0.3 }); }), range(8, (i, t) => { const a = A(0.06 + t * 0.86), k = t * t; return plume([C.down, C.jade][i % 2], add(mir(s, a), [0, 0.01, 0.03]), mir(s, [a[0] + 0.05 + k * 0.2, a[1] - 0.25 + k * 0.33, a[2] + 0.0]), 0.06, [s * 0.1, 0.35, 1], { b, c2: C.jade }); })]; }),
          // tail fan
          range(5, (i, t) => { const a = -0.7 + t * 1.4; return plume([C.ame, C.rose, C.gold, C.rose, C.ame][i], [Math.sin(a) * 0.02, 0.62, -1.84], [Math.sin(a) * 0.32, 0.64 + Math.abs(a) * 0.05, -1.92 - Math.cos(a) * 0.42], 0.055, [0, 1, 0.1], { b: 'seg4', c2: C.rose2, emit2: 0.3 }); }),
        ],
        decals: [eyes('head', [0, 1.51, 0.69], 0.85, 0.1, 0.046, { style: 'jewel', iris: '#c03a86', iris2: '#ffc4e2', wide: 1.0, slant: 0.2, lid: 0.18, tilt: 0.3, lidC: C.jade2 })],
      };
    },
  },

  quartzalcoatl: {
    element: 'crystal', stage: 3, plan: 'serpent', hover: 0.3, speed: 3.2, habitat: ['rock', 'scorch', 'path'], awake: 'any', evo: { by: 'grow' },
    colors: { jade: '#2f9f80', jade2: '#0f4a4c', jade3: '#9ff0cd', rose: '#f2689f', rose2: '#ffd8e8', ame: '#7a3fc8', ame2: '#d8a8ff', gold: '#e8a838', gold2: '#7a4a1c', beak: '#c98a3a', beak2: '#3a2430', glow: '#ff9fd0', dark: '#0c2a30' },
    build: (C) => {
      const R = rnd(4), P = [[0, 2.36, 0.86], [0, 2.3, 0.5], [0, 1.94, 0.26], [0, 1.42, 0.24], [0.02, 0.86, 0.2], [0.24, 0.46, -0.12], [0.62, 0.36, -0.5], [0.5, 0.36, -1.02], [-0.06, 0.38, -1.22], [-0.6, 0.4, -1.0], [-0.86, 0.46, -0.44], [-0.94, 0.62, 0.12], [-1.02, 0.96, 0.52]], at = spline(P);
      const rad = (t) => (t < 0.32 ? 0.2 + 0.14 * Math.sin((t / 0.32) * Math.PI * 0.62) : 0.33 - 0.29 * Math.pow((t - 0.32) / 0.68, 1.35)), BN = ['neck', 'neck', 'chest', 'body', 'body', 'seg1', 'seg2', 'seg2', 'seg3', 'seg4', 'seg5', 'seg5'];
      const bones = { body: { p: [0, 0.9, 0.2] }, chest: { p: [0, 1.4, 0.24], parent: 'body', mo: ['x', 0.03, 1.2] }, neck: { p: [0, 1.94, 0.26], parent: 'chest', mo: ['x', 0.04, 1.2, 0.8] }, head: { p: [0, 2.34, 0.6], parent: 'neck' }, jaw: { p: [0, 2.24, 0.88], parent: 'head', mo: ['x', 0.06, 1.1] }, crest: { p: [0, 2.55, 0.66], parent: 'head', mo: ['x', 0.05, 1.3] } };
      [5, 7, 8, 9, 10].forEach((j, i) => { bones['seg' + (i + 1)] = { p: P[j], parent: i ? 'seg' + i : 'body' }; });
      both((s) => { bones['wing' + L(s)] = { p: [s * 0.24, 1.66, 0.16], parent: 'chest', mo: ['z', s * 0.09, 1.6] }; bones['wing' + L(s) + '2'] = { p: [s * 0.96, 2.22, -0.08], parent: 'wing' + L(s), mo: ['z', s * 0.08, 1.6, -0.7] }; });
      return {
        bones, mat: 'scale',
        prims: [
          // a mountain spring frozen into a god: coils of jade and rose quartz, and wings that open like two fans of knives. When it means it, it closes them
          tube(C.jade2, P, rad, { b: BN, m: 'scale', seg: 66, sides: 14, c2: C.jade }), ell(C.jade2, 0, 1.5, 0.2, 0.36, 0.42, 0.3, { b: 'chest', k: 0.1 }), both((s) => ell(C.jade, s * 0.24, 1.62, 0.16, 0.2, 0.26, 0.22, { b: 'chest', k: 0.12 })),
          // broad belly shields of rose quartz
          range(13, (i, q) => { const t = 0.1 + q * 0.27, p = at(t), T = unit(add(at(t + 0.008), at(t - 0.008), -1)), D = unit(add([0, 0.15, 1], T, -T[2])), r = rad(t), s = add(p, D, r * 0.8); return gem(C.rose, add(s, T, -r * 0.3), add(add(s, T, r * 0.5), D, r * 0.24), r * 0.24, { sides: 6, sx: 3.1, up: D, tip: 0.75, m: 'crystal', c2: C.rose2, b: BN[Math.floor(t * 12)] }); }),
          sheath([C.jade, C.jade2, C.jade, C.jade3], at, rad, { n: 33, k: 7, am: 1.85, len: 1.1, w: 0.36, t0: 0.09, t1: 0.95, lift: 0.26, c2: C.jade3, up: (t) => (t < 0.3 ? [0, 0.25, -1] : t < 0.4 ? [0, (t - 0.3) * 10, -1] : [0, 1, 0]), bones: BN }),
          // a ridge of amethyst down the whole back; some of the teeth have broken in old fights
          range(20, (i, q) => { const t = 0.16 + q * 0.7, p = at(t), T = unit(add(at(t + 0.008), at(t - 0.008), -1)); let U = t < 0.3 ? [0, 0.25, -1] : t < 0.4 ? [0, (t - 0.3) * 10, -1] : [0, 1, 0]; U = unit(add(U, T, -(U[0] * T[0] + U[1] * T[1] + U[2] * T[2]))); const r = rad(t), l = r * (i % 6 === 3 ? 0.5 : 0.95 + R() * 0.3); return gem(C.ame, add(p, U, r * 0.7), add(add(p, U, r * 0.8 + l), T, l * 0.7), r * 0.2, { sides: 6, sx: 1.4, up: cross(U, T), tip: i % 6 === 3 ? 0.12 : 0.5, m: 'crystal', c2: C.ame2, emit2: 0.35, b: BN[Math.min(11, Math.floor(t * 12))] }); }),
          xf([// skull: a bird of prey the size of a cart, with a brow of stone
          ell(C.jade2, 0, 2.39, 0.72, 0.23, 0.19, 0.27, { b: 'head', k: 0.08 }), cap(C.jade2, [0, 2.36, 0.5], [0, 2.4, 0.7], 0.22, 0.2, { b: 'head', k: 0.1 }), both((s) => [ell(C.jade2, s * 0.15, 2.28, 0.74, 0.1, 0.11, 0.17, { b: 'head', k: 0.06 }), gem(C.jade2, [s * 0.09, 2.49, 1.0], [s * 0.3, 2.64, 0.54], 0.045, { sides: 5, sx: 1.9, up: [s * 0.4, 1, 0.2], tip: 0.3, b: 'head', m: 'stone', c2: C.jade }), gem(C.jade2, [s * 0.18, 2.26, 0.86], [s * 0.33, 2.2, 0.5], 0.05, { sides: 5, sx: 1.6, up: [s, 0, 0], tip: 0.5, b: 'head', m: 'stone', c2: C.jade })]),
          tube(C.beak, [[0, 2.42, 0.84], [0, 2.44, 1.06], [0, 2.38, 1.28], [0, 2.22, 1.39], [0, 2.07, 1.37]], [0.15, 0.135, 0.095, 0.05, 0.003], { b: 'head', m: 'horn', c2: C.beak2, g: [0.35, 1], seg: 18, sides: 12, up: [1, 0, 0] }), gem(C.beak2, [0, 2.55, 0.88], [0, 2.53, 1.16], 0.05, { sides: 5, tip: 0.5, b: 'head', m: 'gloss' }), both((s) => tube(C.beak2, [[s * 0.12, 2.35, 0.9], [s * 0.115, 2.33, 1.08], [s * 0.07, 2.27, 1.24]], [0.02, 0.022, 0.004], { b: 'head', m: 'gloss', sides: 6 })),
          tube(C.beak, [[0, 2.24, 0.76], [0, 2.18, 0.98], [0, 2.18, 1.17]], [0.13, 0.085, 0.006], { b: 'jaw', m: 'horn', c2: C.beak2, sides: 10, up: [1, 0, 0] }), ell(C.rose, 0, 2.27, 0.92, 0.07, 0.03, 0.14, { b: 'jaw' }),
          gem(C.glow, [0, 2.565, 0.76], [0, 2.63, 0.8], 0.07, { cut: 'brill', sides: 8, b: 'head', m: 'crystal', emit: 0.7 }),
          // the crown
          range(3, (k) => { const n = [9, 11, 9][k]; return range(n, (i, t) => { const a = (-1.35 + t * 2.7) * (1 - k * 0.06), l = [0.42, 0.74, 0.98][k] * (0.72 + 0.28 * Math.cos(a)) * (k === 2 && i === 6 ? 0.55 : 1), z = 0.7 - k * 0.1; return plume([[C.gold, C.rose, C.gold], [C.rose, C.ame, C.jade], [C.ame, C.jade, C.rose]][k][i % 3], [Math.sin(a) * 0.17, 2.42 + Math.cos(a) * 0.12, z], [Math.sin(a) * (0.17 + l), 2.42 + Math.cos(a) * (0.12 + l), z - l * (0.62 + k * 0.1)], 0.075 + k * 0.012, [0, 0.5, 1], { b: 'crest', c2: C.rose2, emit2: 0.35 }); }); })], 1.34, [0, 2.28, 0.42]),
          // the collar, gold set with stones
          ringOf(18, (a, i) => { const f = Math.cos(a), p = [Math.sin(a) * 0.3, 1.96 - f * 0.06, 0.3 + f * 0.29], l = 0.26 + 0.14 * Math.max(0, f); return [plume(i % 2 ? C.gold : C.rose, p, [p[0] * 1.45, p[1] - l, p[2] + f * 0.13], 0.075, [Math.sin(a), 0.4, f], { b: 'neck', c2: i % 2 ? C.gold2 : C.rose2 }), orb(i % 3 ? C.gold : C.glow, add(p, [Math.sin(a) * 0.03, 0.015, f * 0.03]), 0.034, { b: 'neck', m: i % 3 ? 'gloss' : 'crystal', emit: i % 3 ? 0 : 0.5, sides: 8 })]; }),
          xf([// wings: an arm with muscle on it, then the blades, each as long as a sword. The right wing has lost one and chipped another
          both((s) => { const b = 'wing' + L(s), b2 = b + '2', A = spline([[0.2, 1.66, 0.14], [0.62, 1.86, 0.02], [1.12, 2.32, -0.12], [1.36, 2.78, -0.2], [1.42, 3.05, -0.24]]), K = (t) => Math.pow(t, 1.25); return [tube(C.jade2, range(9, (i, t) => mir(s, A(t))), [0.19, 0.17, 0.12, 0.13, 0.09, 0.07, 0.05, 0.02], { b: [b, b, b, b, b2, b2, b2, b2], m: 'scale', c2: C.jade, sides: 10 }), ell(C.jade2, s * 0.42, 1.75, 0.08, 0.24, 0.16, 0.16, { b, k: 0.05, c2: C.jade }),
            range(15, (i, t) => { if (s > 0 && i === 9) return null; const q = 0.1 + t * 0.9, a = A(q), ang = -1.75 + K(t) * 2.75, chip = s > 0 && i === 12, l = (0.72 + 0.62 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (chip ? 0.62 : 1); return plume([C.jade, C.ame, C.jade, C.rose][i % 4], mir(s, a), mir(s, add(a, [Math.cos(ang) * l, Math.sin(ang) * l, -0.14 - 0.16 * t])), 0.115, [s * 0.15, 0.2, 1], { b: q < 0.5 ? b : b2, c2: C.rose2, emit2: 0.32, tip: chip ? 0.08 : 0.4 }); }),
            range(12, (i, t) => { const q = 0.08 + t * 0.86, a = A(q), ang = -1.7 + K(t) * 2.6, l = 0.42 + 0.12 * Math.sin(t * 3); return plume([C.jade3, C.jade][i % 2], add(mir(s, a), [0, 0, 0.07]), mir(s, add(a, [Math.cos(ang) * l, Math.sin(ang) * l, 0])), 0.1, [s * 0.15, 0.2, 1], { b: q < 0.5 ? b : b2, c2: C.jade2 }); }),
            range(7, (i, t) => { const q = 0.1 + t * 0.75, a = mir(s, A(q)); return gem(C.gold, add(a, [0, 0.02, 0.1]), add(a, [s * 0.06, 0.09, 0.16]), 0.07 - t * 0.025, { sides: 6, tip: 0.5, b: q < 0.5 ? b : b2, m: 'gloss', c2: C.gold2 }); }),
            tube(C.beak2, [mir(s, [1.4, 2.98, -0.2]), mir(s, [1.5, 3.12, -0.06]), mir(s, [1.46, 3.14, 0.1])], [0.05, 0.035, 0.002], { b: b2, m: 'gloss', sides: 7 })]; })], 0.86, [0, 1.66, 0.14]),
          // tail: a closed fan
          range(7, (i, t) => { const a = -0.8 + t * 1.6, e = at(0.985); return plume([C.ame, C.rose, C.jade, C.gold, C.jade, C.rose, C.ame][i], e, add(e, [Math.sin(a) * 0.42 - 0.1, 0.32 + Math.cos(a) * 0.38, 0.36]), 0.085, [0, -0.7, 1], { b: 'seg5', c2: C.rose2, emit2: 0.35 }); }),
        ],
        decals: xf([eyes('head', [0, 2.385, 0.8], 0.9, 0.05, 0.058, { style: 'glow', iris: '#ff8fd0', emit: 1.2, wide: 1.3, slant: 0.4 })], 1.34, [0, 2.28, 0.42]),
      };
    },
  },

  chipmica: {
    element: 'crystal', stage: 1, plan: 'hop', speed: 2.6, habitat: ['forest', 'rock', 'path'], awake: 'day', next: ['garnetail', 'sapphirrel'],
    colors: { fur: '#c9835a', fur2: '#8a4f3a', cream: '#fff1dd', stripe: '#4a2c30', pink: '#ff9fa8', nose: '#5a2f38', g1: '#ff5f7e', g2: '#5fb8ff', g3: '#7de8a8', g4: '#ffd05f', g5: '#c58aff', white: '#ffffff', tail: '#e8b48c' },
    build: (C) => {
      const G = [C.g1, C.g2, C.g3, C.g4, C.g5];
      return {
        bones: { body: { p: [0, 0.2, 0] }, head: { p: [0, 0.42, 0.06], parent: 'body' }, earL: { p: [-0.13, 0.7, 0.02], parent: 'head' }, earR: { p: [0.13, 0.7, 0.02], parent: 'head' }, armL: { p: [-0.13, 0.36, 0.08], parent: 'body' }, armR: { p: [0.13, 0.36, 0.08], parent: 'body' }, tail: { p: [0, 0.14, -0.18], parent: 'body' }, tail2: { p: [0, 0.42, -0.34], parent: 'tail' } }, mat: 'fur',
        prims: [
          // cheeks so full of gems that they shine through. It cannot say its own name before dinner
          ell(C.fur, 0, 0.21, -0.02, 0.185, 0.2, 0.19, { b: 'body' }), ell(C.cream, 0, 0.21, 0.13, 0.12, 0.15, 0.09, { paint: 1, soft: 0.03, rough: 0.02 }),
          ell(C.fur, 0, 0.55, 0.05, 0.195, 0.175, 0.18, { b: 'head', k: 0.05 }), cap(C.fur, [0, 0.52, 0.18], [0, 0.505, 0.25], 0.07, 0.045, { b: 'head', k: 0.05 }), ell(C.cream, 0, 0.47, 0.22, 0.13, 0.075, 0.09, { paint: 1, soft: 0.03 }),
          // the pouches, stretched thin and glowing
          both((s) => [ell(C.cream, s * 0.185, 0.465, 0.09, 0.135, 0.125, 0.135, { b: 'head', k: 0.045 }), ell(C.pink, s * 0.27, 0.46, 0.13, 0.1, 0.1, 0.12, { paint: 1, soft: 0.05, emit: 0.2 }), [[0.275, 0.52, 0.16, 0], [0.31, 0.45, 0.1, 1], [0.255, 0.4, 0.175, 2], [0.3, 0.5, 0.05, 3], [0.262, 0.465, 0.2, 4]].map(([x, y, z, i]) => gem(G[(i + (s > 0 ? 2 : 0)) % 5], [s * (x - 0.045), y, z - 0.01], [s * (x + 0.035), y + 0.005, z + 0.012], 0.036, { cut: 'brill', sides: 7, b: 'head', m: 'crystal', emit: 0.35 }))]),
          // stripes
          [[0, C.stripe, 0.02], [0.075, C.stripe, 0.019], [-0.075, C.stripe, 0.019], [0.112, C.cream, 0.016], [-0.112, C.cream, 0.016]].map(([x, c, w]) => [[[0, 0.55, 0.05], [0.195, 0.175, 0.18], 0.62, 3.0, 'head'], [[0, 0.21, -0.02], [0.185, 0.2, 0.19], 1.9, 3.6, 'body']].map(([o, q, a0, a1]) => range(8, (i, t) => { const k = Math.sqrt(1 - (x / q[0]) ** 2), P = (e) => [x, o[1] + Math.sin(e) * q[1] * k, o[2] + Math.cos(e) * q[2] * k], a = a0 + (a1 - a0) * t; return cap(c, P(a), P(a + (a1 - a0) / 8), w, w, { paint: 1, soft: 0.006 }); }))),
          // round ears, one of them holding a splinter of mica
          both((s) => [ell(C.fur, s * 0.135, 0.725, 0.015, 0.068, 0.075, 0.032, { b: 'ear' + L(s), k: 0.03 }), ell(C.pink, s * 0.137, 0.725, 0.043, 0.04, 0.047, 0.018, { paint: 1, soft: 0.012 })]), range(3, (i) => gem([C.g4, C.white, C.g5][i], [0.17 + i * 0.014, 0.76 - i * 0.03, 0.02], [0.215 + i * 0.012, 0.83 - i * 0.055, 0.0], 0.017, { b: 'earR', m: 'crystal', emit: 0.25 })),
          orb(C.nose, [0, 0.528, 0.292], [0.027, 0.02, 0.016], { b: 'head', m: 'gloss', sides: 10 }), both((s) => blade(C.white, [s * 0.012, 0.478, 0.258], [s * 0.012, 0.437, 0.262], 0.016, { shape: () => 1, b: 'head', m: 'gloss', th: 0.008, seg: 3 })),
          // the one that did not fit any more
          gem(C.g2, [0, 0.235, 0.24], [0, 0.375, 0.27], 0.07, { cut: 'double', sides: 8, b: 'body', m: 'crystal', emit: 0.35, c2: C.white }), both((s) => [cap(C.fur, [s * 0.14, 0.35, 0.08], [s * 0.075, 0.3, 0.235], 0.045, 0.036, { b: 'arm' + L(s), k: 0.02 }), ell(C.cream, s * 0.068, 0.305, 0.25, 0.034, 0.036, 0.03, { b: 'arm' + L(s), k: 0.01 })]),
          both((s) => [ell(C.fur, s * 0.12, 0.12, 0.0, 0.1, 0.12, 0.13, { b: 'body', k: 0.03 }), ell(C.cream, s * 0.11, 0.03, 0.12, 0.055, 0.035, 0.1, { b: 'body', k: 0.02 })]),
          // tail: a brush with flakes of mica in it
          tube(C.fur, [[0, 0.12, -0.16], [0, 0.18, -0.32], [0, 0.42, -0.36], [0, 0.66, -0.3], [0.02, 0.82, -0.36]], [0.05, 0.085, 0.12, 0.115, 0.01], { b: ['tail', 'tail', 'tail2', 'tail2'], c2: C.tail, m: 'fur', seg: 20, sides: 12 }), range(15, (i, t) => { const a = i * 2.4, y = 0.26 + t * 0.44, z = -0.355 + Math.max(0, y - 0.45) * 0.2, d = [Math.sin(a), 0.7, Math.cos(a)]; return i % 3 === 1 ? gem(G[i % 5], add([0, y, z], d, 0.07), add([0, y, z], d, 0.17), 0.022, { b: 'tail2', m: 'crystal', emit: 0.3 }) : blade(i % 2 ? C.cream : C.tail, add([0, y, z], d, 0.05), add(add([0, y, z], d, 0.15), [0, 0.06, 0]), 0.07, { shape: 'tuft', n: [d[0], 0, d[2]], b: 'tail2', m: 'fur', th: 0.02 }); }),
        ],
        decals: [eyes('head', [0, 0.575, 0.08], 0.55, 0.06, 0.056, { style: 'jewel', iris: '#5a2f3a', iris2: '#ffb0a0', wide: 0.9 })],
      };
    },
  },

  garnetail: {
    element: 'crystal', stage: 2, plan: 'hop', speed: 3.2, habitat: ['scorch', 'rock', 'forest'], awake: 'day', evo: { by: 'place', need: 'Mount Sear' },
    colors: { fur: '#b8402f', fur2: '#6d1f2c', cream: '#ffe4c8', soot: '#3a1a26', garnet: '#c4123c', garnet2: '#ff8a4a', garnet3: '#ffd27a', gold: '#f0a83c', gold2: '#8a4a1c', nose: '#2c1018', claw: '#3a1a26', glow: '#ffb45a' },
    build: (C) => {
      const R = rnd(5), T = spline([[0, 0.36, -0.3], [0, 0.5, -0.72], [0, 1.0, -0.86], [0, 1.52, -0.62], [0, 1.86, -0.66], [0, 2.1, -0.9]]), w = (t) => 0.07 + 0.2 * Math.sin(Math.min(1, t * 1.12) * Math.PI);
      return {
        bones: { body: { p: [0, 0.42, 0] }, head: { p: [0, 0.98, 0.14], parent: 'body' }, earL: { p: [-0.16, 1.36, 0.08], parent: 'head' }, earR: { p: [0.16, 1.36, 0.08], parent: 'head' }, armL: { p: [-0.22, 0.86, 0.12], parent: 'body' }, armR: { p: [0.22, 0.86, 0.12], parent: 'body' }, tail: { p: [0, 0.36, -0.26], parent: 'body' }, tail2: { p: [0, 0.92, -0.86], parent: 'tail' }, tail3: { p: [0, 1.52, -0.62], parent: 'tail2' } }, mat: 'fur',
        prims: [
          // the mountain cut its tail into garnets and lit them from the inside. It duels: two fists wrapped in gold wire, and that tail behind them like a held breath
          ell(C.fur, 0, 0.4, -0.06, 0.27, 0.29, 0.28, { b: 'body' }), ell(C.fur, 0, 0.76, 0.06, 0.26, 0.26, 0.21, { b: 'body', k: 0.16 }), both((s) => ell(C.fur, s * 0.18, 0.84, 0.07, 0.13, 0.12, 0.13, { b: 'body', k: 0.06 })), ell(C.cream, 0, 0.6, 0.23, 0.16, 0.32, 0.12, { paint: 1, soft: 0.04, rough: 0.03 }),
          // a white bib, spiky
          range(9, (i, t) => { const a = -0.9 + t * 1.8, k = Math.cos(a); return blade(C.cream, [Math.sin(a) * 0.16, 0.92, 0.18 + k * 0.06], [Math.sin(a) * 0.23, 0.78 - k * 0.14, 0.26 + k * 0.1], 0.1, { shape: 'tuft', n: [Math.sin(a), 0.3, k], b: 'body', th: 0.03, m: [0.3, 0, 0, 0, 0, 0, 0, 0], curl: 0.1 }); }),
          // head: a sharp fox of a squirrel, soot round the eyes
          ell(C.fur, 0, 1.13, 0.16, 0.215, 0.19, 0.205, { b: 'head', k: 0.05 }), cap(C.fur, [0, 1.09, 0.3], [0, 1.055, 0.45], 0.095, 0.05, { b: 'head', k: 0.06 }), both((s) => [ell(C.fur, s * 0.12, 1.06, 0.22, 0.11, 0.095, 0.12, { b: 'head', k: 0.05 }), cap(C.soot, [s * 0.06, 1.14, 0.36], [s * 0.2, 1.2, 0.2], 0.03, 0.045, { paint: 1, soft: 0.015 })]), ell(C.cream, 0, 1.015, 0.38, 0.13, 0.06, 0.16, { paint: 1, soft: 0.02 }), both((s) => ell(C.cream, s * 0.17, 1.04, 0.26, 0.08, 0.06, 0.09, { paint: 1, soft: 0.02 })),
          orb(C.nose, [0, 1.075, 0.495], [0.034, 0.026, 0.022], { b: 'head', m: 'gloss', sides: 10 }), both((s) => tufts(C.cream, [[[s * 0.19, 1.05, 0.18], [s * 0.18, -0.03, -0.1]], [[s * 0.17, 0.99, 0.18], [s * 0.14, -0.1, -0.06]]], 0.075, 'head', { m: [0.3, 0, 0, 0, 0, 0, 0, 0] })),
          // tall ears: at the ends the hair has turned to stone and burns. The left one is torn
          both((s) => [blade(C.fur, [s * 0.12, 1.24, 0.1], [s * 0.21, 1.53, 0.04], 0.12, { shape: 'leaf', n: [s * 0.35, 0, 1], cup: 0.4, b: 'ear' + L(s), th: 0.03, m: 'fur', c2: C.fur2, jag: s < 0 ? 3 : 0, jagD: 0.35 }), blade(C.cream, [s * 0.128, 1.27, 0.12], [s * 0.19, 1.44, 0.07], 0.06, { shape: 'leaf', n: [s * 0.35, 0, 1], cup: 0.3, b: 'ear' + L(s), th: 0.012, c2: C.fur }), range(3, (i) => plume(i % 2 ? C.garnet2 : C.garnet, [s * 0.2, 1.48, 0.04], [s * (0.2 + i * 0.055), 1.78 - i * 0.07, -0.02 - i * 0.05], 0.04, [s * 0.3, 0, 1], { b: 'ear' + L(s), c2: C.garnet3, emit: 0.3, emit2: 0.7 }))]),
          // arms with the fists up
          both((s) => { const b = 'arm' + L(s); return [cap(C.fur, [s * 0.24, 0.85, 0.1], [s * 0.35, 0.66, 0.22], 0.092, 0.075, { b, k: 0.04 }), cap(C.fur2, [s * 0.35, 0.66, 0.22], [s * 0.23, 0.79, 0.43], 0.075, 0.07, { b, k: 0.03 }), ell(C.soot, s * 0.21, 0.815, 0.465, 0.08, 0.075, 0.075, { b, k: 0.03 }), [0.25, 0.5, 0.75].map((t) => halo(C.gold, lerp3([s * 0.35, 0.66, 0.22], [s * 0.23, 0.79, 0.43], t), 0.083, 0.012, b, { f: [-s * 0.5, 0.55, 0.88], emit: 0, m: 'gloss', c2: C.gold2, seg: 16 })), range(3, (i, t) => gem(C.garnet, [s * (0.255 - i * 0.045), 0.845, 0.51], [s * (0.27 - i * 0.05), 0.885, 0.6], 0.027, { b, m: 'crystal', emit: 0.35, c2: C.garnet2 }))]; }),
          both((s) => [ell(C.fur, s * 0.2, 0.32, -0.02, 0.17, 0.22, 0.23, { b: 'body', k: 0.05 }), cap(C.soot, [s * 0.21, 0.07, -0.06], [s * 0.23, 0.06, 0.25], 0.075, 0.075, { b: 'body', k: 0.05 }), range(3, (i, t) => gem(C.claw, [s * 0.23 + (t - 0.5) * 0.1, 0.05, 0.3], [s * 0.23 + (t - 0.5) * 0.13, 0.02, 0.38], 0.022, { b: 'body', m: 'gloss' }))]),
          // the tail: rows of cut garnets, dark at the root and white hot at the tip
          tube(C.fur2, range(12, (i, t) => T(t)), (t) => w(t) * 0.55 + 0.01, { b: ['tail', 'tail', 'tail2', 'tail2', 'tail3', 'tail3'], m: 'gloss', c2: C.garnet2, emit2: 0.7, seg: 26, sides: 10 }),
          range(11, (i, q) => { const t = 0.06 + q * 0.88, p = T(t), D = unit(add(T(Math.min(1, t + 0.02)), T(Math.max(0, t - 0.02)), -1)), X = [1, 0, 0], Y = cross(D, X), n = q > 0.85 ? 5 : 8; return ringOf(n, (a, j) => { const e = add(Y.map((v) => v * Math.cos(a + i * 0.4)), X, Math.sin(a + i * 0.4)), r = w(t), l = 0.3 + r * 0.75 + R() * 0.1; return gem([C.garnet, C.garnet, C.garnet2][(i + j) % 3], add(p, e, r * 0.4), add(add(p, D, l * 0.85), e, r * 1.15), 0.045 + r * 0.2, { sides: 5, sx: 1.4, up: e, tip: 0.45, b: t < 0.3 ? 'tail' : t < 0.6 ? 'tail2' : 'tail3', m: 'crystal', emit: 0.08 + q * 0.5, c2: q > 0.5 ? C.garnet3 : C.garnet2, emit2: 0.35 + q * 0.5 }); }); }),
          range(5, (i, t) => { const a = -0.6 + t * 1.2, e = T(0.97); return plume(C.garnet2, e, add(e, [Math.sin(a) * 0.24, 0.18 + Math.cos(a) * 0.22, -0.12]), 0.075, [0, 0.4, 1], { b: 'tail3', emit: 0.6, c2: C.garnet3, emit2: 1 }); }),
        ],
        decals: [eyes('head', [0, 1.165, 0.2], 0.66, 0.05, 0.058, { style: 'jewel', iris: '#e8902a', iris2: '#ffe08a', wide: 1.05, slant: 0.32, lid: 0.26, tilt: 0.5, lidC: C.soot })],
      };
    },
  },

  sapphirrel: {
    element: 'crystal', stage: 2, plan: 'fly', glide: true, hover: 0.9, speed: 2.9, habitat: ['forest', 'sand', 'path'], awake: 'night', evo: { by: 'place', need: 'the deep springs of Bloomfen' },
    colors: { fur: '#5f86d8', fur2: '#2c3f94', cream: '#eef6ff', sap: '#2a5ff0', sap2: '#9fe0ff', sap3: '#e6fbff', lead: '#d9b25a', aqua: '#4fd6d0', vio: '#8f7bf0', pink: '#ffc0d8', nose: '#2a2650' },
    build: (C) => {
      const R = rnd(9), T = spline([[0, 1.0, -0.42], [0, 1.02, -0.8], [0, 1.2, -1.2], [0, 1.52, -1.46], [0, 1.86, -1.36], [0, 1.94, -1.08], [0, 1.78, -0.96]]), w = (t) => 0.06 + 0.19 * Math.sin(Math.min(1, t * 1.05) * Math.PI);
      const F = [0.98, 1.2, 0.56], H = [0.86, 1.5, -0.56];
      return {
        bones: { body: { p: [0, 1.06, 0] }, head: { p: [0, 1.22, 0.42], parent: 'body' }, earL: { p: [-0.13, 1.5, 0.42], parent: 'head' }, earR: { p: [0.13, 1.5, 0.42], parent: 'head' }, wingL: { p: [-0.16, 1.08, 0], parent: 'body' }, wingR: { p: [0.16, 1.08, 0], parent: 'body' }, tail: { p: [0, 1.0, -0.4], parent: 'body' }, tail2: { p: [0, 1.16, -1.12], parent: 'tail' }, tail3: { p: [0, 1.8, -1.42], parent: 'tail2' } }, mat: 'fur',
        prims: [
          // the springs cut its tail into a wave that never breaks, and its gliding skins into windows. At night it crosses the moon and the whole wood turns blue
          ell(C.fur, 0, 1.08, 0.1, 0.235, 0.2, 0.32, { b: 'body', c2: C.fur2, gd: [0, 1, 0], gr: [0.4, 1.1] }), ell(C.fur, 0, 1.03, -0.26, 0.21, 0.18, 0.26, { b: 'body', k: 0.12 }), ell(C.cream, 0, 0.92, 0.02, 0.19, 0.12, 0.5, { paint: 1, soft: 0.04, rough: 0.02 }),
          ell(C.fur, 0, 1.33, 0.5, 0.215, 0.19, 0.2, { b: 'head', k: 0.06 }), cap(C.fur, [0, 1.28, 0.64], [0, 1.265, 0.72], 0.075, 0.045, { b: 'head', k: 0.05 }), both((s) => ell(C.cream, s * 0.11, 1.25, 0.57, 0.11, 0.09, 0.11, { b: 'head', k: 0.05, m: [0.4, 0, 0, 0, 0, 0, 0, 0] })), ell(C.cream, 0, 1.24, 0.7, 0.1, 0.05, 0.1, { paint: 1, soft: 0.02 }), ell(C.fur2, 0, 1.51, 0.42, 0.07, 0.07, 0.2, { paint: 1, soft: 0.04 }),
          orb(C.nose, [0, 1.285, 0.762], [0.027, 0.02, 0.016], { b: 'head', m: 'gloss', sides: 10 }),
          both((s) => [ell(C.fur, s * 0.14, 1.5, 0.43, 0.065, 0.09, 0.035, { b: 'ear' + L(s), k: 0.03 }), ell(C.pink, s * 0.143, 1.5, 0.462, 0.036, 0.055, 0.018, { paint: 1, soft: 0.012 }), range(3, (i) => plume(i % 2 ? C.sap2 : C.sap, [s * 0.15, 1.56, 0.42], [s * (0.17 + i * 0.05), 1.76 - i * 0.06, 0.36 - i * 0.03], 0.034, [s * 0.3, 0, 1], { b: 'ear' + L(s), c2: C.sap3, emit2: 0.45 }))]),
          // a drop of the spring on its brow
          gem(C.sap, [0, 1.485, 0.655], [0, 1.52, 0.69], 0.042, { cut: 'brill', sides: 8, b: 'head', m: 'crystal', emit: 0.45, c2: C.sap2 }),
          // spread arms and legs, and between them stained glass
          both((s) => { const b = 'wing' + L(s), sh = [s * 0.17, 1.12, 0.26], hp = [s * 0.15, 1.02, -0.34], f = mir(s, F), h = mir(s, H), E = (t) => { const p = lerp3(f, h, t), k = Math.sin(t * Math.PI); return [p[0] - s * k * 0.06, p[1] - k * 0.05, p[2]]; }, I = (t) => lerp3(sh, hp, t), P = (t, u) => { const p = lerp3(I(t), E(t), u); return [p[0], p[1] + Math.sin(u * Math.PI) * 0.07, p[2]]; };
            return [cap(C.fur, sh, lerp3(sh, f, 0.55), 0.085, 0.06, { b, k: 0.05 }), cap(C.fur, lerp3(sh, f, 0.55), f, 0.06, 0.05, { b, k: 0.03 }), cap(C.fur, hp, lerp3(hp, h, 0.6), 0.11, 0.065, { b, k: 0.06 }), cap(C.fur, lerp3(hp, h, 0.6), h, 0.062, 0.05, { b, k: 0.03 }), ell(C.cream, ...f, 0.07, 0.045, 0.075, { b, k: 0.03 }), ell(C.cream, ...h, 0.07, 0.045, 0.085, { b, k: 0.03 }), range(3, (i, t) => [orb(C.pink, add(f, [s * (0.05 - Math.abs(t - 0.5) * 0.03), -0.01, 0.05 - t * 0.08]), 0.02, { b, sides: 7 })]),
              // panes: four fields long, three deep, each its own blue
              range(4, (i) => range(3, (j) => { const t0 = 0.03 + i * 0.235, t1 = t0 + 0.235, u0 = 0.06 + j * 0.31, u1 = u0 + 0.31, q = j % 2 ? 0.05 : -0.03; return web([C.sap, C.sap2, C.vio, C.aqua, C.sap][(i * 2 + j * 3 + (s > 0 ? 1 : 0)) % 5], [[P(t0 + (j ? q : 0), u0), P(t0 - q * (j < 2 ? 1 : 0), u1)], [P(t1 + (j && i < 3 ? q : 0), u0), P(t1 - q * (j < 2 && i < 3 ? 1 : 0), u1)]], { b, sag: 0, m: 'crystal', op: 0.86, emit: 0.22, th: 0.008, seg: 3, sub: 2 }); })),
              range(5, (i) => tube(C.lead, range(5, (k, u) => P(0.03 + i * 0.235, 0.04 + u * 0.95)), 0.011, { b, m: 'gloss', sides: 5, seg: 8 })), [0.37, 0.68, 0.98].map((u) => tube(C.lead, range(9, (k, t) => P(0.03 + t * 0.94, u + (u < 0.9 ? 0.025 * (k % 2 ? 1 : -1) : 0))), u > 0.9 ? 0.017 : 0.01, { b, m: 'gloss', sides: 5, seg: 18 })), range(4, (i, t) => gem(C.sap2, P(0.15 + t * 0.7, 1.0), add(P(0.15 + t * 0.7, 1.0), [s * 0.09, -0.05, 0]), 0.022, { cut: 'double', b, m: 'crystal', emit: 0.4 }))]; }),
          // the wave
          tube(C.fur2, range(12, (i, t) => T(t)), (t) => w(t) * 0.55 + 0.01, { b: ['tail', 'tail', 'tail2', 'tail2', 'tail3', 'tail3'], m: 'gloss', c2: C.sap, seg: 28, sides: 10, up: [1, 0, 0] }),
          range(12, (i, q) => { const t = 0.05 + q * 0.86, p = T(t), D = unit(add(T(Math.min(1, t + 0.02)), T(Math.max(0, t - 0.02)), -1)), Y = cross(D, [1, 0, 0]); return ringOf(8, (a, j) => { const e = add(Y.map((v) => v * Math.cos(a + i * 0.4)), [1, 0, 0], Math.sin(a + i * 0.4)), r = w(t), l = 0.24 + r * 0.7 + R() * 0.08; return gem([C.sap, C.fur2, C.sap, C.vio][(i + j) % 4], add(p, e, r * 0.45), add(add(p, D, l * 0.85), e, r * 1.1), 0.04 + r * 0.19, { sides: 5, sx: 1.4, up: e, tip: 0.35, b: t < 0.3 ? 'tail' : t < 0.65 ? 'tail2' : 'tail3', m: 'crystal', emit: 0.05, c2: C.sap2, emit2: 0.25 + q * 0.2 }); }); }),
          // the crest, with foam
          range(9, (i, t) => { const p = T(0.72 + t * 0.27), a = i * 2.2; return [gem(C.sap3, p, add(p, [Math.sin(a) * 0.13, -0.16 - t * 0.1, 0.1 + Math.cos(a) * 0.07]), 0.035, { b: 'tail3', m: 'crystal', emit: 0.35, sides: 5 }), orb(C.sap3, add(p, [Math.sin(a) * 0.15, 0.02 - t * 0.16, 0.12 + Math.cos(a) * 0.12]), 0.018 + 0.014 * R(), { b: 'tail3', m: 'gloss', emit: 0.25, sides: 8 })]; }),
        ],
        decals: [eyes('head', [0, 1.355, 0.54], 0.6, 0.08, 0.062, { style: 'jewel', iris: '#2f58d8', iris2: '#a8f0ff', wide: 0.95 }), cheeks('head', [0, 1.3, 0.55], 0.78, -0.12, [0.036, 0.022, 0.01], '#ffb8d8')],
      };
    },
  },

  obsidiraptor: {
    element: 'crystal', stage: 1, single: true, plan: 'biped', speed: 4.2, habitat: ['rock', 'scorch', 'path'], awake: 'night',
    colors: { glass: '#120d1c', glass2: '#5a4490', edge: '#a06cff', hide: '#54404a', hide2: '#a58a86', vein: '#c65cff', glow: '#eab4ff', bone: '#cfc3d8', maw: '#5a1f58', claw: '#0f0c15' },
    build: (C) => {
      const R = rnd(12), S = [[0, 1.55, 0.72], [0, 1.52, 0.36], [0, 1.38, 0.0], [0, 1.3, -0.4], [0, 1.28, -0.85], [0, 1.24, -1.35], [0, 1.26, -1.85], [0, 1.4, -2.3]], at = spline(S);
      const shard = (a, b, w, up, o = {}) => gem(C.glass, a, b, w * 0.26, { sides: 5, sx: 3.8, up, tip: 0.3, m: 'crystal', rough: 0.08, c2: C.edge, g: [0.45, 1.25], ...o });
      return {
        bones: { body: { p: [0, 1.36, -0.1] }, neck: { p: [0, 1.5, 0.4], parent: 'body' }, head: { p: [0, 1.86, 0.84], parent: 'neck' }, jaw: { p: [0, 1.76, 0.86], parent: 'head', mo: ['x', 0.09, 1.3] }, legL: { p: [-0.26, 1.28, -0.18], parent: 'body' }, legR: { p: [0.26, 1.28, -0.18], parent: 'body' }, armL: { p: [-0.26, 1.34, 0.4], parent: 'body' }, armR: { p: [0.26, 1.34, 0.4], parent: 'body' }, tail: { p: [0, 1.3, -0.5], parent: 'body' }, tail2: { p: [0, 1.24, -1.2], parent: 'tail' }, tail3: { p: [0, 1.27, -1.8], parent: 'tail2' } }, mat: 'hide',
        prims: [
          // a volcano sneezed, and this got up out of the glass. Hide like burnt rope, plates that never go blunt, because every fight breaks them sharp again. The light in the cracks is the last of the eruption
          ell(C.hide, 0, 1.36, 0.22, 0.31, 0.36, 0.42, { b: 'body' }), ell(C.hide, 0, 1.36, -0.26, 0.29, 0.29, 0.42, { b: 'body', k: 0.2 }), ell(C.hide, 0, 1.14, 0.3, 0.22, 0.2, 0.3, { b: 'body', k: 0.12 }), both((s) => ell(C.hide, s * 0.2, 1.36, 0.36, 0.17, 0.23, 0.22, { b: 'body', k: 0.06 })),
          cap(C.hide, [0, 1.48, 0.42], [0, 1.7, 0.66], 0.255, 0.2, { b: 'neck', k: 0.14 }), cap(C.hide, [0, 1.7, 0.66], [0, 1.88, 0.8], 0.2, 0.18, { b: 'neck', k: 0.1 }), ell(C.hide2, 0, 1.12, 0.1, 0.22, 0.14, 0.6, { paint: 1, soft: 0.08 }), cap(C.hide2, [0, 1.3, 0.66], [0, 1.62, 0.86], 0.1, 0.09, { paint: 1, soft: 0.05 }),
          tube(C.hide, [[0, 1.33, -0.45], ...S.slice(4)], [0.27, 0.205, 0.14, 0.085, 0.02], { b: ['tail', 'tail', 'tail2', 'tail3'], m: 'hide', seg: 26, sides: 12 }),
          // head: a wedge, deep in the jaw, the eyes far back under the glass
          ell(C.hide, 0, 1.9, 0.86, 0.2, 0.175, 0.23, { b: 'head', k: 0.08 }), cap(C.hide, [0, 1.89, 0.98], [0, 1.85, 1.34], 0.15, 0.095, { b: 'head', k: 0.08 }), both((s) => ell(C.hide, s * 0.13, 1.8, 0.84, 0.1, 0.14, 0.14, { b: 'head', k: 0.06 })), ell(C.maw, 0, 1.765, 1.18, 0.105, 0.045, 0.24, { sub: 1, k: 0.02, b: 'head' }),
          cap(C.hide, [0, 1.72, 0.86], [0, 1.655, 1.3], 0.12, 0.066, { b: 'jaw', k: 0.02 }), ell(C.maw, 0, 1.735, 1.12, 0.065, 0.02, 0.2, { paint: 1, soft: 0.01 }),
          both((s) => [range(6, (i, t) => tube(C.bone, [[s * (0.105 - t * 0.045), 1.8 - t * 0.012, 1.02 + t * 0.35], [s * (0.115 - t * 0.045), 1.715 - (i === 4 ? 0.035 : 0), 1.03 + t * 0.35]], [0.02, 0.002], { b: 'head', m: 'horn', sides: 6 })), range(5, (i, t) => i === 2 && s > 0 ? null : tube(C.bone, [[s * (0.08 - t * 0.035), 1.7 - t * 0.02, 1.02 + t * 0.27], [s * (0.085 - t * 0.035), 1.775 - t * 0.012, 1.03 + t * 0.27]], [0.016, 0.002], { b: 'jaw', m: 'horn', sides: 6 }))]),
          // the skull plates: snout, brows, cheeks, and a crest of blades with one snapped off
          shard([0, 1.94, 1.42], [0, 2.09, 0.82], 0.13, [0, 1, 0.3], { g: [0.6, 1.3] }), both((s) => [shard([s * 0.09, 1.95, 1.18], [s * 0.27, 2.12, 0.68], 0.085, [s * 0.6, 1, 0.1]), shard([s * 0.15, 1.82, 1.0], [s * 0.29, 1.68, 0.56], 0.11, [s, 0.15, 0]), shard([s * 0.1, 1.68, 1.08], [s * 0.2, 1.56, 0.7], 0.06, [s, -0.4, 0], { b: 'jaw' }), shard([s * 0.13, 2.03, 0.8], [s * 0.3, s < 0 ? 2.5 : 2.22, s < 0 ? 0.32 : 0.56], 0.09, [s, 0.4, 0.4], { tip: s < 0 ? 0.3 : 0.05 })].map((q) => ({ b: 'head', ...q, b: q.b || 'head' }))), shard([0, 2.05, 0.82], [0, 2.52, 0.36], 0.1, [1, 0, 0], { b: 'head' }),
          // glass down the back: a row of leaning blades, big ones over the shoulders, and between them the light
          range(15, (i, t) => { const u = 0.03 + t * 0.9, p = at(u), top = [0.2, 0.32, 0.33, 0.28, 0.2, 0.14, 0.07][Math.min(6, Math.floor(u * 7))], h = (0.62 - Math.abs(t - 0.22) * 0.62) * (i === 5 ? 0.45 : 0.85 + R() * 0.3), b = u < 0.12 ? 'neck' : u < 0.5 ? 'body' : u < 0.64 ? 'tail' : u < 0.82 ? 'tail2' : 'tail3'; return [shard(add(p, [0, top * 0.6, 0.08]), add(p, [(i % 2 ? 1 : -1) * 0.05, top + h * 0.8, -h * 0.85]), 0.13 - t * 0.055, [1, 0, 0], { b, tip: i === 5 ? 0.06 : 0.35 }), orb(C.vein, add(p, [0, top * 0.93, 0.02]), [0.035 - t * 0.015, 0.03, 0.08], { b, emit: 0.9, sides: 8 })]; }),
          both((s) => range(3, (k) => range([6, 7, 6][k], (i, t) => { const z = 0.55 - t * [0.75, 1.05, 0.8][k], a = [0.62, 1.12, 1.62][k], r = 0.33 - t * 0.04, y = 1.37 + Math.cos(a) * r * 1.04, x = Math.sin(a) * r; return shard([s * x * 0.96, y, z + 0.1], [s * (x + 0.1), y + 0.05 - k * 0.05, z - 0.27 - R() * 0.07], 0.135, [s * Math.sin(a), Math.cos(a), 0.1], { b: 'body', tip: (i + k) % 5 === 2 ? 0.08 : 0.4 }); }))),
          // legs: a runner's thighs, and on each foot one sickle. That is the whole plan
          both((s) => { const b = 'leg' + L(s), x = s * 0.3; return [ell(C.hide, s * 0.25, 1.2, -0.16, 0.19, 0.33, 0.27, { b, k: 0.07, rot: [-0.35, 0, 0] }), cap(C.hide, [x, 1.02, -0.02], [x, 0.76, 0.12], 0.17, 0.115, { b, k: 0.08 }), cap(C.hide, [x, 0.76, 0.1], [x, 0.42, -0.24], 0.118, 0.07, { b, k: 0.05 }), ell(C.hide, x, 0.66, -0.04, 0.095, 0.17, 0.11, { b, k: 0.05, rot: [0.75, 0, 0] }), cap(C.hide, [x, 0.42, -0.24], [x, 0.1, -0.02], 0.07, 0.075, { b, k: 0.04 }),
            [-0.075, 0.075].map((d) => [cap(C.hide2, [x + d * 0.6, 0.09, 0.0], [x + d * 1.5, 0.055, 0.2], 0.062, 0.05, { b, k: 0.03 }), tube(C.claw, [[x + d * 1.5, 0.07, 0.22], [x + d * 1.65, 0.075, 0.31], [x + d * 1.7, 0.01, 0.38]], [0.036, 0.028, 0.002], { b, m: 'gloss', sides: 7 })]),
            // the sickle, held clear of the ground
            cap(C.hide2, [x - s * 0.07, 0.17, 0.0], [x - s * 0.105, 0.24, 0.09], 0.05, 0.05, { b, k: 0.03 }), blade(C.glass, [x - s * 0.105, 0.22, 0.09], [x - s * 0.115, 0.27, 0.42], 0.12, { shape: 'spike', n: [1, 0, 0], sweep: 0.5, b, m: 'crystal', c2: C.vein, g: [0.5, 1.2], th: 0.035, seg: 12, emit2: 0.35 }),
            range(4, (i, t) => shard([s * (0.4 - t * 0.02), 1.38 - t * 0.44, -0.06 + t * 0.08], [s * (0.5 - t * 0.04), 1.2 - t * 0.42, -0.4 + t * 0.05], 0.14 - t * 0.03, [s, 0.2, 0.2], { b, tip: i === 1 ? 0.1 : 0.4 })), range(2, (i) => shard([x + s * 0.02, 0.62 - i * 0.26, 0.06 - i * 0.18], [x + s * 0.05, 0.7 - i * 0.24, -0.3 - i * 0.16], 0.085, [s, 0, 0.3], { b })), shard([x, 0.56, 0.02], [x, 0.86, 0.29], 0.1, [0, 0.4, 1], { b })]; }),
          // arms held in, three fingers, a fan of splinters on the elbow
          both((s) => { const b = 'arm' + L(s), e = [s * 0.36, 1.12, 0.36], h = [s * 0.3, 1.12, 0.68]; return [cap(C.hide, [s * 0.27, 1.32, 0.42], e, 0.105, 0.075, { b, k: 0.05 }), cap(C.hide, e, h, 0.078, 0.055, { b, k: 0.03 }), ell(C.hide2, ...h, 0.06, 0.05, 0.06, { b, k: 0.03 }), range(3, (i) => shard(add(e, [s * 0.04, 0, 0.14 - i * 0.08]), add(e, [s * (0.12 + i * 0.03), 0.06 + i * 0.05, -0.2 - i * 0.07]), 0.08, [s, 0.3, 0], { b })), [-1, 0, 1].map((k) => tube(C.claw, [add(h, [k * 0.035, 0, 0.03]), add(h, [k * 0.055, 0.0, 0.12]), add(h, [k * 0.05, -0.1, 0.19])], [0.026, 0.024, 0.002], { b, m: 'gloss', c2: C.glass2, sides: 6 }))]; }),
          // the last of the fire, in the cracks of its hide
          both((s) => [[[0.13, 1.6, 0.72], [0.19, 1.52, 0.66], [0.2, 1.44, 0.72], [0.23, 1.34, 0.6]], [[0.3, 1.2, 0.46], [0.29, 1.1, 0.34], [0.27, 1.06, 0.2], [0.28, 1.12, 0.08], [0.26, 1.04, -0.04]], [[0.42, 1.0, -0.06], [0.46, 0.92, 0.02], [0.43, 0.84, 0.06], [0.42, 0.74, 0.02]]].map((l, i) => tube(C.vein, l.map((p) => mir(s, p)), [0.004, 0.018, 0.013, 0.003], { b: ['neck', 'body', 'leg' + L(s)][i], emit: 0.95, sides: 5, seg: 16 }))),
        ],
        decals: [eyes('head', [0, 1.92, 0.98], 1.15, 0.02, 0.042, { style: 'glow', iris: '#e08aff', emit: 1.3, wide: 1.5, slant: 0.4 })],
      };
    },
  },
  geckore: {
    element: 'crystal', stage: 1, next: 'opalisk', plan: 'quad', speed: 2.2, habitat: ['rock', 'path', 'sand'], awake: 'night',
    colors: { skin: '#7fd6c2', skin2: '#3f9fae', belly: '#fff3e2', spot: '#ff9ac0', g1: '#ff6f9f', g2: '#ffc84a', g3: '#7a7cff', g4: '#5fe0a0', cheek: '#ff9aa8', tail: '#ffd9ea', tail2: '#e07ac0', ridge: '#e8fbff' },
    build: (C) => ({
      step: 0.017, mat: 'skin',
      bones: { ...quadRig(0.13, 0.22, 0.1, -0.24, [0, 0.27, -0.06]), head: { p: [0, 0.36, 0.17], parent: 'body' }, tail: { p: [0, 0.26, -0.34], parent: 'body' }, tail2: { p: [0.03, 0.26, -0.58], parent: 'tail' } },
      prims: [
        // it licks its own eyes, walks on ceilings, and each toe ends in a stone it found and liked. The tail is where it keeps lunch
        ell(C.skin, 0, 0.27, -0.06, 0.175, 0.155, 0.25, { b: 'body', c2: C.skin2, gd: [0, 0.6, -1], gr: [0.4, 1.1] }), ell(C.belly, 0, 0.17, -0.02, 0.12, 0.07, 0.26, { paint: 1, soft: 0.04 }),
        ell(C.skin, 0, 0.39, 0.25, 0.215, 0.14, 0.2, { b: 'head', k: 0.05 }), ell(C.skin, 0, 0.365, 0.39, 0.17, 0.1, 0.12, { b: 'head', k: 0.06 }), both((s) => ell(C.skin, s * 0.13, 0.5, 0.29, 0.095, 0.1, 0.095, { b: 'head', k: 0.022 })), ell(C.belly, 0, 0.31, 0.36, 0.17, 0.055, 0.15, { paint: 1, soft: 0.03 }),
        // fat striped tail
        chain(C.skin, [[0, 0.26, -0.26], [0.02, 0.26, -0.42], [0.06, 0.265, -0.57]], 0.1, 0.13, { b: 'tail', k: 0.05, c2: C.skin2 }), cap(C.skin, [0.06, 0.265, -0.57], [0.13, 0.32, -0.74], 0.128, 0.078, { b: 'tail2', k: 0.05, c2: C.skin2 }), cap(C.skin2, [0.13, 0.32, -0.74], [0.17, 0.44, -0.84], 0.078, 0.02, { b: 'tail2', k: 0.04 }), [[0.01, 0.26, -0.37], [0.045, 0.265, -0.5], [0.09, 0.285, -0.64], [0.14, 0.34, -0.755]].map((p, i) => tor(i % 2 ? C.tail2 : C.tail, ...p, 0.125, 0.026, { paint: 1, soft: 0.008, rot: [Math.PI / 2 + i * 0.13, 0, -i * 0.16] })),
        [[0.1, 0.36, 0.02], [-0.07, 0.39, -0.08], [0.09, 0.37, -0.18], [-0.12, 0.33, -0.2], [0.0, 0.53, 0.3], [-0.1, 0.35, 0.05]].map(([x, y, z]) => ell(C.spot, x, y, z, 0.036, 0.05, 0.036, { paint: 1, soft: 0.006 })),
        // a line of little crystals, still coming through
        range(6, (i, t) => gem([C.g3, C.g1, C.g4][i % 3], [0, 0.375 - t * 0.03, 0.05 - t * 0.36], [0, 0.45 - t * 0.035 + (i === 1 ? 0.03 : 0), 0.0 - t * 0.38], 0.026, { b: 'body', m: 'crystal', c2: C.ridge, sides: 5, emit: 0.2 })), [[0, 0.51, 0.17, 0.1], [0.045, 0.505, 0.13, 0.07], [-0.045, 0.505, 0.13, 0.07]].map(([x, y, z, h], i) => gem([C.g1, C.g2, C.g4][i], [x, y, z], [x * 1.6, y + h, z - 0.05], 0.03, { b: 'head', m: 'crystal', c2: C.ridge, sides: 6, emit: 0.2 })),
        // legs splayed, and those toes
        legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.08 : -0.24, e = [sx * 0.24, 0.17, z + (F ? 0.04 : -0.02)], h = [sx * 0.27, 0.045, z + (F ? 0.12 : 0.06)]; return [cap(C.skin, [sx * 0.11, 0.24, z], e, 0.078, 0.066, { b: n, k: 0.04 }), cap(C.skin, e, h, 0.062, 0.05, { b: n, k: 0.02 }), range(4, (i, t) => { const a = (t - 0.4) * 2.2 * sx + sx * 0.25, p = [h[0] + Math.sin(a) * 0.085, 0.036, h[2] + Math.cos(a) * 0.085]; return [cap(C.skin, h, p, 0.03, 0.027, { b: n, k: 0.012 }), orb([C.g1, C.g2, C.g3, C.g4][i], p, [0.031, 0.028, 0.031], { b: n, m: 'crystal', sides: 8, emit: 0.18 })]; })]; }),
      ],
      decals: [both((s) => eyes('head', [s * 0.13, 0.5, 0.29], 0.5, 0.05, 0.078, { style: 'jewel', iris: '#e0508a', iris2: '#ffd08a', wide: 1 }).filter((e) => Math.sign(e.dir[0]) === s)), cheeks('head', [0, 0.4, 0.3], 0.95, -0.14, [0.036, 0.024, 0.01], C.cheek), smile('head', [0, 0.37, 0.38], 0.02, 0.075, 0.35, 0.008), both((s) => ({ kind: 'spot', b: 'head', at: [0, 0.4, 0.4], dir: [s * 0.18, 0.12, 1], r: [0.007, 0.006, 0.005], c: '#2a6a74' })), { kind: 'spot', b: 'head', at: [0, 0.37, 0.38], dir: [0.25, -0.12, 1], r: [0.022, 0.03, 0.012], c: '#ff7f9a', rz: -0.3 }],
    }),
  },
  opalisk: {
    element: 'crystal', stage: 2, next: 'basilustre', plan: 'biped', speed: 4, habitat: ['rock', 'path', 'sand'], awake: 'any', evo: { by: 'grow' },
    colors: { skin: '#3f9fb0', skin2: '#2a4f8a', belly: '#fdeedd', opal: '#f3f0ff', pal1: '#ffb3dc', pal2: '#9ff0dc', pal3: '#a8a0ff', gold: '#e9b44a', g1: '#ff6f9f', g2: '#ffc84a', g3: '#7a7cff', g4: '#5fe0a0', spot: '#8fe8dc' },
    build: (C) => {
      const Sp = spline([[0, 1.48, 0.62], [0, 1.24, 0.4], [0, 0.98, 0.12], [0, 0.9, -0.2], [0, 0.86, -0.6], [0, 0.74, -1.05], [0, 0.66, -1.5], [0.08, 0.76, -1.95], [0.2, 1.0, -2.25]]), O = [C.pal1, C.opal, C.pal2, C.pal3];
      return {
        step: 0.028, mat: 'scale',
        bones: { body: { p: [0, 0.95, 0] }, neck: { p: [0, 1.15, 0.28], parent: 'body' }, head: { p: [0, 1.5, 0.62], parent: 'neck' }, legL: { p: [-0.2, 0.86, -0.1], parent: 'body' }, legR: { p: [0.2, 0.86, -0.1], parent: 'body' }, armL: { p: [-0.19, 1.04, 0.26], parent: 'body' }, armR: { p: [0.19, 1.04, 0.26], parent: 'body' }, frillL: { p: [-0.1, 1.42, 0.52], parent: 'head' }, frillR: { p: [0.1, 1.42, 0.52], parent: 'head' }, tail: { p: [0, 0.88, -0.45], parent: 'body' }, tail2: { p: [0, 0.72, -1.15], parent: 'tail' }, tail3: { p: [0, 0.68, -1.7], parent: 'tail2' } },
        prims: [
          // growing up went to its legs. It runs upright over the scree so fast that the colours arrive after it does, and when it stops it opens its collar to see who noticed
          ell(C.skin, 0, 0.98, 0.1, 0.21, 0.23, 0.3, { b: 'body' }), ell(C.skin, 0, 0.9, -0.18, 0.2, 0.19, 0.26, { b: 'body', k: 0.12 }), cap(C.skin, [0, 1.08, 0.26], [0, 1.44, 0.54], 0.155, 0.11, { b: 'neck', k: 0.1 }), cap(C.belly, [0, 0.8, 0.02], [0, 1.0, 0.4], 0.12, 0.1, { paint: 1, soft: 0.04 }), cap(C.belly, [0, 1.05, 0.42], [0, 1.4, 0.68], 0.07, 0.07, { paint: 1, soft: 0.03 }),
          tube(C.skin, range(7, (i, t) => Sp(0.42 + t * 0.58)), [0.17, 0.14, 0.105, 0.08, 0.055, 0.035, 0.008], { b: ['body', 'tail', 'tail2', 'tail3', 'tail3'], m: 'scale', c2: C.skin2, seg: 30, sides: 11 }),
          // head: lean, alert, a casque of raw opal
          ell(C.skin, 0, 1.54, 0.66, 0.13, 0.12, 0.17, { b: 'head', k: 0.06 }), cap(C.skin, [0, 1.53, 0.76], [0, 1.48, 1.02], 0.1, 0.058, { b: 'head', k: 0.06 }), ell(C.belly, 0, 1.43, 0.84, 0.09, 0.04, 0.2, { paint: 1, soft: 0.02 }), both((s) => ell(C.skin, s * 0.095, 1.59, 0.7, 0.05, 0.05, 0.065, { b: 'head', k: 0.03 })),
          [[0, 1.63, 0.76, 0, 1.92, 0.42, 0.075], [0.05, 1.61, 0.66, 0.13, 1.82, 0.34, 0.05], [-0.05, 1.61, 0.66, -0.13, 1.82, 0.34, 0.05], [0, 1.58, 0.92, 0, 1.69, 0.8, 0.03]].map(([x, y, z, a, b, c, r], i) => gem(O[i], [x, y, z], [a, b, c], r, { b: 'head', m: 'irid', c2: C.pal3, sides: 6, emit: 0.12, tip: 0.55 })),
          // the collar: two fans on gold ribs
          both((s) => web(C.opal, range(6, (i, t) => { const a = 0.25 + t * 2.1, l = 0.5 - Math.abs(t - 0.45) * 0.24; return [[s * 0.09, 1.46 - t * 0.05, 0.56 - t * 0.02], [s * (0.1 + Math.sin(a) * l * 0.55), 1.47 + Math.cos(a) * l * 0.5, 0.44], [s * (0.1 + Math.sin(a) * l), 1.47 + Math.cos(a) * l, 0.42 - (1 - t) * 0.05]]; }), { b: 'frill' + L(s), m: 'irid', pal: [C.skin, C.pal1, C.opal, C.pal2, C.pal3], sag: 0.24, th: 0.014, seg: 8, sub: 3, rib: C.gold, ribR: 0.015, emit: 0.12 })),
          // a sail in small panes down the back
          range(13, (i, t) => { const u = 0.17 + t * 0.62, p = Sp(u), h = 0.2 * Math.sin(0.35 + t * 2.5) + 0.05, r = u < 0.42 ? 0.15 + u * 0.12 : 0.2 - (u - 0.42) * 0.28; return gem(O[i % 4], add(p, [0, r * 0.75, 0.04]), add(p, [0, r + h, -0.1 - h * 0.4]), 0.034, { b: u < 0.22 ? 'neck' : u < 0.47 ? 'body' : u < 0.62 ? 'tail' : 'tail2', up: [1, 0, 0], sides: 6, sx: 2.6, m: 'irid', c2: C.pal3, tip: 0.6, emit: 0.1 }); }),
          both((s) => range(9, (i) => { const u = 0.27 + i * 0.022, p = Sp(u), a = 0.75 + (i % 3) * 0.42; return orb(i % 3 ? C.spot : C.gold, add(p, [s * Math.sin(a) * 0.205, Math.cos(a) * 0.205 - 0.01, 0]), [0.022, 0.03, 0.036], { b: 'body', m: 'irid', sides: 8 }); })),
          both((s) => { const b = 'leg' + L(s), x = s * 0.24, q = 'arm' + L(s), e = [s * 0.27, 0.86, 0.3], h = [s * 0.22, 0.84, 0.52]; return [ell(C.skin, s * 0.19, 0.8, -0.1, 0.115, 0.22, 0.17, { b, k: 0.05, rot: [-0.4, 0, 0] }), cap(C.skin, [x, 0.7, 0.0], [x, 0.5, 0.12], 0.1, 0.068, { b, k: 0.05 }), cap(C.skin, [x, 0.5, 0.11], [x, 0.24, -0.13], 0.066, 0.042, { b, k: 0.03 }), cap(C.skin2, [x, 0.24, -0.13], [x, 0.055, 0.0], 0.042, 0.044, { b, k: 0.03 }),
            [-0.55, 0, 0.55].map((a, i) => [cap(C.skin2, [x, 0.05, 0.0], [x + Math.sin(a) * 0.17, 0.034, Math.cos(a) * 0.18], 0.036, 0.026, { b, k: 0.015 }), orb([C.g1, C.g2, C.g4][i], [x + Math.sin(a) * 0.19, 0.036, Math.cos(a) * 0.205], [0.042, 0.034, 0.045], { b, m: 'crystal', sides: 8, emit: 0.2 })]), halo(C.gold, [x, 0.29, -0.09], 0.056, 0.014, b, { f: [0, 1, 0.9], emit: 0, m: 'gloss', seg: 12, sides: 5 }),
            cap(C.skin, [s * 0.17, 1.02, 0.24], e, 0.062, 0.046, { b: q, k: 0.03 }), cap(C.skin, e, h, 0.045, 0.034, { b: q, k: 0.02 }), [-1, 0, 1].map((k) => [tube(C.skin2, [h, add(h, [k * 0.035, -0.02, 0.06])], [0.02, 0.016], { b: q, sides: 6, seg: 2 }), orb([C.g3, C.g2, C.g1][k + 1], add(h, [k * 0.04, -0.026, 0.075]), 0.026, { b: q, m: 'crystal', sides: 7, emit: 0.2 })])]; }),
          crystals([C.pal1, C.opal, C.pal2], Sp(0.985), [0.35, 0.7, -0.6], 0.26, 5, 'tail3', { fat: 0.16, c2: C.pal3, gem: { m: 'irid' } }),
        ],
        decals: [eyes('head', [0, 1.575, 0.74], 1.15, 0.08, 0.052, { style: 'jewel', iris: '#e0508a', iris2: '#ffd08a', wide: 1.1, lid: 0.22, lidC: '#2f86a0', tilt: -0.2 }), mouthLine('head', [0, 1.475, 0.86], -0.02, [[-0.075, 0.02], [-0.03, 0], [0.03, 0], [0.075, 0.02]], 0.006, '#1f4a66')],
      };
    },
  },
  basilustre: {
    element: 'crystal', stage: 3, plan: 'quad', speed: 2.2, habitat: ['rock', 'scorch', 'path'], awake: 'any', evo: { by: 'grow' },
    colors: { skin: '#2f6f9a', skin2: '#241f5e', belly: '#f6dcae', belly2: '#b98a4a', opal: '#f5f2ff', pal1: '#ff9ed2', pal2: '#8ff0d8', pal3: '#a094ff', pal4: '#ffd98a', gold: '#f0b43e', gold2: '#8a5418', gold3: '#ffe39a', claw: '#f3e2c0', claw2: '#5a3a2a', gaze: '#d8fff6', dark: '#17123a' },
    build: (C) => {
      const Sp = spline([[0, 1.72, 1.62], [0, 1.62, 1.28], [0, 1.18, 0.98], [0, 0.98, 0.5], [0, 0.94, -0.05], [0, 0.9, -0.6], [0.06, 0.74, -1.15], [0.28, 0.48, -1.7], [0.72, 0.3, -2.1], [1.22, 0.24, -2.08], [1.5, 0.26, -1.72]]), O = [C.pal1, C.opal, C.pal2, C.pal3, C.pal4];
      const rr = (u) => { const T = [0.14, 0.2, 0.31, 0.4, 0.42, 0.37, 0.27, 0.19, 0.13, 0.085, 0.02], x = Math.min(9.999, u * 10), i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i); };
      const bn = (u) => (u < 0.2 ? 'neck' : u < 0.52 ? 'body' : u < 0.64 ? 'tail' : u < 0.78 ? 'tail2' : 'tail3');
      const LG = [['legFL', -1, 0.72, 0], ['legFR', 1, 0.72, 0], ['leg2L', -1, 0.24, 1], ['leg2R', 1, 0.24, 1], ['leg3L', -1, -0.24, 2], ['leg3R', 1, -0.24, 2], ['legBL', -1, -0.7, 3], ['legBR', 1, -0.7, 3]];
      return {
        step: 0.036, mat: 'scale',
        bones: { ...quadRig(0.34, 0.85, 0.72, -0.7, [0, 0.95, 0]), leg2L: { p: [-0.36, 0.85, 0.24], parent: 'body', mo: ['x', 0.03, 2.1, 0.8] }, leg2R: { p: [0.36, 0.85, 0.24], parent: 'body', mo: ['x', 0.03, 2.1, 3.94] }, leg3L: { p: [-0.36, 0.85, -0.24], parent: 'body', mo: ['x', 0.03, 2.1, 3.94] }, leg3R: { p: [0.36, 0.85, -0.24], parent: 'body', mo: ['x', 0.03, 2.1, 0.8] }, neck: { p: [0, 1.15, 0.95], parent: 'body' }, head: { p: [0, 1.72, 1.55], parent: 'neck' }, jaw: { p: [0, 1.62, 1.62], parent: 'head', mo: ['x', 0.04, 0.9] }, tail: { p: [0, 0.86, -0.85], parent: 'body' }, tail2: { p: [0.2, 0.55, -1.55], parent: 'tail' }, tail3: { p: [0.85, 0.3, -2.12], parent: 'tail2' } },
        prims: [
          // eight legs, a crown nobody gave it, and a look that turns moss to glass. It learned to keep its gold lids half shut, because it likes company. The glass flowers in the high valley were a mistake, and it is sorry about them
          tube(C.skin, range(21, (i, t) => Sp(0.02 + t * 0.98)), (t) => rr(0.02 + t * 0.98), { b: ['neck', 'neck', 'body', 'body', 'body', 'tail', 'tail2', 'tail3', 'tail3'], m: 'scale', c2: C.skin2, seg: 52, sides: 13, flat: 0.88 }),
          // belly plates of old gold, down the throat and between the legs
          range(17, (i, t) => { const u = 0.075 + t * 0.47, p = Sp(u), q = Sp(u + 0.012), T = unit(add(q, p, -1)), D = unit(cross(T, [1, 0, 0])), d = D[1] < 0 || (Math.abs(D[1]) < 0.3 && D[2] > 0) ? D : [-D[0], -D[1], -D[2]], r = rr(u); return blade(i % 2 ? C.belly : C.gold3, add(add(p, d, r * 0.86), T, -0.1), add(add(p, d, r * 0.95), T, 0.13), r * 0.74, { shape: (v) => Math.pow(Math.sin(Math.PI * (0.15 + v * 0.8)), 0.4), n: d, b: bn(u), m: 'gloss', c2: C.belly2, th: 0.03, seg: 5, cup: -0.24 }); }),
          // back: rows of overlapping opals set in gold
          range(26, (i, t) => { const u = 0.14 + t * 0.72, p = Sp(u), T = unit(add(Sp(u + 0.01), p, -1)), X = unit(cross([0, 1, 0], T)), U = cross(T, X), r = rr(u); return range(5, (j, v) => { const a = (-1.15 + 2.3 * v) * (i % 2 ? 1 : 0.82), e = [0, 1, 2].map((m) => U[m] * Math.cos(a) * 0.9 + X[m] * Math.sin(a)), w = r * 0.42, g = (i + j) % 5 === 4; return j === 2 && i % 2 === 0 ? null : gem(g ? C.gold : O[(i * 2 + j) % 5], add(p, e, r * 0.93), add(add(p, e, r * 1.1), T, r * 0.62), w * 0.3, { up: e, sx: 3, sides: 5, tip: 0.55, b: bn(u), m: g ? 'gloss' : 'irid', c2: C.pal3, g: [0.4, 1.4], emit: 0.08 }); }); }),
          // the sail: a church window between gold ribs
          web(C.opal, range(15, (i, t) => { const u = 0.17 + t * 0.4, p = Sp(u), h = 0.28 + 0.62 * Math.pow(Math.sin(0.25 + t * 2.7), 1.2), r = rr(u) * 0.88; return [add(p, [0, r * 0.85, 0]), add(p, [0, r + h * 0.5, -0.05 - h * 0.12]), add(p, [0, r + h, -0.1 - h * 0.42])]; }), { b: 'body', m: 'irid', pal: [C.pal3, C.pal1, C.pal4, C.pal2, C.opal], sag: 0.2, th: 0.016, seg: 8, sub: 3, rib: C.gold, ribR: 0.021, emit: 0.14 }),
          // head of a king: broad, still, a beak of horn
          ell(C.skin, 0, 1.76, 1.6, 0.235, 0.18, 0.27, { b: 'head', k: 0.08 }), cap(C.skin, [0, 1.75, 1.78], [0, 1.68, 2.16], 0.165, 0.09, { b: 'head', k: 0.08, c2: C.belly }), both((s) => ell(C.skin, s * 0.15, 1.68, 1.58, 0.13, 0.13, 0.19, { b: 'head', k: 0.06 })), ell(C.dark, 0, 1.605, 1.98, 0.12, 0.026, 0.24, { sub: 1, k: 0.015, b: 'head' }), cap(C.belly, [0, 1.59, 1.66], [0, 1.565, 2.08], 0.135, 0.07, { b: 'jaw', k: 0.02 }),
          both((s) => [tube(C.claw, [[s * 0.085, 1.65, 2.12], [s * 0.088, 1.54, 2.13]], [0.022, 0.003], { b: 'head', m: 'gloss', sides: 6, seg: 3 }), tube(C.claw, [[s * 0.11, 1.65, 1.98], [s * 0.115, 1.57, 1.99]], [0.016, 0.003], { b: 'head', m: 'gloss', sides: 6, seg: 3 }), orb(C.dark, [s * 0.05, 1.735, 2.215], [0.014, 0.012, 0.016], { b: 'head', sides: 7 }),
            // the lids: gold leaf over each eye, rays going back to the crown
            blade(C.gold, [s * 0.11, 1.86, 1.92], [s * 0.27, 1.92, 1.42], 0.085, { shape: 'leaf', n: [s * 0.7, 1, 0.25], b: 'head', m: 'gloss', c2: C.gold2, th: 0.03, bow: 0.06 }), blade(C.gold3, [s * 0.225, 1.7, 1.78], [s * 0.3, 1.64, 1.34], 0.07, { shape: 'leaf', n: [s, 0.1, 0], b: 'head', m: 'gloss', c2: C.gold2, th: 0.025 })]),
          // the crown grew: nine points, an opal on every other one
          range(9, (i, t) => { const a = -1.5 + t * 3, h = 0.52 - Math.abs(t - 0.5) * 0.5, p = [Math.sin(a) * 0.19, 1.84 + Math.cos(a) * 0.07, 1.46 - Math.cos(a) * 0.02]; return [gem(C.gold, p, add(p, [Math.sin(a) * h * 0.95, h * 0.55 + Math.cos(a) * h * 0.5, -h * 0.42]), 0.04, { b: 'head', m: 'gloss', c2: C.gold3, sides: 5, up: [0, 0, 1], sx: 1.7, tip: 0.25 }), i % 2 ? null : orb(O[i / 2 % 5], add(p, [Math.sin(a) * h * 0.5, h * 0.29 + Math.cos(a) * h * 0.26, -h * 0.16]), [0.032, 0.032, 0.045], { b: 'head', m: 'irid', emit: 0.25, sides: 9 })]; }),
          gem(C.gaze, [0, 1.87, 1.83], [0, 1.965, 1.72], 0.055, { b: 'head', m: 'crystal', cut: 'double', emit: 0.7, c2: C.pal2, sides: 6 }),
          both((s) => web(C.opal, range(6, (i, t) => { const a = 0.95 + t * 1.45, l = 0.5 - Math.abs(t - 0.4) * 0.3; return [[s * 0.2, 1.68 - t * 0.06, 1.42 - t * 0.02], [s * (0.2 + Math.sin(a) * l * 0.55), 1.68 + Math.cos(a) * l * 0.5, 1.26], [s * (0.2 + Math.sin(a) * l), 1.68 + Math.cos(a) * l, 1.16]]; }), { b: 'head', m: 'irid', pal: [C.skin, C.pal3, C.pal1, C.pal4, C.pal2], sag: 0.26, th: 0.016, seg: 8, sub: 3, rib: C.gold, ribR: 0.017, emit: 0.12 })),
          // eight legs, set wide, moving in a wave
          LG.map(([b, s, z, i]) => { const dz = [0.16, 0.05, -0.07, -0.2][i], k = [s * (0.72 - Math.abs(i - 1.5) * 0.03), 0.8, z + dz], f = [s * (0.86 - Math.abs(i - 1.5) * 0.03), 0.09, z + dz * 1.8], big = i === 0 || i === 3 ? 1 : 0.86; return [cap(C.skin, [s * 0.28, 0.9, z], k, 0.165 * big, 0.105 * big, { b, k: 0.08 }), cap(C.skin, k, f, 0.102 * big, 0.07, { b, k: 0.04, c2: C.skin2 }), halo(C.gold, lerp3(k, f, 0.55), 0.097 * big, 0.022, b, { f: unit(add(f, k, -1)), emit: 0, m: 'gloss', seg: 14, sides: 5 }), gem(C.gold, add(k, [s * 0.03, -0.03, 0]), add(k, [s * 0.17, 0.2, -0.04]), 0.05, { b, m: 'gloss', c2: C.gold3, sides: 5, tip: 0.3 }), ell(C.skin2, f[0], 0.07, f[2] + 0.03, 0.085, 0.06, 0.1, { b, k: 0.03 }),
            [-0.6, 0, 0.6].map((a, j) => { const q = a + s * 0.45, p = [f[0] + Math.sin(q) * 0.15, 0.06, f[2] + 0.03 + Math.cos(q) * 0.16]; return [cap(C.skin2, [f[0], 0.06, f[2] + 0.03], p, 0.04, 0.034, { b, k: 0.015 }), orb(O[(i + j) % 5], p, [0.052, 0.046, 0.052], { b, m: 'irid', sides: 8, emit: 0.12 }), tube(C.claw, [add(p, [0, 0.01, 0]), add(p, [Math.sin(q) * 0.09, 0.012, Math.cos(q) * 0.09]), add(p, [Math.sin(q) * 0.13, -0.055, Math.cos(q) * 0.13])], [0.028, 0.02, 0.002], { b, m: 'gloss', c2: C.claw2, sides: 6 })]; })]; }),
          // the tail ends in a flower of blades
          crystals([C.pal1, C.opal, C.pal2, C.pal4], Sp(0.985), [0.35, 0.5, 0.75], 0.5, 8, 'tail3', { fat: 0.13, c2: C.pal3, spread: 0.8, gem: { m: 'irid' } }),
        ],
        decals: [eyes('head', [0, 1.79, 1.74], 1.05, 0.06, 0.062, { style: 'beast', white: '#d8fff2', iris: '#ff7fc0', pupil: '#1a1240', lid: 0.4, lidC: '#f0b43e', tilt: -0.2, wide: 1.25 })],
      };
    },
  },
};
