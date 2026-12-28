/* Project Wonder — engine/thrift.js
   Drawing no more than the eye can see.
   · levels(): the lighter versions of a sculpture (engine/thin.js) as geometries that share its points.
   · FIGURES: every person and creature on stage. tune() gives each the lightest version whose cells stay about a pixel
     wide from where the camera stands. Its shadow is cast by a double made of a coarse one, on a layer only the
     shadow pass sees.
   · carve(): one wide mesh into square pieces, so what is out of sight is not drawn. */
import * as THREE from 'three';
import { STEPS } from './thin.js';

export const SHADE = 2;                       // the layer of things that are only there to cast shadows
const PIXEL = 1.2;                            // how many pixels wide a cell may be

// give a geometry its lighter versions
export function levels(geo, lists, height) {
  const L = lists.map((idx, i) => {
    const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = geo.boundingSphere; return { cell: STEPS[i] * height, geo: g };
  });
  geo.userData.levels = L; geo.addEventListener('dispose', () => { for (const l of L) l.geo.dispose(); });
}

export const FIGURES = new Set();
// a skinned mesh joins; returns what to call when it leaves
export function join(mesh, { shadow = true } = {}) {
  const base = mesh.geometry, L = base.userData.levels; if (!L) return { shade: null, leave() {} };
  const s = base.boundingSphere, f = { mesh, base, L, at: -1, shade: null };
  // the pose moves arms and wings out of the resting shape: a generous ball around it
  mesh.boundingSphere = new THREE.Sphere(s.center.clone(), s.radius * 1.7); mesh.frustumCulled = true;
  if (shadow) {
    const d = f.shade = new THREE.SkinnedMesh(L[3].geo, mesh.material); d.bind(mesh.skeleton, mesh.bindMatrix);
    d.layers.set(SHADE); d.castShadow = true; d.boundingSphere = mesh.boundingSphere; d.name = 'shade'; mesh.castShadow = false; mesh.add(d); d.matrixAutoUpdate = false;
  }
  f.leave = () => { FIGURES.delete(f); if (f.shade) f.shade.removeFromParent(); };
  FIGURES.add(f); return f;
}
const eye = new THREE.Vector3(), at = new THREE.Vector3();
export function tune(camera, pixels) {
  eye.setFromMatrixPosition(camera.matrixWorld); const focal = camera.projectionMatrix.elements[5] * pixels / 2;
  for (const f of FIGURES) {
    const e = f.mesh.matrixWorld.elements, scale = Math.hypot(e[4], e[5], e[6]); at.copy(f.mesh.boundingSphere.center).applyMatrix4(f.mesh.matrixWorld);
    const d = Math.max(0.3, at.distanceTo(eye) - f.base.boundingSphere.radius * scale * 0.5), one = focal * scale / d; let k = -1;
    // a little slack before going back, so nobody flickers between two versions
    while (k + 1 < f.L.length && f.L[k + 1].cell * one < PIXEL * (k + 1 <= f.at ? 1.12 : 1)) k++;
    if (k !== f.at) { f.at = k; f.mesh.geometry = k < 0 ? f.base : f.L[k].geo; }
    if (f.shade) f.mesh.castShadow = false;
  }
}

// may this mesh stand in the way between the eye and the player (or right before the lens)? Only then does it need the shader
// that can dissolve (world/nightfield.js); its solid twin is cheaper. For meshes placed by their points (no transform)
const q = new THREE.Vector3();
export function solidify(mesh, a, b, reach = 3.4) {
  const full = mesh.userData.full || (mesh.userData.full = mesh.material), solid = full.userData.solid; if (!solid) return;
  const g = mesh.geometry; if (!g.boundingBox) g.computeBoundingBox();
  let near = false; for (let i = 0; i <= 5 && !near; i++) near = g.boundingBox.distanceToPoint(q.lerpVectors(a, b, i / 5)) < reach;
  mesh.material = near ? full : solid;
}

// one wide mesh -> a group of square pieces (m metres) sharing its points
export function carve(mesh, m = 48) {
  if (mesh.geometry.index.count < 90000) return mesh;      // (a small one costs less whole than in pieces)
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index.array, cells = new Map();
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, key = Math.floor((P[a] + P[b] + P[c]) / 3 / m) + ',' + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / m);
    let q = cells.get(key); if (!q) cells.set(key, q = []); q.push(I[t], I[t + 1], I[t + 2]);
  }
  if (cells.size < 2) return mesh;
  const G = new THREE.Group(); G.matrixAutoUpdate = false; const box = new THREE.Box3(), v = new THREE.Vector3();
  for (const q of cells.values()) {
    const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
    h.setIndex(new THREE.BufferAttribute(new I.constructor(q), 1)); box.makeEmpty(); for (const i of q) box.expandByPoint(v.fromArray(P, i * 3)); h.boundingBox = box.clone(); h.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const o = new THREE.Mesh(h, mesh.material); o.castShadow = mesh.castShadow; o.receiveShadow = mesh.receiveShadow; o.renderOrder = mesh.renderOrder; o.matrixAutoUpdate = false; G.add(o);
  }
  return G;
}
