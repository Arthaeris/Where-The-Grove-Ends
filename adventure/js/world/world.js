// THE WORLD: puts field, ground, sky, plants, creatures, runner and eye together, and moves them all
import { feel } from '../feel.js';
import * as THREE from 'three';
import { Field, mesh, V, clamp, step, mix } from './field.js';
import { groundMaterial } from './ground.js';
import { draw, LOOK } from './picture.js';
import { Mover, RUN } from '../player.js';
import { Eye } from '../camera.js';
import { Being, basis } from '../being.js';
import { Flora, KINDS } from '../art/flora.js';
import { Sky } from '../art/sky.js';
import { Fx } from '../art/fx.js';
import { Water } from '../art/water.js';
const A = V(), B = V(), C = V(), D = V(), ZERO = V(), SEE = new THREE.Frustum(), SM = new THREE.Matrix4(), BALL = new THREE.Sphere();
// a large ground in pieces that share their points: what is out of sight, or out of reach of the shadows, is not drawn
function pieces(g, paint, reach) {
  const m = new THREE.Group(), P = g.attributes.position.array, I = g.index.array, s = reach * 0.62, cells = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, k = [0, 1, 2].map(i => Math.floor(P[a + i] / s + 0.5)).join(); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(I[t], I[t + 1], I[t + 2]); }
  for (const c of cells.values()) { const h = new THREE.BufferGeometry(), b = new THREE.Box3(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(new THREE.BufferAttribute(new Uint32Array(c), 1)); for (const i of c) b.expandByPoint(A.fromArray(P, i * 3)); h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); m.add(new THREE.Mesh(h, paint)); } return m;
}
export class World {
  constructor(realm, { input, hud, sound }) {
    this.realm = realm; this.I = input; this.hud = hud; this.sound = sound; this.scene = new THREE.Scene(); this.field = new Field(realm.BODIES); this.t = 0; this.beings = []; this.solids = []; this.things = []; this.waters = []; this.trail = []; this.busy = 0; this.pals = []; this.run = RUN; this.inside = 0; this.sunk = 0;
    this.ground = groundMaterial(realm.colors); this.grounds = [this.ground]; this.meshes = realm.BODIES.map(b => { const look = b.look?.(), paint = look?.ground ?? this.ground, g = mesh(b); look?.dress?.(g); if (look) this.grounds.push(paint); const m = g.index.count > 6e4 ? pieces(g, paint, Math.min(b.reach, 30)) : new THREE.Mesh(g, paint); if (look?.skin) { const [k, stuff] = look.skin(); m.skin = new THREE.Group(); for (const x of [k].flat()) m.skin.add(...pieces(x, stuff, Math.min(b.reach, 30)).children); for (const x of m.skin.children) { x.receiveShadow = x.castShadow = true; } m.skin.position.copy(b.at); this.scene.add(m.skin); } m.position.copy(b.at); for (const x of m.children.length ? m.children : [m]) { x.receiveShadow = true; x.castShadow = b.shade !== false; } this.scene.add(m); if (b.reach > 15) { const r = mesh({ ...b, cell: b.reach > 40 ? 1.5 : 0.95 }); look?.dress?.(r); m.rough = new THREE.Mesh(r, paint); m.rough.position.copy(b.at); this.scene.add(m.rough); m.wide = b.reach; m.ball = b.ball; } return m; });
    this.sky = new Sky(this.scene, realm.sky ?? 'day'); this.flora = new Flora(this.scene); this.fx = new Fx(this.scene);
    const sun = this.sun = new THREE.DirectionalLight('#fff1da', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3; const c = sun.shadow.camera; c.left = c.bottom = -13; c.right = c.top = 13; c.near = 1; c.far = 60; this.hemi = new THREE.HemisphereLight('#d3e9ff', '#a08fc0', 1.45); this.scene.add(sun, sun.target, this.hemi); this.flora.sun = sun; this.scene.fog = new THREE.Fog('#a9dcf6', 34, 150);
    this.cam = new Eye(this.field); this.eye = this.cam.eye; this.fogA = new THREE.Color('#a9dcf6'); this.fogB = new THREE.Color('#3a2f86');
  }
  drop(p) { return this.field.drop(p); }
  // a creature with a body in the world
  async addBeing(name, p, up, ahead, size = 1) { const b = new Being(name, size); await b.load(); b.set(p, up, ahead ?? V(up.y, up.z, up.x)); this.scene.add(b.box); this.beings.push(b); this.soles(b); return b; }
  removeBeing(b) { this.beings = this.beings.filter(x => x !== b); b.free(); }
  // a being that waits out of sight, and one that steps in at once
  bench(b) { const i = this.beings.indexOf(b); if (i >= 0) this.beings.splice(i, 1); b.box.removeFromParent(); }
  stepIn(b) { const old = this.me, m = this.m; if (!this.beings.includes(b)) this.beings.push(b); this.scene.add(b.box); if (!b.level) this.soles(b); old.flies = undefined; b.box.position.copy(old.box.position); b.box.quaternion.copy(old.box.quaternion); b.up.copy(old.up); b.ahead.copy(old.ahead); b.tilt = old.tilt; b.move = old.move; b.shown = 1; b.held = false; b.act = ''; b.squash = 1.35; b.box.visible = true; this.me = b; this.bench(old); return old; }
  // trunks so thick that the eye goes round them
  wall(p, up, r, high) { this.cam.walls.push({ p: p.clone(), up: up.clone(), r, high }); }
  // how well something with a foot of radius r would stand at p: the widest gap between its edge and the ground
  gap(p, up, r) { const x = V(up.y, up.z, up.x), z = V(), q = V(); x.addScaledVector(up, -x.dot(up)).normalize(); z.crossVectors(up, x); let most = 0; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; q.copy(p).addScaledVector(x, Math.cos(a) * r).addScaledVector(z, Math.sin(a) * r); most = Math.max(most, Math.abs(this.field.far(q))); } return most; }
  // the best place to stand near p
  settle(p, r, far = 1.8) { const d = this.field.drop(p), x = V(d.up.y, d.up.z, d.up.x), z = V(); x.addScaledVector(d.up, -x.dot(d.up)).normalize(); z.crossVectors(d.up, x); let best = d, bad = this.gap(d.p, d.up, r); for (let i = 1; i < 40 && bad > 0.12; i++) { const s = far * Math.sqrt(i / 40), a = i * 2.4, g = this.field.drop(V().copy(d.p).addScaledVector(x, Math.cos(a) * s).addScaledVector(z, Math.sin(a) * s).addScaledVector(d.up, 0.3)), b = this.gap(g.p, g.up, r) + s * 0.06; if (b < bad && g.n.dot(g.up) > 0.85) { bad = b; best = g; } } return best; }
  plant(kind, p, up, o = {}) { const foot = KINDS[kind]?.radius ?? 0; if (foot > 0.15 && kind !== 'ancient' && kind !== 'elder' && this.gap(p, up, Math.max(0.35, foot * (o.size ?? 1))) > 0.6) return; /* nothing hangs over an edge */ const feet = { arch: 1.45, rootarch: 1.6 }[kind]; if (feet) o = { size: 1, turn: 0, ...o }; this.flora.add(kind, p, up, o); if (feet) for (const s of [-1, 1]) { A.set(s * feet * o.size, 0, 0).applyAxisAngle(B.set(0, 1, 0), o.turn).applyQuaternion(Q1.setFromUnitVectors(B, up)).add(p); this.solids.push({ p: A.clone(), up: up.clone(), r: 0.42 * o.size, high: 2.2 * o.size, top: false }); } const k = KINDS[kind]; if (k?.radius > 0) this.solids.push({ p: p.clone(), up: up.clone(), r: k.radius * (o.size ?? 1), high: (k.top ?? k.high ?? 2) * (o.size ?? 1), top: k.stand ?? k.high < 2.2 }); }
  solid(o) { this.solids.push(o); return o; }
  thing(o) { this.things.push(o); if (o.mesh) this.scene.add(o.mesh); return o; }
  drops(o) { this.things = this.things.filter(x => x !== o); if (o.mesh) o.mesh.removeFromParent(); o.free?.(); }
  water(o) { // level: the water lies like a mirror and ends where the ground comes out of it
    if (o.level) o = { ...o, uneven: 0, lift: 0, fine: 2, depth: q => this.field.far(q) * 1.9 }; const w = new Water(this.scene, o); this.waters.push({ ...o, w }); return w; }
  async start(name, spot, ahead) { this.m = new Mover(this.field, spot); if (ahead) this.m.ahead.copy(ahead).addScaledVector(this.m.up, -ahead.dot(this.m.up)).normalize(); this.me = await this.addBeing(name, this.m.feet(), this.m.up, this.m.ahead, 1); this.cam.look(this.m.ahead, this.m.up); }
  // the ground under a foot of a creature, measured from where it stands. On a rock or a roof: flat, as the field knows nothing of those
  soles(b) { const P = V(); return b.level = (x, z) => { P.set(x * b.size, 0, z * b.size).applyQuaternion(b.box.quaternion).add(b.box.position); if (b.base === undefined || (b.beat = ((b.beat ?? 0) + 1) % 5) === 0) b.base = Math.abs(this.field.far(b.box.position)); return b.base > 0.14 ? 0 : -this.field.far(P) / b.size; }; }
  // to another place at once
  put(p, ahead) { const d = this.field.drop(p), m = this.m; m.p.copy(d.p).addScaledVector(d.n, m.r); m.up.copy(d.up); m.normal.copy(d.n); m.v.set(0, 0, 0); m.ahead.copy(ahead ?? m.ahead).addScaledVector(d.up, -(ahead ?? m.ahead).dot(d.up)).normalize(); m.ground = true; this.trail.length = 0; this.cam.look(m.ahead, d.up); }
  clearing(p, up, r) { return this.flora.clearing(p, r); }
  hush(on) { this.busy = Math.max(0, this.busy + (on ? 1 : -1)); this.I.show(!this.busy); this.hud.show(!this.busy); }
  shake(x) { this.cam.shake = Math.max(this.cam.shake, x); }
  takeEye(f) { this.eyeBy = f; } giveEye() { if (!this.eyeBy) return; this.eyeBy = null; this.cam.fresh = true; this.glide = { fresh: true, t: 0, p: this.eye.position.clone(), q: this.eye.quaternion.clone(), fov: this.eye.fov }; }
  wait(s) { return new Promise(r => { this.thing({ left: s, update: (o, dt) => { o.left -= dt; if (o.left <= 0) { this.drops(o); r(); } } }); }); }
  over(s, f, soft = x => x * x * (3 - 2 * x)) { return new Promise(r => { this.thing({ k: 0, update: (o, dt) => { o.k = Math.min(1, o.k + dt / s); f(soft(o.k), dt); if (o.k >= 1) { this.drops(o); r(); } } }); }); }
  // a flight through the sky. via: the highest point of the arc
  async fly(to, { via, time = 2.6, face, sound = 'spin' } = {}) {
    const m = this.m, a = m.p.clone(), d = this.field.drop(to), b = d.p.clone().addScaledVector(d.n, m.r), u0 = m.up.clone(), u1 = d.up.clone(), v = via ?? a.clone().add(b).multiplyScalar(0.5).addScaledVector(u0.clone().add(u1).normalize(), a.distanceTo(b) * 0.5), at = k => A.copy(a).multiplyScalar((1 - k) ** 2).addScaledVector(v, 2 * k * (1 - k)).addScaledVector(b, k * k).clone(); this.flying = true; this.I.on = false; this.sound?.play(sound); this.sound?.play('whoosh'); const stop = this.fx.trail?.(this.me.box, { color: '#ffe48a' });
    let last = a.clone(); await this.over(time, (k, dt) => { const p = at(k), go = B.copy(p).sub(last); m.p.copy(p); if (go.lengthSq() > 1e-8) { m.v.copy(go).multiplyScalar(1 / Math.max(dt, 1e-3)).clampLength(0, 18); C.copy(go).normalize(); m.up.copy(u0).lerp(u1, step(0.25, 0.85, k)); if (m.up.lengthSq() < 0.02) m.up.crossVectors(C, D.set(0.3, 0.5, 0.8)); m.up.normalize(); C.addScaledVector(m.up, -C.dot(m.up)); if (C.lengthSq() > 0.01) m.ahead.lerp(C.normalize(), 0.25).normalize(); } m.normal.copy(m.up); last = p.clone(); this.me.lean = k < 0.85 ? k * Math.PI * 6 : 0; }, x => 0.45 * x + 0.55 * x * x * (3 - 2 * x));
    stop?.(); this.me.lean = 0; m.up.copy(u1); m.v.set(0, 0, 0); if (face) m.ahead.copy(face).addScaledVector(u1, -face.dot(u1)).normalize(); this.flying = false; if (!this.busy) this.I.on = true; this.land(1); this.trail.length = 0;
  }
  land(k) { const m = this.m, p = m.feet(); this.fx.ring?.(p, m.up, { color: '#fff6da', size: 0.8 + k }); this.fx.burst?.('dust', p, m.up, { n: 6 + Math.round(k * 8) }); this.sound?.play('land', { gain: 0.4 + 0.5 * k }); this.me.squash = 1 - 0.34 * Math.min(1.35, k); if (k > 0.8) this.shake(0.35); }
  // ---------- one moment
  update(dt) {
    this.t += dt; const I = this.I, m = this.m, me = this.me; I.read(dt); this.near = this.near ?? []; if (((this.tick = (this.tick ?? 0) + 1) % 12) === 1 || !this.nearAt || this.nearAt.distanceToSquared(m.p) > 6) { this.near = this.solids.filter(o => !o.off && o.p.distanceToSquared(m.p) < (o.r + 7) ** 2); (this.nearAt ??= m.p.clone()).copy(m.p); }
    if (!this.flying && !this.held) {
      const push = this.busy ? 0 : Math.min(1, I.move.length()); if (push > 0.01) { this.cam.aim(I.move.x, I.move.y, A); A.addScaledVector(m.up, -A.dot(m.up)); A.setLength(push < 0.3 ? push * 0.8 : 0.24 + push * 0.76); } else A.set(0, 0, 0); m.held = I.held;
      if (I.jump && !this.busy) { this.late = 0.13; I.jump = false; } if (this.late > 0) { this.late -= dt; if (m.ground || m.air < 0.1) { m.jump(); this.late = 0; this.sound?.play('jump'); me.squash = feel.stretch; this.fx.burst?.('dust', m.feet(), m.up, { n: 5 }); } else if (m.jumps < 2 && m.air > 0.16) { m.jump(true); m.jumps = 2; this.late = 0; this.whirl = 0.42; this.sound?.play('spin'); me.squash = 1.22; this.fx.ring?.(m.feet(), m.up, { color: '#dff6ff', size: 0.7 }); this.fx.burst?.('sparkle', m.p, m.up, { n: 8 }); } } m.glide = I.held && m.jumps > 1 && !!this.canGlide?.(); this.routes?.update(dt);
      if (m.tall !== me.high) m.grow(me.girth ?? 0.42, me.high); m.step(dt, A, { run: this.run * (this.wet ? 0.7 : 1), solids: this.near }); if (m.hupped) { this.sound?.play('blip', { rate: 1.25, gain: 0.35 }); me.squash = 1.16; this.fx.burst?.('dust', m.feet(), m.up, { n: 4 }); } if (m.landed > 2.5) this.land(clamp(m.landed / (feel.max * 0.62)) * feel.hit);
    }
    // the body: leans into turns, stretches in the air
    const p = m.feet(B); basis(m.ground ? m.normal : m.up, m.ahead, Q1); if (!this.meSet) { me.box.quaternion.copy(Q1); this.meSet = true; } me.box.quaternion.slerp(Q1, 1 - Math.exp(-dt * 15)); if (!this.held) me.box.position.copy(p); me.up.copy(m.up); me.ahead.copy(m.ahead); me.flies = !this.held && !m.ground; me.move = m.ground ? Math.min(1.7, m.speed / 3.7 / Math.sqrt(Math.max(0.7, me.high))) : 0.35; this.whirl = Math.max(0, (this.whirl ?? 0) - dt); if (this.whirl > 0) me.body.rotation.y = -(1 - this.whirl / 0.42) * Math.PI * 2; else me.body.rotation.y = 0;
    const air = m.v.dot(m.up), sq = m.ground ? 1 : clamp(1 + air * 0.018, 0.86, 1.18); me.squash += (sq - me.squash) * (1 - Math.exp(-dt * 11)); if (!this.flying) me.tilt += ((m.ground ? m.speed * 0.004 : clamp(-air * 0.014, -0.14, 0.16)) - me.tilt) * (1 - Math.exp(-dt * 9));
    // steps
    if (m.ground && m.speed > 1.5) { this.stride = (this.stride ?? 0) + m.speed * dt; if (this.stride > 1.25) { this.stride = 0; const k = this.realm.under?.(m.p, m.up) ?? 'grass'; this.sound?.play('step', { rate: 0.94 + Math.random() * 0.12, gain: 0.35, on: k }); if (m.speed > 4.4) this.fx.burst?.('dust', p, m.up, { n: 2, size: 0.6, color: k === 'snow' ? '#ffffff' : k === 'crystal' ? '#b9a8ff' : '#e8dcc0' }); } }
    const all = this.all ??= []; all.length = 0; for (const o of this.things) all.push(o); for (const o of all) o.update?.(o, dt);
    // Whoever is out of sight moves too, but one works out the pose only every fourth picture (every second one for those far away)
    const free = !this.eyeBy && !this.inFight && !this.glide; if (free) SEE.setFromProjectionMatrix(SM.multiplyMatrices(this.eye.projectionMatrix, this.eye.matrixWorldInverse)); let no = this.tick;
    for (const b of this.beings) { no++; if (b.squash !== 1 && b !== me) b.squash += (1 - b.squash) * (1 - Math.exp(-dt * 9)); const far = b.box.position.distanceToSquared(this.eyeBy && this.focus ? this.focus : m.p); b.far = far > 520; if (far < 1600 || b.always) { let every = 1; if (free && b !== me && !b.always && far > 9) { BALL.center.copy(b.box.position); BALL.radius = Math.max(b.high, b.wide ?? 1) * 1.4 + 3; every = !SEE.intersectsSphere(BALL) ? 4 : b.far ? 2 : 1; } b.owed = Math.min(0.1, (b.owed ?? 0) + dt); const due = no % every === 0; b.idle = every === 4 && !due; if (due) { b.tick(b.owed); b.owed = 0; } } else { b.box.visible = false; b.idle = true; } }
    if (this.eyeBy) { this.eyeBy(dt, this.eye); this.eye.updateMatrixWorld(); } else { this.cam.body = me.high; this.cam.step(dt, m, this.busy ? null : I); if (this.glide?.fresh) { const g = this.glide, e = this.eye.position; g.fresh = false; for (let i = 1; i < 10; i++) if (this.field.far(A.copy(g.p).lerp(e, i / 10)) < 0.15) { this.glide = null; break; } } /* back through the rock: a cut */ if (this.glide) { const g = this.glide; g.t += dt / 0.8; const k = step(0, 1, g.t); this.eye.position.lerpVectors(g.p, this.eye.position.clone(), k); this.eye.quaternion.slerpQuaternions(g.q, this.eye.quaternion.clone(), k); this.eye.updateMatrixWorld(); if (g.t >= 1) this.glide = null; } }
    // a world far away is drawn roughly; the shadows reach as far as one has zoomed out
    for (const x of this.meshes) if (x.rough) { const far = x.position.distanceTo(this.eye.position) > x.wide + 26; x.visible = !far; x.rough.visible = far; if (!far && x.ball) { /* what lies behind the curve of the world is not drawn */ const e = A.copy(this.eye.position).sub(x.position), l = e.length(), out = l > x.ball; for (const g of [x, x.skin]) if (g) for (const q of g.children) { const b = q.geometry.boundingSphere, c = b.center, r = c.length(), h = r + b.radius; if (!out || h < x.ball + 1) { q.visible = true; continue; } const a = Math.acos(clamp((c.x * e.x + c.y * e.y + c.z * e.z) / (r * l), -1, 1)) - Math.asin(Math.min(1, b.radius / Math.max(r, b.radius))); q.visible = a < Math.acos(Math.min(1, x.ball / l)) + Math.acos(Math.min(1, x.ball / h)) + 0.05; } } if (x.skin) x.skin.visible = x.position.distanceTo(this.eye.position) < x.wide + 75; }
    { const c = this.sun.shadow.camera, s = Math.max(13, Math.min(26, 6 + this.cam.now * 1.05)); if (Math.abs(c.right - s) > 1.2) { c.left = c.bottom = -s; c.right = c.top = s; c.updateProjectionMatrix(); } }
    this.realm.mood?.(this, dt); const f = this.sun, c = this.inside, at = this.eyeBy ? this.focus ?? m.p : m.p, u = m.up; C.crossVectors(this.sunAhead ?? (this.sunAhead = m.ahead.clone()), u); if (C.lengthSq() < 0.2) this.sunAhead.copy(m.ahead); this.sunAhead.addScaledVector(u, -this.sunAhead.dot(u)).normalize(); C.crossVectors(this.sunAhead, u).normalize();
    D.copy(u).multiplyScalar(mix(20, 8, c)).addScaledVector(C, mix(-12, -2.5, c)).addScaledVector(this.sunAhead, mix(-7, -1.5, c)); f.position.copy(at).add(D); f.target.position.copy(at); this.hemi.position.copy(u); this.scene.fog.color.lerpColors(this.fogA, this.fogB, c); this.lastly?.(dt);
    this.sky.update(this.t, this.eye, this.skyUp ?? this.cam.up); this.flora.ease(dt); this.flora.update(this.t, p, this.eye); this.fx.update(dt, this.eye); for (const w of this.waters) w.w.update(this.t); for (const g of this.grounds) { g.userData.u.t.value = this.t; g.userData.u.feet.value.copy(p); }
    // under water one wades
    this.wet = false; for (const w of this.waters) if (!w.w.off) { let h = A.copy(p).sub(w.p).dot(w.up); const l2 = A.addScaledVector(w.up, -h).length(); if (w.bend && l2 < w.radius && h < 3) h = (A.copy(w.p).addScaledVector(w.up, -w.bend).distanceTo(p) - Math.abs(w.bend)) * Math.sign(w.bend); if (h < -0.15 && h > -3 && l2 < w.radius) { this.wet = true; if (h < -0.62) { m.p.addScaledVector(w.up, (-0.62 - h) * (1 - Math.exp(-dt * 7))); const s = m.v.dot(w.up); if (s < 0) m.v.addScaledVector(w.up, -s * 0.7); m.ground = m.ground || m.v.dot(w.up) < 0.5; m.air = 0; m.jumps = 0; } if (!this.wasWet && !m.ground) { this.fx.burst?.('splash', p, m.up, { n: 14 }); this.sound?.play('splash'); } } } this.wasWet = this.wet;
  }
  // Everything that may be seen later is drawn once behind the loading screen, tiny and unseen: a phone prepares shapes and shaders the first time it draws them, and the game would stop for a moment each time.
  // extra: more things to prepare (the stuff of the fights). They are kept, so that the shaders stay
  warm(extra, near = p => p.y < 400) {
    const back = [], far = this.eye.far, box = new THREE.Group(), set = (o, k, v) => { const old = o[k]; if (old === v) return; back.push(() => { o[k] = old; }); o[k] = v; }; this.eye.updateMatrixWorld(); box.position.copy(this.eye.position).addScaledVector(this.eye.getWorldDirection(A), 3); box.scale.setScalar(0.001); if (extra) box.add(extra); this.scene.add(box); this.kept = extra;
    for (const b of this.beings) b.idle = false; const at = new THREE.Vector3(), go = o => { if (o.userData.later || o.isLight || this.grounds.includes(o)) return; o.getWorldPosition(at); if (o.parent === this.scene && !near(at)) return; set(o, 'visible', true); if (o.isMesh || o.isSprite || o.isPoints) { set(o, 'frustumCulled', false); if (o.isInstancedMesh) set(o, 'count', Math.max(1, Math.min(o.count, 1))); } for (const c of o.children) go(c); };
    for (const o of this.scene.children) go(o); try { draw(this.scene, this.eye, 64, 32, this.t); } catch (e) { console.warn(e); } for (const f of back.reverse()) f(); box.removeFromParent(); this.eye.far = far;
  }
  // While black edges lie over the picture (a talk, a scene), all that the eye sees is fitted into the free part between them: it looks a little wider, and is turned so that its middle is the middle of that part.
  // Only for the drawing. Whoever leads the eye can forget about the edges
  draw(w, h) {
    const e = this.eye, k = 1 - Math.exp(-Math.min(0.2, Math.max(0, this.t - (this.fitted ?? 0))) * 7), E = this.edge ??= [0, 0], to = this.hud?.edges ?? E; this.fitted = this.t; for (let i = 0; i < 2; i++) { E[i] += (to[i] - E[i]) * k; if (Math.abs(to[i] - E[i]) < 0.0008) E[i] = to[i]; }
    if (!(E[0] + E[1] > 0.001)) return draw(this.scene, e, w, h, this.t);
    const fov = e.fov, tan = Math.tan(fov * Math.PI / 360) / (1 - E[0] - E[1]), q = this.fitQ ??= e.quaternion.clone(); q.copy(e.quaternion);
    e.fov = Math.atan(tan) * 360 / Math.PI; e.rotateX(-Math.atan((E[1] - E[0]) * tan)); e.updateProjectionMatrix(); e.updateMatrixWorld();
    try { draw(this.scene, e, w, h, this.t); } finally { e.fov = fov; e.quaternion.copy(q); e.updateProjectionMatrix(); e.updateMatrixWorld(); }
  }
}
const Q1 = new THREE.Quaternion();
