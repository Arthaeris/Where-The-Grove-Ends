// THE CLIFFS OF THE ANTI-GROVE. What is left of a landscape: steps and towers beside the way, on both sides of the plane. In the void they are pale as paper, in the dark black as ink.
// When a land grows back, its colours run up over them. They stand off the way and off the holes, always in groups: something low that one can walk up, something higher to jump to
import * as THREE from 'three';
import { V, random, clamp } from '../world/field.js';
import { Steps } from '../world/terrace.js';
import { skins } from '../world/skin.js';
import { meadow } from '../world/meadow.js';
import { AT, EDGE, HOLES, THICK, WAYS, cliffs, landAt, off } from './anti.js';
const { sin, cos, PI, hypot, min, max, atan2 } = Math, ONE = 1.5;
const oval = (r, w = 0.1) => Array.from({ length: 10 }, (_, i) => [i * 36, r * (1 + w * sin(i * 2.7 + r * 3) + 0.5 * w * sin(i * 4.4 + r))]);
// what the land of each hole is made of there: [snow, dry, dusk, -]
const KIND = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 0]];
export function raise() {
  if (cliffs.day) return cliffs; const groups = [], caps = [];
  for (const s of [1, -1]) {
    const T = new Steps((x, z, h, o) => o.set(x, s * (THICK + h), z)), rnd = random(s > 0 ? 12 : 57), mine = [];
    // a group reaches R metres around its middle. It needs room: from the way, from every hole, from the others
    const fits = (x, z, R, need) => { for (let i = 0; i < 12; i++) if (off(x + cos(i * PI / 6) * R, z + sin(i * PI / 6) * R) < need) return false; return HOLES.every(h => hypot(x - h.x, z - h.z) > EDGE + 3 + R) && mine.every(g => hypot(x - g.x, z - g.z) > g.R + R + 3); };
    const add = (x, z, a, kind) => { // a: the direction away from the way
      const X = cos(a), Z = sin(a), at = (out, along) => [x + X * out - Z * along, z + Z * out + X * along], R = [7.2, 6.4, 7.4, 8.4][kind]; if (!fits(x, z, R, kind === 0 ? 0.6 : 1.4)) return false; const g = { x, z, R, s, i: groups.length }; mine.push(g); groups.push(g);
      if (kind === 0) { const l = T.land(at(1.2, 0), ONE, oval(5.2)); T.land(at(2.6, 1.6), 2 * ONE, oval(3.1)); T.ramp(l, [at(-2.6, -1.4), at(-5.4, -2.0), at(-9.2, -1.6)], 0, 1.3); }
      else if (kind === 1) { T.land(at(0.4, 0), ONE, oval(4.9)); T.land(at(1.2, 0.5), 2 * ONE, oval(3.4)); T.land(at(1.7, 0.9), 3 * ONE, oval(1.9, 0.06)); caps.push({ p: at(-6.3, 1.2), s, i: groups.length }); }
      else if (kind === 2) { T.land(at(0, -4.7), ONE, oval(2.4)); T.land(at(1.1, 0.4), 2 * ONE, oval(2.3)); T.land(at(0, 5.2), 3 * ONE, oval(2.0, 0.06)); }
      else { const l = T.land(at(1.4, 0), ONE, oval(6.4)); T.land(at(3.4, -2.2), 2 * ONE, oval(2.9)); T.land(at(2.6, 3.6), 2 * ONE, oval(2.4)); T.ramp(l, [at(-3.6, 0), at(-6.2, 0.6), at(-9.4, 0.2)], 0, 1.4); } return true; };
    // around each hole, on the side where no way leaves: a half circle like in a theatre
    for (const h of HOLES) { const dirs = WAYS.flatMap(w => (w.a === h ? [w.l[1]] : w.b === h ? [w.l.at(-2)] : [])).map(p => atan2(p[1] - h.z, p[0] - h.x)); for (let k = 0; k < 9; k++) { const a = (k + (s > 0 ? 0 : 0.5)) / 9 * 2 * PI + h.i, free = min(...dirs.map(d => Math.abs(atan2(sin(a - d), cos(a - d))))); if (free < 0.62) continue; for (const r of [23.5, 26, 29]) if (add(h.x + cos(a) * r, h.z + sin(a) * r, a, (k + h.i) % 3 === 0 ? 3 : k % 3)) break; } }
    // beside the ways, now left, now right
    WAYS.forEach((w, j) => { let side = j % 2 ? 1 : -1; for (let q = 1.4; q < w.n - 1.2; q += 0.95) { side = -side; const i = Math.floor(q), t = q - i, A = w.l[i], B = w.l[min(w.n, i + 1)], X = A[0] + (B[0] - A[0]) * t, Z = A[1] + (B[1] - A[1]) * t, a = atan2(B[1] - A[1], B[0] - A[0]) + side * PI / 2, kind = Math.floor(rnd() * 4); for (const r of [15, 17.5, 20, 23]) if (add(X + cos(a) * r, Z + sin(a) * r, a, kind)) break; } });
    // and a second row farther out, thinner and thinner
    for (let k = 0; k < 900 && mine.length < (s > 0 ? 74 : 60); k++) { const x = 14 + (rnd() - 0.5) * 330, z = -78 + (rnd() - 0.5) * 300, d = off(x, z); if (d < 26 || d > 80 || rnd() < d / 95) continue; add(x, z, rnd() * 2 * PI, 1 + Math.floor(rnd() * 3)); }
    cliffs[s > 0 ? 'day' : 'dark'] = T;
  }
  cliffs.groups = groups; cliffs.caps = caps; return cliffs;
}
// how near the edge of a cliff is (below 0: on it), for everything that wants to stand firmly
export const rimAt = (x, z, s) => { const T = s > 0 ? cliffs.day : cliffs.dark; if (!T) return 9; let d = 9; for (const q of T.slice(x)) d = min(d, Math.abs(q.sd(x, z))); return d; };
export const highAt = (x, z, s) => { const T = s > 0 ? cliffs.day : cliffs.dark; return T ? T.height(x, z, 0) : 0; };

// ---------- WHAT ONE SEES. The tops are painted like the plane itself, the faces are the same as everywhere, but only as far as the land has grown they have colours
export function drawn(paint, shadow) {
  // only the side the eye is on: the plane itself hides the other one. What has gone into the fog is left out
  const out = { tops: [], skins: [], shades: [], show(e, fog) { const s = e.y > AT.y ? 1 : -1; for (const l of [out.tops, out.shades]) for (const m of l) m.visible = m.userData.s === s; for (const m of out.skins) { const b = m.geometry.boundingSphere; const d = hypot(b.center.x - e.x, b.center.z - e.z) - b.radius; m.visible = m.userData.s === s && d < fog; m.castShadow = d < 40; } }, relight() { for (const m of out.skins) { const a = m.geometry.attributes.live, id = m.geometry.userData.id, k = new Map(); for (const g of cliffs.groups) { const L = landAt(g.x, g.z, g.s), v = clamp((L.e + 3) / 7); k.set(g.i, v); } let any = false; for (let i = 0; i < id.length; i++) { const v = k.get(id[i]); if (a.array[i] !== v) { a.array[i] = v; any = true; } } if (any) a.needsUpdate = true; } } };
  for (const s of [1, -1]) {
    const T = s > 0 ? cliffs.day : cliffs.dark, pos = [], tri = (a, b, c) => { for (const q of [a, b, c]) pos.push(q[0], s * (THICK + q[2]), q[1]); };
    for (const q of T.list) { if (q.line) { const l = q.line, c = [q.x, q.y, q.top]; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; tri(c, [a.x, a.y, q.top], [b.x, b.y, q.top]); } } else { const a = q.lines[0], b = q.lines[1].slice().reverse(); for (let i = 0; i < a.length - 1; i++) { const A = [a[i].x, a[i].y, a[i].h], B = [a[i + 1].x, a[i + 1].y, a[i + 1].h], C = [b[i].x, b[i].y, b[i].h], D = [b[i + 1].x, b[i + 1].y, b[i + 1].h]; tri(A, B, C); tri(B, D, C); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? s : 0)), 3)); const m = new THREE.Mesh(g, paint); m.frustumCulled = false; m.userData.s = s; out.tops.push(m); const h = new THREE.Mesh(g, shadow); h.receiveShadow = true; h.renderOrder = 1; h.position.y = s * 0.02; h.userData.s = s; h.frustumCulled = false; out.shades.push(h);
    // the faces, in pieces of 60 metres
    const look = meadow({ name: 'a' + s }), mine = cliffs.groups.filter(g => g.s === s), of = (x, z) => { let b = mine[0], d = 1e9; for (const g of mine) { const l = hypot(x - g.x, z - g.z); if (l < d) { d = l; b = g; } } return b; }, far = (x, y, z) => T.far(x, z, y * s - THICK, 0);
    const sk = skins(T, far, { tone: (_, p) => KIND[landAt(p.x, p.y, s).i], extra: { name: 'live', size: 1, of: (_, p) => [of(p.x, p.y).i] }, fine: 0.46 }), old = look.skin.onBeforeCompile; look.skin.onBeforeCompile = S => { old.call(look.skin, S); S.vertexShader = S.vertexShader.replace('#include <common>', '#include <common>\nattribute float live; varying float vLive;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLive = live;'); S.fragmentShader = S.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLive;').replace('#include <opaque_fragment>', `{ float l_ = dot(outgoingLight, vec3(0.3, 0.6, 0.1)); vec3 dead = ${s > 0 ? 'mix(vec3(0.23, 0.195, 0.29), vec3(0.60, 0.545, 0.53), smoothstep(0.04, 0.62, l_))' : 'mix(vec3(0.008, 0.005, 0.028), vec3(0.075, 0.045, 0.19), smoothstep(0.02, 0.7, l_)) + vec3(0.42, 0.22, 1.0) * smoothstep(0.075, 0.0, vS.z < 0.5 ? abs(vS.y - 0.09) : 1.0) * 0.75'}; outgoingLight = mix(dead, outgoingLight${s > 0 ? '' : ' * vec3(1.5, 1.35, 1.25)'}, smoothstep(0.2, 0.8, vLive + (n3(vP * 0.6) - 0.5) * 0.5)); }\n#include <opaque_fragment>`); }; look.skin.customProgramCacheKey = () => 'anti-cliff' + s;
    const I = sk.index.array, P = sk.attributes.position, id = Int32Array.from(sk.attributes.live.array), part = new Map(); sk.attributes.live.array.fill(-1); sk.attributes.live.setUsage(THREE.DynamicDrawUsage); for (let j = 0; j < I.length; j += 3) { const k = Math.floor(P.getX(I[j]) / 60) + ',' + Math.floor(P.getZ(I[j]) / 60); if (!part.has(k)) part.set(k, []); part.get(k).push(I[j], I[j + 1], I[j + 2]); }
    for (const l of part.values()) { const q = new THREE.BufferGeometry(); for (const k in sk.attributes) q.setAttribute(k, sk.attributes[k]); q.setIndex(l); q.userData.id = id; const b = new THREE.Box3(), v = V(); for (const i of l) b.expandByPoint(v.fromBufferAttribute(P, i)); q.boundingBox = b; q.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const x = new THREE.Mesh(q, look.skin); x.castShadow = x.receiveShadow = true; x.userData.s = s; out.skins.push(x); }
  }
  return out;
}
void max;
