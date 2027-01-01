// HOW ONE MOVES. The body is a ball that rolls over the ground field; down is wherever the world pulls. Everything it hits pushes it out again
import * as THREE from 'three';
import { V, clamp } from './world/field.js';
import { feel } from './feel.js';
const n = V(), u = V(), t = V(), w = V(), q = new THREE.Quaternion();
export const RUN = 6.2;
export class Mover {
  constructor(field, p, r = 0.42) { this.field = field; this.r = r; const d = field.drop(p); this.up = d.up.clone(); this.p = d.p.clone().addScaledVector(d.n, r); this.v = V(); this.ahead = V(1, 0, 0).addScaledVector(this.up, -this.up.x).normalize(); this.ground = true; this.air = 0; this.jumps = 0; this.want = V(); this.speed = 0; this.bumps = []; this.normal = this.up.clone(); }
  feet(out = V()) { return out.copy(this.p).addScaledVector(this.normal, -this.r); }
  // dir: where to, lying flat, as long as it is fast (0 to 1)
  step(dt, dir, { run = RUN, solids = [], weight = 1 } = {}) {
    const f = this.field, parts = Math.max(1, Math.ceil((this.v.length() * dt) / 0.2)); f.up(this.p, u);
    // everything it carries along turns with what is up
    q.setFromUnitVectors(this.up, u); this.ahead.applyQuaternion(q); this.v.applyQuaternion(q); this.up.copy(u); this.ahead.addScaledVector(u, -this.ahead.dot(u)).normalize();
    const high = this.v.dot(u); t.copy(this.v).addScaledVector(u, -high); w.copy(dir).addScaledVector(u, -dir.dot(u)); const push = Math.min(1, dir.length()); if (w.lengthSq() > 1e-6) w.normalize().multiplyScalar(run * push); (this.want ??= V()).copy(w);
    const grip = this.ground ? (push > 0.02 ? 13 : 11) : push > 0.02 ? feel.air : 0.8 + (feel.air - 4.5) * 0.25; t.lerp(w, 1 - Math.exp(-dt * grip)); let h = high;
    if (this.ground && h < 0.5) h = Math.max(h, -2) - 9 * dt; else if (this.beat > 0 && this.held) { this.beat -= dt; h += (feel.flutter - h) * (1 - Math.exp(-dt * 14)); } else { this.beat = 0; h -= weight * (this.glide && h < -2.2 ? 0 : (h > 0 ? (this.held || this.sprung > 0 ? feel.up : feel.cut) : feel.down) * (Math.abs(h) < feel.apexV && this.held ? feel.apex : 1)) * dt; } if (this.glide && h < -2.6) h += (-2.6 - h) * (1 - Math.exp(-dt * 8)); h = Math.max(h, -feel.max);
    this.v.copy(t).addScaledVector(u, h); this.speed = t.length(); if (push > 0.05 && this.speed > 0.3) { w.normalize(); const a = this.ahead, k = 1 - Math.exp(-dt * (this.ground ? 13 : 6)); a.addScaledVector(w, a.dot(w) < -0.92 ? 0.25 : 0).lerp(w, k).addScaledVector(u, -a.dot(u)).normalize(); }
    // standing: feet hold on every slope one can walk on
    if (this.ground && push < 0.02 && this.speed < 0.5 && high < 0.6 && this.normal.dot(u) > 0.6 && !this.slippery) { f.normal(this.p, n); const gap = f.far(this.p) - this.r; if (Math.abs(gap) < 0.06 && n.dot(u) > 0.6 || this.stood) { this.v.set(0, 0, 0); this.speed = 0; this.want.set(0, 0, 0); this.bumps.length = 0; this.stuck = 0; if (Math.abs(gap) < 0.06) this.normal.lerp(n, 1 - Math.exp(-dt * 9)).normalize(); else { this.stood = this.solidUnder(solids); if (!this.stood) this.ground = false; } this.landed = 0; this.air = 0; if (this.ground) return; } }
    const was = this.ground, p0 = V().copy(this.p); this.sideFor = Math.max(0, (this.sideFor ?? 0) - dt); let on = false; this.bumps.length = 0; for (let i = 0; i < parts; i++) { this.p.addScaledVector(this.v, dt / parts); on = this.out(solids) || on; } const flung = this.flung; if (flung) { on = false; this.flung = false; }
    // what is tall needs room above: it does not walk in where its head would be in the rock
    if (this.tall > 1.5 && !this.fits()) { for (let i = 0; i < 3 && !this.fits(); i++) { t.copy(this.jam).addScaledVector(u, -this.jam.dot(u)); if (t.length() < 0.3) break; this.p.addScaledVector(t.normalize(), 0.12); } if (!this.fits()) { const now = V().copy(this.p); this.p.copy(p0); if (this.fits()) { const s = this.v.dot(u); this.v.set(0, 0, 0).addScaledVector(u, Math.min(0, s)); } else this.p.copy(now); } }
    // stays on the ground when it falls away gently
    if (!on && was && h <= 0.01 && !flung) { const d = f.far(this.p) - this.r; f.normal(this.p, n); if (d < 0.34 && n.dot(u) > 0.55) { this.p.addScaledVector(n, -d); this.normal.lerp(n, 0.5).normalize(); on = true; } }
    // nearly made it: whoever reaches the edge with the feet just below it is up. Below that it is a clear no
    this.wall = Math.max(0, (this.wall ?? 0) - dt); this.hupped = false; if (!on && !flung && this.wall > 0 && push > 0.3 && !(this.hop > 0) && this.v.dot(u) < 3.2) { w.copy(dir).addScaledVector(u, -dir.dot(u)).normalize(); const q = V().copy(this.p).addScaledVector(w, this.r + 0.3).addScaledVector(u, 0.72); if (f.far(q) > 0.12) { const g = f.below(q, u, 1.5), up = g ? 0.72 + this.r - g.far : -1; if (up > 0.03 && up < 0.7 && f.normal(g.p, n).dot(u) > 0.88) { const h = up + 0.16; this.v.copy(w).multiplyScalar(3.6).addScaledVector(u, Math.sqrt(2 * feel.cut * h)); this.hop = 0.35; this.hupped = true; this.sprung = 0; } } } this.hop = Math.max(0, (this.hop ?? 0) - dt);
    if (on) { this.landed = !was && this.air > 0.12 ? -high : 0; this.air = 0; this.jumps = 0; this.glide = false; this.sprung = 0; } else { this.air += dt; this.landed = 0; this.normal.lerp(u, 1 - Math.exp(-dt * 9)).normalize(); } this.ground = on; this.stood = on && this.solidUnder(solids);
    // pushing without getting anywhere: after a while the other way round
    const slow = p0.distanceTo(this.p) < 1.2 * dt && this.want.lengthSq() > 4; this.stuck = slow ? (this.stuck ?? 0) + dt : Math.max(0, (this.stuck ?? 0) - dt * 0.5); if (this.stuck > 0.4) { this.side = -(this.side ?? 1); this.sideFor = 1.2; this.stuck = 0; }
  }
  // takes on another body: feet stay where they are
  grow(r, tall) { this.p.addScaledVector(this.normal, r - this.r); this.r = r; this.tall = tall; }
  // is there room for one so tall? jam: which way the rock pushes
  fits(tall = this.tall) { if (!(tall > 1.5)) return true; const k = Math.min(0.95, 0.2 * tall), x = V(); for (const h of [tall - k, tall * 0.6]) { x.copy(this.p).addScaledVector(this.up, h - this.r); if (this.field.far(x) < k) { this.jam ??= V(); this.field.normal(x, this.jam); return false; } } return true; }
  // is there still something under the feet, when they stand on a thing and not on the ground
  solidUnder(l) { for (const o of l) { if (o.off || o.top === false) continue; t.copy(this.p).sub(o.p); const a = t.dot(o.up); if (Math.abs(a - (o.high ?? 2) - this.r) < 0.08 && t.addScaledVector(o.up, -a).length() < o.r + 0.12) return true; } return false; }
  // out of the rock and out of what stands around
  out(solids) {
    const f = this.field; let on = false; for (let i = 0; i < 3; i++) { const d = f.far(this.p) - this.r; if (d >= 0) break; f.normal(this.p, n); this.p.addScaledVector(n, -d); const s = this.v.dot(n); if (n.dot(this.up) > 0.62) { on = true; this.normal.lerp(n, 0.35).normalize(); } const wall = n.dot(this.up) < 0.5; if (n.dot(this.up) < 0.35) this.wall = 0.12; if (s < 0) this.v.addScaledVector(n, -s); if (wall) this.slip(V().copy(n).addScaledVector(this.up, -n.dot(this.up)).normalize(), this.up); }
    for (const o of solids) { if (o.off) continue; t.copy(this.p).sub(o.p); if (t.lengthSq() > (o.r + this.r + (o.high ?? 1)) ** 2) continue; const a = t.dot(o.up), top = o.high ?? 2; if (a < -0.8 || a > top + this.r) continue; const flat = V().copy(t).addScaledVector(o.up, -a), l = flat.length(), gap = o.r + this.r - l; if (gap <= 0) continue;
      if (a > top - 0.15 && l < o.r + 0.1) { if (o.top !== false && this.v.dot(o.up) <= 0.01) { this.p.addScaledVector(o.up, top + this.r - a); const s = this.v.dot(o.up); if (s < 0) this.v.addScaledVector(o.up, -s); on = true; this.normal.copy(o.up); this.bumps.push(o); o.stood?.(this); } continue; }
      if (l < 1e-4) flat.copy(this.ahead).negate(); else flat.multiplyScalar(1 / l); this.p.addScaledVector(flat, gap); const s = this.v.dot(flat); if (s < 0) this.v.addScaledVector(flat, -s); this.bumps.push(o); o.hit?.(this, flat);
      // straight into something: slips round it instead of standing still
      if (!o.hit) this.slip(flat, o.up); }
    return on;
  }
  // one side is chosen and kept for a moment, so that two stones next to each other are no trap
  slip(flat, up) {
    const go = this.want?.length() ?? 0; if (go < 1 || this.want.dot(flat) > (this.sideFor > 0 && this.stuck > 0.05 ? 0.6 : -0.35) * go) return; const side = V().crossVectors(up, flat); if (!(this.sideFor > 0)) this.side = side.dot(this.want) < 0 ? -1 : 1; this.sideFor = 0.5;
    const have = this.v.dot(side) * this.side; if (have < go * 0.62) this.v.addScaledVector(side, this.side * (go * 0.62 - have) * 0.6);
  }
  // thrown up by something. One great jump is still left
  spring(v) { this.v.addScaledVector(this.up, v - this.v.dot(this.up)); this.ground = false; this.air = 0.2; this.jumps = 1; this.sprung = 1; this.flung = true; this.glide = false; this.beat = 0; }
  // second: the one in the air
  jump(second = false) {
    const h = this.v.dot(this.up), ahead = second ? feel.dash : feel.boost; this.v.addScaledVector(this.up, (second ? feel.v2 : feel.v) - h); this.beat = second ? feel.flutterS : 0;
    if (ahead && this.want.lengthSq() > 1) this.v.addScaledVector(t.copy(this.want).normalize(), ahead); this.ground = false; this.air = 0.13; this.jumps++;
  }
}
