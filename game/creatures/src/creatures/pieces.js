/* Project Wonder — creatures/pieces.js
   The crisp half of the sculptor. Soft bodies are melted from shapes (sculpt.js); everything thin or sharp
   (wings, feathers, petals, horns, flames, fins, crystals, bells, cloth) is built here as its own clean surface
   and merged into the same skinned mesh. Pieces go in spec.prims next to the soft shapes.

     tube(c, pts, r, o)      a smooth curve with a round or flat section: horns, tails, whiskers, tentacles, vines
     blade(c, a, b, w, o)    a thin shape from a to b: leaf, feather, flame, petal, fin, spike…
     web(c, ribs, o)         a skin stretched over ribs: bat wings, manta wings, capes, fans, frills, veils
     gem(c, a, b, r, o)      a facetted crystal
     lathe(c, a, b, prof, o) a turned shape round the line a→b: bells, pots, shells, hats, drums, lanterns
     orb(c, p, r, o)         a clean ball or egg (r = number or [x,y,z])
   Options for all: b bone (or a list of bones, spread along the piece), c2 colour at the far end, emit / emit2 glow,
   m material (see MATS), g:[from,to] where the colour change happens (0..1).
   Materials: skin fur scale stone gloss crystal star irid cloud */
import * as THREE from '../../lib/three.min.js?v=0.186.0';

export const MATS = {   // [fur, scale, stone, gloss] [crystal, star, irid, cloud]
  skin: [0, 0, 0, 0, 0, 0, 0, 0], fur: [1, 0, 0, 0, 0, 0, 0, 0], scale: [0, 1, 0, 0.35, 0, 0, 0, 0], stone: [0, 0, 1, 0, 0, 0, 0, 0],
  gloss: [0, 0, 0, 1, 0, 0, 0, 0], crystal: [0, 0, 0, 0.8, 1, 0, 0, 0], star: [0, 0, 0, 0, 0, 1, 0, 0], irid: [0, 0, 0, 0.5, 0, 0, 1, 0],
  cloud: [0, 0, 0, 0, 0, 0, 0, 1], shell: [0, 0, 0, 0.7, 0, 0, 0.45, 0], wet: [0, 0, 0, 0.6, 0, 0, 0, 0],
  hide: [0, 0.6, 0.3, 0.12, 0, 0, 0, 0], horn: [0, 0, 0.6, 0.16, 0, 0, 0, 0],   // thick skin; worn horn, claw and bone
};
export const matOf = (m) => (Array.isArray(m) ? m : MATS[m || 'skin'] || MATS.skin);

export const tube = (c, pts, r, o = {}) => ({ piece: 'tube', c, pts, r, ...o });
export const blade = (c, a, b, w, o = {}) => ({ piece: 'blade', c, a, b: undefined, bb: b, w, ...o, bone: o.b });
export const web = (c, ribs, o = {}) => ({ piece: 'web', c, ribs, ...o });
export const gem = (c, a, b, r, o = {}) => ({ piece: 'gem', c, a, bb: b, r, ...o, bone: o.b });
export const lathe = (c, a, b, prof, o = {}) => ({ piece: 'lathe', c, a, bb: b, prof, ...o, bone: o.b });
export const orb = (c, p, r, o = {}) => ({ piece: 'orb', c, p, r, ...o });

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const col3 = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => a + (b - a) * t, clamp01 = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const t = clamp01((x - a) / (b - a || 1e-6)); return t * t * (3 - 2 * t); };
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// widths along a blade, 0 at the root to 1 at the tip
export const PROFILES = {
  leaf: (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) * (1 - 0.12 * t) + 0.02,
  feather: (t) => (t < 0.18 ? 0.35 + 0.65 * sm(0, 0.18, t) : 1) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.62) / 0.38), 2.4))),
  flame: (t) => (t < 0.25 ? 0.55 + 0.45 * Math.sin(t / 0.25 * Math.PI / 2) : Math.pow(1 - (t - 0.25) / 0.75, 0.85)),
  petal: (t) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, 1.35) * 0.93 + 0.03)), 0.7),
  fin: (t) => (1 - t * 0.25) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3))),
  spike: (t) => 1 - t,
  tuft: (t) => Math.pow(1 - t, 0.6) * (0.75 + 0.25 * Math.sin(Math.min(1, t * 3) * Math.PI / 2)),
  sword: (t) => (t > 0.72 ? (1 - t) / 0.28 : 1),
  heart: (t) => Math.sin(Math.PI * Math.pow(t, 1.7) * 0.98 + 0.03),
};

// ----- building -----
// each piece makes a "surface": points, colours and glow in a grid (or loose triangles for gems)
function gridMesh(nu, nv, at, closedV, flip, out, smooth = true) {
  const p = [], uv = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(at(i / nu, j / nv)); uv.push([i / nu, j / nv]); }
  const w = nv + 1, idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * w + j, b = a + 1, c = a + w, d = c + 1;
    if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const n = p.map(() => new THREE.Vector3()), A = new THREE.Vector3(), B = new THREE.Vector3();
  for (let k = 0; k < idx.length; k += 3) {
    const [i, j, l] = [idx[k], idx[k + 1], idx[k + 2]];
    A.subVectors(p[j], p[i]); B.subVectors(p[l], p[i]); A.cross(B);
    n[i].add(A); n[j].add(A); n[l].add(A);
  }
  if (closedV) for (let i = 0; i <= nu; i++) { const a = n[i * w], b = n[i * w + nv]; a.add(b); b.copy(a); }
  for (const end of [0, nu]) {   // a row pinched to one point shares one normal
    if (p[end * w].distanceToSquared(p[end * w + (nv >> 1)]) < 1e-10) { const s = new THREE.Vector3(); for (let j = 0; j < nv; j++) s.add(n[end * w + j]); if (s.lengthSq() > 1e-16) for (let j = 0; j <= nv; j++) n[end * w + j].copy(s); }
  }
  const o = out.p.length;
  p.forEach((q, i) => { out.p.push(q); out.n.push(n[i].lengthSq() > 1e-18 ? n[i].normalize() : new THREE.Vector3(0, 1, 0)); out.uv.push(uv[i]); });
  for (const i of idx) out.i.push(o + i);
}
const surf = () => ({ p: [], n: [], uv: [], i: [], c: null, e: null });

function rFn(r) {
  if (typeof r === 'function') return r;
  if (!Array.isArray(r)) return () => r;
  const n = r.length - 1;
  return (t) => { const x = clamp01(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; const a = r[Math.max(0, i - 1)], b = r[i], c = r[i + 1], d = r[Math.min(n, i + 2)];
    return Math.max(0, 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f)); };
}

function makeTube(P, lod) {
  const pts = P.pts.map(V), curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(pts[0], pts[1]);
  const nu = Math.max(4, Math.round((P.seg || Math.max(6, (pts.length - 1) * 5)) * (lod ? 0.5 : 1))), nv = lod ? 5 : (P.sides || 9);
  const rad = rFn(P.r), flat = P.flat || 1;   // flat < 1 squashes the section along the "up" direction
  // a frame that turns as little as possible along the curve
  const C = [], X = [], Y = [];
  let up = V(P.up || [0, 1, 0]), T0 = curve.getTangent(0);
  if (Math.abs(up.dot(T0)) > 0.95) up = Math.abs(T0.z) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= nu; i++) {
    const t = i / nu, T = curve.getTangent(t).normalize();
    up.addScaledVector(T, -up.dot(T)).normalize();
    C.push(curve.getPoint(t)); Y.push(up.clone()); X.push(new THREE.Vector3().crossVectors(up, T).normalize());
  }
  const S = surf(), tw = P.twist || 0, rg = P.ridge || 0, rn = P.ridges || 5;
  gridMesh(nu, nv, (u, v) => {
    const i = Math.round(u * nu); let r = Math.max(1e-4, rad(u));
    if (rg) r *= 1 - rg * (0.5 + 0.5 * Math.cos(u * rn * Math.PI * 2));    // rings round a horn
    const a = v * Math.PI * 2 + tw * u;
    return C[i].clone().addScaledVector(X[i], Math.cos(a) * r).addScaledVector(Y[i], Math.sin(a) * r * flat);
  }, true, false, S);
  for (const end of [0, 1]) {     // close the ends
    if (rad(end) < 0.002) continue;
    const i = end * nu, T = curve.getTangent(end).normalize().multiplyScalar(end ? 1 : -1), r = rad(end), base = S.p.length, w = nv + 1;
    S.p.push(C[i].clone().addScaledVector(T, r * (P.cap ?? 0.5))); S.n.push(T.clone()); S.uv.push([end, 0]);
    for (let j = 0; j < nv; j++) { const a = i * w + j, b = a + 1; if (end) S.i.push(base, a, b); else S.i.push(base, b, a); }
  }
  return [S];
}

function makeBlade(P, lod) {
  const a = V(P.a), b = V(P.bb), D = b.clone().sub(a), len = D.length(), T = D.clone().normalize();
  let N = V(P.n || [0, 0, 1]); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-4) { N = new THREE.Vector3(1, 0.3, 0); N.addScaledVector(T, -N.dot(T)); } N.normalize();
  const X = new THREE.Vector3().crossVectors(T, N).normalize();
  const prof = typeof P.shape === 'function' ? P.shape : PROFILES[P.shape || 'leaf'];
  const nu = lod ? 6 : (P.seg || 14), vs = lod ? [-1, 0, 1] : (P.rim || P.vein) ? [-1, -0.8, -0.72, -0.13, -0.05, 0.05, 0.13, 0.72, 0.8, 1] : [-1, -0.6, 0, 0.6, 1];
  const bow = (P.bow || 0) * len, curl = (P.curl || 0) * len, sweep = (P.sweep || 0) * len, cup = P.cup || 0, th = P.th ?? Math.min(0.02, P.w * 0.18), jag = P.jag || 0, jd = P.jagD ?? 0.25;
  const wob = P.wave || 0;
  const S = [];
  for (const side of [1, -1]) {
    const s = surf();
    gridMesh(nu, vs.length - 1, (u, vi) => {
      const v = vs[Math.round(vi * (vs.length - 1))]; let w = prof(u) * P.w;
      if (jag) w *= 1 - jd * ((u * jag) % 1);
      const sw = sweep * u * u + wob * len * Math.sin(u * Math.PI * 2) * 0.5;
      return a.clone().addScaledVector(T, u * len).addScaledVector(X, v * w + sw)
        .addScaledVector(N, bow * Math.sin(Math.PI * u) + curl * u * u + cup * v * v * w + side * th * (1 - v * v) * Math.min(1, (1 - u) * 6 + 0.1));
    }, false, side < 0, s);
    s.uv = s.uv.map(([u, vi]) => [u, vs[Math.round(vi * (vs.length - 1))]]);
    S.push(s);
  }
  return S;
}

function makeWeb(P, lod) {
  const R = P.ribs.map((r) => r.map(V)), nr = R.length, k = lod ? 2 : (P.sub || 4), nu = lod ? 5 : (P.seg || 10), th = P.th ?? 0.008, sag = P.sag ?? 0.12, bil = P.bil || 0;
  const poly = (r) => ({ getPoint: (t) => { const x = Math.min(t, 0.99999) * (r.length - 1), i = Math.floor(x); return r[i].clone().lerp(r[i + 1], x - i); } });   // sharp: straight runs with corners, for lightning
  const curves = R.map((r) => (P.sharp ? poly(r) : r.length > 2 ? new THREE.CatmullRomCurve3(r) : new THREE.LineCurve3(r[0], r[1])));
  const pts = curves.map((c) => Array.from({ length: nu + 1 }, (_, i) => c.getPoint(i / nu)));
  const loop = !!P.loop, spans = loop ? nr : nr - 1, nv = spans * k;
  const mid = (u, v) => {
    const x = Math.min(v * spans, spans - 1e-6), i = Math.floor(x), f = x - i, a = pts[i], b = pts[(i + 1) % nr], iu = Math.round(u * nu);
    let q;
    if (P.round) {   // follow a curve across the ribs as well
      const z = pts[loop ? (i - 1 + nr) % nr : Math.max(0, i - 1)][iu], y = pts[loop ? (i + 2) % nr : Math.min(nr - 1, i + 2)][iu], A = a[iu], B = b[iu], cr = (m) => 0.5 * (2 * A[m] + (B[m] - z[m]) * f + (2 * z[m] - 5 * A[m] + 4 * B[m] - y[m]) * f * f + (3 * A[m] - z[m] - 3 * B[m] + y[m]) * f * f * f);
      q = new THREE.Vector3(cr('x'), cr('y'), cr('z'));
    } else q = a[iu].clone().lerp(b[iu], f);
    const bell = 4 * f * (1 - f);
    if (sag) q.lerp(a[0].clone().lerp(b[0], f), sag * bell * Math.pow(u, 3));   // the edge hangs in curves between the ribs
    return q;
  };
  const S = [], base = surf();
  gridMesh(nu, nv, mid, loop, false, base);
  for (const side of [1, -1]) {
    const s = surf(); s.p = base.p.map((q, i) => q.clone().addScaledVector(base.n[i], side * th * 0.5 + (bil ? bil * Math.sin(Math.PI * base.uv[i][0]) * Math.pow(Math.abs(Math.sin(Math.PI * base.uv[i][1] * spans)), 1) : 0)));
    s.n = base.n.map((n) => n.clone().multiplyScalar(side)); s.uv = base.uv.map(([u, v]) => [u, P.vein ? (Math.min((v * spans) % 1, 1 - (v * spans) % 1) < 0.02 ? 0 : 0.5) : 0.5]);
    s.v2 = base.uv.map(([, v]) => v);
    s.i = side > 0 ? base.i.slice() : base.i.flatMap((_, q) => (q % 3 ? [] : [base.i[q], base.i[q + 2], base.i[q + 1]]));
    S.push(s);
  }
  if (P.rib) for (const r of P.ribs) { const rr = P.ribR ?? 0.018; S.push(...makeTube({ pts: r, r: [rr, rr * 0.8, rr * 0.35], seg: nu, sides: 6 }, lod).map((s) => ({ ...s, own: P.rib }))); }
  return S;
}

function makeGem(P, lod) {
  const a = V(P.a), b = V(P.bb), D = b.clone().sub(a), len = D.length(), T = D.clone().normalize(), n = P.sides || 6;
  let U = V(P.up || [0, 0, 1]); U.addScaledVector(T, -U.dot(T)); if (U.lengthSq() < 1e-3) { U = new THREE.Vector3(1, 0, 0); U.addScaledVector(T, -U.dot(T)); } U.normalize();
  const W = new THREE.Vector3().crossVectors(T, U), sx = P.sx || 1;
  // rings: [height 0..1, radius]; cut: 'point' (a crystal), 'brill' (a cut jewel), 'double' (pointed at both ends)
  const cut = { point: [[0, 0.7], [0.12, 1], [P.tip ?? 0.68, 0.92], [1, 0]], double: [[0, 0], [0.28, 1], [0.62, 0.92], [1, 0]], brill: [[0, 0], [0.55, 1], [0.8, 0.72], [1, 0.4], [1.001, 0]], egg: [[0, 0], [0.15, 0.6], [0.45, 1], [0.75, 0.7], [1, 0]] }[P.cut || 'point'];
  const ring = cut.map(([h, r], k) => Array.from({ length: n }, (_, j) => { const an = (j + (P.cut === 'brill' && k % 2 ? 0.5 : 0) + (P.turn || 0)) / n * Math.PI * 2, j2 = 1 + ((j * 7 + k * 3) % 5 - 2) * (P.rough ?? 0.03); return a.clone().addScaledVector(T, h * len).addScaledVector(U, Math.cos(an) * r * P.r * j2).addScaledVector(W, Math.sin(an) * r * P.r * sx * j2); }));
  const s = surf(), tri = (p, q, r, u) => { const nn = new THREE.Vector3().crossVectors(q.clone().sub(p), r.clone().sub(p)); if (nn.lengthSq() < 1e-14) return; nn.normalize(); const o = s.p.length; s.p.push(p, q, r); s.n.push(nn, nn, nn); u.forEach((x) => s.uv.push([x, 0.5])); s.i.push(o, o + 1, o + 2); };
  for (let k = 0; k < ring.length - 1; k++) for (let j = 0; j < n; j++) {
    const A = ring[k][j], B = ring[k][(j + 1) % n], C = ring[k + 1][j], E = ring[k + 1][(j + 1) % n], h0 = cut[k][0], h1 = cut[k + 1][0];
    tri(A, B, C, [h0, h0, h1]); tri(B, E, C, [h0, h1, h1]);
  }
  if (cut[0][1] > 0) for (let j = 1; j < n - 1; j++) tri(ring[0][0], ring[0][j + 1], ring[0][j], [0, 0, 0]);
  return [s];
}

function makeLathe(P, lod) {
  const a = V(P.a), D = V(P.bb).sub(a), len = D.length(), T = D.clone().normalize(), prof = P.prof;   // prof: [[radius, height 0..1], …]
  let U = V(P.up || [0, 0, 1]); U.addScaledVector(T, -U.dot(T)); if (U.lengthSq() < 1e-3) { U = new THREE.Vector3(1, 0, 0); U.addScaledVector(T, -U.dot(T)); } U.normalize();
  const W = new THREE.Vector3().crossVectors(T, U), n = P.sides || (lod ? 9 : 20), nu = prof.length - 1, sx = P.sx || 1, lob = P.lobes || 0, ld = P.lobeD ?? 0.12;
  const crv = P.sharp ? null : new THREE.CatmullRomCurve3(prof.map(([r, h]) => new THREE.Vector3(r, h * len, 0)), false, 'centripetal');
  const N = crv ? Math.max(4, Math.round(nu * (lod ? 1.5 : (P.sub || 4)))) : nu, tot = N;
  const pr = (u) => { if (crv) { const q = crv.getPoint(u); return [Math.max(0, q.x), q.y]; } const q = prof[Math.round(u * nu)]; return [q[0], q[1] * len]; };
  const at = (u, v) => { let [r, h] = pr(u); const an = v * Math.PI * 2; if (lob) r *= 1 - ld * (0.5 - 0.5 * Math.cos(an * lob)); return a.clone().addScaledVector(T, h).addScaledVector(U, Math.cos(an) * r).addScaledVector(W, Math.sin(an) * r * sx); };
  if (P.sharp || P.facet) {
    const s = surf(), nn = n;
    for (let i = 0; i < tot; i++) for (let j = 0; j < nn; j++) {
      const q = [at(i / tot, j / nn), at(i / tot, (j + 1) / nn), at((i + 1) / tot, (j + 1) / nn), at((i + 1) / tot, j / nn)], c = new THREE.Vector3().crossVectors(q[2].clone().sub(q[0]), q[3].clone().sub(q[1]));
      if (c.lengthSq() < 1e-14) continue; c.normalize(); const o = s.p.length;
      const ax = (p) => { const rel = p.clone().sub(a), h = rel.dot(T); return rel.addScaledVector(T, -h); };
      const nA = (p) => { if (P.facet) return c.clone(); const rd = ax(p); const ch = c.dot(T); const l = Math.sqrt(Math.max(0, 1 - ch * ch)); const m = rd.lengthSq() > 1e-9 ? rd.normalize() : ax(q[0].clone().add(q[1]).multiplyScalar(0.5)).normalize(); const outw = Math.sign(c.dot(m)) || 1; return m.multiplyScalar(l * outw).addScaledVector(T, ch).normalize(); };
      q.forEach((p, k) => { s.p.push(p); s.n.push(nA(p)); s.uv.push([(k < 2 ? i : i + 1) / tot, (j + (k === 1 || k === 2 ? 1 : 0)) / nn]); });
      s.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return [s];
  }
  const s = surf(); gridMesh(tot, n, at, true, false, s); return [s];
}

function makeOrb(P, lod) {
  const g = new THREE.SphereGeometry(1, lod ? 9 : (P.sides || 18), lod ? 6 : Math.round((P.sides || 18) * 0.7)), r = Array.isArray(P.r) ? P.r : [P.r, P.r, P.r], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(P.rot || [0, 0, 0]))), s = surf();
  const A = g.attributes.position, B = g.attributes.normal;
  for (let i = 0; i < A.count; i++) { s.p.push(new THREE.Vector3(A.getX(i) * r[0], A.getY(i) * r[1], A.getZ(i) * r[2]).applyQuaternion(q).add(V(P.p))); s.n.push(new THREE.Vector3(B.getX(i) / r[0], B.getY(i) / r[1], B.getZ(i) / r[2]).normalize().applyQuaternion(q)); s.uv.push([A.getY(i) * 0.5 + 0.5, 0.5]); }
  s.i = [...g.index.array]; return [s];
}
const MAKE = { tube: makeTube, blade: makeBlade, web: makeWeb, gem: makeGem, lathe: makeLathe, orb: makeOrb };

// add one piece to the creature's growing vertex lists. bones: name list. G: { P, N, C, EM, SI, SW, SF, I, add }
export function addPiece(P, lod, bones, G) {
  const make = MAKE[P.piece]; if (!make) throw new Error('unknown piece ' + P.piece);
  const S = make(P, lod), c1 = col3(P.c), c2 = col3(P.c2 || P.c), e1 = P.emit || 0, e2 = P.emit2 ?? e1, g = P.g || [0, 1], mt = matOf(P.m);
  const bn = [].concat(P.bone || P.b || 'body').map((n) => { const i = bones.indexOf(n); if (i < 0) throw new Error('no bone called ' + n); return i; });
  const rim = P.rim && col3(P.rim), vein = P.vein && col3(P.vein), dots = P.dots && col3(P.dots), bandC = P.band && col3(P.band), bands = P.bands || 6;
  for (const s of S) {
    const o = G.P.length / 3, own = s.own && col3(s.own);
    s.p.forEach((q, i) => {
      const [u, v] = s.uv[i], t = sm(g[0], g[1], u); let c = own || mix3(c1, c2, t), e = own ? 0 : mix(e1, e2, t);
      if (!own) {
        if (bandC && Math.floor(u * bands * 2 + 0.001) % 2) c = bandC;
        if (P.pal) { const x = clamp01(P.palV ? (s.v2 ? s.v2[i] : v) : u) * (P.pal.length - 1), k = Math.min(P.pal.length - 2, Math.floor(x)); c = mix3(col3(P.pal[k]), col3(P.pal[k + 1]), x - k); }   // a run of colours
        if (vein && Math.abs(v) < 0.09 && u < 0.92) { c = vein; e = P.veinE ?? e; }
        if (rim && (Math.abs(v) > 0.77 && v !== 0.5 || u > (P.rimU ?? 0.93))) { c = rim; e = P.rimE ?? e; }
      }
      G.P.push(q.x, q.y, q.z); G.N.push(s.n[i].x, s.n[i].y, s.n[i].z); G.C.push(c[0], c[1], c[2]); G.EM.push(e); G.SF.push(...mt);
      const x = u * (bn.length - 1), k = Math.min(bn.length - 1, Math.floor(x)), f = x - k, k2 = Math.min(bn.length - 1, k + 1);
      if (P.skirt) {   // cloth round the hips follows both legs: [hip y, knee y, half width, how much]
        const [hy, ky, hw] = P.skirt, d = sm(hy, ky, q.y), r = clamp01(0.5 + q.x / (2 * hw)), f = sm(ky, ky * 0.35, q.y) * 0.9, b = (n) => bones.indexOf(n);   // below the knee it follows the shins
        if (q.y > ky) { G.SI.push(bn[0], b('legL'), b('legR'), 0); G.SW.push(1 - d, d * (1 - r), d * r, 0); } else { G.SI.push(b('shinL'), b('legL'), b('legR'), b('shinR')); G.SW.push(f * (1 - r), (1 - f) * (1 - r), (1 - f) * r, f * r); } return;
      }
      G.SI.push(bn[k], bn[k2], 0, 0); G.SW.push(1 - f, f, 0, 0);
    });
    for (const i of s.i) G.I.push(o + i);
  }
}
