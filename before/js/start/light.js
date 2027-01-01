// ONE HAND ON THE LIGHT, for the start and the film: from day to night and back, sky, sun and air together
import * as THREE from 'three';
import { mix } from '../world/field.js';
const c = new THREE.Color();
// a, b: skies, k between them (see art/sky.js)
export const sky = (w, a, b, k) => { const s = w.sky; s.a = a; s.b = b; s.k = k; s.fill(); };
export function light(w, day, n, dawn = 0) { const s = w.sun, h = w.hemi; s.intensity = mix(2.35, 1.25, n); s.color.set('#fff1da').lerp(c.set('#c3ccff'), n).lerp(c.set('#ffc890'), dawn * 0.8); h.intensity = mix(1.12, 0.95, n); h.color.set('#d3e9ff').lerp(c.set('#9a9cff'), n); h.groundColor.set('#a08fc0').lerp(c.set('#4a3c84'), n); w.fogA.copy(day).lerp(c.set('#4a4496'), n).lerp(c.set('#f0b8b0'), dawn * 0.5); }
