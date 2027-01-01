// THE SHOW: turns the notes of the rules into what one sees. The attacks themselves are in show-moves.js, what they are made of in show-fx.js
import * as THREE from 'three';
import { CREATURE_UNIFORMS } from '../../../game/creatures/src/creatures/sculpt.js';
import { requestKit, makeCreature } from '../../../game/creatures/src/creatures/kit.js';
import { V, lerp, clamp, ease, out } from './stage.js';
import { ACTS, PLAN, GRAND, TONE } from './show-moves.js';
import { holdTail } from '../tailhold.js';
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), Y = V(0, 1, 0), X = V(), Z = V(), M = new THREE.Matrix4();
export { TONE };
// what the show asks for, and the sound that ../sound.js has for it. '@': that of the element of the move
const NAMES = { beam: '@', cast: '@', status: ['@', 1.2], boom: ['heavy', 0.75], breath: ['whoosh', 0.8], bubble: ['water', 1.3], burn: ['fire', 1.2], dark: ['dusk', 0.9], dash: ['whoosh', 1.3], drain: ['nature', 0.8], evolved: 'wonder', fight: 'launch', flee: 'whoosh', ground: 'earth', grow: ['nature', 1.2], 'hit-big': 'heavy', learn: 'solved', levelup: 'level', munch: ['grass', 0.8], note: 'echo', power: ['shield', 0.8], puff: 'miss', swap: 'switch', swing: ['whoosh', 1.6], throw: ['launch', 1.4], thud: ['land', 0.8], thunder: ['spark', 0.7], wave: 'splash', win: 'solved', wind: 'air', zap: ['spark', 1.4], up: ['blip', 1.3], down: ['blip', 0.7], heartbeat: ['blip', 0.9], doubt: 'wrong' };
export class Show {
  constructor(world, clock, fx, cam, hud) { this.world = world; this.clock = clock; this.fx = fx; this.cam = cam; this.hud = hud; this.eye = world.eye; this.U = V(0, 1, 0); this.R = V(1, 0, 0); this.gap = 4; this.F = V(0, 0, 1); this.sick = 0; }
  set(me, foe, place) { this.me = me; this.foe = foe; this.U.copy(place.up); this.R.copy(this.cam.R); this.F.copy(place.F); this.gap = place.me.p.distanceTo(place.foe.p); this.fx.up.copy(place.up); }
  // ---------- little helpers for the choreographies
  at(t, f) { if (t <= 0) f(); else this.clock.at(t, f); }
  over(t, sec, f, first) { this.at(t, () => { first?.(); this.clock.during(sec, f); }); }
  sfx(name, rate = 1, gain = 1) { let [n, r] = [].concat(NAMES[name] ?? name); if (n === '@') n = !this.el || this.el === 'none' ? 'whoosh' : this.el; try { this.world.sound?.play?.(n, { rate: rate * (r ?? 1), gain }); } catch { /* a sound that does not exist yet */ } }
  dir(a, b) { return b.p.clone().sub(a.p).normalize(); }
  toEye(p) { const d = this.eye.position.clone().sub(p); return d.addScaledVector(this.U, -d.dot(this.U)).normalize(); }
  near(b, r) { return b.chest().add(V(rnd(r, -r), rnd(r, -r), rnd(r, -r))); }
  lay(m, up, ahead) { Z.copy(ahead).addScaledVector(up, -ahead.dot(up)).normalize(); X.crossVectors(up, Z).normalize(); m.quaternion.setFromRotationMatrix(M.makeBasis(X, up, Z)); }
  // a flat piece that looks at the eye, turned by w, a little in front of p
  face(name, p, size, c, c2, life, w = 0) { const m = this.fx.take(name, { color: c, color2: c2, scale: size, life }); m.position.copy(p).lerp(this.eye.position, 0.09); m.quaternion.copy(this.eye.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), w)); return m; }
  dust(p, n = 6) { this.fx.burst(p, 'puff', ['#fff6e6', '#ead9bd'], n, { speed: 1.5, up: 0.6, fall: 0.2, drag: 3, size: 0.24, grow: 0.7, life: 0.5, flat: true, alpha: 0.85 }); }
  crack(p, up, o, size, life = 0.8) { const m = this.fx.take('crack', { color: o.c, color2: o.c2, at: V().copy(p).addScaledVector(up, 0.05), up, life, s: rnd(50) }); m.tick = (x, k) => { x.scale.setScalar(size); x.u.k.value = out(k * 5) * 1.1; x.u.a.value = k > 0.6 ? (1 - k) * 2.5 : 1; }; }
  throwRock(p, up, c, size, shape = 'rock') { const m = this.fx.solid(shape, c, { at: p, scale: size * rnd(1.2, 0.6), life: 0.9, glow: shape === 'crystal' ? 0.35 : 0 }), v = V(rnd(1, -1), rnd(1, -1), rnd(1, -1)).addScaledVector(up, 0).multiplyScalar(2.4).addScaledVector(up, rnd(6, 3.4)), w = V(rnd(9, -9), rnd(9, -9), 0), s0 = m.scale.x; m.tick = (x, k, dt) => { v.addScaledVector(up, -14 * dt); x.position.addScaledVector(v, dt); x.rotation.x += w.x * dt; x.rotation.y += w.y * dt; x.scale.setScalar(s0 * Math.min(1, (1 - k) * 3)); }; }
  debris(p, up, o, n) { for (let i = 0; i < n; i++) this.throwRock(V().copy(p).addScaledVector(up, 0.1), up, i % 2 ? o.dark ?? o.c : o.c, 0.24); this.dust(p, 8); }
  gather(a, o, t, sec, far = 1.6) { const n = Math.round(sec * 34); for (let i = 0; i < n; i++) this.at(t + (i / n) * sec, () => { const s = V(rnd(1, -1), rnd(1, -1), rnd(1, -1)).normalize().multiplyScalar(far * rnd(1.1, 0.7)); this.fx.fly(i % 3 ? o.bits[i % o.bits.length] : 'glow', i % 2 ? o.c : o.c2, 0.34, (k, p) => p.copy(a.chest()).addScaledVector(s, 1 - ease(k)), { size: 0.24, spin: 5, hold: 1, glow: i % 3 ? 0 : 0.7 }); }); }
  lobAt(a, b, o, t, sec) { this.at(t, () => { const A = a.mouth(), B = b.p.clone().addScaledVector(b.up, 0.15), m = this.fx.take('orb', { color: o.c, color2: o.c2, scale: 0.24 }); this.clock.during(sec, (k) => { m.position.copy(A).lerp(B, k).addScaledVector(this.U, Math.sin(k * Math.PI) * 1.3); this.fx.burst(m.position, o.bits, o.c, 1, { speed: 0.3, up: 0, fall: 0.5, size: 0.2, life: 0.35 }); if (k >= 1) { this.fx.drop(m); this.fx.burst(B, o.bits, [o.c, o.c2], 8, { speed: 2, up: 1.5, size: 0.24, life: 0.5 }); } }); }); }
  cloudOver(b, t, sec, c, c2) { this.over(t, sec, (k) => { if (Math.random() < 0.6) this.fx.burst(b.chest().addScaledVector(this.U, 2.6 + b.h * 0.5), 'puff', [c, c2], 1, { speed: 0.5, up: 0, fall: 0, size: 0.95, life: 0.55, spread: 0.8, flat: true, spin: 0.6, alpha: 0.92 }); }); }
  linger(b, o, t, sec) { this.over(t, sec, () => { if (Math.random() < 0.4) this.fx.burst(this.near(b, b.w), o.bits, [o.c, o.c2], 1, { speed: 0.4, up: 0.5, fall: 0, size: 0.34, life: 0.6 }); }); }
  dim(t, sec, k = 0.55) { this.at(t, () => this.hud.dim(k)); this.at(t + sec, () => this.hud.dim(0)); }
  flash(c, a = 0.4) { this.hud.flash(c, a); }

  // the blow, when it lands. Strength shows in the stop, the shake and how much flies about
  hit(t, b, e, o) {
    if (e.miss) { if (b.dodging) return; b.dodging = true; this.at(t - 0.16, () => { b.pose('roll'); this.sfx('swing'); }); this.over(t - 0.16, 0.6, (k) => { b.side = Math.sin(k * Math.PI) * 0.9; if (k >= 1) { b.side = 0; b.dodging = false; b.pose(''); } }); return; }
    if (!e.n && !e.miss) { this.at(t, () => { b.pose('hit'); b.kick = 0.06; this.fx.burst(b.chest(), o.bits, [o.c, o.c2], 12, { speed: 1.8, up: 0.8, size: 0.28, life: 0.7 }); this.sfx('status'); }); this.at(t + 0.4, () => { if (!b.down) b.pose(''); }); return; }
    this.at(t, () => {
      const strong = e.big || e.good > 1 || e.crit, big = strong || o.big, C = b.chest(), at = C.clone().lerp(this.eye.position, 0.06); b.hit(o.soft ? 0.6 : big ? 1.25 : 0.85); this.sfx(big ? 'hit-big' : 'hit', rnd(1.08, 0.92));
      this.clock.freeze(e.crit ? 0.17 : big ? 0.11 : 0.06); this.cam.shake = Math.max(this.cam.shake, big ? 0.85 : 0.42); this.cam.push = big ? 0.5 : 0.22; this.world.shake?.(big ? 0.4 : 0.15);
      const weak = e.good < 1, star = this.fx.burst(at, 'spark', '#ffffff', 1, { speed: 0, up: 0, fall: 0, size: (weak ? 0.7 : big ? 1.9 : 1.3) * (0.5 + b.h * 0.4), life: 0.17, spread: 0, spin: 5, hold: 0.2 }); void star;
      if (!weak) this.fx.burst(at, 'glow', o.c, 1, { speed: 0, up: 0, fall: 0, size: (big ? 3 : 2) * (0.5 + b.h * 0.4), life: 0.22, spread: 0, glow: 0.4, alpha: 0.5 }); this.fx.burst(at, o.bits, [o.c, o.c2], big ? 20 : 11, { speed: big ? 4.6 : 3.2, up: 1.4, size: big ? 0.34 : 0.26, life: 0.7 }); this.fx.burst(at, 'streak', ['#ffffff', o.c2], big ? 10 : 5, { speed: big ? 9 : 6, up: 0, fall: 0, drag: 5, size: 0.11, stretch: 0.9, life: 0.28, spin: 0 });
      this.fx.ring(o.flat ? b.p : C, o.flat ? b.up : this.toEye(b.p), o.c, (weak ? 0.7 : big ? 1.35 : 1) * (0.5 + b.w), 0.32, o.c2); if (e.crit) this.fx.burst(at, 'star', ['#ffe14a', '#fff'], 10, { speed: 5, up: 1.6, size: 0.36, life: 0.8 });
    });
    this.at(t + (e.big ? 0.42 : 0.32), () => { if (!b.down && b.act === 'hit') b.pose(''); });
  }
  // plays one note. Gives back when it hits and when it is over
  play(e) {
    const a = e.by === 'me' ? this.me : this.foe, b = e.by === 'me' ? this.foe : this.me, tone = TONE[e.el] ?? TONE.none; a.from = 0; this.el = e.el;
    if (e.idle) { a.pose(e.asleep ? '' : 'no'); this.at(0.7, () => { if (!a.down) a.pose(''); }); return { hits: [0.3], end: 0.8 }; }
    if (e.void) { this.at(0.1, () => { a.pose('hit'); a.shake = 0.25; this.sfx('dark'); this.fx.burst(a.chest(), ['puff', 'spark'], ['#5a2fc4', '#1c0a4a', '#b793ff'], 18, { speed: 1.2, up: 1.8, fall: -0.8, size: 0.36, life: 0.8, spread: a.w * 0.6 }); }); this.at(0.55, () => { if (!a.down) a.pose(''); }); return { hits: [0.15], end: 0.7 }; }
    if (e.burn) { this.at(0.1, () => { a.pose('hit'); a.shake = 0.3; this.sfx('burn'); this.fx.burst(a.chest(), 'flame', ['#ff5a14', '#ffd650'], 18, { speed: 1.4, up: 2, fall: -1, size: 0.38, life: 0.7, spread: a.w * 0.6 }); }); this.at(0.55, () => { if (!a.down) a.pose(''); }); return { hits: [0.15], end: 0.7 }; }
    if (e.back && !e.mv?.name) { this.at(0, () => { this.sfx('heal'); this.fx.burst(a.p, ['spark', 'heart'], ['#8af08a', '#eaffc8'], 14, { speed: 0.6, up: 2.2, fall: 0, size: 0.28, life: 0.9, spread: a.w, spin: 0 }); }); return { hits: [0.2], end: 0.7 }; }
    const id = e.id, p = e.grand ? GRAND[e.el] ?? GRAND.none : e.charging ? ['charge'] : PLAN[id] ?? [e.self ? (e.heal ? 'heal' : 'power') : e.n ? 'shot' : 'curse'], o = { ...tone, ...(p[1] ?? {}) };
    const act = ACTS[p[0]]; this.last = p[0]; const wide = ['beam', 'lance', 'wave', 'rain', 'eclipse', 'bolt', 'coil', 'pillar', 'eruption', 'whirl', 'slam', 'bubble', 'bloom', 'mushroom', 'geode'].includes(p[0]) || e.grand;
    if (wide) { this.cam.go(this.cam.shots.show(a, b, p[0]), 0.7); } const T = act(this, a, b, e, o); if (wide) this.at(Math.max(T.end - 0.25, tailOf(T.hits) + 0.3), () => this.cam.go(this.cam.shots.base, 0.65)); return T;
  }
  // ---------- BIG MOMENTS
  faint(a, gone) { a.st = ''; a.pose('hit'); this.sfx('faint'); this.clock.slowly(0.35, 0.5); this.at(0.18, () => { a.down = true; this.dust(a.p, 10); this.cam.shake = 0.3; }); if (gone) this.over(0.85, 0.35, (k) => { a.hidden = k; }, () => { this.sfx('puff'); this.fx.burst(a.chest(), ['puff', 'puff', 'star'], ['#ffffff', '#fff2cf'], 24, { speed: 2.2, up: 0.8, fall: 0, drag: 2.4, size: 0.5, life: 0.85, spread: a.w * 0.5 }); }); return this.clock.wait(gone ? 1.3 : 0.8); }
  cheer(a) { a.pose('cheer'); this.at(0.95, () => { if (a.act === 'cheer') a.pose(''); }); }
  shine(a) { this.sfx('levelup'); this.cheer(a); this.fx.ring(a.p, a.up, '#ffd23a', 1.6 + a.w, 0.6); this.fx.burst(a.p, ['spark', 'star'], ['#ffd23a', '#fff6c8'], 26, { speed: 0.9, up: 4, fall: 1.6, size: 0.34, life: 1.1, spread: a.w * 0.8 }); const m = this.fx.take('pillar', { color: '#ffd23a', color2: '#ffffff', at: a.p, up: a.up, life: 0.7, a: 0.6 }); m.tick = (x, k) => { const w = (a.w + 0.3) * (1 - k * k); x.scale.set(w, 4, w); }; }
  // jumps from where it is to a place, facing `goal`
  async hop(a, p, up, goal, sec = 0.5, high = 1) { const A = a.p.clone(), was = a.up.clone(), u0 = V(); a.pose(''); this.dust(A, 4); a.stand(p, up, goal); a.home.p.copy(A); await this.clock.during(sec, (k) => { u0.copy(was).lerp(up, k).normalize(); a.home.p.copy(A).lerp(p, k); a.home.up.copy(u0); if (this.world.field && this.world.field.far(a.home.p) < -0.12) { const g = this.world.drop(a.home.p); a.home.p.copy(g.p); a.home.up.copy(g.up); } /* round the edge, not through the rock */ a.key = ''; a.p.copy(a.home.p); a.air = Math.sin(k * Math.PI) * high; a.tilt = 0.25 * (0.5 - k); }); a.home.p.copy(p); a.home.up.copy(up); a.key = ''; a.air = a.tilt = 0; a.pose(''); a.squash = 0.8; this.dust(p, 6); this.sfx('land'); }
  // comes out of a ring of light
  async appear(a, c = '#fff2b8') { a.hidden = 1; this.sfx('swap'); this.fx.ring(a.p, a.up, c, 1.6 + a.w, 0.6); this.fx.burst(a.p, ['spark', 'puff'], [c, '#ffffff'], 18, { speed: 1.4, up: 2.4, fall: 0.5, size: 0.34, life: 0.7, spread: 0.4 }); await this.clock.during(0.32, (k) => { a.hidden = 1 - ease(k); a.air = (1 - k) * 0.8; }); a.hidden = 0; a.squash = 0.75; this.cheer(a); }
  async leave(a, c = '#fff2b8') { this.sfx('swap'); this.fx.ring(a.p, a.up, c, 1.4 + a.w, 0.5); this.fx.burst(a.chest(), ['spark', 'puff'], [c, '#ffffff'], 14, { speed: 1.4, up: 1.4, fall: 0, size: 0.34, life: 0.6 }); await this.clock.during(0.26, (k) => { a.hidden = ease(k); a.air = k * 0.8; }); a.hidden = 1; a.air = 0; }
  // a taste of something: it flies over, is sniffed at, eaten, and thought about. n: how many hearts it warms to (0 to 3), yes: whether it says yes
  async taste(food, n, yes) {
    const me = this.me, foe = this.foe, D = this.dir(me, foe), honey = food === 'honey', berry = new THREE.Group(), body = this.fx.solid('ball', honey ? '#f2a51e' : '#e2453e', { glow: 0.25 }); this.cam.go(this.cam.shots.base, 0.5); me.pose('cast'); this.sfx('throw');
    const A = me.mouth(), B = foe.p.clone().addScaledVector(D, -(foe.w + 0.45)).addScaledVector(foe.up, 0.17); body.scale.set(0.27, honey ? 0.34 : 0.27, 0.27); const g = this.fx.solid('ball', honey ? '#fff0b0' : '#4f9a3a', { glow: 0.2, scale: 0.1 }); await this.clock.during(0.55, (k) => { body.position.copy(A).lerp(B, k).addScaledVector(this.U, Math.sin(k * Math.PI) * 1.7); g.position.copy(body.position).addScaledVector(this.U, 0.16); this.fx.burst(body.position, 'spark', honey ? '#ffd76a' : '#ffc0b8', 1, { speed: 0.3, up: 0, fall: 0, size: 0.2, life: 0.35 }); }); me.pose(''); this.dust(B, 3); void berry;
    this.cam.go(this.cam.shots.face(foe), 1.1); await this.clock.wait(0.35); foe.pose('snack'); this.hud.hush(); await this.clock.wait(1.05);
    // one bite, and it is gone
    for (let i = 0; i < 2; i++) { foe.squash = 0.86; this.sfx('munch', 1 + i * 0.12); this.fx.burst(body.position, 'dot', honey ? '#ffc84a' : '#ff8a7a', 6, { speed: 1.4, up: 1.4, size: 0.13, life: 0.45 }); body.scale.multiplyScalar(0.62); g.scale.multiplyScalar(0.3); await this.clock.wait(0.27); } this.fx.drop(body); this.fx.drop(g); foe.pose('');
    // it thinks: one heart after the other, slower each time
    for (let i = 0; i < 3; i++) { await this.clock.wait(0.42 + i * 0.16); const on = i < n; this.hud.heart(i, on); this.sfx(on ? 'heartbeat' : 'doubt', 1 + i * 0.14); if (on) { foe.squash = 1.1; this.cam.push = 0.22; this.fx.burst(foe.chest(V(), 1.05), 'heart', '#ff7fa8', 1, { speed: 0.1, up: 1.2, fall: 0, size: 0.4, life: 0.8, spin: 0 }); } else { foe.pose('no'); break; } }
    await this.clock.wait(yes ? 0.4 : 0.55);
    if (yes) { this.hud.hearts(false); this.sfx('friend'); this.cheer(foe); this.cam.shake = 0.15; this.fx.burst(foe.chest(), ['heart', 'heart', 'star'], ['#ff6f9e', '#ffc2d6', '#ffe27a'], 34, { speed: 3, up: 2.6, fall: 1.6, size: 0.42, life: 1.3, spin: 1 }); this.fx.ring(foe.p, foe.up, '#ff8fb4', 2 + foe.w, 0.7); this.flash('#ffe3ec', 0.35); await this.clock.wait(1.1); } else { this.hud.hearts(false); this.fx.burst(foe.chest(V(), 0.9), 'puff', ['#ffffff', '#e8e2f2'], 7, { speed: 1.2, up: 0.6, fall: 0, size: 0.3, life: 0.5 }); await this.clock.wait(0.25); foe.pose(''); }
  }
  // it glows, turns faster and faster, a ball of light swallows it, and the next form steps out
  async evolve(a, name, size) {
    const key = name.toLowerCase(), b = a.b; requestKit(key); this.hud.dim(0.6); this.sfx('evolve'); this.cam.go(this.cam.shots.orbit(a), 0.9); a.pose('cast'); let next = 0; const ball = this.fx.take('orb', { color: '#ffb52e', color2: '#fff3c4', a: 0 }), R = () => Math.max(a.h * 0.75, a.w * 1.3) + 0.15, au = this.fx.take('aura', { color: '#ffd23a', color2: '#ffffff', a: 0 });
    await this.clock.during(2.6, (k) => { CREATURE_UNIFORMS.uLift.value = k * 1.3; a.spin = k * k * k * 25; a.air = ease(k) * 0.5; a.squash = 1 + Math.sin(k * k * 46) * 0.12 * k; au.position.copy(a.p); this.lay(au, a.up, this.F); au.u.a.value = ease(k * 2) * 0.55; au.scale.set(a.w + 0.4, a.h + 1.4, a.w + 0.4); ball.position.copy(a.chest()); ball.scale.setScalar(R() * (0.3 + 0.8 * ease((k - 0.55) / 0.45))); ball.u.a.value = ease((k - 0.6) / 0.35); if (k > next) { next = k + 0.035; const w = k * 60, r = 1.7 * (1 - k * 0.5); for (const s of [0, Math.PI]) this.fx.fly('spark', s ? '#ffd23a' : '#ffffff', 0.7, (q, p) => { const x = w + s + q * 3; p.copy(a.p).addScaledVector(this.R, Math.cos(x) * r * (1 - q * 0.6)).addScaledVector(this.F, Math.sin(x) * r * (1 - q * 0.6)).addScaledVector(a.up, q * (a.h + 1)); }, { size: 0.36, spin: 4 }); } this.cam.shake = Math.max(this.cam.shake, k * 0.22); });
    let kit = null; for (let i = 0; i < 80 && !(kit = requestKit(key)); i++) await this.clock.wait(0.08);
    if (kit) { b.c?.root.removeFromParent(); b.c?.free(); b.name = name; b.span = size; b.c = makeCreature(key, null, holdTail(key, kit)); b.body.add(b.c.root); b.measure(kit); }
    a.spin = 0; this.flash('#ffffff', 0.9); this.sfx('evolved'); this.fx.drop(au); this.cam.shake = 0.8; this.clock.during(0.45, (k) => { ball.scale.setScalar(R() * (1.1 + k * 1.4)); ball.u.a.value = 1 - k; if (k >= 1) this.fx.drop(ball); }); this.fx.burst(a.chest(), ['star', 'spark', 'streak'], ['#ffffff', '#ffe27a', '#ffd23a'], 60, { speed: 6.5, up: 1.5, fall: 2.4, size: 0.42, life: 1.2 }); this.fx.ring(a.p, a.up, '#ffe27a', 4, 0.8); this.hud.dim(0);
    this.clock.during(0.5, (k) => { a.air = 0.5 * (1 - ease(k)); CREATURE_UNIFORMS.uLift.value = 1.3 * (1 - k); }); a.squash = 1.4; await this.clock.wait(0.5); CREATURE_UNIFORMS.uLift.value = 0; this.cheer(a); await this.clock.wait(0.7);
  }
  // a boss shows who it is
  async enrage(a, tone) { this.hud.dim(0.5); this.cam.go(this.cam.shots.face(a, 0.5), 0.6); a.pose('wind'); await this.clock.wait(0.55); a.pose('growl'); a.squash = 1.1; this.sfx('roar', 0.8); this.cam.shake = 1; this.flash(tone.c2, 0.35); for (let i = 0; i < 3; i++) this.at(i * 0.16, () => { this.fx.ring(a.p, a.up, tone.c, 3 + a.w * 2, 0.6); this.cam.shake = 0.8; }); this.fx.burst(a.chest(), [...tone.bits, 'streak'], [tone.c, tone.c2], 40, { speed: 6, up: 2, size: 0.4, life: 0.9 }); await this.clock.wait(0.95); a.pose(''); this.hud.dim(0); this.cam.go(this.cam.shots.base, 0.8); await this.clock.wait(0.35); }
  // each frame: what a status looks like, and the anger of a boss
  tick(dt) {
    this.sick -= dt; if (this.sick > 0) return; this.sick = 0.11;
    for (const a of [this.me, this.foe]) { if (!a || a.down || a.hidden > 0.5) continue; const at = () => this.near(a, a.w * 0.8);
      if (a.st === 'burnt') this.fx.burst(at(), 'flame', ['#ff5a14', '#ffc23a'], 1, { speed: 0.2, up: 1, fall: -0.8, size: 0.28, life: 0.7, spin: 0.5 }); else if (a.st === 'numb' && Math.random() < 0.4) { const p = at(); this.fx.bolt(p, at(), '#ffd21a', { width: 0.03, life: 0.14, forks: 0, eye: this.eye }); } else if (a.st === 'asleep' && Math.random() < 0.16) this.fx.burst(a.chest(V(), 1.05), 'zed', '#b9a4ff', 1, { speed: 0.15, up: 0.8, fall: 0, size: 0.36, life: 1.5, spin: 0.3, grow: 0.7 });
      if (this.void && a === this.me && Math.random() < 0.5) this.fx.burst(at(), 'puff', ['#5a2fc4', '#2a1260'], 1, { speed: 0.15, up: 0.9, fall: -0.5, size: 0.13, life: 0.9, spin: 0.4 });
      if (a.rage) this.fx.burst(a.p, a.rage.bits, [a.rage.c, a.rage.c2], 1, { speed: 0.5, up: 1.6, fall: -0.4, size: 0.34, life: 0.9, spread: a.w }); }
  }
}
const tailOf = (l) => l[l.length - 1];
void lerp; void clamp; void Y;
