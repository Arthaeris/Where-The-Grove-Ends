// THE EYE: behind and above, always with what is up here on top. It comes round by itself, and a thumb can turn it
import * as THREE from 'three';
import { V, clamp } from './world/field.js';
const a = V(), b = V(), c = V(), q = new THREE.Quaternion();
export class Eye {
  constructor(field) { this.field = field; this.eye = new THREE.PerspectiveCamera(52, 1, 0.1, 400); this.up = V(0, 1, 0); this.ahead = V(0, 0, -1); this.pitch = 0.5; this.far = 8.6; this.now = 8.6; this.at = V(); this.rest = 9; this.shake = 0; this.fresh = true; this.wish = { far: 8.6, pitch: 0.5, fov: 52 }; }
  look(dir, up) { this.up.copy(up); this.ahead.copy(dir).addScaledVector(up, -dir.dot(up)).normalize(); this.fresh = true; }
  step(dt, m, I) {
    const k = this.fresh ? 1 : 1 - Math.exp(-dt * (m.ground ? 5.5 : 3.6)); a.copy(this.up).lerp(m.up, k); if (a.lengthSq() < 0.01) a.copy(this.ahead).negate().lerp(m.up, 0.2); a.normalize(); q.setFromUnitVectors(this.up, a); this.ahead.applyQuaternion(q); this.up.copy(a); this.ahead.addScaledVector(a, -this.ahead.dot(a)).normalize();
    // the thumb
    if (I && (I.look.x || I.look.y)) { this.turn(-I.look.x * 0.0062); this.pitch = clamp(this.pitch + I.look.y * 0.0045, 0.08, 1.25); I.look.set(0, 0); this.rest = 0; } this.rest += dt;
    // by itself: round behind the runner, softly, and not at all when one runs towards the eye
    if (m.speed > 1.2 && this.rest > 0.9) { b.copy(m.ahead).addScaledVector(this.up, -m.ahead.dot(this.up)); if (b.lengthSq() > 0.01) { b.normalize(); c.crossVectors(this.ahead, b); const s = Math.atan2(c.dot(this.up), this.ahead.dot(b)), w = Math.abs(s); if (w < 2.5) this.turn(Math.sign(s) * Math.min(w, Math.max(0, w - 0.12)) * dt * 1.25 * clamp(m.speed / 6) * clamp((this.rest - 0.9) * 1.5)); } }
    if (this.rest > 1.6) this.pitch += (this.wish.pitch - this.pitch) * (1 - Math.exp(-dt * 1.1)); this.far += (this.wish.far - this.far) * (1 - Math.exp(-dt * 1.6)); this.eye.fov += (this.wish.fov - this.eye.fov) * (1 - Math.exp(-dt * 2));
    a.copy(m.p).addScaledVector(this.up, 0.75).addScaledVector(m.v, 0.05); if (this.fresh) this.at.copy(a); else { const flat = 1 - Math.exp(-dt * 14); this.at.lerp(a, flat); }
    b.copy(this.ahead).multiplyScalar(-Math.cos(this.pitch)).addScaledVector(this.up, Math.sin(this.pitch)); const free = this.field.clear(this.at, b, this.far, 0.35); this.now += (free - this.now) * (this.fresh ? 1 : 1 - Math.exp(-dt * (free < this.now ? 18 : 2.4))); this.place(b, dt); this.fresh = false;
  }
  turn(x) { this.ahead.applyAxisAngle(this.up, x); }
  place(back, dt) { const e = this.eye; e.position.copy(this.at).addScaledVector(back, this.now); e.up.copy(this.up); c.copy(this.at).addScaledVector(this.ahead, 0.9).addScaledVector(this.up, 0.35); e.lookAt(c); if (this.shake > 0.001) { const s = this.shake * this.shake * 0.35; e.position.addScaledVector(this.up, (Math.random() - 0.5) * s); e.rotateZ((Math.random() - 0.5) * s * 0.25); this.shake *= Math.exp(-dt * 5); } e.updateMatrixWorld(); }
  // the stick, as seen on the picture
  aim(x, y, out) { c.crossVectors(this.ahead, this.up).normalize(); return out.copy(c).multiplyScalar(x).addScaledVector(this.ahead, y); }
}
