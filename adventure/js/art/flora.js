// PLANTS, STONES AND SMALL THINGS: added one by one, drawn in a few instanced meshes.
// new Flora(scene); add(kind, p, up, { turn, size, tint, v }); finish(); update(t, feet, eye); dispose()
import * as THREE from 'three';
import { matter, FEET } from './leafmatter.js';
import { random } from './clay.js';
import { DAY } from './kinds-day.js';
import { MADE } from './kinds-made.js';
import { NIGHT } from './kinds-night.js';
import { WILD } from './kinds-wild.js';
import { FIRE } from './kinds-fire.js';
import { GROVE } from './kinds-grove.js';

// kind: { theme, radius (0: one walks through it), high, n (how many variants), make(v, rnd) -> Form, shadow, ref (the colour that a tint replaces), sink }
const ALL = { ...DAY, ...MADE, ...NIGHT, ...WILD, ...FIRE, ...GROVE };
export const KINDS = Object.fromEntries(Object.entries(ALL).map(([k, o]) => [k, { theme: o.theme, radius: o.radius, high: o.high, n: o.n }]));
const forms = new Map();
// the mesh of one variant, made once
export function shapeOf(kind, v) { const key = kind + v; let g = forms.get(key); if (!g) { let s = 7; for (const c of kind) s = s * 31 + c.charCodeAt(0) | 0; g = ALL[kind].make(v, random(s + v * 1013)).geometry(); forms.set(key, g); } return g; }

// the same shape, with room for how far each single plant has faded
const own = (g, n) => { const x = new THREE.BufferGeometry(); for (const k in g.attributes) x.setAttribute(k, g.attributes[k]); x.setIndex(g.index); x.boundingSphere = g.boundingSphere; const a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); a.setUsage(THREE.DynamicDrawUsage); x.setAttribute('aGone', a); return x; };
const Y = new THREE.Vector3(0, 1, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), m1 = new THREE.Matrix4(), c1 = new THREE.Color(), c2 = new THREE.Color(), frustum = new THREE.Frustum(), ball = new THREE.Sphere();
export class Flora {
  constructor(scene) { this.scene = scene; this.box = new THREE.Group(); scene.add(this.box); this.lists = new Map(); this.sets = []; this.paint = matter(); this.rnd = random(20260); this.at = new THREE.Vector3(1e9, 0, 0); this.look = new THREE.Quaternion(); this.age = 0; }
  add(kind, p, up = Y, { turn, size = 1, tint, v, tilt = 0 } = {}) {
    const K = ALL[kind]; if (!K) { console.warn('Flora: no kind', kind); return; } const r = this.rnd; v = (v ?? Math.floor(r() * K.n)) % K.n; const key = kind + '|' + v + '|' + (this.zone ?? ''); let l = this.lists.get(key); if (!l) this.lists.set(key, l = { kind, v, zone: this.zone, m: [], c: [], up: [] });
    P.copy(up).normalize(); q1.setFromUnitVectors(Y, P); q2.setFromAxisAngle(Y, turn ?? r() * Math.PI * 2); q1.multiply(q2); if (tilt) q1.multiply(q2.setFromAxisAngle(S.set(1, 0, 0), tilt)); m1.compose(p, q1, S.setScalar(size)); for (const e of m1.elements) l.m.push(e); l.up.push(P.x, P.y, P.z);
    // the colour: a tint replaces the green of the kind; without one, no two are quite the same
    if (tint !== undefined) { c1.set(tint); c2.set(K.ref ?? '#6fae4c'); l.c.push(Math.min(3, c1.r / c2.r), Math.min(3, c1.g / c2.g), Math.min(3, c1.b / c2.b)); } else { const a = 0.9 + r() * 0.2, w = (r() - 0.5) * 0.22 * (K.vary ?? 1); l.c.push(a * (1 + w), a, a * (1 - w * 0.6)); }
  }
  finish() {
    for (const l of this.lists.values()) {
      const n = l.m.length / 16, K = ALL[l.kind], g = own(shapeOf(l.kind, l.v), n), mesh = new THREE.InstancedMesh(g, this.paint.m, n); mesh.instanceMatrix.array.set(l.m); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(l.c), 3); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = K.shadow !== false; mesh.receiveShadow = true; mesh.customDepthMaterial = this.paint.d; mesh.frustumCulled = false; mesh.onBeforeShadow = () => { mesh.all = mesh.count; mesh.count = Math.min(mesh.count, mesh.near ?? mesh.count); }; mesh.onAfterShadow = () => { mesh.count = mesh.all; }; mesh.name = l.kind + l.v; this.box.add(mesh);
      const s = g.boundingSphere; const mid = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i < n; i++) mid.add(q.fromArray(l.m, i * 16 + 12)); mid.multiplyScalar(1 / n); let wide = 0; for (let i = 0; i < n; i++) wide = Math.max(wide, q.fromArray(l.m, i * 16 + 12).distanceTo(mid)); const huge = l.kind === 'ancient' || l.kind === 'elder' || l.kind === 'mouth' || l.kind === 'arch' || l.kind === 'rootarch'; if (huge) g.attributes.aGone.array.fill(-1);
      this.sets.push({ mesh, n, mid0: mid, wide, huge, fades: !huge && K.high > 0.85 ? new Float32Array(n) : null, gone: g.attributes.aGone, all: new Float32Array(l.m), col: new Float32Array(l.c), up: new Float32Array(l.up), r: s.radius, mid: s.center.y, high: K.high, far: K.far ?? 1e9, tris: g.index.count / 3 });
    }
    this.lists.clear(); this.at.x = 1e9; return this;
  }
  // roll: for a ground that moves. (set, i, x, y, z, up) -> [x, y, z, up, how much of it is there] right now; the shader has to do the same (js/realms/ring-grand.js)
  // feet: a Vector3, or a list of them (up to four). eye: the camera; with it, only what can be seen is drawn
  update(t, feet, eye) {
    const U = this.paint.U; U.uT.value = t; if (feet) { if (feet.isVector3) { const f = U.uFeet.value[0]; f.x = feet.x; f.y = feet.y; f.z = feet.z; } else for (let i = 0; i < FEET; i++) { const f = U.uFeet.value[i], p = feet[i]; if (p) { f.x = p.x; f.y = p.y; f.z = p.z; } else f.y = 1e5; } }
    const one = feet?.isVector3 ? feet : feet?.[0], W = U.uSee.value; W.w = eye && one ? 1 : 0; if (one) W.set(one.x, one.y, one.z, W.w);
    if (one) (this.who ??= new THREE.Vector3()).copy(one); if (this.fading) this.at.x = 1e9;
    if (eye) { eye.getWorldPosition(P); eye.getWorldQuaternion(q1); if (P.distanceToSquared(this.at) > 0.16 || Math.abs(q1.dot(this.look)) < 0.99965 || eye.projectionMatrix.elements[5] !== this.zoom) { this.at.copy(P); this.look.copy(q1); this.zoom = eye.projectionMatrix.elements[5]; this.sift(eye); } }
  }
  // high plants near p shrink away while a fight needs the room. Returns the way back
  clearing(p, r) { const c = { p: p.clone(), r, k: 0, to: 1 }; (this.clears ??= []).push(c); return () => { c.to = 0; }; }
  ease(dt) { if (!this.clears?.length) return; for (const c of this.clears) { if (c.k === c.to) continue; c.k = c.to > c.k ? Math.min(1, c.k + dt * 2.6) : Math.max(0, c.k - dt * 1.8); this.at.x = 1e9; } this.clears = this.clears.filter(c => c.to || c.k > 0); }
  sift(eye) {
    m1.copy(eye.matrixWorld).invert().premultiply(eye.projectionMatrix); frustum.setFromProjectionMatrix(m1); const e = this.at, now = performance.now(), dt = Math.min(0.05, Math.max(0.008, (now - (this.sifted ?? now)) / 1000)); this.sifted = now; this.fading = false; const sun = this.sun, tx = sun?.target.position.x ?? 0, ty = sun?.target.position.y ?? 0, tz = sun?.target.position.z ?? 0, lx = sun ? sun.position.x - tx : 0, ly = sun ? sun.position.y - ty : 1, lz = sun ? sun.position.z - tz : 0, ll = lx * lx + ly * ly + lz * lz || 1, reach = sun ? sun.shadow.camera.right * 1.42 + 2.5 : 1e9; const w = this.who, wx = w ? w.x - e.x : 0, wy = w ? w.y - e.y : 0, wz = w ? w.z - e.z : 0, L = Math.hypot(wx, wy, wz) || 1;
    for (const s of this.sets) {
      const A = s.all, B = s.mesh.instanceMatrix.array, C = s.col, D = s.mesh.instanceColor.array, up = s.up, margin = s.mesh.castShadow ? 2.4 : 1; let k = 0, n1 = 0; const V3 = this.roll; if (!V3 && s.mid0.distanceTo(e) - s.wide > Math.min(s.far, s.r * 60)) { s.mesh.count = 0; s.mesh.visible = false; continue; } const F = s.fades, Z = s.gone.array;
      for (let i = 0; i < s.n; i++) {
        const o = i * 16, u = i * 3; let x = A[o + 12], y = A[o + 13], z = A[o + 14], v0 = up[u], v1 = up[u + 1], v2 = up[u + 2], full = 1; if (V3) { const q = V3(s, i, x, y, z, v0, v1, v2); x = q[0]; y = q[1]; z = q[2]; v0 = q[3]; v1 = q[4]; v2 = q[5]; full = q[6]; if (full < 0.03) continue; } const dx = e.x - x, dy = e.y - y, dz = e.z - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > s.far) continue;
        const size = Math.hypot(A[o + 4], A[o + 5], A[o + 6]); if (s.r * size < d * 0.012) continue; const h = s.high * size; if (dx * v0 + dy * v1 + dz * v2 < -d * (h < 1.1 ? 0.04 + h * 0.3 : 0.34 + h * 0.06)) continue; // the ground hides it
       
        ball.center.set(x + v0 * s.mid * size, y + v1 * s.mid * size, z + v2 * s.mid * size); ball.radius = s.r * size + margin; if (!frustum.intersectsSphere(ball)) continue; if (this.hid?.(s, i, e, h)) continue;
        let small = 1; for (const c of this.clears ?? []) if (h > 0.75) { const l = Math.hypot(c.p.x - x, c.p.y - y, c.p.z - z); if (l < c.r + s.r * size * 0.55) small = Math.min(small, 1 - c.k); } if (small < 0.03) continue;
        // those whose shadow may be seen come first in the list
        let at = k; { const X = x - tx, Y2 = y - ty, Z2 = z - tz, q = (X * lx + Y2 * ly + Z2 * lz) / ll, a = X - lx * q, b = Y2 - ly * q, c = Z2 - lz * q, r = reach + s.r * size; if (s.huge || a * a + b * b + c * c < r * r) { if (n1 < k) { for (let j = 0; j < 16; j++) B[k * 16 + j] = B[n1 * 16 + j]; for (let j = 0; j < 3; j++) D[k * 3 + j] = D[n1 * 3 + j]; Z[k] = Z[n1]; at = n1; } n1++; } }
        const p = at * 16; for (let j = 0; j < 16; j++) B[p + j] = A[o + j]; if (small < 1) for (let j = 0; j < 11; j++) B[p + j] *= small; if (F) { // what stands in the way of the eye goes, softly and as a whole
          let to = 0; if (w && d < L + 6 && size > 0.05) { const cy = Math.max(s.mid, h * 0.55) * size / size, x1 = x + v0 * h * 0.62 - e.x, y1 = y + v1 * h * 0.62 - e.y, z1 = z + v2 * h * 0.62 - e.z, a = Math.max(0, Math.min(L - 0.9, (x1 * wx + y1 * wy + z1 * wz) / L)), r = Math.hypot(x1 - wx / L * a, y1 - wy / L * a, z1 - wz / L * a), R = Math.min(s.r * size, h * 0.55) * 0.82; if (r < R + 0.2 + (F[i] > 0.02 ? 0.35 : 0) && (a > 0.01 || r < R + 0.9) && (x1 * wx + y1 * wy + z1 * wz) / L < L - 0.2) to = 1; else if (h < 1.6 && d < 2.6) to = 1; void cy; }
          if (F[i] !== to) { F[i] += Math.sign(to - F[i]) * Math.min(Math.abs(to - F[i]), dt * (to ? 5.5 : 3.2)); this.fading = true; } Z[at] = F[i]; }
        const q = at * 3; D[q] = C[u]; D[q + 1] = C[u + 1]; D[q + 2] = C[u + 2]; k++;
      }
      s.mesh.count = k; s.mesh.near = n1; s.mesh.visible = k > 0; if (k) { const a = s.mesh.instanceMatrix, b = s.mesh.instanceColor; a.clearUpdateRanges(); a.addUpdateRange(0, k * 16); a.needsUpdate = true; b.clearUpdateRanges(); b.addUpdateRange(0, k * 3); b.needsUpdate = true; if (F) { s.gone.clearUpdateRanges(); s.gone.addUpdateRange(0, k); s.gone.needsUpdate = true; } }
    }
  }
  // the light at the edges: '#cfe8ff' by day, violet at night
  // cap: what lies on stones and logs instead of moss: '#f4f9ff' in the snow, '#f0c583' in the desert, '#3fae9c' at night
  mood({ rim, rimK, wind, cap } = {}) { const U = this.paint.U; if (cap) { c1.set(cap); U.uCap.value.set(c1.r, c1.g, c1.b, 1); } if (rim) U.uRim.value.set(rim); if (rimK !== undefined) U.uRimK.value = rimK; if (wind) U.uWind.value.copy(wind); }
  cost() { let calls = 0, tris = 0, all = 0; for (const s of this.sets) { if (s.mesh.visible) { calls++; tris += s.mesh.count * s.tris; } all += s.n * s.tris; } return { calls, tris, all }; }
  dispose() { this.scene.remove(this.box); for (const s of this.sets) { s.mesh.dispose(); s.mesh.geometry.dispose(); } this.sets = []; this.lists.clear(); this.paint.m.dispose(); this.paint.d.dispose(); }
}
