// A CREATURE THAT STANDS IN THE WORLD. Its body and poses come from the creature workshop of the first game
import * as THREE from 'three';
import { pose } from '../../game/creatures/src/creatures/species.js';
import { makeCreature, requestKit } from '../../game/creatures/src/creatures/kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), X = V(), Z = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V();
// a turn that has `up` above and looks `ahead`
export function basis(up, ahead, out = new THREE.Quaternion()) { Z.copy(ahead).addScaledVector(up, -ahead.dot(up)); if (Z.lengthSq() < 1e-8) { Z.set(up.y, up.z, up.x); Z.addScaledVector(up, -Z.dot(up)); } Z.normalize(); X.crossVectors(up, Z).normalize(); return out.setFromRotationMatrix(M.makeBasis(X, up, Z)); }
// up to 1.2 nothing changes. Above that everybody is still taller than who is smaller, but nobody gets much taller than 2: Umbrarch stands 1.9 high
export const sizes = { real: false }, tame = h => (h <= 1.2 ? h : 1.2 + 0.9 * (1 - Math.exp((1.2 - h) / 2.2)));
export class Being {
  constructor(name, size = 1) {
    this.name = name; this.span = size; this.box = new THREE.Group(); this.body = new THREE.Group(); this.box.add(this.body); this.shown = 1; this.move = 0; this.act = ''; this.squash = 1; this.offset = V(); this.lean = 0; this.tilt = 0; this.high = size; this.up = UP.clone(); this.ahead = V(0, 0, 1);
    this.blink = 1 + Math.random() * 3; this.seed = Math.random() * 100;
  }
  async load() {
    const key = this.name.toLowerCase(); for (;;) { const k = requestKit(key); if (k) { this.c = makeCreature(key, null, k); this.body.add(this.c.root); this.measure(k); return this; } await new Promise(r => setTimeout(r, 30)); }
  }
  // Everyone was made in its real size: Whimlet stands 1 high, Umbrarch 4.75. In the world big ones are smaller (see tame), unless the player wants real sizes
  // or this one is a giant (a boss). girth: how much room its body takes, without wings and tail
  measure(k = this.kit) { if (!k) return; this.kit = k; this.size = this.span * (sizes.real || this.giant ? 1 : tame(k.height) / k.height); this.high = k.height * this.size; this.wide = k.radius * this.size; this.girth = Math.min(1.05, Math.max(0.3, 0.42 * this.high ** 0.6)); }
  // puts it down at p. ahead does not have to lie flat
  set(p, up, ahead) { this.box.position.copy(p); this.up.copy(up); if (ahead) this.ahead.copy(ahead); basis(up, this.ahead, this.box.quaternion); }
  tick(dt) {
    if (!this.c) return; const s = this.c.st, m = Math.min(1, this.move); s.t += dt; s.moving = m; s.phase += dt * 10 * this.move; this.blink -= dt; if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 4; s.blink = this.blink < 0 ? 1 : 0;
    s.lookYaw = this.look ?? Math.sin(s.t * 0.43 + this.seed) * 0.22; s.happy *= Math.exp(-dt * 1.2); pose(s, this.act ?? '', dt, 9); this.box.visible = this.shown > 0.02; if (!this.box.visible) return;
    const k = this.size * this.shown, q = this.squash; this.body.scale.set(k / Math.sqrt(q), k * q, k / Math.sqrt(q)); this.body.position.copy(this.offset); this.body.rotation.set(this.tilt, 0, this.lean); this.c.animate();
  }
  // is the player nearly touching it?
  free() { this.box.removeFromParent(); this.c?.free?.(); this.c = null; }
}
