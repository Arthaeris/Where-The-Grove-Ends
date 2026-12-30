/* Project Wonder — creatures/kit.js
   Sculpting a form takes a moment, so each form (and colour variant) is sculpted once per detail level and
   shared: every creature on screen is a cheap instance with its own bones. The sculpting runs in a worker
   when the browser allows it (kits arrive a little later, the game never stutters), else on the main thread. */
import * as THREE from 'three';
import { FORMS, animate } from './species.js';
import { sculpt, instance } from './sculpt.js';
import { join, levels } from '../engine/thrift.js';
import { thinAll } from '../engine/thin.js';

const cache = new Map();      // key -> kit, or 'pending'
let worker = null, nextId = 1;
const waiting = new Map();    // job id -> key
const KEEP = 34;              // detailed forms kept in memory; the ones nobody has seen for longest go first
try {
  worker = new Worker(new URL('./sculpt-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const d = e.data, key = waiting.get(d.id);
    waiting.delete(d.id);
    if (d.error) { console.warn('sculpt failed', key, d.error); cache.delete(key); return; }
    const geo = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(d.attrs)) {
      geo.setAttribute(n, new THREE.BufferAttribute(a.array, a.size, a.norm));
    }
    geo.setIndex(new THREE.BufferAttribute(d.index, 1));
    geo.computeBoundingSphere(); levels(geo, d.thins, d.radius + d.height);
    cache.set(key, { geo, layout: d.layout, ms: d.ms, tris: d.tris, height: d.height, radius: d.radius, live: 0, used: performance.now() });
    tidy();
  };
  worker.onerror = () => { worker = null; for (const k of waiting.values()) cache.delete(k); waiting.clear(); };
} catch (e) { worker = null; }

// more than a hundred forms exist: let go of those that no creature is using
function tidy() {
  const idle = [...cache.entries()].filter(([k, v]) => v !== 'pending' && k.includes('|0|'));
  if (idle.length <= KEEP) return;
  const old = idle.filter(([, v]) => !v.live).sort((a, b) => a[1].used - b[1].used).slice(0, idle.length - KEEP);
  for (const [key, v] of old) {
    v.geo.dispose(); cache.delete(key);
    const lk = key.replace('|0|', '|1|'), lo = cache.get(lk); if (lo && lo !== 'pending') { lo.geo.dispose(); cache.delete(lk); }
  }
}
export const kitReady = (name) => { const k = cache.get(keyOf(name, 0, null)); return !!k && k !== 'pending'; };
export const kitsPending = () => waiting.size;

const keyOf = (name, lod, colors) => name + '|' + lod + '|' + (colors ? JSON.stringify(colors) : '');

// get a kit now (sculpting on this thread if needed)
export function kitFor(name, lod = 0, colors = null) {
  const key = keyOf(name, lod, colors);
  let k = cache.get(key);
  if (!k || k === 'pending') {
    const F = FORMS[name];
    k = sculpt(F.build({ ...F.colors, ...(colors || {}) }), lod);
    levels(k.geo, thinAll(k.geo, k.radius + k.height), k.radius + k.height); k.live = 0; k.used = performance.now(); cache.set(key, k);
  }
  return k;
}
// ask for a kit without waiting: returns it if ready, otherwise null (and starts making it)
export function requestKit(name, lod = 0, colors = null) {
  const key = keyOf(name, lod, colors);
  const k = cache.get(key);
  if (k && k !== 'pending') return k;
  if (k === 'pending') return null;
  if (!worker) return kitFor(name, lod, colors);
  cache.set(key, 'pending');
  const id = nextId++;
  waiting.set(id, key);
  worker.postMessage({ id, name, lod, colors });
  return null;
}
// let go of a kit nobody will need again soon (the photographer in game/creature-pics.js)
export function dropKit(name, lod, colors = null) { const key = keyOf(name, lod, colors), k = cache.get(key); if (k && k !== 'pending' && !k.live) { k.geo.dispose(); cache.delete(key); } }
export const kitStats = () => {
  const ks = [...cache.values()].filter((k) => k !== 'pending');
  return { kits: ks.length, pending: cache.size - ks.length, ms: Math.round(ks.reduce((a, k) => a + k.ms, 0)), worker: !!worker };
};

// a creature you can place in the scene: root (position it, turn it), animate(). How finely it is drawn follows from
// how big it is on the screen (engine/thrift.js)
export function makeCreature(name, colors = null, kit = null) {
  const form = FORMS[name];
  const hi = kit || kitFor(name, 0, colors);
  hi.live = (hi.live || 0) + 1; hi.used = performance.now();
  const inst = instance(hi);
  const root = new THREE.Group();
  root.add(inst.mesh); const fig = join(inst.mesh);
  const st = { t: Math.random() * 100, moving: 0, phase: 0, sleep: 0, happy: 0, lookYaw: 0, lookPitch: 0, blink: 0, eyes: inst.eyes, pose: null, pt: 0, tall: hi.height, lids: 0 };
  return {
    name, form, root, mesh: inst.mesh, bones: inst.bones, st, kit: hi, colors,
    free() { fig.leave(); if (hi.live > 0) hi.live--; hi.used = performance.now(); if (inst.mesh.skeleton) inst.mesh.skeleton.dispose(); },   // call it when the creature leaves
    animate() { animate(form, inst.bones, st, name); },
  };
}
