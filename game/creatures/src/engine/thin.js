/* Project Wonder — engine/thin.js
   A lighter version of a sculpture: points closer together than a cell melt into one of them. Only the list of triangles is
   new, the points themselves are shared. (Knows nothing of three.js: it runs in the sculpting workers.) */
export const STEPS = [0.0035, 0.007, 0.014, 0.025, 0.045];   // cell sizes, as a share of the sculpture's height

// pos: positions (stride numbers each, `size` metres per unit on each axis), nor: normals, bone: main bone, idx: triangles
// kind(i): 0..31, what a point is made of: skin never melts into brass, nor fur into a glowing horn
export function thin(pos, stride, scale, nor, ns, bone, bs, idx, cell, kind = () => 0) {
  const n = pos.length / stride, to = new Int32Array(n).fill(-1), best = new Map(), near = new Float32Array(n), id = new Float64Array(n);
  const [sx, sy, sz] = scale.map((s) => s / cell);
  let lx = 1e9, ly = 1e9, lz = 1e9;
  for (let i = 0; i < n; i++) { const p = i * stride; lx = Math.min(lx, pos[p] * sx); ly = Math.min(ly, pos[p + 1] * sy); lz = Math.min(lz, pos[p + 2] * sz); }
  for (let t = 0; t < idx.length; t++) {
    const i = idx[t]; if (id[i]) continue;
    const p = i * stride, q = i * ns, x = pos[p] * sx - lx, y = pos[p + 1] * sy - ly, z = pos[p + 2] * sz - lz, a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
    // what faces another way or hangs on another bone stays apart, so thin things keep two sides and arms leave the body
    const side = nor[q] * 0.53 + nor[q + 1] * 0.31 + nor[q + 2] * 0.79 > 0 ? 1 : 0;   // (the two faces of a sheet never look the same way)
    const key = ((((a * 1024 + b) * 1024 + c) * 128 + bone[i * bs]) * 64 + kind(i) * 2 + side) + 1;
    const d = (x - a - 0.5) ** 2 + (y - b - 0.5) ** 2 + (z - c - 0.5) ** 2; id[i] = key; near[i] = d;
    const o = best.get(key); if (o === undefined || d < near[o]) best.set(key, i);
  }
  for (let i = 0; i < n; i++) if (id[i]) to[i] = best.get(id[i]);
  const out = [], seen = new Set();
  for (let t = 0; t < idx.length; t += 3) {
    const a = to[idx[t]], b = to[idx[t + 1]], c = to[idx[t + 2]]; if (a === b || b === c || a === c) continue;
    const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = (lo * n + (a + b + c - lo - hi)) * n + hi; if (seen.has(key)) continue; seen.add(key);
    out.push(a, b, c);
  }
  return n > 65535 ? new Uint32Array(out) : new Uint16Array(out);
}
// all the lighter versions of a plain geometry with bones (in a worker or not)
export function thinAll(geo, height) {
  const A = geo.attributes; return STEPS.map((s) => thin(A.position.array, 3, [1, 1, 1], A.normal.array, A.normal.itemSize, A.skinIndex.array, 4, geo.index.array, s * height, (i) => (A.emit && A.emit.array[i] > 0.05 ? 1 : 0)));
}
