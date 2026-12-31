// WHAT GROWS IN THE GROVE. Every tree has its place: it frames a view, marks a way or closes a gap. Only grass and flowers find their own, by rules
import { V, random, clamp } from '../world/field.js';
import { HOME, GR, T, GS, ISLES, FLOAT, STONES, POOLS, at, landAt, home } from './grove.js';
import { KINDS } from '../art/flora.js';
const { sin, cos, PI, max, min } = Math;
// [kind, metres from the tree, degrees, size, (turn)]
const SET = [
  // the hill of the tree: open towards the south, a few bushes at the wall
  ['tuffet', 6.6, 30, 1, 1], ['tuffet', 6.9, 338, 0.8, 2], ['pebble', 7.1, 20, 0.7], ['tuffet', 7.7, 170, 1], ['pebble', 7.8, 236, 0.9], ['tuffet', 8.0, 250, 0.9], ['tuffet', 7.4, 290, 0.8], ['puff', 10.4, 246, 0.85, 1], ['petal', 8.6, 158, 0.8, 2],
  // down the first ramp: three trees on the left, the pond stays in view on the right
  ['puff', 46.4, -157, 1.15, 1], ['tuffet', 45, -160, 0.8], ['pebble', 43, -163.5, 1], ['drop', 47.8, -164, 0.95, 0], ['petal', 31.4, -94.5, 1.1, 1], ['tuffet', 30, -91, 0.8], ['puff', 19.2, 116, 1.05, 2], ['tuffet', 20.8, 111, 0.85], ['petal', 49.6, 164.5, 1, 0], ['tuffet', 48.2, 161.5, 0.8],
  ['petal', 18, -3.6, 1.12, 0], ['puff', 19.2, 8, 1.1, 0], ['puff', 21.8, 13, 0.95, 2], ['tuffet', 21.2, 3, 1], ['drop', 17.4, 17, 0.9, 3], ['pebble', 24.4, -8, 1], ['tuffet', 25.2, -6.5, 0.8],
  // around the pond
  ['drop', 20.2, -73, 1, 0], ['drop', 22, -77, 1.12, 1], ['drop', 24.4, -80, 0.94, 2], ['puff', 36.6, -52, 1.08, 1], ['tuffet', 36.8, -44, 1], ['pebble', 36, -36, 1.2], ['petal', 34.6, -26, 0.9, 2],
  // the wide meadow in the east: one group of three, one tree alone on its swell
  ['puff', 31, 28, 1.25, 1], ['puff', 33.6, 33, 1, 2], ['tuffet', 30.8, 33, 1.1], ['log', 27, 40, 1.1, 1], ['puff', 45, 42, 1.3, 0], ['tuffet', 44, 38, 0.9], ['pebble', 34.6, 26, 1.1],
  // the blossoms: they stand around, the middle stays free
  ['petal', 25, 60, 1.1, 0], ['petal', 28.6, 56, 1, 1], ['petal', 36.6, 59, 1.15, 2], ['petal', 25.4, 85, 0.9, 1], ['petal', 27, 90, 1.12, 0], ['petal', 31.4, 90.5, 1.0, 2], ['petal', 21, 55, 0.95, 2], ['petal', 38.6, 76, 1.05, 1], ['petal', 21.4, 86, 1.05, 0], ['tuffet', 37, 68, 0.8], ['pebble', 38.6, 83, 0.9],
  // towards the tower
  ['drop', 31.4, 107, 1, 1], ['drop', 38.4, 107, 1.1, 0], ['pebble', 29.6, 121, 1.3], ['tuffet', 30.4, 119, 0.9], ['pebble', 42.8, 124, 1.2], ['tuffet', 45.2, 134, 1.1], ['puff', 45.6, 146, 1.1, 2], ['pebble', 30.2, 160, 1], ['tuffet', 41.8, 157, 0.9],
  // behind the tree: mushrooms, a row of slim trees against the sky
  ['drop', 32.4, 178, 1.1, 0], ['drop', 33.4, 183, 0.94, 1], ['drop', 32.8, 188, 1.2, 2], ['puff', 20, 176, 1, 1], ['puff', 19.4, 222, 1.1, 0], ['tuffet', 21.4, 220, 1], ['pebble', 23, 176, 0.9],
  // the old stones
  ['puff', 38.8, 222, 1.25, 1], ['tuffet', 37.6, 217, 1], ['drop', 24.6, 246, 1, 1], ['pebble', 39.6, 236, 1],
  // the little wood in the west
  ['puff', 41, 258, 1.2, 0], ['puff', 45.4, 254, 1, 1], ['drop', 38.4, 270, 1.15, 0], ['puff', 40.6, 280, 1.1, 2], ['puff', 49.8, 262, 1.25, 2], ['drop', 53.6, 284, 1.05, 1], ['puff', 50.2, 300, 1.1, 0], ['puff', 43.8, 308, 1.1, 1], ['tuffet', 42.6, 268, 1], ['tuffet', 46, 276, 0.9], ['log', 45.6, 286, 1, 2], ['capling', 42.4, 263.5, 1.1], ['capling', 43.2, 265.5, 0.75], ['capling', 47.4, 281, 1], ['capling', 48.6, 283, 0.7], ['stump', 51.6, 271, 1],
  // before the hollow hill
  ['drop', 34.4, -16.4, 1.12, 0], ['drop', 34.4, 0.4, 1.05, 1], ['capling', 36.3, -13, 0.9], ['capling', 36.5, -3, 1.1], ['capling', 35.9, -14.8, 0.6], ['pebble', 37, 4, 1.1], ['tuffet', 37.2, -19, 1.1], ['puff', 47.6, -20, 0.95, 1], ['tuffet', 41.4, -15, 1], ['tuffet', 49, -14, 1.1], ['puff', 48.6, 3, 0.9, 2], ['daisy', 42, 0, 1.1],
  // the far side: one old tree leans over the edge, the rest is sky
  ['puff', 55.4, 76, 1.15, 0], ['tuffet', 56.2, 71, 1], ['drop', 52, 118, 1.1, 1], ['drop', 53.4, 124, 0.95, 0], ['puff', 54.8, 214, 1.1, 2], ['tuffet', 56, 219, 1], ['pebble', 56.6, 62, 1], ['petal', 45.2, 97.5, 0.9, 0], ['pebble', 52.6, -34, 1],
];
export function plant(w, F, keep) {
  const fl = w.flora, rnd = random(11), pick = l => l[Math.floor(rnd() * l.length)], lc = p => p.clone().sub(HOME); fl.zone = 'grove';
  const on = (s, lo, high = 12) => { const u = T.dir(s, lo), g = F.below(u.clone().multiplyScalar(GR + high).add(HOME), u, 24); return g && { p: g.p, up: u, n: F.normal(g.p) }; }, open = p => F.far(p.clone().addScaledVector(p.clone().sub(HOME).normalize(), 0.8));
  for (const [k, s, lo, size = 1, v] of SET) { const d = on(s, lo); if (d && landAt(lc(d.p)).way < (KINDS[k].radius ?? 0) * size + 0.75) console.warn('on the way:', k, s, lo); if (d) w.plant(k, d.p, d.up, { size, v, turn: (s * 7 + lo) % 6.283 }); }
  const top = on(0, 0); w.plant('elder', top.p, top.up, { size: 1.6, turn: 0.12, v: 0 }); w.wall(top.p, top.up, 2.4, 9);
  for (const [lo, end, r, bend] of [[36, 22, 0.44, 6], [58, 9.4, 0.3, -4], [158, 20.5, 0.42, -7], [226, 23, 0.46, 8], [264, 19, 0.4, -6], [292, 9, 0.3, 5], [338, 7, 0.32, -5]]) root(w, F, lo, end, r, bend);
  // the mouths of the hollow hill
  for (const [s, turn] of [[37.25, 0], [52.7, PI]]) { const d = on(s, -8, 1.2), f = T.frame(s, -8), z = f.x.clone().multiplyScalar(turn ? 1 : -1); if (d) fl.add('mouth', d.p.clone().addScaledVector(d.up, -0.25), d.up, { size: 0.92, v: 0, turn: heading(d.up, z) }); }
  // the old stones: a ring of pillars around the round place
  { const f = T.frame(...GS.ruin); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + 0.35, u = T.near(f, cos(a) * 4.9, sin(a) * 4.9), g = F.below(u.clone().multiplyScalar(GR + 6).add(HOME), u, 12); if (g && landAt(lc(g.p)).way > 1.1) w.plant(i % 3 === 1 ? 'broken' : 'column', g.p, u, { size: 1.05 + 0.16 * (i % 2), turn: a }); } }
  // lamps where a way begins or parts
  for (const [s, lo] of [[12, -20.5], [12, -3], [22.6, -14.6], [11.2, 77], [11.2, 59], [22.6, 79], [11.4, 205], [54.6, -19], [54.6, 3]]) { const d = on(s, lo); w.plant('lantern', d.p, d.up, { turn: lo }); }
  const lies = (p, r) => keep.some(q => q.bare && q.p.distanceTo(p) < q.r + r), wet = p => { const l = lc(p), u = l.clone().normalize(); return POOLS.some(q => q.d.angleTo(u) * GR < q.r + 2 && l.length() < GR + q.high + 0.32); };
  const some = (tries, f) => { for (let q = 0; q < tries; q++) { const u = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (u.lengthSq() > 1 || u.lengthSq() < 0.02) continue; u.normalize(); const g = F.below(u.clone().multiplyScalar(GR + 10.5).add(HOME), u, 24); if (!g) continue; const n = F.normal(g.p); if (n.dot(u) < 0.93) continue; if (f({ p: g.p, up: u, n, z: landAt(lc(g.p)) }) === false) return; } };
  // flowers: families of one kind, thick in the middle, next to the ways and at the foot of things. Never in the middle of a lawn for no reason
  let fam = 0; some(1500, d => { const z = d.z; if (fam >= 40) return false; if (z.dark > 0.05 || z.way < 1.5 || z.way > 3.6 || wet(d.p) || lies(d.p, 1) || z.end < 12) return; const k = z.pink > 0.4 ? pick(['daisy', 'starflower']) : z.hill < 11 ? pick(['bell', 'starflower']) : z.stairs < 10 ? pick(['bell', 'daisy']) : pick(['daisy', 'poppy', 'tulip', 'bell', 'starflower', 'daisy']), a = V(d.up.y, d.up.z, d.up.x).cross(d.up).normalize(), b = V().crossVectors(d.up, a), m = 8 + Math.floor(rnd() * 8), wide = 0.8 + rnd() * 0.8;
    for (let i = 0; i < m; i++) { const r = wide * Math.sqrt(rnd()) * (0.4 + 0.6 * rnd()), an = rnd() * 6.283, u = d.p.clone().addScaledVector(a, cos(an) * r).addScaledVector(b, sin(an) * r).sub(HOME).normalize(), g = F.below(u.clone().multiplyScalar(lc(d.p).length() + 0.8).add(HOME), u, 1.5); if (!g) continue; const n = F.normal(g.p), y = landAt(lc(g.p)); if (y.way < 1 || n.dot(u) < 0.94 || lies(g.p, 0.1)) continue; w.plant(k, g.p, n, { size: 0.9 + rnd() * 0.45, turn: rnd() * 6.283 }); } fam++; });
  // grass: thick at the foot of walls, trees and stones, thin tufts on the lawn
  const near = [...w.solids].filter(o => o.p.distanceTo(HOME) < 40 && o.r > 0.2); let n = 0; some(24000, d => { if (n >= 4600) return false; const z = d.z; if (z.way < 0.95 || z.dark > 0.1 || wet(d.p) || lies(d.p, 0) || (z.end < 12.4 && z.high < -0.5)) return; const foot = open(d.p) < 0.62 || near.some(o => o.p.distanceToSquared(d.p) < (o.r + 0.75) ** 2), wave = sin(d.up.x * 13 + sin(d.up.y * 7) * 2) * sin(d.up.z * 12 + sin(d.up.x * 6) * 2); if (!foot && rnd() > (wave > 0.35 ? 0.42 : 0.07)) return; fl.add(foot && rnd() < 0.22 ? 'tallgrass' : 'grass', d.p, d.n, { turn: rnd() * 6.283, size: (foot ? 1 : 0.8) + rnd() * 0.5 }); n++; });
  // the shore: reeds in three groups, lilies in the quiet corner
  const pf = T.frame(...GS.pond); for (const [a0, m] of [[1.9, 9], [2.75, 8], [-1.2, 9]]) for (let i = 0; i < m; i++) { const a = a0 + (rnd() - 0.5) * 0.36, r = 8.3 + rnd() * 1.5, u = T.near(pf, cos(a) * r, sin(a) * r), g = F.below(u.clone().multiplyScalar(GR + 2).add(HOME), u, 6); if (g && landAt(lc(g.p)).way > 1.6) w.plant('reed', g.p, u, { size: 0.8 + rnd() * 0.5, turn: rnd() * 6 }); }
  for (let i = 0; i < 13; i++) { const a = 0.9 + (i % 7) * 0.24 + rnd() * 0.1, r = 4.6 + (i % 3) * 1.25 + rnd() * 0.5, u = T.near(pf, cos(a) * r, sin(a) * r); if (STONES.every(s => s.d.distanceTo(u) * GR > s.r + 0.8) && T.dir(...GS.isle).distanceTo(u) * GR > 3.4) fl.add('lily', u.clone().multiplyScalar(GR + POOLS[0].high + 0.02).add(HOME), u, { size: 0.8 + rnd() * 0.6, turn: rnd() * 6 }); }
  // in the hollow: what shines in the dark, along the walls
  for (let i = 0; i < 90; i++) { const s = 37.4 + rnd() * 15.2, side = (rnd() < 0.5 ? -1 : 1) * (1.05 + rnd() * 2.6), lo = -8 + side / (GR * sin(s / GR)) * 180 / PI, u = T.dir(s, lo), p0 = u.clone().multiplyScalar(GR + 0.9).add(HOME); if (F.far(p0) < 0.35) continue; const g = F.below(p0, u, 3); if (!g || lies(g.p, 0.1)) continue; const z = landAt(lc(g.p)); if (z.dark < 0.6 || z.way < 0.95) continue; fl.add(i % 9 === 0 ? 'crystal' : pick(['shroom', 'glowflower', 'moonbell', 'glowflower', 'curlfern']), g.p, u, { size: i % 9 === 0 ? 0.45 : 0.75 + rnd() * 0.5, turn: rnd() * 6 }); }
  // the islands
  for (const q of [...ISLES, ...FLOAT]) { const f = T.frame(q.s, q.lo), big = q.r > 2.5; for (let j = 0; j < (big ? 30 : 8); j++) { const a = j * 2.4, r = q.r * (0.62 + 0.26 * rnd()), u = T.near(f, cos(a) * r, sin(a) * r); fl.add(j % 4 === 0 ? pick(['daisy', 'starflower', 'bell']) : 'grass', u.clone().multiplyScalar(q.top + 0.0).add(HOME), u, { size: 0.8 + rnd() * 0.5, turn: rnd() * 6 }); } }
  fl.zone = ''; void home; void at; void max; void min;
}
// A ROOT of the old tree: it runs over the ground, hangs over every edge it meets and holds on below
function root(w, F, lo, end, r, bend) {
  const pts = [], hAt = u => { const g = F.below(u.clone().multiplyScalar(GR + 8).add(HOME), u, 12); return g ? g.p.distanceTo(HOME) - GR : 0; }; let last = null; for (let s = 2.2; s <= end; s += 0.4) { const u = T.dir(s, lo + bend * sin(s * 0.42)), h = hAt(u); if (last !== null && last - h > 0.7) { const v = T.dir(s + 0.16, lo + bend * sin(s * 0.42)); for (let y = last - 0.1; y > h + 0.35; y -= 0.45) pts.push(v.clone().multiplyScalar(GR + y)); } pts.push(u.clone().multiplyScalar(GR + h)); last = h; }
  for (let k = 0; k < 3; k++) { const old = pts.map(p => p.clone()); for (let i = 1; i < pts.length - 1; i++) pts[i].copy(old[i]).multiplyScalar(2).add(old[i - 1]).add(old[i + 1]).multiplyScalar(0.25); }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), rad = V(); curve.arcLengthDivisions = 400; const N = Math.round(curve.getLength() / 0.24), K = 9, P = [], C = [], I = [], p = V(), t = V(), side = V(), up = V(), a = new THREE.Color('#8a5a44'), b = new THREE.Color('#c58e62'), m = new THREE.Color('#7cc552'), c = new THREE.Color();
  for (let i = 0; i <= N; i++) { const k = i / N; curve.getPointAt(k, p); curve.getTangentAt(k, t); rad.copy(p).normalize(); if (!i) side.crossVectors(t, rad); side.addScaledVector(t, -side.dot(t)).normalize(); up.crossVectors(side, t).normalize(); const R = r * (1 - 0.78 * k ** 1.3) * (1 + 0.1 * sin(i * 0.7 + lo) + 0.04 * sin(i * 1.9)); p.addScaledVector(rad, -R * 0.3 * (1 - Math.abs(t.dot(rad)))); const flat = 1 - Math.abs(t.dot(rad)); if (flat > 0.3) p.addScaledVector(rad, -R * 1.1 * clamp((1.9 - landAt(p).way) / 0.9)); /* it goes under every way */ for (let j = 0; j < K; j++) { const q = j / K * 2 * PI, x = cos(q), y = sin(q), f = R * (1 + 0.1 * sin(q * 4 + i * 0.12)); P.push(p.x + side.x * x * f + up.x * y * f, p.y + side.y * x * f + up.y * y * f, p.z + side.z * x * f + up.z * y * f); c.copy(a).lerp(b, 0.5 + 0.5 * sin(q * 4 + i * 0.12)); if (y > 0.5 && flat > 0.55 && sin(i * 0.31 + lo) > 0.15) c.lerp(m, 0.75); C.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const x = i * K + j, y = i * K + (j + 1) % K; I.push(x, x + K, y, y, x + K, y + K); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const x = new THREE.Mesh(g, BARK); x.position.copy(HOME); x.castShadow = x.receiveShadow = true; w.scene.add(x);
}
// how far to turn something that looks along z so that it looks along ahead
import * as THREE from 'three';
const BARK = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
export function heading(up, ahead) { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up), a = ahead.clone().applyQuaternion(q.invert()); return Math.atan2(a.x, a.z); }
