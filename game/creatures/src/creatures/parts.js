/* Project Wonder — creatures/parts.js
   Ready-made parts for creatures: faces, legs and paws, feathered and skin wings, manes, antlers, tails, flames, crystals.
   Everything returns shapes for spec.prims (or decals, for faces); quadRig and bipedRig return bones. +z is forward. */
import { ell, cap, tor, box, shard, leaf, both } from './sculpt.js';
import { tube, blade, web, gem, lathe, orb } from './pieces.js';
export { ell, cap, tor, box, shard, leaf, both, tube, blade, web, gem, lathe, orb };

export const L = (s) => (s < 0 ? 'L' : 'R');
// faces: eyes, cheeks, noses and mouths, placed onto the surface from a point inside the head
export const eyes = (b, at, sx, sy, size, o = {}) => both((s) => ({ kind: 'eye', b, at, dir: [s * sx, sy, 1], size, side: s, ...o }));
export const cheeks = (b, at, sx, sy, r = [0.055, 0.034, 0.014], c = '#ff9db4') => both((s) => ({ kind: 'spot', b, at, dir: [s * sx, sy, 1], r, c, rz: -s * 0.15 }));
export const nose = (b, at, sy, r, c = '#3a2630') => ({ kind: 'spot', b, at, dir: [0, sy, 1], r, c });
export const smile = (b, at, sy, w, curve = 0.5, t = 0.011) => ({ kind: 'smile', b, at, dir: [0, sy, 1], w, curve, t });
export const mouthLine = (b, at, sy, pts, t = 0.01, c = '#3a2a40') => ({ kind: 'line', b, at, dir: [0, sy, 1], pts, t, c });
// a cat-like "w" mouth
export const wMouth = (b, at, sy, w, t = 0.009) => mouthLine(b, at, sy, [[-w, 0.25 * w], [-w * 0.5, -0.3 * w], [0, 0.12 * w], [w * 0.5, -0.3 * w], [w, 0.25 * w]], t);
// an open mouth (with a tongue), and fangs
export const openMouth = (b, at, sy, r, c = '#4a2236', tongue = '#ff8fa0') => [{ kind: 'spot', b, at, dir: [0, sy, 1], r: [r, r * 0.85, r * 0.45], c },
  { kind: 'spot', b, at, dir: [0, sy, 1], v: -r * 0.35, r: [r * 0.6, r * 0.42, r * 0.4], c: tongue, lift: r * 0.12 }];
export const fang = (b, at, sy, u, v, size, c = '#ffffff') => ({ kind: 'spot', b, at, dir: [0, sy, 1], u, v, r: [size * 0.45, size, size * 0.4], c, lift: size * 0.2 });
export const legs4 = (fn) => [['FL', -1, 1], ['FR', 1, 1], ['BL', -1, -1], ['BR', 1, -1]].map(([n, sx, sz]) => fn('leg' + n, sx, sz)).flat();
// a chain of capsules through points, tapering from r0 to r1
export const chain = (c, pts, r0, r1, o = {}) => pts.slice(1).map((p, i) => cap(c, pts[i], p, r0 + (r1 - r0) * i / (pts.length - 1), r0 + (r1 - r0) * (i + 1) / (pts.length - 1), typeof o === 'function' ? o(i) : o));
// a five-pointed star facing forward
export const star = (c, x, y, z, r, o = {}) => [ell(c, x, y, z, r * 0.4, r * 0.4, r * 0.25, o), [0, 1, 2, 3, 4].map((i) => { const a = i / 5 * Math.PI * 2; return cap(c, [x, y, z], [x + Math.sin(a) * r, y + Math.cos(a) * r, z], r * 0.28, r * 0.06, { ...o, k: 0.01 }); })];


// ----- small maths -----
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));
export const ringOf = (n, f, a0 = 0) => Array.from({ length: n }, (_, i) => f(a0 + i / n * Math.PI * 2, i));   // f(angle, i)
export const mir = (s, p) => [p[0] * s, p[1], p[2]];   // the same point on side s
// a smooth walk along points: t = 0..1
export const path = (P, t) => { const n = P.length - 1, x = Math.min(0.9999, Math.max(0, t)) * n, i = Math.floor(x), f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
export const rnd = (seed) => { let h = seed * 9301 + 49297; return () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; }; };

// ----- skeletons -----
// four legs: x half width, h hip height, zf / zb front and back; head and tail are up to you
export const quadRig = (x, h, zf, zb, body, more = {}) => ({ body: { p: body }, legFL: { p: [-x, h, zf], parent: 'body' }, legFR: { p: [x, h, zf], parent: 'body' }, legBL: { p: [-x, h, zb], parent: 'body' }, legBR: { p: [x, h, zb], parent: 'body' }, ...more });
export const bipedRig = (x, h, body, arm, more = {}) => ({ body: { p: body }, legL: { p: [-x, h, 0], parent: 'body' }, legR: { p: [x, h, 0], parent: 'body' }, armL: { p: [-arm[0], arm[1], arm[2] || 0], parent: 'body' }, armR: { p: arm, parent: 'body' }, ...more });
// a chain of bones along points: bones.tail, tail2, tail3… Returns { bones, names }. Each sways a little later than the last.
export const rope = (name, pts, parent, mo) => { const bones = {}, names = []; pts.forEach((p, i) => { const n = name + (i ? i + 1 : ''); bones[n] = { p, parent: i ? names[i - 1] : parent, mo: mo ? mo(i) : undefined }; names.push(n); }); return { bones, names }; };

// ----- legs and feet -----
// a paw with toes (and claws, if claw is a colour). at = centre of the foot on the ground, r = size
export const paw = (c, at, r, b, o = {}) => { const [x, , z] = at, n = o.toes || 3; return [ell(c, x, r * 0.52, z + r * 0.25, r * 0.95, r * 0.55, r * 1.15, { b, k: r * 0.5, m: o.m }),
  range(n, (i, t) => { const u = (t - 0.5) * 2; return [ell(c, x + u * r * 0.58, r * 0.4, z + r * (1.12 - Math.abs(u) * 0.22), r * 0.36, r * 0.38, r * 0.45, { b, k: r * 0.16, m: o.m }),
    o.claw && tube(o.claw, [[x + u * r * 0.6, r * 0.42, z + r * 1.42], [x + u * r * 0.64, r * 0.34, z + r * 1.72], [x + u * r * 0.66, r * 0.08, z + r * 1.86]], [r * 0.15, r * 0.11, 0.001], { b, m: 'gloss', sides: 6 })]; })]; };
export const hoof = (c, at, r, b, o = {}) => lathe(c, [at[0], 0, at[2] + r * 0.18], [at[0], r * 1.5, at[2]], [[0.001, 0], [r * 1.12, 0.01], [r * 1.08, 0.2], [r * 0.8, 1], [0.001, 1.02]], { b, m: 'gloss', c2: o.c2, sx: 0.92 });
// a hunter's hind or front leg in three parts, with a real knee and hock. p: [hip, knee, ankle, foot]; r: four radii
export const leg = (c, p, r, b, o = {}) => [cap(c, p[0], p[1], r[0], r[1], { b, k: r[0] * 0.6, ...o }), cap(c, p[1], p[2], r[1], r[2], { b, k: r[2] * 0.6, ...o }), cap(o.c2 || c, p[2], p[3], r[2], r[3], { b, k: r[2] * 0.5, m: o.m })];
// the trunk of a heavy four-legged beast: ribcage, withers, breast keel, tucked waist, rump, and shoulder and thigh as muscles of their own
// o: { w half width of the chest, top withers y, low chest y, zf, zb, rump y, waist (0..1) }
export const trunk = (c, o) => { const { w, top, low, zf, zb, rump } = o, my = (top + low) / 2, ry = (top - low) / 2, q = o.waist ?? 0.66, rest = { b: 'body', m: o.m, c2: o.c2, gd: o.gd || [0, 1, 0], gr: o.gr || [0.3, 1] };
  return [ell(c, 0, my, zf - 0.1, w, ry, w * 1.3, rest), ell(c, 0, top - ry * 0.28, zf - 0.08, w * 0.62, ry * 0.42, w * 0.95, { ...rest, k: w * 0.4 }), ell(c, 0, low + ry * 0.62, zf + w * 0.42, w * 0.5, ry * 0.62, w * 0.6, { ...rest, k: w * 0.35 }),
    ell(c, 0, (my + rump) / 2 - ry * 0.12, (zf + zb) / 2 - 0.04, w * q, ry * 0.62, Math.abs(zf - zb) * 0.46, { ...rest, k: w * 0.5 }), ell(c, 0, rump - ry * 0.42, zb + 0.02, w * 0.78, ry * 0.6, w * 0.8, { ...rest, k: w * 0.4 }),
    both((s) => ell(c, s * w * 0.74, my + ry * 0.12, zf - 0.02, w * 0.36, ry * 0.68, w * 0.56, { ...rest, rot: [0.32, 0, s * 0.12], k: 0.045 }))]; };
// its legs. r = thickness; F front or hind; at = [x, z] of the foot; h = height of shoulder or hip; lean moves the elbow or knee
export const beastLeg = (c, n, sx, F, o) => { const [x, z] = o.at, h = o.h, r = o.r, X = sx * x, i = sx * (o.in ?? x * 0.78), q = { b: n, m: o.m, c2: o.c2, gd: [0, -1, 0], gr: [0.3, 1] };
  return F ? [cap(c, [i, h, z + 0.03], [X * 1.04, h * 0.6, z - r * 1.05], r * 1.18, r * 0.9, { ...q, k: r * 0.7 }), cap(c, [X * 1.04, h * 0.6, z - r * 0.95], [X, h * 0.24, z + r * 0.1], r * 0.86, r * 0.52, { ...q, k: r * 0.4 }), ell(c, X * 1.03, h * 0.5, z - r * 0.3, r * 0.72, h * 0.15, r * 0.8, { ...q, k: r * 0.35 }), cap(c, [X, h * 0.24, z + r * 0.1], [X, r * 0.6, z + r * 0.3], r * 0.56, r * 0.64, { ...q, k: r * 0.4 })]
    : [ell(c, sx * x * 0.92, h * 0.84, z + r * 0.35, r * 1.12, h * 0.27, r * 1.65, { ...q, rot: [-0.45, 0, 0], k: r * 0.6 }), cap(c, [i, h * 0.84, z + r * 0.3], [X * 1.04, h * 0.53, z + r * 1.25], r * 1.15, r * 0.74, { ...q, k: r * 0.6 }), cap(c, [X * 1.04, h * 0.54, z + r * 1.15], [X, h * 0.3, z - r * 0.95], r * 0.74, r * 0.42, { ...q, k: r * 0.3 }), cap(c, [X, h * 0.31, z - r * 0.95], [X, r * 0.6, z - r * 0.1], r * 0.46, r * 0.56, { ...q, k: r * 0.3 })]; };
// bird foot: three toes forward, one back
export const talon = (c, at, r, b, claw = '#2a2230') => { const [x, y, z] = at; return [[-0.55, 1], [0, 1.12], [0.55, 1], [Math.PI, 0.7]].map(([a, l]) => { const e = [x + Math.sin(a) * r * l, y * 0 + r * 0.14, z + Math.cos(a) * r * l]; return [tube(c, [[x, y, z], [x + Math.sin(a) * r * l * 0.55, r * 0.34, z + Math.cos(a) * r * l * 0.55], e], [r * 0.17, r * 0.17, r * 0.13], { b, m: 'scale', sides: 7 }),
  tube(claw, [e, [e[0] + Math.sin(a) * r * 0.2, r * 0.16, e[2] + Math.cos(a) * r * 0.2], [e[0] + Math.sin(a) * r * 0.32, 0.005, e[2] + Math.cos(a) * r * 0.32]], [r * 0.12, r * 0.08, 0.001], { b, m: 'gloss', sides: 6 })]; }); };

// ----- wings -----
// a feathered wing for side s. J: { sh, el, wr, tip } joints for the RIGHT side (x > 0). o: { c, c2 (tips), cov (coverts), n (long feathers), len, w, back:[x,y,z] (where feathers point near the body), up (normal), b: [arm bone, hand bone], emit2, m }
export function wingF(s, J, o) {
  const pj = [J.sh, J.el, J.wr, J.tip].map((p) => mir(s, p)), n = o.n || 11, back = mir(s, o.back || [0.1, -0.5, -1]), up = mir(s, o.up || [0, 1, 0.1]), B = [].concat(o.b || ('wing' + L(s))), b1 = B[0], b2 = B[1] || B[0], out = [], len = o.len || 0.6;
  const seg = [0, 1, 2].map((i) => Math.hypot(pj[i + 1][0] - pj[i][0], pj[i + 1][1] - pj[i][1], pj[i + 1][2] - pj[i][2])), tot = seg[0] + seg[1] + seg[2];
  const along = (t) => { let d = t * tot; for (let i = 0; i < 3; i++) { if (d <= seg[i] || i === 2) return lerp3(pj[i], pj[i + 1], Math.min(1, d / (seg[i] || 1))); d -= seg[i]; } };
  const outw = unit(add(pj[3], pj[2], -1)), bk = unit(back);
  const row = (cnt, l0, l1, w, c, c2, lift, extra) => range(cnt, (i, t) => { const a = along(0.04 + t * 0.95), k = Math.pow(t, 1.7), d = unit(lerp3(bk, outw, k * 0.92)), l = (l0 + (l1 - l0) * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * len;
    return blade(c, add(a, up, lift), add(add(a, d, l), up, lift * 0.4), w * len, { shape: 'feather', n: up, c2, b: t > 0.55 ? b2 : b1, th: 0.012 * len + 0.003, curl: -0.06 + 0.1 * k, seg: 10, ...extra, m: o.m }); });
  out.push(row(n, 0.72, 1.25, 0.15 * (11 / n + 0.25) / 1.15, o.c, o.c2, 0, { emit2: o.emit2, emit: 0, g: o.g || [0.45, 0.85], rim: o.rim, vein: o.vein, veinE: o.veinE, rimE: o.rimE }));
  out.push(row(Math.round(n * 0.85), 0.46, 0.72, 0.13 * (11 / n + 0.25) / 1.15, o.cov || o.c, o.cov2 || o.cov || o.c, 0.025 * len, {}));
  out.push(row(Math.round(n * 0.85), 0.24, 0.36, 0.115 * (11 / n + 0.25) / 1.15, o.cov3 || o.cov || o.c, undefined, 0.045 * len, {}));
  const r = o.r || len * 0.11; out.push(tube(o.arm || o.cov3 || o.cov || o.c, pj, [r * 1.2, r, r * 0.75, r * 0.25], { b: [b1, b1, b2, b2], flat: 0.8, up, seg: 14, m: o.m || 'fur' }));
  return out;
}
// a skin wing (bat, dragon, bug). fingers: list of [x,y,z] tips for the RIGHT side; sh, wr joints
export function wingB(s, sh, wr, fingers, o) {
  const S = mir(s, sh), Wr = mir(s, wr), b = [].concat(o.b || ('wing' + L(s))), r = o.r || 0.035, root = mir(s, o.root || add(sh, [0, -0.02, -0.25]));
  const ribs = [...fingers.map((f) => { const F = mir(s, f), m = lerp3(Wr, F, 0.5); return [Wr, add(m, mir(s, o.arch || [0, 0.06, 0])), F]; }), [lerp3(S, Wr, 0.45), lerp3(lerp3(S, Wr, 0.45), root, 0.5), lerp3(root, mir(s, fingers[fingers.length - 1]), 0.25)], [S, lerp3(S, root, 0.5), root]];
  return [web(o.c, ribs, { c2: o.c2, sag: o.sag ?? 0.2, b: b[1] || b[0], m: o.m, emit: o.emit, emit2: o.emit2, g: o.g, th: 0.012, pal: o.pal, bil: o.bil }), fingers.map((f, i) => tube(o.bone || o.c, ribs[i], [r * 0.85, r * 0.6, 0.004], { b: b[1] || b[0], sides: 7, m: o.bm || o.m })), tube(o.bone || o.c, [S, add(lerp3(S, Wr, 0.5), mir(s, o.arch || [0, 0.05, 0])), Wr], [r * 1.5, r * 1.2, r], { b, m: o.bm || o.m }),
    o.claw && tube(o.claw, [Wr, add(Wr, mir(s, [0.02, 0.07, 0.03])), add(Wr, mir(s, [0.07, 0.12, 0.05]))], [r * 0.8, r * 0.5, 0.001], { b: b[1] || b[0], m: 'gloss' })];
}

// ----- hair, manes, flames, leaves -----
// a ring of blades round a point: axis = the direction it opens to. o: { n, r0, len, w, lay (0 flat … 1 swept back along axis), a0, a1 (angles, 0 = up), shape, c2, jit, …blade options }
export const ruff = (c, at, axis, o) => { const z = unit(axis), x = unit(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : cross([0, 1, 0], z)), y = cross(z, x), a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2, n = o.n || 12, full = Math.abs(a1 - a0) > 6.2, R = rnd(o.seed || 3), { r0 = 0.1, len = 0.3, w = 0.08, lay = 0.5, jit = 0.12, sy = 1, sx = 1, n: _n, a0: _a, a1: _b, seed: _s, lens, ...rest } = o;
  return range(n, (i) => { const a = a0 + (a1 - a0) * (full ? i / n : n > 1 ? i / (n - 1) : 0.5) + (R() - 0.5) * jit, d = add([x[0] * Math.sin(a) * sx, x[1] * Math.sin(a) * sx, x[2] * Math.sin(a) * sx], y, Math.cos(a) * sy), l = len * (1 + (R() - 0.5) * jit * 2) * (lens ? lens(a, i) : 1), p = add(at, d, r0);
    const e = add(add(p, d, l * Math.sqrt(1 - Math.min(0.98, lay * lay))), z, -l * lay); return blade(Array.isArray(c) ? c[i % c.length] : c, p, e, w, { shape: 'tuft', n: add(z, d, lay), th: w * 0.3, seg: 8, ...rest }); }); };
// flames: a few licking tongues from a point upwards (dir), hot at the root
export const flames = (c, hot, at, dir, r, h, b, o = {}) => { const n = o.n || 5, R = rnd(o.seed || 5), D = unit(dir); return [ringOf(n, (a, i) => { const q = [Math.sin(a) * r * 0.6, (R() - 0.5) * r * 0.5, Math.cos(a) * r * 0.6], l = h * (0.55 + 0.4 * R()), p = add(at, q); return blade(hot, p, add(add(p, D, l), q, 0.5), r * 0.62, { shape: 'flame', n: q, c2: c, g: [0.05, 0.6], b, emit: 1.1, emit2: 0.7, th: r * 0.22, sweep: (R() - 0.5) * 0.5, seg: 9 }); }),
  blade(hot, at, add(at, D, h), r * 0.8, { shape: 'flame', n: [0, 0, 1], c2: c, g: [0.08, 0.7], b, emit: 1.2, emit2: 0.75, th: r * 0.55, sweep: 0.12, seg: 12 })]; };
// a branching antler for side s: pts = main beam (right side), tines: [[t, [dx,dy,dz], r]…]
export const antler = (c, s, pts, r, tines, o = {}) => { const P = pts.map((p) => mir(s, p)); return [tube(c, P, [r, r * 0.85, r * 0.6, 0.004], { seg: 14, ...o }), tines.map(([t, d, k = 0.6]) => { const x = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), a = lerp3(P[i], P[i + 1], x - i), D = mir(s, d); return tube(c, [a, add(add(a, D, 0.55), [0, -Math.hypot(...d) * 0.08, 0]), add(a, D)], [r * k, r * k * 0.75, 0.003], { sides: 7, ...o, g: [0, 1] }); })]; };
// a cluster of crystals growing from a point along dir
export const crystals = (cols, at, dir, h, n, b, o = {}) => { const R = rnd(o.seed || 7), D = unit(dir), X = unit(Math.abs(D[1]) > 0.9 ? cross(D, [0, 0, 1]) : cross(D, [0, 1, 0])), Y = cross(D, X); return range(n, (i) => { const a = i * 2.4 + R(), q = i ? 0.35 + 0.5 * Math.sqrt(i / n) : 0, sp = (o.spread ?? 0.6) * q, d = unit([D[0] + (X[0] * Math.cos(a) + Y[0] * Math.sin(a)) * sp, D[1] + (X[1] * Math.cos(a) + Y[1] * Math.sin(a)) * sp, D[2] + (X[2] * Math.cos(a) + Y[2] * Math.sin(a)) * sp]), base = add(add(add(at, X, Math.cos(a) * q * h * 0.25), Y, Math.sin(a) * q * h * 0.25), D, -h * 0.08), l = h * (i ? 0.4 + 0.4 * R() : 1), c = Array.isArray(cols) ? cols[i % cols.length] : cols; return gem(c, base, add(base, d, l), l * (o.fat ?? 0.17), { b, m: 'crystal', c2: o.c2, emit: o.emit || 0, emit2: o.emit2, sides: 6, turn: R(), ...(o.gem || {}) }); }); };
// bushy fur tips along a line (chest, elbows, cheeks): blades from a, pointing along d
export const tufts = (c, list, w, b, o = {}) => list.map(([a, d]) => blade(c, a, add(a, d), w, { shape: 'tuft', b, th: w * 0.35, seg: 7, n: o.n || [d[0] ? Math.sign(d[0]) : 0, 0.2, 0.6], m: 'fur', curl: o.curl ?? -0.12, ...o }));
// a halo or ring of light, facing f
export const halo = (c, at, R, r, b, o = {}) => { const z = unit(o.f || [0, 0, 1]), x = unit(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : cross([0, 1, 0], z)), y = cross(z, x), a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2; return tube(c, range(o.seg || 25, (i, t) => { const a = a0 + (a1 - a0) * t; return add(add(at, x, Math.sin(a) * R), y, Math.cos(a) * R * (o.sy || 1)); }), r, { b, emit: 0.9, seg: 48, sides: 7, cap: 0, ...o }); };
// a star (n points) as a cut jewel shape, facing f
export const starGem = (c, at, r, b, o = {}) => { const z = unit(o.f || [0, 0, 1]), x = unit(Math.abs(z[1]) > 0.95 ? [1, 0, 0] : cross([0, 1, 0], z)), y = cross(z, x); return ringOf(o.n || 5, (a) => gem(c, at, add(add(at, x, Math.sin(a) * r), y, Math.cos(a) * r), r * (o.fat || 0.3), { sides: 4, up: z, sx: 1, tip: 0.02, b, m: 'gloss', emit: o.emit ?? 0.8, c2: o.c2 })); };
