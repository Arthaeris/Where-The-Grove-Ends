// WHAT NOBODY SEES IS NOT DRAWN. Everything in here leaves out only what cannot be in the picture: behind the one who looks, on the far side of a world, or turned away. The picture stays the same, point by point
//   split(geometry, size)   a large shape as many small ones that share its points
//   quilt(geometry, paint, size)   a land in pieces, drawn in one go: a piece is out as soon as all of it is turned away or a solid world stands before it (its shadow stays)
//   still(mesh)             it never moves
//   crowd(mesh, r)          many equal things: only those in the picture are drawn. Write into crowd.at and crowd.col, and say crowd.n
//   each(f)                 f(eye, frustum) is asked right before every picture
import * as THREE from 'three';
// the layer of land and plants, whose shadow is kept for a second picture (shadow.js)
export const STILL = 3, leafy = new Set();
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), SEE = new THREE.Frustum(), M = new THREE.Matrix4(), BALL = new THREE.Sphere(), { sqrt, min, max, cos, acos, floor } = Math;
const asked = new Set(), solid = []; export const see = { all: false, check: false }, ANY = { intersectsSphere: () => true }; // check: leaves nothing out, to compare the two pictures
export const each = f => { asked.add(f); return () => asked.delete(f); };
export function split(g, size) {
  const P = g.attributes.position.array, I = g.index.array, cells = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, k = (floor((P[a] + P[b] + P[c]) / 3 / size + 0.5) + 512) * 1048576 + (floor((P[a + 1] + P[b + 1] + P[c + 1]) / 3 / size + 0.5) + 512) * 1024 + floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / size + 0.5) + 512; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(I[t], I[t + 1], I[t + 2]); }
  // a few crumbs at the border of a cell go to a neighbour: a call for each would cost more than it saves
  const big = [...cells].filter(([, l]) => l.length >= 900), xyz = k => [floor(k / 1048576), floor(k / 1024) % 1024, k % 1024]; if (big.length) for (const [k, l] of cells) if (l.length < 900) { const q = xyz(k); let best = big[0], d = 1e9; for (const b of big) { const r = xyz(b[0]), e = (q[0] - r[0]) ** 2 + (q[1] - r[1]) ** 2 + (q[2] - r[2]) ** 2; if (e < d) { d = e; best = b; } } for (const i of l) best[1].push(i); cells.delete(k); }
  return [...cells.values()].map(l => { const h = new THREE.BufferGeometry(), b = new THREE.Box3(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1)); for (const i of l) b.expandByPoint(A.fromArray(P, i * 3)); h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); let r = 0; for (const i of l) r = max(r, A.fromArray(P, i * 3).distanceToSquared(h.boundingSphere.center)); h.boundingSphere.radius = sqrt(r) + 1e-3; h.userData = { ...g.userData }; return h; });
}
// which way the triangles of a shape look: a middle and how far they stray from it
function cone(g) {
  const P = g.attributes.position.array, I = g.index.array, mid = new THREE.Vector3(), l = []; for (let t = 0; t < I.length; t += 3) { A.fromArray(P, I[t] * 3); B.fromArray(P, I[t + 1] * 3).sub(A); C.fromArray(P, I[t + 2] * 3).sub(A); N.crossVectors(B, C); mid.add(N); const s = N.length(); if (s > 1e-10) l.push(N.x / s, N.y / s, N.z / s); }
  mid.normalize(); let low = 1; for (let i = 0; i < l.length; i += 3) low = min(low, l[i] * mid.x + l[i + 1] * mid.y + l[i + 2] * mid.z); return { mid, wide: acos(max(-1, min(1, low))) };
}
// many pieces, one call: a mesh whose list of triangles is put together from the pieces that can be seen, and a second list for its shadow. Written anew only when the choice changes
export function quilt(g, paint, size, o = {}) {
  const parts = split(g, size).map(h => ({ I: h.index.array, c: h.boundingSphere.center, r: h.boundingSphere.radius, k: o.both ? null : cone(h), at: new THREE.Vector3(), ...o.of?.(h) })), n = g.index.count, big = g.attributes.position.count > 65535, list = () => { const x = new THREE.BufferGeometry(); for (const k in g.attributes) x.setAttribute(k, g.attributes[k]); const b = new THREE.BufferAttribute(big ? new Uint32Array(n) : new Uint16Array(n), 1); b.setUsage(THREE.DynamicDrawUsage); x.setIndex(b); x.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return x; }, m = new THREE.Mesh(list(), paint);
  m.frustumCulled = false; m.layers.set(STILL); m.quilt = { parts, was: new Uint8Array(parts.length).fill(2), cast: new Uint8Array(parts.length).fill(2), shade: list(), ok: o.ok, casts: o.casts }; quilts.add(m); sew(m.geometry, parts, m.quilt.was, () => 1); sew(m.quilt.shade, parts, m.quilt.cast, () => 1); m.geometry.addEventListener('dispose', () => { quilts.delete(m); m.quilt.shade.dispose(); }); return m;
}
export const quilts = new Set(); const sew = (g, parts, was, f) => { let change = false; for (let i = 0; i < parts.length; i++) { const v = f(parts[i]) ? 1 : 0; if (v !== was[i]) { was[i] = v; change = true; } } if (!change) return; const b = g.index, D = b.array; let n = 0; for (let i = 0; i < parts.length; i++) if (was[i]) { D.set(parts[i].I, n); n += parts[i].I.length; } g.setDrawRange(0, n); b.clearUpdateRanges(); if (n) b.addUpdateRange(0, n); b.needsUpdate = true; };
// the pieces within reach of the sun's picture. Called by shadow.js right before it draws them
export function stitch(F) { for (const m of quilts) { if (!shown(m) || !m.castShadow) continue; const q = m.quilt; sew(q.shade, q.parts, q.cast, p => (!q.casts || q.casts(p)) && (see.all || see.check || F.intersectsSphere(BALL.set(p.at, p.r)))); } }
export const shown = m => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
// a ball of rock that is solid all around: what lies fully behind it is out of sight
export function rock(body) { const f = r => { for (let i = 0; i < 900; i++) { const y = 1 - (i + 0.5) / 450, q = sqrt(1 - y * y), a = i * 2.39996; if (body.far(cos(a) * q * r, y * r, Math.sin(a) * q * r) > -0.35) return false; } return true; }; let best = 0; for (let r = body.reach * 0.3; r < body.reach; r += body.reach * 0.03) if (f(r)) best = r; if (best) solid.push({ p: body.at, r: best * 0.985 }); return best; }
const behind = (e, c, r) => { for (const s of solid) { A.copy(s.p).sub(e); const d2 = A.lengthSq(), R2 = s.r * s.r; if (d2 <= R2) continue; B.copy(c).sub(e); const l = sqrt(d2), t = B.dot(A) / l; if (t < l) continue; /* only what is farther away than the middle */ const off = sqrt(max(0, B.lengthSq() - t * t)) + r, edge = s.r / sqrt(d2 - R2) * (t - r); if (off < edge) return true; } return false; };
const turned = (p, e) => { const k = p.k; if (!k || k.wide > 1.4) return false; const s = { radius: p.r }, d = A.copy(e).sub(p.at), l = d.length(); const a = acos(max(-1, min(1, k.mid.dot(d) / (l || 1)))) - k.wide; return a > 0 && l * cos(a) + s.radius < 0; };
export function sift(eye) {
  if (see.all) return; eye.updateMatrixWorld(); SEE.setFromProjectionMatrix(M.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse)); const e = new THREE.Vector3().setFromMatrixPosition(eye.matrixWorld);
  for (const m of quilts) { if (!shown(m)) continue; const q = m.quilt; m.getWorldPosition(C); if (!q.at || !q.at.equals(C)) { (q.at ??= new THREE.Vector3()).copy(C); for (const p of q.parts) p.at.copy(p.c).add(C); } sew(m.geometry, q.parts, q.was, p => (!q.ok || q.ok(p, e)) && (see.check || SEE.intersectsSphere(BALL.set(p.at, p.r)) && !turned(p, e) && !(solid.length && behind(e, p.at, p.r)))); }
  for (const f of asked) f(eye, see.check ? ANY : SEE, e);
}
// each large mesh of a list as a quilt
export function finer(list, size, from = 9000) { return list.map(m => { if (m.geometry.index.count < from) return still(m); const x = quilt(m.geometry, m.material, size, { both: [m.material].flat()[0].side !== THREE.FrontSide }); x.position.copy(m.position); x.castShadow = m.castShadow; x.receiveShadow = m.receiveShadow; x.userData = { ...m.userData }; return still(x); }); }
// what never moves need not be asked every time where it is. For things that lie right in the scene or in a group that does not move either
export const still = m => { m.updateMatrix(); m.matrixAutoUpdate = false; m.matrixWorldNeedsUpdate = true; return m; };
// and what is not to be seen is asked only when it shows itself again
const place = THREE.Object3D.prototype.updateMatrixWorld; THREE.Object3D.prototype.updateMatrixWorld = function (force) { if (this.visible) return place.call(this, force); this.matrixWorldNeedsUpdate = true; };
export function crowd(mesh, r) {
  const o = { at: mesh.instanceMatrix.array.slice(), col: mesh.instanceColor ? mesh.instanceColor.array.slice() : null, n: mesh.count }, D = mesh.instanceMatrix.array; mesh.frustumCulled = false;
  o.stop = each((eye, F) => { const c = mesh.instanceColor?.array; if (!o.col && c) o.col = c.slice(); const at = o.at, col = o.col; let k = 0; for (let i = 0; i < o.n; i++) { const q = i * 16; BALL.center.set(at[q + 12], at[q + 13], at[q + 14]); if (mesh.parent) BALL.center.applyMatrix4(mesh.matrixWorld); BALL.radius = r; if (!F.intersectsSphere(BALL)) continue; const p = k * 16; for (let j = 0; j < 16; j++) D[p + j] = at[q + j]; if (c) { c[k * 3] = col[i * 3]; c[k * 3 + 1] = col[i * 3 + 1]; c[k * 3 + 2] = col[i * 3 + 2]; } k++; } mesh.count = k; if (!k) return; const a = mesh.instanceMatrix, b = mesh.instanceColor; a.clearUpdateRanges(); a.addUpdateRange(0, k * 16); a.needsUpdate = true; if (b) { b.clearUpdateRanges(); b.addUpdateRange(0, k * 3); b.needsUpdate = true; } });
  return o;
}
