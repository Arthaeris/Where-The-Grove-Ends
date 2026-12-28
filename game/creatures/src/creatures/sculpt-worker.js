/* Project Wonder — creatures/sculpt-worker.js
   Sculpts creature forms off the main thread, so a new creature never makes the game stutter. */
import { FORMS } from './species.js';
import { sculpt } from './sculpt.js';
import { thinAll } from '../engine/thin.js';

self.onmessage = (e) => {
  const { id, name, lod, colors } = e.data;
  try {
    const F = FORMS[name];
    const k = sculpt(F.build({ ...F.colors, ...(colors || {}) }), lod);
    const attrs = {}, transfer = [];
    for (const [n, a] of Object.entries(k.geo.attributes)) { attrs[n] = { array: a.array, size: a.itemSize, norm: a.normalized }; transfer.push(a.array.buffer); }
    const index = k.geo.index.array; transfer.push(index.buffer);
    const thins = thinAll(k.geo, k.radius + k.height); for (const t of thins) transfer.push(t.buffer);
    self.postMessage({ id, thins, attrs, index, layout: k.layout, ms: k.ms, tris: k.tris, height: k.height, radius: k.radius }, transfer);
  } catch (err) {
    self.postMessage({ id, error: String(err && err.stack || err) });
  }
};
