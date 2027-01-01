// THE WORLD AS IT WAS: one round world out of fourteen lands, for the opening film only. Each land is a piece of its own with rock underneath, so that it can tear free.
// const o = whole(scene, at); o.crack(0..1); o.apart(seconds since the first land broke loose); o.free()
import * as THREE from 'three';
import { V, noise, random, step, clamp, mix } from '../world/field.js';
import { Clay, Form, ink, random as dice } from '../art/clay.js';
import { DAY } from '../art/kinds-day.js';
export const R = 24;
const { sin, cos, sqrt, max, min, acos, PI } = Math, UP = V(0, 1, 0);
// name: two colours of the ground, how high it stands, what the rock is like, and what grows there: [what, how many, how big, colour]
const L = {
  grove: { c: ['#5fb944', '#8bd35a'], h: 0.5, r: ['#a08468', '#6e5650'], p: [['finetree', 6, 0.42], ['pinktree', 4, 0.45], ['bush', 9, 0.6]] },
  frost: { c: ['#f4faff', '#bcdcf4'], h: 1.5, wild: 1.4, r: ['#a9bcd6', '#6f84ad'], p: [['pine', 26, 1]] },
  light: { c: ['#f3d25e', '#e2a93c'], h: 0.4, r: ['#c49a62', '#8a6244'], p: [['poplar', 15, 1, '#c9c44a'], ['bush', 12, 0.8, '#e8c24a']] },
  water: { c: ['#2c97dd', '#58cdf0'], h: -0.5, sea: 1, r: ['#d9b987', '#94785e'], p: [['isle', 6, 1.3], ['rock', 8, 0.8]] },
  fire: { c: ['#6e4138', '#99503a'], h: 0.6, wild: 0.8, r: ['#6b4640', '#3d2a30'], p: [['volcano', 1, 1.2], ['rock', 16, 1, '#5d3b38']] },
  nature: { c: ['#3f9a47', '#64b84a'], h: 0.6, r: ['#8f7a5c', '#5d4a40'], p: [['tree', 34, 1.05, '#3f9444']] },
  dusk: { c: ['#5b4aa6', '#8f78cf'], h: 0.5, r: ['#6d6096', '#40366a'], p: [['shroom', 22, 1.1, '#5fc8d8']] },
  earth: { c: ['#e3a964', '#cf8a4e'], h: 1.1, wild: 1.2, r: ['#c58352', '#8a5238'], p: [['pillar', 17, 1.1]] },
  echo: { c: ['#ffb9d3', '#f58fb8'], h: 0.6, r: ['#b58a94', '#7c5866'], p: [['tree', 28, 0.95, '#ff9cc4']] },
  air: { c: ['#a9dd80', '#dcf2b4'], h: 1.7, wild: 0.6, r: ['#cfd6dc', '#8d9bb0'], p: [['cloud', 9, 1.3], ['poplar', 8, 0.8]] },
  crystal: { c: ['#7f55c2', '#a97ae6'], h: 0.8, wild: 0.8, r: ['#6a4c96', '#43305f'], p: [['crystal', 22, 1.2]] },
  spore: { c: ['#3f9a94', '#74c4a4'], h: 0.3, r: ['#7a6a5c', '#4c423f'], p: [['shroom', 24, 1, '#ff8f62']] },
  dream: { c: ['#b9a8f2', '#e4d8ff'], h: 0.7, r: ['#a79ad0', '#6c5fa0'], p: [['cloud', 12, 1, '#fbe9ff'], ['shroom', 8, 0.9, '#f3a8e0']] },
  spark: { c: ['#a9bd3e', '#dbe065'], h: 0.8, r: ['#8c8a66', '#575641'], p: [['spire', 18, 1.1]] },
};
const NAMES = Object.keys(L);
// ---------- small things that stand on the lands. Coarse on purpose: one sees them from far away
const made = (draw, cell, o = {}) => { const m = new Clay(); draw(m, random(7)); return new Form().clay(m, cell, { floor: -0.35, foot: 0.25, top: 0.2, shade: 0.7, reach: cell * 3, ...o }); };
const THINGS = {
  // near the eye at the beginning: the real trees of the game
  finetree: () => DAY.tree.make(0, dice(5)), pinktree: () => DAY.blossom.make(1, dice(6)),
  tree: c => made(m => m.limb([0, -0.3, 0], [0, 1, 0], 0.2, 0.15, '#7a4d31').ball([0, 1.55, 0], 0.78, c ?? '#58ab48').ball([0.55, 1.25, 0.2], 0.5, c ?? '#4c9c42').ball([-0.5, 1.3, -0.15], 0.54, c ?? '#66b850').ball([0.05, 1.3, -0.5], 0.48, c ?? '#58ab48'), 0.25),
  poplar: c => made(m => m.limb([0, -0.3, 0], [0, 0.7, 0], 0.16, 0.12, '#7a4d31').ball([0, 1.7, 0], [0.5, 1.25, 0.5], c ?? '#7cc05a'), 0.24),
  bush: c => made(m => m.ball([0, 0.2, 0], 0.5, c ?? '#5fae48').ball([0.45, 0.12, 0.1], 0.34, c ?? '#72bf52'), 0.24),
  pine: () => { const g = (x, y) => ink(y % 0.62 > 0.3 ? '#3d8272' : '#f6fbff'); return made(m => m.limb([0, -0.3, 0], [0, 0.5, 0], 0.15, 0.13, '#6a4432').limb([0, 0.42, 0], [0, 1.2, 0], 0.68, 0.16, g, { k: 0.02 }).limb([0, 1.02, 0], [0, 1.75, 0], 0.52, 0.12, g, { k: 0.02 }).limb([0, 1.6, 0], [0, 2.3, 0], 0.36, 0.04, g, { k: 0.02 }), 0.22); },
  isle: () => made(m => m.ball([0, -0.1, 0], [1.1, 0.4, 0.9], '#f0d79c').ball([0.05, 0.1, 0], [0.75, 0.35, 0.6], '#74c255').limb([0, 0.2, 0], [0.25, 1.2, 0], 0.1, 0.08, '#8a5b3c').ball([0.28, 1.35, 0], [0.62, 0.28, 0.58], '#5fb44c'), 0.22),
  rock: c => made((m, r) => m.stone([0, 0.15, 0], [0.55, 0.5, 0.48], r, c ?? '#a9a7a8'), 0.24),
  pillar: () => made(m => m.limb([0, -0.3, 0], [0.05, 1.7, 0], 0.52, 0.34, (x, y) => ink(sin(y * 7) > 0 ? '#d98d54' : '#b7653f')).ball([0.06, 1.85, 0], [0.62, 0.3, 0.55], '#e8a868', { k: 0.04 }), 0.26),
  shroom: c => made(m => m.limb([0, -0.3, 0], [0.08, 1.2, 0], 0.18, 0.13, '#efe2f5').ball([0.08, 1.4, 0], [0.82, 0.5, 0.82], c).ball([0.08, 0.98, 0], [0.8, 0.34, 0.8], c, { cut: true, k: 0.04 }), 0.23, { glow: 0.3 }),
  crystal: () => made((m, r) => { for (const [x, z, h, w, a] of [[0, 0, 1.5, 0.36, 0], [0.45, 0.1, 0.9, 0.26, -0.45], [-0.4, 0.2, 1, 0.26, 0.4]]) m.limb([x * 0.5, -0.2, z], [x + sin(-a) * h * 0.5, h, z], w, 0.05, (q, y) => ink(y > h * 0.55 ? '#ffc8ff' : '#b06cf0'), { k: 0.03, glow: 0.5 }); }, 0.2),
  spire: () => made(m => m.limb([0, -0.3, 0], [0, 1.6, 0], 0.32, 0.13, '#8f8c74').ball([0, 1.85, 0], 0.27, '#fff27a', { k: 0.03, glow: 1.6 }), 0.21),
  cloud: c => made(m => m.ball([0, 2.5, 0], [0.95, 0.55, 0.75], c ?? '#ffffff').ball([0.8, 2.38, 0.1], 0.46, c ?? '#ffffff').ball([-0.8, 2.36, 0], 0.5, c ?? '#ffffff').ball([0.15, 2.8, 0], 0.5, c ?? '#ffffff'), 0.3, { foot: 0, shade: 0.35 }),
  volcano: () => made(m => m.limb([0, -1.6, 0], [0, 3.3, 0], 2.9, 0.95, (x, y, z) => ink(sin(Math.atan2(z, x || 1e-4) * 7 + y) > 0.72 && y > 0.6 ? '#ff7a2e' : y > 2.6 ? '#5a3434' : '#7d4a3e')).ball([0, 4.35, 0], 0.95, '#ff9a3a', { cut: true, k: 0.15 }).ball([0, 3.45, 0], 0.55, '#ffb04a', { k: 0.02, glow: 2.2 }), 0.42, { shade: 0.5 }),
};
// the old tree. Its roots run down over the rim of the land and hold on to it
const oldTree = () => { const f = made(m => { for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, l = 6.6 + (i % 3) * 1.3, q = t => { const r = 0.9 + l * t, w = a + 0.35 * sin(t * 5 + i); return [cos(w) * r, 0.7 - t * 0.85 - r * r / (2 * R), sin(w) * r]; }; m.vine([0, 0.2, 0.4, 0.6, 0.8, 1].map(q), t => 0.5 - 0.32 * t, '#a96f45', { k: 0.12 }); } }, 0.32, { shade: 0.6, floor: -4, foot: 0 }); return f.join(DAY.ancient.make(0, dice(3)), new THREE.Matrix4().makeScale(0.86, 0.86, 0.86)); };

export function whole(scene, at) {
  const box = new THREE.Group(); box.position.copy(at); scene.add(box); const rnd = random(31);
  // the middles of the lands: the grove on top, the others spread evenly
  const mid = NAMES.map((n, i) => { if (!i) return UP.clone(); const y = 0.72 - (i - 1) / 12 * 1.66, r = sqrt(max(0, 1 - y * y)), a = i * 2.4 + 0.5; return V(cos(a) * r, y, sin(a) * r).normalize(); });
  const warp = V(), near = d => { warp.set(d.x + noise(d.x * 2.6, d.y * 2.6, d.z * 2.6) * 0.17 + noise(d.x * 8, d.y * 8, d.z * 8) * 0.045, d.y + noise(d.y * 2.6 + 9, d.z * 2.6, d.x * 2.6) * 0.17 + noise(d.y * 8, d.z * 8, d.x * 8 + 5) * 0.045, d.z + noise(d.z * 2.6, d.x * 2.6 + 5, d.y * 2.6) * 0.17).normalize(); let a = -9, b = -9, i = 0; for (let k = 0; k < mid.length; k++) { const c = warp.dot(mid[k]); if (c > a) { b = a; a = c; i = k; } else if (c > b) b = c; } return [i, max(0, acos(clamp(b, -1, 1)) - acos(clamp(a, -1, 1))) * 0.5]; };
  const high = (d, i, e) => { const l = L[NAMES[i]], k = step(0.01, 0.17, e), n = noise(d.x * 6 + i, d.y * 6, d.z * 6), m = noise(d.x * 14, d.y * 14 + i, d.z * 14); return (l.sea ? l.h * k : l.h * k * (0.75 + 0.35 * n) + (l.wild ?? 0) * k * max(0, n + 0.25) * 1.3 + m * 0.12 * k); };
  // ---------- the skin: a fine ball, and which land every corner belongs to
  const raw = new THREE.IcosahedronGeometry(1, 46).attributes.position.array, seen = new Map(), P = [], T = []; for (let i = 0; i < raw.length; i += 3) { const k = Math.round(raw[i] * 4e3) * 67108864 + Math.round(raw[i + 1] * 4e3) * 8192 + Math.round(raw[i + 2] * 4e3); let j = seen.get(k); if (j === undefined) { seen.set(k, j = P.length); P.push(V(raw[i], raw[i + 1], raw[i + 2]).normalize()); } T.push(j); }
  const info = P.map(near), tri3 = []; for (let t = 0; t < T.length; t += 3) { const a = info[T[t]][0], b = info[T[t + 1]][0], c = info[T[t + 2]][0]; tri3.push(a === b || a === c ? a : b); }
  // the borders would be saws, corner by corner. They are drawn smooth, along themselves
  { const edge = new Map(), side = new Map(); for (let t = 0; t < tri3.length; t++) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const x = T[t * 3 + a], y = T[t * 3 + b], k = min(x, y) * 1e6 + max(x, y), o = edge.get(k); if (o === undefined) edge.set(k, tri3[t]); else if (o !== tri3[t]) for (const [p, w] of [[x, y], [y, x]]) side.set(p, [...(side.get(p) ?? []), w]); }
    for (let n = 0; n < 5; n++) { const now = new Map(); for (const [p, l] of side) { const m = V(); for (const w of l) m.add(P[w]); now.set(p, m.multiplyScalar(1 / l.length).lerp(P[p], 0.4).normalize()); } for (const [p, d] of now) P[p].copy(d); } for (const p of side.keys()) info[p][1] = 0; }
  const pos = new Float32Array(P.length * 3); P.forEach((d, i) => { const r = R + high(d, info[i][0], info[i][1]); pos[i * 3] = d.x * r; pos[i * 3 + 1] = d.y * r; pos[i * 3 + 2] = d.z * r; });
  const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g0.setIndex(T); g0.computeVertexNormals(); const nor = g0.attributes.normal.array;
  const lists = mid.map(() => []); for (let t = 0; t < T.length; t += 3) lists[tri3[t / 3]].push(T[t], T[t + 1], T[t + 2]);
  const U = { uT: { value: 0 }, uCrack: { value: 0 }, uHeat: { value: 0 }, uAir: { value: new THREE.Color('#bfe4ff') }, uAirK: { value: 0.3 } }, paint = material(U), forms = new Map(), form = (k, c) => { const key = k + (c ?? ''); if (!forms.has(key)) forms.set(key, THINGS[k](c)); return forms.get(key); };
  const c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color(), A = V(), B = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), S = V();
  const pieces = lists.map((tri, i) => {
    const l = L[NAMES[i]], f = { p: [], n: [], c: [], k: [], i: [] }, dot = (x, y, z, a, b, c, col, kind, e, glow) => { f.p.push(x, y, z); f.n.push(a, b, c); f.c.push(col.r, col.g, col.b); f.k.push(kind, e, glow); return f.p.length / 3 - 1; }, map = new Map();
    for (const j of tri) { let n = map.get(j); if (n === undefined) { const d = P[j], e = info[j][0] === i ? info[j][1] : 0, v = noise(d.x * 5, d.y * 5 + i, d.z * 5) * 0.5 + 0.5; c1.set(l.c[0]).lerp(c2.set(l.c[1]), step(0.3, 0.7, v)); if (l.sea) c1.lerp(c2.set('#f2dca4'), 1 - step(0.02, 0.05, e)); map.set(j, n = dot(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2], nor[j * 3], nor[j * 3 + 1], nor[j * 3 + 2], c1, l.sea && e > 0.045 ? 1 : 0, e * R, 0)); } f.i.push(n); }
    // the edge of the piece, and the rock below it: it runs together in a rough point
    const once = new Map(); for (let t = 0; t < tri.length; t += 3) for (const [a, b] of [[tri[t], tri[t + 1]], [tri[t + 1], tri[t + 2]], [tri[t + 2], tri[t]]]) { const back = b * 1e6 + a; if (once.has(back)) once.delete(back); else once.set(a * 1e6 + b, [a, b]); }
    const RINGS = [0, 0.06, 0.24, 0.52, 0.82, 1], SIDE = [0, 0.012, 0.09, 0.3, 0.64, 1], wall = [], wi = [], col = [], base = f.p.length / 3, id = new Map(), put = (j, s) => { const key = j * 8 + s; let n = id.get(key); if (n !== undefined) return n; const k = RINGS[s], d = P[j], r0 = sqrt(pos[j * 3] ** 2 + pos[j * 3 + 1] ** 2 + pos[j * 3 + 2] ** 2); A.copy(d).lerp(mid[i], SIDE[s] * 0.99); if (s > 1 && s < 5) A.add(B.set(noise(d.x * 5, d.y * 5, d.z * 5 + s), noise(d.y * 5 + s, d.z * 5, d.x * 5), noise(d.z * 5, d.x * 5 + s, d.y * 5)).multiplyScalar(0.1 * (0.4 + k))); A.normalize().multiplyScalar(r0 - k * 9.5 - (s ? 0.3 + Math.abs(noise(d.x * 4, d.y * 4 + s * 3, d.z * 4)) * 3 * step(0, 0.2, k) : 0)); wall.push(A.x, A.y, A.z); c3.set(l.r[0]).lerp(c2.set(l.r[1]), clamp(k * 1.25 + (s % 2 ? 0.2 : 0))); if (!s) c3.set(l.sea ? '#e6cc95' : l.c[1]).multiplyScalar(0.75); col.push(c3.r, c3.g, c3.b, k); id.set(key, n = wall.length / 3 - 1); return n; };
    for (const [a, b] of once.values()) for (let s = 0; s < 5; s++) { const w = put(a, s), x = put(b, s), y = put(a, s + 1), z = put(b, s + 1); wi.push(w, y, x, x, y, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wall), 3)); g.setIndex(wi); g.computeVertexNormals(); const wn = g.attributes.normal.array; for (let j = 0; j < wall.length / 3; j++) { c1.setRGB(col[j * 4], col[j * 4 + 1], col[j * 4 + 2]); dot(wall[j * 3], wall[j * 3 + 1], wall[j * 3 + 2], wn[j * 3], wn[j * 3 + 1], wn[j * 3 + 2], c1, 2, col[j * 4 + 3], 0); } for (const j of wi) f.i.push(base + j);
    // what grows and stands there
    const stand = (F, d, size, turn, sink = 0) => { const [k, e] = near(d), r = R + high(d, k, e) - sink; q.setFromUnitVectors(UP, d).multiply(q2.setFromAxisAngle(UP, turn)); M.compose(A.copy(d).multiplyScalar(r), q, S.setScalar(size)); const n0 = f.p.length / 3; for (let j = 0; j < F.size; j++) { A.set(F.P[j * 3], F.P[j * 3 + 1], F.P[j * 3 + 2]).applyMatrix4(M); B.set(F.N[j * 3], F.N[j * 3 + 1], F.N[j * 3 + 2]).applyQuaternion(q); c1.setRGB(F.C[j * 4], F.C[j * 4 + 1], F.C[j * 4 + 2]); dot(A.x, A.y, A.z, B.x, B.y, B.z, c1, 3, 9, F.A[j * 4 + 2]); } for (const j of F.I) f.i.push(n0 + j); };
    if (!i) stand(oldTree(), UP, 1, 0.4); const taken = []; for (const [k, n, size, c] of l.p) { let left = n; for (let t = 0; t < n * 30 && left; t++) { const d = k === 'volcano' ? mid[i].clone() : V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().lerp(mid[i], 0.35 + rnd() * 0.3).normalize(), [j, e] = near(d); if (j !== i || e < 0.05 || (!i && d.dot(UP) > 0.965)) continue; const room = k === 'volcano' ? 0.18 : 0.058 * size; if (taken.some(x => x[0].distanceTo(d) < room + x[1] - 0.02)) continue; taken.push([d, room]); stand(form(k, c), d, size * (0.8 + rnd() * 0.5), rnd() * 6.3); left--; } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(f.p), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(f.n), 3)); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(f.c), 3)); G.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(f.k), 3)); G.setIndex(new THREE.BufferAttribute(f.p.length / 3 < 65536 ? new Uint16Array(f.i) : new Uint32Array(f.i), 1));
    // it turns around its own middle, not around the middle of the world
    const c = mid[i].clone().multiplyScalar(R - 3); G.translate(-c.x, -c.y, -c.z); const m = new THREE.Mesh(G, paint); m.position.copy(c); m.frustumCulled = false; box.add(m); return { m, c, d: mid[i], name: NAMES[i], ax: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), sp: 0.7 + rnd() * 0.6, go: mid[i].clone() };
  });
  // the sea sinks away below, or it would hide the one land that stays
  for (const p of pieces) if (p.name === 'water') { p.go.set(p.d.x * 0.35, -1.15, p.d.z * 0.35); p.ax.set(0.9, 0.2, 0.1).normalize(); p.sp = 1; } g0.dispose();
  // ---------- crumbs of rock that fly out of the cracks, and the air around it all
  const N = 130, stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ roughness: 1, fog: false }), N), bits = []; stones.frustumCulled = false; box.add(stones); for (let i = 0; i < N; i++) { let d, e = 1; for (let t = 0; t < 60 && e > 0.03; t++) { d = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); e = near(d)[1]; } bits.push({ d, v: 2.5 + rnd() * 9, w: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.5), ax: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), s: 0.25 + rnd() ** 3 * 1.9, late: rnd() * 1.6 }); stones.setColorAt(i, c1.set(['#a08468', '#6e5650', '#8b7a78', '#7d6a90'][i % 4])); }
  const air = new THREE.Mesh(new THREE.IcosahedronGeometry(R * 1.16, 5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { c: U.uAir, k: { value: 0.5 } }, vertexShader: 'varying vec3 n, v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, v; uniform vec3 c; uniform float k; void main() { float d = clamp(-dot(normalize(n), normalize(v)), 0.0, 1.0); gl_FragColor = vec4(c, k * smoothstep(0.0, 0.62, d) * smoothstep(0.0, 0.62, d) * 0.9); }' })); box.add(air);
  const O = { paint, form, box, air_: air.material.uniforms.k, pieces, mid, air, U,
    crack(k) { U.uCrack.value = k; },
    // t: seconds since it began. late(piece) tells when each one breaks free
    apart(t, late = p => 0) {
      for (const p of pieces) { const s = max(0, t - late(p)), hold = p.name === 'grove'; if (hold || !s) { p.m.position.copy(p.c); p.m.quaternion.identity(); if (!s && t > -3 && !hold) p.m.position.addScaledVector(p.d, max(0, 1 + t / 3) * 0.12 * (1 + sin(t * 31 + p.sp * 40))); continue; }
        // a jerk, then a long drift that hardly slows
        const w = 5.2 * (1 - Math.exp(-s * 1.5)) + s * 5.4 * p.sp * step(0, 2.4, s); p.m.position.copy(p.c).addScaledVector(p.go, w).addScaledVector(p.ax, s * s * 0.12); p.m.quaternion.setFromAxisAngle(p.ax, 0.05 * s + 0.16 * p.sp * max(0, s - 0.5)); }
      stones.visible = t > 0; if (t > 0) { bits.forEach((b, i) => { const s = max(0, t - b.late * 0.8); q.setFromAxisAngle(b.ax, s * (1 + b.v * 0.2)); A.copy(b.d).multiplyScalar(R - 1.5 + b.v * (1 - Math.exp(-s * 0.9)) * 1.5 + s * b.v * 0.35).addScaledVector(b.w, s * 2); M.compose(A, q, S.setScalar(s > 0 ? b.s : 0)); stones.setMatrixAt(i, M); }); stones.instanceMatrix.needsUpdate = true; } },
    free() { scene.remove(box); for (const p of pieces) p.m.geometry.dispose(); paint.dispose(); stones.geometry.dispose(); stones.material.dispose(); stones.dispose(); air.geometry.dispose(); air.material.dispose(); } };
  O.apart(-9); return O;
}
// kind: 0 land, 1 water, 2 rock under the land, 3 what stands on it
function material(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, fog: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aK; varying vec3 vK, vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vK, vP; uniform float uT, uCrack, uHeat, uAirK; uniform vec3 uAir; float wet;
      float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float a = n3(vP * 1.1), b = n3(vP * 3.4); wet = step(0.5, vK.x) * step(vK.x, 1.5); float rock = step(1.5, vK.x) * step(vK.x, 2.5), land = step(vK.x, 0.5);
        diffuseColor.rgb *= 1.0 + land * ((a - 0.5) * 0.24 + (b - 0.5) * 0.2) + rock * ((b - 0.5) * 0.4 + (a - 0.5) * 0.5); if (rock > 0.5) { float lay = sin(vK.y * 46.0 + a * 5.0 + b * 2.0); diffuseColor.rgb *= 0.8 + 0.3 * smoothstep(-0.5, 0.4, lay) - 0.2 * smoothstep(0.62, 0.7, n3(vP * vec3(0.9) + 7.0)); }
        if (wet > 0.5) { float w = n3(vP * 1.6 + vec3(uT * 0.25, 0.0, uT * 0.18)); diffuseColor.rgb *= 0.86 + 0.24 * w; float c1 = n3(vP.zxy * 1.7 + vec3(uT * 0.3, uT * 0.12, 0.0)), c2 = n3(vP.yzx * 3.1 - vec3(uT * 0.2, 0.0, uT * 0.25)); diffuseColor.rgb += vec3(0.16) * smoothstep(0.035, 0.0, abs(c1 - c2) * (0.6 + a)); }
        // the crack itself is dark, with something that glows deep inside
        float e = vK.y + (b - 0.5) * 0.25; if (vK.x < 1.5) diffuseColor.rgb *= mix(1.0, smoothstep(0.02, 0.4, e), uCrack); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (vK.x > 1.5 && vK.x < 2.5) { vec3 q = vP * 1.15; float o = n3(q); vec3 g = vec3(n3(q + vec3(0.25, 0.0, 0.0)), n3(q + vec3(0.0, 0.25, 0.0)), n3(q + vec3(0.0, 0.0, 0.25))) - o; normal = normalize(normal - mat3(viewMatrix) * g * 2.6); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.94, 0.32, wet);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 hot = vec3(1.0, 0.22, 0.42); float open_ = vK.x < 1.5 ? smoothstep(0.24, 0.0, vK.y) * uCrack : 0.0, under = step(1.5, vK.x) * step(vK.x, 2.5) * smoothstep(0.24, 0.0, vK.y) * uHeat; totalEmissiveRadiance += hot * (open_ * 1.5 + under * 0.55) + diffuseColor.rgb * vK.z * 0.9;
        float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6); totalEmissiveRadiance += (diffuseColor.rgb * 0.5 + uAir * 0.5) * fr * uAirK; }`); };
  return m;
}
