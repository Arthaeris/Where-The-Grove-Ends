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
  constructor(being, world) { this.b = being; being.move = 0; /* it may have been walking a moment ago */ this.world = world; this.home = { p: being.box.position.clone(), up: being.up.clone() }; this.goal = V(); this.along = 0; this.side = 0; this.air = 0; this.turn = 0; this.spin = 0; this.tilt = 0; this.lean = 0; this.squash = 1; this.kick = 0; this.shake = 0; this.down = false; this.st = ''; this.p = this.home.p.clone(); this.up = this.home.up.clone(); this.ahead = being.ahead.clone(); this.next = 0; this.hidden = 0; this.veil = 0; this.scale = 1; this.key = ''; this.act = ''; this.t = 0; this.was = { shown: being.shown }; }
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
export function findPlace(world, mid, from, to, long, side, judge) {
  const all = []; const near = world.drop(mid); let U, F0;
  // firm ground: it lies across what is up there, and goes on for a step to each side. Not the thin edge of a hole
  const foot = (g) => { let x = Math.max(0, 0.93 - (g.n?.dot(g.up) ?? 1)) * 5; if (world.field?.far) { flat(c.copy(F0), g.up); for (let j = 0; j < 4; j++) { d.copy(g.p).addScaledVector(c, 1.5); x += Math.max(0, Math.abs(world.field.far(d)) - 0.15) * 0.8; c.applyAxisAngle(g.up, Math.PI / 2); } } return x; };
  // in the middle between them, or, where an edge lies between them, on the side where one of them stands already
  const centres = [[near, 0]]; if (from.distanceTo(to) > 1) for (const [p, o] of [[to, from], [from, to]]) { const g = world.drop(p); centres.push([world.drop(V().copy(g.p).addScaledVector(flat(V().copy(o).sub(g.p), g.up), long * 0.12), g.up), 0.9]); }
  for (const [g0, extra] of centres) { U = g0.up.clone(); F0 = V().copy(to).sub(from); F0.addScaledVector(U, -F0.dot(U)); if (F0.lengthSq() < 0.01) F0.set(U.y, U.z, U.x).addScaledVector(U, -(U.y * U.x + U.z * U.y + U.x * U.z)); F0.normalize();
  for (const slide of [0, 1.3, 2.8]) for (const slip of slide ? [0, 1, 2, 3] : [0]) for (let i = 0; i < 12; i++) {
    const w = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 30, F = F0.clone().applyAxisAngle(U, w * rad), M0 = slide ? world.drop(V().copy(g0.p).addScaledVector(V().copy(F0).applyAxisAngle(U, slip * Math.PI / 2), slide)).p : g0.p; let bad = Math.abs(w) / 200 + slide * 0.22 + extra;
    const A = world.drop(V().copy(M0).addScaledVector(F, -long / 2), U), B = world.drop(V().copy(M0).addScaledVector(F, long / 2), U), ends = [];
    for (const [g, s] of [[A, -1], [B, 1]]) { const want = V().copy(M0).addScaledVector(F, (s * long) / 2), off = g.p.distanceTo(want), sink = V().copy(g.p).sub(want).dot(U); bad += Math.max(0, off - 0.35) * 1.6 + Math.max(0, 0.85 - g.up.dot(U)) * 6 + Math.abs(sink) * 0.25 + foot(g); ends.push(g); }
    bad += Math.abs(V().copy(A.p).sub(B.p).dot(U)) * 0.5;
    // where the eye will be: over ground that is not too high, and with nothing big in between
    const R = V().crossVectors(F, U), E = V().copy(M0).addScaledVector(F, -Math.cos(side) * 7.5).addScaledVector(R, Math.sin(side) * 7.5).addScaledVector(U, 3), ge = world.drop(E, U), high = V().copy(E).sub(ge.p).dot(ge.up); if (high < 1) bad += (1 - high) * 1.5;
    if (world.field?.clear) for (const [c, much] of [[M0, 5], [A.p, 6], [B.p, 6]]) { const t = V().copy(c).addScaledVector(U, 0.8), dir = V().copy(E).sub(t), l = dir.length(); try { const f = world.field.clear(t, dir.divideScalar(l), l, 0.25); bad += Math.max(0, 1 - f / l) * much; } catch { /* another kind of field */ } }
    for (const o of world.solids ?? []) { if (o.off || o.yields || !o.p) continue; for (const g of [A, B]) bad += Math.max(0, ((o.high ?? 2) > 2.2 ? 1.9 : 1.1) - o.p.distanceTo(g.p) + (o.r ?? 0.4)) * 1.2; a.copy(E).sub(M0); const k = clamp(b.copy(o.p).sub(M0).dot(a) / a.lengthSq()), dist = b.copy(M0).addScaledVector(a, k).distanceTo(o.p); bad += Math.max(0, ((o.high ?? 2) > 2.2 ? 2.1 : 1) + (o.r ?? 0.4) - dist) * 0.6; }
    all.push({ bad, me: A, foe: B, up: U, F, mid: M0.clone() });
  } }
  // the eye has the last word: of the best few, the one from where both can be seen well
  all.sort((x, y) => x.bad - y.bad); if (!judge) return all[0]; let best = null; const pick = []; for (const x of all) { if (pick.length > 8) break; if (!pick.some((y) => y.me.p.distanceTo(x.me.p) + y.foe.p.distanceTo(x.foe.p) < 1.6)) pick.push(x); } for (const x of pick) { x.all = x.bad * 0.8 + judge(x); if (!best || x.all < best.all) best = x; } return best;
}

// ---------- THE EYE. A shot is a function that gives {pos, quat, fov, look, up}. go() leads from where the eye is to a shot.
// Two may stand at odd angles to each other: on two sides of an edge, or one inside and one outside. So nothing is taken for granted here. Before a shot
// begins, seek() tries many sides and heights, and which way is up in the picture, and takes the one from where everybody can be seen, from the side and not from above.
// If the way there leads through the ground, it is a cut and no flight. If something gets in between later, it looks for a new side
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), aimAt = (o, p, l, up) => o.setFromRotationMatrix(M.lookAt(p, l, up)), T1 = V(), T2 = V(), T3 = V();
const flat = (v, up) => { v.addScaledVector(up, -v.dot(up)); return v.lengthSq() > 1e-4 ? v.normalize() : v.set(up.y, up.z, up.x).addScaledVector(up, -(up.y * up.x + up.z * up.y + up.x * up.z)).normalize(); };
const TURNS = [0, 0.22, -0.22, 0.45, -0.45, 0.7, -0.7, 1, -1, 1.35, -1.35, 1.7], HIGHS = [0, -0.14, 0.16, 0.34, 0.58, -0.3];
export class Camera {
  constructor(world, clock) { this.world = world; this.clock = clock; this.now = { pos: world.eye.position.clone(), quat: world.eye.quaternion.clone(), fov: world.eye.fov, up: V(0, 1, 0).applyQuaternion(world.eye.quaternion) }; this.fov0 = world.eye.fov; this.shot = null; this.from = null; this.k = 1; this.sec = 1; this.shake = 0; this.push = 0; this.t = 0; this.mid = V(); this.up = V(0, 1, 0); this.F = V(0, 0, 1); this.R = V(1, 0, 0); this.done = null; this.region = { x0: -0.84, x1: 0.84, y0: -0.22, y1: 0.72 }; this.next = 0; this.cuts = 0; }
  set(place) { this.mid.copy(place.mid); this.up.copy(place.up); this.F.copy(place.F); this.R.crossVectors(this.F, this.up).normalize(); }
  // spec: { who: () => balls, turn(t), high(t), fov, region: () => region, base: () => the way that counts as ahead, least, solo }
  make(spec) { const z = Camera.taste_; if (z) { const s = spec; spec = { ...s, fov: s.fov * z.fov, high: (t) => Math.max(0.03, s.high(t) * z.steep + z.high), turn: (t) => s.turn(t) * z.turn, region: () => { const r = s.region?.() ?? this.region, k = z.fill, x = (r.x0 + r.x1) / 2, y = (r.y0 + r.y1) / 2, w = (r.x1 - r.x0) / 2 * k, h = (r.y1 - r.y0) / 2 * k; const d = k > 1 ? (k - 1) * 0.45 : 0; /* the larger the two, the lower: nobody stands behind the bars on top */ return { x0: x - w, x1: x + w, y0: Math.max(-0.5, y - h - d), y1: Math.min(r.y1, y + h) - d }; } }; } const f = (t) => { const o = f.off, l = spec.who(); return this.frame(l, spec.turn(t) * o.side + o.turn, spec.high(t) + o.high, { fov: Math.min(74, spec.fov * o.wide), region: spec.region?.() ?? this.region, up: this.upOf(l, o.how), base: spec.base?.() ?? this.F, least: spec.least }); }; f.spec = spec; f.off = { turn: 0, high: 0, side: 1, how: 0, wide: 1 }; f.solo = spec.solo ?? null; return f; }
  // which way is up in the picture. 0: the middle of what is up for each of them, 1 and 2: as for the first or the second
  upOf(l, how = 0) { const u = V(); if (how && l[how - 1]?.up) return u.copy(l[how - 1].up); for (const o of l) if (o.up) u.add(o.up); return u.lengthSq() > 0.15 ? u.normalize() : u.copy(this.up); }
  // how much of the way from the eye to a point is behind rock: 0 all free, 1 all of it
  hidden(p, eye) { const g = this.world.field, l = T1.copy(eye).sub(p).length(); if (!g?.clear || l < 0.3) return 0; T1.divideScalar(l); const f = g.clear(p, T1, l, 0.1); if (f < l - 0.15) return clamp(1 - f / l, 0.5, 1); const s = this.world.heart; if (s) { T2.copy(s.p).sub(p); const k = clamp(T2.dot(T1), 0, l); if (T3.copy(p).addScaledVector(T1, k).distanceTo(s.p) < s.r) return 0.4; } return 0; }
  // head, body and both sides of each
  sight(l, eye) { let bad = 0; const P = V(), S = V(); for (const o of l) { if (o.free) continue; const u = o.up ?? this.up, h = o.rh ?? o.r; S.copy(eye).sub(o.p).cross(u); if (S.lengthSq() > 1e-4) S.normalize().multiplyScalar(o.r * 0.7); for (const [y, x, k] of [[0.6, 0, 0.35], [Math.max(-0.25 * h, 0.38 - h) / h, 0, 0.35], [0.1, 1, 0.2], [0.1, -1, 0.2]]) { P.copy(o.p).addScaledVector(u, h * y).addScaledVector(S, x); if (x && this.world.field?.far(P) < 0.14) continue; bad += this.hidden(P, eye) * k; } } return bad; }
  // what speaks against a picture, apart from what stands in between
  taste(w, l, others) {
    let bad = 0; for (const o of others ?? []) { const d = w.pos.distanceTo(o.p); bad += Math.max(0, o.r + 1 - d) * 3; a.copy(l[0].p).sub(w.pos); const n = a.length(); a.divideScalar(n); const k = b.copy(o.p).sub(w.pos).dot(a); if (k > 0 && k < n) bad += Math.max(0, 1 - b.addScaledVector(a, -k).length() / (o.r + l[0].r * 0.6)) * 4; } const look = T1.copy(w.look).sub(w.pos).normalize().clone(); for (const o of l) { if (!o.up || o.free) continue; const from = -look.dot(o.up); bad += Math.max(0, from - 0.42) * 3.4 + Math.max(0, -0.05 - from) * 4.5; T2.copy(o.up).addScaledVector(look, -o.up.dot(look)); T3.copy(w.up).addScaledVector(look, -w.up.dot(look)); if (T2.lengthSq() > 0.01 && T3.lengthSq() > 0.01) bad += Math.max(0, 0.75 - T2.normalize().dot(T3.normalize())) * 0.5; }
    // one must not stand before the other
    const two = l.filter((o) => !o.free); if (two.length > 1) { const A = T2.copy(two[0].p).sub(w.pos), B = T3.copy(two[1].p).sub(w.pos), la = A.length(), lb = B.length(), gap = Math.acos(clamp(A.dot(B) / (la * lb), -1, 1)), need = Math.atan(two[0].r / la) + Math.atan(two[1].r / lb); bad += Math.max(0, 1 - gap / (need * 0.95)) * 3; if (!w.free) { T2.applyQuaternion(q.copy(w.quat).invert()); T3.applyQuaternion(q); if (T2.x / -T2.z > T3.x / -T3.z) bad += 0.9; } }
    const g = this.world.field, f = g ? g.far(w.pos) : 9; bad += f < 0.45 ? 9 : Math.max(0, 1.1 - f) * 0.7; bad += w.far * 0.035;
    // trunks and lanterns
    for (const o of this.near ?? []) { const top = T2.copy(o.p).addScaledVector(o.up ?? this.up, Math.min(o.high ?? 2, 5) * 0.62), r = (o.high ?? 2) > 2.2 ? 1.25 + (o.r ?? 0.4) * 0.5 : 0.35 + (o.r ?? 0.4); if (top.distanceTo(w.pos) < r + 0.7) bad += 1.2; for (const x of two) { a.copy(x.p).sub(w.pos); const n = a.length(); a.divideScalar(n); const k = b.copy(top).sub(w.pos).dot(a); if (k < 0.3 || k > n - x.r - 0.2) continue; const d2 = b.addScaledVector(a, -k).length(); bad += Math.max(0, 1 - d2 / r) * (o.high > 2.2 ? 1.3 : 0.8); } }
    return bad;
  }
  // tries sides, heights and what is up, and keeps the best for this shot. Gives back how much speaks against it
  seek(shot) {
    const s = shot.spec; if (!s) return 0; const others = s.others?.(); const t = this.t, l = s.who(), region = s.region?.() ?? this.region, base = s.base?.() ?? this.F, turn = s.turn(t), high = s.high(t), list = [], was = shot.off, ups = l.filter((o) => o.up && !o.free), odd = ups.length > 1 && ups[0].up.dot(ups[1].up) < 0.8;
    this.near = (this.world.solids ?? []).filter((o) => !o.off && !o.yields && o.p && o.r && o.p.distanceToSquared(l[0].p) < 260);
    for (const wide of [1, 1.3, 1.65]) for (const how of odd ? [0, 1, 2] : [0]) { const up = this.upOf(l, how); for (const side of s.solo ? [1] : [1, -1]) for (const dt of TURNS) for (const dh of HIGHS) { const H = high + dh; if (H < 0.02 || H > 1.15) continue; const w = this.frame(l, turn * side + dt, H, { fov: Math.min(74, s.fov * wide), region, up, base, least: s.least }); list.push({ w, off: { turn: dt, high: dh, side, how, wide }, bad: Math.abs(dt) * (s.solo ? 0.85 : 0.42) + Math.abs(dh) * 0.8 + (side < 0 ? 0.3 : 0) + (how ? 0.15 : 0) + (wide - 1) * 1.5 + (shot.used && Math.abs(dt - was.turn) + Math.abs(dh - was.high) + (was.side !== side) + (was.how !== how) + (was.wide !== wide) > 0.01 ? 0.25 : 0) + this.taste(w, l, others) }); } }
    list.sort((x, y) => x.bad - y.bad); let best = null; for (const x of list) { if (best && x.bad >= best.all) break; x.all = x.bad + this.sight(l, x.w.pos) * 7; if (!best || x.all < best.all) best = x; } if (best) { shot.off = best.off; shot.used = true; } return best?.all ?? 0;
  }
  // is there rock on the way of the eye? It may pass near, but not through
  barred(A, B) { const g = this.world.field; if (!g) return false; for (let i = 1; i < 12; i++) if (g.far(this.way(A, B, i / 12, T3).pos) < 0.12) return true; return false; }
  // a point of the way: the middle of what is looked at glides, and the eye swings around it
  way(A, B, k, o) { const c0 = T1.copy(A.look).lerp(B.look, k).clone(), d0 = T2.copy(A.pos).sub(A.look), l0 = d0.length(), x = d0.clone().divideScalar(l0 || 1), d1 = T2.copy(B.pos).sub(B.look), l1 = d1.length(), y = d1.divideScalar(l1 || 1); q1.setFromUnitVectors(x, y); q2.identity().slerp(q1, k); x.applyQuaternion(q2); return { pos: o.copy(c0).addScaledVector(x, lerp(l0, l1, k)), look: c0 }; }
  go(shot, sec = 0.8, curve = glide) { this.done?.(); this.lead(shot, sec, curve); return new Promise((r) => { this.done = r; }); }
  lead(shot, sec, curve = glide) {
    this.solo = shot.solo ?? null; this.seek(shot); this.shot = shot; const n = this.now, w = shot(this.t), far = Math.max(2, n.pos.distanceTo(w.look)); this.from = { pos: n.pos.clone(), quat: n.quat.clone(), fov: n.fov, up: n.up.clone(), look: V(0, 0, -far).applyQuaternion(n.quat).add(n.pos) }; this.room?.(); this.room = this.world.clearing?.(w.pos, w.up, 2.6); this.k = 0; this.sec = Math.max(0.001, sec); this.curve = curve; this.next = 0.3; this.off_ = 0;
    // through the ground: a cut, that comes to rest softly. The same if it would have to turn over, or go more than halfway round
    const turned = n.up.dot(w.up) < 0.1 || T1.copy(n.pos).sub(this.from.look).angleTo(T2.copy(w.pos).sub(w.look)) > 1.9; this.cut = this.barred(this.from, w) || turned; if (this.cut) { this.cuts++; this.from = null; }
  }
  // looks at a list of balls {p, r} from a side: turn (0: straight from behind the leader, in rad to the right), high (in rad), so that all of them fit into the region of the picture
  frame(balls, turn, high, { region = this.region, fov = 46, least = 3.2, base = this.F, up = this.up, roll = 0 } = {}) {
    const E = this.world.eye, th = Math.tan((fov * rad) / 2), tw = th * E.aspect, mid = V(); for (const o of balls) mid.add(o.p); mid.divideScalar(balls.length); const dir = flat(V().copy(base), up).negate().applyAxisAngle(up, turn).multiplyScalar(Math.cos(high)).addScaledVector(up, Math.sin(high)), look = V(), pos = V(), quat = new THREE.Quaternion(), W = (region.x1 - region.x0) * tw, H = (region.y1 - region.y0) * th; let far = least, box = null;
    M.lookAt(dir, look.set(0, 0, 0), up); quat.setFromRotationMatrix(M); q.copy(quat).invert();
    const L = balls.map((o) => ({ v: V().copy(o.p).sub(mid).applyQuaternion(q), r: o.r, rh: o.rh ?? o.r }));
    for (let i = 0; i < 40; i++) { box = [9, -9, 9, -9]; let ok = true; for (const o of L) { const z = far - o.v.z; if (z < o.r + 0.6) { ok = false; break; } box[0] = Math.min(box[0], (o.v.x - o.r) / z); box[1] = Math.max(box[1], (o.v.x + o.r) / z); box[2] = Math.min(box[2], (o.v.y - o.rh) / z); box[3] = Math.max(box[3], (o.v.y + o.rh) / z); } if (ok && box[1] - box[0] <= W && box[3] - box[2] <= H) break; far *= 1.05; }
    // the middle of what one sees goes to the middle of the region: the eye turns a little
    const cx = Math.atan((box[0] + box[1]) / 2) - Math.atan(((region.x0 + region.x1) / 2) * tw), cy = Math.atan((box[2] + box[3]) / 2) - Math.atan(((region.y0 + region.y1) / 2) * th); quat.multiply(q.setFromAxisAngle(a.set(0, 1, 0), -cx)).multiply(q.setFromAxisAngle(a.set(1, 0, 0), cy)); if (roll) quat.multiply(q.setFromAxisAngle(a.set(0, 0, 1), roll));
    pos.copy(mid).addScaledVector(dir, far); return { pos, quat, fov, look: mid, up: up.clone(), far };
  }
  tick(dt, real) {
    if (!this.shot) return; this.t += real; const w = this.shot(this.t), n = this.now; this.k = Math.min(1, this.k + dt / this.sec);
    if (this.k < 1 && !this.cut) {
      const k = this.curve(this.k), f = this.from, m = this.way(f, w, k, n.pos); if ((this.world.field?.far(n.pos) ?? 9) < 0.1) this.cut = true; // what it looks at has moved, and now there is rock on the way
      n.up.copy(f.up).lerp(w.up, k).normalize(); // the eye keeps the middle in view: only how far it looks past it is blended
      aimAt(q1, f.pos, f.look, f.up).invert().multiply(f.quat); aimAt(q2, w.pos, w.look, w.up).invert().multiply(w.quat); q1.slerp(q2, k); aimAt(n.quat, n.pos, m.look, n.up).multiply(q1); n.fov = lerp(f.fov, w.fov, k);
    } else {
      n.pos.copy(w.pos); n.quat.copy(w.quat); n.fov = w.fov; n.up.copy(w.up); if (this.k < 1) { const left = (1 - this.k) ** 3; n.pos.addScaledVector(T1.copy(w.pos).sub(w.look), left * 0.09); } else { const g = this.done; this.done = null; g?.(); }
      // does something stand in between by now? Then another side, but not for a blink
      if (this.shot.spec && (this.next -= real) < 0) { this.next = 0.25; const l = this.shot.spec.who(), bad = this.sight(l, w.pos); this.off_ = bad > 0.3 ? this.off_ + 1 : 0; if (this.off_ > 1 && this.k >= 1) { const o = this.shot.off, was = Object.values(o).join(); this.lead(this.shot, 0.8); const p = this.shot.off; if (Object.values(p).join() === was) { this.k = 1; this.cut = true; this.next = 1.2; } } }
    }
    // never into the ground
    const far = this.world.field?.far(n.pos) ?? 9; if (far < 0.4) { this.world.field.normal(n.pos, T1); n.pos.addScaledVector(T1, 0.4 - far); }
    const e = this.world.eye; e.position.copy(n.pos); e.quaternion.copy(n.quat); e.up.copy(n.up); this.push *= Math.exp(-dt * 6); if (Math.abs(this.push) > 0.001) e.translateZ(-this.push);
    this.shake *= Math.exp(-dt * 7.5); if (this.shake > 0.004) { const s = this.shake; e.translateX(Math.sin(this.t * 83) * 0.16 * s); e.translateY(Math.sin(this.t * 97 + 1) * 0.16 * s); e.rotateZ(Math.sin(this.t * 71) * 0.022 * s); }
    if (e.fov !== n.fov) { e.fov = n.fov; e.updateProjectionMatrix(); } e.updateMatrixWorld();
  }
}
