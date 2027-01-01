// FIVE OTHER CAMERAS, to compare with the one the game has. Only loaded with ?cam=1 to 5 in the address
import { CAM } from './camera.js';
import { Camera } from './battle/stage.js';
import { clamp, step } from './world/field.js';
const soft = (k, dt) => 1 - Math.exp(-k * dt), to = (dt, k, o) => { for (const n in o) CAM[n] += (o[n] - CAM[n]) * soft(k, dt); };
// fight: fov, steep (how much of the usual height), high (added to it), turn (0: from behind, 1: as it is), fill (how large the two are)
const CAMS = {
  // close behind one shoulder: one sees fur, eyes and ears
  1: { wide: 0.31, lens: 1.08, low: 0.1, high: 0.5, side: 0.24, raise: -0.04, fight: { fov: 1.2, steep: 0.5, high: 0, turn: 0.5, fill: 1.3 } },
  // down in the grass, and the world stands tall above it
  2: { wide: 0.36, lens: 1.3, low: -0.09, high: 0.1, side: 0, raise: 0.85, fight: { fov: 1.45, steep: 0.05, high: 0.03, turn: 0.8, fill: 1.15 } },
  // from high up and far away through a long lens: flat and calm, like a model on a table
  3: { wide: 1.95, lens: 0.42, low: 0.58, high: 1.0, side: 0, raise: 0.1, fight: { fov: 0.42, steep: 1.3, high: 0.42, turn: 1, fill: 0.92 } },
  // far back and wide: one always sees that one stands on a small world
  4: { wide: 1.12, lens: 1.24, low: 0.3, high: 0.74, side: 0, raise: 1.5, fight: { fov: 1.42, steep: 1.1, high: 0.06, turn: 1.05, fill: 0.62 } },
  // the director: near and low while one stands, back and up while one runs, and high above the landing in a long jump
  5: { wide: 0.36, lens: 0.82, low: 0.0, high: 0.26, side: 0.21, raise: -0.06, fight: { fov: 0.78, steep: 0.5, high: 0, turn: 0.6, fill: 1.16 },
    tune(dt, m, eye) { const fresh = eye.fresh, run = clamp((m.speed - 0.6) / 4.6), air = m.ground ? 0 : step(0.25, 0.9, m.air ?? 0); this.run = fresh ? 0 : (this.run ?? 0) + (run - (this.run ?? 0)) * soft(run > (this.run ?? 0) ? 1.9 : 0.75, dt); this.air = (this.air ?? 0) + (air - (this.air ?? 0)) * soft(air > (this.air ?? 0) ? 3 : 1.6, dt); const r = step(0, 1, this.run), a = this.air, v = (s, q, j) => (s + (q - s) * r) * (1 - a) + j * a;
      to(dt, fresh ? 1e3 : 8, { wide: v(0.36, 0.62, 0.86), lens: v(0.82, 1.16, 1.12), low: v(0, 0.1, 0.42), high: v(0.26, 0.44, 0.86), side: v(0.21, 0.03, 0), raise: v(-0.06, 0.8, 0.3) }); } },
};
export const CN = +(/[?&]cam=([1-5])/.exec(location.search)?.[1] ?? 0), pick = (n) => { const o = CAMS[n]; Object.assign(CAM, { wide: 0.68, lens: 0.88, low: 0.2, high: 0.66, side: 0, raise: 0.35, tune: null }); Camera.taste_ = null; if (o) { const { fight, tune, ...rest } = o; Object.assign(CAM, rest); CAM.tune = tune ?? null; Camera.taste_ = fight; } };
pick(CN);
