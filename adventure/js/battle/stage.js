// WHERE A FIGHT STANDS: its own clock (it can run faster, or hold its breath), the two that fight, those who watch, and the eye.
// Up is wherever the ground says: nothing here knows about +y
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, glide = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - (1 - clamp(x)) ** 3, back = (x) => { x = clamp(x) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x * x; };
const a = V(), b = V(), c = V(), d = V(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), rad = Math.PI / 180;

export class Clock {
  constructor() { this.t = 0; this.rate = 1; this.jobs = []; this.stop = 0; this.slow = 1; this.slowFor = 0; }
  // sec seconds of the show. f gets how much of them is over, from 0 to 1
  during(sec, f) { return new Promise((done) => { this.jobs.push({ t: 0, sec: Math.max(0.0001, sec), f, done }); f?.(0, 0); }); }
  wait(sec) { return this.during(sec); }
  at(sec, f) { this.jobs.push({ t: 0, sec: Math.max(0.0001, sec), done: f }); }
  freeze(sec) { this.stop = Math.max(this.stop, sec); }
  slowly(rate, sec) { this.slow = rate; this.slowFor = sec; }
  // gives back how much time passes for the show
  tick(real) {
    let dt = Math.min(0.1, real) * this.rate; if (this.slowFor > 0) { this.slowFor -= real; dt *= this.slow; } if (this.stop > 0) { this.stop -= real * this.rate; dt *= 0.04; } this.t += dt;
    const L = this.jobs; this.jobs = []; const keep = []; for (const j of L) { j.t += dt; const k = Math.min(1, j.t / j.sec); j.f?.(k, dt); if (k < 1) keep.push(j); else j.done?.(); } this.jobs = keep.concat(this.jobs); return dt;
  }
  finish() { for (let i = 0; i < 50 && this.jobs.length; i++) { const L = this.jobs; this.jobs = []; for (const j of L) { j.f?.(1, 0); j.done?.(); } } }
}

// ---------- ONE OF THOSE IN THE FIGHT. home: where it stands. along: how far it is on the way to the other one (1: there), side: beside that way, air: above the ground
export class Actor {
  constructor(being, world) { this.b = being; this.world = world; this.home = { p: being.box.position.clone(), up: being.up.clone() }; this.goal = V(); this.along = 0; this.side = 0; this.air = 0; this.turn = 0; this.spin = 0; this.tilt = 0; this.lean = 0; this.squash = 1; this.kick = 0; this.shake = 0; this.down = false; this.st = ''; this.p = this.home.p.clone(); this.up = this.home.up.clone(); this.ahead = being.ahead.clone(); this.next = 0; this.hidden = 0; this.veil = 0; this.scale = 1; this.key = ''; this.act = ''; this.t = 0; this.was = { shown: being.shown }; }
  get h() { return this.b.high * this.scale; } get w() { return (this.b.wide ?? 0.6) * this.scale * 0.72; }
  stand(p, up, goal) { this.home.p.copy(p); this.home.up.copy(up); this.goal.copy(goal); this.key = ''; }
  chest(o = V(), k = 0.5) { return o.copy(this.p).addScaledVector(this.up, this.air + this.h * k); }
  feet(o = V()) { return o.copy(this.p); }
  mouth(o = V()) { return this.chest(o, 0.62).addScaledVector(this.ahead, this.w * 0.75); }
  // starts a pose anew, also if it is the same as before
  pose(name) { this.act = name; this.b.act = name; const s = this.b.c?.st; if (s) { s.pt = 0; s.posing = null; } }
  hit(power = 1) { this.pose('hit'); this.kick = 0.28 * power; this.shake = 0.35; this.squash = 1 - 0.22 * power; }
  tick(dt) {
    this.t += dt; this.kick *= Math.exp(-dt * 7); this.shake = Math.max(0, this.shake - dt); this.squash += (1 - this.squash) * (1 - Math.exp(-dt * 11)); const key = this.along.toFixed(4) + '|' + this.side.toFixed(4) + '|' + this.kick.toFixed(3);
    if (key !== this.key) {
      this.key = key; a.copy(this.goal).sub(this.home.p); const u = this.home.up; a.addScaledVector(u, -a.dot(u)); const far = a.length() || 1; a.divideScalar(far); b.crossVectors(a, u); // b: to its right
      c.copy(this.home.p).lerp(this.goal, this.along - this.kick / far).addScaledVector(b, this.side); if (Math.abs(this.along) + Math.abs(this.side) + this.kick < 0.002) { this.p.copy(this.home.p); this.up.copy(u); } else { const g = this.world.drop(c, u); this.p.copy(g.p); this.up.copy(g.up); }
      this.ahead.copy(a);
    }
    const B = this.b; d.copy(this.ahead).addScaledVector(this.up, -this.ahead.dot(this.up)).normalize(); if (this.turn || this.spin) d.applyAxisAngle(this.up, this.turn + this.spin); B.set(this.p, this.up, d);
    B.offset.set(this.shake > 0 ? Math.sin(this.t * 70) * 0.07 * this.shake / 0.35 : 0, this.air, 0); B.tilt = this.tilt; B.lean = this.lean; B.squash = this.squash; B.shown = Math.max(0, this.scale * (1 - this.hidden) * (1 - this.veil)); B.act = this.down ? 'down' : this.act; B.sleep = this.st === 'asleep' && !this.down && !this.act ? 1 : 0;
  }
  // back to how the world had it
  free() { const B = this.b; B.offset.set(0, 0, 0); B.tilt = B.lean = 0; B.squash = 1; B.act = ''; B.move = 0; B.sleep = 0; B.shown = this.hidden > 0.5 ? 0 : 1; }
}

// ---------- WHERE TO STAND: a line on the ground that is as flat and free as possible, near the way in which they met
export function findPlace(world, mid, from, to, long, side) {
  const g0 = world.drop(mid), U = g0.up.clone(), F0 = V().copy(to).sub(from); F0.addScaledVector(U, -F0.dot(U)); if (F0.lengthSq() < 0.01) F0.set(U.y, U.z, U.x).addScaledVector(U, -(U.y * U.x + U.z * U.y + U.x * U.z)); F0.normalize(); let best = null;
  for (const slide of [0, 1.3]) for (const slip of slide ? [0, 1, 2, 3] : [0]) for (let i = 0; i < 12; i++) {
    const w = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 30, F = F0.clone().applyAxisAngle(U, w * rad), M0 = slide ? world.drop(V().copy(g0.p).addScaledVector(V().copy(F0).applyAxisAngle(U, slip * Math.PI / 2), slide)).p : g0.p; let bad = Math.abs(w) / 200 + slide * 0.25;
    const A = world.drop(V().copy(M0).addScaledVector(F, -long / 2), U), B = world.drop(V().copy(M0).addScaledVector(F, long / 2), U), ends = [];
    for (const [g, s] of [[A, -1], [B, 1]]) { const want = V().copy(M0).addScaledVector(F, (s * long) / 2), off = g.p.distanceTo(want), sink = V().copy(g.p).sub(want).dot(U); bad += Math.max(0, off - 0.35) * 1.6 + Math.max(0, 0.85 - g.up.dot(U)) * 6 + Math.abs(sink) * 0.25; ends.push(g); }
    bad += Math.abs(V().copy(A.p).sub(B.p).dot(U)) * 0.5;
    // where the eye will be: over ground that is not too high, and with nothing big in between
    const R = V().crossVectors(F, U), E = V().copy(M0).addScaledVector(F, -Math.cos(side) * 7.5).addScaledVector(R, Math.sin(side) * 7.5).addScaledVector(U, 3), ge = world.drop(E, U), high = V().copy(E).sub(ge.p).dot(ge.up); if (high < 1) bad += (1 - high) * 1.5;
    if (world.field?.clear) for (const [c, much] of [[M0, 5], [A.p, 6], [B.p, 6]]) { const t = V().copy(c).addScaledVector(U, 0.8), dir = V().copy(E).sub(t), l = dir.length(); try { const f = world.field.clear(t, dir.divideScalar(l), l, 0.25); bad += Math.max(0, 1 - f / l) * much; } catch { /* another kind of field */ } }
    for (const o of world.solids ?? []) { if (o.off || !o.p) continue; for (const g of [A, B]) bad += Math.max(0, ((o.high ?? 2) > 2.2 ? 1.9 : 1.1) - o.p.distanceTo(g.p) + (o.r ?? 0.4)) * 1.2; a.copy(E).sub(M0); const k = clamp(b.copy(o.p).sub(M0).dot(a) / a.lengthSq()), dist = b.copy(M0).addScaledVector(a, k).distanceTo(o.p); bad += Math.max(0, ((o.high ?? 2) > 2.2 ? 2.1 : 1) + (o.r ?? 0.4) - dist) * 0.6; }
    if (!best || bad < best.bad) best = { bad, me: A, foe: B, up: U, F, mid: M0.clone() };
  }
  return best;
}

// ---------- THE EYE. A shot is a function that gives {pos, quat, fov}. go() leads from where the eye is to a shot, on an arc around the middle
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), aimAt = (out, p, o, up) => out.setFromRotationMatrix(M.lookAt(p, o, up));
export class Camera {
  constructor(world, clock) { this.world = world; this.clock = clock; this.now = { pos: world.eye.position.clone(), quat: world.eye.quaternion.clone(), fov: world.eye.fov }; this.fov0 = world.eye.fov; this.shot = null; this.from = null; this.k = 1; this.sec = 1; this.shake = 0; this.push = 0; this.t = 0; this.roll = 0; this.mid = V(); this.up = V(0, 1, 0); this.F = V(0, 0, 1); this.R = V(1, 0, 0); this.done = null; this.region = { x0: -0.84, x1: 0.84, y0: -0.22, y1: 0.72 }; }
  set(place) { this.mid.copy(place.mid); this.up.copy(place.up); this.F.copy(place.F); this.R.crossVectors(this.F, this.up).normalize(); }
  go(shot, sec = 0.8, curve = glide) { this.done?.(); this.solo = shot.solo ?? null; this.shot = shot; this.from = { pos: this.now.pos.clone(), quat: this.now.quat.clone(), fov: this.now.fov }; this.k = 0; this.sec = Math.max(0.001, sec); this.curve = curve; return new Promise((r) => { this.done = r; }); }
  // looks at a list of balls {p, r} from a side: turn (0: straight from behind the leader, in rad to the right), high (in rad), so that all of them fit into the region of the picture
  frame(balls, turn, high, { region = this.region, fov = 46, least = 3.2, base = this.F, up = this.up, roll = 0 } = {}) {
    const E = this.world.eye, th = Math.tan((fov * rad) / 2), tw = th * E.aspect, mid = V(); for (const o of balls) mid.add(o.p); mid.divideScalar(balls.length); const F = V().copy(base).addScaledVector(up, -base.dot(up)).normalize(), dir = F.negate().applyAxisAngle(up, turn).multiplyScalar(Math.cos(high)).addScaledVector(up, Math.sin(high)), look = V(), pos = V(), quat = new THREE.Quaternion(), W = (region.x1 - region.x0) * tw, H = (region.y1 - region.y0) * th; let far = least, box = null;
    M.lookAt(dir, look.set(0, 0, 0), up); quat.setFromRotationMatrix(M); q.copy(quat).invert();
    const L = balls.map((o) => ({ v: V().copy(o.p).sub(mid).applyQuaternion(q), r: o.r, rh: o.rh ?? o.r }));
    for (let i = 0; i < 40; i++) { box = [9, -9, 9, -9]; let ok = true; for (const o of L) { const z = far - o.v.z; if (z < o.r + 0.6) { ok = false; break; } box[0] = Math.min(box[0], (o.v.x - o.r) / z); box[1] = Math.max(box[1], (o.v.x + o.r) / z); box[2] = Math.min(box[2], (o.v.y - o.rh) / z); box[3] = Math.max(box[3], (o.v.y + o.rh) / z); } if (ok && box[1] - box[0] <= W && box[3] - box[2] <= H) break; far *= 1.05; }
    // the middle of what one sees goes to the middle of the region: the eye turns a little
    const cx = Math.atan((box[0] + box[1]) / 2) - Math.atan(((region.x0 + region.x1) / 2) * tw), cy = Math.atan((box[2] + box[3]) / 2) - Math.atan(((region.y0 + region.y1) / 2) * th); quat.multiply(q.setFromAxisAngle(a.set(0, 1, 0), -cx)).multiply(q.setFromAxisAngle(a.set(1, 0, 0), cy)); if (roll) quat.multiply(q.setFromAxisAngle(a.set(0, 0, 1), roll));
    pos.copy(mid).addScaledVector(dir, far); return { pos, quat, fov };
  }
  tick(dt, real) {
    if (!this.shot) return; this.t += real; const w = this.shot(this.t), n = this.now; this.k = Math.min(1, this.k + dt / this.sec);
    if (this.k < 1) {
      const k = this.curve(this.k), f = this.from, U = this.up, o = this.mid, polar = (p) => { a.copy(p).sub(o); const y = a.dot(U); a.addScaledVector(U, -y); return { y, r: a.length(), w: Math.atan2(a.dot(this.R), -a.dot(this.F)) }; }, A = polar(f.pos), B = polar(w.pos); let dw = B.w - A.w; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); const W = A.w + dw * k, r = lerp(A.r, B.r, k), y = lerp(A.y, B.y, k);
      n.pos.copy(o).addScaledVector(U, y).addScaledVector(this.F, -Math.cos(W) * r).addScaledVector(this.R, Math.sin(W) * r); // the eye keeps the middle in view: only how far it looks past it is blended
      aimAt(q1, f.pos, o, U).invert().multiply(f.quat); aimAt(q2, w.pos, o, U).invert().multiply(w.quat); q1.slerp(q2, k); aimAt(n.quat, n.pos, o, U).multiply(q1); n.fov = lerp(f.fov, w.fov, k);
    } else { n.pos.copy(w.pos); n.quat.copy(w.quat); n.fov = w.fov; const g = this.done; this.done = null; g?.(); }
    // never into the ground
    const g = this.world.drop(n.pos, this.up), high = a.copy(n.pos).sub(g.p).dot(g.up); if (high < 0.45) n.pos.addScaledVector(g.up, 0.45 - high);
    const e = this.world.eye; e.position.copy(n.pos); e.quaternion.copy(n.quat); e.up.copy(this.up); this.push *= Math.exp(-dt * 6); if (Math.abs(this.push) > 0.001) e.translateZ(-this.push);
    this.shake *= Math.exp(-dt * 7.5); if (this.shake > 0.004) { const s = this.shake; e.translateX(Math.sin(this.t * 83) * 0.16 * s); e.translateY(Math.sin(this.t * 97 + 1) * 0.16 * s); e.rotateZ(Math.sin(this.t * 71) * 0.022 * s); }
    if (e.fov !== n.fov) { e.fov = n.fov; e.updateProjectionMatrix(); } e.updateMatrixWorld();
  }
}
