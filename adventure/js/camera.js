// THE EYE: behind and above, always with what is up here on top. Thumb: turn. Two fingers, wheel or the button: nearer and farther.
// Rules: standing still, it never moves by itself. After a look around it waits a while. Everything starts and ends softly
import * as THREE from 'three';
import { V, clamp, mix, step } from './world/field.js';
const a = V(), b = V(), c = V(), d = V(), q = new THREE.Quaternion(), soft = (k, dt) => 1 - Math.exp(-k * dt);
export const NEAR = 4.5, FAR = 26, STEPS = [8, 13, 20], WIDE = 0.68, LENS = 0.88;
// what makes this camera the one it is. wide: how many metres one step of distance is; lens: how wide it sees; low, high: how steep it looks from near and from far; side: how far the creature stands from the middle; raise: how far above the creature it looks; tune: changes all that from moment to moment (js/cams.js)
export const CAM = { wide: WIDE, lens: LENS, low: 0.2, high: 0.66, side: 0, raise: 0.35, most: 1.42, tune: null };
export class Eye {
  constructor(field) {
    this.field = field; this.eye = new THREE.PerspectiveCamera(52, 1, 0.1, 400); this.up = V(0, 1, 0); this.ahead = V(0, 0, -1); this.at = V(); this.lead = V(); this.walls = []; this.shake = 0; this.fresh = true; this.wish = { fov: 52, room: 1 };
    this.zoom = 13; this.dist = 13; this.now = 13; this.base = 0.46; this.tilt = 0; this.pitch = 0.46; this.owe = { x: 0, y: 0 }; this.fling = { x: 0, y: 0 }; this.rest = 9; this.spin = 0; this.held = 0; this.body = this.tall = 1;
  }
  look(dir, up) { this.up.copy(up); this.ahead.copy(dir).addScaledVector(up, -dir.dot(up)).normalize(); this.fresh = true; this.spin = 0; this.owe.x = this.owe.y = this.fling.x = this.fling.y = 0; }
  zoomBy(k) { this.zoom = clamp(this.zoom * k, NEAR, FAR); }
  zoomNext() { const i = STEPS.findIndex(s => s > this.zoom * 1.08); this.zoom = STEPS[i < 0 ? 0 : i]; return this.zoom; }
  step(dt, m, I) {
    CAM.tune?.(dt, m, this);
    this.tall += (this.body - this.tall) * (this.fresh ? 1 : soft(4.5, dt)); const big = Math.max(0.9, Math.max(1, this.tall / 1.1) ** 0.52);
    // up follows the ground, softly, and arrives
    const k = this.fresh ? 1 : soft(m.ground ? 6 : 4, dt); a.copy(this.up).lerp(m.up, k); if (a.lengthSq() < 0.01) a.copy(this.ahead).negate().lerp(m.up, 0.2); a.normalize(); q.setFromUnitVectors(this.up, a); this.ahead.applyQuaternion(q); this.up.copy(a); this.ahead.addScaledVector(a, -this.ahead.dot(a)).normalize();
    // the thumb: what it asks for is paid out over a few frames, and a flick runs on a little
    if (I) {
      if (I.look.x || I.look.y) { this.owe.x -= I.look.x * 0.0072; this.owe.y += I.look.y * 0.0052; const s = 1 / Math.max(dt, 0.008); this.fling.x = mix(this.fling.x, -I.look.x * 0.0072 * s, 0.35); this.fling.y = mix(this.fling.y, I.look.y * 0.0052 * s, 0.35); I.look.set(0, 0); this.rest = 0; }
      else if (I.looking) { this.fling.x *= Math.exp(-dt * 18); this.fling.y *= Math.exp(-dt * 18); this.rest = 0; }
      else if (Math.abs(this.fling.x) + Math.abs(this.fling.y) > 0.02) { this.fling.x = clamp(this.fling.x, -4, 4); this.fling.y = clamp(this.fling.y, -2, 2); this.owe.x += this.fling.x * dt; this.owe.y += this.fling.y * dt; this.fling.x *= Math.exp(-dt * 6.5); this.fling.y *= Math.exp(-dt * 8); }
      if (I.pinch !== 1) { this.zoomBy(1 / I.pinch); I.pinch = 1; this.rest = 0; } if (I.zoom) { this.zoomBy(Math.exp(I.zoom)); I.zoom = 0; }
    }
    const pay = soft(26, dt), px = this.owe.x * pay, py = this.owe.y * pay; this.owe.x -= px; this.owe.y -= py; if (px) this.turn(px); this.rest += dt;
    // by itself: comes round behind a runner. Slowly when one runs sideways, not at all when one runs towards the eye
    let want = 0; if (m.speed > 1.5 && this.rest > 1.3 && I) { b.copy(m.ahead).addScaledVector(this.up, -m.ahead.dot(this.up)); if (b.lengthSq() > 0.01) { b.normalize(); c.crossVectors(this.ahead, b); const s = Math.atan2(c.dot(this.up), this.ahead.dot(b)), w = Math.abs(s); if (w < 2.4 && w > 0.06) want = Math.sign(s) * Math.min(1.05, w * 1.1) * step(0, 1, (this.rest - 1.3) / 1.2) * clamp(m.speed / 6) * (1 - step(1.7, 2.4, w)); } }
    this.spin += (want - this.spin) * soft(want ? 3.2 : 9, dt); if (Math.abs(this.spin) > 1e-4) this.turn(this.spin * dt);
    // farther away means a little steeper; the thumb adds to that, and running a long while lets it go again
    this.dist *= Math.pow(this.zoom / this.dist, this.fresh ? 1 : soft(9, dt)); const far = step(NEAR, FAR, this.dist); this.base = mix(CAM.low, CAM.high, far); this.tilt = clamp(this.tilt + py, Math.min(0, 0.04 - this.base), 1.36 - this.base); if (this.rest > 4 && m.speed > 2) this.tilt *= Math.exp(-dt * 0.5); this.pitch = Math.min(1.42, this.base + this.tilt + (this.lift ?? 0));
    const fast = clamp(m.speed / 6.2); this.eye.fov += (this.wish.fov * CAM.lens + 2.5 * fast * (m.ground ? 1 : 0.6) - this.eye.fov) * (this.fresh ? 1 : soft(3, dt));
    // what it looks at: the runner, a little ahead of a run. Jumps are followed gently, so the picture does not bounce
    c.copy(m.v).addScaledVector(this.up, -m.v.dot(this.up)).clampLength(0, 7).multiplyScalar(0.13); this.lead.lerp(c, this.fresh ? 1 : soft(2.6, dt)); a.copy(m.p).addScaledVector(this.up, this.tall * 0.74 + 0.42 - m.r);
    if (this.fresh || a.distanceToSquared(this.at) > 400) this.at.copy(a); else { d.copy(a).sub(this.at); const h = d.dot(this.up); d.addScaledVector(this.up, -h); this.at.addScaledVector(d, soft(15, dt)).addScaledVector(this.up, h * soft(m.ground ? 11 : h < -1.2 ? 12 : 4.5, dt)); }
    // room: rock and the thickest trunks push it nearer at once, and it goes back slowly
    b.copy(this.ahead).multiplyScalar(-Math.cos(this.pitch)).addScaledVector(this.up, Math.sin(this.pitch)); const most = this.dist * this.wish.room * CAM.wide * big; let free = this.field.clear(this.at, b, most, 0.42); { // a wall behind: rather look from further above than from inside one's own back
      const need = Math.min(most * 0.7, 1.6 + this.tall * 1.9); let to = 0; if (free < need || this.lift > 0.02) { const flat_ = this.pitch - (this.lift ?? 0); let best = -1; for (const k of [0, 0.22, 0.45, 0.7, 0.95]) { if (flat_ + k > 1.42) break; d.copy(this.ahead).multiplyScalar(-Math.cos(flat_ + k)).addScaledVector(this.up, Math.sin(flat_ + k)); const f = this.field.clear(this.at, d, most, 0.42); if (f > best + 0.3) { best = f; to = k; } if (f >= need) break; } } this.lift = (this.lift ?? 0) + (to - (this.lift ?? 0)) * (this.fresh ? 1 : soft(4.5, dt)); } for (const w of this.walls) free = Math.min(free, this.behind(w, b, free)); if (free < this.now - 0.02) { this.now += (free - this.now) * (this.fresh ? 1 : soft(20, dt)); this.held = 0.35; } else if (free >= most - 0.05 && this.held <= 0) this.now += (free - this.now) * (this.fresh ? 1 : soft(6, dt)); else { this.held -= dt; if (this.held <= 0) this.now += (free - this.now) * soft(2.2, dt); }
    if (this.fresh) this.now = free; this.place(b, dt); this.fresh = false;
  }
  // how far one gets before a thick trunk w = { p, up, r, high }
  behind(w, dir, most) { for (let s = 0.4; s < most; s += 0.35) { c.copy(this.at).addScaledVector(dir, s).sub(w.p); const h = c.dot(w.up); if (h < -1 || h > w.high) continue; const r = w.r * (1.25 - 0.45 * h / w.high) + 0.45; if (c.addScaledVector(w.up, -h).lengthSq() < r * r) return Math.max(1.6, s - 0.35); } return most; }
  turn(x) { this.ahead.applyAxisAngle(this.up, x); }
  place(back, dt) { const e = this.eye; e.position.copy(this.at).add(this.lead).addScaledVector(back, this.now); e.up.copy(this.up); c.copy(this.at).add(this.lead).addScaledVector(this.ahead, 0.9).addScaledVector(this.up, CAM.raise + this.now * 0.035); if (CAM.side) { d.crossVectors(this.ahead, this.up).multiplyScalar(CAM.side * this.now); c.add(d); e.position.addScaledVector(d, 0.2); } e.lookAt(c); if (this.shake > 0.001) { const s = this.shake * this.shake * 0.35; e.position.addScaledVector(this.up, (Math.random() - 0.5) * s); e.rotateZ((Math.random() - 0.5) * s * 0.25); this.shake *= Math.exp(-dt * 5); } e.updateMatrixWorld(); }
  // the stick, as seen on the picture
  aim(x, y, out) { c.crossVectors(this.ahead, this.up).normalize(); return out.copy(c).multiplyScalar(x).addScaledVector(this.ahead, y); }
}
