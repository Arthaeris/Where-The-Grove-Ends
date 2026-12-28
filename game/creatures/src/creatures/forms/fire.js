/* Project Wonder — creatures/forms/fire.js : the creatures of fire */
import { ell, cap, tor, both, tube, blade, web, gem, lathe, orb, L, eyes, cheeks, nose, smile, mouthLine, fang, chain, add, lerp3, range, ringOf, mir, rnd, unit, quadRig, bipedRig, legs4, paw, leg, talon, wingF, ruff, tufts, halo, starGem, crystals, flames, rope, trunk, beastLeg } from '../parts.js';

// a flat ribbon along points; its flat side faces up
const ribbon = (c, pts, w, up, o = {}) => tube(c, pts, w, { flat: 0.14, up, sides: 8, cap: 0, ...o });
// flakes, scales or petals laid over an egg like the scales of a cone. rows: [elevation, count, length, width, lift]; skip(dir) leaves a gap
const cone = (c, at, r, rows, o = {}) => rows.map(([el, n, len, w, lift = 0.25], k) => ringOf(n, (a, i) => {
  const d = [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)]; if (o.skip && o.skip(d)) return null;
  const p = [at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2]], t = [Math.sin(a) * Math.sin(el), -Math.cos(el), Math.cos(a) * Math.sin(el)], n1 = unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]]);
  const { skip, flip, ...rest } = o, f = flip ? -1 : 1; return blade(Array.isArray(c) ? c[(i * 3 + k) % c.length] : c, add(p, n1, 0.004), add(add(p, t, len * f), n1, len * lift), w, { shape: 'petal', n: n1, seg: 7, th: 0.012, ...rest }); }, k % 2 ? Math.PI / n : 0));
// a curved plate over the back: from z0 to z1, an arch of radii [x, y] round height y, open below
const arch = (c, y, z0, z1, r0, r1, o = {}) => { const a = o.a || 1.9, bul = o.bulge ?? 0.03, { a: _a, bulge: _b, ...rest } = o; return web(c, range(13, (i, t) => { const q = -a + 2 * a * t, s = Math.sin(q), k = Math.cos(q); return [0, 0.34, 0.7, 1].map((u) => { const m = Math.sin(u * Math.PI) * bul + (u === 1 ? -0.01 : 0), rx = r0[0] + (r1[0] - r0[0]) * u + m, ry = r0[1] + (r1[1] - r0[1]) * u + m; return [s * rx, y + k * ry, z0 + (z1 - z0) * u]; }); }), { round: 1, sag: 0, th: 0.045, seg: 6, sub: 2, m: 'stone', ...rest }); };

// the same shapes, k times as large round the point o, then moved by t
const xf = (list, k, o, t = [0, 0, 0]) => { const P = (p) => p && [0, 1, 2].map((i) => o[i] + (p[i] - o[i]) * k + t[i]), S = (r) => (typeof r === 'function' ? (x) => r(x) * k : Array.isArray(r) ? r.map((v) => v * k) : r === undefined ? r : r * k);
  return [list].flat(9).filter(Boolean).map((q) => { const n = { ...q }; for (const f of ['p', 'pa', 'pb', 'a', 'bb', 'at', 'o']) if (Array.isArray(n[f])) n[f] = P(n[f]); for (const f of ['r', 'r1', 'r2', 'R', 'rt', 'h', 'rr', 'k', 'soft', 'rough', 'w', 'th', 'ribR', 'size', 't', 'u', 'v', 'lift']) if (n[f] !== undefined && !(f === 't' && n.t < 5 && !n.kind) && !(f === 'w' && q.piece === undefined && !q.kind)) n[f] = S(n[f]);
    if (q.kind && n.pts) n.pts = n.pts.map((a) => S(a)); else if (n.pts) n.pts = n.pts.map(P); if (n.ribs) n.ribs = n.ribs.map((r) => r.map(P)); if (n.prof) n.prof = n.prof.map(([r, h]) => [r * k, h]); if (q.freq) n.freq = q.freq / k; return n; }); };

// the same creature with cheaper small rings and beads
const slim = (l) => [l].flat(9).filter(Boolean).map((q) => (q.piece === 'tube' && q.seg === 48 ? { ...q, seg: 24, sides: Math.min(6, q.sides || 6) } : q.piece === 'orb' && !q.sides ? { ...q, sides: 9 } : q));

export const FORMS = {
  ashlet: {
    element: 'fire', stage: 1, plan: 'hop', speed: 1.8, habitat: ['scorch', 'rock', 'path'], awake: 'any', next: ['phoenara', 'sootshrike'],
    colors: { ash: '#a39ba3', ash2: '#d6cfd2', ash3: '#6f6672', ember: '#ff7a1f', hot: '#ffd04a', chick: '#f5732c', chick2: '#c93a1c', beak: '#ffc23a', foot: '#e8852c' },
    build: (C) => {
      const c0 = [0, 0.38, -0.01], skip = (d) => d[2] > 0.6 && Math.abs(d[0]) < 0.74 && d[1] < 0.6;
      return {
        bones: { body: { p: [0, 0.3, 0] }, footL: { p: [-0.1, 0.12, 0.03], parent: 'body' }, footR: { p: [0.1, 0.12, 0.03], parent: 'body' }, armL: { p: [-0.27, 0.36, 0.02], parent: 'body' }, armR: { p: [0.27, 0.36, 0.02], parent: 'body' }, tuft: { p: [0, 0.66, 0], parent: 'body' }, tuft2: { p: [0.02, 0.86, -0.04], parent: 'tuft', mo: ['z', 0.14, 2.3] } },
        mat: 'stone',
        prims: [
          // a ball of ash flakes with a chick inside that hasn't dared to come out: you see its eyes, its beak and one ember feather
          ell(C.ash3, ...c0, 0.29, 0.29, 0.28, { b: 'body', c2: C.ash, m: 'cloud' }),
          ell(C.ember, 0, 0.36, 0.24, 0.205, 0.175, 0.15, { sub: 1, k: 0.02 }), ell(C.ember, 0, 0.36, 0.22, 0.225, 0.195, 0.17, { paint: 1, soft: 0.03, emit: 0.55 }),
          ell(C.chick, 0, 0.36, 0.1, 0.2, 0.17, 0.165, { b: 'body', k: 0.01, m: 'fur', c2: C.chick2, gr: [0.45, 1.05] }), both((s) => ell(C.hot, s * 0.12, 0.29, 0.2, 0.07, 0.055, 0.06, { paint: 1, soft: 0.03 })),
          cone([C.ash, C.ash2, C.ash], c0, [0.285, 0.285, 0.275], [[-0.75, 9, 0.12, 0.085, 0.3], [-0.3, 12, 0.17, 0.095, 0.25], [0.15, 12, 0.18, 0.1, 0.22], [0.6, 10, 0.18, 0.1, 0.2], [1.02, 7, 0.17, 0.095, 0.08], [1.35, 5, 0.15, 0.085, 0.0]], { b: 'body', skip, m: 'cloud', rim: C.ash3, rimU: 0.95, th: 0.016, seg: 5 }),
          // the opening: flakes curling back, their edges still aglow
          ruff(C.ember, [0, 0.365, 0.2], [0, 0, 1], { n: 12, r0: 0.165, sy: 0.88, len: 0.15, w: 0.072, lay: 0.12, shape: (t) => (t < 0.55 ? 0.8 + 0.36 * t : 1 - Math.pow((t - 0.55) / 0.45, 1.5)), b: 'body', m: 'cloud', th: 0.018, curl: -0.2, jit: 0.16, seed: 11, emit: 0.75, emit2: 0, c2: C.ash2, g: [0.12, 0.5] }),
          gem(C.beak, [0, 0.335, 0.24], [0, 0.315, 0.345], 0.044, { sides: 6, cut: 'point', tip: 0.1, sx: 1.25, b: 'body', m: 'gloss', c2: C.foot }),
          // little wings of ash
          both((s) => [blade(C.ash2, [s * 0.26, 0.42, 0.02], [s * 0.47, 0.32, -0.04], 0.085, { shape: 'petal', n: [s * 0.4, 1, 0.3], b: 'arm' + L(s), m: 'cloud', rim: C.ember, rimE: 0.6, th: 0.02, curl: 0.2 }), blade(C.ash, [s * 0.26, 0.36, 0.01], [s * 0.41, 0.23, -0.02], 0.07, { shape: 'petal', n: [s * 0.4, 1, 0.3], b: 'arm' + L(s), m: 'cloud', th: 0.02 })]),
          // the ember feather
          ribbon(C.ember, [[0, 0.63, 0.0], [0.0, 0.78, -0.02], [0.07, 0.92, 0.0], [0.18, 0.96, 0.03], [0.25, 0.88, 0.05], [0.2, 0.82, 0.05]], [0.014, 0.05, 0.058, 0.045, 0.026, 0.002], [0.8, 0.2, 0.6], { b: ['tuft', 'tuft2', 'tuft2'], c2: C.hot, emit: 0.5, emit2: 1.0, flat: 0.25, seg: 18 }),
          blade(C.ember, [0, 0.64, -0.02], [-0.1, 0.8, -0.02], 0.035, { shape: 'flame', b: 'tuft', emit: 0.6, c2: C.hot, n: [0, 0, 1], sweep: 0.15 }),
          both((s) => [cap(C.foot, [s * 0.1, 0.15, 0.03], [s * 0.1, 0.06, 0.04], 0.03, 0.024, { b: 'foot' + L(s), k: 0.02, m: 'scale' }), talon(C.foot, [s * 0.1, 0.05, 0.03], 0.095, 'foot' + L(s), C.ash3)]),
        ],
        decals: [eyes('body', [0, 0.375, 0.12], 0.72, 0.1, 0.068, { style: 'jewel', iris: '#8a3410', iris2: '#ffc85a', wide: 0.84, c: '#2a0f12' })],
      };
    },
  },

  phoenara: {
    element: 'fire', stage: 2, plan: 'fly', flap: 'z', glide: true, speed: 3.4, habitat: ['rock', 'meadow', 'scorch'], awake: 'day', evo: { by: 'joy', need: 'happiness' },
    colors: { body: '#f4583a', body2: '#a8204e', gold: '#ffc233', cream: '#fff0c9', plum: '#5e1c5c', rose: '#ff7d6a', hot: '#ffdf70', ash: '#cfc6cc', beak: '#ffcf57', claw: '#5b2740' },
    build: (C) => {
      const bones = { body: { p: [0, 1.25, 0] }, neck: { p: [0, 1.5, 0.12], parent: 'body' }, head: { p: [0, 1.86, 0.24], parent: 'neck' }, crest: { p: [0, 1.95, 0.18], parent: 'head', mo: ['x', 0.05, 1.8] } };
      both((s) => { bones['wing' + L(s)] = { p: [s * 0.14, 1.46, 0], parent: 'body' }; bones['wing' + L(s) + '2'] = { p: [s * 0.86, 1.92, -0.08], parent: 'wing' + L(s) }; bones['leg' + L(s)] = { p: [s * 0.08, 1.05, 0.02], parent: 'body' }; });
      const T = [-2, -1, 0, 1, 2].map((k) => { const m = Math.abs(k); return [k, [[k * 0.03, 1.08, -0.2], [k * 0.1, 0.78, -0.42], [k * 0.27, 0.46 + m * 0.05, -0.66], [k * 0.46, 0.45 + m * 0.12, -1.0 + m * 0.14], [k * 0.62, 0.8 + m * 0.07, -1.3 + m * 0.24]]]; });
      T.forEach(([k, p], i) => { bones['q' + i] = { p: p[0], parent: 'body', mo: ['x', 0.07, 1.3, i * 0.7, 0.3] }; bones['q' + i + 'b'] = { p: p[2], parent: 'q' + i, mo: [['x', 0.12, 1.7, i * 0.9], ['y', 0.1, 1.2, i]] }; });
      const J = { sh: [0.13, 1.46, 0.02], el: [0.5, 1.72, -0.06], wr: [0.86, 1.94, -0.06], tip: [1.22, 2.36, -0.14] };
      return {
        bones, mat: 'fur',
        prims: [
          // the ash has fallen off: a bird of the first light, plum of the night on its back, gold of the day at its tips, a sun rising behind its head
          ell(C.body, 0, 1.24, 0, 0.17, 0.27, 0.19, { b: 'body', rot: [-0.45, 0, 0], c2: C.body2, gd: [0, 0.2, -1], gr: [0.45, 0.95] }), cap(C.body, [0, 1.12, -0.08], [0, 0.98, -0.24], 0.13, 0.06, { b: 'body', k: 0.1, c2: C.body2 }),
          chain(C.body, [[0, 1.4, 0.06], [0, 1.57, 0.18], [0, 1.74, 0.15], [0, 1.88, 0.22]], 0.14, 0.066, (i) => ({ b: i ? 'neck' : 'body', k: 0.08 })), ell(C.body, 0, 1.91, 0.255, 0.112, 0.108, 0.13, { b: 'head', k: 0.06 }),
          ell(C.gold, 0, 1.3, 0.2, 0.13, 0.26, 0.13, { paint: 1, soft: 0.08, rough: 0.03 }), ell(C.gold, 0, 1.6, 0.27, 0.08, 0.2, 0.1, { paint: 1, soft: 0.06, rough: 0.02 }), ell(C.cream, 0, 1.87, 0.36, 0.1, 0.045, 0.07, { paint: 1, soft: 0.02 }), both((s) => cap(C.plum, [s * 0.09, 1.915, 0.37], [s * 0.12, 1.97, 0.18], 0.03, 0.012, { paint: 1, soft: 0.008 })),
          tube(C.beak, [[0, 1.9, 0.35], [0, 1.895, 0.44], [0, 1.86, 0.51], [0, 1.815, 0.525]], [0.05, 0.04, 0.022, 0.002], { b: 'head', m: 'gloss', c2: C.body }), tube(C.beak, [[0, 1.865, 0.35], [0, 1.85, 0.44]], [0.035, 0.006], { b: 'head', m: 'gloss' }),
          // the sun behind its head: long rays, and the first ember feather in the middle
          range(9, (i, t) => { const a = -1.15 + t * 2.3, l = 0.24 + 0.16 * Math.cos(a), k = i % 2; return blade(k ? C.gold : C.body, [Math.sin(a) * 0.05, 1.95 + Math.cos(a) * 0.05, 0.17], [Math.sin(a) * l * 1.15, 1.95 + Math.cos(a) * l * 1.15, 0.02 - Math.cos(a) * 0.08], 0.034, { shape: 'leaf', n: [0, 0.2, 1], c2: C.hot, emit: 0.1, emit2: 0.75, g: [0.3, 1], b: 'crest', th: 0.01 }); }),
          range(9, (i, t) => { const a = -1.15 + t * 2.3, l = 0.24 + 0.16 * Math.cos(a); return i % 2 ? null : orb(C.hot, [Math.sin(a) * l * 1.2, 1.95 + Math.cos(a) * l * 1.2, 0.015 - Math.cos(a) * 0.08], 0.022, { b: 'crest', emit: 0.95, sides: 10 }); }),
          // the breast: three rows of petal feathers; between them the last ash of the egg
          ruff([C.ash, C.cream], [0, 1.47, 0.1], [0, 0.9, 0.42], { n: 13, r0: 0.1, len: 0.2, w: 0.05, lay: 0.78, shape: 'feather', b: 'body', m: 'cloud', a0: 1.4, a1: 4.9 }), ruff([C.gold, C.rose], [0, 1.37, 0.08], [0, 0.85, 0.5], { n: 13, r0: 0.13, len: 0.22, w: 0.058, lay: 0.85, shape: 'feather', b: 'body', a0: 1.3, a1: 5.0, c2: C.body }),
          // wings: the whole morning sky
          both((s) => wingF(s, J, { c: C.body, c2: C.hot, cov: C.body2, cov2: C.rose, cov3: C.plum, arm: C.plum, n: 13, len: 0.82, back: [0.12, -1, -0.28], up: [0, 0.3, 1], b: ['wing' + L(s), 'wing' + L(s) + '2'], emit2: 0.55, g: [0.35, 0.95], r: 0.06 })),
          // five ribbons for a tail, each with a small sun at its end
          T.map(([k, p], i) => { const b = ['q' + i, 'q' + i, 'q' + i + 'b', 'q' + i + 'b'], m = Math.abs(k), e = p[4]; return [ribbon(k % 2 ? C.rose : C.body, p, (t) => 0.02 + 0.055 * Math.sin(Math.min(1, t * 1.05) * Math.PI) + 0.012 * t, [0, 0.7, -0.7], { b, c2: C.gold, g: [0.3, 1], emit2: 0.45, seg: 26 }),
            ribbon(C.plum, p.map((q) => add(q, [0, 0.012, -0.012])), (t) => 0.026 * Math.sin(Math.min(1, t * 1.3 + 0.05) * Math.PI) + 0.002, [0, 0.7, -0.7], { b, seg: 26, flat: 0.3 }),
            ringOf(8, (a) => blade(C.gold, e, add(e, [Math.sin(a) * 0.115, Math.cos(a) * 0.115, 0]), 0.032, { shape: 'flame', n: [0, 0, 1], b: 'q' + i + 'b', c2: C.hot, emit: 0.5, emit2: 0.9, th: 0.012 })), orb(C.hot, e, [0.045, 0.045, 0.028], { b: 'q' + i + 'b', emit: 0.9, sides: 12 })]; }),
          both((s) => [cap(C.body2, [s * 0.08, 1.08, 0.0], [s * 0.09, 0.94, 0.06], 0.075, 0.035, { b: 'leg' + L(s), k: 0.05 }), cap(C.beak, [s * 0.09, 0.94, 0.06], [s * 0.09, 0.82, 0.0], 0.026, 0.02, { b: 'leg' + L(s), m: 'scale' }), [-0.4, 0, 0.4].map((a) => tube(C.beak, [[s * 0.09, 0.82, 0], [s * 0.09 + a * 0.08, 0.76, 0.05], [s * 0.09 + a * 0.1, 0.7, 0.03]], [0.018, 0.017, 0.002], { b: 'leg' + L(s), c2: C.claw, m: 'gloss', sides: 6 }))]),
        ],
        decals: [eyes('head', [0, 1.92, 0.25], 0.85, 0.06, 0.036, { style: 'jewel', iris: '#ff9a1f', iris2: '#fff2a0', lash: C.plum, wide: 0.95, slant: 0.2 })],
      };
    },
  },

  sootshrike: {
    element: 'fire', stage: 2, plan: 'biped', speed: 3.2, habitat: ['scorch', 'rock', 'forest'], awake: 'any', evo: { by: 'frustration', need: 'frustration' },
    colors: { coal: '#2a2329', coal2: '#121016', ash: '#9b929b', ash2: '#5e5660', ember: '#ff5a14', hot: '#ffbf3d', iron: '#6d6a78', iron2: '#2d2b36', beakdark: '#1a171e', bill: '#857e90' },
    build: (C) => {
      const bones = bipedRig(0.13, 0.62, [0, 0.8, 0], [0.3, 1.1, 0], { head: { p: [0, 1.24, 0.24], parent: 'body' }, wingL: { p: [-0.2, 1.12, 0.04], parent: 'body', mo: ['y', 0.04, 1.4] }, wingR: { p: [0.2, 1.12, 0.04], parent: 'body', mo: ['y', -0.04, 1.4] }, tail: { p: [0, 0.76, -0.34], parent: 'body' }, tuft: { p: [0, 1.5, 0.2], parent: 'head' } });
      const crack = (c, a, b, w = 0.012) => { const R = rnd(a[0] * 100 + a[1] * 37 + b[2] * 11), m = lerp3(a, b, 0.35), n = lerp3(a, b, 0.7); return tube(c, [a, add(m, [(R() - 0.5) * 0.07, 0.02, (R() - 0.5) * 0.05]), add(n, [(R() - 0.5) * 0.07, -0.02, (R() - 0.5) * 0.05]), b], [w * 0.4, w, w, w * 0.2], { b: 'body', emit: 1, sides: 5, seg: 10 }); };
      return {
        bones, mat: 'stone',
        prims: [
          // the chick was left in its shell too long: a butcher bird of coal. The hole in the ash is a furnace door now, and it wears a wreath of iron thorns
          ell(C.coal, 0, 0.86, 0.02, 0.23, 0.32, 0.25, { b: 'body', rot: [0.5, 0, 0], c2: C.coal2 }), ell(C.coal, 0, 1.0, 0.12, 0.26, 0.24, 0.215, { b: 'body', k: 0.1 }), both((s) => ell(C.coal, s * 0.2, 1.08, 0.06, 0.12, 0.17, 0.16, { b: 'body', k: 0.06 })), cap(C.coal, [0, 0.8, -0.18], [0, 0.72, -0.4], 0.14, 0.07, { b: 'body', k: 0.08 }),
          cap(C.coal, [0, 1.12, 0.14], [0, 1.28, 0.22], 0.16, 0.14, { b: 'body', k: 0.08 }), ell(C.ash, 0, 1.36, 0.24, 0.165, 0.125, 0.22, { b: 'head', k: 0.06, m: 'cloud', c2: C.ash2, gd: [0, 0.3, -1] }), both((s) => gem(C.ash2, [s * 0.055, 1.4, 0.47], [s * 0.2, 1.475, 0.2], 0.036, { sides: 5, sx: 1.7, up: [s * 0.4, 1, 0.1], tip: s > 0 ? 0.15 : 0.55, b: 'head', m: 'stone', c2: C.coal2 })),
          // coal splinters for feathers
          cone([C.coal, C.coal2, C.ash2], [0, 0.92, 0.02], [0.22, 0.28, 0.23], [[0.75, 11, 0.27, 0.07, 0.16], [0.35, 13, 0.27, 0.075, 0.14], [-0.1, 13, 0.24, 0.07, 0.14], [-0.5, 11, 0.2, 0.065, 0.14]], { b: 'body', shape: 'sword', m: 'stone', c2: C.coal2, skip: (d) => d[2] > 0.72 }),
          // a shrike's black mask
          both((s) => ell(C.coal2, s * 0.13, 1.345, 0.36, 0.13, 0.06, 0.2, { paint: 1, soft: 0.01, rot: [0.1, s * 0.3, 0] })), ell(C.coal, 0, 1.2, 0.26, 0.2, 0.1, 0.2, { paint: 1, soft: 0.03 }),
          tube(C.bill, [[0, 1.355, 0.36], [0, 1.365, 0.5], [0, 1.325, 0.65], [0, 1.2, 0.685]], [0.098, 0.084, 0.055, 0.003], { b: 'head', m: 'horn', c2: C.beakdark, g: [0.3, 0.8], flat: 1.25 }), tube(C.bill, [[0, 1.29, 0.38], [0, 1.265, 0.48], [0, 1.265, 0.56]], [0.06, 0.045, 0.004], { b: 'head', m: 'horn' }), both((s) => gem(C.iron, [s * 0.05, 1.33, 0.565], [s * 0.05, 1.245, 0.585], 0.018, { sides: 4, tip: 0.05, b: 'head', m: 'horn' })), tube(C.ember, [[0, 1.31, 0.42], [0, 1.3, 0.53]], [0.05, 0.02], { b: 'head', emit: 0.9 }),
          // brows and nape of splinters
          both((s) => range(4, (i) => gem(i % 2 ? C.ash2 : C.coal, [s * (0.08 + i * 0.022), 1.47 - i * 0.045, 0.24 - i * 0.03], [s * (0.13 + i * 0.075), 1.64 - i * 0.1, -0.1 - i * 0.02], 0.038, { sides: 4, tip: 0.2, b: 'head', m: 'stone' }))),
          blade(C.ember, [0, 1.47, 0.24], [0, 1.82, 0.04], 0.052, { shape: 'flame', n: [1, 0, 0.3], b: 'tuft', c2: C.hot, emit: 0.7, emit2: 1, sweep: 0.2, th: 0.03 }),
          // the furnace in its breast, seen through bars of coal
          ell(C.hot, 0, 0.93, 0.25, 0.105, 0.14, 0.1, { b: 'body', k: 0.01, emit: 0.9, c2: C.ember, gr: [0.2, 0.9] }),
          range(4, (i, t) => { const y = 1.04 - t * 0.24, w = 0.15 - Math.abs(t - 0.35) * 0.07; return both((s) => tube(C.coal2, [[s * w * 1.25, y + 0.045, 0.2], [s * w * 0.75, y + 0.015, 0.33], [s * 0.012, y - 0.03, 0.372]], [0.034, 0.03, 0.006], { b: 'body', m: 'stone', sides: 6 })); }),
          both((s) => [crack(C.ember, [s * 0.14, 1.06, 0.28], [s * 0.24, 0.94, 0.04]), crack(C.ember, [s * 0.14, 0.8, 0.27], [s * 0.21, 0.7, -0.05]), crack(C.ember, [s * 0.235, 0.94, 0.04], [s * 0.17, 0.74, -0.22]), crack(C.ember, [s * 0.05, 1.13, -0.03], [s * 0.1, 0.86, -0.25])]),
          // the wreath of iron thorns
          range(2, (k) => tube(C.iron, range(25, (i, t) => { const a = t * Math.PI * 2, w = a * 5 + k * Math.PI; return [Math.sin(a) * (0.25 + Math.cos(w) * 0.03), 1.17 - Math.cos(a) * 0.055 + Math.sin(w) * 0.03, 0.14 + Math.cos(a) * 0.24]; }), 0.024, { b: 'body', m: 'gloss', seg: 60, sides: 6, cap: 0, c2: C.iron2 })),
          ringOf(13, (a, i) => { const p = [Math.sin(a) * 0.26, 1.17 - Math.cos(a) * 0.055, 0.14 + Math.cos(a) * 0.25]; return gem(C.iron, p, add(p, [Math.sin(a + 0.4) * 0.17, i % 2 ? 0.1 : -0.06, Math.cos(a + 0.4) * 0.17]), 0.028, { sides: 5, tip: 0.05, b: 'body', m: 'gloss', c2: C.ash }); }),
          // sickle wings, half raised like a threat: plates of coal in front, knives behind
          both((s) => { const b = 'wing' + L(s), sh = [0.19, 1.13, 0.05], el = [0.46, 1.32, -0.12], wr = [0.62, 1.55, 0.02]; return [
            tube(C.coal2, [mir(s, sh), mir(s, el), mir(s, wr)], [0.085, 0.066, 0.03], { b, m: 'stone' }), gem(C.iron, mir(s, wr), mir(s, [0.7, 1.76, 0.14]), 0.035, { sides: 4, tip: 0.1, b, m: 'gloss', c2: C.ash }),
            range(9, (i, t) => { const a = lerp3(wr, sh, t * 0.95), e = [0.98 - t * 0.6, 0.82 - Math.sin(t * 3) * 0.1 - t * 0.08, -0.52 - t * 0.12]; return s < 0 && i === 3 ? null : blade(C.coal, mir(s, a), mir(s, s < 0 && i === 5 ? lerp3(a, e, 0.65) : e), 0.066, { shape: 'sword', n: [s, 0.25, 0.5], b, m: 'stone', c2: C.coal2, rim: C.ember, rimE: 0.8, rimU: 0.97, th: 0.014, curl: -0.12, sweep: 0.05 }); }),
            range(7, (i, t) => { const a = lerp3(wr, sh, t * 0.95); return blade(C.ash2, add(mir(s, a), [s * 0.03, 0.01, 0.02]), mir(s, [0.8 - t * 0.42, 1.08 - t * 0.08, -0.2 - t * 0.12]), 0.06, { shape: 'sword', n: [s, 0.3, 0.5], b, m: 'stone', c2: C.coal, th: 0.018 }); })]; }),
          // the tail: five long splinters
          [-2, -1, 0, 1, 2].map((k) => blade(k % 2 ? C.coal : C.coal2, [k * 0.03, 0.78, -0.32], [k * 0.1, 0.52 + Math.abs(k) * 0.03, -1.02 + Math.abs(k) * 0.1], 0.055, { shape: 'sword', n: [k * 0.15, 1, 0], b: 'tail', m: 'stone', rim: C.ember, rimE: 0.7, rimU: 0.97, th: 0.014 })),
          both((s) => { const b = 'leg' + L(s); return [cap(C.coal, [s * 0.13, 0.76, -0.02], [s * 0.17, 0.48, 0.1], 0.155, 0.075, { b, k: 0.06 }), range(7, (i) => { const a = -1.4 + i * 0.47, d = [Math.sin(a) * s, 0, Math.cos(a)]; return blade(i % 2 ? C.coal : C.ash2, add([s * 0.145, 0.68, 0.03], d, 0.1), add([s * 0.165, 0.42, 0.09], d, 0.12), 0.085, { shape: 'sword', n: d, b, m: 'stone', c2: C.coal2, th: 0.018, seg: 6 }); }), cap(C.iron2, [s * 0.17, 0.48, 0.1], [s * 0.17, 0.12, -0.02], 0.052, 0.044, { b, m: 'horn', k: 0.02 }), talon(C.iron2, [s * 0.17, 0.11, 0], 0.215, b, C.iron), gem(C.iron, [s * 0.15, 0.4, 0.05], [s * 0.17, 0.38, -0.1], 0.024, { b, sides: 4, tip: 0.1, m: 'gloss' }), gem(C.iron, [s * 0.155, 0.27, 0.02], [s * 0.17, 0.24, -0.1], 0.02, { b, sides: 4, tip: 0.1, m: 'gloss' })]; }),
        ],
        decals: [eyes('head', [0, 1.365, 0.27], 0.85, 0.05, 0.037, { style: 'glow', iris: C.ember, emit: 1.35, wide: 1.5, slant: 0.4 })],
      };
    },
  },

  kilnub: {
    element: 'fire', stage: 1, plan: 'quad', speed: 1.7, habitat: ['path', 'scorch', 'rock', 'plot'], awake: 'any', next: 'kilnward',
    colors: { clay: '#c96a42', clay2: '#8f4128', glaze: '#2f9aa0', glaze2: '#8fe0cf', gold: '#ffcb52', flame: '#ff8a1c', hot: '#ffd55c', dark: '#3a1713' },
    build: (C) => {
      const R = rnd(4), drips = ringOf(13, (a, i) => { const el = 0.1 + R() * 0.55 * (i % 2 ? 1 : 0.35), p = (e) => [Math.sin(a) * Math.cos(e) * 0.275, 0.38 + Math.sin(e) * 0.235, Math.cos(a) * Math.cos(e) * 0.275]; return Math.cos(a) > 0.72 ? null : cap(C.glaze, p(0.8), p(0.62 - el), 0.045, 0.034, { b: 'body', k: 0.025, m: 'gloss' }); });
      return {
        bones: quadRig(0.13, 0.18, 0.12, -0.12, [0, 0.34, 0], { lid: { p: [0, 0.6, -0.12], parent: 'body', mo: [['x', 0.05, 3.1], ['z', 0.03, 4.3, 1]] }, face: { p: [0, 0.35, 0.16], parent: 'body', mo: ['py', 0.008, 5] }, armL: { p: [-0.27, 0.42, 0], parent: 'body' }, armR: { p: [0.27, 0.42, 0], parent: 'body' }, flame: { p: [0, 0.6, 0], parent: 'body' } }),
        mat: 'stone',
        prims: [
          // a pot that woke up in the fire: it is the flame that looks out, the clay is only its coat, and the lid is its hat
          ell(C.clay, 0, 0.36, 0, 0.305, 0.275, 0.3, { b: 'body' }), ell(C.clay2, 0, 0.1, 0, 0.3, 0.09, 0.3, { paint: 1, soft: 0.05, rough: 0.02 }),
          ell(C.glaze, 0, 0.64, 0, 0.3, 0.16, 0.3, { paint: 1, soft: 0.012, m: 'gloss' }), drips, both((s) => ell(C.glaze2, s * 0.1, 0.59, 0.05, 0.1, 0.03, 0.12, { paint: 1, soft: 0.03, rough: 0.02, m: 'gloss' })),
          tor(C.glaze, 0, 0.6, 0, 0.165, 0.035, { b: 'body', k: 0.03, m: 'gloss' }), ell(C.dark, 0, 0.62, 0, 0.13, 0.1, 0.13, { sub: 1, k: 0.02 }),
          // the kiln mouth, with a rounded rim, and the flame at home
          ell(C.dark, 0, 0.36, 0.24, 0.175, 0.145, 0.16, { sub: 1, k: 0.03 }), ell(C.dark, 0, 0.36, 0.2, 0.18, 0.15, 0.13, { paint: 1, soft: 0.012, emit: 0 }),
          ell(C.flame, 0, 0.335, 0.125, 0.14, 0.12, 0.125, { b: 'face', k: 0.006, emit: 0.5, c2: C.hot, gr: [0.85, 0.2], m: 'skin' }), cap(C.flame, [0, 0.42, 0.13], [0.02, 0.49, 0.14], 0.075, 0.012, { b: 'face', k: 0.06, emit: 0.6, m: 'skin' }),
          both((s) => cap(C.flame, [s * 0.08, 0.38, 0.13], [s * 0.115, 0.455, 0.14], 0.045, 0.008, { b: 'face', k: 0.04, emit: 0.6, m: 'skin' })), ell(C.hot, 0, 0.355, 0.15, 0.148, 0.145, 0.125, { paint: 1, soft: 0.01, emit: 0.55, c2: C.flame, gr: [0.35, 0.8], m: 'skin' }),
          // the lid, pushed up by what is under it
          lathe(C.glaze, [0, 0.655, -0.015], [0.03, 0.83, -0.075], [[0.001, 0], [0.19, 0.0], [0.225, 0.06], [0.215, 0.2], [0.13, 0.42], [0.045, 0.56], [0.04, 0.66], [0.068, 0.82], [0.05, 0.97], [0.001, 1]], { b: 'lid', m: 'gloss', c2: C.glaze2, g: [0.3, 0.9], sides: 24 }),
          lathe(C.clay, [0, 0.655, -0.015], [0.006, 0.69, -0.027], [[0.17, 0], [0.232, 0.05], [0.237, 0.6], [0.222, 1]], { b: 'lid', m: 'stone', sides: 24 }),
          range(6, (i, t) => { const a = -1.3 + t * 2.6; return blade(C.hot, [Math.sin(a) * 0.13, 0.58, Math.cos(a) * 0.13], [Math.sin(a) * 0.25, 0.74 + (i % 2) * 0.06 - Math.abs(t - 0.5) * 0.12, Math.cos(a) * 0.24], 0.06, { shape: 'flame', n: [Math.sin(a), 0.4, Math.cos(a)], b: 'flame', c2: C.flame, emit: 0.9, emit2: 0.7, sweep: i % 2 ? 0.2 : -0.15, th: 0.02 }); }),
          // two handles for ears, two lines of gold where it was once dropped
          both((s) => tube(C.clay, [[s * 0.22, 0.5, 0], [s * 0.34, 0.52, 0], [s * 0.385, 0.43, 0], [s * 0.33, 0.33, 0], [s * 0.25, 0.32, 0]], 0.034, { b: 'arm' + L(s), m: 'stone', c2: C.clay2, seg: 16 })),
          
          legs4((n, sx, sz) => lathe(C.clay2, [sx * 0.16, 0, sz * 0.15], [sx * 0.12, 0.19, sz * 0.11], [[0.001, 0], [0.072, 0.01], [0.08, 0.16], [0.06, 0.45], [0.07, 1]], { b: n, m: 'stone', c2: C.clay, sides: 12 })),
        ],
        decals: [eyes('face', [0, 0.35, 0.13], 0.46, 0.06, 0.056, { style: 'gloss', c: '#4a1410', iris: '#b8481a', wide: 0.8 }), smile('face', [0, 0.32, 0.13], -0.25, 0.026, 0.7, 0.008), cheeks('face', [0, 0.33, 0.13], 0.8, -0.3, [0.024, 0.014, 0.006], '#ff5a3c'), [[1.1, [[-0.03, 0.13], [0.02, 0.07], [-0.02, 0.0], [0.04, -0.06], [0.0, -0.13]]], [1.1, [[-0.02, 0.0], [0.05, 0.03], [0.09, 0.0]]], [3.7, [[-0.05, 0.05], [0.0, -0.02], [-0.03, -0.08], [0.03, -0.14]]]].map(([a, pts]) => ({ kind: 'line', b: 'body', at: [0, 0.36, 0], dir: [Math.sin(a), 0, Math.cos(a)], pts, t: 0.011, c: C.gold, emit: 0.3 }))],
      };
    },
  },

  kilnward: {
    element: 'fire', stage: 2, plan: 'biped', speed: 1.9, habitat: ['path', 'scorch', 'rock'], awake: 'any', next: 'kilnossus', evo: { by: 'grow' },
    colors: { clay: '#c96a42', clay2: '#7f3825', glaze: '#1f7f8e', glaze2: '#7fd9c8', cream: '#f6e6c8', ink: '#24303f', gold: '#ffcb52', flame: '#ff8a1c', hot: '#ffd55c', dark: '#34140f' },
    build: (C) => {
      const prof = [[0.001, 0], [0.17, 0], [0.18, 0.02], [0.25, 0.16], [0.335, 0.4], [0.36, 0.58], [0.33, 0.74], [0.25, 0.87], [0.19, 0.95], [0.185, 1]], y0 = 0.34, H = 0.78;
      const rAt = (y) => { const h = (y - y0) / H; for (let i = 2; i < prof.length; i++) if (h <= prof[i][1]) { const [a, b] = [prof[i - 1], prof[i]]; return a[0] + (b[0] - a[0]) * (h - a[1]) / (b[1] - a[1] || 1); } return 0.185; };
      const on = (a, y, k0 = 0.006, k = k0 + 0.012) => [Math.sin(a) * (rAt(y) + k), y, Math.cos(a) * (rAt(y) + k)];
      const band = (c, y, r, b = 'body') => tube(c, range(33, (i, t) => on(t * Math.PI * 2, y, 0)), r, { b, seg: 48, sides: 6, cap: 0, flat: 0.8, m: 'gloss' });
      const crack = (pts, r = 0.011) => tube(C.gold, pts.map(([a, y]) => on(a, y, 0.004)), [r * 0.3, r, r, r * 0.2], { b: 'body', m: 'gloss', emit: 0.35, sides: 6, seg: 14 });
      return {
        bones: bipedRig(0.14, 0.4, [0, 0.7, 0], [0.33, 0.96, 0], { armL2: { p: [-0.52, 0.72, 0.06], parent: 'armL' }, armR2: { p: [0.52, 0.72, 0.06], parent: 'armR' }, head: { p: [0, 1.12, 0], parent: 'body' }, lid: { p: [0, 1.38, 0], parent: 'head', mo: [['px', 0.004, 5], ['z', 0.03, 2.7]] }, flame: { p: [0, 1.4, -0.02], parent: 'head' } }),
        mat: 'stone',
        prims: [
          // grown into a jar that keeps watch by the kiln door: a lid like a guard's hat, painted bands, a dinner plate for a shield
          lathe(C.clay, [0, y0, 0], [0, y0 + H, 0], prof, { b: 'body', m: 'gloss', sides: 28 }),
          // painted: a white belly band with waves, dark lines, a tooth pattern above
          lathe(C.cream, [0, 0.62, 0], [0, 0.86, 0], range(6, (i, t) => [rAt(0.62 + t * 0.24) + 0.014, t]), { b: 'body', m: 'gloss', sides: 28, sub: 2 }), [0.62, 0.86].map((y) => band(C.ink, y, 0.012)), band(C.gold, 0.5, 0.012),
          ringOf(11, (a) => tube(C.glaze, range(9, (i, t) => { const q = t * 5.2, r = 0.056 * (1 - t * 0.8); return on(a + (Math.cos(q + 2.6) * r) / 0.34 + (1 - t) * -0.05, 0.735 + Math.sin(q + 2.6) * r, 0.008); }), [0.019, 0.019, 0.017, 0.013], { b: 'body', sides: 6, seg: 16, m: 'gloss' })),
          ringOf(18, (a) => blade(C.ink, on(a, 0.885, 0.004), on(a, 0.985, 0.006), 0.04, { shape: 'spike', n: [Math.sin(a), 0.45, Math.cos(a)], b: 'body', th: 0.004, seg: 3 })),
          crack([[0.55, 0.92], [0.75, 0.8], [0.62, 0.7], [0.85, 0.52]]), crack([[0.62, 0.7], [0.4, 0.62], [0.42, 0.5]]), crack([[-2.4, 0.95], [-2.2, 0.8], [-2.5, 0.66], [-2.3, 0.48]]), crack([[-2.5, 0.66], [-2.85, 0.6], [-2.95, 0.7]]),
          // the head is the neck of the jar: a glazed collar, a window, and the flame inside
          ell(C.glaze, 0, 1.25, 0, 0.235, 0.18, 0.225, { b: 'head', m: 'gloss' }), tor(C.glaze, 0, 1.1, 0, 0.2, 0.05, { b: 'head', k: 0.05, m: 'gloss' }), tor(C.gold, 0, 1.13, 0, 0.225, 0.017, { b: 'head', k: 0.005, m: 'gloss' }),
          ringOf(9, (a, i) => cap(C.glaze, [Math.sin(a) * 0.22, 1.09, Math.cos(a) * 0.22], [Math.sin(a) * 0.265, 1.02 - (i * 5 % 4) * 0.022, Math.cos(a) * 0.265], 0.036, 0.03, { b: 'head', k: 0.03, m: 'gloss' })),
          ell(C.dark, 0, 1.245, 0.2, 0.18, 0.125, 0.16, { sub: 1, k: 0.02 }), ell(C.dark, 0, 1.245, 0.17, 0.185, 0.13, 0.12, { paint: 1, soft: 0.01 }),
          ell(C.flame, 0, 1.225, 0.09, 0.15, 0.1, 0.125, { b: 'head', k: 0.005, emit: 0.55, c2: C.hot, gr: [0.9, 0.2], m: 'skin' }), [-1, 0, 1].map((k) => cap(C.flame, [k * 0.07, 1.27, 0.1], [k * 0.1 + 0.01, 1.34 + (k ? -0.012 : 0.015), 0.12], 0.045, 0.006, { b: 'head', k: 0.04, emit: 0.65, m: 'skin' })), ell(C.hot, 0, 1.23, 0.12, 0.158, 0.13, 0.115, { paint: 1, soft: 0.01, emit: 0.6, c2: C.flame, gr: [0.35, 0.8], m: 'skin' }),
          // the hat
          lathe(C.glaze, [0, 1.395, 0], [0, 1.66, -0.03], [[0.2, 0.0], [0.33, 0.0], [0.375, 0.05], [0.35, 0.14], [0.19, 0.42], [0.06, 0.62], [0.04, 0.7], [0.07, 0.82], [0.055, 0.94], [0.001, 1]], { b: 'lid', m: 'gloss', c2: C.glaze2, g: [0.35, 0.9], sides: 28 }), lathe(C.clay2, [0, 1.41, 0], [0, 1.395, 0], [[0.375, 0], [0.33, 0.7], [0.001, 1]], { b: 'lid', sides: 28 }), halo(C.gold, [0, 1.418, 0], 0.37, 0.014, 'lid', { f: [0, 1, 0], emit: 0.1, m: 'gloss' }),
          ringOf(8, (a, i) => blade(C.hot, [Math.sin(a) * 0.17, 1.36, Math.cos(a) * 0.17], [Math.sin(a) * 0.35, 1.46 + (i % 3) * 0.03, Math.cos(a) * 0.35], 0.05, { shape: 'flame', n: [Math.sin(a), 0.5, Math.cos(a)], b: 'flame', c2: C.flame, emit: 0.9, emit2: 0.7, sweep: i % 2 ? 0.2 : -0.2, curl: 0.2 })),
          // arms of rolled clay with cups for cuffs
          both((s) => { const b = 'arm' + L(s), b2 = b + '2'; return [orb(C.clay2, [s * 0.34, 0.97, 0], 0.1, { b, m: 'stone' }), tube(C.clay, [[s * 0.34, 0.97, 0], [s * 0.47, 0.88, 0], [s * 0.53, 0.73, 0.05]], [0.078, 0.066, 0.062], { b: [b, b2], m: 'stone' }),
            lathe(C.glaze, [s * 0.52, 0.76, 0.045], [s * 0.54, 0.54, 0.15], [[0.05, 0], [0.085, 0.08], [0.1, 0.5], [0.125, 0.92], [0.118, 1], [0.001, 0.96]], { b: b2, m: 'gloss', c2: C.glaze2, g: [0.2, 1.1] }), halo(C.gold, [s * 0.54, 0.555, 0.144], 0.122, 0.011, b2, { f: [s * 0.08, -0.9, 0.43], emit: 0.1, m: 'gloss' }), orb(C.clay, [s * 0.545, 0.51, 0.17], [0.095, 0.09, 0.095], { b: b2, m: 'stone' }), [-0.05, 0.005, 0.06].map((x) => orb(C.clay, [s * 0.545 + x, 0.465, 0.215], [0.036, 0.045, 0.045], { b: b2, m: 'stone', sides: 10 }))]; }),
          // the shield: a plate that was dropped, and mended with gold
          lathe(C.cream, [-0.57, 0.62, 0.22], [-0.605, 0.63, 0.31], [[0.001, 0], [0.12, 0.05], [0.3, 0.5], [0.355, 0.72], [0.345, 0.95], [0.25, 0.7], [0.2, 0.62], [0.001, 0.6]], { b: 'armL2', m: 'gloss', sides: 30 }), [[0.35, 0.016, C.glaze, 0.31], [0.235, 0.01, C.ink, 0.285]].map(([r, w, c, z]) => halo(c, [-0.605, 0.63, z], r, w, 'armL2', { f: [-0.36, 0.1, 0.93], emit: 0, m: 'gloss' })),
          ringOf(8, (a) => { const f = unit([-0.36, 0.1, 0.93]), x = unit([f[2], 0, -f[0]]), P = (r, z) => add(add([-0.6, 0.63, 0.292], x, Math.sin(a) * r), [0, 1, 0], Math.cos(a) * r).map((v, i) => v + f[i] * z); return [blade(C.clay, P(0.075, 0.004), P(0.185, 0.012), 0.032, { shape: 'flame', n: f, b: 'armL2', th: 0.006, seg: 6 })]; }), orb(C.gold, [-0.601, 0.63, 0.293], [0.06, 0.06, 0.02], { b: 'armL2', rot: [0, -0.37, 0], m: 'gloss', emit: 0.15 }),
          tube(C.gold, [[-0.36, 0.86, 0.4], [-0.45, 0.76, 0.37], [-0.49, 0.77, 0.352], [-0.56, 0.665, 0.325]], [0.004, 0.013, 0.012, 0.004], { b: 'armL2', emit: 0.35, m: 'gloss', sides: 6 }),
          both((s) => [lathe(C.clay, [s * 0.15, 0.1, 0.02], [s * 0.12, 0.42, 0], [[0.075, 0], [0.07, 0.3], [0.09, 1]], { b: 'leg' + L(s), m: 'stone', c2: C.clay2 }), lathe(C.clay2, [s * 0.16, 0, 0.05], [s * 0.155, 0.17, 0.02], [[0.001, 0], [0.13, 0.01], [0.14, 0.25], [0.1, 0.75], [0.001, 1]], { b: 'leg' + L(s), m: 'gloss' })]),
        ],
        decals: [eyes('head', [0, 1.235, 0.09], 0.45, 0.06, 0.05, { style: 'gloss', c: '#4a1410', iris: '#b8481a', wide: 0.8, lid: 0.18, tilt: 0.25, lidC: C.flame }), mouthLine('head', [0, 1.21, 0.09], -0.28, [[-0.026, 0], [0, 0.004], [0.026, 0]], 0.007)],
      };
    },
  },

  kilnossus: {
    element: 'fire', stage: 3, plan: 'biped', speed: 1.5, habitat: ['scorch', 'rock'], awake: 'any', evo: { by: 'grow' },
    colors: { clay: '#b85a38', clay2: '#6f2f22', glaze: '#176878', glaze2: '#5cc6bb', cream: '#f3e2c2', ink: '#1f2c3c', gold: '#ffc845', flame: '#ff7a14', hot: '#ffd55c', dark: '#26100e', smoke: '#cbbfc6' },
    build: (C) => {
      const bones = bipedRig(0.36, 0.86, [0, 1.3, 0], [0.86, 1.95, 0], { armL2: { p: [-1.12, 1.3, 0.1], parent: 'armL' }, armR2: { p: [1.12, 1.3, 0.1], parent: 'armR' }, head: { p: [0, 2.12, 0.28], parent: 'body' }, flameL: { p: [-0.62, 2.85, -0.22], parent: 'body' }, flameR: { p: [0.62, 2.85, -0.22], parent: 'body' }, flame: { p: [0, 1.15, 0.5], parent: 'body' } });
      const gold = (pts, r, b = 'body') => tube(C.gold, pts, [r * 0.3, r, r * 0.9, r, r * 0.25], { b, m: 'gloss', emit: 0.55, sides: 6, seg: 18 });
      const jar = (c, a, b, r0, r1, bone, o = {}) => lathe(c, a, b, [[r0 * 0.7, 0], [r0, 0.05], [r0 * 1.12, 0.35], [(r0 + r1) * 0.56, 0.7], [r1, 0.95], [r1 * 0.7, 1]], { b: bone, m: 'gloss', sides: 18, sub: 3, ...o });
      return {
        bones, step: 0.044, mat: 'stone',
        prims: slim([
          // the kiln itself got up: a furnace for a chest, chimneys on its shoulders, plates for armour; every crack it ever had is mended with gold, and shines
          ell(C.clay, 0, 1.5, -0.05, 0.62, 0.6, 0.5, { b: 'body', c2: C.clay, gr: [0, 0.5] }), ell(C.clay, 0, 1.12, 0, 0.5, 0.4, 0.44, { b: 'body', k: 0.15, c2: C.clay2, gr: [0.7, 0.1] }), both((s) => ell(C.clay, s * 0.54, 1.9, -0.08, 0.38, 0.32, 0.37, { b: 'body', k: 0.15 })),
          // the furnace mouth
          ell(C.dark, 0, 1.36, 0.44, 0.32, 0.34, 0.26, { sub: 1, k: 0.02 }), ell(C.flame, 0, 1.3, 0.3, 0.34, 0.38, 0.22, { paint: 1, soft: 0.02, emit: 0.85, c2: C.dark, gr: [0.45, 0.95] }),
          tube(C.glaze, range(15, (i, t) => { const a = -2.0 + t * 4.0; return [Math.sin(a) * 0.36, 1.38 + Math.cos(a) * 0.38, 0.465 - Math.max(0, Math.abs(Math.cos(a))) * 0.0 - Math.abs(Math.sin(a)) * 0.075]; }), 0.062, { b: 'body', m: 'gloss', seg: 40, sides: 10 }), range(7, (i, t) => { const a = -1.5 + t * 3.0; return orb(C.gold, [Math.sin(a) * 0.37, 1.38 + Math.cos(a) * 0.39, 0.53 - Math.abs(Math.sin(a)) * 0.075], 0.026, { b: 'body', m: 'gloss', sides: 10 }); }),
          [-0.2, -0.07, 0.07, 0.2].map((x) => tube(C.ink, [[x, 1.06, 0.47], [x, 1.35, 0.5], [x, 1.7 - Math.abs(x) * 0.5, 0.47]], 0.021, { b: 'body', m: 'gloss', sides: 7 })),
          flames(C.flame, C.hot, [0, 1.06, 0.36], [0, 1, 0.05], 0.22, 0.5, 'flame', { n: 6 }),
          lathe(C.clay2, [0, 1.02, 0.42], [0, 0.94, 0.42], [[0.001, 0], [0.33, 0], [0.36, 0.5], [0.33, 1], [0.001, 1]], { b: 'body', sx: 0.5, up: [1, 0, 0], m: 'stone' }),
          // drips of glaze from the shoulders over the chest and back
          ell(C.glaze, 0, 2.02, -0.05, 0.86, 0.24, 0.6, { paint: 1, soft: 0.015, m: 'gloss' }), ringOf(22, (a, i) => { const x = Math.sin(a), z = Math.cos(a); if (z > 0.35 && Math.abs(x) < 0.55) return null; const y1 = 1.62 - (i * 7 % 5) * 0.075, r = 0.6; return cap(C.glaze, [x * r * 0.98, 1.84, z * r * 0.76 - 0.05], [x * (r + 0.02), y1, z * r * 0.82 - 0.05], 0.075, 0.055, { b: 'body', k: 0.04, m: 'gloss' }); }),
          // the head: a small jar under a wide lid; two eyes of fire in the dark
          ell(C.clay, 0, 2.2, 0.26, 0.25, 0.22, 0.24, { b: 'head', k: 0.06, m: 'gloss' }), ell(C.dark, 0, 2.23, 0.44, 0.22, 0.085, 0.14, { sub: 1, k: 0.02 }), ell(C.dark, 0, 2.23, 0.42, 0.23, 0.095, 0.12, { paint: 1, soft: 0.01 }), tor(C.gold, 0, 2.03, 0.25, 0.24, 0.035, { b: 'head', k: 0.01, m: 'gloss' }),
          lathe(C.glaze, [0, 2.31, 0.26], [0, 2.7, 0.18], [[0.2, 0.0], [0.42, -0.03], [0.47, 0.03], [0.44, 0.12], [0.26, 0.36], [0.1, 0.55], [0.055, 0.64], [0.09, 0.76], [0.075, 0.9], [0.001, 1]], { b: 'head', m: 'gloss', c2: C.glaze2, g: [0.35, 0.95], sides: 30 }), lathe(C.clay2, [0, 2.315, 0.26], [0, 2.29, 0.265], [[0.47, 0], [0.4, 0.8], [0.001, 1]], { b: 'head', sides: 30 }), halo(C.gold, [0, 2.32, 0.26], 0.468, 0.018, 'head', { f: [0, 1, -0.2], emit: 0.15, m: 'gloss' }),
          // cream bands of paint on the belly
          lathe(C.cream, [0, 0.86, 0], [0, 1.0, 0], [[0.455, 0], [0.475, 0.5], [0.492, 1]], { b: 'body', sx: 1, m: 'gloss', sides: 32 }), ringOf(20, (a) => blade(C.ink, [Math.sin(a) * 0.468, 0.875, Math.cos(a) * 0.468], [Math.sin(a) * 0.497, 0.985, Math.cos(a) * 0.497], 0.06, { shape: 'spike', n: [Math.sin(a), 0, Math.cos(a)], b: 'body', th: 0.004, seg: 3 })),
          // chimneys, with fire in them
          both((s) => { const f = 'flame' + L(s); const H = s > 0 ? 0 : -0.3; return [s < 0 && range(6, (i) => { const a = i * 1.05, r = 0.16; return gem(C.clay, [-0.61 + Math.sin(a) * r, 2.42, -0.225 + Math.cos(a) * r], [-0.62 + Math.sin(a) * r * 1.1, 2.6 + (i * 5 % 4) * 0.055, -0.23 + Math.cos(a) * r * 1.1], 0.085, { sides: 4, sx: 0.5, tip: 0.3, turn: a, b: 'body', m: 'stone', c2: C.clay2 }); }), lathe(C.clay, [s * 0.56, 1.95, -0.2], [s * 0.64, 2.86 + H, -0.24], [[0.2, 0], [0.19, 0.2], [0.15, 0.55], [0.14, 0.8], [0.2, 0.86], [0.205, 0.97], [0.15, 1], [0.11, 0.94], [0.001, 0.86]], { b: 'body', m: 'stone', c2: C.clay2 }), halo(C.glaze, [s * 0.6, 2.36 + H * 0.5, -0.22], 0.165, 0.03, 'body', { f: [s * 0.08, 1, 0], emit: 0, m: 'gloss' }), s > 0 && halo(C.gold, [s * 0.636, 2.75, -0.24], 0.205, 0.02, 'body', { f: [s * 0.08, 1, 0], emit: 0.1, m: 'gloss' }), flames(C.flame, C.hot, [s * 0.64, 2.8 + H, -0.24], [s * 0.1, 1, -0.2], 0.12, 0.42, f, { seed: 6 + s })]; }),
          // shoulders: stacks of glazed plates
          both((s) => { const b = 'arm' + L(s), b2 = b + '2', d = unit([s * 0.95, 0.35, 0.05]); return [
            range(4, (i, t) => { const p = add([s * 0.7, 1.9, -0.02], d, i * 0.085), r = 0.4 - i * 0.075; return [lathe(i % 2 ? C.glaze : C.cream, p, add(p, d, 0.13), [[r * 0.98, 0], [r * 1.02, 0.12], [r * 0.9, 0.5], [r * 0.45, 0.9], [0.001, 1]], { b, m: 'gloss', sides: 22, sub: 2, c2: i % 2 ? C.glaze2 : C.cream, g: [0.5, 1.4] }), i === 3 && orb(C.gold, add(p, d, 0.12), 0.055, { b, m: 'gloss', sides: 12 }), halo(i % 2 ? C.gold : C.ink, add(p, d, 0.012), r * 1.01, 0.014, b, { f: d, emit: i % 2 ? 0.2 : 0, m: 'gloss', seg: 30, sides: 6 })]; }),
            // arms: jars threaded on fire
            tube(C.flame, [[s * 0.86, 1.86, 0], [s * 1.06, 1.45, 0.02], [s * 1.12, 1.0, 0.14]], [0.12, 0.13, 0.12], { b: [b, b, b2], emit: 0.9, c2: C.hot }), jar(C.clay, [s * 0.92, 1.8, 0], [s * 1.08, 1.42, 0.02], 0.17, 0.16, b, { c2: C.clay2, m: 'stone' }),
            jar(C.glaze, [s * 1.1, 1.36, 0.04], [s * 1.14, 0.84, 0.16], 0.19, 0.27, b2, { c2: C.glaze, m: 'gloss' }), halo(C.gold, [s * 1.1, 1.31, 0.05], 0.2, 0.022, b2, { f: [s * 0.08, -0.95, 0.25], emit: 0.15, m: 'gloss' }), halo(C.cream, [s * 1.125, 1.03, 0.115], 0.243, 0.02, b2, { f: [s * 0.08, -0.95, 0.25], emit: 0, m: 'gloss' }), halo(C.gold, [s * 1.14, 0.87, 0.153], 0.272, 0.022, b2, { f: [s * 0.08, -0.95, 0.25], emit: 0.15, m: 'gloss' }),
            xf([orb(C.clay2, [s * 1.15, 0.68, 0.2], [0.22, 0.22, 0.23], { b: b2, m: 'stone' }), // clean clay fists like two hammers
            range(4, (i, t) => orb(C.clay, [s * (1.0 + t * 0.3), 0.6 + Math.sin(t * 3.14) * -0.02, 0.4], [0.068, 0.12, 0.085], { b: b2, m: 'stone', sides: 12 })), orb(C.clay, [s * 0.97, 0.73, 0.4], [0.075, 0.075, 0.12], { b: b2, m: 'stone', sides: 12, rot: [0, -s * 0.5, 0] })], 1.34, [s * 1.15, 0.86, 0.16]),
          gold([[s * 1.02, 1.22, 0.2], [s * 1.12, 1.16, 0.28], [s * 1.08, 1.08, 0.31], [s * 1.18, 1.0, 0.345], [s * 1.16, 0.92, 0.39]], 0.017, b2)]; }),
          // gold, wherever it broke
          both((s) => [gold([[s * 0.42, 1.76, 0.41], [s * 0.48, 1.6, 0.34], [s * 0.43, 1.5, 0.37], [s * 0.52, 1.3, 0.24], [s * 0.45, 1.05, 0.23]], 0.024), gold([[s * 0.43, 1.5, 0.37], [s * 0.54, 1.47, 0.22], [s * 0.58, 1.52, 0.1], [s * 0.6, 1.42, -0.05], [s * 0.57, 1.3, -0.12]], 0.018)]),
          gold([[-0.3, 1.8, -0.5], [-0.12, 1.62, -0.565], [-0.2, 1.45, -0.55], [0.02, 1.3, -0.525], [-0.04, 1.05, -0.45]], 0.026), gold([[-0.2, 1.45, -0.55], [-0.36, 1.4, -0.46], [-0.4, 1.28, -0.4], [-0.47, 1.25, -0.28], [-0.48, 1.15, -0.2]], 0.019), gold([[0.02, 1.3, -0.525], [0.2, 1.36, -0.5], [0.26, 1.5, -0.505], [0.4, 1.52, -0.42], [0.45, 1.62, -0.38]], 0.019),
          // legs: two great storage jars
          both((s) => { const b = 'leg' + L(s); return [jar(C.clay, [s * 0.33, 0.95, 0], [s * 0.38, 0.26, 0.02], 0.22, 0.24, b, { c2: C.clay2, m: 'stone' }), lathe(C.glaze, [s * 0.4, 0, 0.09], [s * 0.38, 0.36, 0.02], [[0.001, 0], [0.31, 0.0], [0.33, 0.12], [0.29, 0.5], [0.2, 0.85], [0.24, 0.95], [0.001, 1]], { b, m: 'gloss', c2: C.glaze2, g: [0.3, 1.3] }), halo(C.gold, [s * 0.385, 0.3, 0.035], 0.225, 0.022, b, { f: [0, 1, -0.2], emit: 0.15, m: 'gloss' }), gold([[s * 0.28, 0.82, 0.22], [s * 0.36, 0.72, 0.245], [s * 0.33, 0.62, 0.26], [s * 0.42, 0.5, 0.275], [s * 0.4, 0.42, 0.27]], 0.016, b)]; }),
        ]),
        decals: [eyes('head', [0, 2.23, 0.2], 0.42, 0.0, 0.05, { style: 'glow', iris: C.hot, emit: 1.3, wide: 1.1 })],
      };
    },
  },

  magmadillo: {
    element: 'fire', stage: 1, single: true, plan: 'quad', speed: 2.2, habitat: ['scorch', 'rock'], awake: 'any',
    colors: { rock: '#4a3f47', rock2: '#262027', crust: '#7d6d70', lava: '#ff6a14', hot: '#ffce3f', hide: '#a34a34', hide2: '#5c2629', belly: '#f0a56c', claw: '#e9d6bf', iron: '#1d1820' },
    build: (C) => {
      const bones = quadRig(0.36, 0.55, 0.52, -0.55, [0, 0.8, 0], { neck: { p: [0, 0.85, 0.75], parent: 'body' }, head: { p: [0, 0.82, 1.0], parent: 'neck' }, earL: { p: [-0.17, 1.02, 0.93], parent: 'head' }, earR: { p: [0.17, 1.02, 0.93], parent: 'head' }, tail: { p: [0, 0.75, -0.95], parent: 'body' }, tail2: { p: [0, 0.58, -1.35], parent: 'tail' }, tail3: { p: [0, 0.62, -1.75], parent: 'tail2' } });
      const Z = [0.78, 0.5, 0.27, 0.1, -0.06, -0.22, -0.4, -0.66, -0.95], W = [0.4, 0.53, 0.585, 0.6, 0.6, 0.59, 0.56, 0.47, 0.3], H = [0.5, 0.68, 0.76, 0.79, 0.8, 0.78, 0.73, 0.6, 0.38];
      return {
        bones, mat: 'skin',
        prims: [
          // an armadillo that grazes on the crater rim. Its plates are lava that has only just set: wherever they meet you can still see it move
          ell(C.lava, 0, 0.72, -0.05, 0.56, 0.72, 0.88, { b: 'body', emit: 0.75, c2: C.hot, gd: [0, 0, 1], gr: [0.2, 0.8] }), ell(C.belly, 0, 0.42, 0, 0.44, 0.24, 0.8, { b: 'body', k: 0.1, m: 'skin' }), ell(C.belly, 0, 0.3, 0, 0.62, 0.2, 0.95, { paint: 1, soft: 0.06, emit: 0 }), ell(C.hide, 0, 0.68, 0.87, 0.45, 0.57, 0.24, { paint: 1, soft: 0.06 }), ell(C.hide2, 0, 0.7, -0.98, 0.32, 0.4, 0.2, { paint: 1, soft: 0.06 }),
          Z.slice(0, -1).map((z, i) => arch(i % 2 ? C.rock : C.rock, 0.62, z - 0.015, Z[i + 1] + 0.055, [W[i] + 0.05, H[i] + 0.045], [W[i + 1] + 0.075, H[i + 1] + 0.07], { b: 'body', a: 1.78 - (i % 2) * 0.08, c2: C.crust, g: [0.45, 1.15], bulge: 0.035, th: 0.065 })),
          Z.slice(1, -1).map((z, i) => { const w = W[i + 1] + 0.062, h = H[i + 1] + 0.056; return [0, 1].map((k) => tube(k ? C.hot : C.lava, range(15, (j, t) => { const a = -1.62 + t * 3.24; return [Math.sin(a) * (w - k * 0.004), 0.62 + Math.cos(a) * (h - k * 0.004), z + 0.012 + k * 0.022]; }), k ? 0.02 : 0.036, { b: 'body', emit: k ? 1.1 : 0.9, sides: 5, seg: 26 })); }),
          // knuckles of rock along the shoulder shield and the rump, each with a spark under it
          [[0.62, 7, 0.5, 0.66], [0.38, 9, 0.6, 0.77], [-0.53, 9, 0.56, 0.72], [-0.78, 7, 0.42, 0.55]].map(([z, n, w, h], k) => range(n, (i, t) => { const a = -1.35 + t * 2.7, d = [Math.sin(a), Math.cos(a), k < 2 ? 0.25 : -0.25], p = [Math.sin(a) * (w + 0.03), 0.62 + Math.cos(a) * (h + 0.03), z]; return [gem(C.lava, add(p, d, -0.03), add(p, d, 0.05), 0.1, { sides: 6, tip: 0.5, b: 'body', emit: 0.85, turn: i * 0.3 }), gem(i % 2 ? C.crust : C.rock, p, add(p, d, 0.1 + (1 - Math.abs(t - 0.5) * 2) * 0.09), 0.075, { sides: 6, tip: 0.35, b: 'body', m: 'stone', c2: C.crust, turn: i * 0.3 })]; })),
          // vents on the spine
          range(5, (i, t) => { const z = 0.17 - i * 0.16, y = 1.43 - Math.abs(i - 2) * 0.012; return [lathe(C.crust, [0, y - 0.05, z], [0, y + 0.09, z - 0.03], [[0.11, 0], [0.085, 0.6], [0.055, 1], [0.03, 0.9], [0.001, 0.75]], { b: 'body', m: 'stone', c2: C.rock2, sides: 9 }), orb(C.hot, [0, y + 0.06, z - 0.025], 0.035, { b: 'body', emit: 1, sides: 8 })]; }),
          // head: a long soft snout under a helmet of rock
          cap(C.hide, [0, 0.76, 0.6], [0, 0.78, 0.98], 0.36, 0.24, { b: 'neck', k: 0.12, c2: C.hide }), xf([cap(C.hide, [0, 0.8, 1.0], [0, 0.69, 1.34], 0.2, 0.105, { b: 'head', k: 0.08, c2: C.belly, gr: [0.5, 1.3] }), ell(C.iron, 0, 0.71, 1.455, 0.07, 0.045, 0.03, { b: 'head', k: 0.02, m: 'gloss' }), both((s) => ell(C.hide, s * 0.13, 0.74, 1.0, 0.11, 0.13, 0.16, { b: 'head', k: 0.06 })),
          // a digger's jaw with two worn tusks
          ell(C.iron, 0, 0.625, 1.26, 0.1, 0.025, 0.17, { sub: 1, k: 0.02, b: 'head' }), cap(C.hide2, [0, 0.62, 1.0], [0, 0.565, 1.32], 0.125, 0.07, { b: 'head', k: 0.025 }), both((s) => tube(C.claw, [[s * 0.075, 0.6, 1.3], [s * 0.115, 0.66, 1.37], [s * 0.115, s > 0 ? 0.8 : 0.72, 1.38]], [0.034, 0.028, s > 0 ? 0.002 : 0.018], { b: 'head', m: 'horn', c2: C.iron, g: [1.3, 0], sides: 8 })),
          gem(C.rock, [0, 0.89, 0.8], [0, 0.865, 1.33], 0.185, { sides: 7, up: [0, 1, 0], sx: 1.2, tip: 0.35, b: 'head', m: 'stone', c2: C.crust, rough: 0.05 }), range(3, (i) => gem(C.crust, [0, 0.98 - i * 0.02, 0.92 + i * 0.12], [0, 1.09 - i * 0.045, 0.88 + i * 0.13], 0.055 - i * 0.008, { sides: 5, tip: 0.3, b: 'head', m: 'stone' })), both((s) => [gem(C.crust, [s * 0.1, 0.9, 1.17], [s * 0.235, 0.95, 0.86], 0.062, { sides: 5, sx: 1.5, up: [s * 0.4, 1, 0], tip: 0.35, b: 'head', m: 'stone', c2: C.rock }), gem(C.rock, [s * 0.17, 0.72, 1.12], [s * 0.24, 0.68, 0.84], 0.07, { sides: 5, sx: 1.4, up: [s, 0, 0], tip: 0.4, b: 'head', m: 'stone', c2: C.crust })]), both((s) => tube(C.hot, [[s * 0.17, 0.84, 0.88], [s * 0.155, 0.82, 1.05], [s * 0.09, 0.8, 1.22]], [0.012, 0.018, 0.004], { b: 'head', emit: 0.95, sides: 6 })),
          both((s) => [lathe(C.hide, [s * 0.13, 0.96, 0.9], [s * 0.26, 1.26, 0.82], [[0.035, 0], [0.075, 0.35], [0.085, 0.65], [0.05, 0.92], [0.001, 1]], { b: 'ear' + L(s), m: 'skin', c2: C.hide2, sx: 0.4, up: [1, 0.3, 0.1] }), blade(C.belly, [s * 0.145, 0.98, 0.93], [s * 0.25, 1.21, 0.865], 0.05, { shape: 'leaf', n: [s * 0.2, 0, 1], b: 'ear' + L(s), th: 0.01 })])], 1.22, [0, 0.78, 0.84]),
          // legs like pillars, digging claws
          legs4((n, sx, sz) => { const z = sz > 0 ? 0.52 : -0.55, x = sx * 0.38; return [cap(C.hide, [sx * 0.34, 0.62, z], [x, 0.22, z + 0.03], 0.25, 0.175, { b: n, k: 0.06, c2: C.hide2 }), ell(C.hide2, x, 0.1, z + 0.07, 0.195, 0.11, 0.21, { b: n, k: 0.05 }), gem(C.rock, [x + sx * 0.02, 0.22, z + 0.08], [x + sx * 0.09, 0.56, z + 0.13], 0.17, { sides: 6, tip: 0.5, b: n, m: 'stone', c2: C.crust, up: [sx, 0, 1] }),
            [-0.115, 0, 0.115].map((u) => tube(C.claw, [[x + u, 0.13, z + 0.21], [x + u * 1.1, 0.15, z + 0.36], [x + u * 1.15, u === 0 && sx < 0 ? 0.07 : 0.015, z + (u === 0 && sx < 0 ? 0.45 : 0.52)]], [0.056, 0.05, u === 0 && sx < 0 ? 0.026 : 0.003], { b: n, m: 'horn', c2: C.iron, sides: 7 }))]; }),
          // the tail: rings of rock on a rope of lava, and a mace
          tube(C.lava, [[0, 0.78, -0.88], [0, 0.6, -1.2], [0, 0.52, -1.5], [0, 0.6, -1.78]], [0.17, 0.12, 0.09, 0.08], { b: ['tail', 'tail', 'tail2', 'tail3'], emit: 0.85, c2: C.hot }),
          range(6, (i, t) => { const q = [[0, 0.76, -0.93], [0, 0.66, -1.08], [0, 0.58, -1.23], [0, 0.54, -1.37], [0, 0.53, -1.5], [0, 0.56, -1.63]], a = q[i], d = unit(add(q[Math.min(5, i + 1)], q[Math.max(0, i - 1)], -1)), r = 0.21 - i * 0.019; return lathe(C.rock, a, add(a, d, 0.115), [[r, 0], [r * 1.06, 0.4], [r * 0.86, 1], [r * 0.6, 1.02]], { b: i < 2 ? 'tail' : i < 5 ? 'tail2' : 'tail3', m: 'stone', c2: C.crust, sides: 11, lobes: 6, lobeD: 0.1 }); }),
          orb(C.lava, [0, 0.66, -1.9], 0.19, { b: 'tail3', emit: 0.85 }), ringOf(5, (a, i) => { const d = unit([Math.sin(a), Math.cos(a), 0.15]), p = add([0, 0.66, -1.9], d, 0.1); return gem(C.rock, p, add(p, d, 0.33), 0.14, { sides: 5, tip: 0.25, b: 'tail3', m: 'stone', c2: C.crust, turn: a }); }), ringOf(4, (a) => { const d = unit([Math.sin(a), Math.cos(a), -0.95]), p = add([0, 0.66, -1.9], d, 0.1); return gem(C.rock, p, add(p, d, 0.29), 0.12, { sides: 5, tip: 0.25, b: 'tail3', m: 'stone', c2: C.crust }); }, 0.6),
        ],
        decals: xf([eyes('head', [0, 0.8, 1.06], 1.0, 0.02, 0.042, { style: 'glow', iris: '#ffb52e', emit: 1.2, wide: 1.4, slant: 0.35 })], 1.22, [0, 0.78, 0.84]),
      };
    },
  },
  calderagon: {
    element: 'fire', stage: 1, single: true, legend: true, plan: 'quad', speed: 1.1, habitat: ['scorch', 'rock'], awake: 'any',
    colors: { hide: '#74443c', hide2: '#a86548', belly: '#e0a878', rock: '#6a5c66', rock2: '#3a2f3a', cold: '#7d7b84', cold2: '#54525e', bas: '#4c424c', bas2: '#8a7d84', lava: '#ff5a1c', hot: '#ffb02e', white: '#ffe9a0', horn: '#d9c2a2', horn2: '#4a3536', glass: '#1b1220', claw: '#2a1f24', moss: '#7f9a55', pine: '#3f6b4c', pine2: '#7fa86a', scar: '#d99a86', ash3: '#ffd29a', ash: '#8f8088', ash2: '#ffb48a' },
    build: (C) => {
      const R = rnd(31), W = (s) => [s * 0.66, 3.72, 0.42];
      // where the fingers of the folded wings come down: from the shoulder round to the root of the tail
      const E = [[1.52, 1.95, 1.3], [1.92, 1.42, 0.72], [1.98, 1.12, -0.2], [1.74, 1.05, -1.15], [1.22, 1.25, -2.05], [0.5, 1.75, -2.75]];
      const F = (s, i) => { const e = mir(s, E[i]), w = add(W(s), [s * 0.02 * i, -0.03 * i, -0.13 * i]), m = lerp3(w, e, 0.45); return [w, add(m, [s * (0.3 - i * 0.035), 0.12 + i * 0.03, i < 2 ? 0.1 : -0.06]), add(lerp3(w, e, 0.8), [s * 0.12, 0.03, 0]), e]; };
      const col6 = (c, a, b, r, bone, o = {}) => lathe(c, a, b, [[r, 0], [r, 0.94], [r * 0.84, 1], [0.001, 1]], { b: bone, m: 'stone', sharp: 1, facet: 1, sides: 6, c2: C.bas2, g: [0.7, 1.02], ...o });
      const pine = (p, h, b) => [tube(C.horn2, [p, add(p, [0, h * 0.4, 0])], h * 0.05, { b, sides: 5, seg: 2 }), range(3, (k) => lathe(C.pine, add(p, [0, h * (0.2 + k * 0.24), 0]), add(p, [0, h * (0.62 + k * 0.2), 0]), [[h * (0.27 - k * 0.065), 0], [h * (0.12 - k * 0.03), 0.5], [0.001, 1]], { b, sides: 7, sub: 1, facet: 1, sharp: 1, c2: C.pine2 }))];
      const slab = (a, b, w, n, bone, o = {}) => gem(C.rock, a, b, w * 0.3, { sides: 5, sx: 3.2, up: n, tip: 0.6, m: 'stone', rough: 0.09, c2: C.rock2, b: bone, ...o });
      return {
        step: 0.08, mat: 'hide',
        bones: { ...quadRig(0.95, 1.9, 1.35, -1.5, [0, 1.9, 0]), neck: { p: [0, 2.3, 1.7], parent: 'body' }, head: { p: [0, 2.0, 2.75], parent: 'neck' }, jaw: { p: [0, 1.75, 2.85], parent: 'head', mo: ['x', 0.05, 0.8] }, tail: { p: [0, 1.75, -2.4], parent: 'body' }, tail2: { p: [0, 1.0, -3.6], parent: 'tail' }, smoke: { p: [0, 4.0, 0.1], parent: 'body', mo: [['s', 0.06, 0.7], ['y', 0.12, 0.4]] }, wingx: { p: [0.7, 3.6, 0.3], parent: 'body', mo: ['z', 0.014, 0.8] } },
        prims: [
          // the mountain is asleep, and this is who it is: a dragon that folded its wings round a warm place and let them cool. Pines have rooted on its cold side. On the other the seam has opened
          trunk(C.hide, { w: 1.08, top: 2.75, low: 0.95, zf: 1.0, zb: -1.5, rump: 2.45, waist: 0.86, c2: C.hide2 }), ell(C.belly, 0, 0.95, 0.4, 0.75, 0.4, 1.7, { paint: 1, soft: 0.25 }),
          cap(C.rock, [0, 2.4, -0.15], [0, 3.35, 0.05], 1.25, 0.62, { b: 'body', k: 0.4, m: 'stone' }), ell(C.lava, 0, 3.95, 0.05, 0.5, 0.42, 0.5, { sub: 1, k: 0.08, b: 'body', emit: 0.9 }),
          // the crater: a crown of basalt columns, broken low in front, and the light inside
          orb(C.hot, [0, 3.7, 0.05], [0.56, 0.22, 0.56], { b: 'body', emit: 1.25, c2: C.white, sides: 16 }), ringOf(17, (a, i) => { const low = a > 0.1 && a < 1.6 ? 0.12 : 1, r = 0.6 + (i % 2) * 0.12, h = (0.42 + R() * 0.42) * low, x = Math.sin(a) * r, z = 0.05 + Math.cos(a) * r; return [col6(i % 3 ? C.bas : C.rock, [x, 3.05, z], [x * 1.1, 3.62 + h, z * 1.08], 0.15 + R() * 0.035, 'body'), i % 2 ? col6(C.bas, [x * 1.22, 2.95, z * 1.22], [x * 1.4, 3.35 + h * 0.6, z * 1.36], 0.13, 'body') : null]; }),
          // one overflow: it runs down the open side
          tube(C.hot, [[0.42, 3.62, 0.42], [0.72, 3.55, 0.72], [0.98, 3.1, 0.92], [1.2, 2.6, 1.1], [1.28, 2.2, 1.28], [1.24, 1.75, 1.42]], [0.16, 0.15, 0.1, 0.12, 0.075, 0.02], { b: 'body', emit: 1.15, c2: C.lava, emit2: 0.9, sides: 8, seg: 24, flat: 0.6 }),
          // wings, folded for ten thousand years: fingers of stone, and slabs where there was skin
          both((s) => [range(6, (i) => { const p = F(s, i), hot = s > 0; return [tube(hot ? C.rock2 : C.cold2, [add(p[0], [0, 0.05, 0]), p[1], p[2], add(p[3], [s * 0.05, -0.12, 0])], [0.17, 0.15, 0.115, 0.03], { b: hot ? 'wingx' : 'body', m: 'stone', ridge: 0.2, ridges: 7, sides: 8, seg: 22 }), tube(C.claw, [p[3], add(p[3], [s * 0.06, -0.22, 0.03]), add(p[3], [s * 0.02, -0.42, 0.12])], [0.07, 0.055, 0.004], { b: hot ? 'wingx' : 'body', m: 'gloss', sides: 6 })]; }),
            range(5, (i) => { const a = F(s, i), b = F(s, i + 1), hot = s > 0; if (hot && i === 2) return [web(C.lava, [a, b], { b: 'wingx', sag: 0.12, th: 0.03, emit: 1.0, emit2: 0.55, c2: '#8a2414', seg: 10, sub: 3 }), range(4, (k) => { const u = 0.12 + k * 0.24, p = lerp3(a[Math.min(3, Math.round(u * 3))], b[Math.min(3, Math.round(u * 3))], 0.5); return slab(add(p, [0.02, 0.24, 0]), add(p, [0.12, -0.3, (k % 2 ? 0.12 : -0.1)]), 0.24 + k * 0.03, [1, 0.4, 0], 'wingx', { turn: k * 0.2 }); })];
              return web(hot ? (i % 2 ? C.rock : '#514249') : (i % 2 ? C.cold : '#8c8a90'), [a, a.map((p, q) => add(lerp3(p, b[q], 0.5), [s * 0.02, 0, 0])), b], { b: hot ? 'wingx' : 'body', m: 'stone', sag: 0.3, th: 0.07, c2: hot ? C.rock2 : C.cold2, seg: 9, sub: 2 }); })]),
          // the light behind the slabs
          [0, 1, 3, 4].map((i) => { const a = F(1, i); return tube(C.hot, a.map((p, q) => add(p, [0.03 + q * 0.012, 0.02, i < 2 ? -0.13 : 0.13])), [0.02, 0.05, 0.045, 0.01], { b: 'wingx', emit: 1.1, c2: C.lava, sides: 5, seg: 16 }); }),
          // its cold side: moss, and a small wood
          range(7, (i, t) => { const p = lerp3(F(-1, i % 4)[1], F(-1, i % 4 + 1)[i % 2 ? 1 : 0], 0.35 + R() * 0.3); return [orb(C.moss, add(p, [0.06, -0.04, 0]), [0.2, 0.14, 0.34], { b: 'body', m: 'fur', sides: 9 }), pine(add(p, [0, 0.05, 0]), 0.42 + R() * 0.36, 'body')]; }), pine([-0.74, 3.72, -0.5], 0.62, 'body'), pine([-0.52, 3.7, -0.72], 0.44, 'body'),
          // neck and head, hung low like a bull's: the weight is all in front
          cap(C.hide, [0, 2.2, 1.35], [0, 2.08, 2.3], 0.82, 0.56, { b: 'neck', k: 0.3 }), cap(C.hide, [0, 2.08, 2.3], [0, 2.02, 2.75], 0.56, 0.46, { b: 'neck', k: 0.2 }),
          xf([
          ell(C.hide, 0, 2.05, 2.92, 0.5, 0.4, 0.48, { b: 'head', k: 0.15 }), cap(C.hide, [0, 1.98, 3.15], [0, 1.82, 3.75], 0.38, 0.27, { b: 'head', k: 0.18 }), both((s) => ell(C.hide, s * 0.36, 1.88, 2.95, 0.2, 0.28, 0.32, { b: 'head', k: 0.1 })), ell('#3a1418', 0, 1.6, 3.45, 0.27, 0.09, 0.5, { sub: 1, k: 0.04, b: 'head' }),
          cap(C.hide, [0, 1.62, 2.85], [0, 1.5, 3.68], 0.38, 0.24, { b: 'jaw', k: 0.04, c2: C.hide2 }), both((s) => ell(C.glass, s * 0.13, 1.93, 4.0, 0.055, 0.045, 0.05, { paint: 1, soft: 0.02, b: 'head' })),
          // teeth: an underbite, one tusk worn to a stump
          both((s) => [tube(C.horn, [[s * 0.24, 1.55, 3.6], [s * 0.36, 1.72, 3.72], [s * 0.36, s < 0 ? 1.86 : 2.1, 3.74]], [0.085, 0.075, s < 0 ? 0.045 : 0.004], { b: 'jaw', m: 'horn', c2: C.horn2, g: [1, 0], sides: 8 }), range(5, (i, t) => tube(C.horn, [[s * (0.3 - t * 0.02), 1.72, 3.05 + t * 0.62], [s * (0.31 - t * 0.02), 1.56 - (i % 2) * 0.05, 3.06 + t * 0.62]], [0.05, 0.004], { b: 'head', m: 'horn', sides: 6, seg: 3 }))]),
          // plates of the face: a prow over the nose, heavy brows
          slab([0, 2.02, 4.06], [0, 2.45, 2.7], 0.36, [0, 1, 0.25], 'head'), slab([0, 1.66, 4.0], [0, 2.14, 3.98], 0.26, [0, 0.1, 1], 'head', { tip: 0.75, c2: C.rock }), both((s) => [orb(C.glass, [s * 0.15, 1.92, 4.05], [0.06, 0.045, 0.05], { b: 'head', m: 'gloss', sides: 9 }), orb(C.lava, [s * 0.15, 1.905, 4.085], [0.03, 0.02, 0.025], { b: 'head', emit: 1, sides: 7 }), slab([s * 0.2, 1.96, 3.95], [s * 0.34, 1.72, 3.5], 0.17, [s, 0.1, 0.2], 'head')]), both((s) => [slab([s * 0.2, 2.06, 3.62], [s * 0.42, 2.36, 2.72], 0.22, [s * 0.5, 1, 0.1], 'head'), slab([s * 0.36, 2.0, 3.3], [s * 0.66, 1.98, 2.5], 0.26, [s, 0.2, 0], 'head'), slab([s * 0.33, 1.66, 3.3], [s * 0.6, 1.52, 2.55], 0.24, [s, -0.2, 0], 'jaw')]),
          // horns: one whole, sweeping forward. The other broke in a fight nobody else remembers, and still glows
          tube(C.horn2, [[0.36, 2.3, 2.72], [0.85, 2.62, 2.42], [1.32, 2.66, 2.72], [1.42, 2.7, 3.35], [1.2, 2.95, 3.85]], [0.25, 0.22, 0.17, 0.1, 0.005], { b: 'head', m: 'horn', c2: C.horn, g: [0.25, 1], ridge: 0.14, ridges: 11, sides: 10, seg: 34 }),
          tube(C.horn2, [[-0.36, 2.3, 2.72], [-0.78, 2.6, 2.46], [-1.12, 2.66, 2.58]], [0.25, 0.22, 0.185], { b: 'head', m: 'horn', ridge: 0.14, ridges: 5, sides: 10, seg: 14, cap: 0 }), orb(C.lava, [-1.13, 2.66, 2.585], [0.09, 0.15, 0.15], { b: 'head', emit: 0.9, sides: 8 }), range(4, (i) => gem(C.horn2, [-1.08, 2.66 + Math.cos(i * 1.7) * 0.13, 2.57 + Math.sin(i * 1.7) * 0.13], [-1.32 - (i % 2) * 0.1, 2.67 + Math.cos(i * 1.7) * 0.15, 2.6 + Math.sin(i * 1.7) * 0.15], 0.07, { b: 'head', m: 'horn', sides: 4 })),
          // a beard of basalt
          range(9, (i, t) => { const x = (t - 0.5) * 0.72, k = 1 - Math.abs(t - 0.5) * 1.3; return col6(C.bas, [x, 1.5, 2.86 + k * 0.42], [x * 1.15, 1.18 - k * 0.42 - R() * 0.1, 2.72 + k * 0.4], 0.085, 'jaw', { c2: C.lava, emit2: 0.35, g: [0.75, 1.1] }); })], 1.22, [0, 2.05, 2.6]),
          // plates down the neck and shoulders
          range(3, (k) => both((s) => range(3, (i) => { const a = 0.35 + i * 0.62, z = 1.55 + k * 0.38, r = 0.86 - k * 0.12; return slab([s * Math.sin(a) * r * 0.9, 2.14 + Math.cos(a) * r * 0.9, z + 0.3], [s * Math.sin(a) * r * 1.16, 2.16 + Math.cos(a) * r * 1.14, z - 0.36], 0.3, [s * Math.sin(a), Math.cos(a), 0.2], 'neck'); }))),
          // legs: pillars that go on their knuckles in front
          legs4((n, sx, sz) => { const Fr = sz > 0, z = Fr ? 1.42 : -1.45, x = Fr ? 1.18 : 0.98; return [beastLeg(C.hide, n, sx, Fr, { at: [x, z], h: Fr ? 2.1 : 1.95, r: Fr ? 0.46 : 0.42, c2: C.rock2 }), ell(C.rock2, sx * x, 0.26, z + 0.22, 0.44, 0.28, 0.46, { b: n, k: 0.15, m: 'stone' }),
            range(4, (i, t) => { const u = (t - 0.5) * 2, bx = sx * x + u * 0.36, bz = z + 0.56 - Math.abs(u) * 0.1, sh = Fr && sx > 0 && i === 2 ? 0.55 : 1; return [ell(C.rock2, bx, 0.2, bz, 0.13, 0.17, 0.2, { b: n, k: 0.05, m: 'stone' }), tube(C.claw, [[bx, 0.26, bz + 0.1], [bx + u * 0.03, 0.27, bz + 0.12 + 0.22 * sh], [bx + u * 0.05, 0.03, bz + 0.12 + 0.36 * sh]], [0.1, 0.085, sh < 1 ? 0.05 : 0.004], { b: n, m: 'gloss', c2: C.horn2, sides: 7 })]; }),
            range(3, (i, t) => slab([sx * (x + 0.3), (Fr ? 1.5 : 1.35) - t * 0.75, z + 0.22 + (Fr ? -0.25 + t * 0.35 : 0.15 - t * 0.35)], [sx * (x + 0.5 - t * 0.06), (Fr ? 1.1 : 0.98) - t * 0.72, z - 0.12 + (Fr ? -0.3 + t * 0.4 : 0.05 - t * 0.35)], 0.36 - t * 0.08, [sx, 0.1, 0.3], n, { b: n })), slab([sx * x, 0.42, z + 0.42], [sx * x, 1.02, z + (Fr ? 0.42 : 0.12)], 0.3, [0, 0.2, 1], n)]; }),
          // the tail, long as a road, with a fist of columns at the end
          tube(C.hide, [[0, 1.95, -1.2], [0, 1.62, -2.6], [0.1, 0.95, -3.4], [0.3, 0.55, -4.1], [0.55, 0.42, -4.75]], [0.7, 0.68, 0.46, 0.32, 0.22], { b: ['body', 'tail', 'tail', 'tail2', 'tail2'], m: 'hide', c2: C.rock2, seg: 26, sides: 14 }),
          range(9, (i, t) => { const q = [[0, 2.1, -2.5], [0.1, 1.34, -3.4], [0.32, 0.84, -4.15], [0.52, 0.62, -4.6]], x = t * 2.99, k = Math.floor(x), p = lerp3(q[k], q[Math.min(3, k + 1)], x - k); return slab(add(p, [0, -0.12, 0.2]), add(p, [0, 0.42 - t * 0.2, -0.42]), 0.5 - t * 0.25, [0, 1, 0.4], t < 0.45 ? 'tail' : 'tail2'); }),
          range(12, (i) => { const a = i * 2.4, q = Math.sqrt(i / 12) * 0.62, p = [0.56, 0.44, -4.75]; return col6(C.bas, add(p, [Math.sin(a) * q * 0.25, Math.cos(a) * q * 0.2, 0.15]), add(p, [Math.sin(a) * q * 0.75, Math.max(-0.28, Math.cos(a) * q * 0.62), -0.66 + q * 0.5 - R() * 0.1]), 0.13, 'tail2', { c2: C.lava, emit2: 0.4, g: [0.8, 1.15] }); }),
          // old wounds: across the blind side of the face, over the ribs, a cracked chest where the fire shows
          tube(C.scar, [[-0.12, 2.36, 3.42], [-0.36, 2.12, 3.32], [-0.46, 1.82, 3.24]], [0.01, 0.035, 0.008], { b: 'head', sides: 5, seg: 10 }), [[[0.3, 1.9, 2.05], [0.55, 1.62, 1.98], [0.5, 1.36, 1.9], [0.62, 1.12, 1.6]], [[-0.2, 1.62, 2.2], [0.05, 1.38, 2.1], [-0.12, 1.12, 1.95], [0.04, 0.95, 1.6]]].map((l) => tube(C.lava, l, [0.01, 0.06, 0.045, 0.01], { b: 'body', emit: 1, sides: 6, seg: 14 })),
          // its breath
          range(26, (i, t) => { const a = i * 2.4 + t, r = 0.1 + t * 0.2 + (i % 3) * 0.06, y = 3.95 + t * 1.35; return orb(i % 4 ? C.ash2 : C.ash3, [Math.sin(a) * (0.1 + t * 0.32) + t * 0.12, y, 0.05 + Math.cos(a) * (0.1 + t * 0.2) - t * t * 0.95], r, { b: 'smoke', m: 'cloud', c2: C.ash, g: [0, 0.8 - t * 0.4], emit: Math.max(0, 0.8 - t * 1.3), emit2: 0, sides: 9 }); }),
          // plates along the back, down from the rim to the tail
          range(6, (i, t) => [-1, 0, 1].map((k) => slab([k * 0.42, 3.05 - t * 1.0 - Math.abs(k) * 0.14, -0.6 - t * 1.55], [k * 0.52, 3.14 - t * 1.0 - Math.abs(k) * 0.16, -1.2 - t * 1.6], 0.46 - t * 0.08, [k * 0.5, 1, -0.5], 'body', { c2: i % 2 ? C.rock2 : C.bas }))),
        ],
        decals: [eyes('head', [0, 2.06, 3.1], 1.05, 0.1, 0.115, { style: 'glow', iris: '#ffc24a', emit: 1.2, wide: 1.5, slant: 0.35 })],
      };
    },
  },
  lavalamb: {
    element: 'fire', stage: 1, next: 'magmaram', plan: 'quad', speed: 1.7, habitat: ['scorch', 'rock', 'meadow'], awake: 'day',
    colors: { soot: '#3a2a35', soot2: '#5c4350', foam: '#ff9a2e', foam2: '#ffd070', deep: '#f2551f', crust: '#6b3a3c', cheek: '#ff7a5a', ear: '#ff9a6a', hoof: '#241a22', glow: '#fff0b8' },
    build: (C) => {
      const R = rnd(8), W = (n, at, r, s0, s1, b, skip) => range(n, (i) => { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q]; if (skip && skip(d)) return null; const s = s0 + (s1 - s0) * R(), k = i % 7 === 3; return ell(k ? C.deep : i % 3 ? C.foam : C.foam2, at[0] + d[0] * r[0], at[1] + d[1] * r[1], at[2] + d[2] * r[2], s, s, s, { b, k: 0.014, emit: k ? 0.35 : 0.42, c2: k ? C.foam : C.foam2, gd: [d[0] * 0.5, 0.8, d[2] * 0.5], gr: [0.35, 1], m: 'cloud' }); });
      return {
        step: 0.0155, mat: 'fur',
        bones: { ...quadRig(0.12, 0.3, 0.16, -0.17, [0, 0.42, 0]), head: { p: [0, 0.62, 0.26], parent: 'body' }, earL: { p: [-0.17, 0.72, 0.28], parent: 'head', mo: ['z', 0.07, 1.6] }, earR: { p: [0.17, 0.72, 0.28], parent: 'head', mo: ['z', -0.07, 1.6, 0.5] }, tail: { p: [0, 0.48, -0.34], parent: 'body' }, tuft: { p: [0, 0.84, 0.28], parent: 'head' } },
        prims: [
          // it was born where the lava foams, and took some along. The wool bubbles when it is happy, and pops when it sneezes
          ell(C.deep, 0, 0.45, -0.02, 0.24, 0.215, 0.29, { b: 'body', emit: 0.3 }), W(46, [0, 0.46, -0.02], [0.235, 0.21, 0.285], 0.075, 0.125, 'body', (d) => d[1] < -0.8),
          ell(C.soot, 0, 0.67, 0.36, 0.165, 0.155, 0.15, { b: 'head', k: 0.04 }), ell(C.soot2, 0, 0.605, 0.455, 0.1, 0.075, 0.085, { b: 'head', k: 0.05 }),
          W(15, [0, 0.8, 0.27], [0.12, 0.07, 0.1], 0.06, 0.085, 'tuft', (d) => d[1] < -0.5),
          both((s) => [blade(C.soot, [s * 0.13, 0.735, 0.32], [s * 0.36, 0.64, 0.33], 0.075, { shape: 'leaf', b: 'ear' + L(s), n: [s * 0.35, 1, 0.5], th: 0.028, m: 'fur', bow: 0.12 }), blade(C.ear, [s * 0.155, 0.745, 0.342], [s * 0.325, 0.67, 0.36], 0.042, { shape: 'leaf', b: 'ear' + L(s), n: [s * 0.35, 1, 0.5], th: 0.018, bow: 0.13, emit: 0.25 })]),
          legs4((n, sx, sz) => { const z = sz > 0 ? 0.15 : -0.17, x = sx * 0.125; return [cap(C.soot, [x, 0.32, z], [x * 1.05, 0.09, z + 0.01], 0.062, 0.046, { b: n, k: 0.03 }), lathe(C.hoof, [x * 1.05, 0, z + 0.015], [x * 1.05, 0.09, z + 0.01], [[0.001, 0], [0.058, 0.02], [0.056, 0.4], [0.044, 1], [0.001, 1.02]], { b: n, m: 'gloss', c2: C.deep, emit2: 0.4, g: [0.6, 1], sides: 12 }), halo(C.foam, [x * 1.05, 0.1, z + 0.01], 0.047, 0.013, n, { f: [0, 1, 0], emit: 0.7, seg: 12, sides: 5 })]; }),
          W(10, [0, 0.5, -0.36], [0.05, 0.05, 0.06], 0.045, 0.06, 'tail'),
          // a few loose bubbles, and a little crust where it has already cooled
          [[0.2, 0.86, -0.12, 0.035], [-0.16, 0.92, -0.2, 0.026], [0.06, 1.0, -0.08, 0.02]].map(([x, y, z, r]) => orb(C.foam2, [x, y, z], r, { b: 'tail', emit: 0.7, c2: C.foam, m: 'gloss', sides: 10 })),
          range(7, (i) => { const a = 1.3 + i * 0.75, e = 0.35 + R() * 0.75, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; return ell(C.crust, d[0] * 0.33, 0.46 + d[1] * 0.3, -0.02 + d[2] * 0.4, 0.075, 0.05, 0.085, { paint: 1, soft: 0.01, rough: 0.03, freq: 26, m: 'stone', emit: 0 }); }),
        ],
        decals: [eyes('head', [0, 0.685, 0.4], 0.62, 0.0, 0.056, { style: 'jewel', iris: '#ff8a2e', iris2: '#ffe28a', wide: 0.92 }), cheeks('head', [0, 0.655, 0.38], 0.95, -0.28, [0.03, 0.02, 0.01], C.cheek), nose('head', [0, 0.62, 0.44], 0.12, [0.022, 0.015, 0.01], '#ff9a7a'), smile('head', [0, 0.595, 0.44], -0.12, 0.026, 0.5, 0.006)],
      };
    },
  },
  magmaram: {
    element: 'fire', stage: 2, plan: 'quad', speed: 2.4, habitat: ['scorch', 'rock'], awake: 'day', evo: { by: 'grow' },
    colors: { hide: '#5a3f46', hide2: '#8a5f58', crust: '#4c4048', crust2: '#85737a', seam: '#ff6a1c', hot: '#ffc24a', glass: '#150f1c', glass2: '#6a4a8a', edge: '#ff8a3a', face: '#a98d86', bone: '#efe2cf', hoof: '#1f171d', beard: '#ff9a3a' },
    build: (C) => {
      const R = rnd(14);
      const curl = (s) => range(26, (i, t) => { if (!i) return [s * 0.06, 1.42, 0.8]; const a = -0.32 + t * 9.6, r = 0.38 * (1 - t * 0.72), x = 0.1 + 0.5 * Math.pow(t, 0.8) + 0.14 * Math.sin(Math.min(1, t * 2.2) * Math.PI); return [s * x, 1.29 + Math.cos(a) * r, 0.66 - Math.sin(a) * r]; });
      return {
        step: 0.034, mat: 'fur',
        bones: { ...quadRig(0.3, 0.95, 0.36, -0.55, [0, 1.05, 0]), neck: { p: [0, 1.2, 0.45], parent: 'body' }, head: { p: [0, 1.36, 0.72], parent: 'neck' }, tail: { p: [0, 1.15, -0.82], parent: 'body' }, flame: { p: [0, 1.1, 0.95], parent: 'head' } },
        prims: [
          // the foam has set. Every pillow of the fleece is a night it slept through cold weather, and it is still warm in between. It settles arguments by leaning on them
          trunk(C.seam, { w: 0.4, top: 1.42, low: 0.68, zf: 0.3, zb: -0.55, rump: 1.28, waist: 0.95 }).flat(9).map((q) => ({ ...q, emit: 0.75 })), cap(C.hide, [0, 1.12, 0.42], [0, 1.34, 0.68], 0.27, 0.19, { b: 'neck', k: 0.1 }),
          // pillow lava
          range(118, (i) => { const n = 118, y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q]; if (d[1] < -0.72) return null; const fr = 0.5 + 0.5 * d[2], s = 0.084 + 0.036 * fr + R() * 0.022; return orb(i % 4 ? C.crust : C.crust2, [d[0] * (0.44 + fr * 0.05), 1.07 + d[1] * (0.36 + fr * 0.08) + fr * 0.05, -0.15 + d[2] * 0.68], [s, s * 0.86, s], { b: 'body', m: 'stone', c2: C.crust2, g: [0.45, 1.1], sides: 9, rot: [i, i * 2, 0] }); }),
          ringOf(15, (a, i) => orb(i % 3 ? C.crust : C.crust2, [Math.sin(a) * 0.27, 1.2 + Math.cos(a) * 0.27, 0.52 - Math.cos(a) * 0.06], [0.11, 0.1, 0.12], { b: 'neck', m: 'stone', c2: C.crust2, sides: 9 })), ringOf(14, (a) => orb(C.seam, [Math.sin(a) * 0.255, 1.2 + Math.cos(a) * 0.255, 0.56 - Math.cos(a) * 0.06], 0.085, { b: 'neck', emit: 0.85, sides: 7 })),
          range(13, (i) => { const r = i * 2.4, q = Math.sqrt(i / 13) * 0.3; return orb(i % 3 ? C.crust : C.crust2, [Math.sin(r) * q * 1.05, 0.94 + Math.cos(r) * q * 0.85, 0.7 - q * q * 1.4], [0.1, 0.095, 0.09], { b: 'body', m: 'stone', c2: C.crust2, sides: 9 }); }),
          // a Roman nose
          ell(C.hide, 0, 1.4, 0.82, 0.16, 0.17, 0.19, { b: 'head', k: 0.08 }), cap(C.hide, [0, 1.4, 0.92], [0, 1.18, 1.17], 0.135, 0.09, { b: 'head', k: 0.06, c2: C.face }), ell(C.face, 0, 1.15, 1.2, 0.082, 0.07, 0.06, { b: 'head', k: 0.04 }), ell(C.face, 0, 1.46, 1.02, 0.07, 0.14, 0.1, { paint: 1, soft: 0.04 }),
          both((s) => [ell(C.hoof, s * 0.045, 1.165, 1.255, 0.018, 0.014, 0.02, { paint: 1, soft: 0.006 }), blade(C.hide2, [s * 0.15, 1.42, 0.78], [s * 0.4, 1.33, 0.82], 0.075, { shape: 'leaf', b: 'head', n: [0, 1, 0.5], th: 0.025, m: 'fur' })]),
          // horns of obsidian, a whole turn and a half
          both((s) => { const P = curl(s); return [tube(C.glass, P, (t) => 0.155 * Math.pow(1 - t, 0.75) + 0.004, { b: 'head', m: 'crystal', sides: 6, seg: 58, c2: C.glass2, g: [0.1, 1], ridge: 0.2, ridges: 20 }), tube(C.edge, P.slice(1, -1).map((p, i, l) => { const t = i / (l.length - 1), k = 0.134 * Math.pow(1 - t, 0.75); return add(p, [s * k * 0.85, 0, 0]); }), (t) => 0.02 * (1 - t * 0.8), { b: 'head', emit: 0.95, c2: C.seam, sides: 5, seg: 48 })]; }),
          // legs of a climber
          legs4((n, sx, sz) => { const F = sz > 0, z = F ? 0.34 : -0.58, x = F ? 0.27 : 0.25; return [beastLeg(C.hide, n, sx, F, { at: [x, z], h: F ? 0.98 : 0.95, r: 0.125, c2: C.glass }), both((q) => lathe(C.hoof, [sx * x + q * 0.045, 0, z + 0.06], [sx * x + q * 0.03, 0.15, z + 0.02], [[0.001, 0], [0.066, 0.02], [0.062, 0.4], [0.05, 1], [0.001, 1.02]], { b: n, m: 'gloss', sides: 9, sx: 1.4 })), halo(C.seam, [sx * x, 0.155, z + (F ? 0.03 : 0)], 0.078, 0.014, n, { f: [0, 1, 0], emit: 0.9, seg: 14, sides: 5 }), range(2, (i) => orb(C.crust, [sx * (x + 0.09 - i * 0.005), 0.92 - i * 0.12, z + (F ? -0.06 : 0.06) + (i % 2) * 0.07], 0.1 - i * 0.012, { b: n, m: 'stone', c2: C.crust2, sides: 8 }))]; }),
          range(5, (i) => orb(i % 2 ? C.crust : C.crust2, [Math.sin(i * 2.4) * 0.05, 1.1 - i * 0.035, -0.83 - (i % 3) * 0.035], 0.08, { b: 'tail', m: 'stone', sides: 8 })),
          // a beard that burns
          flames(C.seam, C.hot, [0, 1.13, 1.08], [0, -1, 0.12], 0.075, 0.3, 'flame', { n: 5 }),
        ],
        decals: [eyes('head', [0, 1.42, 0.9], 1.0, 0.08, 0.04, { style: 'beast', white: '#ffb84a', iris: '#ff6a1c', lid: 0.35, lidC: '#4a333a', tilt: -0.3, wide: 1.2 })],
      };
    },
  },
};
