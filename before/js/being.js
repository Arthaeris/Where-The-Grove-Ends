// A CREATURE THAT STANDS IN THE WORLD. Its body and poses come from the creature workshop of the first game
import * as THREE from 'three';
import { pose } from '../../game/creatures/src/creatures/species.js';
import { makeCreature, requestKit } from '../../game/creatures/src/creatures/kit.js';
import { holdTail } from './tailhold.js';
import './calm.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), X = V(), Z = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V();
// a turn that has `up` above and looks `ahead`
export function basis(up, ahead, out = new THREE.Quaternion()) { Z.copy(ahead).addScaledVector(up, -ahead.dot(up)); if (Z.lengthSq() < 1e-8) { Z.set(up.y, up.z, up.x); Z.addScaledVector(up, -Z.dot(up)); } Z.normalize(); X.crossVectors(up, Z).normalize(); return out.setFromRotationMatrix(M.makeBasis(X, up, Z)); }
// up to 1.2 nothing changes. Above that everybody is still taller than who is smaller, but nobody gets much taller than 2: Umbrarch stands 1.9 high
export const sizes = { real: false }, tame = h => (h <= 1.2 ? h : 1.2 + 0.9 * (1 - Math.exp((1.2 - h) / 2.2)));
export class Being {
  constructor(name, size = 1) {
    this.name = name; this.span = size; this.box = new THREE.Group(); this.body = new THREE.Group(); this.box.add(this.body); this.shown = 1; this.move_ = 0; this.told = 0; this.act = ''; this.squash = 1; this.offset = V(); this.lean = 0; this.tilt = 0; this.high = size; this.up = UP.clone(); this.ahead = V(0, 0, 1);
    const place = this.box.updateMatrixWorld; this.box.updateMatrixWorld = f => { if (!this.idle) place.call(this.box, f); }; // out of sight: its bones rest
    this.blink = 1 + Math.random() * 3; this.seed = Math.random() * 100;
  }
  // how fast its feet go (0 to 1). Whoever moves it says so in every frame. When nobody does any more and it stays where it is, it stands: else it would trot on the spot, and its head would shake
  get move() { return this.move_; } set move(v) { this.move_ = v; this.told = 0; }
  walks(dt) { const p = this.box.position, far = this.was_ ? p.distanceTo(this.was_) : 1; (this.was_ ??= p.clone()).copy(p); this.told = far > 0.15 * dt ? 0 : this.told + dt; if (this.told > 0.2 && this.move_) this.move_ = 0; return Math.min(1, this.move_); }
  async load() {
    const key = this.name.toLowerCase(); for (;;) { const k = requestKit(key); if (k) { this.c = makeCreature(key, null, holdTail(key, k)); this.body.add(this.c.root); this.measure(k); return this; } await new Promise(r => setTimeout(r, 30)); }
  }
  // Everyone was made in its real size: Whimlet stands 1 high, Umbrarch 4.75. In the world big ones are smaller (see tame), unless the player wants real sizes
  // or this one is a giant (a boss). girth: how much room its body takes, without wings and tail
  measure(k = this.kit) { if (!k) return; this.kit = k; this.size = this.span * (sizes.real || this.giant ? 1 : tame(k.height) / k.height); this.high = k.height * this.size; this.wide = k.radius * this.size; this.girth = Math.min(1.05, Math.max(0.3, 0.42 * this.high ** 0.6)); }
  // puts it down at p. ahead does not have to lie flat
  set(p, up, ahead) { this.box.position.copy(p); this.up.copy(up); if (ahead) this.ahead.copy(ahead); basis(up, this.ahead, this.box.quaternion); }
  tick(dt) {
    if (!this.c) return; const s = this.c.st, m = this.walks(dt); s.t += dt; s.moving = m; s.phase += dt * 10 * this.move; this.blink -= dt; if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 4; s.blink = this.blink < 0 ? 1 : 0;
    this.gaze(s, dt); s.air = this.flies ?? this.offset.y > 0.05 * this.high; s.lite = this.far; s.ground = this.level; if (this.sleep !== undefined) s.sleep = Math.abs(this.sleep - s.sleep) < 0.004 ? this.sleep : s.sleep + (this.sleep - s.sleep) * (1 - Math.exp(-dt * 5));
    s.happy *= Math.exp(-dt * 1.2); pose(s, this.act ?? '', dt, 11); this.box.visible = this.shown > 0.02; if (!this.box.visible) return;
    const k = this.size * this.shown, q = this.squash; this.body.scale.set(k / Math.sqrt(q), k * q, k / Math.sqrt(q)); this.body.position.copy(this.offset); this.body.rotation.set(this.tilt, 0, this.lean); this.c.animate();
  }
  // ---------- FOR SCENES. Where it looks: watch (a point in the world that may move), look (a turn of the head), or nothing: then it looks about by itself
  gaze(s, dt) {
    s.gaze = this.look === undefined; let yaw = this.look ?? 0, pitch = 0; if (this.watch) { X.copy(this.watch).sub(this.box.position).addScaledVector(this.up, -this.high * 0.7).applyQuaternion(Q.copy(this.box.quaternion).invert()); yaw = Math.atan2(X.x, X.z); yaw = Math.abs(yaw) > 2.3 ? 0 : Math.max(-1.15, Math.min(1.15, yaw)); pitch = Math.max(-0.5, Math.min(0.5, -Math.atan2(X.y, Math.hypot(X.x, X.z)))); if (!yaw) yaw = 0.001; }
    if (this.watch || this.peer) { const k = 1 - Math.exp(-dt * 8); this.peer = this.watch || Math.abs(s.lookPitch) > 0.01; s.lookPitch += (pitch - s.lookPitch) * k; } s.lookYaw = yaw;
  }
  // plays an act (see ACTS in acts.js: yes no nod shake sit lie bow cheer laugh sad cry gasp look point sneak shiver dance angry love carry sleep growl ...) and, if sec is given, only that long
  play(act, sec) { this.act = act; const s = this.c?.st; if (s) { s.pt = 0; s.posing = null; } this.turnNo = (this.turnNo ?? 0) + 1; const n = this.turnNo; if (sec) return new Promise(r => setTimeout(() => { if (this.turnNo === n) this.act = ''; r(); }, sec * 1000)); }
  // one of its own small habits at once (see FIDGETS in acts.js: scratch stretch yawn pounce loop ...)
  do(habit) { if (this.c) this.c.st.do = habit; }
  // is the player nearly touching it?
  free() { this.box.removeFromParent(); this.c?.free?.(); this.c = null; }
}
